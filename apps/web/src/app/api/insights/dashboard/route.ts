import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { InsightsService } from '@/lib/services/insights.service';

export async function GET() {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const insightsService = new InsightsService(supabase);
    const dashboardData = await insightsService.getDashboardInsights(user.id);

    if (!dashboardData) {
      return NextResponse.json({ success: false, error: 'Failed to fetch insights' }, { status: 500 });
    }

    return NextResponse.json({ success: true, data: dashboardData });
  } catch (error: any) {
    console.error("[API/insights/dashboard]", error);
    return NextResponse.json({ success: false, error: 'Server Error' }, { status: 500 });
  }
}
