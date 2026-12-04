import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function GET(request: Request) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { data, error } = await supabase
      .from('products')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    if (error) throw error;

    return NextResponse.json(data);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Guardrail: Check Organization limits
    const { data: org } = await supabase.from('organizations').select('id').eq('owner_id', user.id).single();
    if (org) {
       const { data: sub } = await supabase.from('org_subscriptions').select('plan_id').eq('organization_id', org.id).single();
       if (sub) {
          const { data: plan } = await supabase.from('billing_plans').select('max_products').eq('id', sub.plan_id).single();
          const { count } = await supabase.from('products').select('*', { count: 'exact', head: true }).eq('user_id', user.id);
          
          if (plan && count !== null && count >= plan.max_products) {
             return NextResponse.json({ error: `Plan limit reached. You can only track up to ${plan.max_products} products on your current plan.` }, { status: 403 });
          }
       }
    }

    const json = await request.json();
    const { data, error } = await supabase
      .from('products')
      .insert({
        ...json,
        user_id: user.id
      })
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json(data);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
