import { Injectable, Logger } from '@nestjs/common';
import { Page } from 'playwright';
import { ISpiderAdapter, ExtractionResult } from './spider.adapter.interface';
import OpenAI from 'openai';

@Injectable()
export class AiGenericAdapter implements ISpiderAdapter {
  private readonly logger = new Logger(AiGenericAdapter.name);
  private readonly openai: OpenAI;

  constructor() {
    this.openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY || 'dummy_key',
    });
  }

  async extract(page: Page): Promise<ExtractionResult> {
    this.logger.log('Executing AI-Assisted Generic Extraction Fallback');
    
    try {
      const textContent = await page.evaluate(() => {
        document.querySelectorAll('script, style, svg, img, noscript').forEach(el => el.remove());
        return document.body.innerText.substring(0, 15000); 
      });

      const systemPrompt = `You are a universal eCommerce data extraction AI. 
      Analyze the raw text from an unknown eCommerce product page.
      Extract the product name, brand, current price, original price, discount, currency, stock status, seller, and availability.
      Respond strictly in JSON format: { "productName": "string", "brand": "string | null", "currentPrice": number, "originalPrice": "number | null", "discountPercentage": "number | null", "currency": "string", "stockStatus": "IN_STOCK" | "OUT_OF_STOCK" | "UNKNOWN", "isAvailable": boolean, "seller": "string | null" }`;

      const completion = await this.openai.chat.completions.create({
        model: 'gpt-4o-mini',
        temperature: 0.1,
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: `Page URL: ${page.url()}\n\nPage Text:\n${textContent}` },
        ],
      });

      const content = completion.choices[0].message.content;
      if (!content) throw new Error('AI returned empty response');
      const result = JSON.parse(content);
      
      return {
        ...result,
        productUrl: page.url(),
        timestamp: new Date(),
      } as ExtractionResult;

    } catch (error) {
      this.logger.error(`AI Extraction failed for ${page.url()}: ${error.message}`);
      return {
        productName: 'Extraction Failed',
        currentPrice: 0,
        currency: 'USD',
        stockStatus: 'UNKNOWN',
        isAvailable: false,
        productUrl: page.url(),
        timestamp: new Date(),
      };
    }
  }
}
