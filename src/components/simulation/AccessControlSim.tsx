import React, { useState } from 'react';
import {
  CreditCard,
  DoorOpen,
  Eye,
  Lock,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  UserCheck,
  WifiOff,
} from 'lucide-react';
import {
  FICTIONAL_DEMO_CARDS,
  useSimulationStore,
} from '../../store/useSimulationStore';
import { useELVStore } from '../../store/useELVStore';
import { useBuildingStore } from '../../store/useBuildingStore';

export const AccessControlSim: React.FC = () => {
  const doors = useSimulationStore((s) => s.doors);
  const events = useSimulationStore((s) => s.events);
  const presentDemoCard = useSimulationStore((s) => s.presentDemoCard);
  const triggerDoorCondition = useSimulationStore((s) => s.triggerDoorCondition);

  const setSelectedDeviceId = useELVStore((s) => s.setSelectedDeviceId);
  const setActiveViewMode = useELVStore((s) => s.setActiveViewMode);
  const setSelectedFloorId = useBuildingStore((s) => s.setSelectedFloorId);

  const [selectedDoorId, setSelectedDoorId] = useState<string>(doors[2]?.doorId || 'D-L2-CCR');
  const [selectedCardId, setSelectedCardId] = useState<string>(FICTIONAL_DEMO_CARDS[0].cardId);

  const activeDoor = doors.find((d) => d.doorId === selectedDoorId) || doors[0];
  const activeCard =
    FICTIONAL_DEMO_CARDS.find((c) => c.cardId === selectedCardId) || FICTIONAL_DEMO_CARDS[0];

  const acsEvents = events.filter((e) => e.system === 'access_control');

  const handleLocateDoor3D = (readerId: string, floorId: any) => {
    setSelectedFloorId(floorId);
    setSelectedDeviceId(readerId);
    setActiveViewMode('3d_viewer');
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left: Door Selector & Card Presentation */}
        <div className="lg:col-span-7 p-4 rounded-xl bg-slate-900/80 border border-blue-500/30 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <div className="flex items-center gap-2 text-blue-400 font-bold text-sm">
              <ShieldCheck className="w-4 h-4" />
              <span>Demo Door &amp; Smartcard Access Simulator</span>
            </div>
            <span className="text-[10px] font-mono text-slate-400">
              Updates 3D Door State &amp; CCR Dashboard
            </span>
          </div>

          {/* 1. Select Demo Door */}
          <div>
            <span className="text-[10px] font-mono uppercase text-slate-400 block mb-1.5">
              1. Select Demonstration Door
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {doors.map((door) => {
                const isSelected = door.doorId === activeDoor.doorId;
                const stateBadgeColor =
                  door.physicalState === 'Forced Open'
                    ? 'bg-rose-950 text-rose-300 border-rose-500/60'
                    : door.physicalState === 'Held Open' || !door.readerOnline || !door.controllerOnline
                    ? 'bg-amber-950 text-amber-300 border-amber-500/60'
                    : door.physicalState !== 'Closed & Locked'
                    ? 'bg-emerald-950 text-emerald-300 border-emerald-500/60'
                    : 'bg-slate-900 text-slate-300 border-slate-700';
                return (
                  <div
                    key={door.doorId}
                    onClick={() => setSelectedDoorId(door.doorId)}
                    className={`p-2.5 rounded-lg border cursor-pointer transition-all ${
                      isSelected
                        ? 'bg-blue-950/60 border-cyan-400'
                        : 'bg-slate-950/80 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs font-bold text-white">
                      <span>{door.doorId}</span>
                      <span className={`px-1.5 py-0.5 rounded text-[9px] font-mono border ${stateBadgeColor}`}>
                        {door.physicalState}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-300 mt-0.5 truncate">{door.name}</div>
                    <div className="text-[9px] font-mono text-slate-500 mt-0.5 flex items-center justify-between">
                      <span>Reader: {door.readerOnline ? 'ON' : 'OFFLINE'} · ACU: {door.controllerOnline ? 'ON' : 'FAULT'}</span>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleLocateDoor3D(door.readerDeviceId, door.floorId);
                        }}
                        className="text-cyan-400 hover:text-cyan-200 flex items-center gap-0.5"
                      >
                        <Eye className="w-3 h-3" /> 3D
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 2. Present Fictional Demo Card */}
          <div className="p-3.5 rounded-xl bg-slate-950/90 border border-slate-800 space-y-3">
            <span className="text-[10px] font-mono uppercase text-slate-400 block">
              2. Present Fictional Demo Card Profile
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
              <select
                value={selectedCardId}
                onChange={(e) => setSelectedCardId(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs font-mono text-slate-100"
              >
                {FICTIONAL_DEMO_CARDS.map((card) => (
                  <option key={card.cardId} value={card.cardId}>
                    {card.cardId} — {card.holderName} [{card.clearance}]
                  </option>
                ))}
              </select>

              <button
                onClick={() => presentDemoCard(activeDoor.doorId, activeCard.cardId)}
                className="py-2 px-4 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-mono font-bold text-xs flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-cyan-500/20"
              >
                <CreditCard className="w-4 h-4" />
                PRESENT DEMO CARD
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between text-[11px] font-mono text-slate-400 pt-1">
              <span>Role: <strong className="text-slate-200">{activeCard.role}</strong></span>
              <span>Required Clearance: <strong className="text-cyan-300">{activeDoor.requiredClearance}</strong></span>
            </div>
          </div>

          {/* 3. Door Fault / Security Condition Controls */}
          <div className="space-y-2">
            <span className="text-[10px] font-mono uppercase text-slate-400 block">
              3. Simulate Door &amp; Controller Conditions ({activeDoor.doorId})
            </span>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => triggerDoorCondition(activeDoor.doorId, 'HELD_OPEN')}
                className="px-2.5 py-1.5 rounded-lg bg-amber-950/80 hover:bg-amber-900 border border-amber-500/50 text-amber-200 text-[10px] font-mono font-bold flex items-center gap-1 cursor-pointer"
              >
                <DoorOpen className="w-3.5 h-3.5" /> Door Held Open
              </button>
              <button
                onClick={() => triggerDoorCondition(activeDoor.doorId, 'FORCED_OPEN')}
                className="px-2.5 py-1.5 rounded-lg bg-rose-950/80 hover:bg-rose-900 border border-rose-500/50 text-rose-200 text-[10px] font-mono font-bold flex items-center gap-1 cursor-pointer"
              >
                <ShieldAlert className="w-3.5 h-3.5" /> Door Forced Open
              </button>
              <button
                onClick={() => triggerDoorCondition(activeDoor.doorId, 'READER_OFFLINE')}
                className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-200 text-[10px] font-mono font-bold flex items-center gap-1 cursor-pointer"
              >
                <WifiOff className="w-3.5 h-3.5" /> Reader Offline
              </button>
              <button
                onClick={() => triggerDoorCondition(activeDoor.doorId, 'CTRL_FAULT')}
                className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-200 text-[10px] font-mono font-bold flex items-center gap-1 cursor-pointer"
              >
                <WifiOff className="w-3.5 h-3.5" /> Controller Comms Fault
              </button>
              <button
                onClick={() => triggerDoorCondition(activeDoor.doorId, 'RESET')}
                className="px-2.5 py-1.5 rounded-lg bg-emerald-950/80 hover:bg-emerald-900 border border-emerald-500/50 text-emerald-200 text-[10px] font-mono font-bold flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Reset Door
              </button>
            </div>
          </div>
        </div>

        {/* Right: Fictional Permissions Table & Door Event History */}
        <div className="lg:col-span-5 space-y-4">
          {/* Fictional Permissions Matrix */}
          <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-bold text-white flex items-center gap-1.5">
                <UserCheck className="w-4 h-4 text-cyan-400" />
                Fictional Demo Permissions Table
              </span>
              <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-slate-950 text-amber-300 border border-amber-500/30">
                FICTIONAL DATA
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-[10px] font-mono text-left border-collapse">
                <thead className="text-slate-400 border-b border-slate-800">
                  <tr>
                    <th className="py-1.5 pr-2">Card / Profile</th>
                    {doors.map((d) => (
                      <th key={d.doorId} className="py-1.5 px-1 text-center">{d.doorId.replace('D-', '')}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {FICTIONAL_DEMO_CARDS.map((card) => (
                    <tr key={card.cardId}>
                      <td className="py-1.5 pr-2 text-slate-200">
                        <div className="font-bold">{card.holderName}</div>
                        <div className="text-[9px] text-slate-500">{card.clearance}</div>
                      </td>
                      {doors.map((d) => {
                        const ok = card.active && card.allowedDoorIds.includes(d.doorId);
                        return (
                          <td key={d.doorId} className="py-1.5 px-1 text-center">
                            {ok ? (
                              <span className="text-emerald-400 font-bold">ALLOW</span>
                            ) : (
                              <span className="text-rose-400/70">DENY</span>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Door Event History */}
          <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-bold text-white flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-blue-400" />
                Door Event History ({acsEvents.length})
              </span>
            </div>
            {acsEvents.length === 0 ? (
              <div className="p-4 text-center text-[11px] font-mono text-slate-500 bg-slate-950/60 rounded-lg">
                No access events recorded yet. Present a demo card or trigger a door condition.
              </div>
            ) : (
              <div className="space-y-1.5 max-h-52 overflow-y-auto">
                {acsEvents.slice(0, 12).map((evt) => (
                  <div
                    key={evt.id}
                    className="p-2 rounded-lg bg-slate-950/90 border border-slate-800 text-[10px] font-mono"
                  >
                    <div className="flex justify-between text-slate-400 mb-0.5">
                      <span
                        className={
                          evt.eventType === 'ACCESS_GRANTED'
                            ? 'text-emerald-400 font-bold'
                            : evt.severity === 'CRITICAL'
                            ? 'text-rose-400 font-bold'
                            : 'text-amber-300 font-bold'
                        }
                      >
                        {evt.eventType}
                      </span>
                      <span>{evt.timestamp}</span>
                    </div>
                    <div className="text-slate-200">{evt.message}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
