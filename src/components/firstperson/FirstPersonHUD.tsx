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
  { label: 'Stairs / Lift', floorId: 'l3_departure', pos: [-13.5, 1.7, 13.0] },
  { label: 'Check-In Hall', floorId: 'l3_departure', pos: [0, 1.7, -11] },
  { label: 'Screening', floorId: 'l3_departure', pos: [0, 1.7, 3] },
  { label: 'Baggage Reclaim', floorId: 'l1_arrival', pos: [0, 1.7, 7] },
  { label: 'VIP Lounge', floorId: 'l4_cip_lounge', pos: [0, 1.7, 0] },
  { label: 'Server Room', floorId: 'l0_basement', pos: [-16, 1.7, -7] },
];

export const FirstPersonHUD: React.FC = () => {
  const isWalkthroughActive = useFirstPersonStore((s) => s.isWalkthroughActive);
  const isPointerLocked = useFirstPersonStore((s) => s.isPointerLocked);
  const isInsideLift = useFirstPersonStore((s) => s.isInsideLift);
  const liftTargetFloorId = useFirstPersonStore((s) => s.liftTargetFloorId);
  const liftStatusText = useFirstPersonStore((s) => s.liftStatusText);
  const playerFloorId = useFirstPersonStore((s) => s.playerFloorId);
  const playerPosition = useFirstPersonStore((s) => s.playerPosition);
  const currentRoomName = useFirstPersonStore((s) => s.currentRoomName);
  const interactiveTargetDevice = useFirstPersonStore((s) => s.interactiveTargetDevice);
  const interactiveTargetType = useFirstPersonStore((s) => s.interactiveTargetType);
  const setPlayerFloor = useFirstPersonStore((s) => s.setPlayerFloor);
  const transitionStairsFloor = useFirstPersonStore((s) => s.transitionStairsFloor);
  const startLiftRide = useFirstPersonStore((s) => s.startLiftRide);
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
          <div className="p-3 rounded-xl bg-[#FBF9F5]/95 border border-[#DDD5C5] text-[#172235] shadow-md flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-[#13294B] border border-[#EAB308] flex items-center justify-center text-[#EAB308] font-display font-bold text-sm">
              L{currentFloor.levelNumber}
            </div>
            <div>
              <div className="font-display font-bold text-base uppercase tracking-wide text-[#13294B]">{currentFloor.name}</div>
              <div className="text-xs text-[#B45309] flex items-center gap-1 font-medium">
                <MapPin className="w-3 h-3" />
                <span>{currentRoomName}</span>
              </div>
            </div>
          </div>

          <div className="p-2.5 rounded-xl bg-[#FBF9F5]/95 border border-[#DDD5C5] shadow-md max-w-xs">
            <div className="text-[11px] font-bold text-[#526075] mb-1.5 flex items-center gap-1">
              <Compass className="w-3 h-3 text-[#13294B]" />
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
                  className="px-2 py-1 rounded-md bg-[#F3EFE6] hover:bg-[#13294B] hover:text-[#FBF9F5] border border-[#DDD5C5] text-[10px] font-semibold text-[#172235] transition-colors cursor-pointer"
                >
                  {spot.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="hidden lg:flex items-center gap-1 p-1.5 bg-[#FBF9F5]/95 border border-[#DDD5C5] rounded-xl shadow-md">
          <span className="text-[11px] font-semibold text-[#526075] px-2 flex items-center gap-1">
            <Layers className="w-3.5 h-3.5 text-[#13294B]" /> Floor:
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
                  ? 'bg-[#13294B] text-[#FBF9F5]'
                  : 'text-[#172235] hover:bg-[#EFE9DD]'
              }`}
            >
              {fl.name}
            </button>
          ))}
        </div>

        <div className="flex flex-col items-end gap-2">
          <div className="p-2.5 rounded-xl bg-[#FBF9F5]/95 border border-[#DDD5C5] shadow-md">
            <div className="text-[10px] font-bold text-[#526075] mb-1 flex items-center justify-between">
              <span>FLOOR MAP</span>
              <span className="text-[#13294B] font-mono">{currentFloor.code}</span>
            </div>
            <div
              className="relative bg-[#F3EFE6] border border-[#DDD5C5] rounded-lg overflow-hidden"
              style={{ width: `${mapW}px`, height: `${mapH}px` }}
            >
              {rooms.map((rm) => {
                const rx = (rm.bounds.xMin + currentFloor.dimensions.width / 2) * scaleX;
                const rz = (rm.bounds.zMin + currentFloor.dimensions.length / 2) * scaleZ;
                const rw = (rm.bounds.xMax - rm.bounds.xMin) * scaleX;
                const rh = (rm.bounds.zMax - rm.bounds.zMin) * scaleZ;
                return (
                  <React.Fragment key={rm.id}>
                    <div
                      className="absolute border border-[#94A3B8] bg-[#E2E8F0]/70"
                      style={{ left: `${rx}px`, top: `${rz}px`, width: `${rw}px`, height: `${rh}px` }}
                    />
                    {/* Doorway Openings on Floor Plan */}
                    {rm.doors.map((d, dIdx) => {
                      const dx = (d.position[0] + currentFloor.dimensions.width / 2) * scaleX;
                      const dz = (d.position[2] + currentFloor.dimensions.length / 2) * scaleZ;
                      const isHoriz = d.rotation === 0;
                      const dw = Math.max(4, d.width * (isHoriz ? scaleX : scaleZ));
                      return (
                        <div
                          key={`${rm.id}-d-${dIdx}`}
                          className="absolute bg-[#FBF9F5] border border-[#D97706]"
                          style={{
                            left: `${dx - (isHoriz ? dw / 2 : 1.5)}px`,
                            top: `${dz - (isHoriz ? 1.5 : dw / 2)}px`,
                            width: `${isHoriz ? dw : 3}px`,
                            height: `${isHoriz ? 3 : dw}px`,
                          }}
                        />
                      );
                    })}
                  </React.Fragment>
                );
              })}
              {/* Lift & Stairwell Core Opening on Floor Plan */}
              <div
                className="absolute bg-[#13294B] border border-[#EAB308] text-[6px] text-[#EAB308] flex items-center justify-center font-mono font-bold"
                style={{
                  left: `${(-22 + currentFloor.dimensions.width / 2) * scaleX}px`,
                  top: `${(8 + currentFloor.dimensions.length / 2) * scaleZ}px`,
                  width: `${4 * scaleX}px`,
                  height: `${4 * scaleZ}px`,
                }}
              >
                L
              </div>
              <div
                className="absolute bg-[#15803D]/25 border border-[#15803D] text-[6px] text-[#15803D] flex items-center justify-center font-mono font-bold"
                style={{
                  left: `${(-15.7 + currentFloor.dimensions.width / 2) * scaleX}px`,
                  top: `${(7 + currentFloor.dimensions.length / 2) * scaleZ}px`,
                  width: `${5.6 * scaleX}px`,
                  height: `${5 * scaleZ}px`,
                }}
              >
                ⇅
              </div>
              <div
                className="absolute w-2.5 h-2.5 -ml-1.25 -mt-1.25 rounded-full bg-[#13294B] border border-[#EAB308]"
                style={{ left: `${playerDotX}px`, top: `${playerDotZ}px` }}
              />
            </div>
          </div>

          <button
            onClick={() => exitWalkthrough()}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#FBF9F5] border border-[#DDD5C5] hover:border-[#13294B] text-xs font-semibold text-[#13294B] shadow-sm cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5 text-[#D97706]" />
            <span>Exit Walkthrough</span>
          </button>
        </div>
      </div>

      <div className="self-center flex items-center justify-center pointer-events-none">
        <div className="w-5 h-5 relative flex items-center justify-center">
          <div className="w-1.5 h-1.5 rounded-full bg-[#13294B]" />
          <div className="absolute w-4 h-px bg-[#13294B]/60" />
          <div className="absolute h-4 w-px bg-[#13294B]/60" />
        </div>
      </div>

      <div className="self-center flex flex-col items-center gap-2 pointer-events-auto">
        {/* Live Mouse-Lock Status Pill */}
        <div
          className={`px-3 py-1 rounded-full text-[11px] font-mono font-semibold border shadow-sm ${
            isPointerLocked
              ? 'bg-[#13294B] border-[#EAB308] text-[#FDE68A]'
              : 'bg-[#FEF3C7] border-[#D97706] text-[#13294B]'
          }`}
        >
          {isPointerLocked
            ? '360° MOUSE LOCKED · Move mouse to look everywhere · Press ESC to unlock'
            : 'Click anywhere in 3D view to LOCK MOUSE (360° look) · Or drag mouse'}
        </div>

        {isInsideLift || liftTargetFloorId ? (
          <div className="px-4 py-3 rounded-xl bg-[#13294B] border-2 border-[#EAB308] text-[#FBF9F5] shadow-xl flex flex-wrap items-center gap-3">
            <div className="text-left">
              <div className="text-[10px] font-mono font-bold text-[#EAB308] uppercase">
                Terminal Lift Cabin · {liftStatusText}
              </div>
              <div className="text-xs text-[#CBD5E1]">
                {liftTargetFloorId
                  ? 'Riding elevator to destination floor...'
                  : 'Press 1–5 (or E = Up, Q = Down, or ESC + Click):'}
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              {FLOORS_DATA.map((fl) => {
                const isHere = fl.id === playerFloorId && !liftTargetFloorId;
                const isDest = fl.id === liftTargetFloorId;
                return (
                  <button
                    key={fl.id}
                    disabled={Boolean(liftTargetFloorId) || isHere}
                    onClick={() => startLiftRide(fl.id)}
                    className={`px-2.5 py-1.5 rounded-lg font-mono text-xs font-bold border transition-colors cursor-pointer ${
                      isDest
                        ? 'bg-[#EAB308] text-[#13294B] border-[#EAB308] animate-pulse'
                        : isHere
                        ? 'bg-white/20 text-[#FDE68A] border-white/30 cursor-default'
                        : 'bg-[#0D1E38] hover:bg-[#EAB308] hover:text-[#13294B] text-[#FBF9F5] border-white/20'
                    }`}
                  >
                    {fl.levelNumber} · {fl.name.split(' ')[0]}
                  </button>
                );
              })}
            </div>
          </div>
        ) : interactiveTargetType === 'lift' ? (
          <div className="px-4 py-2.5 rounded-xl bg-[#FBF9F5] border-2 border-[#13294B] text-[#172235] shadow-lg flex items-center gap-3">
            <span className="flex items-center justify-center px-2.5 h-7 rounded-lg bg-[#13294B] text-[#EAB308] font-display font-bold text-xs">
              LIFT
            </span>
            <div className="text-left">
              <div className="text-[10px] font-bold text-[#B45309] uppercase">
                Airport Passenger Lift (Doors Open)
              </div>
              <div className="text-xs text-[#526075]">
                Walk inside the cabin to ride up or down between all 5 floors
              </div>
            </div>
          </div>
        ) : interactiveTargetType === 'stairs' ? (
          <div className="px-4 py-2.5 rounded-xl bg-[#FBF9F5] border-2 border-[#13294B] text-[#172235] shadow-lg flex items-center gap-3">
            <span className="flex items-center justify-center px-2.5 h-7 rounded-lg bg-[#13294B] text-[#EAB308] font-display font-bold text-xs">
              STAIRS
            </span>
            <div className="text-left">
              <div className="text-[10px] font-bold text-[#B45309] uppercase">
                Terminal Stairwell &amp; Escalator (L{currentFloor.levelNumber}: {currentFloor.name})
              </div>
              <div className="text-xs text-[#526075]">
                Walk up the steps or use <strong>E</strong> (Up) / <strong>Q</strong> (Down)
              </div>
            </div>
            <div className="flex items-center gap-1.5 ml-2">
              {currentFloor.levelNumber < 5 && (
                <button
                  onClick={() => {
                    const idx = FLOORS_DATA.findIndex((f) => f.id === playerFloorId);
                    const up = FLOORS_DATA[idx + 1];
                    if (up) {
                      transitionStairsFloor(up.id, [-13.5, 1.7, 12.2]);
                      setSelectedFloorId(up.id);
                    }
                  }}
                  className="px-2.5 py-1.5 rounded-lg bg-[#13294B] hover:bg-[#0D1E38] text-[#FDE68A] text-xs font-bold cursor-pointer"
                >
                  E · Go Up
                </button>
              )}
              {currentFloor.levelNumber > 1 && (
                <button
                  onClick={() => {
                    const idx = FLOORS_DATA.findIndex((f) => f.id === playerFloorId);
                    const down = FLOORS_DATA[idx - 1];
                    if (down) {
                      transitionStairsFloor(down.id, [-13.5, 1.7, 12.2]);
                      setSelectedFloorId(down.id);
                    }
                  }}
                  className="px-2.5 py-1.5 rounded-lg bg-[#EAB308] hover:bg-[#D97706] text-[#13294B] text-xs font-bold cursor-pointer"
                >
                  Q · Go Down
                </button>
              )}
            </div>
          </div>
        ) : interactiveTargetType === 'control_room_desk' ? (
          <button
            onClick={() => {
              exitWalkthrough();
              setActiveViewMode('dashboard');
            }}
            className="px-4 py-2.5 rounded-xl bg-[#FBF9F5] border-2 border-[#13294B] text-[#172235] shadow-lg flex items-center gap-3 cursor-pointer"
          >
            <span className="flex items-center justify-center w-7 h-7 rounded-lg bg-[#13294B] text-[#EAB308] font-display font-bold text-sm">
              E
            </span>
            <div className="text-left">
              <div className="text-[10px] font-bold text-[#B45309] uppercase">Control Room Desk</div>
              <div className="text-sm font-bold">Press E or Click to Open Main Dashboard</div>
            </div>
            <ChevronRight className="w-5 h-5 text-[#13294B]" />
          </button>
        ) : interactiveTargetDevice ? (
          <div className="px-4 py-2.5 rounded-xl bg-[#FBF9F5] border-2 border-[#13294B] text-[#172235] shadow-lg flex items-center gap-3">
            <span className="flex items-center justify-center w-7 h-7 rounded-lg bg-[#13294B] text-[#EAB308] font-display font-bold text-sm">
              E
            </span>
            <div
              onClick={() => setSelectedDeviceId(interactiveTargetDevice.id)}
              className="text-left cursor-pointer"
            >
              <div className="text-[10px] font-bold text-[#B45309] uppercase">
                Nearby Sensor — Press E or Click to Inspect
              </div>
              <div className="text-sm font-bold">{interactiveTargetDevice.name}</div>
            </div>
            <button
              onClick={() => {
                exitWalkthrough();
                openDeviceInSimulator(interactiveTargetDevice);
              }}
              className="ml-2 px-3 py-1.5 rounded-lg bg-[#13294B] hover:bg-[#0D1E38] text-[#FBF9F5] text-xs font-semibold flex items-center gap-1 cursor-pointer"
            >
              <Sliders className="w-3.5 h-3.5 text-[#EAB308]" />
              <span>Test Sensor</span>
            </button>
          </div>
        ) : (
          <div className="px-4 py-2 rounded-xl bg-[#FBF9F5]/95 border border-[#DDD5C5] shadow-sm text-xs text-[#526075] flex flex-wrap items-center justify-center gap-3">
            <span><strong className="text-[#172235]">Walk:</strong> W A S D (Shift to sprint)</span>
            <span>•</span>
            <span><strong className="text-[#172235]">Look:</strong> Drag mouse (or press L to lock)</span>
            <span>•</span>
            <span><strong className="text-[#172235]">Connections:</strong> Click any sensor or press E</span>
          </div>
        )}
      </div>
    </div>
  );
};
