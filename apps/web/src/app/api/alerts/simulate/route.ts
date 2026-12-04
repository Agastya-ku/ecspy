import { NextResponse } from 'next/server';
import { alertEngine } from '@/lib/services/alerts.service';
import { createClient } from '@/lib/supabase/server';

export async function POST() {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    // Simulate a price drop for testing
    await alertEngine.processPriceChange(
      user.id,
      'test-product-id', // Assuming valid or bypasses FK if product_id is nullable
      'test-competitor-id',
      'Amazon',
      'Sony WH-1000XM5 Headphones',
      349.99,
      299.99,
      true
    );

    return NextResponse.json({ success: true, message: 'Simulated alert dispatched' });
  } catch (error: any) {
    console.error("[API/alerts/simulate POST]", error);
    return NextResponse.json({ error: 'Server Error' }, { status: 500 });
  }
}
