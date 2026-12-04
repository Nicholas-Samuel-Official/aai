import React, { Suspense, lazy, useEffect, useState } from 'react';
import {
  ArrowRight,
  Building2,
  DoorOpen,
  Footprints,
  Info,
  Layers,
  Minimize2,
  Plane,
  SlidersHorizontal,
  Split,
  Upload,
} from 'lucide-react';
import { useBuildingStore } from '../../store/useBuildingStore';
import { useELVStore } from '../../store/useELVStore';
import { useFirstPersonStore } from '../../store/useFirstPersonStore';
import { useFloorModelStore } from '../../store/useFloorModelStore';
import { FLOORS_DATA } from '../../data/floors';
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

  const isExteriorView = useBuildingStore((s) => s.isExteriorView);
  const showFlights = useBuildingStore((s) => s.showFlights);
  const toggleFlights = useBuildingStore((s) => s.toggleFlights);
  const enterTerminalInterior = useBuildingStore((s) => s.enterTerminalInterior);
  const returnToExteriorAirport = useBuildingStore((s) => s.returnToExteriorAirport);

  const selectedFloorId = useBuildingStore((s) => s.selectedFloorId);
  const isExploded = useBuildingStore((s) => s.isExploded);
  const toggleExploded = useBuildingStore((s) => s.toggleExploded);
  const selectedDeviceId = useELVStore((s) => s.selectedDeviceId);
  const setFloorManagerOpen = useFloorModelStore((s) => s.setFloorManagerOpen);

  const inExteriorGateway = isExteriorView && !isWalkthroughActive;

  const [mobileFloorsOpen, setMobileFloorsOpen] = useState(false);
  const [mobileInspectorOpen, setMobileInspectorOpen] = useState(false);

  // Auto-open inspector bottom sheet on phones/tablets when a sensor is tapped in 3D or Walkthrough
  useEffect(() => {
    if (selectedDeviceId && typeof window !== 'undefined' && window.innerWidth < 1024) {
      setMobileInspectorOpen(true);
    }
  }, [selectedDeviceId]);

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-[#EFE9DC]">
      {/* Airport Wayfinding Toolbar */}
      <div className="bg-[#FBF9F5] border-b border-[#DDD5C5] px-3 sm:px-5 py-2 sm:py-2.5 flex flex-wrap items-center justify-between gap-2 sm:gap-3 shrink-0">
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
          <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-[#13294B] text-[#EAB308] flex items-center justify-center shrink-0">
            <Building2 className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <h2 className="font-display text-sm sm:text-base font-bold text-[#13294B] uppercase tracking-wide leading-tight truncate">
              {inExteriorGateway
                ? 'Terminal 3 Outer Airport'
                : isWalkthroughActive
                ? 'Terminal 3 Walkthrough'
                : 'Terminal 3 · 5-Level View'}
            </h2>
            <p className="hidden sm:block text-[11px] text-[#526075]">
              {inExteriorGateway
                ? 'Orbit the wavy-roof terminal, watch live flights, or click the terminal to go inside'
                : 'Inspect all 5 airport levels, click any sensor, or walk through the concourse'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 w-full sm:w-auto overflow-x-auto pb-0.5 sm:pb-0">
          {/* 3-Step Primary Airport Exploration Switcher */}
          <div className="flex items-center bg-[#EFE9DD] p-0.5 sm:p-1 rounded-lg border border-[#DDD5C5] shrink-0">
            <button
              onClick={() => {
                exitWalkthrough();
                returnToExteriorAirport();
                setMobileFloorsOpen(false);
                setMobileInspectorOpen(false);
              }}
              className={`flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-md text-[11px] sm:text-xs font-semibold cursor-pointer transition-colors whitespace-nowrap ${
                inExteriorGateway
                  ? 'bg-[#13294B] text-[#FBF9F5] shadow-sm'
                  : 'text-[#172235] hover:bg-[#FBF9F5]'
              }`}
            >
              <Building2 className="w-3.5 h-3.5 text-[#EAB308]" />
              <span>Outer</span>
            </button>
            <button
              onClick={() => {
                exitWalkthrough();
                enterTerminalInterior(selectedFloorId);
              }}
              className={`flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-md text-[11px] sm:text-xs font-semibold cursor-pointer transition-colors whitespace-nowrap ${
                !isExteriorView && !isWalkthroughActive
                  ? 'bg-[#13294B] text-[#FBF9F5] shadow-sm'
                  : 'text-[#172235] hover:bg-[#FBF9F5]'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>5 Floors</span>
            </button>
            <button
              onClick={() => {
                setMobileFloorsOpen(false);
                setMobileInspectorOpen(false);
                enterWalkthrough(selectedFloorId || 'l3_departure');
              }}
              className={`flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-md text-[11px] sm:text-xs font-semibold cursor-pointer transition-colors whitespace-nowrap ${
                isWalkthroughActive
                  ? 'bg-[#13294B] text-[#FBF9F5] shadow-sm'
                  : 'text-[#172235] hover:bg-[#FBF9F5]'
              }`}
            >
              <Footprints className="w-3.5 h-3.5" />
              <span>Walk</span>
            </button>
          </div>

          {/* Mobile Drawer Triggers inside 5-Floor View */}
          {!isWalkthroughActive && !inExteriorGateway && (
            <>
              <button
                onClick={() => setMobileFloorsOpen(true)}
                className="lg:hidden flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#FBF9F5] border border-[#DDD5C5] text-[11px] font-semibold text-[#13294B] cursor-pointer whitespace-nowrap shrink-0"
              >
                <SlidersHorizontal className="w-3.5 h-3.5 text-[#D97706]" />
                <span>Floors</span>
              </button>
              <button
                onClick={() => setMobileInspectorOpen(true)}
                className="lg:hidden flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#FBF9F5] border border-[#DDD5C5] text-[11px] font-semibold text-[#13294B] cursor-pointer whitespace-nowrap shrink-0"
              >
                <Info className="w-3.5 h-3.5 text-[#13294B]" />
                <span>Details</span>
              </button>
            </>
          )}

          <button
            onClick={toggleFlights}
            className={`flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg border text-[11px] sm:text-xs font-semibold cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
              showFlights
                ? 'bg-[#FEF3C7] border-[#EAB308] text-[#92400E]'
                : 'bg-[#FBF9F5] border-[#DDD5C5] text-[#526075] hover:bg-[#EFE9DD]'
            }`}
            title="Toggle Live Airfield Flights"
          >
            <Plane className="w-3.5 h-3.5" />
            <span>{showFlights ? 'Flights' : 'Flights Off'}</span>
          </button>

          {!isWalkthroughActive && (
            <button
              onClick={toggleExploded}
              className={`flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg border text-[11px] sm:text-xs font-semibold cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
                isExploded
                  ? 'bg-[#13294B] border-[#13294B] text-[#FDE68A]'
                  : 'bg-[#FBF9F5] border-[#DDD5C5] text-[#172235] hover:bg-[#EFE9DD]'
              }`}
            >
              {isExploded ? <Minimize2 className="w-3.5 h-3.5" /> : <Split className="w-3.5 h-3.5" />}
              <span>{isExploded ? 'Stack' : 'Split'}</span>
            </button>
          )}

          {!inExteriorGateway && (
            <button
              onClick={() => setFloorManagerOpen(true)}
              className="flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg bg-[#FBF9F5] hover:bg-[#EFE9DD] border border-[#DDD5C5] text-[11px] sm:text-xs font-semibold text-[#172235] cursor-pointer whitespace-nowrap shrink-0"
            >
              <Upload className="w-3.5 h-3.5 text-[#13294B]" />
              <span className="hidden sm:inline">Import Floor Plan</span>
              <span className="sm:hidden">Plan</span>
            </button>
          )}
        </div>
      </div>

      {/* Main 3D Airport / Walkthrough Workspace */}
      <div className="flex-1 flex min-h-0 overflow-hidden relative">
        <Suspense
          fallback={
            <div className="flex-1 flex items-center justify-center text-sm font-medium text-[#526075]">
              Loading Chennai Airport Terminal 3...
            </div>
          }
        >
          {!isWalkthroughActive && !inExteriorGateway && (
            <LeftSidebar
              mobileOpen={mobileFloorsOpen}
              onCloseMobile={() => setMobileFloorsOpen(false)}
            />
          )}

          <section className="flex-1 h-full relative overflow-hidden">
            <BuildingScene />

            {/* Clean Architectural Wayfinding Card when Viewing Outer Airport */}
            {inExteriorGateway && (
              <div className="absolute inset-0 pointer-events-none p-3 sm:p-5 flex flex-col justify-between z-10">
                <div className="flex flex-wrap items-start justify-between gap-2 sm:gap-3">
                  <div className="pointer-events-auto bg-[#FBF9F5]/95 border border-[#DDD5C5] border-l-4 border-l-[#EAB308] rounded-xl px-3 py-2 sm:px-4 sm:py-3 shadow-md max-w-[290px] sm:max-w-md">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded bg-[#13294B] text-[#EAB308] font-display font-bold text-[10px] sm:text-[11px] tracking-wider uppercase">
                        Chennai Airport · MAA
                      </span>
                      <span className="text-[10px] sm:text-[11px] font-mono text-[#526075]">
                        RWY 07/25 ACTIVE
                      </span>
                    </div>
                    <h3 className="font-display text-base sm:text-xl font-extrabold text-[#13294B] uppercase tracking-wide mt-1">
                      Terminal 3 Integrated Complex
                    </h3>
                    <p className="hidden sm:block text-xs text-[#526075] mt-0.5 leading-relaxed">
                      Click the terminal building or use the controls below to step inside all 5 levels, inspect sensors, or walk the concourse.
                    </p>
                  </div>
                </div>

                {/* Bottom Interactive Terminal Entry Bar */}
                <div className="pointer-events-auto self-center w-full max-w-3xl bg-[#FBF9F5]/95 border border-[#DDD5C5] rounded-2xl p-2.5 sm:p-3.5 shadow-lg space-y-2 sm:space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 w-full sm:w-auto">
                      <button
                        onClick={() => enterTerminalInterior(null)}
                        className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl bg-[#13294B] hover:bg-[#0D1E38] text-[#FBF9F5] text-xs sm:text-sm font-semibold shadow-sm transition-colors cursor-pointer"
                      >
                        <DoorOpen className="w-4 h-4 text-[#EAB308] shrink-0" />
                        <span>Go Inside</span>
                        <ArrowRight className="w-3.5 h-3.5 text-[#EAB308] hidden sm:inline" />
                      </button>

                      <button
                        onClick={() => enterWalkthrough('l3_departure')}
                        className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl bg-[#EAB308] hover:bg-[#D97706] text-[#13294B] text-xs sm:text-sm font-bold shadow-sm transition-colors cursor-pointer"
                      >
                        <Footprints className="w-4 h-4 shrink-0" />
                        <span>Walk Concourse</span>
                      </button>
                    </div>

                    <span className="text-xs font-mono text-[#526075] hidden sm:inline">
                      Drag to orbit · Scroll to zoom
                    </span>
                  </div>

                  {/* Direct Floor Entry Gate Buttons */}
                  <div className="flex items-center gap-1.5 pt-1.5 sm:pt-2 border-t border-[#E5DEC9] overflow-x-auto pb-0.5 sm:flex-wrap sm:pb-0">
                    <span className="text-[10px] sm:text-[11px] font-display font-bold uppercase tracking-wider text-[#526075] mr-1 shrink-0">
                      Level:
                    </span>
                    {FLOORS_DATA.map((floor) => (
                      <button
                        key={floor.id}
                        onClick={() => enterTerminalInterior(floor.id)}
                        className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#F3EFE6] hover:bg-[#13294B] hover:text-[#FBF9F5] border border-[#DDD5C5] text-[11px] sm:text-xs font-semibold text-[#172235] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                      >
                        <span className="font-mono text-[10px] font-bold text-[#D97706]">
                          L{floor.levelNumber}
                        </span>
                        <span>{floor.name}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {isWalkthroughActive ? (
              <FirstPersonHUD />
            ) : !inExteriorGateway ? (
              <ControlsOverlay />
            ) : null}
          </section>

          {!inExteriorGateway && (!isWalkthroughActive || selectedDeviceId) && (
            <RightSidebar
              mobileOpen={mobileInspectorOpen}
              onCloseMobile={() => setMobileInspectorOpen(false)}
            />
          )}
        </Suspense>
      </div>
    </div>
  );
};
