import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { ScraperService } from '@/lib/services/scraper.service';
import { SubscriptionService } from '@/lib/services/subscription.service';

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { productId, competitorUrl, trackedVariant } = await request.json();

    if (!productId || !competitorUrl) {
      return NextResponse.json({ error: 'Missing productId or competitorUrl' }, { status: 400 });
    }

    const trimmedUrl = competitorUrl.trim();
    const storeName = new URL(trimmedUrl).hostname;

    // 1. Double check duplicate in DB
    const { data: existingComp } = await supabase
      .from('competitors')
      .select('id')
      .eq('product_id', productId)
      .eq('store_name', storeName)
      .eq('competitor_url', trimmedUrl)
      .maybeSingle();

    if (existingComp) {
      return NextResponse.json({ success: true, skipped: true, reason: 'Already exists' });
    }

    // 2. Check subscription limit
    const { allowed, reason } = await SubscriptionService.canAddCompetitor();
    if (!allowed) {
      return NextResponse.json({ success: false, error: reason || 'Competitor limit reached or trial expired.' });
    }

    // 3. Scrape competitor product details using existing scraper
    const scrapeResult = await ScraperService.scrapeUrl(trimmedUrl);
    if (!scrapeResult.success || !scrapeResult.data) {
      return NextResponse.json({ success: false, error: scrapeResult.error || 'Could not scrape competitor product details' });
    }

    const scrapedData = scrapeResult.data;
    const currentPrice = scrapedData.currentPrice || 0;
    const currency = scrapedData.currency || 'INR';

    const competitorData = {
      product_id: productId,
      store_name: storeName,
      competitor_url: trimmedUrl,
      title: scrapedData.productName,
      current_price: currentPrice,
      stock_status: scrapedData.stockStatus || 'IN_STOCK',
      image: scrapedData.imageUrl || null,
      currency: currency,
      match_score: 100,
      tracked_variant: trackedVariant || null,
      last_checked: new Date().toISOString()
    };

    // 4. Save competitor to Supabase
    const { data: newComp, error: compError } = await supabase
      .from('competitors')
      .insert([competitorData])
      .select()
      .single();

    if (compError || !newComp) {
      throw new Error(compError?.message || 'Failed to save competitor record');
    }

    // 5. Record Price History
    await supabase.from('price_history').insert([{
      competitor_id: newComp.id,
      price: currentPrice,
      stock_status: newComp.stock_status
    }]);

    return NextResponse.json({ success: true, competitor: newComp });

  } catch (error: any) {
    console.error("[API/competitors/bulk-import-item] Error:", error);
    
    // Format error message cleanly
    let errMsg = error.message || 'Could not scrape competitor product';
    if (errMsg.toLowerCase().includes('limit') || errMsg.toLowerCase().includes('subscription') || errMsg.toLowerCase().includes('trial')) {
      errMsg = 'Limit reached';
    } else if (errMsg.toLowerCase().includes('scrape') || errMsg.toLowerCase().includes('playwright') || errMsg.toLowerCase().includes('timeout')) {
      errMsg = 'Could not scrape competitor product';
    }
    
    return NextResponse.json({ success: false, error: errMsg }, { status: 200 });
  }
}
