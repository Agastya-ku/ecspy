import { Page } from 'playwright';
import { ISpiderAdapter, ExtractionResult } from './spider.adapter.interface';

export class MockAdapter implements ISpiderAdapter {
  name = 'mock';

  canHandle(url: string): boolean {
    return url.includes('mock.com');
  }

  // We use static state to orchestrate tests
  static mockState: Record<string, any> = {};

  async extract(page: Page): Promise<ExtractionResult> {
    const url = page.url() || 'https://mock.com/product/1';
    
    const defaultData = {
      title: 'Mock Product',
      currentPrice: 1000,
      originalPrice: 1500,
      discountPercentage: 33,
      stockStatus: 'IN_STOCK' as 'IN_STOCK' | 'OUT_OF_STOCK' | 'UNKNOWN',
      seller: 'Mock Seller',
      imageUrl: 'http://mock.com/img.jpg',
      marketplace: 'mock',
      currency: 'INR',
      isAvailable: true
    };

    // Allow tests to override extraction result per URL
    if (MockAdapter.mockState[url] === 'ERROR') {
      const error: any = new Error('Forced extraction error');
      error.name = 'ExtractionError';
      error.details = { success: false, reason: 'Forced extraction error' };
      throw error;
    }

    const state = MockAdapter.mockState[url] || {};
    
    return {
      productName: state.title || defaultData.title,
      currentPrice: state.currentPrice !== undefined ? state.currentPrice : defaultData.currentPrice,
      originalPrice: state.originalPrice !== undefined ? state.originalPrice : defaultData.originalPrice,
      discountPercentage: state.discountPercentage !== undefined ? state.discountPercentage : defaultData.discountPercentage,
      stockStatus: state.stockStatus || defaultData.stockStatus,
      seller: state.seller || defaultData.seller,
      imageUrl: state.imageUrl || defaultData.imageUrl,
      productUrl: url,
      currency: state.currency || defaultData.currency,
      isAvailable: state.stockStatus === 'OUT_OF_STOCK' ? false : defaultData.isAvailable,
      timestamp: new Date()
    };
  }
}
