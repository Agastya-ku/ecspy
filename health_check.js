import { Queue } from 'bullmq';
import Redis from 'ioredis';
import { createClient } from '@supabase/supabase-js';
import { chromium } from 'playwright';
import fetch from 'node-fetch'; // if available
import dotenv from 'dotenv';
dotenv.config();

async function run() {
  console.log("=== HEALTH CHECK ===");
  
  // 3. Redis
  try {
    const redis = new Redis({ host: 'localhost', port: 6379, maxRetriesPerRequest: 1 });
    await redis.ping();
    console.log("3. Redis connection: PASS");
    redis.disconnect();
  } catch (e) {
    console.log("3. Redis connection: FAIL (" + e.message + ")");
  }

  // 4. BullMQ queue
  try {
    const connection = { host: 'localhost', port: 6379 };
    const queue = new Queue('test_queue', { connection });
    await queue.add('test', { foo: 'bar' });
    console.log("4. BullMQ queue: PASS");
    await queue.close();
  } catch (e) {
    console.log("4. BullMQ queue: FAIL (" + e.message + ")");
  }

  // 5. Playwright & 6. Chromium launch
  try {
    const browser = await chromium.launch({ headless: true });
    const page = await browser.newPage();
    await page.setContent('<html><body><h1>Pass</h1></body></html>');
    const content = await page.content();
    if (content.includes('Pass')) {
      console.log("5. Playwright installation: PASS");
      console.log("6. Chromium launch: PASS");
    } else {
      throw new Error("Content mismatch");
    }
    await browser.close();
  } catch (e) {
    console.log("5. Playwright installation: FAIL (" + e.message + ")");
    console.log("6. Chromium launch: FAIL (" + e.message + ")");
  }

  // 7. Supabase connection
  try {
    const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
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
    console.log("18. Scan logs: FAIL (Database connection failed)");
    console.log("19. Alerts: FAIL (Database connection failed)");
    console.log("20. Price history: FAIL (Database connection failed)");
  }

  // 8. OpenAI API
  try {
    const res = await globalThis.fetch('https://api.openai.com/v1/models', {
      headers: { 'Authorization': `Bearer ${process.env.OPENAI_API_KEY}` }
    });
    const data = await res.json();
    if (res.ok) {
      console.log("8. OpenAI API connection: PASS");
    } else {
      console.log("8. OpenAI API connection: FAIL (" + JSON.stringify(data) + ")");
    }
  } catch (e) {
    console.log("8. OpenAI API connection: FAIL (" + e.message + ")");
  }

  // API endpoints
  const endpoints = [
    { name: '15. Product import endpoint', url: 'http://localhost:3000/api/products' },
    { name: '16. Competitor import endpoint', url: 'http://localhost:3000/api/competitors/add' },
  ];

  for (const ep of endpoints) {
    try {
      const res = await globalThis.fetch(ep.url, { method: 'POST', body: JSON.stringify({}) });
      // As long as we get a response (even 401 or 400), the endpoint exists and route is up
      if (res.status === 404) throw new Error("404 Not Found");
      console.log(`${ep.name}: PASS (Status: ${res.status})`);
    } catch (e) {
      console.log(`${ep.name}: FAIL (${e.message})`);
    }
  }
}

run().catch(console.error);
