import OpenAI from 'openai';

let openai: OpenAI | null = null;
try {
  if (process.env.OPENAI_API_KEY) {
    openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });
  }
} catch (e) {
  console.warn('[AIService] OpenAI initialization failed.');
}

export class AIService {
  /**
   * Parses raw scraped HTML text into structured product data.
   */
  static async extractProductData(scrapedData: any) {
    
    if (!openai) {
      console.warn('[AIService] No OPENAI_API_KEY found. Returning mock data for testing.');
      return {
        name: scrapedData.title || 'Mock English Navy Shirt',
        brand: 'English Navy',
        category: 'Apparel',
        sku: 'EN-1234',
        current_price: 599,
        currency: 'INR',
        availability: 'In Stock',
        description: 'A mock shirt description extracted without OpenAI.',
        store_name: 'Amazon'
      };
    }

    const prompt = `
      Analyze the following scraped e-commerce page data and extract the product details.
      Respond ONLY with a valid JSON object matching this structure:
      {
        "name": "Product Name",
        "brand": "Brand Name (if found)",
        "category": "Product Category",
        "sku": "SKU or ID (if found)",
        "current_price": 199.99,
        "currency": "INR",
        "availability": "In Stock | Out of Stock",
        "description": "Short description",
        "store_name": "Name of the website/store"
      }

      Scraped Data:
      Title: ${scrapedData.title}
      URL: ${scrapedData.url}
      Text: ${scrapedData.bodyText?.substring(0, 3000) || ''}
    `;

    try {
      const response = await openai.chat.completions.create({
        model: 'gpt-4o-mini',
        messages: [{ role: 'user', content: prompt }],
        response_format: { type: 'json_object' },
      });

      const result = JSON.parse(response.choices[0].message.content || '{}');
      return result;
    } catch (error) {
      console.error('[AIService] Extraction error:', error);
      return null;
    }
  }

  private static cosineSimilarity(vecA: number[], vecB: number[]): number {
    let dotProduct = 0.0;
    let normA = 0.0;
    let normB = 0.0;
    for (let i = 0; i < vecA.length; i++) {
      dotProduct += vecA[i] * vecB[i];
      normA += vecA[i] * vecA[i];
      normB += vecB[i] * vecB[i];
    }
    if (normA === 0 || normB === 0) return 0;
    return (dotProduct / (Math.sqrt(normA) * Math.sqrt(normB))) * 100;
  }

  /**
   * Generates an AI Match Score (0-100) using text-embedding-3-small cosine similarity.
   */
  static async calculateMatchScore(baseProduct: any, competitorScrapedData: any): Promise<number> {
    
    if (!openai) {
      console.warn('[AIService] No OPENAI_API_KEY found. Returning mock match score 95.');
      return 95;
    }

    const baseText = `${baseProduct.brand || ''} ${baseProduct.name} ${baseProduct.sku || ''}`.trim().toLowerCase();
    const compText = `${competitorScrapedData.brand || ''} ${competitorScrapedData.productName}`.trim().toLowerCase();

    try {
      const response = await openai.embeddings.create({
        model: 'text-embedding-3-small',
        input: [baseText, compText],
      });

      const embedding1 = response.data[0].embedding;
      const embedding2 = response.data[1].embedding;

      const score = this.cosineSimilarity(embedding1, embedding2);
      return score;
    } catch (error) {
      console.error('[AIService] Match Score error:', error);
      return 0;
    }
  }

  /**
   * Discovers potential competitors by generating search URLs or simulated search endpoints.
   * (In a real system, this would trigger SERP API or Google Custom Search).
   */
  static async discoverCompetitorUrls(productName: string, brand: string): Promise<string[]> {
    // In this MVP, we will simulate the AI returning a list of URLs that we would normally get from Google SERP API.
    return [
      `https://amazon.in/s?k=${encodeURIComponent(productName)}`,
      `https://flipkart.com/search?q=${encodeURIComponent(productName)}`,
      `https://myntra.com/${encodeURIComponent(brand)}`
    ];
  }

  /**
   * Generates a high-level market summary for the dashboard. (Phase 9A & 9B)
   */
  static async generateMarketSummary(stats: any) {
    if (!openai) {
      return {
        summaryText: "Your pricing is slightly above market. Monitor your top competitors.",
        recommendations: ["Reduce prices on 5 products", "Increase prices on 2 products"],
        estimatedRevenueOpportunity: 18500,
        marketHealthScore: 84,
        marketHealthLabel: "Stable",
        trendDetection: "Aggressive pricing from Amazon. Market is overall stable.",
        marketForecast: "Prices are expected to decrease during the next 5 days."
      };
    }

    const prompt = `
      You are an expert Retail Intelligence AI. 
      Based on the following daily market stats, generate a concise summary and recommendations.
      Respond ONLY with a valid JSON object matching this structure:
      {
        "summaryText": "2-3 sentences explaining the overall market movement.",
        "recommendations": ["Actionable advice 1", "Actionable advice 2"],
        "estimatedRevenueOpportunity": numeric value (e.g., 18500),
        "marketHealthScore": numeric value 0-100,
        "marketHealthLabel": "Stable | Highly Competitive | Volatile",
        "trendDetection": "Short sentence detecting aggressive pricing, price wars, frequent discounts, etc.",
        "marketForecast": "Short sentence forecasting average market price or stock shortages."
      }

      Daily Market Stats:
      Products Cheaper: ${stats.productsCheaper}
      Products More Expensive: ${stats.productsExpensive}
      Out of Stock Products: ${stats.outOfStock}
      Average Market Price: ${stats.avgMarketPrice}
      Our Average Price: ${stats.ourAvgPrice}
      Price Difference %: ${stats.priceDiffPercent}
    `;

    try {
      const response = await openai.chat.completions.create({
        model: 'gpt-4o-mini',
        messages: [{ role: 'user', content: prompt }],
        response_format: { type: 'json_object' },
      });
      return JSON.parse(response.choices[0].message.content || '{}');
    } catch (error) {
      console.error('[AIService] generateMarketSummary error:', error);
      return null;
    }
  }

  /**
   * Generates product-level insights and dynamic pricing recommendations. (Phase 9A & 9B)
   */
  static async generateProductInsights(product: any, competitors: any[], history: any[]) {
    if (!openai) {
      return {
        insight: "Competitors changed pricing recently.",
        recommendation: "Consider matching market average.",
        recommendedPrice: product.base_price,
        confidence: 85,
        reason: "Market trend is shifting.",
        expectedDiscount: "5-10%",
        bestTimeToBuy: "During upcoming weekend",
        urgency: "Medium",
        action: "KEEP",
        predictedPrice: product.base_price - 10,
        predictionDate: "5 Days",
        productRiskScore: 45,
        productRiskLabel: "Medium",
        expectedRevenueChange: "+₹5,000",
        estimatedMarginChange: "0%",
        priority: "Medium"
      };
    }

    const compData = competitors.map(c => ({
      seller: c.seller,
      currentPrice: c.current_price,
      stock: c.stock_status,
      diff: product.base_price - c.current_price
    }));

    const prompt = `
      You are an expert AI Pricing Analyst. Analyze the following product and its competitors to provide actionable retail intelligence.
      Respond ONLY with a valid JSON object matching this structure:
      {
        "insight": "Short explanation of market situation.",
        "recommendation": "Short recommended action.",
        "recommendedPrice": numeric value,
        "confidence": numeric value 0-100,
        "reason": "Detailed reason.",
        "expectedDiscount": "String like '8-12%'",
        "bestTimeToBuy": "String like 'Weekend sale'",
        "urgency": "High | Medium | Low",
        "action": "INCREASE | DECREASE | KEEP | WAIT | MONITOR",
        "predictedPrice": numeric value expected in near future,
        "predictionDate": "String like '5 Days'",
        "productRiskScore": numeric value 0-100,
        "productRiskLabel": "Low | Medium | High | Critical",
        "expectedRevenueChange": "String like '+₹10,000' or '-₹5,000'",
        "estimatedMarginChange": "String like '+2%' or '-1%'",
        "priority": "Urgent | High | Medium | Low"
      }

      Product Name: ${product.name}
      Our Base Price: ${product.base_price}
      Competitors: ${JSON.stringify(compData)}
      Recent Price History: ${JSON.stringify(history.slice(0, 5))}
    `;

    try {
      const response = await openai.chat.completions.create({
        model: 'gpt-4o-mini',
        messages: [{ role: 'user', content: prompt }],
        response_format: { type: 'json_object' },
      });
      return JSON.parse(response.choices[0].message.content || '{}');
    } catch (error) {
      console.error('[AIService] generateProductInsights error:', error);
      return null;
    }
  }

  /**
   * Generates AI competitor score (Phase 9B)
   */
  static async generateCompetitorScore(competitorName: string, stats: any) {
    if (!openai) {
      return {
        score: 85,
        trend: "Stable",
        badge: "Competitive"
      };
    }

    const prompt = `
      You are an expert Retail Intelligence AI. 
      Score this competitor based on their pricing behavior.
      Respond ONLY with a valid JSON object matching this structure:
      {
        "score": numeric value 0-100,
        "trend": "Stable | Increasing | Decreasing",
        "badge": "Aggressive | Competitive | Stable | Passive"
      }

      Competitor: ${competitorName}
      Stats: ${JSON.stringify(stats)}
    `;

    try {
      const response = await openai.chat.completions.create({
        model: 'gpt-4o-mini',
        messages: [{ role: 'user', content: prompt }],
        response_format: { type: 'json_object' },
      });
      return JSON.parse(response.choices[0].message.content || '{}');
    } catch (error) {
      return { score: 50, trend: 'Stable', badge: 'Unknown' };
    }
  }

  /**
   * Explains timeline events (Phase 9B)
   */
  static async explainTimelineEvent(eventData: any) {
    if (!openai) {
      return "Competitor changed their pricing strategy.";
    }

    const prompt = `
      You are an expert Retail Intelligence AI. 
      Explain this market event in a short, punchy sentence.
      Event Data: ${JSON.stringify(eventData)}
      Explanation:
    `;

    try {
      const response = await openai.chat.completions.create({
        model: 'gpt-4o-mini',
        messages: [{ role: 'user', content: prompt }],
      });
      return response.choices[0].message.content?.trim() || "Market event occurred.";
    } catch (error) {
      return "Market event occurred.";
    }
  }

  /**
   * Generates a comprehensive executive report (Phase 10C)
   */
  static async generateExecutiveReport(type: 'DAILY' | 'WEEKLY' | 'MONTHLY', stats: any) {
    if (!openai) {
      return {
        executiveSummary: {
          whatHappened: `In the last period, we tracked ${stats.totalProducts || 0} products across ${stats.totalCompetitors || 0} competitors. ${stats.priceDrops || 0} prices dropped and ${stats.priceIncreases || 0} prices increased.`,
          why: "Competitors are optimizing pricing for seasonal demand and stock availability.",
          businessImpact: `There is an estimated revenue opportunity of ₹${stats.revenueOpportunity || 15000} by adjusting pricing strategies.`,
          recommendedActions: ["Match Amazon's recent price drops", "Increase price on out-of-stock competitor items"],
          confidence: 88
        },
        riskAnalysis: "Medium risk of losing buy-box on top 3 products. Action required.",
        opportunityScore: 76,
        recommendations: [
          {
            action: "Reduce prices on 4 high-velocity items",
            reason: "Competitors dropped prices by an average of 5%",
            confidence: 90,
            expectedImpact: "+₹5,000 Revenue"
          },
          {
            action: "Increase prices on 2 low-stock competitor items",
            reason: "Competitors are out of stock, allowing premium pricing",
            confidence: 85,
            expectedImpact: "+₹12,000 Margin"
          }
        ]
      };
    }

    const prompt = `
      You are a Senior Retail Intelligence Analyst. 
      Generate an executive-level business report based on the following raw tracking data for a ${type} period.
      Respond ONLY with a valid JSON object matching this structure:
      {
        "executiveSummary": {
          "whatHappened": "Paragraph summarizing key changes",
          "why": "Paragraph explaining why it likely happened based on the data",
          "businessImpact": "Paragraph explaining the financial/market impact",
          "recommendedActions": ["High-level action 1", "High-level action 2"],
          "confidence": numeric (0-100)
        },
        "riskAnalysis": "Short paragraph analyzing potential market risks",
        "opportunityScore": numeric (0-100),
        "recommendations": [
          {
            "action": "Specific suggested action",
            "reason": "Why you suggest this",
            "confidence": numeric (0-100),
            "expectedImpact": "String describing expected business impact (e.g. +₹10,000 Revenue)"
          }
        ]
      }

      Raw Tracking Data:
      ${JSON.stringify(stats, null, 2)}
    `;

    try {
      const response = await openai.chat.completions.create({
        model: 'gpt-4o', // Use full 4o for complex reporting
        messages: [{ role: 'user', content: prompt }],
        response_format: { type: 'json_object' },
      });
      return JSON.parse(response.choices[0].message.content || '{}');
    } catch (error) {
      console.error('[AIService] generateExecutiveReport error:', error);
      return null;
    }
  }
}
