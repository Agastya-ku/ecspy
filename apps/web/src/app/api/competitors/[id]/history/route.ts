import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;

    // Verify ownership
    const { data: competitor } = await supabase
      .from('competitors')
      .select('id, products!inner(user_id)')
      .eq('id', id)
      .eq('products.user_id', user.id)
      .single();

    if (!competitor) {
      return NextResponse.json({ error: 'Competitor not found or unauthorized' }, { status: 404 });
    }

    // Fetch history
    const { data: history, error } = await supabase
      .from('price_history')
      .select('price, checked_at')
      .eq('competitor_id', id)
      .order('checked_at', { ascending: true });

    if (error) {
      throw error;
    }

    return NextResponse.json(history);
  } catch (error: any) {
    console.error("[API/competitors/history]", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
