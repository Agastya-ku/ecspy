import { ProxyManager } from './src/core/proxy.manager';
import { BrowserManager } from './src/core/browser.manager';
import { AmazonAdapter } from './src/spiders/adapters/amazon.adapter';

async function test() {
  const proxyManager = new ProxyManager();
  const browserManager = new BrowserManager(proxyManager);
  await browserManager.onModuleInit();

  try {
    const urls = [
      'https://www.amazon.in/Apple-iPhone-15-128-GB/dp/B0CHX1W1XY',
      'https://www.amazon.in/Samsung-Galaxy-Smartphone-Titanium-Storage/dp/B0CQYLGCJD',
      'https://www.amazon.in/Sony-PlayStation%C2%AE5-Console-slim/dp/B0D5NXYVNT',
      'https://www.amazon.in/OnePlus-Nord-Lite-128GB-Storage/dp/B0BY8JZ22K',
      'https://www.amazon.in/Apple-MacBook-Chip-13-inch-256GB/dp/B08N5W4NNB'
    ];

    for (const url of urls) {
      console.log(`\nTesting: ${url}`);
      let contextData;
      try {
        contextData = await browserManager.createOptimizedContext();
        await contextData.page.goto(url, { waitUntil: 'domcontentloaded' });
        
        const adapter = new AmazonAdapter();
        const result = await adapter.extract(contextData.page);
        console.log(result);
      } catch (e: any) {
         console.error('Extraction Error:', e.message);
         if (e.details) {
           console.error('Diagnostics:', e.details.diagnostics);
         }
      } finally {
        if (contextData) await contextData.context.close();
      }
    }
  } finally {
    await browserManager.onModuleDestroy();
  }
}

test();
