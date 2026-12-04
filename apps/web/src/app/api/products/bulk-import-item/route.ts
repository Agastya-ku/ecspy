import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { ProductService } from '@/lib/services/product.service';

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { url, sku, productName } = body;

    if (!url) {
      return NextResponse.json({ error: 'Product URL is required' }, { status: 400 });
    }

    const trimmedUrl = url.trim();

    // 1. Double check duplicate in DB
    const { data: existing, error: dbError } = await supabase
      .from('products')
      .select('id')
      .eq('user_id', user.id)
      .eq('product_url', trimmedUrl)
      .maybeSingle();

    if (dbError) {
      console.error("[API/products/bulk-import-item] DB Error:", dbError);
    }

    if (existing) {
      return NextResponse.json({ success: true, skipped: true, reason: 'Already exists' });
    }

    // 2. Call the product service to import and scrape the product
    const product = await ProductService.importProduct(user.id, {
      url: trimmedUrl,
      sku: sku ? sku.trim() : null,
      category: 'Uncategorized',
      brand: '',
      minMargin: '20',
      maxDiscount: '10'
    });

    // 3. Update name if provided in import template
    if (productName && productName.trim() && product?.id) {
      await supabase
        .from('products')
        .update({ name: productName.trim() })
        .eq('id', product.id);
      product.name = productName.trim();
    }

    return NextResponse.json({ success: true, product });
  } catch (error: any) {
    console.error("[API/products/bulk-import-item] Error:", error);
    
    // Format error message cleanly
    let errMsg = error.message || 'Could not scrape product';
    if (errMsg.includes('Subscription limit reached')) {
      errMsg = 'Subscription limit reached';
    } else if (errMsg.toLowerCase().includes('scrape') || errMsg.toLowerCase().includes('playwright') || errMsg.toLowerCase().includes('timeout')) {
      errMsg = 'Could not scrape product';
    }
    
    return NextResponse.json({ success: false, error: errMsg }, { status: 200 });
  }
}
