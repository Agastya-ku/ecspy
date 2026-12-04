import { chromium } from 'playwright';
import { FlipkartAdapter } from './spiders/adapters/flipkart.adapter';

async function test() {
  console.log("Launching Playwright Chromium browser...");
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    viewport: { width: 1280, height: 720 },
  });
  const page = await context.newPage();

  const url = 'https://www.flipkart.com/apple-iphone-15-black-128-gb/p/itm6ac6485515ae4';
  console.log(`Navigating to Flipkart URL: ${url}...`);
  
  try {
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 });
    console.log("Extracting Flipkart product data using FlipkartAdapter...");
    const adapter = new FlipkartAdapter();
    const result = await adapter.extract(page);
    console.log("\n========================================");
    console.log("✅ FLIPKART SCRAPE SUCCESS:");
    console.log(JSON.stringify(result, null, 2));
    console.log("========================================\n");
  } catch (error: any) {
    console.error("❌ FLIPKART SCRAPE FAILED:", error.message);
  } finally {
    await browser.close();
  }
}

test();
