import React from 'react';
import {
  Compass,
  Eye,
  LogOut,
  MapPin,
  Sparkles,
  Layers,
  ChevronRight,
  Info,
  Sliders,
} from 'lucide-react';
import { useFirstPersonStore } from '../../store/useFirstPersonStore';
import { useELVStore } from '../../store/useELVStore';
import { useBuildingStore } from '../../store/useBuildingStore';
import { FLOORS_DATA } from '../../data/floors';
import { FloorId } from '../../types/floor';
import { AIRPORT_ROOMS } from '../../data/rooms';

export const FirstPersonHUD: React.FC = () => {
  const isWalkthroughActive = useFirstPersonStore((s) => s.isWalkthroughActive);
  const playerFloorId = useFirstPersonStore((s) => s.playerFloorId);
  const playerPosition = useFirstPersonStore((s) => s.playerPosition);
  const currentRoomName = useFirstPersonStore((s) => s.currentRoomName);
  const interactiveTargetDevice = useFirstPersonStore((s) => s.interactiveTargetDevice);
  const setPlayerFloor = useFirstPersonStore((s) => s.setPlayerFloor);
  const exitWalkthrough = useFirstPersonStore((s) => s.exitWalkthrough);

  const setActiveViewMode = useELVStore((s) => s.setActiveViewMode);
  const setSelectedDeviceId = useELVStore((s) => s.setSelectedDeviceId);
  const selectedDeviceId = useELVStore((s) => s.selectedDeviceId);
  const setSelectedFloorId = useBuildingStore((s) => s.setSelectedFloorId);

  if (!isWalkthroughActive) return null;

  const currentFloor = FLOORS_DATA.find((f) => f.id === playerFloorId) || FLOORS_DATA[3];
  const rooms = AIRPORT_ROOMS.filter((r) => r.floorId === playerFloorId);

  // Minimap scaling
  const mapW = 160;
  const mapH = 110;
  const scaleX = mapW / currentFloor.dimensions.width;
  const scaleZ = mapH / currentFloor.dimensions.length;

  const playerDotX = mapW / 2 + playerPosition[0] * scaleX;
  const playerDotZ = mapH / 2 + playerPosition[2] * scaleZ;

  return (
    <div className="absolute inset-0 pointer-events-none z-30 select-none overflow-hidden flex flex-col justify-between p-4">
      {/* Top Status & Floor Navigation Header */}
      <div className="flex items-start justify-between w-full pointer-events-auto">
        {/* Left: Location Card */}
        <div className="p-3 rounded-xl bg-slate-950/85 backdrop-blur-md border border-cyan-500/40 text-slate-100 shadow-2xl flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-cyan-950 border border-cyan-500/50 flex items-center justify-center text-cyan-400 font-bold text-xs font-mono">
            {currentFloor.code}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-sm text-white">{currentFloor.name}</span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            </div>
            <div className="text-xs text-cyan-300 font-mono flex items-center gap-1">
              <MapPin className="w-3 h-3" />
              <span>{currentRoomName}</span>
            </div>
          </div>
        </div>

        {/* Center: Floor Switcher Quick Buttons */}
        <div className="hidden md:flex items-center gap-1 p-1 bg-slate-950/85 backdrop-blur-md border border-slate-800 rounded-xl shadow-2xl">
          <span className="text-[10px] font-mono text-slate-400 px-2 flex items-center gap-1">
            <Layers className="w-3 h-3 text-cyan-400" /> LEVEL:
          </span>
          {FLOORS_DATA.map((fl) => (
            <button
              key={fl.id}
              onClick={() => {
                setPlayerFloor(fl.id);
                setSelectedFloorId(fl.id);
              }}
              className={`px-2.5 py-1 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer ${
                playerFloorId === fl.id
                  ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
              }`}
            >
              {fl.code}
            </button>
          ))}
        </div>

        {/* Right: Minimap Overlay + Return Button */}
        <div className="flex flex-col items-end gap-2">
          {/* Minimap Card */}
          <div className="p-2 rounded-xl bg-slate-950/90 backdrop-blur-md border border-slate-800 shadow-2xl">
            <div className="text-[10px] font-mono text-slate-400 mb-1 flex items-center justify-between">
              <span>RADAR MINIMAP</span>
              <span className="text-cyan-400">{currentFloor.code}</span>
            </div>
            <div
              className="relative bg-slate-900 border border-slate-700/60 rounded-lg overflow-hidden"
              style={{ width: `${mapW}px`, height: `${mapH}px` }}
            >
              {/* Room partition boxes in minimap */}
              {rooms.map((rm) => {
                const rx = (rm.bounds.xMin + currentFloor.dimensions.width / 2) * scaleX;
                const rz = (rm.bounds.zMin + currentFloor.dimensions.length / 2) * scaleZ;
                const rw = (rm.bounds.xMax - rm.bounds.xMin) * scaleX;
                const rh = (rm.bounds.zMax - rm.bounds.zMin) * scaleZ;
                return (
                  <div
                    key={rm.id}
                    className="absolute border border-cyan-500/20 bg-cyan-950/15"
                    style={{ left: `${rx}px`, top: `${rz}px`, width: `${rw}px`, height: `${rh}px` }}
                  />
                );
              })}

              {/* Player Position Dot */}
              <div
                className="absolute w-2.5 h-2.5 -ml-1.25 -mt-1.25 rounded-full bg-cyan-400 border border-white shadow-[0_0_8px_#00f2fe]"
                style={{ left: `${playerDotX}px`, top: `${playerDotZ}px` }}
              />
            </div>
          </div>

          {/* Return to 3D Overview Button */}
          <button
            onClick={() => {
              exitWalkthrough();
              setActiveViewMode('3d_viewer');
            }}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-900/90 border border-slate-700 hover:border-cyan-400 text-xs font-mono font-bold text-slate-200 hover:text-white transition-all shadow-xl cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5 text-cyan-400" />
            <span>EXIT WALKTHROUGH</span>
          </button>
        </div>
      </div>

      {/* Center Screen Crosshair Reticle */}
      <div className="self-center flex items-center justify-center pointer-events-none">
        <div className="w-5 h-5 relative flex items-center justify-center">
          <div className="w-1.5 h-1.5 rounded-full bg-cyan-400/80 shadow-[0_0_6px_#00f2fe]" />
          <div className="absolute w-4 h-px bg-cyan-400/50" />
          <div className="absolute h-4 w-px bg-cyan-400/50" />
        </div>
      </div>

      {/* Bottom Center: Interactive Device Prompt / Instructions */}
      <div className="self-center flex flex-col items-center gap-2 pointer-events-auto">
        {interactiveTargetDevice ? (
          <div
            onClick={() => setSelectedDeviceId(interactiveTargetDevice.id)}
            className="group px-4 py-2.5 rounded-xl bg-cyan-950/95 border-2 border-cyan-400 text-slate-100 shadow-2xl flex items-center gap-3 cursor-pointer animate-bounce hover:scale-105 transition-all"
          >
            <span className="flex items-center justify-center w-7 h-7 rounded-lg bg-cyan-400 text-slate-950 font-black text-sm font-mono shadow-md">
              E
            </span>
            <div className="flex flex-col text-left">
              <span className="text-[10px] font-mono uppercase text-cyan-300 font-bold">
                PRESS E TO INSPECT EQUIPMENT
              </span>
              <span className="text-sm font-bold text-white">
                {interactiveTargetDevice.name} ({interactiveTargetDevice.id})
              </span>
            </div>
            <ChevronRight className="w-5 h-5 text-cyan-400 group-hover:translate-x-1 transition-transform" />
          </div>
        ) : (
          <div className="px-3 py-1.5 rounded-lg bg-slate-950/70 border border-slate-800 text-[11px] font-mono text-slate-400 flex items-center gap-3">
            <span>Click canvas to lock mouse look</span>
            <span>•</span>
            <span>WASD to move</span>
            <span>•</span>
            <span>SHIFT to sprint</span>
            <span>•</span>
            <span>ESC to release</span>
          </div>
        )}
      </div>
    </div>
  );
};
