import { create } from "zustand";

interface UIState {
  sidebarOpen: boolean;
  activeLab?: string;
  toggleSidebar: () => void;
  setActiveLab: (lab?: string) => void;
}

export const useUIStore = create<UIState>((set) => ({
  sidebarOpen: true,
  activeLab: undefined,
  toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
  setActiveLab: (lab) => set({ activeLab: lab }),
}));

