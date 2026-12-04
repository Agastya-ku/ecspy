import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { InsightsService } from '@/lib/services/insights.service';

export async function GET() {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return new NextResponse('Unauthorized', { status: 401 });
    }

    const { data: products } = await supabase
      .from('products')
      .select('id, name, base_price')
      .eq('created_by', user.id);

    const { data: competitors } = await supabase
      .from('competitors')
      .select('product_id, marketplace, current_price, stock_status, products!inner(created_by)')
      .eq('products.created_by', user.id);

    if (!products || !competitors) {
      return new NextResponse('Error fetching data', { status: 500 });
    }

    // Generate CSV
    const headers = ['Product Name', 'Base Price', 'Competitor Marketplace', 'Competitor Price', 'Price Diff', 'Stock Status'];
    const rows = competitors.map(c => {
      const p = products.find(prod => prod.id === c.product_id);
      const pName = p ? p.name : 'Unknown';
      const bPrice = p ? p.base_price : 0;
      const cPrice = c.current_price || 0;
      const diff = bPrice && cPrice ? (cPrice - bPrice) : 0;
      
      return `"${pName}",${bPrice},"${c.marketplace || 'Unknown'}",${cPrice},${diff},${c.stock_status || 'Unknown'}`;
    });

    const csvContent = [headers.join(','), ...rows].join('\n');

    const response = new NextResponse(csvContent);
    response.headers.set('Content-Type', 'text/csv');
    response.headers.set('Content-Disposition', `attachment; filename="ecspy_market_report_${new Date().toISOString().split('T')[0]}.csv"`);

    return response;
  } catch (error: any) {
    console.error("[API/insights/reports]", error);
    return new NextResponse('Server Error', { status: 500 });
  }
}
