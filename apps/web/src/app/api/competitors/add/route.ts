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

    const { allowed, reason } = await SubscriptionService.canAddCompetitor();
    if (!allowed) {
      return NextResponse.json({ success: false, message: reason || 'Competitor limit reached or trial expired.' }, { status: 403 });
    }

    const { productId, competitorUrl, trackedVariant } = await request.json();

    if (!productId || !competitorUrl) {
      return NextResponse.json({ error: 'Missing productId or competitorUrl' }, { status: 400 });
    }

    // 1. Scrape the provided competitor URL using BullMQ Worker
    const scrapeResult = await ScraperService.scrapeUrl(competitorUrl);
    
    if (!scrapeResult.success || !scrapeResult.data) {
      return NextResponse.json({ success: false, message: 'Unable to extract competitor.' }, { status: 400 });
    }

    const scrapedData = scrapeResult.data;
    const currentPrice = scrapedData.currentPrice || 0;
    const originalPrice = scrapedData.originalPrice || currentPrice;
    const currency = scrapedData.currency || 'INR';
    const storeName = new URL(competitorUrl).hostname;

    const competitorData = {
      product_id: productId,
      store_name: storeName,
      competitor_url: competitorUrl,
      title: scrapedData.productName,
      current_price: currentPrice,
      stock_status: scrapedData.stockStatus || 'IN_STOCK',
      image: scrapedData.imageUrl || null,
      currency: currency,
      match_score: 100,
      tracked_variant: trackedVariant || null
    };

    // 2. Check for duplicate (Product ID + Marketplace + Competitor URL)
    const { data: existingComp } = await supabase
      .from('competitors')
      .select('id, current_price, stock_status')
      .eq('product_id', productId)
      .eq('store_name', storeName)
      .eq('competitor_url', competitorUrl)
      .single();

    let insertedComp;

    if (existingComp) {
      // 3a. Update existing record
      const { data: updatedComp, error: compError } = await supabase
        .from('competitors')
        .update({
          ...competitorData,
          previous_price: existingComp.current_price,
          previous_stock: existingComp.stock_status,
          last_checked: new Date().toISOString()
        })
        .eq('id', existingComp.id)
        .select()
        .single();

      if (compError || !updatedComp) {
        return NextResponse.json({ error: compError?.message || 'Failed to update competitor' }, { status: 500 });
      }
      insertedComp = updatedComp;
    } else {
      // 3b. Insert new record
      const { data: newComp, error: compError } = await supabase
        .from('competitors')
        .insert([{ ...competitorData, last_checked: new Date().toISOString() }])
        .select()
        .single();

      if (compError || !newComp) {
        return NextResponse.json({ error: compError?.message || 'Failed to save competitor' }, { status: 500 });
      }
      insertedComp = newComp;
    }

    // 4. Record Price History
    await supabase.from('price_history').insert([{
      competitor_id: insertedComp.id,
      price: currentPrice,
      stock_status: insertedComp.stock_status
    }]);

    return NextResponse.json({ success: true, competitor: insertedComp });
  } catch (error: any) {
    console.error("[API/competitors/add]", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
