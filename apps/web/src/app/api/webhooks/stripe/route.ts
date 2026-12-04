import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import Stripe from 'stripe';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || 'sk_test_dummy', {
  apiVersion: '2023-10-16' as any,
});

const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
const supabase = createClient(supabaseUrl, supabaseKey);

export async function POST(req: Request) {
  const body = await req.text();
  const signature = req.headers.get('stripe-signature') as string;

  let event: Stripe.Event;

  try {
    if (webhookSecret) {
      event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
    } else {
      event = JSON.parse(body);
    }
  } catch (err: any) {
    return NextResponse.json({ error: `Webhook Error: ${err.message}` }, { status: 400 });
  }

  try {
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session;
        const orgId = session.client_reference_id;
        const subscriptionId = session.subscription as string;
        const customerId = session.customer as string;

        if (orgId) {
          // Update Organization with Customer ID
          await supabase.from('organizations').update({ stripe_customer_id: customerId }).eq('id', orgId);

          // Get the subscription details to find the plan
          const subscription = await stripe.subscriptions.retrieve(subscriptionId);
          const priceId = subscription.items.data[0].price.id;

          // Resolve plan ID from stripe price ID
          const { data: plan } = await supabase
            .from('billing_plans')
            .select('id')
            .or(`stripe_price_id_monthly.eq.${priceId},stripe_price_id_yearly.eq.${priceId}`)
            .single();

          if (plan) {
            await supabase.from('org_subscriptions').upsert({
              organization_id: orgId,
              plan_id: plan.id,
              status: subscription.status,
              stripe_subscription_id: subscriptionId,
              current_period_end: new Date((subscription as any).current_period_end * 1000).toISOString()
            });
            
            // Sync with profile
            const { data: org } = await supabase.from('organizations').select('owner_id').eq('id', orgId).single();
            if (org) {
               await supabase.from('profiles').update({ 
                 billing_status: subscription.status,
                 plan_name: plan.id
               }).eq('id', org.owner_id);
            }
          }
        }
        break;
      }
      case 'customer.subscription.updated':
      case 'customer.subscription.deleted': {
        const subscription = event.data.object as any;
        const { data: orgSub } = await supabase
          .from('org_subscriptions')
          .update({
            status: subscription.status,
            current_period_end: new Date(subscription.current_period_end * 1000).toISOString(),
            cancel_at_period_end: subscription.cancel_at_period_end
          })
          .eq('stripe_subscription_id', subscription.id)
          .select('organization_id')
          .single();
          
        // Sync with profile
        if (orgSub) {
           const { data: org } = await supabase.from('organizations').select('owner_id').eq('id', orgSub.organization_id).single();
           if (org) {
              await supabase.from('profiles').update({ billing_status: subscription.status }).eq('id', org.owner_id);
           }
        }
        break;
      }
    }

    return NextResponse.json({ received: true });
  } catch (error: any) {
    console.error('[Stripe Webhook Handler]', error);
    return NextResponse.json({ error: 'Webhook handler failed' }, { status: 500 });
  }
}
