import { createClient } from '../supabase/server';

export type PlanName = '7-Day Free Trial' | 'Starter' | 'Pro' | 'Business' | 'Enterprise';

export interface PlanLimits {
  products: number;
  competitors: number;
  scanIntervalHours: number;
}

export const PLAN_LIMITS: Record<PlanName, PlanLimits> = {
  '7-Day Free Trial': { products: 500, competitors: 2000, scanIntervalHours: 6 },
  Starter: { products: 100, competitors: 500, scanIntervalHours: 12 },
  Pro: { products: 500, competitors: 2000, scanIntervalHours: 6 },
  Business: { products: 999999, competitors: 999999, scanIntervalHours: 1 }, // Using large number for "Unlimited"
  Enterprise: { products: 999999, competitors: 999999, scanIntervalHours: 0 },
};

export class SubscriptionService {
  /**
   * Fetch the current active subscription/profile for the authenticated user.
   */
  static async getCurrentSubscription() {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      throw new Error("Unauthorized");
    }

    // First try fetching from profiles to get the plan_name and trial dates
    const { data: profile } = await supabase
      .from('profiles')
      .select('subscription, plan_name, trial_started_at, trial_ends_at, billing_status')
      .eq('id', user.id)
      .single();

    // Check if there's an active paid subscription
    const { data, error } = await supabase
      .from('subscriptions')
      .select('*')
      .eq('user_id', user.id)
      .eq('status', 'active')
      .order('created_at', { ascending: false })
      .limit(1)
      .single();

    if (error && error.code !== 'PGRST116') {
      console.error("Error fetching subscription:", error);
    }

    // Determine trial expiration
    let isTrialExpired = false;
    if (profile?.trial_ends_at) {
      isTrialExpired = new Date(profile.trial_ends_at).getTime() < new Date().getTime();
    }

    // Default to profile info or 7-Day Free Trial if no subscription is found
    return data || {
      plan_name: profile?.plan_name || profile?.subscription || '7-Day Free Trial',
      status: profile?.billing_status || 'active',
      amount: 0,
      billing_cycle: 'month',
      trial_started_at: profile?.trial_started_at,
      trial_ends_at: profile?.trial_ends_at,
      isTrialExpired,
      isCanceled: profile?.billing_status === 'canceled' || profile?.billing_status === 'unpaid'
    };
  }

  /**
   * Check if the user is allowed to add a new product based on their subscription tier.
   */
  static async canAddProduct(): Promise<{ allowed: boolean; limit: number; current: number }> {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) return { allowed: false, limit: 0, current: 0 };

    const subscription = await this.getCurrentSubscription();
    const planName = (subscription.plan_name as PlanName) || '7-Day Free Trial';
    const limit = PLAN_LIMITS[planName]?.products || 20;

    // Count current products
    const { count, error } = await supabase
      .from('products')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', user.id);

    if (error) {
      console.error("Error counting products:", error);
      return { allowed: false, limit, current: 0 };
    }

    const current = count || 0;
    return {
      allowed: current < limit,
      limit,
      current
    };
  }

  /**
   * Check if the user is allowed to add a new competitor based on their subscription tier and trial status.
   */
  static async canAddCompetitor(): Promise<{ allowed: boolean; limit: number; current: number; reason?: string }> {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) return { allowed: false, limit: 0, current: 0, reason: 'Unauthorized' };

    const subscription = await this.getCurrentSubscription();
    const planName = (subscription.plan_name as PlanName) || '7-Day Free Trial';
    const limit = PLAN_LIMITS[planName]?.competitors || 50;

    // Enforce trial expiration explicitly for competitor additions
    if ((planName === '7-Day Free Trial' || planName === 'Free' as any) && subscription.isTrialExpired) {
      return {
        allowed: false,
        limit,
        current: 0,
        reason: 'Your free trial has ended. Choose a plan to continue adding competitors.'
      };
    }

    // Count current competitors for this user
    const { count, error } = await supabase
      .from('competitors')
      .select('id, products!inner(user_id)', { count: 'exact', head: true })
      .eq('products.user_id', user.id);

    if (error) {
      console.error("Error counting competitors:", error);
      return { allowed: false, limit, current: 0, reason: 'Internal error' };
    }

    const current = count || 0;
    return {
      allowed: current < limit,
      limit,
      current,
      reason: current >= limit ? `You have reached your limit of ${limit} competitors for the ${planName} plan.` : undefined
    };
  }
}
