export interface AlertPayload {
  id: string;
  type: string;
  title: string;
  description: string;
  severity: 'Critical' | 'High' | 'Medium' | 'Low';
  marketplace?: string;
  productId?: string;
  productName?: string;
  oldPrice?: number;
  newPrice?: number;
  aiExplanation?: string;
  recommendation?: string;
}

export abstract class BaseChannelAdapter {
  protected channelType: string;

  constructor(channelType: string) {
    this.channelType = channelType;
  }

  abstract send(payload: AlertPayload, config: any): Promise<boolean>;

  protected logSimulation(payload: AlertPayload, formattedMessage: string) {
  }
}
