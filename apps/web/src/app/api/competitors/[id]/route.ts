import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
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

    const { error } = await supabase
      .from('competitors')
      .delete()
      .eq('id', id);

    if (error) {
      throw error;
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("[API/competitors/delete]", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const body = await request.json();

    const { data: competitor } = await supabase
      .from('competitors')
      .select('id, products!inner(user_id)')
      .eq('id', id)
      .eq('products.user_id', user.id)
      .single();

    if (!competitor) {
      return NextResponse.json({ error: 'Competitor not found or unauthorized' }, { status: 404 });
    }

    const { data, error } = await supabase
      .from('competitors')
      .update({ tracked_variant: body.tracked_variant ?? null })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json({ success: true, data });
  } catch (error: any) {
    console.error("[API/competitors/patch]", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
