import { Page } from 'playwright';
import * as fs from 'fs';
import * as path from 'path';
import { ISpiderAdapter, ExtractionResult } from './spider.adapter.interface';

export interface ExtractorConfig {
  marketplace: string;
  selectors: {
    title: string[];
    price: string[];
    originalPrice: string[];
    image: string[];
    stock?: string[];
    brand?: string[];
    seller?: string[];
    sku?: string[];
    rating?: string[];
    reviewCount?: string[];
    description?: string[];
  };
}

export class ExtractionError extends Error {
  constructor(public message: string, public details: any) {
    super(message);
    this.name = 'ExtractionError';
  }
}

export abstract class MarketplaceAdapter implements ISpiderAdapter {
  protected abstract config: ExtractorConfig;
  protected diagnostics: string[] = [];
  protected selectorsTried: string[] = [];

  protected logDiagnostic(message: string) {
    const time = new Date().toISOString().split('T')[1].split('.')[0];
    this.diagnostics.push(`[${time}] ${message}`);
  }

  protected resetState() {
    this.diagnostics = [];
    this.selectorsTried = [];
  }

  protected parsePrice(priceStr: string | null | undefined): number {
    if (!priceStr) return 0;
    return parseFloat(priceStr.replace(/[^0-9.]/g, '')) || 0;
  }

  protected async saveDebugFiles(page: Page, failedStep: string): Promise<void> {
    try {
      const logsDir = path.join(process.cwd(), 'scraper_logs');
      if (!fs.existsSync(logsDir)) {
        fs.mkdirSync(logsDir, { recursive: true });
      }
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
      const prefix = `${this.config.marketplace.toLowerCase()}_fail_${timestamp}`;

      const htmlPath = path.join(logsDir, `${prefix}.html`);
      const imgPath = path.join(logsDir, `${prefix}.jpg`);

      const html = await page.content();
      fs.writeFileSync(htmlPath, html);

      await page.screenshot({ path: imgPath, type: 'jpeg', quality: 60 });

      this.logDiagnostic(`FATAL: Failed at step '${failedStep}'. Saved debug HTML & Screenshot to ${logsDir}`);
    } catch (e) {
      this.logDiagnostic(`Failed to save debug files: ${(e as any).message}`);
    }
  }

  protected throwStructuredError(reason: string, step: string): never {
    throw new ExtractionError(reason, {
      success: false,
      reason,
      marketplace: this.config.marketplace,
      step,
      selectorsTried: this.selectorsTried,
      diagnostics: this.diagnostics
    });
  }

  protected async extractWithFallbacks(page: Page, selectors: string[], extractType: 'text' | 'src' | 'value' = 'text'): Promise<string> {
    this.logDiagnostic(`Attempting to extract ${extractType} using ${selectors.length} selectors: ${selectors.join(', ')}`);
    for (const selector of selectors) {
      this.selectorsTried.push(selector);
      try {
        let result = '';
        if (extractType === 'text') {
          result = await page.locator(selector).first().textContent({ timeout: 2000 }) || '';
        } else if (extractType === 'src') {
          result = await page.locator(selector).first().getAttribute('src', { timeout: 2000 }) || '';
        } else if (extractType === 'value') {
          result = await page.locator(selector).first().getAttribute('value', { timeout: 2000 }) || '';
        }

        if (result && result.trim() !== '') {
          this.logDiagnostic(`SUCCESS: Selector '${selector}' matched. Extracted length: ${result.trim().length}`);
          return result.trim();
        } else {
          this.logDiagnostic(`SKIP: Selector '${selector}' found but was empty.`);
        }
      } catch (e: any) {
        this.logDiagnostic(`FAIL: Selector '${selector}' timed out or not found.`);
      }
    }
    this.logDiagnostic(`ERROR: All ${selectors.length} selectors failed.`);
    return '';
  }

  async extract(page: Page): Promise<ExtractionResult> {
    this.resetState();
    const maxRetries = 1;
    let attempt = 0;

    while (attempt <= maxRetries) {
      attempt++;
      this.logDiagnostic(`Scraping ${page.url()} (Attempt ${attempt}/${maxRetries + 1})`);
      this.selectorsTried = [];

      try {
        this.logDiagnostic('Waiting for networkidle...');
        await page.waitForLoadState('networkidle', { timeout: 35000 }).catch(() => {
          this.logDiagnostic('Warning: networkidle timeout reached, proceeding anyway');
        });

        // 1. CAPTCHA Check
        const isCaptcha = await page.locator('text="Please verify you are a human"').count().catch(() => 0);
        const amzCaptcha = await page.locator('form[action="/errors/validateCaptcha"]').count().catch(() => 0);
        if (isCaptcha > 0 || amzCaptcha > 0) {
           this.throwStructuredError('CAPTCHA_DETECTED', 'Anti-Bot Check');
        }

        // 2. Extract Title
        this.logDiagnostic('Extracting Title...');
        let title = await this.extractWithFallbacks(page, this.config.selectors.title, 'text');
        
        if (!title) {
          this.logDiagnostic('Title selectors failed. Trying fallbacks...');
          this.selectorsTried.push('document.title');
          this.selectorsTried.push('meta[property="og:title"]');
          
          title = await page.evaluate(() => {
            const h1 = document.querySelector('h1');
            if (h1 && h1.textContent) return h1.textContent.trim();
            const ogTitle = document.querySelector('meta[property="og:title"]');
            if (ogTitle) return ogTitle.getAttribute('content');
            return document.title.split('|')[0].trim();
          }) || '';
        }

        if (!title) {
          await this.saveDebugFiles(page, 'Title Extraction');
          this.throwStructuredError('TITLE_NOT_FOUND', 'Title Extraction');
        }

        // 3. Extract Price
        this.logDiagnostic('Extracting Price...');
        let currentPrice = 0;
        const priceStr = await this.extractWithFallbacks(page, this.config.selectors.price, 'text');
        
        if (priceStr) {
          currentPrice = this.parsePrice(priceStr);
        } else {
          this.selectorsTried.push('xpath=//text()[contains(., "₹")]');
          const prices = await page.evaluate(() => {
               const nodes = document.evaluate('//text()[contains(., "₹")]', document, null, XPathResult.ORDERED_NODE_SNAPSHOT_TYPE, null);
               const p = [];
               for (let i = 0; i < nodes.snapshotLength; i++) {
                   const text = nodes.snapshotItem(i)?.textContent?.trim() || '';
                   if (text.match(/^₹[0-9,]+(\.[0-9]+)?$/)) {
                       p.push(text);
                   }
               }
               return p;
          });
          if (prices.length > 0) currentPrice = this.parsePrice(prices[0]);
        }

        if (currentPrice <= 0) {
          await this.saveDebugFiles(page, 'Price Extraction');
          this.throwStructuredError('PRICE_NOT_FOUND', 'Price Extraction');
        }

        // 4. Extract Original Price
        this.logDiagnostic('Extracting Original Price...');
        const origPriceStr = await this.extractWithFallbacks(page, this.config.selectors.originalPrice, 'text');
        let originalPrice = this.parsePrice(origPriceStr);
        if (originalPrice <= 0) originalPrice = currentPrice;

        // 5. Extract Image
        this.logDiagnostic('Extracting Image...');
        let image = await this.extractWithFallbacks(page, this.config.selectors.image, 'src');
        
        if (!image) {
          this.selectorsTried.push('meta[property="og:image"]');
          this.selectorsTried.push('meta[name="twitter:image"]');
          image = await page.evaluate(() => {
              const ogImage = document.querySelector('meta[property="og:image"]');
              if (ogImage) return ogImage.getAttribute('content');
              const twitterImage = document.querySelector('meta[name="twitter:image"]');
              if (twitterImage) return twitterImage.getAttribute('content');
              return '';
          }) || '';
        }

        // 6. Extract Brand
        this.logDiagnostic('Extracting Brand...');
        let brand = 'Unknown';
        if (this.config.selectors.brand) {
          brand = await this.extractWithFallbacks(page, this.config.selectors.brand, 'text') || 'Unknown';
        }
        if (brand === 'Unknown') brand = title.split(' ')[0] || 'Unknown';

        // 7. Extract Stock Status
        this.logDiagnostic('Extracting Stock Status...');
        let stockStatus: 'IN_STOCK' | 'OUT_OF_STOCK' | 'UNKNOWN' = 'IN_STOCK';
        let isAvailable = true;

        let stockText = '';
        if (this.config.selectors.stock && this.config.selectors.stock.length > 0) {
           stockText = await this.extractWithFallbacks(page, this.config.selectors.stock, 'text');
        }

        if (stockText.toLowerCase().includes('out of stock') || stockText.toLowerCase().includes('currently unavailable')) {
            stockStatus = 'OUT_OF_STOCK';
            isAvailable = false;
        } else if (!stockText) {
             this.selectorsTried.push('evaluate=stockStatus');
             const isOutOfStock = await page.evaluate(() => {
                  const text = document.body.innerText.toLowerCase();
                  if (text.includes('sold out') || text.includes('currently unavailable') || text.includes('out of stock')) return true;
                  
                  const buttons = Array.from(document.querySelectorAll('button'));
                  const buyBtn = buttons.find(b => b.textContent?.toLowerCase().includes('buy now') || b.textContent?.toLowerCase().includes('add to cart'));
                  if (buyBtn && (buyBtn as HTMLButtonElement).disabled) return true;
                  
                  if (!buttons.some(b => b.textContent?.toLowerCase().includes('buy now')) && !buttons.some(b => b.textContent?.toLowerCase().includes('add to cart'))) {
                      return true;
                  }
                  
                  return false;
             });
             if (isOutOfStock) {
                 stockStatus = 'OUT_OF_STOCK';
                 isAvailable = false;
             }
        }

        // 8. Extract Seller (Optional)
        this.logDiagnostic('Extracting Seller...');
        let seller = this.config.marketplace;
        if (this.config.selectors.seller && this.config.selectors.seller.length > 0) {
          seller = await this.extractWithFallbacks(page, this.config.selectors.seller, 'text') || seller;
        }

        // 9. Extract SKU (Optional)
        this.logDiagnostic('Extracting SKU...');
        let sku: string | null = null;
        if (this.config.selectors.sku && this.config.selectors.sku.length > 0) {
          sku = await this.extractWithFallbacks(page, this.config.selectors.sku, 'text') || null;
        }

        // 10. Extract Rating (Optional)
        this.logDiagnostic('Extracting Rating...');
        let rating: number | null = null;
        if (this.config.selectors.rating && this.config.selectors.rating.length > 0) {
          const ratingStr = await this.extractWithFallbacks(page, this.config.selectors.rating, 'text');
          if (ratingStr) {
            const parsed = parseFloat(ratingStr.replace(/[^0-9.]/g, ''));
            if (!isNaN(parsed) && parsed > 0) rating = parsed;
          }
        }

        // 11. Extract Review Count (Optional)
        this.logDiagnostic('Extracting Review Count...');
        let reviewCount: number | null = null;
        if (this.config.selectors.reviewCount && this.config.selectors.reviewCount.length > 0) {
          const revStr = await this.extractWithFallbacks(page, this.config.selectors.reviewCount, 'text');
          if (revStr) {
            const parsed = parseInt(revStr.replace(/[^0-9]/g, ''), 10);
            if (!isNaN(parsed) && parsed >= 0) reviewCount = parsed;
          }
        }

        // 12. Extract Description (Optional)
        this.logDiagnostic('Extracting Description...');
        let description: string | null = null;
        if (this.config.selectors.description && this.config.selectors.description.length > 0) {
          description = await this.extractWithFallbacks(page, this.config.selectors.description, 'text') || null;
        }

        let discountPercentage = 0;
        if (originalPrice > currentPrice) {
          discountPercentage = Math.round(((originalPrice - currentPrice) / originalPrice) * 100);
        }

        this.logDiagnostic('Extraction Successful');
        return {
          productName: title,
          currentPrice: currentPrice,
          originalPrice: originalPrice,
          currency: 'INR',
          stockStatus: stockStatus,
          isAvailable: isAvailable,
          discountPercentage: discountPercentage,
          productUrl: page.url(),
          imageUrl: image || null,
          brand: brand === 'Unknown' ? null : brand,
          seller: seller,
          sku: sku,
          rating: rating,
          reviewCount: reviewCount,
          description: description,
          timestamp: new Date(),
        };

      } catch (error: any) {
        if (error.name === 'ExtractionError') {
          if (attempt > maxRetries) throw error;
        } else {
          this.logDiagnostic(`Unexpected error on attempt ${attempt}: ${error.message}`);
        }

        if (attempt > maxRetries) {
          this.throwStructuredError('GENERAL_EXTRACTION_FAILURE', 'General Extraction');
        }
        
        this.logDiagnostic('Reloading page for retry...');
        await new Promise(resolve => setTimeout(resolve, 2000));
        await page.reload({ waitUntil: 'networkidle' }).catch(() => {});
      }
    }

    this.throwStructuredError('UNKNOWN_FAILURE', 'General Extraction');
  }
}
