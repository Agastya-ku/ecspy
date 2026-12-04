// Define global types to avoid TypeScript compilation errors
declare global {
  var __mockProducts: any[] | undefined;
  var __mockCompetitors: any[] | undefined;
  var __mockNotifications: any[] | undefined;
  var __mockPriceHistory: any[] | undefined;
  var __mockScanLogs: any[] | undefined;
  var __mockMonitorJobs: any[] | undefined;
  var __mockPriceRecommendations: any[] | undefined;
  var __mockPriceChangeLogs: any[] | undefined;
}

// Initialize global mock state if not already set (retains state across Next.js reloads and bundles)
if (!global.__mockProducts) {
  global.__mockProducts = [
    { 
      id: '1', 
      name: 'Peter England Shirt', 
      sku: 'PE-SHIRT-01', 
      current_price: 1299, 
      currency: 'INR', 
      user_id: 'mock-user-id',
      created_at: new Date().toISOString()
    },
    { 
      id: '2', 
      name: 'Nike Running Shoes', 
      sku: 'NK-RUN-23', 
      current_price: 3499, 
      currency: 'INR', 
      user_id: 'mock-user-id',
      created_at: new Date().toISOString()
    },
    { 
      id: '3', 
      name: 'boAt Airdopes 141', 
      sku: 'BOAT-141', 
      current_price: 999, 
      currency: 'INR', 
      user_id: 'mock-user-id',
      created_at: new Date().toISOString()
    }
  ];
}

if (!global.__mockCompetitors) {
  global.__mockCompetitors = [
    { id: 'c1', product_id: '1', store_name: 'Flipkart', competitor_url: 'https://www.flipkart.com', title: 'Peter England Shirt on Flipkart', current_price: 1350, stock_status: 'IN_STOCK', last_checked: new Date().toISOString(), user_id: 'mock-user-id' },
    { id: 'c2', product_id: '1', store_name: 'Myntra', competitor_url: 'https://www.myntra.com', title: 'Peter England Shirt on Myntra', current_price: 1250, stock_status: 'IN_STOCK', last_checked: new Date().toISOString(), user_id: 'mock-user-id' },
    { id: 'c3', product_id: '2', store_name: 'Amazon', competitor_url: 'https://www.amazon.in', title: 'Nike Running Shoes on Amazon', current_price: 3800, stock_status: 'IN_STOCK', last_checked: new Date().toISOString(), user_id: 'mock-user-id' }
  ];
}

if (!global.__mockPriceHistory) {
  global.__mockPriceHistory = [
    { competitor_id: 'c1', price: 1350, stock_status: 'IN_STOCK', checked_at: new Date().toISOString(), seller: 'Flipkart' },
    { competitor_id: 'c2', price: 1250, stock_status: 'IN_STOCK', checked_at: new Date().toISOString(), seller: 'Myntra' },
    { competitor_id: 'c3', price: 3800, stock_status: 'IN_STOCK', checked_at: new Date().toISOString(), seller: 'Amazon' }
  ];
}

if (!global.__mockNotifications) {
  global.__mockNotifications = [
    { id: 'n1', title: 'Price drop alert', message: 'Peter England Shirt has dropped in price to ₹1299!', is_read: false, created_at: new Date().toISOString() },
    { id: 'n2', title: 'Competitor alert', message: 'A competitor increased Nike Running Shoes price to ₹3800', is_read: false, created_at: new Date().toISOString() }
  ];
}

if (!global.__mockScanLogs) {
  global.__mockScanLogs = [
    { id: 'sl1', competitor_id: 'c1', status: 'success', started_at: new Date().toISOString(), duration: 2450 },
    { id: 'sl2', competitor_id: 'c2', status: 'success', started_at: new Date().toISOString(), duration: 1890 },
    { id: 'sl3', competitor_id: 'c3', status: 'success', started_at: new Date().toISOString(), duration: 3120 }
  ];
}

if (!global.__mockMonitorJobs) {
  global.__mockMonitorJobs = [
    { id: 'mj1', product_id: '1', status: 'PENDING', created_at: new Date().toISOString() },
    { id: 'mj2', product_id: '2', status: 'RUNNING', created_at: new Date().toISOString() },
    { id: 'mj3', product_id: '3', status: 'FAILED', created_at: new Date().toISOString() }
  ];
}

if (!global.__mockPriceRecommendations) {
  global.__mockPriceRecommendations = [];
}

if (!global.__mockPriceChangeLogs) {
  global.__mockPriceChangeLogs = [];
}

// Custom fetch to mock Supabase calls when the hosted database is unreachable (NXDOMAIN)
export const customFetch = async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
  const url = typeof input === 'string' ? input : (input as any).url || input.toString() || '';
  const method = init?.method?.toUpperCase() || 'GET';

  if (url.includes('.supabase.co')) {
    console.log(`Mock DB: Intercepted ${method} request to URL:`, url);

    // 1. Authentication Endpoints
    if (url.includes('/auth/v1/')) {
      if (url.includes('/user')) {
        return new Response(JSON.stringify({
          id: "mock-user-id",
          email: "user@example.com",
          user_metadata: {
            full_name: "Mock User",
            avatar_url: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=100&q=80"
          },
          role: "authenticated",
          aud: "authenticated",
          created_at: new Date().toISOString()
        }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' }
        });
      }

      if (url.includes('/authorize')) {
        return new Response(JSON.stringify({
          provider: 'google',
          url: '/api/auth/callback?code=mock-code-123'
        }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' }
        });
      }

      if (url.includes('/token')) {
        return new Response(JSON.stringify({
          access_token: "mock-access-token-12345",
          token_type: "bearer",
          expires_in: 3600,
          refresh_token: "mock-refresh-token-12345",
          user: {
            id: "mock-user-id",
            email: "user@example.com",
            user_metadata: {
              full_name: "Mock User"
            }
          }
        }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' }
        });
      }

      return new Response(JSON.stringify({ success: true }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    // 2. Database REST Endpoints
    if (url.includes('/rest/v1/')) {
      // HANDLE DELETIONS
      if (method === 'DELETE') {
        const parsedUrl = new URL(url);
        const idParam = parsedUrl.searchParams.get('id'); // e.g. "eq.1" or "eq.c1"
        if (idParam && idParam.startsWith('eq.')) {
          const idToDelete = idParam.substring(3);
          if (url.includes('/products')) {
            global.__mockProducts = (global.__mockProducts || []).filter(p => p.id !== idToDelete);
            global.__mockCompetitors = (global.__mockCompetitors || []).filter(c => c.product_id !== idToDelete); // Cascade delete competitors
            console.log(`Mock DB: Deleted product ${idToDelete}. Remaining products: ${global.__mockProducts.length}`);
          } else if (url.includes('/competitors') || url.includes('/competitor_sources')) {
            global.__mockCompetitors = (global.__mockCompetitors || []).filter(c => c.id !== idToDelete);
            console.log(`Mock DB: Deleted competitor ${idToDelete}. Remaining competitors: ${global.__mockCompetitors.length}`);
          }
        }
        return new Response(JSON.stringify({ success: true }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' }
        });
      }

      // HANDLE UPDATES (PATCH)
      if (method === 'PATCH' && init?.body) {
        try {
          const bodyObj = JSON.parse(init.body.toString());
          const parsedUrl = new URL(url);
          const idParam = parsedUrl.searchParams.get('id');
          if (idParam && idParam.startsWith('eq.')) {
            const filterId = idParam.substring(3);
            if (url.includes('/competitors') || url.includes('/competitor_sources')) {
              global.__mockCompetitors = (global.__mockCompetitors || []).map(c => {
                if (c.id === filterId) {
                  return { ...c, ...bodyObj, last_checked: new Date().toISOString() };
                }
                return c;
              });
              console.log(`Mock DB: Updated competitor ${filterId}`);
            } else if (url.includes('/price_recommendations')) {
              global.__mockPriceRecommendations = (global.__mockPriceRecommendations || []).map(r => {
                if (r.id === filterId) {
                  return { ...r, ...bodyObj };
                }
                return r;
              });
              console.log(`Mock DB: Updated recommendation ${filterId} with status ${bodyObj.status}`);
            }
          }
        } catch (e) {
          console.error("Mock DB: Failed to parse patch body", e);
        }
        return new Response(JSON.stringify({ success: true }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' }
        });
      }

      // HANDLE INSERTIONS
      if (method === 'POST' && init?.body) {
        try {
          const bodyObj = JSON.parse(init.body.toString());
          const items = Array.isArray(bodyObj) ? bodyObj : [bodyObj];
          const insertedItems: any[] = [];
          
          if (url.includes('/products')) {
            items.forEach(item => {
              const newProd = {
                id: Math.random().toString(36).substring(2, 9),
                name: item.name || 'Unnamed Product',
                sku: item.sku || 'N/A',
                brand: item.brand || 'Unknown',
                category: item.category || 'Uncategorized',
                product_url: item.product_url || '',
                store_name: item.store_name || 'Amazon',
                image: item.image || null,
                current_price: parseFloat(item.base_price || item.current_price || '0'),
                currency: item.currency || 'INR',
                user_id: 'mock-user-id',
                created_at: new Date().toISOString()
              };
              global.__mockProducts!.push(newProd);
              insertedItems.push(newProd);
              console.log("Mock DB: Inserted product:", newProd);
            });
          } else if (url.includes('/competitors') || url.includes('/competitor_sources')) {
            items.forEach(item => {
              const newComp = {
                id: 'c' + Math.random().toString(36).substring(2, 9),
                product_id: item.product_id,
                store_name: item.store_name || 'Competitor',
                competitor_url: item.competitor_url || '',
                title: item.title || 'Competitor Product',
                image: item.image || null,
                current_price: parseFloat(item.current_price || '0'),
                stock_status: item.stock_status || 'IN_STOCK',
                currency: item.currency || 'INR',
                match_score: item.match_score || 100,
                last_checked: new Date().toISOString(),
                user_id: 'mock-user-id'
              };
              global.__mockCompetitors!.push(newComp);
              insertedItems.push(newComp);
              console.log("Mock DB: Inserted competitor:", newComp);
            });
          } else if (url.includes('/price_history')) {
            items.forEach(item => {
              const newHist = {
                id: Math.random().toString(36).substring(2, 9),
                competitor_id: item.competitor_id,
                price: parseFloat(item.price || '0'),
                stock_status: item.stock_status || 'IN_STOCK',
                checked_at: new Date().toISOString(),
                seller: item.store_name || 'Unknown Seller'
              };
              global.__mockPriceHistory!.push(newHist);
              insertedItems.push(newHist);

              // Dynamically insert a successful scan log matching this price update!
              if (!global.__mockScanLogs) global.__mockScanLogs = [];
              global.__mockScanLogs.push({
                id: 'sl-' + Math.random().toString(36).substring(2, 9),
                competitor_id: item.competitor_id,
                status: 'success',
                started_at: new Date().toISOString(),
                duration: Math.round(2000 + Math.random() * 1500) // 2s - 3.5s duration
              });

              console.log("Mock DB: Inserted price history:", newHist);
            });
          } else if (url.includes('/price_recommendations')) {
            items.forEach(item => {
              const newRec = {
                id: Math.random().toString(36).substring(2, 9),
                user_id: item.user_id || 'mock-user-id',
                product_id: item.product_id,
                action: item.action || 'WAIT',
                recommended_price: parseFloat(item.recommended_price || '0'),
                confidence: item.confidence || 85,
                reason: item.reason || 'AI recommendation',
                expected_revenue_impact: item.expected_revenue_impact || '+0',
                expected_margin_impact: item.expected_margin_impact || '0%',
                status: item.status || 'PENDING',
                created_at: new Date().toISOString()
              };
              if (!global.__mockPriceRecommendations) global.__mockPriceRecommendations = [];
              global.__mockPriceRecommendations.push(newRec);
              insertedItems.push(newRec);
              console.log("Mock DB: Inserted price recommendation:", newRec);
            });
          } else if (url.includes('/price_change_logs')) {
            items.forEach(item => {
              const newLog = {
                id: Math.random().toString(36).substring(2, 9),
                user_id: item.user_id || 'mock-user-id',
                product_id: item.product_id,
                recommendation_id: item.recommendation_id || null,
                old_price: parseFloat(item.old_price || '0'),
                new_price: parseFloat(item.new_price || '0'),
                reason: item.reason || 'Manual price change',
                created_at: new Date().toISOString()
              };
              if (!global.__mockPriceChangeLogs) global.__mockPriceChangeLogs = [];
              global.__mockPriceChangeLogs.push(newLog);
              insertedItems.push(newLog);
              console.log("Mock DB: Inserted price change log:", newLog);
            });
          }

          const responsePayload = insertedItems.length === 1 ? insertedItems[0] : insertedItems;
          return new Response(JSON.stringify(responsePayload), {
            status: 201,
            headers: { 'Content-Type': 'application/json' }
          });
        } catch (e) {
          console.error("Mock DB: Failed to parse insert body", e);
        }
      }

      // HANDLE GET/LIST
      let responseData: any = [];

      if (url.includes('/products')) {
        // Resolve nested competitors dynamically
        responseData = (global.__mockProducts || []).map(prod => ({
          ...prod,
          competitors: (global.__mockCompetitors || [])
            .filter(c => c.product_id === prod.id)
            .map(c => ({
              id: c.id,
              current_price: c.current_price,
              last_checked: c.last_checked
            }))
        }));

        // Handle filters (e.g. id=eq.X)
        const parsedUrl = new URL(url);
        const idParam = parsedUrl.searchParams.get('id');
        if (idParam && idParam.startsWith('eq.')) {
          const filterId = idParam.substring(3);
          responseData = responseData.filter((p: any) => p.id === filterId);
        }
      } else if (url.includes('/competitors') || url.includes('/competitor_sources')) {
        // Resolve nested product details dynamically
        responseData = (global.__mockCompetitors || []).map(comp => {
          const prod = (global.__mockProducts || []).find(p => p.id === comp.product_id);
          const history = (global.__mockPriceHistory || []).filter(h => h.competitor_id === comp.id);
          return {
            ...comp,
            products: prod 
              ? { name: prod.name, next_scan_at: prod.created_at, user_id: prod.user_id || 'mock-user-id' } 
              : { name: 'Unknown', next_scan_at: new Date().toISOString(), user_id: 'mock-user-id' },
            price_history: history
          };
        });

        // Handle filters (e.g. product_id=eq.X, id=eq.X, store_name=eq.Y, competitor_url=eq.Z, products.user_id=eq.W)
        const parsedUrl = new URL(url);
        const prodIdParam = parsedUrl.searchParams.get('product_id');
        if (prodIdParam && prodIdParam.startsWith('eq.')) {
          const filterProdId = prodIdParam.substring(3);
          responseData = responseData.filter((c: any) => c.product_id === filterProdId);
        }
        
        const idParam = parsedUrl.searchParams.get('id');
        if (idParam && idParam.startsWith('eq.')) {
          const filterId = idParam.substring(3);
          responseData = responseData.filter((c: any) => c.id === filterId);
        }

        const userIdParam = parsedUrl.searchParams.get('user_id');
        if (userIdParam && userIdParam.startsWith('eq.')) {
          const filterUserId = userIdParam.substring(3);
          responseData = responseData.filter((c: any) => c.user_id === filterUserId);
        }

        const productsUserIdParam = parsedUrl.searchParams.get('products.user_id');
        if (productsUserIdParam && productsUserIdParam.startsWith('eq.')) {
          const filterUserId = productsUserIdParam.substring(3);
          responseData = responseData.filter((c: any) => c.products?.user_id === filterUserId);
        }

        const storeNameParam = parsedUrl.searchParams.get('store_name');
        if (storeNameParam && storeNameParam.startsWith('eq.')) {
          const filterStore = storeNameParam.substring(3);
          responseData = responseData.filter((c: any) => c.store_name === filterStore);
        }

        const compUrlParam = parsedUrl.searchParams.get('competitor_url');
        if (compUrlParam && compUrlParam.startsWith('eq.')) {
          const filterUrl = compUrlParam.substring(3);
          responseData = responseData.filter((c: any) => c.competitor_url === filterUrl);
        }
      } else if (url.includes('/notifications')) {
        responseData = global.__mockNotifications;
      } else if (url.includes('/scan_logs')) {
        responseData = (global.__mockScanLogs || []).map(log => {
          const comp = (global.__mockCompetitors || []).find(c => c.id === log.competitor_id);
          const prod = comp ? (global.__mockProducts || []).find(p => p.id === comp.product_id) : null;
          return {
            ...log,
            competitors: comp ? {
              product_id: comp.product_id,
              products: prod 
                ? { user_id: prod.user_id || 'mock-user-id' } 
                : { user_id: 'mock-user-id' }
            } : null
          };
        });

        // Filter by competitor user_id if requested
        const parsedUrl = new URL(url);
        const compUserIdParam = parsedUrl.searchParams.get('competitors.products.user_id');
        if (compUserIdParam && compUserIdParam.startsWith('eq.')) {
          const filterUserId = compUserIdParam.substring(3);
          responseData = responseData.filter((log: any) => log.competitors?.products?.user_id === filterUserId);
        }
      } else if (url.includes('/monitor_jobs')) {
        responseData = (global.__mockMonitorJobs || []).map(job => {
          const prod = (global.__mockProducts || []).find(p => p.id === job.product_id);
          return {
            ...job,
            products: prod 
              ? { user_id: prod.user_id || 'mock-user-id' } 
              : { user_id: 'mock-user-id' }
          };
        });

        // Filter by product user_id if requested
        const parsedUrl = new URL(url);
        const prodUserIdParam = parsedUrl.searchParams.get('products.user_id');
        if (prodUserIdParam && prodUserIdParam.startsWith('eq.')) {
          const filterUserId = prodUserIdParam.substring(3);
          responseData = responseData.filter((job: any) => job.products?.user_id === filterUserId);
        }
      } else if (url.includes('/ai_insights_cache')) {
        responseData = [];
      } else if (url.includes('/price_recommendations')) {
        responseData = (global.__mockPriceRecommendations || []).map(rec => {
          const prod = (global.__mockProducts || []).find(p => p.id === rec.product_id);
          return {
            ...rec,
            product: prod ? { ...prod } : null
          };
        });

        // Filter by user_id and status if requested
        const parsedUrl = new URL(url);
        const userIdParam = parsedUrl.searchParams.get('user_id');
        if (userIdParam && userIdParam.startsWith('eq.')) {
          const filterUserId = userIdParam.substring(3);
          responseData = responseData.filter((rec: any) => rec.user_id === filterUserId);
        }

        const statusParam = parsedUrl.searchParams.get('status');
        if (statusParam && statusParam.startsWith('eq.')) {
          const filterStatus = statusParam.substring(3);
          responseData = responseData.filter((rec: any) => rec.status === filterStatus);
        }
      } else if (url.includes('/profiles')) {
        responseData = {
          id: 'mock-user-id',
          full_name: 'Mock User',
          whatsapp_number: '+919999999999'
        };
      }

      // Check if client expects a single object instead of array
      let isSingle = false;
      if (init?.headers) {
        if (typeof (init.headers as any).get === 'function') {
          const accept = (init.headers as any).get('accept') || '';
          isSingle = accept.includes('vnd.pgrst.object');
        } else {
          const accept = (init.headers as any)['Accept'] || (init.headers as any)['accept'] || '';
          isSingle = accept.includes('vnd.pgrst.object');
        }
      }

      if (isSingle) {
        const singleItem = Array.isArray(responseData) ? responseData[0] : responseData;
        if (!singleItem) {
          // Return standard Postgrest PGRST116 (0 rows returned) response format
          return new Response(JSON.stringify({
            code: "PGRST116",
            details: null,
            hint: null,
            message: "The response contains 0 rows"
          }), {
            status: 406,
            headers: { 'Content-Type': 'application/json' }
          });
        }
        return new Response(JSON.stringify(singleItem), {
          status: 200,
          headers: { 'Content-Type': 'application/json' }
        });
      }

      return new Response(JSON.stringify(responseData), {
        status: 200,
        headers: { 
          'Content-Type': 'application/json',
          'Content-Range': `0-${Array.isArray(responseData) ? responseData.length - 1 : 0}/${Array.isArray(responseData) ? responseData.length : 1}` 
        }
      });
    }
  }

  return fetch(input, init);
};
