import { ExtractorConfig, MarketplaceAdapter } from './marketplace.adapter';
import { Page } from 'playwright';

export class FlipkartAdapter extends MarketplaceAdapter {
  protected config: ExtractorConfig = {
    marketplace: 'Flipkart',
    selectors: {
      title: [], price: [], originalPrice: [], image: [], stock: [], brand: []
    }
  };

  async extract(page: Page, trackedVariant?: string | null): Promise<any> {
    try {
      this.resetState();
      this.logDiagnostic('--- FLIPKART PIPELINE REPLACEMENT ---');

      const fs = require('fs');
      await page.screenshot({
          path: "debug-flipkart.png",
          fullPage: true
      });
      
      const html = await page.content();
      fs.writeFileSync("debug-flipkart.html", html);
      

      // 1 & 2. Wait for h1 (Title) to be visible, ignoring network idle completely.
      const h1 = page.locator('h1').first();
      await h1.waitFor({ state: 'visible', timeout: 15000 });

      // Wait an additional 1.5 seconds here to guarantee the DOM has completely settled and rerendered.
      // We strictly do NOT reuse any locators from before this wait.
      await page.waitForTimeout(1500);

      // 3. Variant Detection for Flipkart
      let flipkartVariantStatus = { found: false, enabled: false };
      
      if (trackedVariant) {
        flipkartVariantStatus = await page.evaluate((variant) => {
          let found = false;
          let enabled = false;
          
          const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null);
          let node;
          let targetNode = null;
          
          while ((node = walker.nextNode())) {
            // Case insensitive exact match
            if (node.nodeValue?.trim().toLowerCase() === variant.trim().toLowerCase()) {
              const parent = node.parentElement;
              if (parent && (parent.tagName === 'A' || parent.tagName === 'LI' || parent.tagName === 'DIV' || parent.tagName === 'SPAN')) {
                // Ensure the parent element ONLY contains the variant text
                if (parent.textContent?.trim().length === variant.trim().length) {
                   const style = window.getComputedStyle(parent);
                   // Ensure it's visible
                   if (style.display !== 'none' && style.visibility !== 'hidden') {
                      targetNode = parent;
                      break;
                   }
                }
              }
            }
          }
          
          if (targetNode) {
            found = true;
            // Mark it so Playwright can securely click it
            targetNode.id = 'ecspy-target-variant';
            
            const style = window.getComputedStyle(targetNode);
            const pStyle = window.getComputedStyle(targetNode.parentElement!);
            
            const hasDashed = style.borderStyle.includes('dashed') || pStyle.borderStyle.includes('dashed');
            const isDimmed = parseFloat(style.opacity) < 0.8 || parseFloat(pStyle.opacity) < 0.8;
            const isUnclickable = style.pointerEvents === 'none' || pStyle.pointerEvents === 'none' || style.cursor === 'not-allowed';
            const classDisabled = targetNode.className.includes('disabled') || targetNode.parentElement!.className.includes('disabled');
               
            if (!hasDashed && !isDimmed && !isUnclickable && !classDisabled) {
               enabled = true;
            }
          }
          
          return { found, enabled };
        }, trackedVariant);

        this.logDiagnostic(`[FLIPKART DEBUG] Product: (Unknown yet, fetching title soon)`);
        this.logDiagnostic(`[FLIPKART DEBUG] Tracked Variant: ${trackedVariant}`);
        this.logDiagnostic(`[FLIPKART DEBUG] Variant Found: ${flipkartVariantStatus.found ? 'Yes' : 'No'}`);
        this.logDiagnostic(`[FLIPKART DEBUG] Variant Enabled: ${flipkartVariantStatus.enabled ? 'Yes' : 'No'}`);

        if (flipkartVariantStatus.enabled) {
          try {
            // Use Playwright to securely click the marked element
            const loc = page.locator('#ecspy-target-variant');
            if (await loc.count() > 0) {
              await loc.click({ force: true, timeout: 3000 });
              await page.waitForTimeout(1500); // Wait for the UI/price to update
            }
          } catch (e) {
            this.logDiagnostic(`[FLIPKART DEBUG] Failed to click variant: ${e}`);
          }
        }
      }

      // 7. Find the purchase container again. We do this inside a single synchronous browser context to completely eliminate stale nodes.
      const extraction = await page.evaluate(() => {
        const h1Node = document.querySelector('h1');
        if (!h1Node) return { error: 'TITLE_NOT_FOUND' };
        const title = h1Node.textContent?.trim() || '';

        // Walk up to find the Buy Box dynamically.
        // Flipkart's React DOM is deeply nested. We walk up until the container 
        // includes a price symbol AND some stock-related text.
        let panel: HTMLElement | null = h1Node;
        let levels = 0;
        while (panel && panel.tagName !== 'BODY') {
          const t = (panel.textContent || '').toLowerCase();
          if (t.includes('₹') && (
            t.includes('add to cart') || t.includes('buy now') || 
            t.includes('sold out') || t.includes('notify me') || t.includes('out of stock') ||
            t.includes('buy at') || t.includes('buy with emi')
          )) {
            break;
          }
          panel = panel.parentElement;
          levels++;
        }
        
        // Fallback if we somehow hit BODY
        if (!panel || panel.tagName === 'BODY') {
           panel = h1Node;
           for(let i=0; i<12 && panel; i++) panel = panel.parentElement;
        }

        if (!panel) return { error: 'PURCHASE_CONTAINER_NOT_FOUND' };

        // 8. Extract ONLY the selling price.
        // We collect all valid prices and pick the one with the largest font size.
        // The main product selling price is always visually prominent.
        let currentPrice = 0;
        let maxFontSize = 0;
        let originalPrice = 0;

        const xpathResult = document.evaluate('.//text()[contains(., "₹")]', panel, null, XPathResult.ORDERED_NODE_SNAPSHOT_TYPE, null);
        for (let i = 0; i < xpathResult.snapshotLength; i++) {
          const node = xpathResult.snapshotItem(i);
          const parent = node?.parentElement;
          if (!parent) continue;

          const style = window.getComputedStyle(parent);
          const text = (parent.textContent || '').toLowerCase();
          const fontSize = parseFloat(style.fontSize) || 0;
          
          // Identify Original Price (MRP)
          if (
            style.textDecoration.includes('line-through') || 
            parent.closest('del, s, strike') || 
            text.includes('mrp')
          ) {
            const match = (node.textContent || '').match(/₹\s*([0-9,]+(\.[0-9]+)?)/);
            if (match && match[1] && originalPrice === 0) {
               originalPrice = parseFloat(match[1].replace(/,/g, ''));
            }
            continue;
          }

          // Ignore noise explicitly
          if (
            text.includes('emi') || 
            text.includes('bank offer') || 
            text.includes('sponsored') ||
            text.includes('ends in') || 
            text.includes(' ad') || text.includes('ad ') || text === 'ad'
          ) {
            continue;
          }

          // Valid selling price candidate
          const match = (node.textContent || '').match(/₹\s*([0-9,]+(\.[0-9]+)?)/);
          if (match && match[1]) {
            const val = parseFloat(match[1].replace(/,/g, ''));
            if (val > 0) {
              // If this is a "Buy at ₹" button, we explicitly allow it but only if it's the largest/only option.
              // By picking the largest font size, we naturally skip tiny AD widgets and sidebars.
              if (fontSize > maxFontSize || currentPrice === 0) {
                currentPrice = val;
                maxFontSize = fontSize;
              }
            }
          }
        }

        // 9. Stock detection
        let stockStatus = 'UNKNOWN';
        const panelText = (panel.textContent || '').toLowerCase().replace(/\s+/g, ' ');

        if (panelText.includes('add to cart') || panelText.includes('buy now') || panelText.includes('buy at ') || panelText.includes('buy with emi')) {
          stockStatus = 'IN_STOCK';
        } else if (panelText.includes('notify me') || panelText.includes('out of stock') || panelText.includes('sold out')) {
          stockStatus = 'OUT_OF_STOCK';
        }

        return { title, currentPrice, originalPrice, stockStatus };
      });

      if (extraction.error) {
        throw new Error(extraction.error);
      }

      if (!extraction.currentPrice || extraction.currentPrice <= 0) {
        throw new Error('PRICE_NOT_FOUND: No valid non-MRP price found in the extracted strings.');
      }

      this.logDiagnostic(`Extracted Title: ${extraction.title}`);
      this.logDiagnostic(`Extracted Price: ${extraction.currentPrice}`);
      this.logDiagnostic(`Extracted Stock: ${extraction.stockStatus}`);

      // Apply Flipkart variant logic override
      if (trackedVariant) {
         if (!flipkartVariantStatus.found || !flipkartVariantStatus.enabled) {
            extraction.stockStatus = 'VARIANT_UNAVAILABLE';
         }
         
         this.logDiagnostic(`[FLIPKART DEBUG] Product Name: ${extraction.title}`);
         this.logDiagnostic(`[FLIPKART DEBUG] Price Detected: ${extraction.currentPrice}`);
         this.logDiagnostic(`[FLIPKART DEBUG] Buy Button Found: ${extraction.stockStatus === 'IN_STOCK' ? 'Yes' : 'No'}`);
         this.logDiagnostic(`[FLIPKART DEBUG] Final Status Returned: ${extraction.stockStatus}`);
      }

      // Images are usually outside the immediate purchase panel, so we use a fresh locator
      let imageUrl: string | null = null;
      const imgLoc = page.locator('img.v2bfnh, img[src*="rukminim2.flixcart.com/image/"]').first();
      if (await imgLoc.count() > 0) {
        imageUrl = await imgLoc.getAttribute('src');
      }

      let discountPercentage = 0;
      if (extraction.originalPrice > extraction.currentPrice) {
        discountPercentage = Math.round(((extraction.originalPrice - extraction.currentPrice) / extraction.originalPrice) * 100);
      }

      return {
        productName: extraction.title,
        currentPrice: extraction.currentPrice,
        originalPrice: extraction.originalPrice > 0 ? extraction.originalPrice : extraction.currentPrice,
        currency: 'INR',
        stockStatus: extraction.stockStatus,
        isAvailable: extraction.stockStatus === 'IN_STOCK',
        discountPercentage,
        productUrl: page.url(),
        imageUrl,
        brand: 'Flipkart',
        seller: 'Flipkart',
        sku: null,
        rating: null,
        reviewCount: null,
        description: null,
        timestamp: new Date()
      };
    } catch (err: any) {
      console.error("[FlipkartAdapter] Extraction Exception:", err);
      return {
        success: false,
        error: err.stack || err.message || String(err)
      };
    }
  }
}
