export interface Invoice {
  id: string;
  amount: number;
  currency: string;
  status: 'paid' | 'open' | 'void' | 'uncollectible';
  date: string;
  pdf_url?: string;
}

export class InvoiceService {
  /**
   * Fetch invoice history for a user.
   * Currently returns placeholder data until Stripe is integrated.
   */
  static async getInvoices(userId: string): Promise<Invoice[]> {

    // Placeholder data
    return [
      {
        id: 'inv_12345',
        amount: 0,
        currency: 'inr',
        status: 'paid',
        date: new Date().toISOString(),
      }
    ];
  }
}
