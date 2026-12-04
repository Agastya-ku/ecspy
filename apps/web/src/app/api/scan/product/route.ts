import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { ScraperService } from '@/lib/services/scraper.service';

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    
    // Auth Check
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await request.json();
    const { competitorId } = body;

    if (!competitorId) {
      return NextResponse.json({ error: 'competitorId is required' }, { status: 400 });
    }

    // Verify ownership and get current values
    const { data: competitor } = await supabase
      .from('competitors')
      .select('*, products!inner(user_id)')
      .eq('id', competitorId)
      .eq('products.user_id', user.id)
      .single();

    if (!competitor) {
      return NextResponse.json({ error: 'Competitor not found or unauthorized' }, { status: 404 });
    }

    console.log(`[Scan API] Starting live Playwright scan for competitor: ${competitor.store_name} (${competitor.id})`);

    // 1. Execute live scraping of the competitor URL
    const scrapeResult = await ScraperService.scrapeUrl(competitor.competitor_url, competitor.tracked_variant);
    
    if (!scrapeResult.success || !scrapeResult.data) {
      return NextResponse.json({ error: scrapeResult.error || 'Failed to crawl competitor URL' }, { status: 400 });
    }

    const scrapedData = scrapeResult.data;
    const newPrice = scrapedData.currentPrice || 0;
    const newStock = scrapedData.stockStatus || 'IN_STOCK';

    console.log(`[Scan API] Successfully crawled. New Price: ₹${newPrice}, Stock: ${newStock}`);

    // 2. Update competitor record in Supabase with latest findings
    const { data: updatedComp, error: updateError } = await supabase
      .from('competitors')
      .update({
        current_price: newPrice,
        stock_status: newStock,
        previous_price: competitor.current_price,
        previous_stock: competitor.stock_status,
        last_checked: new Date().toISOString()
      })
      .eq('id', competitor.id)
      .select()
      .single();

    if (updateError || !updatedComp) {
      return NextResponse.json({ error: updateError?.message || 'Failed to update competitor record' }, { status: 500 });
    }

    // 3. Record a new entry in price history
    const { error: historyError } = await supabase
      .from('price_history')
      .insert([{
        competitor_id: competitor.id,
        price: newPrice,
        stock_status: newStock
      }]);

    if (historyError) {
      console.warn(`[Scan API] Warning: Failed to record price history: ${historyError.message}`);
    }

    return NextResponse.json({ 
      success: true, 
      message: 'Scan completed successfully', 
      competitor: updatedComp 
    });
  } catch (error: any) {
    console.error("[API/scan/product]", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
