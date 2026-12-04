import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function GET() {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { data: rules, error } = await supabase
      .from('alert_rules')
      .select('*')
      .eq('user_id', user.id);

    if (error) throw error;

    return NextResponse.json({ rules: rules || [] });
  } catch (error: any) {
    return NextResponse.json({ error: 'Server Error' }, { status: 500 });
  }
}

// TODO: Add POST, PUT, DELETE for full rule management.
// For Phase 10 MVP, fetching is enough as we are adding mock rules.
