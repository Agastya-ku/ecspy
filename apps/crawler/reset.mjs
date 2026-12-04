import { createClient } from '@supabase/supabase-js';
import fs from 'fs';

// Try to read .env file for Supabase URL and Key
let url = process.env.NEXT_PUBLIC_SUPABASE_URL || 'http://127.0.0.1:54321';
let key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

try {
  const envFile = fs.readFileSync('../web/.env.local', 'utf8');
  const urlMatch = envFile.match(/NEXT_PUBLIC_SUPABASE_URL=(.+)/);
  const keyMatch = envFile.match(/NEXT_PUBLIC_SUPABASE_ANON_KEY=(.+)/);
  if (urlMatch) url = urlMatch[1].trim();
  if (keyMatch) key = keyMatch[1].trim();
} catch (e) {
  // Ignore
}

const supabase = createClient(url, key);

async function run() {
  console.log("Resetting all next_scan_at times to NOW()...");
  const { error } = await supabase
    .from('products')
    .update({ next_scan_at: new Date().toISOString() })
    .neq('id', '0'); // update all
    
  if (error) {
    console.error("Error:", error);
  } else {
    console.log("Success! Products are now due for scanning.");
  }
}

run();
