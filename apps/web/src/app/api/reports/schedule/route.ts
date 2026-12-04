import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function GET(req: Request) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { data: schedules, error } = await supabase
      .from('report_schedules')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    if (error) throw error;

    return NextResponse.json({ schedules });
  } catch (error: any) {
    return NextResponse.json({ error: 'Server Error' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json();

    const { data, error } = await supabase
      .from('report_schedules')
      .insert({
        user_id: user.id,
        frequency: body.frequency,
        time: body.time,
        timezone: body.timezone,
        recipients: body.recipients || [],
        channels: body.channels || ['DASHBOARD']
      })
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json({ schedule: data });
  } catch (error: any) {
    console.error("[API/reports/schedule POST]", error);
    return NextResponse.json({ error: 'Server Error' }, { status: 500 });
  }
}
