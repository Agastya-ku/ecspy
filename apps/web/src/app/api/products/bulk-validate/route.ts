import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { items } = await request.json(); // Array of { url, sku, productName, marketplace, notes }
    if (!Array.isArray(items)) {
      return NextResponse.json({ error: 'Invalid items array' }, { status: 400 });
    }

    // Fetch all product URLs for this user from DB to check duplicates
    const { data: existingProducts, error: dbError } = await supabase
      .from('products')
      .select('product_url')
      .eq('user_id', user.id);

    if (dbError) {
      throw new Error(dbError.message);
    }

    const existingUrlsSet = new Set(
      existingProducts?.map(p => (p.product_url || '').trim().toLowerCase()) || []
    );

    const validatedItems = items.map((item: any) => {
      const urlStr = (item.url || '').trim();
      
      if (!urlStr) {
        return {
          ...item,
          status: 'invalid',
          error: 'Missing URL',
          marketplace: 'Unknown'
        };
      }

      // Check URL validation
      try {
        const parsedUrl = new URL(urlStr);
        const host = parsedUrl.hostname.toLowerCase();
        
        let marketplace = '';
        if (host === 'amazon.in' || host.endsWith('.amazon.in')) {
          marketplace = 'Amazon';
        } else if (host === 'flipkart.com' || host.endsWith('.flipkart.com')) {
          marketplace = 'Flipkart';
        } else {
          return {
            ...item,
            status: 'invalid',
            error: 'Unsupported marketplace',
            marketplace: 'Unsupported'
          };
        }

        // Check duplicate
        if (existingUrlsSet.has(urlStr.toLowerCase())) {
          return {
            ...item,
            status: 'duplicate',
            error: 'Already exists',
            marketplace
          };
        }

        return {
          ...item,
          status: 'valid',
          marketplace
        };

      } catch (e) {
        return {
          ...item,
          status: 'invalid',
          error: 'Invalid URL',
          marketplace: 'Unknown'
        };
      }
    });

    return NextResponse.json({ success: true, items: validatedItems });
  } catch (error: any) {
    console.error("[API/products/bulk-validate]", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
