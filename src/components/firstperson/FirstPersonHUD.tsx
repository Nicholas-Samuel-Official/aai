import React from 'react';
import {
  ChevronRight,
  Compass,
  Layers,
  LogOut,
  MapPin,
  Monitor,
  Sliders,
} from 'lucide-react';
import { useFirstPersonStore } from '../../store/useFirstPersonStore';
import { useELVStore } from '../../store/useELVStore';
import { useBuildingStore } from '../../store/useBuildingStore';
import { FLOORS_DATA } from '../../data/floors';
import { FloorId } from '../../types/floor';
import { AIRPORT_ROOMS } from '../../data/rooms';

const QUICK_SPOTS: { label: string; floorId: FloorId; pos: [number, number, number] }[] = [
  { label: 'Control Room', floorId: 'l2_mezzanine', pos: [-12, 1.7, -3.5] },
  { label: 'Check-In Hall', floorId: 'l3_departure', pos: [0, 1.7, -11] },
  { label: 'Screening', floorId: 'l3_departure', pos: [0, 1.7, 3] },
  { label: 'Baggage Reclaim', floorId: 'l1_arrival', pos: [0, 1.7, 7] },
  { label: 'VIP Lounge', floorId: 'l4_cip_lounge', pos: [0, 1.7, 0] },
  { label: 'Server Room', floorId: 'l0_basement', pos: [-16, 1.7, -7] },
];

export const FirstPersonHUD: React.FC = () => {
  const isWalkthroughActive = useFirstPersonStore((s) => s.isWalkthroughActive);
  const playerFloorId = useFirstPersonStore((s) => s.playerFloorId);
  const playerPosition = useFirstPersonStore((s) => s.playerPosition);
  const currentRoomName = useFirstPersonStore((s) => s.currentRoomName);
  const interactiveTargetDevice = useFirstPersonStore((s) => s.interactiveTargetDevice);
  const interactiveTargetType = useFirstPersonStore((s) => s.interactiveTargetType);
  const setPlayerFloor = useFirstPersonStore((s) => s.setPlayerFloor);
  const enterWalkthrough = useFirstPersonStore((s) => s.enterWalkthrough);
  const exitWalkthrough = useFirstPersonStore((s) => s.exitWalkthrough);

  const setActiveViewMode = useELVStore((s) => s.setActiveViewMode);
  const setSelectedDeviceId = useELVStore((s) => s.setSelectedDeviceId);
  const openDeviceInSimulator = useELVStore((s) => s.openDeviceInSimulator);
  const setSelectedFloorId = useBuildingStore((s) => s.setSelectedFloorId);

  if (!isWalkthroughActive) return null;

  const currentFloor = FLOORS_DATA.find((f) => f.id === playerFloorId) || FLOORS_DATA[3];
  const rooms = AIRPORT_ROOMS.filter((r) => r.floorId === playerFloorId);

  const mapW = 160;
  const mapH = 110;
  const scaleX = mapW / currentFloor.dimensions.width;
  const scaleZ = mapH / currentFloor.dimensions.length;

  const playerDotX = mapW / 2 + playerPosition[0] * scaleX;
  const playerDotZ = mapH / 2 + playerPosition[2] * scaleZ;

  return (
    <div className="absolute inset-0 pointer-events-none z-30 select-none overflow-hidden flex flex-col justify-between p-4">
      <div className="flex items-start justify-between gap-3 w-full pointer-events-auto">
        <div className="space-y-2">
          <div className="p-3 rounded-xl bg-white/95 backdrop-blur-md border border-[#D8DEE8] text-[#172033] shadow-md flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-[#EFF6FF] border border-[#BFDBFE] flex items-center justify-center text-[#2563EB] font-bold text-xs">
              L{currentFloor.levelNumber}
            </div>
            <div>
              <div className="font-bold text-sm text-[#172033]">{currentFloor.name}</div>
              <div className="text-xs text-[#2563EB] flex items-center gap-1">
                <MapPin className="w-3 h-3" />
                <span>{currentRoomName}</span>
              </div>
            </div>
          </div>

          <div className="p-2.5 rounded-xl bg-white/95 backdrop-blur-md border border-[#D8DEE8] shadow-md max-w-xs">
            <div className="text-[11px] font-bold text-[#64748B] mb-1.5 flex items-center gap-1">
              <Compass className="w-3 h-3 text-[#2563EB]" />
              <span>Jump to Area:</span>
            </div>
            <div className="flex flex-wrap gap-1">
              {QUICK_SPOTS.map((spot) => (
                <button
                  key={spot.label}
                  onClick={() => {
                    enterWalkthrough(spot.floorId, spot.pos);
                    setSelectedFloorId(spot.floorId);
                  }}
                  className="px-2 py-1 rounded-md bg-[#F5F7FA] hover:bg-[#2563EB] hover:text-white border border-[#D8DEE8] text-[10px] font-semibold text-[#172033] transition-colors cursor-pointer"
                >
                  {spot.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="hidden lg:flex items-center gap-1 p-1.5 bg-white/95 backdrop-blur-md border border-[#D8DEE8] rounded-xl shadow-md">
          <span className="text-[11px] font-semibold text-[#64748B] px-2 flex items-center gap-1">
            <Layers className="w-3.5 h-3.5 text-[#2563EB]" /> Floor:
          </span>
          {FLOORS_DATA.map((fl) => (
            <button
              key={fl.id}
              onClick={() => {
                setPlayerFloor(fl.id);
                setSelectedFloorId(fl.id);
              }}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer ${
                playerFloorId === fl.id
                  ? 'bg-[#2563EB] text-white'
                  : 'text-[#172033] hover:bg-[#F5F7FA]'
              }`}
            >
              {fl.name}
            </button>
          ))}
        </div>

        <div className="flex flex-col items-end gap-2">
          <div className="p-2.5 rounded-xl bg-white/95 backdrop-blur-md border border-[#D8DEE8] shadow-md">
            <div className="text-[10px] font-bold text-[#64748B] mb-1 flex items-center justify-between">
              <span>FLOOR MAP</span>
              <span className="text-[#2563EB]">{currentFloor.code}</span>
            </div>
            <div
              className="relative bg-[#F5F7FA] border border-[#D8DEE8] rounded-lg overflow-hidden"
              style={{ width: `${mapW}px`, height: `${mapH}px` }}
            >
              {rooms.map((rm) => {
                const rx = (rm.bounds.xMin + currentFloor.dimensions.width / 2) * scaleX;
                const rz = (rm.bounds.zMin + currentFloor.dimensions.length / 2) * scaleZ;
                const rw = (rm.bounds.xMax - rm.bounds.xMin) * scaleX;
                const rh = (rm.bounds.zMax - rm.bounds.zMin) * scaleZ;
                return (
                  <div
                    key={rm.id}
                    className="absolute border border-[#93C5FD] bg-[#EFF6FF]"
                    style={{ left: `${rx}px`, top: `${rz}px`, width: `${rw}px`, height: `${rh}px` }}
                  />
                );
              })}
              <div
                className="absolute w-2.5 h-2.5 -ml-1.25 -mt-1.25 rounded-full bg-[#2563EB] border border-white"
                style={{ left: `${playerDotX}px`, top: `${playerDotZ}px` }}
              />
            </div>
          </div>

          <button
            onClick={() => exitWalkthrough()}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-[#D8DEE8] hover:border-[#2563EB] text-xs font-semibold text-[#172033] shadow-sm cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5 text-[#2563EB]" />
            <span>Exit Walkthrough</span>
          </button>
        </div>
      </div>

      <div className="self-center flex items-center justify-center pointer-events-none">
        <div className="w-5 h-5 relative flex items-center justify-center">
          <div className="w-1.5 h-1.5 rounded-full bg-[#2563EB]" />
          <div className="absolute w-4 h-px bg-[#2563EB]/60" />
          <div className="absolute h-4 w-px bg-[#2563EB]/60" />
        </div>
      </div>

      <div className="self-center flex flex-col items-center gap-2 pointer-events-auto">
        {interactiveTargetType === 'control_room_desk' ? (
          <button
            onClick={() => {
              exitWalkthrough();
              setActiveViewMode('dashboard');
            }}
            className="px-4 py-2.5 rounded-xl bg-white border-2 border-[#2563EB] text-[#172033] shadow-lg flex items-center gap-3 cursor-pointer"
          >
            <span className="flex items-center justify-center w-7 h-7 rounded-lg bg-[#2563EB] text-white font-bold text-sm">
              E
            </span>
            <div className="text-left">
              <div className="text-[10px] font-bold text-[#2563EB] uppercase">Control Room Desk</div>
              <div className="text-sm font-bold">Press E or Click to Open Main Dashboard</div>
            </div>
            <ChevronRight className="w-5 h-5 text-[#2563EB]" />
          </button>
        ) : interactiveTargetDevice ? (
          <div className="px-4 py-2.5 rounded-xl bg-white border-2 border-[#2563EB] text-[#172033] shadow-lg flex items-center gap-3">
            <span className="flex items-center justify-center w-7 h-7 rounded-lg bg-[#2563EB] text-white font-bold text-sm">
              E
            </span>
            <div
              onClick={() => setSelectedDeviceId(interactiveTargetDevice.id)}
              className="text-left cursor-pointer"
            >
              <div className="text-[10px] font-bold text-[#2563EB] uppercase">
                Nearby Sensor — Press E or Click to Inspect
              </div>
              <div className="text-sm font-bold">{interactiveTargetDevice.name}</div>
            </div>
            <button
              onClick={() => {
                exitWalkthrough();
                openDeviceInSimulator(interactiveTargetDevice);
              }}
              className="ml-2 px-3 py-1.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold flex items-center gap-1 cursor-pointer"
            >
              <Sliders className="w-3.5 h-3.5" />
              <span>Test Sensor</span>
            </button>
          </div>
        ) : (
          <div className="px-4 py-2 rounded-xl bg-white/95 border border-[#D8DEE8] shadow-sm text-xs text-[#64748B] flex flex-wrap items-center justify-center gap-3">
            <span><strong className="text-[#172033]">Walk:</strong> W A S D</span>
            <span>•</span>
            <span><strong className="text-[#172033]">Look:</strong> Click floor &amp; move mouse (ESC to release)</span>
            <span>•</span>
            <span><strong className="text-[#172033]">Interact:</strong> E key</span>
          </div>
        )}
      </div>
    </div>
  );
};
