import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { TrackingService } from '@/lib/services/tracking.service';
import { PLAN_LIMITS, PlanName } from '@/lib/services/subscription.service';

/**
 * Endpoint intended for cron jobs to scan all eligible competitors.
 * This should technically be secured via a secret API key.
 */
export async function POST(request: Request) {
  try {
    const authHeader = request.headers.get('authorization');
    if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
      // In a real app, enforce this. For this MVP, we allow it for testing if CRON_SECRET is not set.
      if (process.env.CRON_SECRET) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
      }
    }

    // Since we're in an edge/cron context, use service role key for admin access
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
    const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
    
    // Create admin client
    const { createClient: createAdminClient } = await import('@supabase/supabase-js');
    const supabaseAdmin = createAdminClient(supabaseUrl, supabaseServiceKey);

    // Get all competitors
    const { data: competitors, error } = await supabaseAdmin
      .from('competitors')
      .select('*, products!inner(user_id, subscriptions(plan_name))');

    if (error) throw error;

    let scannedCount = 0;

    for (const comp of competitors || []) {
      const planName = (comp.products?.subscriptions?.[0]?.plan_name as PlanName) || 'Free';
      const scanIntervalHours = PLAN_LIMITS[planName]?.scanIntervalHours || 24;

      const lastChecked = new Date(comp.last_checked || 0).getTime();
      const nextCheck = lastChecked + (scanIntervalHours * 60 * 60 * 1000);

      if (Date.now() >= nextCheck) {
        await TrackingService.scanCompetitor(comp.id);
        scannedCount++;
      }
    }

    return NextResponse.json({ success: true, scannedCount });
  } catch (error: any) {
    console.error("[API/scan/start]", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
