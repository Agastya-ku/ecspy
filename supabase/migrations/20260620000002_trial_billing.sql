-- Add trial and billing columns to profiles table
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS trial_started_at TIMESTAMP WITH TIME ZONE,
ADD COLUMN IF NOT EXISTS trial_ends_at TIMESTAMP WITH TIME ZONE,
ADD COLUMN IF NOT EXISTS plan_name TEXT DEFAULT '7-Day Free Trial',
ADD COLUMN IF NOT EXISTS billing_status TEXT DEFAULT 'trial';

-- Update the handle_new_user trigger to populate trial fields
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.profiles (
    id, 
    full_name, 
    avatar_url, 
    company_name,
    subscription,
    plan_name,
    trial_started_at,
    trial_ends_at,
    billing_status,
    role,
    created_at,
    last_login
  )
  VALUES (
    new.id, 
    COALESCE(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)), 
    new.raw_user_meta_data->>'avatar_url',
    new.raw_user_meta_data->>'company_name',
    '7-Day Free Trial',
    '7-Day Free Trial',
    NOW(),
    NOW() + interval '7 days',
    'trial',
    'user',
    NOW(),
    NOW()
  )
  ON CONFLICT (id) DO NOTHING;
  
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
