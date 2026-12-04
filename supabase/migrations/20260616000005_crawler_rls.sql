-- Phase 5: RLS Policies for Crawler Worker

-- Allow the background crawler (which uses the anon key fallback) to insert and update monitoring tables
DO $$ 
BEGIN 
    -- 1. Scan Logs
    DROP POLICY IF EXISTS "Allow anonymous inserts for crawler" ON public.scan_logs;
    CREATE POLICY "Allow anonymous inserts for crawler" ON public.scan_logs FOR INSERT WITH CHECK (true);

    -- 2. Alerts
    DROP POLICY IF EXISTS "Allow anonymous inserts for crawler" ON public.alerts;
    CREATE POLICY "Allow anonymous inserts for crawler" ON public.alerts FOR INSERT WITH CHECK (true);

    -- 3. Price History
    DROP POLICY IF EXISTS "Allow anonymous inserts for crawler" ON public.price_history;
    CREATE POLICY "Allow anonymous inserts for crawler" ON public.price_history FOR INSERT WITH CHECK (true);

    -- 4. Competitors
    DROP POLICY IF EXISTS "Allow anonymous updates for crawler" ON public.competitors;
    CREATE POLICY "Allow anonymous updates for crawler" ON public.competitors FOR UPDATE USING (true);
END $$;
