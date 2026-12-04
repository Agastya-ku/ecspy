import { ExtractorConfig, MarketplaceAdapter } from './marketplace.adapter';

export class AmazonAdapter extends MarketplaceAdapter {
  protected config: ExtractorConfig = {
    marketplace: 'Amazon',
    selectors: {
      title: ['#productTitle', '.product-title-word-break', 'h1.a-size-large', '#title'],
      price: ['.a-price-whole', '.a-offscreen', 'span.a-price span.a-offscreen', '#corePriceDisplay_desktop_feature_div .a-price-whole'],
      originalPrice: ['span.a-text-price span[aria-hidden="true"]', '.basisPrice .a-offscreen', '#listPrice'],
      image: ['#landingImage', '#imgBlkFront', 'img[data-a-dynamic-image]'],
      stock: ['#availability', '#outOfStock'],
      brand: ['#bylineInfo', '.po-brand .a-span9 span']
    }
  };
}
