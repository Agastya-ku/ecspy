import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import Stripe from 'stripe';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || 'sk_test_mock', {
  apiVersion: '2023-10-16' as any,
});

export async function POST(req: Request) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { priceId, planId, isYearly } = await req.json();

    // Find the user's organization
    const { data: orgMember } = await supabase
      .from('organization_members')
      .select('organization_id, role')
      .eq('user_id', user.id)
      .eq('role', 'OWNER')
      .single();

    let orgId;
    if (orgMember) {
      orgId = orgMember.organization_id;
    } else {
      const { data: org } = await supabase.from('organizations').select('id, stripe_customer_id').eq('owner_id', user.id).single();
      if (!org) return NextResponse.json({ error: 'No organization found for this user' }, { status: 404 });
      orgId = org.id;
    }

    // In a real app we'd create the stripe customer if it doesn't exist
    // For this MVP, we just create a session
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      mode: 'subscription',
      line_items: [{ price: priceId, quantity: 1 }],
      success_url: `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/settings/billing?success=true`,
      cancel_url: `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/settings/billing?canceled=true`,
      client_reference_id: orgId, // We use this in the webhook to update org_subscriptions
    });

    return NextResponse.json({ url: session.url });
  } catch (error: any) {
    console.error('[Stripe Checkout]', error);
    // Return a mock URL for local development if Stripe is not configured
    if (error.message.includes('sk_test_mock') || error.message.includes('Invalid API Key')) {
       return NextResponse.json({ url: '/settings/billing?success=true&mock=true' });
    }
    return NextResponse.json({ error: 'Server Error' }, { status: 500 });
  }
}
