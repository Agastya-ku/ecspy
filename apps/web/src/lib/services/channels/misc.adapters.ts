import { BaseChannelAdapter, AlertPayload } from './base.adapter';
import { Resend } from 'resend';

// Initialize Resend
const resend = new Resend(process.env.RESEND_API_KEY || 're_mock');

export class EmailAdapter extends BaseChannelAdapter {
  constructor() {
    super('EMAIL');
  }

  async send(payload: AlertPayload, config: any): Promise<boolean> {
    const email = config.email;
    if (!email) return false;
    
    const html = `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; background-color: #ffffff; color: #09090b; padding: 24px; border: 1px solid #e4e4e7; border-radius: 12px;">
        <div style="margin-bottom: 24px; border-bottom: 1px solid #e4e4e7; padding-bottom: 16px;">
          <h2 style="margin: 0; font-size: 20px; font-weight: 700; color: #09090b;">ECSpy Retail Intelligence</h2>
        </div>
        
        <h3 style="font-size: 18px; margin-bottom: 12px; color: #09090b;">${payload.title}</h3>
        <p style="color: #71717a; font-size: 14px;">Detected a market event for <strong>${payload.productName || 'Unknown Product'}</strong> on <strong>${payload.marketplace || 'N/A'}</strong>.</p>
        
        ${payload.oldPrice ? `
        <div style="margin: 24px 0; padding: 16px; background-color: #f4f4f5; border-radius: 8px;">
          <p style="margin: 0; font-size: 14px; color: #71717a;">Price Change</p>
          <p style="margin: 4px 0 0 0; font-size: 18px; font-weight: 600; color: #09090b;"><span style="text-decoration: line-through; opacity: 0.6; margin-right: 8px;">₹${payload.oldPrice}</span> <span style="color: ${payload.newPrice && payload.newPrice < payload.oldPrice ? '#16a34a' : '#dc2626'}">₹${payload.newPrice}</span></p>
        </div>` : ''}
        
        ${payload.aiExplanation ? `
          <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; padding: 16px; border-radius: 8px; margin-top: 16px;">
            <h4 style="margin: 0 0 8px 0; font-size: 14px; color: #0f172a; display: flex; align-items: center; gap: 8px;">🤖 AI Summary</h4>
            <p style="margin: 0; font-size: 14px; color: #334155; line-height: 1.5;">${payload.aiExplanation}</p>
            ${payload.recommendation ? `
            <div style="margin-top: 12px; padding-top: 12px; border-top: 1px solid #e2e8f0;">
              <p style="margin: 0; font-size: 12px; font-weight: 600; color: #ea580c; text-transform: uppercase; letter-spacing: 0.05em;">Recommended Action</p>
              <p style="margin: 4px 0 0 0; font-size: 14px; color: #c2410c; font-weight: 500;">${payload.recommendation}</p>
            </div>` : ''}
          </div>
        ` : ''}
        
        <div style="margin-top: 32px;">
          <a href="${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/insights" style="display: inline-block; padding: 12px 24px; background-color: #18181b; color: #ffffff; text-decoration: none; border-radius: 6px; font-size: 14px; font-weight: 500;">Open Dashboard</a>
        </div>
        
        <div style="margin-top: 32px; padding-top: 16px; border-top: 1px solid #e4e4e7;">
          <p style="margin: 0; font-size: 12px; color: #a1a1aa;">Sent by ECSpy Alert Engine • You are receiving this because you enabled Email Notifications.</p>
        </div>
      </div>
    `;

    try {
      const { data, error } = await resend.emails.send({
        from: 'ECSpy Alerts <alerts@ecspy.demo.com>', // MUST BE verified domain in production
        to: email,
        subject: `[ECSpy] ${payload.title}`,
        html: html,
      });

      if (error) {
        console.error("[EmailAdapter] Failed via Resend:", error);
        throw new Error(error.message);
      }
      return true;
    } catch (e: any) {
      console.error("[EmailAdapter] Exception:", e.message);
      // For local development without API keys, we simulate failure or success gracefully.
      if (!process.env.RESEND_API_KEY) {
        this.logSimulation(payload, `Missing RESEND_API_KEY. Simulated Failure.`);
      }
      throw e;
    }
  }
}

export class WhatsAppAdapter extends BaseChannelAdapter {
  constructor() {
    super('WHATSAPP');
  }

  async send(payload: AlertPayload, config: any): Promise<boolean> {
    const phone = config.phone_number;
    if (!phone) return false;

    const token = process.env.WHATSAPP_TOKEN;
    const phoneId = process.env.WHATSAPP_PHONE_ID;

    // Use markdown as requested
    let text = `🚨 *PRICE DROP DETECTED*\n\n`; // Example header
    if (payload.type === 'PRICE_INCREASE') text = `📈 *PRICE INCREASE DETECTED*\n\n`;
    if (payload.type === 'OUT_OF_STOCK') text = `🚫 *OUT OF STOCK DETECTED*\n\n`;
    
    text += `*Product*\n${payload.productName || 'N/A'}\n\n*Marketplace*\n${payload.marketplace || 'N/A'}\n\n`;
    
    if (payload.oldPrice) {
      text += `*Old Price*\n₹${payload.oldPrice}\n\n*New Price*\n₹${payload.newPrice}\n\n`;
      if (payload.newPrice && payload.oldPrice) {
        const diff = Math.round(((payload.newPrice - payload.oldPrice) / payload.oldPrice) * 100);
        text += `*Difference*\n${diff > 0 ? '+' : ''}${diff}%\n\n`;
      }
    }

    if (payload.aiExplanation) {
      text += `*AI Recommendation*\n${payload.aiExplanation}\n\n`;
    }
    if (payload.recommendation) {
      text += `*Recommended Action*\n${payload.recommendation}\n\n`;
    }

    text += `*Open Dashboard*\n${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/insights`;

    if (!token || !phoneId) {
      this.logSimulation(payload, `Missing WhatsApp Env Vars. Simulated Failure.\n${text}`);
      throw new Error("Missing WhatsApp API configuration");
    }

    try {
      const res = await fetch(`https://graph.facebook.com/v17.0/${phoneId}/messages`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          messaging_product: 'whatsapp',
          to: phone,
          type: 'text',
          text: { preview_url: false, body: text }
        })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error?.message || 'WhatsApp API Error');
      }
      return true;
    } catch (e: any) {
      console.error("[WhatsAppAdapter] Failed:", e);
      throw e;
    }
  }
}

export class BrowserAdapter extends BaseChannelAdapter {
  constructor() {
    super('BROWSER');
  }

  async send(payload: AlertPayload, config: any): Promise<boolean> {
    // Browser delivery is handled actively by the client polling /api/alerts or using a WebSocket
    // For the delivery log system, we mark it as "Delivered" instantly because it's guaranteed 
    // to be placed in the `notifications` table which powers the browser UI.
    return true; 
  }
}
