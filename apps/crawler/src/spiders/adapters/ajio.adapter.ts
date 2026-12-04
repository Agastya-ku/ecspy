import { ExtractorConfig, MarketplaceAdapter } from './marketplace.adapter';

export class AjioAdapter extends MarketplaceAdapter {
  protected config: ExtractorConfig = {
    marketplace: 'Ajio',
    selectors: {
      title: ['h1', 'h1.prod-name'],
      price: ['.prod-sp', '.prod-price'],
      originalPrice: ['.prod-cp'],
      image: ['.img-zoom', 'img.rilrtl-lazy-img'],
      stock: ['.out-of-stock'],
      brand: ['h2.brand-name']
    }
  };
}
