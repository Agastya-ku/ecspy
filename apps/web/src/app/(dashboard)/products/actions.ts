'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { SubscriptionService } from '@/lib/services/subscription.service'

export async function addProduct(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) throw new Error('Not authenticated')

  const { allowed, limit } = await SubscriptionService.canAddProduct()
  if (!allowed) {
    throw new Error(`Subscription limit reached. Your plan allows up to ${limit} products.`)
  }

  const productData = {
    created_by: user.id,
    name: formData.get('name') as string,
    sku: formData.get('sku') as string,
    brand: formData.get('brand') as string,
    category: formData.get('category') as string,
    base_price: parseFloat(formData.get('basePrice') as string),
    marketplace: formData.get('marketplace') as string,
    product_url: formData.get('productUrl') as string,
    product_image: formData.get('productImage') as string,
  }

  const { error } = await supabase.from('products').insert([productData])

  if (error) throw new Error(error.message)

  revalidatePath('/products')
}

export async function deleteProduct(formData: FormData) {
  const supabase = await createClient()
  const id = formData.get('id') as string

  const { error } = await supabase.from('products').delete().eq('id', id)

  if (error) throw new Error(error.message)

  revalidatePath('/products')
}
