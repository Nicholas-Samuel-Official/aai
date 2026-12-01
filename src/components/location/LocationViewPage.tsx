import React, { Suspense, lazy } from 'react';
import { Box, Footprints, Layers, Split, Minimize2, Upload } from 'lucide-react';
import { useBuildingStore } from '../../store/useBuildingStore';
import { useELVStore } from '../../store/useELVStore';
import { useFirstPersonStore } from '../../store/useFirstPersonStore';
import { useFloorModelStore } from '../../store/useFloorModelStore';
import { ControlsOverlay } from '../ui/ControlsOverlay';
import { FirstPersonHUD } from '../firstperson/FirstPersonHUD';

const BuildingScene = lazy(() => import('../3d/BuildingScene'));
const LeftSidebar = lazy(() =>
  import('../ui/LeftSidebar').then((m) => ({ default: m.LeftSidebar }))
);
const RightSidebar = lazy(() =>
  import('../ui/RightSidebar').then((m) => ({ default: m.RightSidebar }))
);

export const LocationViewPage: React.FC = () => {
  const isWalkthroughActive = useFirstPersonStore((s) => s.isWalkthroughActive);
  const enterWalkthrough = useFirstPersonStore((s) => s.enterWalkthrough);
  const exitWalkthrough = useFirstPersonStore((s) => s.exitWalkthrough);

  const selectedFloorId = useBuildingStore((s) => s.selectedFloorId);
  const isExploded = useBuildingStore((s) => s.isExploded);
  const toggleExploded = useBuildingStore((s) => s.toggleExploded);
  const selectedDeviceId = useELVStore((s) => s.selectedDeviceId);
  const setFloorManagerOpen = useFloorModelStore((s) => s.setFloorManagerOpen);

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-[#F5F7FA]">
      {/* Clean Location View Toolbar */}
      <div className="bg-white border-b border-[#D8DEE8] px-5 py-2.5 flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-3">
          <Layers className="w-4 h-4 text-[#2563EB]" />
          <div>
            <h2 className="text-sm font-bold text-[#172033]">
              Terminal 3 Location View
            </h2>
            <p className="text-[11px] text-[#64748B]">
              Conceptual 5-level floor layout • Click any floor or sensor to inspect
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center bg-[#F5F7FA] p-1 rounded-lg border border-[#D8DEE8]">
            <button
              onClick={() => exitWalkthrough()}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer ${
                !isWalkthroughActive
                  ? 'bg-[#2563EB] text-white'
                  : 'text-[#172033] hover:bg-white'
              }`}
            >
              <Box className="w-3.5 h-3.5" />
              3D Building Map
            </button>
            <button
              onClick={() => enterWalkthrough(selectedFloorId || 'l3_departure')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer ${
                isWalkthroughActive
                  ? 'bg-[#2563EB] text-white'
                  : 'text-[#172033] hover:bg-white'
              }`}
            >
              <Footprints className="w-3.5 h-3.5" />
              Walk Inside
            </button>
          </div>

          {!isWalkthroughActive && (
            <button
              onClick={toggleExploded}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer ${
                isExploded
                  ? 'bg-[#EFF6FF] border-[#2563EB] text-[#2563EB]'
                  : 'bg-white border-[#D8DEE8] text-[#172033] hover:bg-[#F5F7FA]'
              }`}
            >
              {isExploded ? <Minimize2 className="w-3.5 h-3.5" /> : <Split className="w-3.5 h-3.5" />}
              {isExploded ? 'Stack Floors' : 'Split Floors'}
            </button>
          )}

          <button
            onClick={() => setFloorManagerOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white hover:bg-[#F5F7FA] border border-[#D8DEE8] text-xs font-semibold text-[#172033] cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5 text-[#2563EB]" />
            Import Floor Plan
          </button>
        </div>
      </div>

      {/* Main 3D / Walkthrough Workspace */}
      <div className="flex-1 flex min-h-0 overflow-hidden relative">
        <Suspense
          fallback={
            <div className="flex-1 flex items-center justify-center text-sm font-medium text-[#64748B]">
              Loading 3D Location View...
            </div>
          }
        >
          {!isWalkthroughActive && <LeftSidebar />}
          <section className="flex-1 h-full relative overflow-hidden">
            <BuildingScene />
            {isWalkthroughActive ? <FirstPersonHUD /> : <ControlsOverlay />}
          </section>
          {(!isWalkthroughActive || selectedDeviceId) && <RightSidebar />}
        </Suspense>
      </div>
    </div>
  );
};
