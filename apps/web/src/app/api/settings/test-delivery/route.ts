import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { EmailAdapter, WhatsAppAdapter, BrowserAdapter } from '@/lib/services/channels/misc.adapters';

export async function POST(req: Request) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { channel } = await req.json();

    const adapters: Record<string, any> = {
      'EMAIL': new EmailAdapter(),
      'WHATSAPP': new WhatsAppAdapter(),
      'BROWSER': new BrowserAdapter()
    };

    const adapter = adapters[channel];
    if (!adapter) return NextResponse.json({ error: 'Invalid channel' }, { status: 400 });

    const payload = {
      id: 'test',
      type: 'SYSTEM_ALERT',
      title: 'ECSpy Delivery Test',
      description: 'This is a test notification to verify your delivery settings.',
      severity: 'Medium' as const,
      productName: 'Test Product',
      marketplace: 'Test Marketplace'
    };

    // Use actual user data
    const email = user.email || 'test@example.com';
    const { data: profile } = await supabase.from('profiles').select('phone_number, preferences').eq('id', user.id).single();
    const phone = profile?.phone_number || '+1234567890';
    const whatsapp = profile?.preferences?.whatsapp_number || phone;

    const config = channel === 'EMAIL' ? { email } : { phone_number: channel === 'WHATSAPP' ? whatsapp : phone };

    try {
      const success = await adapter.send(payload, config);
      return NextResponse.json({ success, message: success ? 'Delivered successfully' : 'Delivery failed' });
    } catch (e: any) {
      return NextResponse.json({ success: false, message: e.message }, { status: 400 });
    }

  } catch (error: any) {
    console.error("[API/test-delivery]", error);
    return NextResponse.json({ error: 'Server Error' }, { status: 500 });
  }
}
