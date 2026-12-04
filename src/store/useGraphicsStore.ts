import { create } from 'zustand';
import { isMobileOrTouchDevice } from '../utils/mobileDetect';

export type GraphicsQuality = 'low' | 'medium' | 'high';

export interface GraphicsPresetConfig {
  dpr: [number, number];
  shadows: boolean;
  shadowMapSize: number;
  antialias: boolean;
  showColumns: boolean;
  showFurnishings: boolean;
  showPipesAndLoops: boolean;
  maxDynamicLights: number;
  pixelDensityLabel: string;
}

export const GRAPHICS_PRESETS: Record<GraphicsQuality, GraphicsPresetConfig> = {
  low: {
    dpr: [0.85, 1.15],
    shadows: false,
    shadowMapSize: 512,
    antialias: false,
    showColumns: true,
    showFurnishings: false,
    showPipesAndLoops: true,
    maxDynamicLights: 2,
    pixelDensityLabel: '0.85–1.15x',
  },
  medium: {
    dpr: [1.0, 1.35],
    shadows: true,
    shadowMapSize: 1024,
    antialias: true,
    showColumns: true,
    showFurnishings: true,
    showPipesAndLoops: true,
    maxDynamicLights: 2,
    pixelDensityLabel: '1.0–1.35x',
  },
  high: {
    dpr: [1.0, 1.75],
    shadows: true,
    shadowMapSize: 2048,
    antialias: true,
    showColumns: true,
    showFurnishings: true,
    showPipesAndLoops: true,
    maxDynamicLights: 2,
    pixelDensityLabel: '1.0–1.75x',
  },
};

export interface PerformanceTelemetry {
  fps: number;
  frameTimeMs: number;
  drawCalls: number;
  triangles: number;
  geometries: number;
  textures: number;
  renderMode: 'demand' | 'continuous';
}

// Mutable telemetry ref to avoid triggering React state on every frame
export const livePerfTelemetryRef: { current: PerformanceTelemetry } = {
  current: {
    fps: 60,
    frameTimeMs: 16.6,
    drawCalls: 0,
    triangles: 0,
    geometries: 0,
    textures: 0,
    renderMode: 'demand',
  },
};

interface GraphicsStoreState {
  quality: GraphicsQuality;
  autoAdjustQuality: boolean;
  showDebugPanel: boolean;
  demandRendering: boolean;
  telemetrySnapshot: PerformanceTelemetry;
  autoDowngradedNotice: string | null;

  setQuality: (q: GraphicsQuality) => void;
  setAutoAdjustQuality: (enabled: boolean) => void;
  toggleDebugPanel: () => void;
  setShowDebugPanel: (show: boolean) => void;
  setDemandRendering: (enabled: boolean) => void;
  commitTelemetrySnapshot: (snap: PerformanceTelemetry) => void;
  clearDowngradeNotice: () => void;
}

const INITIAL_MOBILE = isMobileOrTouchDevice();

export const useGraphicsStore = create<GraphicsStoreState>((set) => ({
  quality: INITIAL_MOBILE ? 'low' : 'medium',
  autoAdjustQuality: true,
  showDebugPanel: false,
  demandRendering: true,
  telemetrySnapshot: {
    fps: 60,
    frameTimeMs: 16.6,
    drawCalls: 0,
    triangles: 0,
    geometries: 0,
    textures: 0,
    renderMode: 'demand',
  },
  autoDowngradedNotice: null,

  setQuality: (quality) => set({ quality, autoDowngradedNotice: null }),
  setAutoAdjustQuality: (autoAdjustQuality) => set({ autoAdjustQuality }),
  toggleDebugPanel: () => set((s) => ({ showDebugPanel: !s.showDebugPanel })),
  setShowDebugPanel: (showDebugPanel) => set({ showDebugPanel }),
  setDemandRendering: (demandRendering) => set({ demandRendering }),
  commitTelemetrySnapshot: (telemetrySnapshot) => set({ telemetrySnapshot }),
  clearDowngradeNotice: () => set({ autoDowngradedNotice: null }),
}));
