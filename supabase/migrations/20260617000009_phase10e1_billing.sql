-- Phase 10E.1: Billing, Usage & Workspaces

DO $$ 
BEGIN 
    -- 1. Organizations (Team Workspaces)
    IF NOT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'organizations') THEN
        CREATE TABLE public.organizations (
            id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
            name TEXT NOT NULL,
            owner_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
            stripe_customer_id TEXT UNIQUE,
            created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
        );

        ALTER TABLE public.organizations ENABLE ROW LEVEL SECURITY;
    END IF;

    -- 2. Organization Members
    IF NOT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'organization_members') THEN
        CREATE TABLE public.organization_members (
            organization_id UUID REFERENCES public.organizations(id) ON DELETE CASCADE,
            user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
            role TEXT NOT NULL CHECK (role IN ('OWNER', 'ADMIN', 'MANAGER', 'VIEWER')),
            created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
            PRIMARY KEY (organization_id, user_id)
        );

        ALTER TABLE public.organization_members ENABLE ROW LEVEL SECURITY;
        CREATE POLICY "Members can view their org members" ON public.organization_members FOR SELECT USING (
            organization_id IN (SELECT id FROM public.organizations WHERE owner_id = auth.uid()) OR
            organization_id IN (SELECT organization_id FROM public.organization_members WHERE user_id = auth.uid())
        );
    END IF;

    -- Create Organizations Policy (Needs organization_members to exist first)
    DROP POLICY IF EXISTS "Users can view their organizations" ON public.organizations;
    CREATE POLICY "Users can view their organizations" ON public.organizations FOR SELECT USING (
        auth.uid() = owner_id OR 
        id IN (SELECT organization_id FROM public.organization_members WHERE user_id = auth.uid())
    );

    -- 3. Billing Plans & Limits
    IF NOT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'billing_plans') THEN
        CREATE TABLE public.billing_plans (
            id TEXT PRIMARY KEY, -- 'free', 'starter', 'professional', 'enterprise'
            name TEXT NOT NULL,
            price_monthly NUMERIC(10,2) NOT NULL,
            price_yearly NUMERIC(10,2) NOT NULL,
            stripe_price_id_monthly TEXT,
            stripe_price_id_yearly TEXT,
            max_products INTEGER NOT NULL,
            max_competitors INTEGER NOT NULL,
            api_enabled BOOLEAN DEFAULT false,
            created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
        );

        -- Seed initial plans
        INSERT INTO public.billing_plans (id, name, price_monthly, price_yearly, max_products, max_competitors, api_enabled) VALUES
        ('free', 'Free', 0, 0, 5, 10, false),
        ('starter', 'Starter', 49, 490, 50, 100, false),
        ('professional', 'Professional', 149, 1490, 500, 1000, true),
        ('business', 'Business', 499, 4990, 5000, 10000, true)
        ON CONFLICT (id) DO NOTHING;
    END IF;

    -- 4. Organization Subscriptions (Upgrading old user-based subscriptions)
    IF NOT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'org_subscriptions') THEN
        CREATE TABLE public.org_subscriptions (
            id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
            organization_id UUID REFERENCES public.organizations(id) ON DELETE CASCADE UNIQUE,
            plan_id TEXT REFERENCES public.billing_plans(id),
            status TEXT NOT NULL DEFAULT 'active', -- 'active', 'past_due', 'canceled', 'trialing'
            stripe_subscription_id TEXT UNIQUE,
            current_period_end TIMESTAMP WITH TIME ZONE,
            cancel_at_period_end BOOLEAN DEFAULT false,
            created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
            updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
        );

        ALTER TABLE public.org_subscriptions ENABLE ROW LEVEL SECURITY;
        CREATE POLICY "Members can view subscription" ON public.org_subscriptions FOR SELECT USING (
            organization_id IN (SELECT id FROM public.organizations WHERE owner_id = auth.uid()) OR
            organization_id IN (SELECT organization_id FROM public.organization_members WHERE user_id = auth.uid())
        );
    END IF;

END $$;

-- 5. Trigger to automatically create Organization on User Signup
CREATE OR REPLACE FUNCTION public.handle_new_user_org()
RETURNS trigger AS $$
DECLARE
    new_org_id UUID;
BEGIN
    -- Create the personal organization
    INSERT INTO public.organizations (name, owner_id)
    VALUES (COALESCE(new.raw_user_meta_data->>'full_name', 'My Workspace'), new.id)
    RETURNING id INTO new_org_id;
    
    -- Grant the Free plan to the organization
    INSERT INTO public.org_subscriptions (organization_id, plan_id, status)
    VALUES (new_org_id, 'free', 'active');

    RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Drop trigger if exists to avoid errors on subsequent runs, then recreate
DROP TRIGGER IF EXISTS on_auth_user_created_org ON auth.users;
CREATE TRIGGER on_auth_user_created_org
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user_org();
