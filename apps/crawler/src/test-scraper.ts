import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { BrowserManager } from './core/browser.manager';
import { AdapterRegistry } from './spiders/adapters/adapter.registry';

async function bootstrap() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const browserManager = app.get(BrowserManager);
  const adapterRegistry = app.get(AdapterRegistry);

  const testUrls = [
    'https://www.flipkart.com/apple-iphone-15-black-128-gb/p/itm6ac6485515ae4',
    'https://www.amazon.in/Apple-iPhone-15-128-GB/dp/B0CHX1W1XY',
    'https://www.myntra.com/shirts/roadster/roadster-men-black-cotton-casual-shirt/1376577/buy'
  ];

  for (const url of testUrls) {
    let contextData;
    try {
      contextData = await browserManager.createOptimizedContext();
      await contextData.page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 });
      const data = await adapterRegistry.extractWithFallback(contextData.page, url);
      console.log(`\n========================================`);
      console.log(`✅ EXTRACTION SUCCESS FOR: ${url}`);
      console.log(JSON.stringify(data, null, 2));
      console.log(`========================================\n`);
    } catch (e: any) {
      console.error('❌ EXTRACTION FAILED:', e.message);
    } finally {
      if (contextData?.context) {
        await contextData.context.close();
      }
    }
  }

  await app.close();
  process.exit(0);
}

bootstrap();
