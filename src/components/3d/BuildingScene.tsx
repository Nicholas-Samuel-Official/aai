import React, { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { SceneLighting } from './SceneLighting';
import { BuildingModel } from './BuildingModel';
import { GridReference } from './GridReference';
import { CameraController } from './CameraController';
import { RenderLoopController } from './RenderLoopController';
import { FirstPersonController } from '../firstperson/FirstPersonController';
import { useBuildingStore } from '../../store/useBuildingStore';
import { useELVStore } from '../../store/useELVStore';
import { useFirstPersonStore } from '../../store/useFirstPersonStore';
import { useGraphicsStore, GRAPHICS_PRESETS } from '../../store/useGraphicsStore';

export const BuildingScene: React.FC = () => {
  const setSelectedFloorId = useBuildingStore((s) => s.setSelectedFloorId);
  const setSelectedDeviceId = useELVStore((s) => s.setSelectedDeviceId);
  const isPlacementMode = useELVStore((s) => s.isPlacementMode);
  const isWalkthroughActive = useFirstPersonStore((s) => s.isWalkthroughActive);

  const quality = useGraphicsStore((s) => s.quality);
  const preset = GRAPHICS_PRESETS[quality];

  return (
    <div className="w-full h-full relative select-none bg-[#E6ECF4]">
      <Canvas
        frameloop="demand"
        dpr={preset.dpr}
        shadows={preset.shadows}
        camera={{ position: [55, 45, 65], fov: 45, near: 0.15, far: 450 }}
        gl={{
          antialias: preset.antialias,
          powerPreference: 'high-performance',
          alpha: false,
        }}
        onPointerMissed={(e) => {
          if (e.type === 'click' && !isPlacementMode && !isWalkthroughActive) {
            setSelectedFloorId(null);
            setSelectedDeviceId(null);
          }
        }}
      >
        <color attach="background" args={['#E6ECF4']} />

        <Suspense fallback={null}>
          <RenderLoopController />
          <SceneLighting />
          <BuildingModel />
          <GridReference />

          {isWalkthroughActive ? (
            <FirstPersonController />
          ) : (
            <CameraController />
          )}
        </Suspense>
      </Canvas>
    </div>
  );
};

export default BuildingScene;
