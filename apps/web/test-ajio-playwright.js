const { chromium } = require('playwright');

async function testAjioPlaywright() {
  const browser = await chromium.launch({
    headless: true,
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-blink-features=AutomationControlled',
    ],
  });
  const context = await browser.newContext({
    userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    viewport: { width: 1920, height: 1080 },
    javaScriptEnabled: true,
    bypassCSP: true,
  });
  
  await context.addInitScript(() => {
    Object.defineProperty(navigator, 'webdriver', { get: () => false });
  });

  const page = await context.newPage();
  console.log("Going to URL...");
  const url = 'https://www.ajio.com/english-navy-slim-fit-shirt-with-patch-pocket/p/461067108_blue';
  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 });
  
  const title = await page.title();
  console.log("Title:", title);
  
  if (title === 'Access Denied') {
    console.log("Blocked by Akamai/Ajio WAF.");
  } else {
    const html = await page.content();
    const jsonMatch = html.match(/window\.__PRELOADED_STATE__ = ({.*?});/);
    if (jsonMatch) {
      console.log("Found Preloaded State JSON!");
      const data = JSON.parse(jsonMatch[1]);
      const product = data.product.productDetails;
      console.log("Product Name:", product.name);
      console.log("Product Price:", product.price.displayformattedValue);
    } else {
      console.log("No preloaded state found. Let's try DOM.");
      const priceElement = await page.$('.prod-sp');
      if (priceElement) {
        const priceText = await priceElement.innerText();
        console.log("Found DOM Price:", priceText);
      } else {
        console.log("Price element not found.");
      }
    }
  }
  
  await browser.close();
}

testAjioPlaywright().catch(console.error);
