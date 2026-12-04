import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
// Load crawler .env for supabase URL and Service Role Key
dotenv.config({ path: 'apps/crawler/.env' });

async function run() {
  console.log("=== HEALTH CHECK PART 2 ===");
  // 7. Supabase connection
  try {
    const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);
    const { data, error } = await sb.from('products').select('id').limit(1);
    if (error) throw error;
    console.log("7. Supabase connection: PASS");
    
    // 18. Scan logs
    const { error: e18 } = await sb.from('scan_logs').select('id').limit(1);
    console.log(e18 ? "18. Scan logs: FAIL (" + e18.message + ")" : "18. Scan logs: PASS");

    // 19. Alerts
    const { error: e19 } = await sb.from('alerts').select('id').limit(1);
    console.log(e19 ? "19. Alerts: FAIL (" + e19.message + ")" : "19. Alerts: PASS");

    // 20. Price history
    const { error: e20 } = await sb.from('price_history').select('id').limit(1);
    console.log(e20 ? "20. Price history: FAIL (" + e20.message + ")" : "20. Price history: PASS");

  } catch (e) {
    console.log("7. Supabase connection: FAIL (" + e.message + ")");
  }

  // Load root .env for OpenAI Key
  dotenv.config({ path: '.env', override: true });
  // 8. OpenAI API
  try {
    const res = await globalThis.fetch('https://api.openai.com/v1/models', {
      headers: { 'Authorization': `Bearer ${process.env.OPENAI_API_KEY}` }
    });
    const data = await res.json();
    if (res.ok) {
      console.log("8. OpenAI API connection: PASS");
    } else {
      console.log("8. OpenAI API connection: FAIL (" + JSON.stringify(data.error) + ")");
    }
  } catch (e) {
    console.log("8. OpenAI API connection: FAIL (" + e.message + ")");
  }
}

run().catch(console.error);
