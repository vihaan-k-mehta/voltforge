import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { evaluateCompatibility, CompatibilityIssue } from '@/lib/compatibility';
import { PARTS_BY_ID } from '@/data/parts';

export type PartCategory = 'frame' | 'motor' | 'battery' | 'controller' | 'seat' | 'brakes' | 'suspension' | 'wheels';

export interface Part {
  id: string;
  name: string;
  category: PartCategory;
  price: number;
  manufacturer: string;
  specs?: Record<string, string | number | boolean | string[]>;
}

export interface ConfiguratorState {
  selectedParts: Record<PartCategory, Part | null>;
  partColors: Record<string, string>;
  issues: CompatibilityIssue[];
  setPart: (category: PartCategory, part: Part | null) => void;
  setPartColor: (partId: string, color: string) => void;
  clearBuild: () => void;
  loadBuild: (parts: Record<PartCategory, Part | null>, colors: Record<string, string>) => void;
  totalPrice: () => number;
}

const initialState: Record<PartCategory, Part | null> = {
  frame: null,
  motor: null,
  battery: null,
  controller: null,
  seat: null,
  brakes: null,
  suspension: null,
  wheels: null,
};

// Saved parts are copies of catalog entries. Use the current entry so prices and specs are up to date.
export function fromCatalog(saved?: Partial<Record<PartCategory, Part | null>>): Record<PartCategory, Part | null> {
  const parts = { ...initialState };
  for (const category of Object.keys(parts) as PartCategory[]) {
    const part = saved?.[category];
    if (part) parts[category] = PARTS_BY_ID[part.id] ?? part;
  }
  return parts;
}

export const useConfiguratorStore = create<ConfiguratorState>()(
  persist(
    (set, get) => ({
      selectedParts: initialState,
      partColors: {},
      issues: [],
      setPart: (category, part) => {
        set((state) => {
          const newParts = { ...state.selectedParts, [category]: part };
          return { selectedParts: newParts, issues: evaluateCompatibility(newParts) };
        });
      },
      setPartColor: (partId, color) =>
        set((state) => ({ partColors: { ...state.partColors, [partId]: color } })),
      clearBuild: () => set({ selectedParts: initialState, issues: [] }),
      loadBuild: (parts, colors) => {
        const selectedParts = fromCatalog(parts);
        set({ selectedParts, partColors: { ...colors }, issues: evaluateCompatibility(selectedParts) });
      },
      totalPrice: () => {
        const parts = Object.values(get().selectedParts);
        return parts.reduce((total, part) => total + (part?.price || 0), 0);
      },
    }),
    {
      name: 'voltforge_build',
      partialize: (state) => ({ selectedParts: state.selectedParts, partColors: state.partColors }),
      // Warnings are not stored, so work them out again from the parts that come back.
      merge: (saved, current) => {
        const restored = { ...current, ...(saved as Partial<ConfiguratorState>) };
        const selectedParts = fromCatalog(restored.selectedParts);
        return { ...restored, selectedParts, issues: evaluateCompatibility(selectedParts) };
      },
    }
  )
);
