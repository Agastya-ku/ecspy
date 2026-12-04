import { createClient } from '@/lib/supabase/server';
import { AIService } from './ai.service';
import { ScraperService } from './scraper.service';

export class CompetitorService {
  /**
   * Background task to discover competitors for a newly imported product.
   */
  static async triggerDiscovery(baseProduct: any) {
    const supabase = await createClient();

    // 1. Get Potential URLs via AI (simulated SERP)
    const potentialUrls = await AIService.discoverCompetitorUrls(baseProduct.name, baseProduct.brand);

    for (const url of potentialUrls) {
      try {
        // 2. Scrape competitor
        const scrapeResult = await ScraperService.scrapeUrl(url);
        if (!scrapeResult.success || !scrapeResult.data) continue;

        const scrapedData = scrapeResult.data;

        // 3. AI Match Score via Embeddings
        const matchScore = await AIService.calculateMatchScore(baseProduct, scrapedData);

        // 4. If Match >= 90%, Accept and Save
        if (matchScore >= 90) {
          const currentPrice = scrapedData.currentPrice || 0;
          const currency = scrapedData.currency || 'INR';

          const newCompetitor = {
            product_id: baseProduct.id,
            store_name: scrapedData.seller || new URL(url).hostname,
            competitor_url: url,
            title: scrapedData.productName,
            current_price: currentPrice,
            currency: currency,
            stock_status: scrapedData.stockStatus || 'IN_STOCK',
            image: scrapedData.imageUrl || null,
            match_score: matchScore
          };

          const { data: insertedComp, error: compError } = await supabase
            .from('competitors')
            .insert([newCompetitor])
            .select()
            .single();

          if (!compError && insertedComp) {
            // Insert initial Price History
            await supabase.from('price_history').insert([{
              competitor_id: insertedComp.id,
              price: currentPrice,
              stock_status: newCompetitor.stock_status
            }]);
          }
        }
      } catch (err) {
        console.error(`[CompetitorService] Error processing URL ${url}:`, err);
      }
    }

  }
}
