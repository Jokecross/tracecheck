import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { ScanResult } from './mockData';

interface Purchase {
  date: string;
  amount: number;
}

interface AppState {
  // User Info
  userId: string | null;
  userEmail: string | null;
  isLoggedIn: boolean;
  
  // User Flow
  hasScanned: boolean;
  scanId: string | null;
  isUnlocked: boolean;
  score: number | null;
  results: ScanResult[];
  searchQuery: string | null;
  
  // Purchases
  purchases: Purchase[];

  // Actions
  login: (email: string, id?: string) => void;
  logout: () => void;
  setSearchQuery: (query: string) => void;
  setResults: (results: ScanResult[], score: number, scanId?: string) => void;
  unlockReport: () => void;
  reset: () => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      userId: null,
      userEmail: null,
      isLoggedIn: false,
      hasScanned: false,
      scanId: null,
      isUnlocked: false,
      score: null,
      results: [],
      searchQuery: null,
      purchases: [],
      
      login: (email, id) => set({ 
        userEmail: email, 
        userId: id || null,
        isLoggedIn: true,
      }),
      
      logout: () => set({ 
        userId: null,
        userEmail: null, 
        isLoggedIn: false,
        hasScanned: false, 
        scanId: null,
        isUnlocked: false,
        score: null, 
        results: [],
        searchQuery: null,
        purchases: [],
      }),

      setSearchQuery: (query) => set({ searchQuery: query }),
      
      setResults: (results, score, scanId) => set({ 
        hasScanned: true, 
        results, 
        score,
        scanId: scanId || null,
      }),

      unlockReport: () => {
        const purchase: Purchase = {
          date: new Date().toISOString(),
          amount: 4.99,
        };
        
        set((state) => ({ 
          isUnlocked: true,
          purchases: [...state.purchases, purchase],
          results: state.results.map(r => ({ ...r, isLocked: false }))
        }));
      },

      reset: () => set({ 
        userId: null,
        userEmail: null,
        isLoggedIn: false,
        hasScanned: false, 
        scanId: null,
        isUnlocked: false,
        score: null, 
        results: [],
        searchQuery: null,
        purchases: [],
      })
    }),
    { name: 'tracecheck-storage' }
  )
);

// Prix unique
export const PRICE = 4.99;

// Lien de paiement Stripe (garder pour après)
export const STRIPE_PAYMENT_LINK = 'https://buy.stripe.com/dRmcN52rD66Oc0R8tq1RC00';

// Mode test : true = skip Stripe, false = utiliser Stripe
export const TEST_MODE = false;
