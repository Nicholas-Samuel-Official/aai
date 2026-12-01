import { create } from 'zustand';
import { FloorId } from '../types/floor';

export interface FloorCustomModel {
  floorId: FloorId;
  fileName: string;
  objectUrl: string;
  format: 'glb' | 'gltf';
  scale: number;
  offsetX: number;
  offsetY: number;
  offsetZ: number;
  rotationYDeg: number;
  replaceProceduralInterior: boolean;
  visible: boolean;
}

export interface FloorPlanUnderlay {
  floorId: FloorId;
  fileName: string;
  imageUrl: string;
  widthMeters: number;
  lengthMeters: number;
  opacity: number;
  offsetX: number;
  offsetZ: number;
  visible: boolean;
}

interface FloorModelStoreState {
  customModels: Partial<Record<FloorId, FloorCustomModel>>;
  underlays: Partial<Record<FloorId, FloorPlanUnderlay>>;
  isFloorManagerOpen: boolean;

  setFloorManagerOpen: (open: boolean) => void;
  setCustomModel: (model: FloorCustomModel) => void;
  updateCustomModel: (floorId: FloorId, updates: Partial<FloorCustomModel>) => void;
  removeCustomModel: (floorId: FloorId) => void;
  setUnderlay: (underlay: FloorPlanUnderlay) => void;
  updateUnderlay: (floorId: FloorId, updates: Partial<FloorPlanUnderlay>) => void;
  removeUnderlay: (floorId: FloorId) => void;
}

export const useFloorModelStore = create<FloorModelStoreState>((set, get) => ({
  customModels: {},
  underlays: {},
  isFloorManagerOpen: false,

  setFloorManagerOpen: (isFloorManagerOpen) => set({ isFloorManagerOpen }),

  setCustomModel: (model) => {
    const existing = get().customModels[model.floorId];
    if (existing?.objectUrl) {
      URL.revokeObjectURL(existing.objectUrl);
    }
    set((s) => ({
      customModels: { ...s.customModels, [model.floorId]: model },
    }));
  },

  updateCustomModel: (floorId, updates) =>
    set((s) => {
      const existing = s.customModels[floorId];
      if (!existing) return s;
      return {
        customModels: { ...s.customModels, [floorId]: { ...existing, ...updates } },
      };
    }),

  removeCustomModel: (floorId) => {
    const existing = get().customModels[floorId];
    if (existing?.objectUrl) {
      URL.revokeObjectURL(existing.objectUrl);
    }
    set((s) => {
      const next = { ...s.customModels };
      delete next[floorId];
      return { customModels: next };
    });
  },

  setUnderlay: (underlay) => {
    const existing = get().underlays[underlay.floorId];
    if (existing?.imageUrl) {
      URL.revokeObjectURL(existing.imageUrl);
    }
    set((s) => ({
      underlays: { ...s.underlays, [underlay.floorId]: underlay },
    }));
  },

  updateUnderlay: (floorId, updates) =>
    set((s) => {
      const existing = s.underlays[floorId];
      if (!existing) return s;
      return {
        underlays: { ...s.underlays, [floorId]: { ...existing, ...updates } },
      };
    }),

  removeUnderlay: (floorId) => {
    const existing = get().underlays[floorId];
    if (existing?.imageUrl) {
      URL.revokeObjectURL(existing.imageUrl);
    }
    set((s) => {
      const next = { ...s.underlays };
      delete next[floorId];
      return { underlays: next };
    });
  },
}));
