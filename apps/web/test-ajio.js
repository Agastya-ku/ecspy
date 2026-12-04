const fetch = require('node-fetch');

async function testAjio() {
  const url = 'https://www.ajio.com/english-navy-slim-fit-shirt-with-patch-pocket/p/461067108_blue';
  try {
    const res = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8,application/signed-exchange;v=b3;q=0.7',
        'Accept-Language': 'en-US,en;q=0.9',
      }
    });
    console.log(res.status);
    const text = await res.text();
    console.log("Title match:", text.match(/<title>(.*?)<\/title>/));
    
    // Ajio stores data in window.__PRELOADED_STATE__
    const jsonMatch = text.match(/window\.__PRELOADED_STATE__ = ({.*?});/);
    if (jsonMatch) {
      console.log("Found Preloaded State JSON!");
      const data = JSON.parse(jsonMatch[1]);
      // We can inspect the product details
      const productId = url.split('/p/')[1].split('?')[0];
      const product = data.product.productDetails;
      console.log("Product Name:", product.name);
      console.log("Product Price:", product.price.displayformattedValue);
    } else {
      console.log("No preloaded state found.");
    }
  } catch(e) {
    console.log("Error:", e);
  }
}

testAjio();
