-- Phase 7: Intelligent Monitoring Engine

-- 1. System Settings Table
CREATE TABLE public.system_settings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    daily_scan_budget INTEGER DEFAULT 200,
    peak_hours_json JSONB DEFAULT '[{"start":"08:00","end":"11:00"},{"start":"12:00","end":"15:00"},{"start":"18:00","end":"23:30"}]'::jsonb,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- Insert default settings row
INSERT INTO public.system_settings (id) VALUES (uuid_generate_v4());

-- 2. Product Table Monitoring Extensions
ALTER TABLE public.products
ADD COLUMN IF NOT EXISTS activity_score INTEGER DEFAULT 50,
ADD COLUMN IF NOT EXISTS scan_frequency_minutes INTEGER DEFAULT 240,
ADD COLUMN IF NOT EXISTS next_scan_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now());

-- 3. Scan Logs & Price History Extensions
ALTER TABLE public.scan_logs
ADD COLUMN IF NOT EXISTS discount_percentage NUMERIC(10, 2) DEFAULT 0;

ALTER TABLE public.price_history
ADD COLUMN IF NOT EXISTS discount_percentage NUMERIC(10, 2) DEFAULT 0;

-- 4. Monitoring Logs for AI Ready Architecture
CREATE TABLE public.monitoring_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    product_id UUID REFERENCES public.products(id) ON DELETE CASCADE,
    competitor_id UUID REFERENCES public.competitors(id) ON DELETE CASCADE,
    event_type TEXT NOT NULL, -- e.g. 'PRICE_DROP_DETECTED', 'SCHEDULE_ADJUSTED', 'ACTIVITY_SCORE_CHANGED'
    description TEXT,
    metadata JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- RLS for new tables
ALTER TABLE public.system_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.monitoring_logs ENABLE ROW LEVEL SECURITY;

-- System settings can be read by authenticated users
CREATE POLICY "Users can read system settings" ON public.system_settings FOR SELECT TO authenticated USING (true);

-- Monitoring Logs: Users can view logs for their own products
CREATE POLICY "Users can view own monitoring logs" ON public.monitoring_logs
    FOR SELECT USING (EXISTS (
        SELECT 1 FROM public.products 
        WHERE products.id = monitoring_logs.product_id AND products.user_id = auth.uid()
    ));
