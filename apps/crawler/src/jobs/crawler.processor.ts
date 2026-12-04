import { Processor, WorkerHost, OnWorkerEvent } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { Logger } from '@nestjs/common';
import { BrowserManager } from '../core/browser.manager';
import { AdapterRegistry } from '../spiders/adapters/adapter.registry';
import { SupabaseService } from '../infrastructure/database/supabase.service';
import { LearningService } from '../monitoring/learning.service';

export interface CrawlJobData {
  competitorId: string;
}

@Processor('crawl_jobs', {
  concurrency: 5,
})
export class CrawlerProcessor extends WorkerHost {
  private readonly logger = new Logger(CrawlerProcessor.name);

  constructor(
    private readonly browserManager: BrowserManager,
    private readonly adapterRegistry: AdapterRegistry,
    private readonly db: SupabaseService,
    private readonly learningService: LearningService,
  ) {
    super();
  }

  async process(job: Job<any, any, string>): Promise<any> {
    this.logger.log(`Processing job ${job.id} of type ${job.name}`);
    const startTime = new Date();

    if (job.name === 'scrape_url') {
      return this.handleScrapeUrl(job.data.url, job.data.trackedVariant);
    } else if (job.name === 'test_scrape') {
      return this.handleTestScrape(job.data.url);
    } else if (job.name === 'crawl_competitor' || job.name === 'scrape') {
      return this.handleCrawlCompetitor(job.data.competitorId, job.id as string, startTime, job.data.monitorJobId);
    } else {
      throw new Error(`Unknown job type: ${job.name}`);
    }
  }

  private async handleScrapeUrl(url: string, trackedVariant?: string | null) {
    let contextData;
    try {
      contextData = await this.browserManager.createOptimizedContext();
      await contextData.page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 });

      let variantFoundAndClicked = false;
      const isFlipkart = url.toLowerCase().includes('flipkart.com');

      if (trackedVariant && !isFlipkart) {
        try {
          // Attempt to find the variant button/text and click it
          // We use a generic text locator since marketplaces differ
          const variantLocator = contextData.page.locator(`text="${trackedVariant}"`).first();
          const count = await variantLocator.count();
          
          if (count > 0) {
            await variantLocator.click({ timeout: 5000 });
            // Wait a moment for JS to update price/stock on the page
            await new Promise(r => setTimeout(r, 2000));
            variantFoundAndClicked = true;
          } else {
            // Variant element wasn't even found on the page
            this.logger.warn(`Tracked variant "${trackedVariant}" not found on ${url}`);
          }
        } catch (err) {
          this.logger.warn(`Error trying to select variant "${trackedVariant}" on ${url}: ${err}`);
        }
      }

      const data = await this.adapterRegistry.extractWithFallback(contextData.page, url, trackedVariant);

      // Override stock status if we were looking for a variant and couldn't find it (Skip for Flipkart as it handles it internally)
      if (trackedVariant && !variantFoundAndClicked && !isFlipkart) {
        data.stockStatus = 'VARIANT_UNAVAILABLE';
      }

      return data;
    } catch (error: any) {
      if (error.name === 'ExtractionError') {
        throw new Error(JSON.stringify(error.details));
      }
      throw new Error(JSON.stringify({ 
        adapter: 'Unknown',
        step: 'Navigation/Launch',
        reason: error.message,
        diagnostics: [`Failed to load page or unexpected error: ${error.message}`]
      }));
    } finally {
      if (contextData?.context) {
        await contextData.context.close();
      }
    }
  }

  private async handleTestScrape(url: string) {
    let contextData;
    try {
      contextData = await this.browserManager.createOptimizedContext();
      await contextData.page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 });
      const extractStart = Date.now();
      const data = await this.adapterRegistry.extractWithFallback(contextData.page, url);
      const timeTakenMs = Date.now() - extractStart;
      
      const html = await contextData.page.content();
      const screenshot = await contextData.page.screenshot({ type: 'jpeg', quality: 50 });
      
      return {
        data,
        html,
        screenshotBase64: screenshot.toString('base64'),
        timeTakenMs
      };
    } finally {
      if (contextData?.context) {
        await contextData.context.close();
      }
    }
  }

  private async handleCrawlCompetitor(competitorId: string, jobId: string, startTime: Date, monitorJobId?: string) {
    if (monitorJobId) {
      await this.db.client.from('monitor_jobs').update({
        status: 'RUNNING',
        started_at: startTime.toISOString()
      }).eq('id', monitorJobId);
    }

    const { data: competitor, error: compErr } = await this.db.client
      .from('competitors')
      .select('*, products(user_id)')
      .eq('id', competitorId)
      .single();

    if (compErr || !competitor) {
      throw new Error(`Competitor ${competitorId} not found in database.`);
    }

    let scrapeResult = null;
    let errorMessage = null;
    let status = 'failed';

    try {
      scrapeResult = await this.handleScrapeUrl(competitor.competitor_url, competitor.tracked_variant);
      status = 'success';
    } catch (error: any) {
      errorMessage = error.message;
      this.logger.error(`Failed to scrape ${competitor.competitor_url}: ${errorMessage}`);
    }

    const finishedTime = new Date();
    const duration = finishedTime.getTime() - startTime.getTime();

    // 4. Save Scan Log
    await this.db.client.from('scan_logs').insert({
      competitor_id: competitorId,
      status: status,
      started_at: startTime.toISOString(),
      finished_at: finishedTime.toISOString(),
      duration: duration,
      error_message: errorMessage,
      scanner_used: 'NestJS Playwright Worker',
      url: competitor.competitor_url,
      marketplace: scrapeResult ? scrapeResult.seller : null,
      price_found: scrapeResult ? scrapeResult.currentPrice : null,
      stock_found: scrapeResult ? scrapeResult.stockStatus : null
    });

    if (status === 'success' && scrapeResult) {
      const oldPrice = competitor.current_price;
      const oldStock = competitor.stock_status;
      const newPrice = scrapeResult.currentPrice;
      const newStock = scrapeResult.stockStatus || 'IN_STOCK';

      await this.db.client.from('price_history').insert({
        competitor_id: competitorId,
        price: newPrice,
        original_price: scrapeResult.originalPrice || null,
        discount_percentage: scrapeResult.discountPercentage || 0,
        seller: scrapeResult.seller || null,
        stock_status: newStock,
        checked_at: finishedTime.toISOString(),
      });

      await this.db.client.from('competitors').update({
        previous_price: oldPrice,
        previous_stock: oldStock,
        current_price: newPrice,
        stock_status: newStock,
        image: scrapeResult.imageUrl || competitor.image,
        last_checked: finishedTime.toISOString()
      }).eq('id', competitorId);

      const userId = competitor.products?.user_id;
      
      if (oldPrice !== null && oldPrice !== newPrice && userId) {
        const type = newPrice < oldPrice ? 'PRICE_DROP' : 'PRICE_INCREASE';
        const title = newPrice < oldPrice ? 'Price Dropped!' : 'Price Increased!';
        const desc = `Price changed from ${oldPrice} to ${newPrice}`;
        
        const { data: alert } = await this.db.client.from('alerts').insert({
          user_id: userId,
          product_id: competitor.product_id,
          competitor_id: competitorId,
          type: type,
          title: title,
          description: desc,
          old_value: oldPrice.toString(),
          new_value: newPrice.toString(),
          severity: newPrice < oldPrice ? 'INFO' : 'WARNING'
        }).select('id').single();

        if (alert) {
          await this.db.client.from('notifications').insert({
            user_id: userId,
            alert_id: alert.id,
            title: title,
            content: desc,
            channel: 'IN_APP',
            status: 'PENDING'
          });
        }

        // Trigger intelligent monitoring reaction
        await this.learningService.processMarketEvent(
           competitor.product_id, 
           competitorId, 
           type, 
           `Price changed from ${oldPrice} to ${newPrice}`
        );
      }

      if (oldStock !== null && oldStock !== newStock && userId) {
        const type = newStock === 'OUT_OF_STOCK' ? 'OUT_OF_STOCK' : 'BACK_IN_STOCK';
        const title = newStock === 'OUT_OF_STOCK' ? 'Competitor Out of Stock' : 'Competitor Back in Stock';
        const desc = `Stock status changed from ${oldStock} to ${newStock}`;

        const { data: alert } = await this.db.client.from('alerts').insert({
          user_id: userId,
          product_id: competitor.product_id,
          competitor_id: competitorId,
          type: type,
          title: title,
          description: desc,
          old_value: oldStock,
          new_value: newStock,
          severity: newStock === 'OUT_OF_STOCK' ? 'CRITICAL' : 'INFO'
        }).select('id').single();

        if (alert) {
          await this.db.client.from('notifications').insert({
            user_id: userId,
            alert_id: alert.id,
            title: title,
            content: desc,
            channel: 'IN_APP',
            status: 'PENDING'
          });
        }

        // Trigger intelligent monitoring reaction
        await this.learningService.processMarketEvent(
           competitor.product_id, 
           competitorId, 
           'STOCK_CHANGE', 
           `Stock status changed from ${oldStock} to ${newStock}`
        );
      }

      this.logger.log(`Successfully completed job ${jobId}. Price: ${newPrice}`);
      
      if (monitorJobId) {
        await this.db.client.from('monitor_jobs').update({
          status: 'COMPLETED',
          finished_at: finishedTime.toISOString()
        }).eq('id', monitorJobId);
      }

      return scrapeResult;
    } else {
      if (competitor.products?.user_id) {
         const { data: alert } = await this.db.client.from('alerts').insert({
            user_id: competitor.products.user_id,
            product_id: competitor.product_id,
            competitor_id: competitorId,
            type: 'ERROR',
            title: 'Scraping Failed',
            description: `Failed to scrape ${competitor.competitor_url}: ${errorMessage}`,
            old_value: null,
            new_value: null,
            severity: 'ERROR'
         }).select('id').single();

         if (alert) {
            await this.db.client.from('notifications').insert({
              user_id: competitor.products.user_id,
              alert_id: alert.id,
              title: 'Scraping Failed',
              content: `Failed to scrape ${competitor.competitor_url}: ${errorMessage}`,
              channel: 'IN_APP',
              status: 'PENDING'
            });
         }
      }

      if (monitorJobId) {
        await this.db.client.from('monitor_jobs').update({
          status: 'FAILED',
          finished_at: finishedTime.toISOString()
        }).eq('id', monitorJobId);
      }

      throw new Error(`Scraping failed: ${errorMessage}`);
    }
  }

  @OnWorkerEvent('completed')
  onCompleted(job: Job) {
    this.logger.debug(`Job ${job.id} has completed!`);
  }

  @OnWorkerEvent('failed')
  onFailed(job: Job, error: Error) {
    this.logger.error(`Job ${job.id} has failed after attempts: ${error.message}`);
  }
}
