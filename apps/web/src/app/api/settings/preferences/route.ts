import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function GET() {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { data: preferences, error } = await supabase
      .from('user_notification_preferences')
      .select('*')
      .eq('user_id', user.id);

    if (error) throw error;

    return NextResponse.json({ preferences: preferences || [] });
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
      .from('user_notification_preferences')
      .upsert({
        user_id: user.id,
        event_type: body.event_type,
        email_enabled: body.email_enabled,
        whatsapp_enabled: body.whatsapp_enabled,
        browser_enabled: body.browser_enabled
      }, { onConflict: 'user_id,event_type' })
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json({ preference: data });
  } catch (error: any) {
    console.error("[API/settings/preferences POST]", error);
    return NextResponse.json({ error: 'Server Error' }, { status: 500 });
  }
}
