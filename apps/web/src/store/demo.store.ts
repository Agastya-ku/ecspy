import { create } from 'zustand';

export interface DemoProduct {
  id: string;
  name: string;
  sku: string;
  store_name: string;
  current_price: number;
  currency: string;
  competitors_count: number;
  avg_market: number;
  lowest_price: number;
  highest_price: number;
  image?: string;
  size?: string;
  variant_size?: string;
}

export interface DemoAlert {
  id: string;
  store: string;
  type: string;
  message: string;
  product: string;
  oldPrice?: number;
  newPrice?: number;
  time: string;
}

interface DemoState {
  metrics: {
    totalProducts: number;
    trackedUrls: number;
    priceDrops: number;
    priceIncreases: number;
    activeAlerts: number;
    stockChanges: number;
    avgPriceDiff: number;
  };
  products: DemoProduct[];
  alerts: DemoAlert[];
  addProduct: (product: Omit<DemoProduct, 'id'>) => void;
  deleteProduct: (id: string) => void;
  triggerDemoAlert: () => void;
  resetDemo: () => void;
}

const INITIAL_METRICS = {
  totalProducts: 8,
  trackedUrls: 32,
  priceDrops: 12,
  priceIncreases: 5,
  activeAlerts: 11,
  stockChanges: 5,
  avgPriceDiff: 6.4,
};

const INITIAL_PRODUCTS: DemoProduct[] = [
  { id: '1', name: 'Peter England Shirt', sku: 'PE-SHIRT-01', store_name: 'Amazon', current_price: 1299, currency: 'INR', competitors_count: 4, avg_market: 1350, lowest_price: 1299, highest_price: 1499, image: 'https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?auto=format&fit=crop&w=100&q=80' },
  { id: '2', name: 'Nike Running Shoes', sku: 'NK-RUN-23', store_name: 'Flipkart', current_price: 3499, currency: 'INR', competitors_count: 5, avg_market: 3800, lowest_price: 3499, highest_price: 4200, image: 'https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?auto=format&fit=crop&w=100&q=80' },
  { id: '3', name: 'Samsung Galaxy S24', sku: 'SAM-S24-256', store_name: 'Amazon', current_price: 64999, currency: 'INR', competitors_count: 6, avg_market: 64999, lowest_price: 63999, highest_price: 68000, image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=100&q=80' },
  { id: '4', name: 'boAt Airdopes 141', sku: 'BOAT-141', store_name: 'Amazon', current_price: 999, currency: 'INR', competitors_count: 4, avg_market: 1299, lowest_price: 999, highest_price: 1499, image: 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=100&q=80' },
  { id: '5', name: 'Noise Smartwatch', sku: 'NOISE-SW-01', store_name: 'Flipkart', current_price: 1799, currency: 'INR', competitors_count: 4, avg_market: 1999, lowest_price: 1750, highest_price: 2199, image: 'https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&w=100&q=80' },
  { id: '6', name: "Levi's Jeans", sku: 'LEV-J-01', store_name: 'Myntra', current_price: 2399, currency: 'INR', competitors_count: 5, avg_market: 2600, lowest_price: 2399, highest_price: 2899, image: 'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=100&q=80' },
  { id: '7', name: 'Puma Shoes', sku: 'PUMA-SH-05', store_name: 'Amazon', current_price: 2899, currency: 'INR', competitors_count: 2, avg_market: 3100, lowest_price: 2899, highest_price: 3499, image: 'https://images.unsplash.com/photo-1608231387042-66d1773070a5?auto=format&fit=crop&w=100&q=80' },
  { id: '8', name: 'Logitech Mouse', sku: 'LOGI-M170', store_name: 'Flipkart', current_price: 699, currency: 'INR', competitors_count: 2, avg_market: 750, lowest_price: 699, highest_price: 899, image: 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?auto=format&fit=crop&w=100&q=80' },
];

const INITIAL_ALERTS: DemoAlert[] = [
  { id: 'a1', store: 'Amazon', type: 'Price dropped', message: '₹1499 ↓ ₹1299', product: 'Peter England Shirt', oldPrice: 1499, newPrice: 1299, time: '10 mins ago' },
  { id: 'a2', store: 'Flipkart', type: 'Back In Stock', message: 'Product is now available', product: 'boAt Airdopes 141', time: '1 hour ago' },
  { id: 'a3', store: 'Amazon', type: 'Competitor increased price', message: '₹3499 ↑ ₹3699', product: 'Nike Running Shoes', oldPrice: 3499, newPrice: 3699, time: '3 hours ago' },
  { id: 'a4', store: 'Myntra', type: 'Out of Stock', message: 'Product went out of stock', product: "Levi's Jeans", time: '5 hours ago' },
];

export const useDemoStore = create<DemoState>((set) => ({
  metrics: INITIAL_METRICS,
  products: INITIAL_PRODUCTS,
  alerts: INITIAL_ALERTS,
  
  addProduct: (newProduct) => {
    set((state) => {
      const productWithId = {
        ...newProduct,
        id: String(state.products.length + 1 + Date.now()),
      };
      const updatedProducts = [productWithId, ...state.products];
      return {
        products: updatedProducts,
        metrics: {
          ...state.metrics,
          totalProducts: updatedProducts.length,
          trackedUrls: state.metrics.trackedUrls + 1,
        }
      };
    });
  },

  deleteProduct: (id) => {
    set((state) => {
      const updatedProducts = state.products.filter(p => p.id !== id);
      return {
        products: updatedProducts,
        metrics: {
          ...state.metrics,
          totalProducts: updatedProducts.length,
          trackedUrls: Math.max(0, state.metrics.trackedUrls - 1),
        }
      };
    });
  },

  triggerDemoAlert: () => {
    // Generate a browser notification (mock alert)
    if (typeof window !== 'undefined' && 'Notification' in window) {
      if (Notification.permission === 'granted') {
        new Notification('Competitor Price Changed', {
          body: 'Peter England Shirt: ₹1399 → ₹1299',
          icon: '/favicon.ico'
        });
      } else if (Notification.permission !== 'denied') {
        Notification.requestPermission().then(permission => {
          if (permission === 'granted') {
            new Notification('Competitor Price Changed', {
              body: 'Peter England Shirt: ₹1399 → ₹1299',
              icon: '/favicon.ico'
            });
          }
        });
      }
    }
    
    // Fallback: update state to show in the UI list if needed, or dispatch an event for a toast
    window.dispatchEvent(new CustomEvent('demo-toast', { 
      detail: { title: 'Competitor Price Changed', description: 'Peter England Shirt: ₹1399 → ₹1299' }
    }));
  },

  resetDemo: () => {
    set({
      metrics: INITIAL_METRICS,
      products: INITIAL_PRODUCTS,
      alerts: INITIAL_ALERTS,
    });
  }
}));
