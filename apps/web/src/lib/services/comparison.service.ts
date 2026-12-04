import { NotificationService } from './notification.service';

export class ComparisonService {
  /**
   * Compares scraped data against existing competitor data and triggers alerts if things changed.
   */
  static async compareAndAlert(
    userId: string,
    productId: string,
    competitor: any,
    scrapedData: any,
    targetPrice?: number
  ) {
    let priceChanged = false;
    let stockChanged = false;

    // 1. Price Comparison
    if (scrapedData.current_price !== competitor.current_price) {
      priceChanged = true;
      const oldPrice = competitor.current_price;
      const newPrice = scrapedData.current_price;
      
      const type = newPrice < oldPrice ? 'PRICE_DROP' : 'PRICE_INCREASE';
      const action = newPrice < oldPrice ? 'dropped' : 'increased';

      let description = `Competitor price ${action} from ${oldPrice} to ${newPrice}.`;
      if (targetPrice && newPrice > targetPrice) {
        description += ` This is above your target price of ${targetPrice}.`;
      }

      await NotificationService.generateAlert({
        userId,
        productId,
        competitorId: competitor.id,
        type,
        title: `Price ${action} detected`,
        description,
        oldValue: oldPrice.toString(),
        newValue: newPrice.toString()
      });
    }

    // 2. Stock Comparison
    if (scrapedData.stock_status !== competitor.stock_status) {
      stockChanged = true;
      
      await NotificationService.generateAlert({
        userId,
        productId,
        competitorId: competitor.id,
        type: 'STOCK_CHANGE',
        title: 'Stock Status Changed',
        description: `Competitor stock changed from ${competitor.stock_status || 'Unknown'} to ${scrapedData.stock_status}`,
        oldValue: competitor.stock_status || 'Unknown',
        newValue: scrapedData.stock_status
      });
    }

    return { priceChanged, stockChanged };
  }
}
