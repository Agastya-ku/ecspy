-- Phase 5: Price History & Competitor Schema Updates

-- 1. Add previous tracking fields to competitors (Safe to run if they don't exist)
DO $$ 
BEGIN 
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='competitors' AND column_name='previous_price') THEN
        ALTER TABLE public.competitors ADD COLUMN previous_price NUMERIC;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='competitors' AND column_name='previous_stock') THEN
        ALTER TABLE public.competitors ADD COLUMN previous_stock TEXT;
    END IF;
END $$;

-- 2. Price History Table
CREATE TABLE IF NOT EXISTS public.price_history (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    competitor_id UUID REFERENCES public.competitors(id) ON DELETE CASCADE NOT NULL,
    price NUMERIC NOT NULL,
    stock_status TEXT NOT NULL,
    checked_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- 3. Row Level Security for Price History
ALTER TABLE public.price_history ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view price history of own competitors" ON public.price_history;
CREATE POLICY "Users can view price history of own competitors" ON public.price_history
    FOR SELECT USING (EXISTS (
        SELECT 1 FROM public.competitors 
        JOIN public.products ON products.id = competitors.product_id
        WHERE competitors.id = price_history.competitor_id AND products.user_id = auth.uid()
    ));
