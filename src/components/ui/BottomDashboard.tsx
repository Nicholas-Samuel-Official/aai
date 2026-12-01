import React from 'react';
import {
  Layers,
  Cpu,
  CheckCircle,
  AlertTriangle,
  Gauge,
} from 'lucide-react';
import { useBuildingStore } from '../../store/useBuildingStore';
import { useELVStore } from '../../store/useELVStore';
import { useSimulationStore } from '../../store/useSimulationStore';
import { useGraphicsStore } from '../../store/useGraphicsStore';
import { FLOORS_DATA } from '../../data/floors';

export const BottomDashboard: React.FC = () => {
  const floorVisibility = useBuildingStore((s) => s.floorVisibility);
  const devices = useELVStore((s) => s.devices);
  const activeViewMode = useELVStore((s) => s.activeViewMode);
  const setActiveViewMode = useELVStore((s) => s.setActiveViewMode);

  const activeAlarmCount = useSimulationStore((s) => s.activeAlarmCount);
  const activeFaultCount = useSimulationStore((s) => s.activeFaultCount);

  const quality = useGraphicsStore((s) => s.quality);
  const toggleDebugPanel = useGraphicsStore((s) => s.toggleDebugPanel);

  const visibleCount = FLOORS_DATA.filter((f) => floorVisibility[f.id]).length;
  const totalDevices = devices.length;

  return (
    <footer className="h-14 bg-[#0a0f1d]/95 backdrop-blur-md border-t border-slate-800/80 px-4 sm:px-5 flex items-center justify-between z-30 select-none text-xs">
      <div className="flex items-center gap-4 sm:gap-6">
        <div className="flex items-center gap-2 text-slate-300">
          <Layers className="w-4 h-4 text-cyan-400" />
          <span>
            <strong className="text-white">{visibleCount} of 5</strong> Floors Visible
          </span>
        </div>

        <div className="h-4 w-px bg-slate-800 hidden sm:block" />

        <div className="hidden sm:flex items-center gap-2 text-slate-300">
          <Cpu className="w-4 h-4 text-blue-400" />
          <span>
            <strong className="text-white">{totalDevices}</strong> Demo Sensors &amp; Devices
          </span>
        </div>
      </div>

      {/* Persistent Friendly Status + Demo Indicator */}
      <div className="flex items-center gap-3">
        <div className="hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-950/45 border border-amber-500/40 text-amber-200 text-[11px] font-mono">
          <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
          <span>SIMULATION ONLY — NOT CONNECTED TO LIVE AIRPORT EQUIPMENT</span>
        </div>

        {activeViewMode === 'location_view' && (
          <button
            onClick={toggleDebugPanel}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-[11px] font-semibold text-cyan-300 cursor-pointer"
            title="Adjust 3D quality & view FPS"
          >
            <Gauge className="w-3.5 h-3.5" />
            <span className="capitalize">{quality} Quality</span>
          </button>
        )}

        <button
          onClick={() => setActiveViewMode('control_room')}
          className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold border cursor-pointer ${
            activeAlarmCount > 0
              ? 'bg-rose-950 border-rose-500/70 text-rose-200'
              : activeFaultCount > 0
              ? 'bg-amber-950 border-amber-500/70 text-amber-200'
              : 'bg-emerald-950/70 border-emerald-500/40 text-emerald-300'
          }`}
        >
          {activeAlarmCount > 0 ? (
            <span>{activeAlarmCount} Active Alarm{activeAlarmCount > 1 ? 's' : ''}</span>
          ) : activeFaultCount > 0 ? (
            <span>{activeFaultCount} Active Alert{activeFaultCount > 1 ? 's' : ''}</span>
          ) : (
            <>
              <CheckCircle className="w-3.5 h-3.5" />
              <span>All Systems Normal</span>
            </>
          )}
        </button>
      </div>
    </footer>
  );
};
