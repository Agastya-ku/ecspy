import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function POST(req: Request) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { productId, simulatedPrice } = await req.json();

    const { data: product } = await supabase.from('products').select('*').eq('id', productId).single();
    const { data: competitors } = await supabase.from('competitor_sources').select('*').eq('product_id', productId);

    if (!product) return NextResponse.json({ error: 'Product not found' }, { status: 404 });

    const currentPrice = product.base_price;
    const comps = competitors || [];
    
    let marketPosition = "Competitive";
    const compPrices = comps.map(c => Number(c.current_price)).filter(p => p > 0);
    
    if (compPrices.length > 0) {
      const minComp = Math.min(...compPrices);
      const avgComp = compPrices.reduce((a,b)=>a+b, 0) / compPrices.length;

      if (simulatedPrice < minComp) marketPosition = "Market Leader";
      else if (simulatedPrice < avgComp) marketPosition = "Cheapest";
      else if (simulatedPrice > avgComp * 1.1) marketPosition = "Too Expensive";
    }

    const priceDiff = simulatedPrice - currentPrice;
    const marginImpact = ((priceDiff / currentPrice) * 100).toFixed(1);
    const estSalesVolumeIncrease = priceDiff < 0 ? Math.abs(priceDiff * 2) : -Math.abs(priceDiff * 2); // Dummy logic
    const estRevenue = estSalesVolumeIncrease > 0 ? `+₹${Math.round(estSalesVolumeIncrease * 10)}` : `-₹${Math.abs(Math.round(estSalesVolumeIncrease * 10))}`;

    // For a real app, this would query OpenAI or an internal pricing engine with the `simulatedPrice`
    const simulationResult = {
      expectedMarketPosition: marketPosition,
      expectedProfitImpact: `${marginImpact}%`,
      estimatedRevenue: estRevenue,
      competitorRanking: marketPosition === 'Market Leader' ? 1 : 2,
      risk: priceDiff < -(currentPrice * 0.2) ? 'High' : 'Low',
      confidence: 85
    };

    return NextResponse.json({ simulation: simulationResult });
  } catch (error: any) {
    console.error('[Pricing Simulator]', error);
    return NextResponse.json({ error: 'Server Error' }, { status: 500 });
  }
}
