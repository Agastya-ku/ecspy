import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function GET(req: Request) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const url = new URL(req.url);
    const limit = parseInt(url.searchParams.get('limit') || '20');
    const offset = parseInt(url.searchParams.get('offset') || '0');
    const showArchived = url.searchParams.get('archived') === 'true';

    let query = supabase
      .from('notifications')
      .select('*, products(*), competitors(*), notification_delivery_logs(channel, status)')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (!showArchived) {
      query = query.neq('read_status', 'ARCHIVED');
    }

    const { data: notifications, error } = await query;

    if (error) {
      console.error("[API/notifications] Error fetching notifications:", error);
      return NextResponse.json({ error: 'Database Error' }, { status: 500 });
    }

    return NextResponse.json({ notifications: notifications || [] });
  } catch (error: any) {
    console.error("[API/notifications]", error);
    return NextResponse.json({ error: 'Server Error' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { notificationIds, action } = await req.json();

    if (!notificationIds || !Array.isArray(notificationIds)) {
      return NextResponse.json({ error: 'Invalid payload' }, { status: 400 });
    }

    if (action === 'delete') {
      const { error } = await supabase
        .from('notifications')
        .delete()
        .in('id', notificationIds)
        .eq('user_id', user.id);

      if (error) throw error;
      return NextResponse.json({ success: true });
    }

    if (action === 'archive') {
      const { error } = await supabase
        .from('notifications')
        .update({ read_status: 'ARCHIVED' })
        .in('id', notificationIds)
        .eq('user_id', user.id);

      if (error) throw error;
      return NextResponse.json({ success: true });
    }

    const { error } = await supabase
      .from('notifications')
      .update({ read_status: 'READ' })
      .in('id', notificationIds)
      .eq('user_id', user.id);

    if (error) {
       console.error("[API/notifications] Error marking read:", error);
       return NextResponse.json({ error: 'Database Error' }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("[API/notifications/post]", error);
    return NextResponse.json({ error: 'Server Error' }, { status: 500 });
  }
}
