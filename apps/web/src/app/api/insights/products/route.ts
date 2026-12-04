import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { InsightsService } from '@/lib/services/insights.service';

export async function GET(request: Request) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const productId = searchParams.get('productId');

    const insightsService = new InsightsService(supabase);
    
    // If productId is provided, return insight for just that product (lazy load)
    if (productId) {
      const insight = await insightsService.getProductInsights(user.id, productId);
      return NextResponse.json({ success: true, data: insight });
    }

    // Otherwise, return all tracked products with basic info so the UI can lazy load them
    const { data: products } = await supabase
      .from('products')
      .select('id, name, base_price, image_url, updated_at')
      .eq('user_id', user.id);

    if (!products) {
       return NextResponse.json({ success: true, data: [] });
    }

    // Smart Priority Sort (Phase 9B)
    const { data: cachedInsights } = await supabase
      .from('ai_insights_cache')
      .select('cache_key, payload')
      .eq('user_id', user.id)
      .like('cache_key', 'product_insight_%');

    const prioWeight: Record<string, number> = { 'Urgent': 4, 'High': 3, 'Medium': 2, 'Low': 1 };

    const sortedProducts = products.map(p => {
       const cacheKey = `product_insight_${p.id}`;
       const insight = cachedInsights?.find(c => c.cache_key === cacheKey);
       const priority = insight?.payload?.priority || 'Low';
       return { ...p, _priorityWeight: prioWeight[priority] || 1 };
    }).sort((a, b) => b._priorityWeight - a._priorityWeight);

    return NextResponse.json({ success: true, data: sortedProducts });
  } catch (error: any) {
    console.error("[API/insights/products]", error);
    return NextResponse.json({ success: false, error: 'Server Error' }, { status: 500 });
  }
}
