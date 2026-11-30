import React from 'react';
import {
  Layers,
  Cpu,
  CheckCircle,
  RotateCcw,
  Compass,
  Gauge,
} from 'lucide-react';
import { useBuildingStore } from '../../store/useBuildingStore';
import { useELVStore } from '../../store/useELVStore';
import { FLOORS_DATA } from '../../data/floors';

export const BottomDashboard: React.FC = () => {
  const floorVisibility = useBuildingStore((s) => s.floorVisibility);
  const resetView = useBuildingStore((s) => s.resetView);
  const autoRotate = useBuildingStore((s) => s.autoRotate);
  const toggleAutoRotate = useBuildingStore((s) => s.toggleAutoRotate);

  const devices = useELVStore((s) => s.devices);

  const visibleCount = FLOORS_DATA.filter((f) => floorVisibility[f.id]).length;

  // Dynamic calculations from ELV Store (never hardcoded)
  const totalDevices = devices.length;
  const installedCount = devices.filter((d) => d.installationStatus !== 'Not Installed').length;
  const commissionedCount = devices.filter((d) => d.installationStatus === 'Commissioned').length;
  const commissioningPercent =
    totalDevices > 0 ? Math.round((commissionedCount / totalDevices) * 100) : 0;

  return (
    <footer className="h-18 bg-[#0a0f1d]/95 backdrop-blur-md border-t border-slate-800/80 px-5 flex items-center justify-between z-30 select-none">
      {/* 4 Core Engineering KPI Cards */}
      <div className="flex items-center gap-3 sm:gap-6">
        {/* KPI 1: Total Levels */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-cyan-950/70 border border-cyan-800/50 flex items-center justify-center text-cyan-400">
            <Layers className="w-5 h-5" />
          </div>
          <div className="flex flex-col">
            <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 font-semibold">
              Total Levels
            </span>
            <div className="flex items-baseline gap-1.5">
              <span className="text-xl font-bold font-mono text-white">5</span>
              <span className="text-[11px] font-mono text-cyan-400">
                ({visibleCount}/5 active)
              </span>
            </div>
          </div>
        </div>

        <div className="h-8 w-px bg-slate-800 hidden sm:block" />

        {/* KPI 2: Total ELV Components (Dynamically Calculated) */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-blue-950/70 border border-blue-800/50 flex items-center justify-center text-blue-400">
            <Cpu className="w-5 h-5" />
          </div>
          <div className="flex flex-col">
            <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 font-semibold">
              Total ELV Components
            </span>
            <div className="flex items-baseline gap-1.5">
              <span className="text-xl font-bold font-mono text-white">
                {totalDevices}
              </span>
              <span className="text-[10px] font-mono text-cyan-400">
                Live Assets
              </span>
            </div>
          </div>
        </div>

        <div className="h-8 w-px bg-slate-800 hidden md:block" />

        {/* KPI 3: Installed Devices (Dynamically Calculated) */}
        <div className="flex items-center gap-3 hidden md:flex">
          <div className="w-10 h-10 rounded-lg bg-emerald-950/70 border border-emerald-800/50 flex items-center justify-center text-emerald-400">
            <CheckCircle className="w-5 h-5" />
          </div>
          <div className="flex flex-col">
            <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 font-semibold">
              Installed Devices
            </span>
            <div className="flex items-baseline gap-1.5">
              <span className="text-xl font-bold font-mono text-white">
                {installedCount}
              </span>
              <span className="text-[10px] font-mono text-emerald-400">
                ({totalDevices > 0 ? Math.round((installedCount / totalDevices) * 100) : 0}%)
              </span>
            </div>
          </div>
        </div>

        <div className="h-8 w-px bg-slate-800 hidden lg:block" />

        {/* KPI 4: Commissioning Progress (Dynamically Calculated) */}
        <div className="flex items-center gap-3 hidden lg:flex">
          <div className="w-10 h-10 rounded-lg bg-amber-950/70 border border-amber-800/50 flex items-center justify-center text-amber-400">
            <Gauge className="w-5 h-5" />
          </div>
          <div className="flex flex-col">
            <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 font-semibold">
              Commissioning Progress
            </span>
            <div className="flex items-center gap-2.5">
              <span className="text-xl font-bold font-mono text-amber-300">
                {commissioningPercent}%
              </span>
              <div className="w-24 h-2 bg-slate-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-amber-500 to-emerald-400 transition-all duration-300"
                  style={{ width: `${commissioningPercent}%` }}
                />
              </div>
              <span className="text-[10px] font-mono text-slate-400">
                ({commissionedCount} signed off)
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Right Controls: Quick Reset & Telemetry */}
      <div className="flex items-center gap-3">
        <button
          onClick={toggleAutoRotate}
          className={`px-3 py-1.5 rounded-lg text-xs font-mono font-medium border flex items-center gap-1.5 transition-all cursor-pointer ${
            autoRotate
              ? 'bg-cyan-950 border-cyan-500 text-cyan-300'
              : 'bg-slate-900 border-slate-700/80 text-slate-400 hover:text-slate-200 hover:border-slate-600'
          }`}
          title="Toggle Turntable Auto-Rotation"
        >
          <Compass className={`w-3.5 h-3.5 ${autoRotate ? 'animate-spin' : ''}`} />
          <span className="hidden sm:inline">Turntable</span>
        </button>

        <button
          onClick={resetView}
          className="px-3 py-1.5 rounded-lg text-xs font-mono font-medium bg-slate-900 border border-slate-700/80 text-slate-300 hover:text-cyan-300 hover:border-cyan-500/50 flex items-center gap-1.5 transition-all cursor-pointer"
          title="Reset Camera and Selection"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Reset View</span>
        </button>
      </div>
    </footer>
  );
};
