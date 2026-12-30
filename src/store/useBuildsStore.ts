import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Part, PartCategory } from '@/store/useConfiguratorStore';

export interface SavedBuild {
  id: string;
  name: string;
  date: string;
  selectedParts: Record<PartCategory, Part | null>;
  partColors: Record<string, string>;
}

interface BuildsState {
  builds: SavedBuild[];
  saveBuild: (selectedParts: SavedBuild['selectedParts'], partColors: SavedBuild['partColors']) => void;
  removeBuild: (id: string) => void;
}

// Builds stay in this browser. There are no accounts.
export const useBuildsStore = create<BuildsState>()(
  persist(
    (set) => ({
      builds: [],
      saveBuild: (selectedParts, partColors) =>
        set((state) => {
          const number = state.builds.reduce((max, b) => Math.max(max, Number(b.name.split(' ')[1]) || 0), 0) + 1;
          const build = { id: `${Date.now()}-${number}`, name: `Build ${number}`, date: new Date().toISOString(), selectedParts, partColors };
          return { builds: [build, ...state.builds] };
        }),
      removeBuild: (id) => set((state) => ({ builds: state.builds.filter((b) => b.id !== id) })),
    }),
    { name: 'voltforge_builds' }
  )
);
