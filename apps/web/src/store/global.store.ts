import { create } from 'zustand';

interface GlobalState {
  isContactSalesOpen: boolean;
  workspaceName: string;
  openContactSales: () => void;
  closeContactSales: () => void;
  setWorkspaceName: (name: string) => void;
}

export const useGlobalStore = create<GlobalState>((set) => ({
  isContactSalesOpen: false,
  workspaceName: '', // Initially empty, will be set on hydration
  openContactSales: () => set({ isContactSalesOpen: true }),
  closeContactSales: () => set({ isContactSalesOpen: false }),
  setWorkspaceName: (name) => set({ workspaceName: name }),
}));
