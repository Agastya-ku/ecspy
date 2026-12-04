-- Phase 8: Real-Time Monitoring Engine

-- 1. Create monitor_jobs table
CREATE TABLE public.monitor_jobs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    product_id UUID REFERENCES public.products(id) ON DELETE CASCADE,
    competitor_id UUID REFERENCES public.competitors(id) ON DELETE CASCADE,
    status TEXT NOT NULL DEFAULT 'PENDING', -- PENDING, RUNNING, COMPLETED, FAILED
    priority INTEGER DEFAULT 0,
    scheduled_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
    started_at TIMESTAMP WITH TIME ZONE,
    finished_at TIMESTAMP WITH TIME ZONE,
    retries INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- 2. Extend price_history table
ALTER TABLE public.price_history
ADD COLUMN IF NOT EXISTS original_price NUMERIC(10, 2),
ADD COLUMN IF NOT EXISTS stock_status TEXT,
ADD COLUMN IF NOT EXISTS seller TEXT;

-- 3. Extend alerts table
ALTER TABLE public.alerts
ADD COLUMN IF NOT EXISTS severity TEXT DEFAULT 'INFO'; -- INFO, WARNING, CRITICAL

-- 4. Extend notifications table
ALTER TABLE public.notifications
ADD COLUMN IF NOT EXISTS alert_id UUID REFERENCES public.alerts(id) ON DELETE SET NULL,
ADD COLUMN IF NOT EXISTS channel TEXT DEFAULT 'IN_APP',
ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'PENDING',
ADD COLUMN IF NOT EXISTS sent_at TIMESTAMP WITH TIME ZONE;

-- Row Level Security (RLS)
ALTER TABLE public.monitor_jobs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own monitor_jobs" ON public.monitor_jobs
    FOR SELECT USING (EXISTS (
        SELECT 1 FROM public.products 
        WHERE products.id = monitor_jobs.product_id AND products.user_id = auth.uid()
    ));

-- Note: We assume products.user_id is the user identifier as established in previous fixes.
