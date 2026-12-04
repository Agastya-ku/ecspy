import { ExtractorConfig, MarketplaceAdapter } from './marketplace.adapter';

export class NykaaAdapter extends MarketplaceAdapter {
  protected config: ExtractorConfig = {
    marketplace: 'Nykaa',
    selectors: {
      title: ['h1', 'h1.product-title'],
      price: ['.css-1jczs19', '.price-info', '.css-1vzz8q'],
      originalPrice: ['.css-17x46n5', '.mrp-price'],
      image: ['.css-1b1z10n', 'img.css-1vzz8q'],
      stock: ['.css-1t6y72z', '.out-of-stock'],
      brand: ['h1.product-title', 'h1']
    }
  };
}
