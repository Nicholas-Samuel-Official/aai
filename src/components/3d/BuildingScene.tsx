import React, { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { SceneLighting } from './SceneLighting';
import { BuildingModel } from './BuildingModel';
import { GridReference } from './GridReference';
import { CameraController } from './CameraController';
import { FirstPersonController } from '../firstperson/FirstPersonController';
import { useBuildingStore } from '../../store/useBuildingStore';
import { useELVStore } from '../../store/useELVStore';
import { useFirstPersonStore } from '../../store/useFirstPersonStore';

export const BuildingScene: React.FC = () => {
  const setSelectedFloorId = useBuildingStore((s) => s.setSelectedFloorId);
  const setSelectedDeviceId = useELVStore((s) => s.setSelectedDeviceId);
  const isPlacementMode = useELVStore((s) => s.isPlacementMode);
  const isWalkthroughActive = useFirstPersonStore((s) => s.isWalkthroughActive);

  return (
    <div className="w-full h-full relative select-none bg-[#080c14]">
      <Canvas
        shadows
        camera={{ position: [55, 45, 65], fov: 45, near: 0.1, far: 500 }}
        gl={{
          antialias: true,
          powerPreference: 'high-performance',
          alpha: false,
        }}
        onPointerMissed={(e) => {
          // Deselect on empty canvas click (unless in active placement or walkthrough mode)
          if (e.type === 'click' && !isPlacementMode && !isWalkthroughActive) {
            setSelectedFloorId(null);
            setSelectedDeviceId(null);
          }
        }}
      >
        <color attach="background" args={['#080c14']} />

        <Suspense fallback={null}>
          <SceneLighting />
          <BuildingModel />
          <GridReference />

          {/* Conditional camera controller: First-person Walkthrough vs 3D Orbit */}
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
