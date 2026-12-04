import { createClient } from '@/lib/supabase/server';

export class NotificationService {
  /**
   * Generates a structured alert in the new `alerts` table.
   */
  static async generateAlert(params: {
    userId: string;
    productId: string;
    competitorId: string;
    type: 'PRICE_DROP' | 'PRICE_INCREASE' | 'STOCK_CHANGE' | 'ERROR';
    title: string;
    description: string;
    oldValue?: string;
    newValue?: string;
  }) {
    const supabase = await createClient();

    const { error } = await supabase.from('alerts').insert([{
      user_id: params.userId,
      product_id: params.productId,
      competitor_id: params.competitorId,
      type: params.type,
      title: params.title,
      description: params.description,
      old_value: params.oldValue || null,
      new_value: params.newValue || null,
      is_read: false
    }]);

    if (error) {
      console.error('[NotificationService] Error creating alert:', error);
    }
  }
}
