import { createClient } from '@/lib/supabase/server';

export const apiClient = {
  products: {
    list: async () => {
      const supabase = await createClient();
      const { data, error } = await supabase
        .from('products')
        .select(`
          *,
          competitors (id, current_price, last_checked)
        `)
        .order('created_at', { ascending: false });
      
      if (error) throw new Error(error.message);
      return data;
    },
    getById: async (id: string) => {
      const supabase = await createClient();
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .eq('id', id)
        .single();
      
      if (error) throw new Error(error.message);
      return data;
    }
  },
  competitors: {
    listAll: async () => {
      const supabase = await createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return [];

      const { data, error } = await supabase
        .from('competitors')
        .select('*, products!inner(user_id, name, next_scan_at), price_history(seller, checked_at)')
        .eq('products.user_id', user.id)
        .order('last_checked', { ascending: false });
      
      if (error) throw new Error(error.message);
      return data;
    },
    listByProduct: async (productId: string) => {
      const supabase = await createClient();
      const { data, error } = await supabase
        .from('competitors')
        .select('*, price_history(price, checked_at)')
        .eq('product_id', productId)
        .order('last_checked', { ascending: false });
      
      if (error) throw new Error(error.message);
      return data;
    }
  },
  insights: {
    list: async () => {
      const supabase = await createClient();
      const { data, error } = await supabase
        .from('notifications')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (error) throw new Error(error.message);
      return data;
    }
  },
  analytics: {
    getOverview: async () => {
      const supabase = await createClient();
      
      const [
        { count: totalProducts },
        { count: trackedUrls },
        { count: activeAlerts }
      ] = await Promise.all([
        supabase.from('products').select('*', { count: 'exact', head: true }),
        supabase.from('competitors').select('*', { count: 'exact', head: true }),
        supabase.from('notifications').select('*', { count: 'exact', head: true }).eq('is_read', false)
      ]);

      return {
        totalProducts: totalProducts || 0,
        trackedUrls: trackedUrls || 0,
        priceDrops: 0, // Mocked for UI, calculated in real app via history
        priceIncreases: 0,
        outOfStock: 0,
        activeAlerts: activeAlerts || 0
      };
    }
  }
};
