import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { chromium, Browser, BrowserContext, Page } from 'playwright';
import { ProxyManager } from './proxy.manager';

@Injectable()
export class BrowserManager implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(BrowserManager.name);
  private browser: Browser | null = null;

  constructor(private readonly proxyManager: ProxyManager) {}

  async onModuleInit() {
    this.logger.log('Launching Playwright Chromium browser instance...');
    this.browser = await chromium.launch({
      headless: true,
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-accelerated-2d-canvas',
        '--disable-gpu',
      ],
    });
  }

  async onModuleDestroy() {
    if (this.browser) {
      await this.browser.close();
      this.logger.log('Playwright browser instance closed.');
    }
  }

  async createOptimizedContext(): Promise<{ context: BrowserContext; page: Page }> {
    if (!this.browser) {
      throw new Error('Browser not initialized.');
    }

    const proxy = this.proxyManager.getNextProxy();
    
    const context = await this.browser.newContext({
      proxy,
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      viewport: { width: 1280, height: 720 },
    });

    const page = await context.newPage();

    // Route interception to block heavy, unneeded resources for performance
    await page.route('**/*', (route) => {
      const requestType = route.request().resourceType();
      if (['image', 'stylesheet', 'font', 'media'].includes(requestType)) {
        return route.abort();
      }
      return route.continue();
    });

    return { context, page };
  }
}
