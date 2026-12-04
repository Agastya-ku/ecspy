import { ProxyManager } from './src/core/proxy.manager';
import { BrowserManager } from './src/core/browser.manager';
import { FlipkartAdapter } from './src/spiders/adapters/flipkart.adapter';

async function test() {
  const proxyManager = new ProxyManager();
  const browserManager = new BrowserManager(proxyManager);
  await browserManager.onModuleInit();

  try {
    const urls = [
      'https://www.flipkart.com/apple-iphone-15-black-128-gb/p/itm6ac6485515ae4',
      'https://www.flipkart.com/motorola-g34-5g-ocean-green-128-gb/p/itm6b1a33b9d9191',
      'https://www.flipkart.com/apple-iphone-14-blue-128-gb/p/itmdb77f40da6b6d',
      'https://www.flipkart.com/motorola-edge-50-pro-5g-luxe-lilac-256-gb/p/itme3bf5e47fdbd9',
      'https://www.flipkart.com/apple-iphone-13-starlight-128-gb/p/itmc9604f122ae7f'
    ];

    for (const url of urls) {
      console.log(`\nTesting: ${url}`);
      let contextData;
      try {
        contextData = await browserManager.createOptimizedContext();
        await contextData.page.goto(url, { waitUntil: 'domcontentloaded' });
        
        const adapter = new FlipkartAdapter();
        const result = await adapter.extract(contextData.page);
        console.log(result);
      } finally {
        if (contextData) await contextData.context.close();
      }
    }
  } catch (e: any) {
    console.error('Extraction Error:', e.message);
  } finally {
    await browserManager.onModuleDestroy();
  }
}

test();
