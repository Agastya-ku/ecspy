import { ExtractorConfig, MarketplaceAdapter } from './marketplace.adapter';

export class MyntraAdapter extends MarketplaceAdapter {
  protected config: ExtractorConfig = {
    marketplace: 'Myntra',
    selectors: {
      title: ['h1', 'h1.pdp-title'],
      price: ['.pdp-price', '.pdp-discount-container strong'],
      originalPrice: ['.pdp-mrp s'],
      image: ['.image-grid-image', '.pdp-image-container img'],
      stock: ['.pdp-out-of-stock-container'],
      brand: ['h1.pdp-title', 'h1']
    }
  };
}
