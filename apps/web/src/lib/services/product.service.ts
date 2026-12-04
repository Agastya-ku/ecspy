import { createClient } from '@/lib/supabase/server';
import { ScraperService } from './scraper.service';
import { SubscriptionService } from './subscription.service';

export class ProductService {
  /**
   * Imports a product by URL. Orchestrates scraping, AI extraction, and saving.
   */
  static async importProduct(userId: string, inputData: any) {
    const { allowed, limit } = await SubscriptionService.canAddProduct();
    if (!allowed) {
      throw new Error(`Subscription limit reached. Your plan allows up to ${limit} products.`);
    }

    const { url, category, brand, sku, minMargin, maxDiscount, targetPrice } = inputData;

    // 1. Scrape the URL using Playwright via BullMQ
    const scrapeResult = await ScraperService.scrapeUrl(url);
    if (!scrapeResult.success || !scrapeResult.data) {
      throw new Error(scrapeResult.error || "Failed to scrape product URL");
    }

    const scrapedData = scrapeResult.data;

    // 2. Save to Supabase
    const supabase = await createClient();
    
    const newProduct = {
      user_id: userId,
      name: scrapedData.productName,
      brand: brand || scrapedData.brand || 'Unknown',
      category: category || 'Uncategorized',
      sku: sku || null,
      product_url: url,
      store_name: scrapedData.seller || new URL(url).hostname,
      image: scrapedData.imageUrl || null,
      description: null, 
      current_price: scrapedData.currentPrice || 0,
      currency: scrapedData.currency || 'INR',
      availability: scrapedData.stockStatus || 'In Stock',
      min_margin: minMargin ? parseFloat(minMargin) : null,
      target_price: targetPrice ? parseFloat(targetPrice) : null,
      status: 'active'
    };

    const { data: insertedProduct, error } = await supabase
      .from('products')
      .insert([newProduct])
      .select()
      .single();

    if (error) {
      throw new Error(error.message);
    }


    return insertedProduct;
  }
}
