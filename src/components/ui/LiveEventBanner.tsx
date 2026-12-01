import React from 'react';
import { AlertTriangle, Box, CheckCircle2, Monitor, RotateCcw } from 'lucide-react';
import { useSimulationStore } from '../../store/useSimulationStore';
import { useELVStore } from '../../store/useELVStore';
import { useBuildingStore } from '../../store/useBuildingStore';
import { useFirstPersonStore } from '../../store/useFirstPersonStore';

/**
 * Plain-English notification strip shown when a simulation event occurs,
 * helping any user immediately understand what happened and what responded.
 */
export const LiveEventBanner: React.FC = () => {
  const events = useSimulationStore((s) => s.events);
  const acknowledgeEvent = useSimulationStore((s) => s.acknowledgeEvent);
  const resetSimulation = useSimulationStore((s) => s.resetSimulation);

  const activeViewMode = useELVStore((s) => s.activeViewMode);
  const setActiveViewMode = useELVStore((s) => s.setActiveViewMode);
  const setSelectedDeviceId = useELVStore((s) => s.setSelectedDeviceId);
  const setSelectedFloorId = useBuildingStore((s) => s.setSelectedFloorId);
  const exitWalkthrough = useFirstPersonStore((s) => s.exitWalkthrough);

  const latest = events[0];
  if (!latest) return null;

  const isCritical = latest.severity === 'CRITICAL';
  const isWarning = latest.severity === 'WARNING';

  return (
    <div
      className={`px-4 py-2 border-b flex flex-wrap items-center justify-between gap-2 text-xs select-none z-20 ${
        isCritical
          ? 'bg-rose-950/90 border-rose-500/60 text-rose-100'
          : isWarning
          ? 'bg-amber-950/90 border-amber-500/60 text-amber-100'
          : 'bg-emerald-950/85 border-emerald-500/50 text-emerald-100'
      }`}
    >
      <div className="flex items-center gap-2.5 min-w-0">
        {isCritical || isWarning ? (
          <AlertTriangle className={`w-4 h-4 shrink-0 ${isCritical ? 'text-rose-400' : 'text-amber-400'}`} />
        ) : (
          <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
        )}
        <div className="min-w-0">
          <span className="font-bold mr-2">
            {isCritical ? 'Active Demo Alarm:' : isWarning ? 'Demo Alert:' : 'Demo Update:'}
          </span>
          <span className="text-slate-100">{latest.message}</span>
        </div>
      </div>

      <div className="flex items-center gap-1.5 shrink-0 font-mono text-[10px]">
        <button
          onClick={() => {
            exitWalkthrough();
            setSelectedFloorId(latest.floorId);
            setSelectedDeviceId(latest.deviceId);
            setActiveViewMode('3d_viewer');
          }}
          className="px-2 py-1 rounded bg-slate-900/90 hover:bg-slate-800 border border-slate-700 text-cyan-300 flex items-center gap-1 cursor-pointer"
        >
          <Box className="w-3 h-3" /> See in 3D
        </button>
        {activeViewMode !== 'dashboard' && (
          <button
            onClick={() => {
              exitWalkthrough();
              setActiveViewMode('dashboard');
            }}
            className="px-2 py-1 rounded bg-slate-900/90 hover:bg-slate-800 border border-slate-700 text-emerald-300 flex items-center gap-1 cursor-pointer"
          >
            <Monitor className="w-3 h-3" /> Dashboard
          </button>
        )}
        {!latest.acknowledged && (
          <button
            onClick={() => acknowledgeEvent(latest.id)}
            className="px-2 py-1 rounded bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold cursor-pointer"
          >
            Acknowledge
          </button>
        )}
        <button
          onClick={resetSimulation}
          className="px-2 py-1 rounded bg-slate-900/90 hover:bg-slate-800 border border-slate-700 text-slate-200 flex items-center gap-1 cursor-pointer"
          title="Clear simulation alerts and restore normal state"
        >
          <RotateCcw className="w-3 h-3" /> Reset
        </button>
      </div>
    </div>
  );
};
