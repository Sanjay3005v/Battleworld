import { create } from 'zustand';
import type { Character, Region } from '../types/battleworld';
import regionsData from '../data/regions.json';
import charactersData from '../data/characters.json';

export const REGIONS = regionsData as Region[];
export const CHARACTERS = charactersData as Character[];

export interface OnomatopoeiaPopup {
  id: number;
  text: string;
  color: string;
}

interface BattleworldState {
  selectedRegionId: string | null;
  hoveredRegionId: string | null;
  selectedCharacterId: string | null;
  /** Target [lat, lon] or 3D direction for smooth camera flight */
  cameraTarget: [number, number] | null;
  /** Target region ID for 2D map pan/zoom flight */
  cameraTargetRegionId: string | null;
  activeTab: 'overview' | 'history' | 'lore' | 'characters' | 'events';
  introComplete: boolean;
  quizOpen: boolean;
  legendOpen: boolean;
  soundMuted: boolean;
  isSpinningRandom: boolean;
  popup: OnomatopoeiaPopup | null;

  selectRegion: (id: string | null, flyTo?: boolean) => void;
  setHoveredRegion: (id: string | null) => void;
  selectCharacter: (id: string | null) => void;
  setCameraTarget: (latLon: [number, number] | null) => void;
  clearCameraTarget: () => void;
  setActiveTab: (tab: BattleworldState['activeTab']) => void;
  completeIntro: () => void;
  setQuizOpen: (open: boolean) => void;
  setLegendOpen: (open: boolean) => void;
  toggleMute: () => void;
  triggerRandomDomain: () => void;
  clearPopup: () => void;
}

let popupCounter = 0;

export function getRegionCentroidLatLon(region: Region): [number, number] {
  if (region.id === 'the-shield') {
    return [-34.5, 0];
  }
  let x = 0;
  let y = 0;
  let z = 0;
  for (const [lat, lon] of region.polygon) {
    const phi = (lat * Math.PI) / 180;
    const lam = (lon * Math.PI) / 180;
    x += Math.cos(phi) * Math.cos(lam);
    y += Math.sin(phi);
    z += Math.cos(phi) * Math.sin(lam);
  }
  const r = Math.hypot(x, y, z) || 1;
  const lat = (Math.asin(Math.max(-1, Math.min(1, y / r))) * 180) / Math.PI;
  const lon = (Math.atan2(z / r, x / r) * 180) / Math.PI;
  return [lat, lon];
}

export const useBattleworldStore = create<BattleworldState>((set, get) => ({
  selectedRegionId: null,
  hoveredRegionId: null,
  selectedCharacterId: null,
  cameraTarget: [4, 0],
  cameraTargetRegionId: null,
  activeTab: 'overview',
  introComplete: false,
  quizOpen: false,
  legendOpen: false,
  soundMuted: true,
  isSpinningRandom: false,
  popup: null,

  selectRegion: (id, flyTo = true) => {
    if (!id) {
      set({ selectedRegionId: null });
      return;
    }
    const region = REGIONS.find((r) => r.id === id);
    if (!region) return;
    const centroid = getRegionCentroidLatLon(region);
    popupCounter += 1;
    set({
      selectedRegionId: id,
      activeTab: 'overview',
      cameraTarget: flyTo ? centroid : get().cameraTarget,
      cameraTargetRegionId: flyTo ? id : get().cameraTargetRegionId,
      popup: {
        id: popupCounter,
        text: region.onomatopoeia || 'KRAKOOM!',
        color: region.color,
      },
    });
  },

  setHoveredRegion: (id) => set({ hoveredRegionId: id }),

  selectCharacter: (id) => set({ selectedCharacterId: id }),

  setCameraTarget: (latLon) => set({ cameraTarget: latLon }),

  clearCameraTarget: () => set({ cameraTargetRegionId: null }),

  setActiveTab: (tab) => set({ activeTab: tab }),

  completeIntro: () => set({ introComplete: true }),

  setQuizOpen: (open) => set({ quizOpen: open }),

  setLegendOpen: (open) => set({ legendOpen: open }),

  toggleMute: () => set((s) => ({ soundMuted: !s.soundMuted })),

  triggerRandomDomain: () => {
    const current = get().selectedRegionId;
    const pool = REGIONS.filter((r) => r.id !== current);
    const chosen = pool[Math.floor(Math.random() * pool.length)];
    if (!chosen) return;
    set({ isSpinningRandom: true });
    setTimeout(() => {
      set({ isSpinningRandom: false });
      get().selectRegion(chosen.id, true);
    }, 650);
  },

  clearPopup: () => set({ popup: null }),
}));
