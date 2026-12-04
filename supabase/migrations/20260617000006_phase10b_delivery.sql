-- Phase 10B: Real Notification Delivery Infrastructure

DO $$ 
BEGIN 
    -- 1. Notification Delivery Logs (Queue Table)
    IF NOT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'notification_delivery_logs') THEN
        CREATE TABLE public.notification_delivery_logs (
            id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
            notification_id UUID REFERENCES public.notifications(id) ON DELETE CASCADE,
            channel TEXT NOT NULL CHECK (channel IN ('EMAIL', 'WHATSAPP', 'BROWSER')),
            recipient TEXT NOT NULL,
            status TEXT NOT NULL DEFAULT 'Pending' CHECK (status IN ('Pending', 'Queued', 'Sending', 'Delivered', 'Failed', 'Retrying', 'Cancelled')),
            provider TEXT,
            provider_message_id TEXT,
            attempts INT DEFAULT 0,
            error_message TEXT,
            created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
            next_retry_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
            delivered_at TIMESTAMP WITH TIME ZONE
        );
        
        ALTER TABLE public.notification_delivery_logs ENABLE ROW LEVEL SECURITY;
        CREATE POLICY "Users can view delivery logs of their notifications" ON public.notification_delivery_logs FOR SELECT 
        USING (EXISTS (SELECT 1 FROM public.notifications WHERE notifications.id = notification_delivery_logs.notification_id AND notifications.user_id = auth.uid()));
    END IF;

    -- 2. User Notification Preferences (Event Level)
    IF NOT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'user_notification_preferences') THEN
        CREATE TABLE public.user_notification_preferences (
            id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
            user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
            event_type TEXT NOT NULL CHECK (event_type IN ('PRICE_DROP', 'PRICE_INCREASE', 'OUT_OF_STOCK', 'BACK_IN_STOCK', 'CRITICAL_ALERT', 'SYSTEM_ALERT')),
            email_enabled BOOLEAN DEFAULT false,
            whatsapp_enabled BOOLEAN DEFAULT false,
            browser_enabled BOOLEAN DEFAULT true,
            created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
            updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
            UNIQUE(user_id, event_type)
        );

        ALTER TABLE public.user_notification_preferences ENABLE ROW LEVEL SECURITY;
        CREATE POLICY "Users can manage their preferences" ON public.user_notification_preferences FOR ALL USING (auth.uid() = user_id);
    END IF;

END $$;
