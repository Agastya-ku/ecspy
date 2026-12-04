-- Phase 9: Manual Variant Selection

ALTER TABLE public.competitors
ADD COLUMN IF NOT EXISTS tracked_variant TEXT;

-- We don't add VARIANT_UNAVAILABLE to a Postgres enum or check constraint if there isn't one.
-- Previously we saw that `stock_status` in `competitors` is just `TEXT`.
