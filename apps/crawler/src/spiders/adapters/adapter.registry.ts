import { Injectable, Logger } from '@nestjs/common';
import { ISpiderAdapter } from './spider.adapter.interface';
import { AmazonAdapter } from './amazon.adapter';
import { FlipkartAdapter } from './flipkart.adapter';
import { AjioAdapter } from './ajio.adapter';
import { MyntraAdapter } from './myntra.adapter';
import { NykaaAdapter } from './nykaa.adapter';
import { MockAdapter } from './mock.adapter';
import { GenericAdapter } from './generic.adapter';
import { AiGenericAdapter } from './ai-generic.adapter';

@Injectable()
export class AdapterRegistry {
  private readonly logger = new Logger(AdapterRegistry.name);
  private adapters: Map<string, ISpiderAdapter> = new Map();

  constructor(
    private readonly genericAdapter: GenericAdapter,
    private readonly aiGenericAdapter: AiGenericAdapter,
  ) {
    this.adapters.set('amazon', new AmazonAdapter());
    this.adapters.set('flipkart', new FlipkartAdapter());
    this.adapters.set('ajio', new AjioAdapter());
    this.adapters.set('myntra', new MyntraAdapter());
    this.adapters.set('nykaa', new NykaaAdapter());
    this.adapters.set('mock', new MockAdapter());
  }

  async extractWithFallback(page: any, url: string, trackedVariant?: string | null) {
    const adapter = this.resolveAdapter(url);
    try {
      return await adapter.extract(page, trackedVariant);
    } catch (error: any) {
      if (error.name === 'ExtractionError') {
        throw error;
      }
      this.logger.warn(`Specific adapter extraction failed for ${url}. Attempting GenericAdapter...`);
      try {
        return await this.genericAdapter.extract(page);
      } catch (genError) {
        this.logger.warn(`GenericAdapter extraction failed for ${url}. Attempting AiGenericAdapter...`);
        return await this.aiGenericAdapter.extract(page);
      }
    }
  }

  private resolveAdapter(url: string): ISpiderAdapter {
    try {
      const parsedUrl = new URL(url);
      const hostname = parsedUrl.hostname.toLowerCase();
      for (const [key, adapter] of this.adapters.entries()) {
        if (hostname.includes(key)) return adapter;
      }
    } catch (e) {
      // invalid URL
    }
    return this.genericAdapter;
  }
}
