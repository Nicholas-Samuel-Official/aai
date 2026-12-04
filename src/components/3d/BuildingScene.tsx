import React, { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { SceneLighting } from './SceneLighting';
import { BuildingModel } from './BuildingModel';
import { GridReference } from './GridReference';
import { CameraController } from './CameraController';
import { RenderLoopController } from './RenderLoopController';
import { AirportSkyAndGround } from './AirportSkyAndGround';
import { AirportExterior3D } from './AirportExterior3D';
import { AirportFlights3D } from './AirportFlights3D';
import { FirstPersonController } from '../firstperson/FirstPersonController';
import { useBuildingStore } from '../../store/useBuildingStore';
import { useELVStore } from '../../store/useELVStore';
import { useFirstPersonStore } from '../../store/useFirstPersonStore';
import { useGraphicsStore, GRAPHICS_PRESETS } from '../../store/useGraphicsStore';

export const BuildingScene: React.FC = () => {
  const isExteriorView = useBuildingStore((s) => s.isExteriorView);
  const showFlights = useBuildingStore((s) => s.showFlights);
  const setSelectedFloorId = useBuildingStore((s) => s.setSelectedFloorId);
  const enterTerminalInterior = useBuildingStore((s) => s.enterTerminalInterior);
  const setSelectedDeviceId = useELVStore((s) => s.setSelectedDeviceId);
  const isPlacementMode = useELVStore((s) => s.isPlacementMode);
  const isWalkthroughActive = useFirstPersonStore((s) => s.isWalkthroughActive);

  const quality = useGraphicsStore((s) => s.quality);
  const preset = GRAPHICS_PRESETS[quality];

  return (
    <div className="w-full h-full relative select-none bg-[#DCEBF7]">
      <Canvas
        frameloop="demand"
        dpr={preset.dpr}
        shadows={preset.shadows}
        camera={{ position: [52, 23, 72], fov: 44, near: 0.15, far: 760 }}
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
        <color attach="background" args={['#DCEBF7']} />

        <Suspense fallback={null}>
          <RenderLoopController />
          <SceneLighting />
          <AirportSkyAndGround />
          {showFlights && <AirportFlights3D />}

          <AirportExterior3D
            showShell={isExteriorView && !isWalkthroughActive}
            showRoofOnly={isWalkthroughActive}
            onClickTerminal={() => enterTerminalInterior(null)}
          />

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
