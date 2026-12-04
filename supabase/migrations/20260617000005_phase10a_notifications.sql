-- Phase 10A: Real Notification Infrastructure

DO $$ 
BEGIN 
    -- 1. Upgrade Notifications Table
    -- Drop old 'content' column if replacing with 'description'
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='notifications' AND column_name='content') THEN
        ALTER TABLE public.notifications RENAME COLUMN content TO description;
    END IF;

    -- Drop old 'is_read' boolean if converting to 'read_status'
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='notifications' AND column_name='is_read') THEN
        ALTER TABLE public.notifications ADD COLUMN read_status TEXT DEFAULT 'UNREAD' CHECK (read_status IN ('UNREAD', 'READ', 'ARCHIVED'));
        -- Migrate data
        UPDATE public.notifications SET read_status = CASE WHEN is_read THEN 'READ' ELSE 'UNREAD' END;
        ALTER TABLE public.notifications DROP COLUMN is_read;
    END IF;

    -- Add missing columns
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='notifications' AND column_name='competitor_id') THEN
        ALTER TABLE public.notifications ADD COLUMN competitor_id UUID REFERENCES public.competitors(id) ON DELETE CASCADE;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='notifications' AND column_name='ai_summary') THEN
        ALTER TABLE public.notifications ADD COLUMN ai_summary TEXT;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='notifications' AND column_name='metadata') THEN
        ALTER TABLE public.notifications ADD COLUMN metadata JSONB DEFAULT '{}'::jsonb;
    END IF;

END $$;
