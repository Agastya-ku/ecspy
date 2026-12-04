import fetch from 'node-fetch';

const testUrls = {
  '9. Amazon adapter': 'https://www.amazon.in/s?k=test',
  '10. Flipkart adapter': 'https://www.flipkart.com/search?q=test',
  '11. Ajio adapter': 'https://www.ajio.com/s/test',
  '12. Myntra adapter': 'https://www.myntra.com/test',
  '13. Nykaa adapter': 'https://www.nykaa.com/test',
  '14. Generic adapter': 'https://example.com'
};

async function testAdapters() {
  for (const [name, url] of Object.entries(testUrls)) {
    try {
      const res = await fetch('http://localhost:3000/api/scraper-test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        console.log(`${name}: PASS`);
      } else {
        console.log(`${name}: FAIL (${data.error || JSON.stringify(data)})`);
      }
    } catch (e) {
      console.log(`${name}: FAIL (${e.message})`);
    }
  }
}

testAdapters();
