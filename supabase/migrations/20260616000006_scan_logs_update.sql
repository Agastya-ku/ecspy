-- Phase 5.1: Scan Logs Update for Better Debugging

-- Add fields to scan_logs to track exact extracted data directly
ALTER TABLE public.scan_logs
ADD COLUMN IF NOT EXISTS url TEXT,
ADD COLUMN IF NOT EXISTS marketplace TEXT,
ADD COLUMN IF NOT EXISTS price_found NUMERIC,
ADD COLUMN IF NOT EXISTS stock_found TEXT;
