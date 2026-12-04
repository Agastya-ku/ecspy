import { Page } from 'playwright';

export interface ExtractionResult {
  productName: string;
  brand?: string | null;
  currentPrice: number;
  originalPrice?: number | null;
  discountPercentage?: number | null;
  currency: string;
  stockStatus: 'IN_STOCK' | 'OUT_OF_STOCK' | 'VARIANT_UNAVAILABLE' | 'UNKNOWN';
  isAvailable: boolean;
  seller?: string | null;
  imageUrl?: string | null;
  productUrl: string;
  timestamp: Date;
  sku?: string | null;
  rating?: number | null;
  reviewCount?: number | null;
  description?: string | null;
}

export interface ISpiderAdapter {
  extract(page: Page, trackedVariant?: string | null): Promise<ExtractionResult>;
}
