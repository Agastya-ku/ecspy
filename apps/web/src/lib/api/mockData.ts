export type Product = {
  id: string;
  name: string;
  sku: string;
  basePrice: number;
  stockStatus: "IN_STOCK" | "LOW_STOCK" | "OUT_OF_STOCK";
  competitorCount: number;
};

export type CompetitorUrl = {
  id: string;
  productId: string;
  url: string;
  retailer: "AMAZON" | "FLIPKART" | "AJIO" | "MYNTRA" | "NYKAA" | "MEESHO" | "OTHER";
  currentPrice: number;
  stockStatus: "IN_STOCK" | "OUT_OF_STOCK" | "LOW_STOCK" | "VARIANT_UNAVAILABLE" | "UNKNOWN";
  lastCrawledAt: string;
};

export type Insight = {
  id: string;
  type: "PRICING_RECOMMENDATION" | "MARKET_INTELLIGENCE" | "ALERT";
  title: string;
  content: string;
  date: string;
  isRead: boolean;
};

export const MOCK_PRODUCTS: Product[] = [
  { id: "p1", name: "Nike Air Max 270", sku: "NK-AM270-BLK", basePrice: 129.99, stockStatus: "IN_STOCK", competitorCount: 4 },
  { id: "p2", name: "Sony WH-1000XM5", sku: "SNY-WHXM5-SLV", basePrice: 348.00, stockStatus: "LOW_STOCK", competitorCount: 3 },
  { id: "p3", name: "Apple AirPods Pro 2", sku: "APP-APP2-WHT", basePrice: 249.00, stockStatus: "IN_STOCK", competitorCount: 6 },
  { id: "p4", name: "Samsung Galaxy Watch 6", sku: "SAM-GW6-40MM", basePrice: 299.99, stockStatus: "OUT_OF_STOCK", competitorCount: 2 },
];

export const MOCK_COMPETITORS: Record<string, CompetitorUrl[]> = {
  "p1": [
    { id: "c1", productId: "p1", retailer: "AMAZON", url: "https://amazon.com/...", currentPrice: 125.00, stockStatus: "IN_STOCK", lastCrawledAt: new Date().toISOString() },
    { id: "c2", productId: "p1", retailer: "MYNTRA", url: "https://myntra.com/...", currentPrice: 130.00, stockStatus: "IN_STOCK", lastCrawledAt: new Date().toISOString() },
  ],
  "p2": [
    { id: "c3", productId: "p2", retailer: "AMAZON", url: "https://amazon.com/...", currentPrice: 345.00, stockStatus: "IN_STOCK", lastCrawledAt: new Date().toISOString() },
    { id: "c4", productId: "p2", retailer: "FLIPKART", url: "https://flipkart.com/...", currentPrice: 350.00, stockStatus: "LOW_STOCK", lastCrawledAt: new Date().toISOString() },
  ]
};

export const MOCK_INSIGHTS: Insight[] = [
  { id: "i1", type: "PRICING_RECOMMENDATION", title: "Price Drop Opportunity", content: "Amazon lowered the price of Nike Air Max 270 by $4.99. Consider matching to stay competitive.", date: new Date().toISOString(), isRead: false },
  { id: "i2", type: "ALERT", title: "Stock Out Alert", content: "Sony WH-1000XM5 is out of stock on Flipkart. Great time to capture market share.", date: new Date(Date.now() - 86400000).toISOString(), isRead: true },
];
