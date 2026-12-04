-- Phase 10: Smart Alerts, Reports & Automation

-- 1. Notification Channels
CREATE TABLE public.notification_channels (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    channel_type TEXT NOT NULL CHECK (channel_type IN ('EMAIL', 'WHATSAPP', 'TELEGRAM', 'SLACK', 'WEBHOOK')),
    is_enabled BOOLEAN DEFAULT true,
    config JSONB DEFAULT '{}'::jsonb, -- e.g., { "webhook_url": "...", "chat_id": "...", "email": "..." }
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
    UNIQUE(user_id, channel_type)
);

-- 2. Alert Rules
CREATE TABLE public.alert_rules (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    condition_type TEXT NOT NULL, -- 'PRICE_DROP', 'PRICE_INCREASE', 'OUT_OF_STOCK', 'BACK_IN_STOCK', 'NEW_COMPETITOR'
    threshold_value NUMERIC, -- e.g., 5 for 5% drop
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- 3. Enhance Notifications Table
-- We already have a notifications table, but it might be simple. Let's add columns if they don't exist.
-- Safe add columns using plpgsql
DO $$ 
BEGIN 
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='notifications' AND column_name='severity') THEN
        ALTER TABLE public.notifications ADD COLUMN severity TEXT DEFAULT 'Medium';
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='notifications' AND column_name='product_id') THEN
        ALTER TABLE public.notifications ADD COLUMN product_id UUID REFERENCES public.products(id) ON DELETE CASCADE;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='notifications' AND column_name='marketplace') THEN
        ALTER TABLE public.notifications ADD COLUMN marketplace TEXT;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='notifications' AND column_name='ai_explanation') THEN
        ALTER TABLE public.notifications ADD COLUMN ai_explanation TEXT;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='notifications' AND column_name='delivery_status') THEN
        ALTER TABLE public.notifications ADD COLUMN delivery_status JSONB DEFAULT '{}'::jsonb;
    END IF;
END $$;

-- 4. Enable RLS
ALTER TABLE public.notification_channels ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.alert_rules ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own channels" ON public.notification_channels FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert their own channels" ON public.notification_channels FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own channels" ON public.notification_channels FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own channels" ON public.notification_channels FOR DELETE USING (auth.uid() = user_id);

CREATE POLICY "Users can view their own rules" ON public.alert_rules FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert their own rules" ON public.alert_rules FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own rules" ON public.alert_rules FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own rules" ON public.alert_rules FOR DELETE USING (auth.uid() = user_id);
