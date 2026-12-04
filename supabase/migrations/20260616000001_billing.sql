-- Phase 3 Billing Migration

-- Add new billing fields to the subscriptions table
ALTER TABLE public.subscriptions
  ADD COLUMN plan_name TEXT DEFAULT 'Free' NOT NULL,
  ADD COLUMN billing_cycle TEXT DEFAULT 'month',
  ADD COLUMN amount NUMERIC(10, 2) DEFAULT 0,
  ADD COLUMN payment_provider TEXT,
  ADD COLUMN payment_id TEXT,
  ADD COLUMN starts_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
  ADD COLUMN expires_at TIMESTAMP WITH TIME ZONE,
  ADD COLUMN created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
  ADD COLUMN updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now());

-- Update the handle_new_user() function to also insert a Free subscription
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  -- Insert into profiles
  INSERT INTO public.profiles (id, full_name, avatar_url)
  VALUES (new.id, new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'avatar_url');
  
  -- Automatically grant a Free subscription
  INSERT INTO public.subscriptions (user_id, status, plan_id, plan_name, amount)
  VALUES (new.id, 'active', 'free', 'Free', 0);

  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
