import { chromium } from 'playwright';

async function test() {
  console.log("Launching Playwright Chromium browser...");
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    viewport: { width: 1280, height: 720 },
  });
  const page = await context.newPage();

  const url = 'https://www.flipkart.com/red-tape-men-solid-casual-yellow-shirt/p/itm3cf8aa1117345?pid=SHTH8H4JJ5QQZJCK';
  console.log(`Navigating to Flipkart URL: ${url}...`);
  
  try {
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.waitForTimeout(2000); // Wait for dynamic contents to render
    
    console.log("Executing universal price extractor inside the page...");
    const price = await page.evaluate(() => {
      const elements = Array.from(document.querySelectorAll('*'));
      let bestPrice = 0;
      let maxFontSize = 0;

      for (const el of elements) {
        if (['SCRIPT', 'STYLE', 'NOSCRIPT', 'IFRAME'].includes(el.tagName)) continue;
        
        const childNodes = Array.from(el.childNodes);
        const hasCurrency = childNodes.some(node => 
          node.nodeType === Node.TEXT_NODE && 
          (node.nodeValue?.includes('₹') || node.nodeValue?.includes('$'))
        );

        if (hasCurrency) {
          const text = el.textContent || '';
          const match = text.match(/[₹$]\s*([0-9,]+(\.[0-9]+)?)/);
          if (match && match[1]) {
            const val = parseFloat(match[1].replace(/,/g, ''));
            if (val > 0) {
              const style = window.getComputedStyle(el);
              
              // Skip line-through or MRP tags
              if (style.textDecoration.includes('line-through') || el.closest('del, s, strike')) {
                continue;
              }
              
              // Skip EMIs, discounts, or bank offers
              const textLower = text.toLowerCase();
              if (textLower.includes('emi') || textLower.includes('off') || textLower.includes('percent') || textLower.includes('coupon')) {
                continue;
              }

              const fontSize = parseFloat(style.fontSize) || 0;
              if (fontSize > maxFontSize) {
                bestPrice = val;
                maxFontSize = fontSize;
              }
            }
          }
        }
      }
      return bestPrice;
    });

    console.log("\n========================================");
    console.log(`✅ EXTRACTED PRICE: ₹${price}`);
    console.log("========================================\n");
  } catch (error: any) {
    console.error("❌ SCRAPE FAILED:", error.message);
  } finally {
    await browser.close();
  }
}

test();
