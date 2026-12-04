import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function PUT(request: Request) {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { name } = await request.json();

    if (!name || typeof name !== 'string' || name.trim().length < 3 || name.trim().length > 50) {
      return NextResponse.json({ error: 'Invalid workspace name.' }, { status: 400 });
    }

    const trimmedName = name.trim();

    // Check if user is a member of someone else's team
    const { data: memberShip } = await supabase
      .from('team_members')
      .select('owner_id, role')
      .eq('email', user.email)
      .single();

    let targetProfileId = user.id;

    if (memberShip) {
      if (memberShip.role === 'VIEWER' || memberShip.role === 'MANAGER') {
        return NextResponse.json({ error: 'Only Owners and Admins can rename the workspace.' }, { status: 403 });
      }
      if (memberShip.role === 'ADMIN' || memberShip.role === 'OWNER') {
        targetProfileId = memberShip.owner_id;
      }
    }

    // Update the profile company_name
    const { error: updateError } = await supabase
      .from('profiles')
      .update({ company_name: trimmedName })
      .eq('id', targetProfileId);

    if (updateError) {
      return NextResponse.json({ error: updateError.message }, { status: 500 });
    }

    // Also try to update organizations table if it exists
    await supabase
      .from('organizations')
      .update({ name: trimmedName })
      .eq('owner_id', targetProfileId);

    return NextResponse.json({ success: true, name: trimmedName });

  } catch (err: any) {
    console.error('Workspace Rename Error:', err);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
