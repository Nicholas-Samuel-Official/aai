import { create } from 'zustand';
import { FloorId } from '../types/floor';
import { ElvSubsystemId } from '../types/elv';
import { FLOORS_DATA } from '../data/floors';
import { INITIAL_ELV_SYSTEMS } from '../data/elvSystems';

export type CameraPreset = 'exterior' | 'iso' | 'top' | 'front' | 'side' | 'focus';
export type NavTab = 'floors' | 'systems' | 'analytics' | 'settings';

interface BuildingState {
  // Floor selection & visibility
  selectedFloorId: FloorId | null;
  hoveredFloorId: FloorId | null;
  floorVisibility: Record<FloorId, boolean>;

  // Exterior vs Interior 3D Airport mode
  isExteriorView: boolean;
  showFlights: boolean;

  // Explosion control
  isExploded: boolean;
  explosionMultiplier: number;

  // View & visualization toggles
  wireframeMode: boolean;
  showGrid: boolean;
  showLabels: boolean;
  showColumns: boolean;
  showPartitions: boolean;
  showCeiling: boolean;
  transparentWalls: boolean;
  autoRotate: boolean;

  // Camera
  cameraPreset: CameraPreset;

  // ELV Filters
  elvFilterStatus: Record<ElvSubsystemId, boolean>;

  // UI state
  searchQuery: string;
  activeNavTab: NavTab;

  // Actions
  setSelectedFloorId: (id: FloorId | null) => void;
  setHoveredFloorId: (id: FloorId | null) => void;
  toggleFloorVisibility: (id: FloorId) => void;
  setAllFloorsVisible: (visible: boolean) => void;
  setExteriorView: (exterior: boolean) => void;
  enterTerminalInterior: (floorId?: FloorId | null) => void;
  returnToExteriorAirport: () => void;
  toggleFlights: () => void;
  toggleExploded: () => void;
  setIsExploded: (exploded: boolean) => void;
  setExplosionMultiplier: (val: number) => void;
  toggleWireframe: () => void;
  toggleGrid: () => void;
  toggleLabels: () => void;
  toggleColumns: () => void;
  togglePartitions: () => void;
  toggleCeiling: () => void;
  toggleTransparentWalls: () => void;
  toggleAutoRotate: () => void;
  setCameraPreset: (preset: CameraPreset) => void;
  toggleElvFilter: (id: ElvSubsystemId) => void;
  setAllElvFilters: (active: boolean) => void;
  setSearchQuery: (query: string) => void;
  setActiveNavTab: (tab: NavTab) => void;
  resetView: () => void;
}

const initialFloorVisibility = FLOORS_DATA.reduce((acc, f) => {
  acc[f.id] = true;
  return acc;
}, {} as Record<FloorId, boolean>);

const initialElvFilters = INITIAL_ELV_SYSTEMS.reduce((acc, s) => {
  acc[s.id] = true;
  return acc;
}, {} as Record<ElvSubsystemId, boolean>);

export const useBuildingStore = create<BuildingState>((set) => ({
  selectedFloorId: null,
  hoveredFloorId: null,
  floorVisibility: initialFloorVisibility,

  isExteriorView: true,
  showFlights: true,

  isExploded: false,
  explosionMultiplier: 1.0,

  wireframeMode: false,
  showGrid: false,
  showLabels: true,
  showColumns: true,
  showPartitions: true,
  showCeiling: false,
  transparentWalls: true,
  autoRotate: false,

  cameraPreset: 'exterior',

  elvFilterStatus: initialElvFilters,
  searchQuery: '',
  activeNavTab: 'floors',

  setSelectedFloorId: (id) =>
    set((state) => {
      const next = state.selectedFloorId === id ? null : id;
      return {
        selectedFloorId: next,
        isExteriorView: next ? false : state.isExteriorView,
        cameraPreset: next && state.cameraPreset === 'exterior' ? 'iso' : state.cameraPreset,
      };
    }),

  setHoveredFloorId: (id) => set({ hoveredFloorId: id }),

  toggleFloorVisibility: (id) =>
    set((state) => ({
      floorVisibility: {
        ...state.floorVisibility,
        [id]: !state.floorVisibility[id],
      },
    })),

  setAllFloorsVisible: (visible) =>
    set({
      floorVisibility: FLOORS_DATA.reduce((acc, f) => {
        acc[f.id] = visible;
        return acc;
      }, {} as Record<FloorId, boolean>),
    }),

  setExteriorView: (exterior) =>
    set((state) => ({
      isExteriorView: exterior,
      isExploded: exterior ? false : state.isExploded,
      selectedFloorId: exterior ? null : state.selectedFloorId,
      cameraPreset: exterior ? 'exterior' : state.cameraPreset === 'exterior' ? 'iso' : state.cameraPreset,
    })),

  enterTerminalInterior: (floorId = null) =>
    set({
      isExteriorView: false,
      selectedFloorId: floorId,
      cameraPreset: 'iso',
    }),

  returnToExteriorAirport: () =>
    set({
      isExteriorView: true,
      isExploded: false,
      selectedFloorId: null,
      cameraPreset: 'exterior',
    }),

  toggleFlights: () => set((state) => ({ showFlights: !state.showFlights })),

  toggleExploded: () =>
    set((state) => {
      const nextExploded = !state.isExploded;
      return {
        isExploded: nextExploded,
        isExteriorView: nextExploded ? false : state.isExteriorView,
        cameraPreset: nextExploded && state.cameraPreset === 'exterior' ? 'iso' : state.cameraPreset,
      };
    }),

  setIsExploded: (exploded) =>
    set((state) => ({
      isExploded: exploded,
      isExteriorView: exploded ? false : state.isExteriorView,
    })),

  setExplosionMultiplier: (val) => set({ explosionMultiplier: val }),

  toggleWireframe: () => set((state) => ({ wireframeMode: !state.wireframeMode })),
  toggleGrid: () => set((state) => ({ showGrid: !state.showGrid })),
  toggleLabels: () => set((state) => ({ showLabels: !state.showLabels })),
  toggleColumns: () => set((state) => ({ showColumns: !state.showColumns })),
  togglePartitions: () => set((state) => ({ showPartitions: !state.showPartitions })),
  toggleCeiling: () => set((state) => ({ showCeiling: !state.showCeiling })),
  toggleTransparentWalls: () => set((state) => ({ transparentWalls: !state.transparentWalls })),
  toggleAutoRotate: () => set((state) => ({ autoRotate: !state.autoRotate })),

  setCameraPreset: (preset) =>
    set((state) => ({
      cameraPreset: preset,
      isExteriorView: preset === 'exterior' ? true : state.isExteriorView,
    })),

  toggleElvFilter: (id) =>
    set((state) => ({
      elvFilterStatus: {
        ...state.elvFilterStatus,
        [id]: !state.elvFilterStatus[id],
      },
    })),

  setAllElvFilters: (active) =>
    set({
      elvFilterStatus: INITIAL_ELV_SYSTEMS.reduce((acc, s) => {
        acc[s.id] = active;
        return acc;
      }, {} as Record<ElvSubsystemId, boolean>),
    }),

  setSearchQuery: (query) => set({ searchQuery: query }),
  setActiveNavTab: (tab) => set({ activeNavTab: tab }),

  resetView: () =>
    set({
      selectedFloorId: null,
      hoveredFloorId: null,
      isExteriorView: true,
      isExploded: false,
      cameraPreset: 'exterior',
      wireframeMode: false,
      showGrid: false,
      showLabels: true,
      autoRotate: false,
    }),
}));
