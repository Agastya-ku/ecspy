import { createClient } from '@/lib/supabase/server';
import { AIService } from './ai.service';
import { BaseChannelAdapter, AlertPayload } from './channels/base.adapter';
import { EmailAdapter, WhatsAppAdapter, BrowserAdapter } from './channels/misc.adapters';

export class AlertEngine {
  private adapters: Record<string, BaseChannelAdapter> = {
    'EMAIL': new EmailAdapter(),
    'WHATSAPP': new WhatsAppAdapter(),
    'BROWSER': new BrowserAdapter()
  };

  /**
   * Processes a newly recorded price history to evaluate alert rules
   * and dispatch notifications if criteria are met.
   */
  async processPriceChange(
    userId: string, 
    productId: string, 
    competitorId: string,
    marketplace: string,
    productName: string,
    oldPrice: number, 
    newPrice: number,
    inStock: boolean
  ) {
    const supabase = await createClient();

    // 1. Fetch User Rules
    const { data: rules } = await supabase
      .from('alert_rules')
      .select('*')
      .eq('user_id', userId)
      .eq('is_active', true);

    if (!rules || rules.length === 0) return;

    // 2. Evaluate Rules
    const triggeredRules = [];
    const isPriceDrop = newPrice < oldPrice;
    const dropPercentage = oldPrice ? ((oldPrice - newPrice) / oldPrice) * 100 : 0;

    for (const rule of rules) {
      if (rule.condition_type === 'PRICE_DROP' && isPriceDrop) {
        if (!rule.threshold_value || dropPercentage >= rule.threshold_value) {
          triggeredRules.push(rule);
        }
      }
      if (rule.condition_type === 'OUT_OF_STOCK' && !inStock) {
        triggeredRules.push(rule);
      }
    }

    if (triggeredRules.length === 0) return;

    // 3. Generate AI Explanation
    const aiInsight = await AIService.explainTimelineEvent({
      type: isPriceDrop ? 'drop' : (!inStock ? 'out_of_stock' : 'change'),
      productName,
      marketplace,
      oldPrice,
      newPrice
    });

    const payload: AlertPayload = {
      id: crypto.randomUUID(),
      type: isPriceDrop ? 'PRICE_DROP' : (!inStock ? 'OUT_OF_STOCK' : 'ALERT'),
      title: isPriceDrop ? `Price Dropped by ${dropPercentage.toFixed(1)}%` : 'Product Out of Stock',
      description: `Detected a significant market event on ${marketplace}.`,
      severity: isPriceDrop && dropPercentage > 15 ? 'Critical' : 'Medium',
      marketplace,
      productId,
      productName,
      oldPrice,
      newPrice,
      aiExplanation: aiInsight as string,
      recommendation: 'Review pricing strategy to maintain competitiveness.'
    };

    // 4. Save to Database
    const { data: notification } = await supabase
      .from('notifications')
      .insert({
        user_id: userId,
        title: payload.title,
        description: payload.description,
        type: payload.type,
        read_status: 'UNREAD',
        severity: payload.severity,
        product_id: productId,
        competitor_id: competitorId,
        marketplace: marketplace,
        ai_summary: payload.aiExplanation,
        metadata: {
          oldPrice,
          newPrice,
          recommendation: payload.recommendation,
          productName
        },
        delivery_status: {}
      })
      .select('id')
      .single();

    if (!notification) return;
    
    payload.id = notification.id;

    // 5. Fetch User Preferences and Queue Deliveries
    const { data: prefs } = await supabase
      .from('user_notification_preferences')
      .select('*')
      .eq('user_id', userId)
      .eq('event_type', payload.type)
      .single();

    // Default to browser if no prefs set
    const shouldEmail = prefs ? prefs.email_enabled : false;
    const shouldWhatsApp = prefs ? prefs.whatsapp_enabled : false;
    const shouldBrowser = prefs ? prefs.browser_enabled : true;

    // We also need the user's actual phone/email from auth or profiles
    const { data: authUser } = await supabase.auth.admin.getUserById(userId).catch(() => ({ data: { user: null } }));
    const email = authUser?.user?.email || 'user@example.com'; 
    // In a real app, WhatsApp phone number would be stored in profiles table
    const { data: profile } = await supabase.from('profiles').select('phone_number, preferences').eq('id', userId).single();
    const phone = profile?.phone_number || '+1234567890';
    const whatsapp = profile?.preferences?.whatsapp_number || phone;

    const queueEntries = [];
    
    if (shouldEmail) queueEntries.push({ notification_id: notification.id, channel: 'EMAIL', recipient: email, status: 'Pending' });
    if (shouldWhatsApp) queueEntries.push({ notification_id: notification.id, channel: 'WHATSAPP', recipient: whatsapp, status: 'Pending' });
    if (shouldBrowser) queueEntries.push({ notification_id: notification.id, channel: 'BROWSER', recipient: 'client', status: 'Delivered' }); // Browser is always delivered

    if (queueEntries.length > 0) {
      await supabase.from('notification_delivery_logs').insert(queueEntries);
    }
  }
}

export const alertEngine = new AlertEngine();
