import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function GET() {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const startOfDay = new Date();
    startOfDay.setUTCHours(0,0,0,0);

    // 1. Fetch total products
    const { count: totalProducts } = await supabase
      .from('products')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', user.id);

    // 2. Fetch scan logs for today (for user's competitors)
    const { data: scanLogs } = await supabase
      .from('scan_logs')
      .select('*, competitors!inner(product_id, products!inner(user_id))')
      .eq('competitors.products.user_id', user.id)
      .gte('started_at', startOfDay.toISOString());

    const totalScans = scanLogs?.length || 0;
    const successfulScans = scanLogs?.filter(log => log.status === 'success').length || 0;
    const failedScans = totalScans - successfulScans;
    
    const durations = scanLogs?.map(log => log.duration).filter(d => d !== null) || [];
    const avgDuration = durations.length > 0 
      ? Math.round(durations.reduce((a, b) => a + b, 0) / durations.length)
      : 0;

    // 3. Queue stats from monitor_jobs
    const { data: monitorJobs } = await supabase
      .from('monitor_jobs')
      .select('status, products!inner(user_id)')
      .eq('products.user_id', user.id);
      
    const queueSize = monitorJobs?.filter(j => j.status === 'PENDING').length || 0;
    const jobsRunning = monitorJobs?.filter(j => j.status === 'RUNNING').length || 0;
    const jobsFailed = monitorJobs?.filter(j => j.status === 'FAILED').length || 0;

    return NextResponse.json({
      totalProducts: totalProducts || 0,
      totalScansToday: totalScans,
      successfulScans,
      failedScans,
      averageScanDurationMs: avgDuration,
      estimatedQueueSize: queueSize,
      jobsRunning,
      jobsFailed
    });
  } catch (error: any) {
    console.error("[API/monitoring/stats]", error);
    return NextResponse.json({ error: 'Server Error' }, { status: 500 });
  }
}
