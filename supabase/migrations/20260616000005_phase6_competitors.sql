-- Phase 6: Competitor Sources Extraction (Production Fix)

ALTER TABLE public.competitors
  ADD COLUMN IF NOT EXISTS price_difference NUMERIC(10, 2),
  ADD COLUMN IF NOT EXISTS percentage_change NUMERIC(5, 2),
  ADD COLUMN IF NOT EXISTS direction TEXT;
