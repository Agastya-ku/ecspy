-- Phase 9: AI Insights Cache
-- Used to cache expensive OpenAI responses and avoid duplicate requests.

CREATE TABLE IF NOT EXISTS public.ai_insights_cache (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    cache_key TEXT NOT NULL,
    payload JSONB NOT NULL,
    data_hash TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    UNIQUE(user_id, cache_key)
);

-- RLS
ALTER TABLE public.ai_insights_cache ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own ai cache"
    ON public.ai_insights_cache FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own ai cache"
    ON public.ai_insights_cache FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own ai cache"
    ON public.ai_insights_cache FOR UPDATE
    USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own ai cache"
    ON public.ai_insights_cache FOR DELETE
    USING (auth.uid() = user_id);
