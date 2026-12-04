import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { ScraperService } from '@/lib/services/scraper.service';
import { AIService } from '@/lib/services/ai.service';

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { productId, competitorUrl, trackedVariant } = body;

    if (!productId || !competitorUrl) {
      return NextResponse.json({ success: false, error: 'Product ID and Competitor URL are required' }, { status: 400 });
    }

    // 1. Basic URL validation
    const supportedDomains = ['amazon', 'flipkart', 'myntra', 'ajio', 'nykaa', 'meesho'];
    const domainMatch = supportedDomains.find(d => competitorUrl.toLowerCase().includes(d));
    if (!domainMatch) {
      return NextResponse.json({ success: false, error: 'Marketplace unsupported. Only Amazon, Flipkart, Myntra, Ajio, Nykaa, and Meesho are supported.' }, { status: 400 });
    }

    // 2. Fetch the base product for comparison
    const { data: product } = await supabase.from('products').select('*').eq('id', productId).single();
    if (!product) {
      return NextResponse.json({ success: false, error: 'Base product not found' }, { status: 404 });
    }

    // 3. Scrape the competitor
    const scrapeResult = await ScraperService.scrapeUrl(competitorUrl, trackedVariant);
    
    if (!scrapeResult.success || !scrapeResult.data) {
      let errorPayload: any = scrapeResult.error || 'Unable to extract competitor.';
      if (scrapeResult.error) {
        try {
          errorPayload = JSON.parse(scrapeResult.error);
        } catch (e) {
        }
      }
      return NextResponse.json({ success: false, error: errorPayload }, { status: 400 });
    }

    // Check if the crawler explicitly returned an error payload
    if (scrapeResult.data.success === false && scrapeResult.data.error) {
       return NextResponse.json({ success: false, error: scrapeResult.data.error }, { status: 400 });
    }

    const { productName: title, currentPrice, stockStatus, imageUrl, seller } = scrapeResult.data;

    // 4. Calculate AI Match Score
    const score = await AIService.calculateMatchScore(product, { productName: title, brand: seller });
    const matchScore = score;

    // 5. Return the preview data
    return NextResponse.json({
      success: true,
      data: {
        title,
        current_price: currentPrice,
        stock_status: stockStatus || 'UNKNOWN',
        image: imageUrl || null,
        store_name: seller || domainMatch,
        competitor_url: competitorUrl,
        match_score: matchScore,
        sku: scrapeResult.data.sku || null,
        rating: scrapeResult.data.rating || null,
        review_count: scrapeResult.data.reviewCount || null,
        description: scrapeResult.data.description || null
      }
    });

  } catch (error: any) {
    console.error("[API/competitors/preview]", error);
    return NextResponse.json({ success: false, error: error.message || 'Server Error' }, { status: 500 });
  }
}
