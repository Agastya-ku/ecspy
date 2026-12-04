import { BaseChannelAdapter, AlertPayload } from './base.adapter';

export class SlackAdapter extends BaseChannelAdapter {
  constructor() {
    super('SLACK');
  }

  async send(payload: AlertPayload, config: any): Promise<boolean> {
    const webhookUrl = config.webhook_url;
    
    // Slack Block Kit Formatting
    const color = payload.severity === 'Critical' ? '#ef4444' : 
                  payload.severity === 'High' ? '#f97316' : 
                  payload.severity === 'Medium' ? '#3b82f6' : '#9ca3af';

    const blocks = [
      {
        type: "header",
        text: { type: "plain_text", text: `🚨 ECSpy Alert: ${payload.title}` }
      },
      {
        type: "section",
        fields: [
          { type: "mrkdwn", text: `*Product:*\n${payload.productName || 'N/A'}` },
          { type: "mrkdwn", text: `*Marketplace:*\n${payload.marketplace || 'N/A'}` }
        ]
      },
      {
        type: "section",
        text: { type: "mrkdwn", text: `*Description:*\n${payload.description}` }
      }
    ];

    if (payload.oldPrice && payload.newPrice) {
      blocks.push({
        type: "section",
        fields: [
          { type: "mrkdwn", text: `*Old Price:*\n₹${payload.oldPrice}` },
          { type: "mrkdwn", text: `*New Price:*\n₹${payload.newPrice}` }
        ]
      });
    }

    if (payload.aiExplanation || payload.recommendation) {
      blocks.push({
        type: "section",
        text: { 
          type: "mrkdwn", 
          text: `*🤖 AI Insights:*\n${payload.aiExplanation || ''}\n\n*Recommendation:*\n${payload.recommendation || ''}` 
        }
      });
    }

    const message = {
      attachments: [{
        color: color,
        blocks: blocks
      }]
    };

    if (!webhookUrl || process.env.NODE_ENV !== 'production') {
      this.logSimulation(payload, JSON.stringify(message, null, 2));
      return true;
    }

    try {
      const res = await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(message)
      });
      return res.ok;
    } catch (e) {
      console.error("[SlackAdapter] Failed to send:", e);
      return false;
    }
  }
}
