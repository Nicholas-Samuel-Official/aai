import React from 'react';
import {
  Search,
  Minimize2,
  Split,
  Plane,
  X,
  Box,
  FileSpreadsheet,
  Cpu,
  Footprints,
  Monitor,
  Flame,
  Wind,
  Network,
  Radio,
} from 'lucide-react';
import { useBuildingStore } from '../../store/useBuildingStore';
import { useELVStore, ActiveViewMode } from '../../store/useELVStore';
import { useSimulationStore } from '../../store/useSimulationStore';
import { useFirstPersonStore } from '../../store/useFirstPersonStore';
import { FLOORS_DATA } from '../../data/floors';

export const TopBar: React.FC = () => {
  const selectedFloorId = useBuildingStore((s) => s.selectedFloorId);
  const setSelectedFloorId = useBuildingStore((s) => s.setSelectedFloorId);
  const isExploded = useBuildingStore((s) => s.isExploded);
  const toggleExploded = useBuildingStore((s) => s.toggleExploded);
  const searchQuery = useBuildingStore((s) => s.searchQuery);
  const setSearchQuery = useBuildingStore((s) => s.setSearchQuery);

  const activeViewMode = useELVStore((s) => s.activeViewMode);
  const setActiveViewMode = useELVStore((s) => s.setActiveViewMode);
  const selectedDeviceId = useELVStore((s) => s.selectedDeviceId);
  const setSelectedDeviceId = useELVStore((s) => s.setSelectedDeviceId);
  const devices = useELVStore((s) => s.devices);

  const activeAlarmCount = useSimulationStore((s) => s.activeAlarmCount);
  const activeFaultCount = useSimulationStore((s) => s.activeFaultCount);
  const setDrawerOpen = useSimulationStore((s) => s.setDrawerOpen);

  const enterWalkthrough = useFirstPersonStore((s) => s.enterWalkthrough);
  const exitWalkthrough = useFirstPersonStore((s) => s.exitWalkthrough);

  const selectedDevice = devices.find((d) => d.id === selectedDeviceId);

  const handleModeSwitch = (mode: ActiveViewMode) => {
    if (mode === 'walkthrough') {
      enterWalkthrough(selectedFloorId || 'l3_departure');
      setActiveViewMode('walkthrough');
    } else {
      exitWalkthrough();
      setActiveViewMode(mode);
    }
  };

  const navItems: { mode: ActiveViewMode; label: string; icon: any; count?: number }[] = [
    { mode: '3d_viewer', label: '3D BUILDING', icon: Box },
    { mode: 'walkthrough', label: 'WALKTHROUGH', icon: Footprints },
    { mode: 'control_room', label: 'CONTROL ROOM', icon: Monitor },
    { mode: 'fa_loops', label: 'FA LOOPS', icon: Flame },
    { mode: 'vesda_network', label: 'VESDA', icon: Wind },
    { mode: 'system_architecture', label: 'ARCHITECTURE', icon: Network },
    { mode: 'device_register', label: 'DEVICES', icon: FileSpreadsheet, count: devices.length },
  ];

  return (
    <header className="h-14 bg-[#0a0f1d]/95 backdrop-blur-md border-b border-slate-800/80 px-3 flex items-center justify-between z-30 select-none">
      {/* Left: Project Brand & Navigation Tabs */}
      <div className="flex items-center gap-2.5">
        <div className="flex items-center gap-2 shrink-0">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center shadow-lg shadow-cyan-500/20 text-white font-black text-sm">
            <Plane className="w-4 h-4 transform -rotate-45" />
          </div>
          <div className="flex flex-col">
            <div className="flex items-center gap-1.5">
              <span className="font-extrabold text-xs tracking-wide text-white">
                MAA AIRPORT
              </span>
              <span className="px-1 py-0.2 rounded text-[9px] font-mono font-bold bg-cyan-950/80 text-cyan-400 border border-cyan-800/60">
                T3 • P2
              </span>
            </div>
            <span className="text-[9px] text-slate-400 font-medium hidden sm:inline">
              ELV Digital Twin
            </span>
          </div>
        </div>

        <div className="h-5 w-px bg-slate-800 mx-1 hidden lg:block" />

        {/* View Mode Navigation Tabs */}
        <div className="flex items-center bg-slate-950 p-0.5 rounded-lg border border-slate-800 overflow-x-auto scrollbar-none">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeViewMode === item.mode;
            return (
              <button
                key={item.mode}
                onClick={() => handleModeSwitch(item.mode)}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-mono font-bold transition-all cursor-pointer whitespace-nowrap ${
                  isActive
                    ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/30'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
                }`}
              >
                <Icon className="w-3 h-3" />
                <span>{item.label}</span>
                {item.count !== undefined && (
                  <span
                    className={`ml-1 px-1 rounded text-[9px] ${
                      isActive ? 'bg-slate-950 text-cyan-400' : 'bg-slate-800 text-cyan-300'
                    }`}
                  >
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Selected Device Badge if selected */}
        {selectedDevice && (
          <div className="hidden 2xl:flex items-center gap-1.5 px-2 py-0.5 rounded bg-cyan-950/80 border border-cyan-500/40 text-cyan-300 text-[11px] font-mono">
            <Cpu className="w-3 h-3 text-cyan-400" />
            <span className="font-bold">{selectedDevice.id}</span>
            <span className="text-slate-400 font-sans">|</span>
            <span className="text-slate-200 truncate max-w-[120px] font-sans">
              {selectedDevice.name}
            </span>
            <button
              onClick={() => setSelectedDeviceId(null)}
              className="ml-1 hover:text-white"
              title="Deselect Device"
            >
              <X className="w-3 h-3 text-slate-400 hover:text-white" />
            </button>
          </div>
        )}
      </div>

      {/* Center: Search Field */}
      <div className="flex-1 max-w-xs mx-3 hidden xl:block">
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search level, zone or device ID..."
            className="w-full bg-slate-900/80 border border-slate-700/60 rounded-lg pl-8 pr-7 py-1 text-[11px] text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-500/80 focus:ring-1 focus:ring-cyan-500/30 transition-all font-mono"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200"
            >
              <X className="w-3 h-3" />
            </button>
          )}
        </div>
      </div>

      {/* Right: Simulator Trigger & Controls */}
      <div className="flex items-center gap-2">
        {/* Simulator Button */}
        <button
          onClick={() => setDrawerOpen(true)}
          className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-mono font-bold transition-all border cursor-pointer ${
            activeAlarmCount > 0
              ? 'bg-rose-950 text-rose-300 border-rose-500/80 shadow-lg shadow-rose-900/40 animate-pulse'
              : activeFaultCount > 0
              ? 'bg-amber-950 text-amber-300 border-amber-500/80 shadow-lg shadow-amber-900/40'
              : 'bg-slate-900 text-cyan-400 border-cyan-800/60 hover:bg-cyan-950/60 hover:border-cyan-500'
          }`}
          title="Open ELV Alarm & Fault Simulation Engine"
        >
          <Radio className="w-3.5 h-3.5" />
          <span>SIMULATOR</span>
          {activeAlarmCount + activeFaultCount > 0 && (
            <span
              className={`px-1 rounded text-[9px] font-black ${
                activeAlarmCount > 0 ? 'bg-rose-600 text-white' : 'bg-amber-500 text-slate-950'
              }`}
            >
              {activeAlarmCount + activeFaultCount}
            </span>
          )}
        </button>

        {/* Exploded / Assembled Toggle */}
        {activeViewMode === '3d_viewer' && (
          <button
            onClick={toggleExploded}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold tracking-wide transition-all border cursor-pointer ${
              isExploded
                ? 'bg-cyan-500 text-slate-950 border-cyan-400 shadow-md shadow-cyan-500/20'
                : 'bg-slate-900 text-slate-200 border-slate-700/80 hover:border-cyan-500/50 hover:bg-slate-800'
            }`}
            title={isExploded ? 'Switch to Assembled View' : 'Switch to Exploded View'}
          >
            {isExploded ? (
              <>
                <Minimize2 className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">ASSEMBLE</span>
              </>
            ) : (
              <>
                <Split className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">EXPLODE</span>
              </>
            )}
          </button>
        )}
      </div>
    </header>
  );
};
