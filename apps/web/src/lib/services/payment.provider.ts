export interface PaymentProvider {
  createCheckoutSession(customerId: string, priceId: string, returnUrl: string): Promise<string>;
  createCustomerPortal(customerId: string, returnUrl: string): Promise<string>;
  cancelSubscription(subscriptionId: string): Promise<void>;
  getInvoices(customerId: string): Promise<any[]>;
}

export class StripePaymentProvider implements PaymentProvider {
  async createCheckoutSession(customerId: string, priceId: string, returnUrl: string): Promise<string> {
    throw new Error('Stripe integration not yet implemented.');
  }

  async createCustomerPortal(customerId: string, returnUrl: string): Promise<string> {
    throw new Error('Stripe integration not yet implemented.');
  }

  async cancelSubscription(subscriptionId: string): Promise<void> {
    throw new Error('Stripe integration not yet implemented.');
  }

  async getInvoices(customerId: string): Promise<any[]> {
    throw new Error('Stripe integration not yet implemented.');
  }
}
