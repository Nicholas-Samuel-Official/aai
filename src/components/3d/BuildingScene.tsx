import React, { Suspense, useState } from 'react';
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
  const [contextLost, setContextLost] = useState(false);

  return (
    <div className="w-full h-full relative select-none bg-[#DCEBF7] touch-none">
      <Canvas
        frameloop="demand"
        dpr={preset.dpr}
        shadows={preset.shadows}
        camera={{ position: [52, 23, 72], fov: 48, near: 0.15, far: 760 }}
        gl={{
          antialias: preset.antialias,
          powerPreference: 'high-performance',
          alpha: false,
        }}
        onCreated={({ gl }) => {
          const dom = gl.domElement;
          dom.addEventListener(
            'webglcontextlost',
            (e) => {
              e.preventDefault();
              setContextLost(true);
            },
            false
          );
          dom.addEventListener(
            'webglcontextrestored',
            () => {
              setContextLost(false);
            },
            false
          );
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
      {contextLost && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-[#DCEBF7]/90 p-6 text-center">
          <div className="bg-[#FBF9F5] border border-[#DDD5C5] rounded-xl p-4 shadow-lg max-w-xs space-y-2">
            <div className="font-display font-bold text-base text-[#13294B] uppercase">
              Restoring 3D View
            </div>
            <p className="text-xs text-[#526075]">
              Mobile graphics context paused while switching apps. Tap below if it does not resume automatically.
            </p>
            <button
              onClick={() => window.location.reload()}
              className="px-3 py-1.5 rounded-lg bg-[#13294B] text-[#FBF9F5] text-xs font-semibold cursor-pointer"
            >
              Reload 3D View
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default BuildingScene;
