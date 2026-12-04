import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js'; // Use server client with service role for cron jobs
import { EmailAdapter, WhatsAppAdapter, BrowserAdapter } from '@/lib/services/channels/misc.adapters';

// In a real cron job, we bypass RLS using the service_role key
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
const supabase = createClient(supabaseUrl, supabaseKey);

const adapters: Record<string, any> = {
  'EMAIL': new EmailAdapter(),
  'WHATSAPP': new WhatsAppAdapter(),
  'BROWSER': new BrowserAdapter()
};

export async function POST(request: Request) {
  try {
    // 0. Authorization check
    const authHeader = request.headers.get('authorization');
    const expectedSecret = process.env.CRON_SECRET;
    
    if (expectedSecret && authHeader !== `Bearer ${expectedSecret}`) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // 1. Fetch pending deliveries
    const { data: logs, error } = await supabase
      .from('notification_delivery_logs')
      .select('*, notifications(*)')
      .in('status', ['Pending', 'Retrying'])
      .lte('next_retry_at', new Date().toISOString())
      .limit(50); // Process in batches

    if (error) throw error;
    if (!logs || logs.length === 0) {
      return NextResponse.json({ success: true, message: 'No pending deliveries' });
    }

    const updates = [];

    // 2. Process each delivery
    for (const log of logs) {
      // Mark as Sending
      await supabase.from('notification_delivery_logs').update({ status: 'Sending' }).eq('id', log.id);

      const adapter = adapters[log.channel];
      let success = false;
      let errorMsg = null;

      try {
        if (adapter) {
          // Reconstruct AlertPayload
          const payload = {
            id: log.notifications.id,
            type: log.notifications.type,
            title: log.notifications.title,
            description: log.notifications.description,
            severity: log.notifications.severity,
            marketplace: log.notifications.marketplace,
            productId: log.notifications.product_id,
            oldPrice: log.notifications.metadata?.oldPrice,
            newPrice: log.notifications.metadata?.newPrice,
            productName: log.notifications.metadata?.productName,
            aiExplanation: log.notifications.ai_summary,
            recommendation: log.notifications.metadata?.recommendation
          };

          const config = log.channel === 'EMAIL' ? { email: log.recipient } : { phone_number: log.recipient };
          success = await adapter.send(payload, config);
        } else {
          throw new Error(`No adapter found for channel ${log.channel}`);
        }
      } catch (e: any) {
        success = false;
        errorMsg = e.message;
      }

      // 3. Handle result & Backoff
      if (success) {
        updates.push({
          id: log.id,
          status: 'Delivered',
          delivered_at: new Date().toISOString(),
          error_message: null
        });
      } else {
        const attempts = log.attempts + 1;
        if (attempts >= 3) {
          updates.push({
            id: log.id,
            status: 'Failed',
            attempts,
            error_message: errorMsg
          });
        } else {
          // Exponential backoff: 1 min, 5 mins, 15 mins...
          const backoffMinutes = Math.pow(5, attempts - 1); 
          const nextRetry = new Date(Date.now() + backoffMinutes * 60000).toISOString();
          updates.push({
            id: log.id,
            status: 'Retrying',
            attempts,
            error_message: errorMsg,
            next_retry_at: nextRetry
          });
        }
      }
    }

    // 4. Batch update statuses
    for (const update of updates) {
      await supabase.from('notification_delivery_logs').update(update).eq('id', update.id);
    }

    return NextResponse.json({ success: true, processed: logs.length });
  } catch (error: any) {
    console.error("[DeliveryWorker]", error);
    return NextResponse.json({ error: 'Worker Failed' }, { status: 500 });
  }
}
