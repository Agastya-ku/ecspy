-- Phase 4: Product Import and AI Competitor Tracking

-- 1. Modify Products Table
ALTER TABLE public.products
  RENAME COLUMN created_by TO user_id;

ALTER TABLE public.products
  RENAME COLUMN marketplace TO store_name;

ALTER TABLE public.products
  RENAME COLUMN base_price TO current_price;

ALTER TABLE public.products
  RENAME COLUMN product_image TO image;

ALTER TABLE public.products
  ADD COLUMN description TEXT,
  ADD COLUMN currency TEXT DEFAULT 'INR',
  ADD COLUMN availability TEXT DEFAULT 'In Stock',
  ADD COLUMN min_margin NUMERIC(10, 2),
  ADD COLUMN target_price NUMERIC(10, 2),
  ADD COLUMN status TEXT DEFAULT 'active',
  ADD COLUMN updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now());

-- 2. Modify Competitors Table
ALTER TABLE public.competitors
  RENAME COLUMN marketplace TO store_name;

ALTER TABLE public.competitors
  ADD COLUMN title TEXT,
  ADD COLUMN currency TEXT DEFAULT 'INR',
  ADD COLUMN image TEXT,
  ADD COLUMN match_score NUMERIC(5, 2),
  ADD COLUMN created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
  ADD COLUMN updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now());

-- 3. Modify Price History Table
ALTER TABLE public.price_history
  RENAME COLUMN recorded_at TO checked_at;

ALTER TABLE public.price_history
  ADD COLUMN stock_status TEXT;
