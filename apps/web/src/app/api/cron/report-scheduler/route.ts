import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { AIService } from '@/lib/services/ai.service';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
const supabase = createClient(supabaseUrl, supabaseKey);

export async function POST(req: Request) {
  try {
    const { reportId, userId, type } = await req.json();

    if (!reportId || !userId || !type) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // 1. Gather raw data (in a real system, aggregate price_history by time window)
    const { count: totalProducts } = await supabase.from('products').select('*', { count: 'exact', head: true }).eq('user_id', userId);
    const { count: totalCompetitors } = await supabase.from('competitor_sources').select('*', { count: 'exact', head: true }).eq('user_id', userId);

    // Simulated aggregation based on `notifications` table for events in the last period
    const timeFilter = type === 'DAILY' ? '1 day' : type === 'WEEKLY' ? '7 days' : '30 days';
    const { data: notifications } = await supabase
      .from('notifications')
      .select('type')
      .eq('user_id', userId)
      .gte('created_at', new Date(Date.now() - (type === 'DAILY' ? 86400000 : type === 'WEEKLY' ? 86400000*7 : 86400000*30)).toISOString());

    const stats = {
      totalProducts,
      totalCompetitors,
      priceDrops: notifications?.filter(n => n.type === 'PRICE_DROP').length || 0,
      priceIncreases: notifications?.filter(n => n.type === 'PRICE_INCREASE').length || 0,
      outOfStock: notifications?.filter(n => n.type === 'OUT_OF_STOCK').length || 0,
      revenueOpportunity: Math.floor(Math.random() * 20000) + 5000 // Simulated for now
    };

    // 2. Generate AI Executive Summary
    const aiData = await AIService.generateExecutiveReport(type, stats);

    // 3. Update Report Record
    const finalData = {
      stats,
      aiData
    };

    await supabase
      .from('reports')
      .update({
        status: 'READY',
        data: finalData
      })
      .eq('id', reportId);

    // 4. Trigger PDF Generation in background
    // Fire and forget so we don't block
    fetch(`${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/api/reports/generate-pdf`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reportId, userId })
    }).catch(console.error);

    return NextResponse.json({ success: true, reportId });
  } catch (error: any) {
    console.error("[Report Scheduler Worker]", error);
    return NextResponse.json({ error: 'Worker Failed' }, { status: 500 });
  }
}
