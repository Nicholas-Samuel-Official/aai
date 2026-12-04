import React, { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { livePerfTelemetryRef, useGraphicsStore } from '../../store/useGraphicsStore';
import { useBuildingStore } from '../../store/useBuildingStore';
import { useFirstPersonStore } from '../../store/useFirstPersonStore';
import { useSimulationStore } from '../../store/useSimulationStore';
import { useELVStore } from '../../store/useELVStore';

/**
 * Demand-based rendering coordinator + lightweight FPS & WebGL telemetry monitor.
 * Keeps frameloop="demand" during static overview and triggers continuous invalidate()
 * only during walkthrough, auto-rotate, explosion transition, or active alarms.
 */
export const RenderLoopController: React.FC = () => {
  const { gl, invalidate } = useThree();

  const demandRendering = useGraphicsStore((s) => s.demandRendering);
  const autoRotate = useBuildingStore((s) => s.autoRotate);
  const isExteriorView = useBuildingStore((s) => s.isExteriorView);
  const showFlights = useBuildingStore((s) => s.showFlights);
  const isWalkthroughActive = useFirstPersonStore((s) => s.isWalkthroughActive);
  const activeAlarmCount = useSimulationStore((s) => s.activeAlarmCount);
  const selectedDeviceId = useELVStore((s) => s.selectedDeviceId);

  const frameCountRef = useRef(0);
  const lastSampleTimeRef = useRef(performance.now());
  const lowFpsStreakRef = useRef(0);

  // Invalidate canvas whenever key scene states mutate
  const selectedFloorId = useBuildingStore((s) => s.selectedFloorId);
  const isExploded = useBuildingStore((s) => s.isExploded);
  const explosionMultiplier = useBuildingStore((s) => s.explosionMultiplier);
  const floorVisibility = useBuildingStore((s) => s.floorVisibility);
  const wireframeMode = useBuildingStore((s) => s.wireframeMode);
  const showGrid = useBuildingStore((s) => s.showGrid);
  const showColumns = useBuildingStore((s) => s.showColumns);
  const showPartitions = useBuildingStore((s) => s.showPartitions);
  const showCeiling = useBuildingStore((s) => s.showCeiling);
  const transparentWalls = useBuildingStore((s) => s.transparentWalls);
  const cameraPreset = useBuildingStore((s) => s.cameraPreset);
  const simTick = useSimulationStore((s) => s.simTick);

  useEffect(() => {
    invalidate();
  }, [
    invalidate,
    selectedFloorId,
    isExteriorView,
    showFlights,
    isExploded,
    explosionMultiplier,
    floorVisibility,
    wireframeMode,
    showGrid,
    showColumns,
    showPartitions,
    showCeiling,
    transparentWalls,
    cameraPreset,
    simTick,
    activeAlarmCount,
    selectedDeviceId,
  ]);

  const needsContinuous =
    !demandRendering || isWalkthroughActive || autoRotate || activeAlarmCount > 0 || showFlights || Boolean(selectedDeviceId);

  useFrame(() => {
    if (needsContinuous) {
      invalidate();
    }

    frameCountRef.current += 1;
    const now = performance.now();
    const elapsed = now - lastSampleTimeRef.current;

    if (elapsed >= 1000) {
      const fps = Math.round((frameCountRef.current * 1000) / elapsed);
      const frameTimeMs = Number((elapsed / Math.max(1, frameCountRef.current)).toFixed(1));
      const snap = {
        fps: needsContinuous ? fps : Math.max(fps, 60),
        frameTimeMs: needsContinuous ? frameTimeMs : 16.6,
        drawCalls: gl.info.render.calls,
        triangles: gl.info.render.triangles,
        geometries: gl.info.memory.geometries,
        textures: gl.info.memory.textures,
        renderMode: needsContinuous ? ('continuous' as const) : ('demand' as const),
      };
      livePerfTelemetryRef.current = snap;

      const gfx = useGraphicsStore.getState();
      if (gfx.showDebugPanel) {
        gfx.commitTelemetrySnapshot(snap);
      }

      // Automatic quality fallback when continuous FPS drops below 28
      if (needsContinuous && gfx.autoAdjustQuality && fps > 0 && fps < 28) {
        lowFpsStreakRef.current += 1;
        if (lowFpsStreakRef.current >= 2) {
          lowFpsStreakRef.current = 0;
          if (gfx.quality === 'high') {
            useGraphicsStore.setState({
              quality: 'medium',
              autoDowngradedNotice: `Auto-adjusted quality to Medium (${fps} FPS detected)`,
            });
          } else if (gfx.quality === 'medium') {
            useGraphicsStore.setState({
              quality: 'low',
              autoDowngradedNotice: `Auto-adjusted quality to Low (${fps} FPS detected)`,
            });
          }
        }
      } else {
        lowFpsStreakRef.current = 0;
      }

      frameCountRef.current = 0;
      lastSampleTimeRef.current = now;
    }
  });

  return null;
};
