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
    
    const product = await ProductService.importProduct(user.id, body);

    return NextResponse.json({ success: true, product });
  } catch (error: any) {
    console.error("[API/products/import]", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
