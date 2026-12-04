-- Phase 5: AI Scraping Engine & Monitoring Tables

-- 1. Scan Logs Table
CREATE TABLE public.scan_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    competitor_id UUID REFERENCES public.competitors(id) ON DELETE CASCADE NOT NULL,
    status TEXT NOT NULL, -- 'success', 'failed'
    started_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
    finished_at TIMESTAMP WITH TIME ZONE,
    duration INTEGER, -- in milliseconds
    error_message TEXT,
    scanner_used TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- 2. Alerts Table (Detailed Notifications)
CREATE TABLE public.alerts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    product_id UUID REFERENCES public.products(id) ON DELETE CASCADE NOT NULL,
    competitor_id UUID REFERENCES public.competitors(id) ON DELETE CASCADE,
    type TEXT NOT NULL, -- 'PRICE_DROP', 'PRICE_INCREASE', 'STOCK_CHANGE', 'ERROR'
    title TEXT NOT NULL,
    description TEXT,
    old_value TEXT,
    new_value TEXT,
    is_read BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- 3. Row Level Security

ALTER TABLE public.scan_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.alerts ENABLE ROW LEVEL SECURITY;

-- Scan Logs: Users can view logs for their own competitors
CREATE POLICY "Users can view scan logs of own competitors" ON public.scan_logs
    FOR SELECT USING (EXISTS (
        SELECT 1 FROM public.competitors 
        JOIN public.products ON products.id = competitors.product_id
        WHERE competitors.id = scan_logs.competitor_id AND products.user_id = auth.uid()
    ));

-- Alerts: Users can manage their own alerts
CREATE POLICY "Users can manage own alerts" ON public.alerts
    USING (auth.uid() = user_id);

-- 4. Fix Column Name
ALTER TABLE public.competitors
  RENAME COLUMN product_url TO competitor_url;
