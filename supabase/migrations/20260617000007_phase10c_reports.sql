-- Phase 10C: AI Reports & Executive Insights

DO $$ 
BEGIN 
    -- 1. Reports Table
    IF NOT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'reports') THEN
        CREATE TABLE public.reports (
            id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
            user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
            type TEXT NOT NULL CHECK (type IN ('DAILY', 'WEEKLY', 'MONTHLY')),
            status TEXT NOT NULL DEFAULT 'GENERATING' CHECK (status IN ('GENERATING', 'READY', 'FAILED')),
            data JSONB NOT NULL DEFAULT '{}'::jsonb,
            pdf_url TEXT,
            csv_url TEXT,
            error_message TEXT,
            created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
        );
        
        ALTER TABLE public.reports ENABLE ROW LEVEL SECURITY;
        CREATE POLICY "Users can manage their reports" ON public.reports FOR ALL USING (auth.uid() = user_id);
    END IF;

    -- 2. Report Schedules
    IF NOT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'report_schedules') THEN
        CREATE TABLE public.report_schedules (
            id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
            user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
            frequency TEXT NOT NULL CHECK (frequency IN ('DAILY', 'WEEKLY', 'MONTHLY')),
            time TEXT NOT NULL DEFAULT '08:00',
            timezone TEXT NOT NULL DEFAULT 'UTC',
            recipients JSONB NOT NULL DEFAULT '[]'::jsonb,
            channels JSONB NOT NULL DEFAULT '["DASHBOARD"]'::jsonb,
            is_active BOOLEAN DEFAULT true,
            last_run_at TIMESTAMP WITH TIME ZONE,
            created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
            updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
        );

        ALTER TABLE public.report_schedules ENABLE ROW LEVEL SECURITY;
        CREATE POLICY "Users can manage their report schedules" ON public.report_schedules FOR ALL USING (auth.uid() = user_id);
    END IF;

END $$;

-- 3. Reports Storage Bucket (Requires Storage to be enabled in Supabase, wrapped in a block to ignore if not present)
DO $$
BEGIN
    INSERT INTO storage.buckets (id, name, public) VALUES ('reports', 'reports', true)
    ON CONFLICT (id) DO NOTHING;
EXCEPTION
    WHEN OTHERS THEN
        -- Storage might not be setup or schema missing, gracefully ignore
        NULL;
END $$;
