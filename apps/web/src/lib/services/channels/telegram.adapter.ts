import { BaseChannelAdapter, AlertPayload } from './base.adapter';

export class TelegramAdapter extends BaseChannelAdapter {
  constructor() {
    super('TELEGRAM');
  }

  async send(payload: AlertPayload, config: any): Promise<boolean> {
    const botToken = config.bot_token || process.env.TELEGRAM_BOT_TOKEN;
    const chatId = config.chat_id;

    const emoji = payload.severity === 'Critical' ? '🚨' :
                  payload.severity === 'High' ? '🔥' :
                  payload.severity === 'Medium' ? 'ℹ️' : '🔔';

    let markdown = `*${emoji} ECSpy Alert: ${payload.title}*\n\n`;
    markdown += `*Product:* ${payload.productName || 'N/A'}\n`;
    markdown += `*Marketplace:* ${payload.marketplace || 'N/A'}\n\n`;
    markdown += `${payload.description}\n\n`;

    if (payload.oldPrice && payload.newPrice) {
      markdown += `📉 *Price Change:* ₹${payload.oldPrice} ➡️ ₹${payload.newPrice}\n\n`;
    }

    if (payload.aiExplanation) {
      markdown += `🤖 *AI Analysis:*\n${payload.aiExplanation}\n\n`;
    }

    if (payload.recommendation) {
      markdown += `💡 *Recommendation:*\n${payload.recommendation}\n`;
    }

    if (!botToken || !chatId || process.env.NODE_ENV !== 'production') {
      this.logSimulation(payload, markdown);
      return true;
    }

    try {
      const res = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: chatId,
          text: markdown,
          parse_mode: 'Markdown'
        })
      });
      return res.ok;
    } catch (e) {
      console.error("[TelegramAdapter] Failed to send:", e);
      return false;
    }
  }
}
