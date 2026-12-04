import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { items } = await request.json(); // Array of { baseProductUrl, competitorUrl, trackedVariant, notes, marketplace }
    if (!Array.isArray(items)) {
      return NextResponse.json({ error: 'Invalid items array' }, { status: 400 });
    }

    // 1. Fetch all user's products to map baseProductUrl -> productId
    const { data: products, error: prodError } = await supabase
      .from('products')
      .select('id, name, product_url')
      .eq('user_id', user.id);

    if (prodError) {
      throw new Error(prodError.message);
    }

    // Create a map of product_url (normalized) -> product details
    const productUrlMap = new Map<string, { id: string; name: string }>();
    products?.forEach(p => {
      if (p.product_url) {
        productUrlMap.set(p.product_url.trim().toLowerCase(), { id: p.id, name: p.name });
      }
    });

    // 2. Fetch all existing competitors to check duplicates
    const productIds = products?.map(p => p.id) || [];
    const existingCompetitorsSet = new Set<string>(); // composite key: "product_id|competitor_url"
    
    if (productIds.length > 0) {
      const { data: existingComps, error: compError } = await supabase
        .from('competitors')
        .select('product_id, competitor_url')
        .in('product_id', productIds);
        
      if (compError) {
        throw new Error(compError.message);
      }
      
      existingComps?.forEach(c => {
        existingCompetitorsSet.add(`${c.product_id}|${c.competitor_url.trim().toLowerCase()}`);
      });
    }

    // 3. Validate each item
    const validatedItems = items.map((item: any) => {
      const baseProductUrl = (item.baseProductUrl || '').trim();
      const competitorUrl = (item.competitorUrl || '').trim();

      if (!baseProductUrl) {
        return {
          ...item,
          status: 'invalid',
          error: 'Missing Base Product URL',
          baseProductName: 'Missing Base URL'
        };
      }

      if (!competitorUrl) {
        return {
          ...item,
          status: 'invalid',
          error: 'Missing Competitor URL',
          baseProductName: 'Missing Competitor URL'
        };
      }

      // Check base product exists
      const baseProd = productUrlMap.get(baseProductUrl.toLowerCase());
      if (!baseProd) {
        return {
          ...item,
          status: 'invalid',
          error: 'Missing Base Product (Not tracked in ECSpy)',
          baseProductName: 'Product Not Found'
        };
      }

      const productId = baseProd.id;
      const baseProductName = baseProd.name;

      // Validate competitor URL
      try {
        const parsedUrl = new URL(competitorUrl);
        const host = parsedUrl.hostname.toLowerCase();
        
        let marketplace = '';
        if (host === 'amazon.in' || host.endsWith('.amazon.in')) {
          marketplace = 'Amazon';
        } else if (host === 'flipkart.com' || host.endsWith('.flipkart.com')) {
          marketplace = 'Flipkart';
        } else {
          return {
            ...item,
            productId,
            baseProductName,
            status: 'invalid',
            error: 'Unsupported marketplace. Only Amazon India and Flipkart are supported.'
          };
        }

        // Check duplicate competitor links
        const compositeKey = `${productId}|${competitorUrl.toLowerCase()}`;
        if (existingCompetitorsSet.has(compositeKey)) {
          return {
            ...item,
            productId,
            baseProductName,
            marketplace,
            status: 'duplicate',
            error: 'Already exists'
          };
        }

        return {
          ...item,
          productId,
          baseProductName,
          marketplace,
          status: 'valid'
        };

      } catch (e) {
        return {
          ...item,
          productId,
          baseProductName,
          status: 'invalid',
          error: 'Invalid Competitor URL format'
        };
      }
    });

    return NextResponse.json({ success: true, items: validatedItems });
  } catch (error: any) {
    console.error("[API/competitors/bulk-validate]", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
