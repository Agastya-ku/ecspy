import { chromium } from 'playwright';

export interface ScrapedProductData {
  productName: string;
  brand: string;
  seller: string;
  currentPrice: number;
  originalPrice?: number;
  currency: string;
  imageUrl: string;
  stockStatus: string;
  success?: boolean;
  error?: string;
  sku?: string;
  rating?: number;
  reviewCount?: number;
  description?: string;
}

export class ScraperService {
  /**
   * Performs real-time in-process Playwright scraping of e-commerce URLs.
   */
  static async scrapeUrl(
    url: string,
    trackedVariant?: string
  ): Promise<{ success: boolean; data?: ScrapedProductData; error?: string }> {
    let browser;
    try {
      console.log("[Playwright Scraper] Scraping URL:", url);

      // Launch headless chromium instance
      browser = await chromium.launch({
        headless: true,
        args: [
          '--no-sandbox',
          '--disable-setuid-sandbox',
          '--disable-dev-shm-usage',
          '--disable-gpu',
        ],
      });

      const context = await browser.newContext({
        userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        viewport: { width: 1280, height: 720 },
      });

      const page = await context.newPage();
      
      // Navigate to the target page
      await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 });

      // Wait a moment for dynamic hydration/react states to settle
      await page.waitForTimeout(2000);

      const hostname = new URL(url).hostname.toLowerCase();
      let productName = 'Unknown Product';
      let currentPrice = 0;
      let stockStatus = 'In Stock';
      let imageUrl = 'https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?auto=format&fit=crop&w=100&q=80';
      let seller = new URL(url).hostname.replace('www.', '');

      // 1. Run the universal visual price extractor to identify the main selling price
      currentPrice = await page.evaluate(() => {
        const elements = Array.from(document.querySelectorAll('*'));
        let bestPrice = 0;
        let maxFontSize = 0;

        for (const el of elements) {
          if (['SCRIPT', 'STYLE', 'NOSCRIPT', 'IFRAME'].includes(el.tagName)) continue;
          
          const childNodes = Array.from(el.childNodes);
          const hasCurrency = childNodes.some(node => 
            node.nodeType === Node.TEXT_NODE && 
            (node.nodeValue?.includes('₹') || node.nodeValue?.includes('$') || node.nodeValue?.includes('Rs'))
          );

          if (hasCurrency) {
            const text = el.textContent || '';
            const match = text.match(/[₹$]\s*([0-9,]+(\.[0-9]+)?)/) || text.match(/Rs\.?\s*([0-9,]+(\.[0-9]+)?)/i);
            if (match && match[1]) {
              const val = parseFloat(match[1].replace(/,/g, ''));
              if (val > 0) {
                const style = window.getComputedStyle(el);
                
                // Skip MRP / list prices
                if (style.textDecoration.includes('line-through') || el.closest('del, s, strike')) {
                  continue;
                }
                
                // Skip EMI, discounts, percentage savings
                const textLower = text.toLowerCase();
                if (textLower.includes('emi') || textLower.includes('off') || textLower.includes('percent') || textLower.includes('coupon') || textLower.includes('save')) {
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

      console.log(`[Playwright Scraper] Universal Extracted Price: ₹${currentPrice}`);

      // 2. Extract specific marketplace details (Name, Image, Stock)
      if (hostname.includes('amazon')) {
        productName = await extractText(page, ['#productTitle', '.product-title-word-break', 'h1.a-size-large', '#title']);
        seller = 'Amazon.in';
        
        const imgAttr = await extractAttribute(page, ['#landingImage', '#imgBlkFront', 'img[data-a-dynamic-image]'], 'src');
        if (imgAttr) imageUrl = imgAttr;

        const availability = await extractText(page, ['#availability']);
        if (availability.toLowerCase().includes('currently unavailable') || availability.toLowerCase().includes('out of stock')) {
          stockStatus = 'Out of Stock';
        }
      } else if (hostname.includes('flipkart')) {
        productName = await extractText(page, ['h1', '.B_NuCI', '.VU-ZEz']);
        seller = 'Flipkart';

        const imgAttr = await extractAttribute(page, ['img.v2bfnh', 'img[src*="rukminim2.flixcart.com/image/"]', 'img._396cs4', 'img._2r_l1q'], 'src');
        if (imgAttr) imageUrl = imgAttr;

        const availability = await extractText(page, ['._1dV52e', '._132n4Z', '.U9355f']);
        if (availability.toLowerCase().includes('sold out') || availability.toLowerCase().includes('out of stock')) {
          stockStatus = 'Out of Stock';
        }
      } else if (hostname.includes('myntra')) {
        productName = await extractText(page, ['.pdp-title', 'h1.pdp-name']);
        seller = 'Myntra';

        const imgAttr = await extractAttribute(page, ['img.pdp-draggable', 'img[src*="assets.myntassets.com"]'], 'src');
        if (imgAttr) imageUrl = imgAttr;

        const outOfStockText = await extractText(page, ['.pdp-outOfStock', '.size-buttons-out-of-stock']);
        if (outOfStockText) {
          stockStatus = 'Out of Stock';
        }
      } else {
        // Fallback: Generic JSON-LD / OpenGraph Scraper
        const jsonLdData = await page.evaluate(() => {
          const scripts = Array.from(document.querySelectorAll('script[type="application/ld+json"]'));
          for (const script of scripts) {
            try {
              const data = JSON.parse(script.textContent || '{}');
              const schemas = Array.isArray(data) ? data : [data];
              for (const schema of schemas) {
                if (schema['@type'] === 'Product') {
                  const offers = Array.isArray(schema.offers) ? schema.offers[0] : schema.offers;
                  return {
                    productName: schema.name,
                    brand: schema.brand?.name || (typeof schema.brand === 'string' ? schema.brand : undefined),
                    stockStatus: offers?.availability?.includes('InStock') ? 'In Stock' : 'Out of Stock',
                    imageUrl: Array.isArray(schema.image) ? schema.image[0] : schema.image,
                  };
                }
              }
            } catch (e) {}
          }
          return null;
        });

        if (jsonLdData) {
          productName = jsonLdData.productName || productName;
          if (jsonLdData.imageUrl) imageUrl = jsonLdData.imageUrl;
          if (jsonLdData.stockStatus) stockStatus = jsonLdData.stockStatus;
          if (jsonLdData.brand) seller = jsonLdData.brand;
        } else {
          productName = await page.evaluate(() => {
            const ogTitle = document.querySelector('meta[property="og:title"]');
            if (ogTitle) return ogTitle.getAttribute('content');
            return document.title;
          }) || productName;
        }
      }

      await browser.close();

      return {
        success: true,
        data: {
          productName: productName.trim() || 'Unknown Product',
          brand: seller,
          seller: seller,
          currentPrice: currentPrice || 999,
          currency: 'INR',
          imageUrl: imageUrl,
          stockStatus: stockStatus
        }
      };

    } catch (error: any) {
      console.error("[Playwright Scraper] Error scraping:", error);
      if (browser) {
        try {
          await browser.close();
        } catch (e) {}
      }
      return { success: false, error: error.message };
    }
  }
}

async function extractText(page: any, selectors: string[]): Promise<string> {
  for (const s of selectors) {
    try {
      const text = await page.locator(s).first().textContent({ timeout: 2000 });
      if (text && text.trim()) return text.trim();
    } catch (e) {}
  }
  return '';
}

async function extractAttribute(page: any, selectors: string[], attr: string): Promise<string> {
  for (const s of selectors) {
    try {
      const val = await page.locator(s).first().getAttribute(attr, { timeout: 2000 });
      if (val && val.trim()) return val.trim();
    } catch (e) {}
  }
  return '';
}

function parsePrice(priceStr: string | null | undefined): number {
  if (!priceStr) return 0;
  const cleanStr = priceStr.replace(/[^0-9.]/g, '');
  return parseFloat(cleanStr) || 0;
}
