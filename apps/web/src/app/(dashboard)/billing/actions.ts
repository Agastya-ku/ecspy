'use server'

import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { BillingService } from '@/lib/services/billing.service'
import { PlanName } from '@/lib/services/subscription.service'

export async function upgradePlan(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) throw new Error('Not authenticated')

  const planName = formData.get('planName') as PlanName
  const url = await BillingService.createUpgradeSession(planName, user.id)
  
  redirect(url)
}

export async function manageSubscription() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) throw new Error('Not authenticated')

  const url = await BillingService.createCustomerPortalSession(user.id)
  redirect(url)
}

export async function cancelSubscription() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) throw new Error('Not authenticated')

  await BillingService.cancelSubscription(user.id)
  redirect('/dashboard/billing')
}
