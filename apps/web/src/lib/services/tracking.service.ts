import { createClient } from '@/lib/supabase/server';
import { ScraperService } from './scraper.service';
import { ComparisonService } from './comparison.service';

export class TrackingService {
  /**
   * Scans a specific competitor URL with 3x Retry Logic and Anti-Block.
   */
  static async scanCompetitor(competitorId: string) {
    const supabase = await createClient();
    const startTime = Date.now();

    // 1. Fetch Competitor Record
    const { data: competitor, error: fetchError } = await supabase
      .from('competitors')
      .select('*, products!inner(user_id, target_price)')
      .eq('id', competitorId)
      .single();

    if (fetchError || !competitor) {
      console.error(`[TrackingService] Competitor not found: ${competitorId}`);
      return;
    }

    let attempt = 0;
    const maxRetries = 3;
    let scrapeResult = null;

    // 2. 3x Retry Logic
    while (attempt < maxRetries) {
      attempt++;
      scrapeResult = await ScraperService.scrapeUrl(competitor.competitor_url);
      if (scrapeResult.success) break;
      
      console.warn(`[TrackingService] Attempt ${attempt} failed for ${competitorId}. Retrying...`);
      // Optional: Add sleep here for anti-block pacing
      await new Promise(res => setTimeout(res, 2000 * attempt));
    }

    const duration = Date.now() - startTime;

    // 3. Log the scan
    await supabase.from('scan_logs').insert([{
      competitor_id: competitorId,
      status: scrapeResult?.success ? 'success' : 'failed',
      started_at: new Date(startTime).toISOString(),
      finished_at: new Date().toISOString(),
      duration: duration,
      error_message: scrapeResult?.success ? null : scrapeResult?.error,
      scanner_used: 'BullMQ_Crawler'
    }]);

    if (!scrapeResult?.success || !scrapeResult.data) {
      console.error(`[TrackingService] All attempts failed for ${competitorId}`);
      return;
    }

    // Map properties from the crawler's ExtractionResult format
    const newPrice = scrapeResult.data.currentPrice || competitor.current_price;
    const newStock = scrapeResult.data.stockStatus || competitor.stock_status;

    // 4. Comparison and Alert Generation
    const { priceChanged, stockChanged } = await ComparisonService.compareAndAlert(
      competitor.products.user_id,
      competitor.product_id,
      competitor,
      scrapeResult.data,
      competitor.products.target_price
    );

    // 5. Update Database
    if (priceChanged || stockChanged) {
      await supabase
        .from('competitors')
        .update({
          current_price: newPrice,
          stock_status: newStock,
          last_checked: new Date().toISOString(),
          updated_at: new Date().toISOString()
        })
        .eq('id', competitorId);

      await supabase
        .from('price_history')
        .insert([{
          competitor_id: competitorId,
          price: newPrice,
          stock_status: newStock,
          checked_at: new Date().toISOString()
        }]);
    } else {
      await supabase
        .from('competitors')
        .update({ last_checked: new Date().toISOString() })
        .eq('id', competitorId);
    }

  }
}
