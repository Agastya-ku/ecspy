import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

export const dynamic = 'force-dynamic';

export async function GET() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
  
  const supabase = createClient(supabaseUrl, supabaseKey);
  const { data: logs, error: logsError } = await supabase.from('monitoring_logs').select('event_type, description, created_at').order('created_at', { ascending: false }).limit(5);
  const { data: products, error: productsError } = await supabase.from('products').select('id, next_scan_at, activity_score, scan_frequency_minutes, created_by').limit(5);
  
  return NextResponse.json({ logs, logsError, products, productsError, url: supabaseUrl });
}
