import { Page } from 'playwright';
import { ISpiderAdapter, ExtractionResult } from './spider.adapter.interface';
import { Logger } from '@nestjs/common';

export class GenericAdapter implements ISpiderAdapter {
  private readonly logger = new Logger(GenericAdapter.name);

  async extract(page: Page): Promise<ExtractionResult> {
    this.logger.debug(`Attempting JSON-LD/OpenGraph extraction for ${page.url()}`);
    
    // Attempt to extract standard JSON-LD schema (Schema.org/Product)
    const jsonLdData = await page.evaluate(() => {
      const scripts = Array.from(document.querySelectorAll('script[type="application/ld+json"]'));
      for (const script of scripts) {
        try {
          const data = JSON.parse(script.textContent || '{}');
          // Sometimes data is an array of schemas
          const schemas = Array.isArray(data) ? data : [data];
          for (const schema of schemas) {
            if (schema['@type'] === 'Product') {
              const offers = Array.isArray(schema.offers) ? schema.offers[0] : schema.offers;
              return {
                productName: schema.name,
                brand: schema.brand?.name || typeof schema.brand === 'string' ? schema.brand : undefined,
                currentPrice: offers?.price ? parseFloat(offers.price) : undefined,
                currency: offers?.priceCurrency || 'USD',
                stockStatus: offers?.availability?.includes('InStock') ? 'IN_STOCK' : 'OUT_OF_STOCK',
                imageUrl: Array.isArray(schema.image) ? schema.image[0] : schema.image,
              };
            }
          }
        } catch (e) {
          // ignore parse errors
        }
      }
      return null;
    });

    if (jsonLdData && jsonLdData.currentPrice !== undefined) {
      return {
        productName: jsonLdData.productName || 'Unknown Product',
        brand: jsonLdData.brand,
        currentPrice: jsonLdData.currentPrice,
        currency: jsonLdData.currency,
        stockStatus: jsonLdData.stockStatus as 'IN_STOCK' | 'OUT_OF_STOCK',
        isAvailable: jsonLdData.stockStatus === 'IN_STOCK',
        imageUrl: jsonLdData.imageUrl,
        productUrl: page.url(),
        timestamp: new Date(),
      };
    }

    throw new Error('Generic extraction failed. Fallback required.');
  }
}
