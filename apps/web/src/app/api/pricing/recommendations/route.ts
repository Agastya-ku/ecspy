import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { AIService } from '@/lib/services/ai.service';

export async function GET(req: Request) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    // For MVP: We dynamically evaluate products and generate recommendations on the fly
    // In production, this would be computed async by a cron job and stored in price_recommendations.
    const { data: products } = await supabase.from('products').select('*').eq('user_id', user.id);
    const { data: competitors } = await supabase.from('competitor_sources').select('*').eq('user_id', user.id);

    if (!products) return NextResponse.json({ recommendations: [] });

    // Look for existing pending recommendations
    const { data: existingRecs } = await supabase
      .from('price_recommendations')
      .select('*, product:products(*)')
      .eq('user_id', user.id)
      .eq('status', 'PENDING');

    const recs = existingRecs || [];

    // If we have products but no recommendations, generate some for demo purposes
    if (recs.length === 0 && products.length > 0) {
      for (const product of products) {
        const comp = competitors?.filter(c => c.product_id === product.id) || [];
        const aiInsight = await AIService.generateProductInsights(product, comp, []);
        
        if (aiInsight) {
          const { data: newRec } = await supabase.from('price_recommendations').insert({
            user_id: user.id,
            product_id: product.id,
            action: ['INCREASE', 'DECREASE', 'KEEP'].includes(aiInsight.action) ? aiInsight.action : 'WAIT',
            recommended_price: aiInsight.recommendedPrice || product.base_price,
            confidence: aiInsight.confidence || 85,
            reason: aiInsight.reason || aiInsight.insight,
            expected_revenue_impact: aiInsight.expectedRevenueChange || '+0',
            expected_margin_impact: aiInsight.estimatedMarginChange || '0%',
            status: 'PENDING'
          }).select('*, product:products(*)').single();

          if (newRec) recs.push(newRec);
        }
      }
    }

    return NextResponse.json({ recommendations: recs });
  } catch (error: any) {
    console.error('[Pricing Recommendations GET]', error);
    return NextResponse.json({ error: 'Server Error' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { id, action } = await req.json(); // action = 'APPROVE' | 'REJECT' | 'IGNORE'
    
    const { data: rec } = await supabase.from('price_recommendations').select('*, product:products(*)').eq('id', id).single();
    if (!rec) return NextResponse.json({ error: 'Not found' }, { status: 404 });

    if (action === 'APPROVE') {
      // 1. Log the change
      await supabase.from('price_change_logs').insert({
        user_id: user.id,
        product_id: rec.product_id,
        recommendation_id: rec.id,
        old_price: rec.product.base_price,
        new_price: rec.recommended_price,
        reason: 'Approved AI Recommendation: ' + rec.reason
      });

      // 2. Update actual product price
      await supabase.from('products').update({ base_price: rec.recommended_price }).eq('id', rec.product_id);
    }

    // 3. Mark recommendation as resolved
    await supabase.from('price_recommendations').update({ status: action }).eq('id', id);

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('[Pricing Recommendations POST]', error);
    return NextResponse.json({ error: 'Server Error' }, { status: 500 });
  }
}
