import { createClient } from '@supabase/supabase-js';

const url = process.env.NEXT_PUBLIC_SUPABASE_URL || 'http://127.0.0.1:54321';
const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!url || !key) {
  console.error("Missing Supabase credentials");
  process.exit(1);
}

const supabase = createClient(url, key);

async function run() {
  console.log("Resetting all next_scan_at times to NOW()...");
  const { error } = await supabase
    .from('products')
    .update({ next_scan_at: new Date().toISOString() })
    .not('id', 'eq', '0'); // Dummy condition to update all rows
    
  if (error) {
    console.error("Error:", error);
  } else {
    console.log("Successfully reset next_scan_at. The scheduler will pick them up on the next 10-minute tick.");
  }
}

run();
