import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function POST(req: Request) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { logId } = await req.json();

    const { data: logEntry } = await supabase.from('price_change_logs').select('*').eq('id', logId).single();
    if (!logEntry) return NextResponse.json({ error: 'Log not found' }, { status: 404 });

    if (logEntry.rolled_back) {
      return NextResponse.json({ error: 'Already rolled back' }, { status: 400 });
    }

    // 1. Revert the price in products table
    await supabase.from('products').update({ base_price: logEntry.old_price }).eq('id', logEntry.product_id);

    // 2. Mark the log as rolled_back
    await supabase.from('price_change_logs').update({ rolled_back: true }).eq('id', logId);

    // 3. Create a new log entry recording the rollback action
    await supabase.from('price_change_logs').insert({
      user_id: user.id,
      product_id: logEntry.product_id,
      old_price: logEntry.new_price,
      new_price: logEntry.old_price,
      reason: 'Rolled back change from ' + new Date(logEntry.created_at).toLocaleDateString(),
      rolled_back: false
    });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('[Pricing Rollback POST]', error);
    return NextResponse.json({ error: 'Server Error' }, { status: 500 });
  }
}
