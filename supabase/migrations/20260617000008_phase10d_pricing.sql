-- Phase 10D: AI Dynamic Pricing Automation

DO $$ 
BEGIN 
    -- 1. User Pricing Settings
    IF NOT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'user_pricing_settings') THEN
        CREATE TABLE public.user_pricing_settings (
            user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
            mode TEXT NOT NULL DEFAULT 'MANUAL' CHECK (mode IN ('MANUAL', 'SEMI_AUTO', 'AUTO')),
            max_daily_updates INTEGER DEFAULT 100,
            business_hours_only BOOLEAN DEFAULT false,
            holiday_mode BOOLEAN DEFAULT false,
            created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
            updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
        );

        ALTER TABLE public.user_pricing_settings ENABLE ROW LEVEL SECURITY;
        CREATE POLICY "Users can manage pricing settings" ON public.user_pricing_settings FOR ALL USING (auth.uid() = user_id);
    END IF;

    -- 2. Pricing Rules
    IF NOT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'pricing_rules') THEN
        CREATE TABLE public.pricing_rules (
            id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
            user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
            product_id UUID REFERENCES public.products(id) ON DELETE CASCADE, -- NULL means global rule
            rule_type TEXT NOT NULL,
            parameters JSONB NOT NULL DEFAULT '{}'::jsonb,
            is_active BOOLEAN DEFAULT true,
            created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
        );

        ALTER TABLE public.pricing_rules ENABLE ROW LEVEL SECURITY;
        CREATE POLICY "Users can manage pricing rules" ON public.pricing_rules FOR ALL USING (auth.uid() = user_id);
    END IF;

    -- 3. Price Recommendations
    IF NOT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'price_recommendations') THEN
        CREATE TABLE public.price_recommendations (
            id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
            user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
            product_id UUID REFERENCES public.products(id) ON DELETE CASCADE,
            action TEXT NOT NULL CHECK (action IN ('INCREASE', 'DECREASE', 'KEEP', 'WAIT', 'MONITOR')),
            recommended_price NUMERIC(10, 2) NOT NULL,
            confidence INTEGER NOT NULL,
            reason TEXT,
            expected_revenue_impact TEXT,
            expected_margin_impact TEXT,
            status TEXT NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'APPROVED', 'REJECTED', 'IGNORED', 'APPLIED')),
            created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
            updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
        );

        ALTER TABLE public.price_recommendations ENABLE ROW LEVEL SECURITY;
        CREATE POLICY "Users can view recommendations" ON public.price_recommendations FOR ALL USING (auth.uid() = user_id);
    END IF;

    -- 4. Price Change Logs (Audit & Rollback)
    IF NOT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'price_change_logs') THEN
        CREATE TABLE public.price_change_logs (
            id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
            user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
            product_id UUID REFERENCES public.products(id) ON DELETE CASCADE,
            recommendation_id UUID REFERENCES public.price_recommendations(id) ON DELETE SET NULL,
            old_price NUMERIC(10, 2) NOT NULL,
            new_price NUMERIC(10, 2) NOT NULL,
            reason TEXT NOT NULL,
            rolled_back BOOLEAN DEFAULT false,
            created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
        );

        ALTER TABLE public.price_change_logs ENABLE ROW LEVEL SECURITY;
        CREATE POLICY "Users can view change logs" ON public.price_change_logs FOR ALL USING (auth.uid() = user_id);
    END IF;
END $$;
