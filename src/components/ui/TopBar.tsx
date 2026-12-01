import React, { useState } from 'react';
import {
  Search,
  Minimize2,
  Split,
  Plane,
  X,
  Box,
  FileSpreadsheet,
  Footprints,
  Monitor,
  Flame,
  Wind,
  Network,
  Radio,
  Sliders,
  Home,
  ChevronDown,
  Upload,
} from 'lucide-react';
import { useBuildingStore } from '../../store/useBuildingStore';
import { useELVStore, ActiveViewMode } from '../../store/useELVStore';
import { useSimulationStore } from '../../store/useSimulationStore';
import { useFirstPersonStore } from '../../store/useFirstPersonStore';
import { useFloorModelStore } from '../../store/useFloorModelStore';

export const TopBar: React.FC = () => {
  const selectedFloorId = useBuildingStore((s) => s.selectedFloorId);
  const isExploded = useBuildingStore((s) => s.isExploded);
  const toggleExploded = useBuildingStore((s) => s.toggleExploded);
  const searchQuery = useBuildingStore((s) => s.searchQuery);
  const setSearchQuery = useBuildingStore((s) => s.setSearchQuery);

  const activeViewMode = useELVStore((s) => s.activeViewMode);
  const setActiveViewMode = useELVStore((s) => s.setActiveViewMode);
  const devices = useELVStore((s) => s.devices);

  const activeAlarmCount = useSimulationStore((s) => s.activeAlarmCount);
  const activeFaultCount = useSimulationStore((s) => s.activeFaultCount);
  const setDrawerOpen = useSimulationStore((s) => s.setDrawerOpen);

  const enterWalkthrough = useFirstPersonStore((s) => s.enterWalkthrough);
  const exitWalkthrough = useFirstPersonStore((s) => s.exitWalkthrough);
  const setFloorManagerOpen = useFloorModelStore((s) => s.setFloorManagerOpen);

  const [moreOpen, setMoreOpen] = useState(false);

  const handleModeSwitch = (mode: ActiveViewMode) => {
    setMoreOpen(false);
    exitWalkthrough();
    setActiveViewMode(mode);
  };

  const primaryNav: { mode: ActiveViewMode; label: string; icon: React.ComponentType<{ className?: string }>; hint: string }[] = [
    { mode: 'dashboard', label: 'Dashboard', icon: Home, hint: 'Overview & Alerts' },
    { mode: 'sensor_network', label: 'Sensor Network', icon: Network, hint: 'Connections & flow' },
    { mode: 'test_sensors', label: 'Test Sensors', icon: Box, hint: 'Run diagnostics' },
    { mode: 'alarm_testing', label: 'Alarm Testing', icon: Sliders, hint: 'Fire & emergency drills' },
    { mode: 'location_view', label: 'Location View', icon: Footprints, hint: '5-floor 3D map' },
    { mode: 'settings', label: 'Settings', icon: Monitor, hint: 'Thresholds & data' },
  ];

  const isMoreActive = false;

  return (
    <header className="h-14 bg-[#0a0f1d]/95 backdrop-blur-md border-b border-slate-800/80 px-3 sm:px-4 flex items-center justify-between z-30 select-none gap-2">
      {/* Left: Brand & Clean 5-Button Navigation */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          onClick={() => handleModeSwitch('dashboard')}
          className="flex items-center gap-2 shrink-0 cursor-pointer text-left"
          title="Go to Home Screen"
        >
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center text-white">
            <Plane className="w-4 h-4 transform -rotate-45" />
          </div>
          <div className="flex flex-col">
            <div className="flex items-center gap-1.5">
              <span className="font-extrabold text-xs tracking-wide text-white">
                T3 ELV VISION
              </span>
              <span className="px-1.5 py-0.2 rounded text-[9px] font-mono font-bold bg-amber-950/90 text-amber-300 border border-amber-700/60">
                DEMO
              </span>
            </div>
            <span className="text-[10px] text-slate-400 hidden sm:inline">
              Chennai Airport T3 Explorer
            </span>
          </div>
        </button>

        <div className="h-5 w-px bg-slate-800 hidden lg:block" />

        {/* 5 Friendly Primary Tabs */}
        <nav className="flex items-center bg-slate-950 p-1 rounded-xl border border-slate-800 gap-0.5 overflow-x-auto scrollbar-none">
          {primaryNav.map((item) => {
            const Icon = item.icon;
            const isActive = activeViewMode === item.mode;
            return (
              <button
                key={item.mode}
                onClick={() => handleModeSwitch(item.mode)}
                title={item.hint}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                  isActive
                    ? 'bg-cyan-500 text-slate-950 shadow-sm'
                    : 'text-slate-300 hover:text-white hover:bg-slate-900'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{item.label}</span>
              </button>
            );
          })}

          {/* More Engineering Views Dropdown */}
          <div className="relative">
            <button
              onClick={() => setMoreOpen((o) => !o)}
              className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                isMoreActive
                  ? 'bg-cyan-500 text-slate-950'
                  : 'text-slate-400 hover:text-white hover:bg-slate-900'
              }`}
            >
              <span>More Tools</span>
              <ChevronDown className="w-3.5 h-3.5" />
            </button>

            {moreOpen && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setMoreOpen(false)} />
                <div className="absolute right-0 mt-2 w-60 rounded-xl bg-[#0d1425] border border-slate-700 shadow-2xl p-1.5 z-50 space-y-1 text-xs">
                  <button
                    onClick={() => handleModeSwitch('settings')}
                    className="w-full flex items-center justify-between px-3 py-2 rounded-lg hover:bg-slate-800 text-slate-200 cursor-pointer"
                  >
                    <span className="flex items-center gap-2"><FileSpreadsheet className="w-4 h-4 text-cyan-400" /> All Devices List</span>
                    <span className="text-[10px] font-mono text-cyan-300">{devices.length}</span>
                  </button>
                  <button
                    onClick={() => handleModeSwitch('sensor_network')}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-slate-800 text-slate-200 cursor-pointer"
                  >
                    <Flame className="w-4 h-4 text-rose-400" /> Fire Alarm Loops
                  </button>
                  <button
                    onClick={() => handleModeSwitch('sensor_network')}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-slate-800 text-slate-200 cursor-pointer"
                  >
                    <Wind className="w-4 h-4 text-orange-400" /> Smoke Pipe Network (VESDA)
                  </button>
                  <button
                    onClick={() => handleModeSwitch('sensor_network')}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-slate-800 text-slate-200 cursor-pointer"
                  >
                    <Network className="w-4 h-4 text-blue-400" /> System Network Diagram
                  </button>
                  <div className="border-t border-slate-800 my-1" />
                  <button
                    onClick={() => {
                      setMoreOpen(false);
                      setFloorManagerOpen(true);
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-slate-800 text-slate-200 cursor-pointer"
                  >
                    <Upload className="w-4 h-4 text-emerald-400" /> Import Floor Plan / 3D Model
                  </button>
                </div>
              </>
            )}
          </div>
        </nav>
      </div>

      {/* Center Search */}
      <div className="flex-1 max-w-xs mx-2 hidden xl:block">
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Find a floor, room or device..."
            className="w-full bg-slate-900/80 border border-slate-700/60 rounded-lg pl-8 pr-7 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-500/80"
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

      {/* Right Quick Actions */}
      <div className="flex items-center gap-2 shrink-0">
        <button
          onClick={() => setDrawerOpen(true)}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all border cursor-pointer ${
            activeAlarmCount > 0
              ? 'bg-rose-950 text-rose-200 border-rose-500/80'
              : activeFaultCount > 0
              ? 'bg-amber-950 text-amber-200 border-amber-500/80'
              : 'bg-slate-900 text-cyan-300 border-cyan-800/60 hover:bg-cyan-950/60 hover:border-cyan-500'
          }`}
          title="Quickly trigger a demo scenario"
        >
          <Radio className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Try Scenarios</span>
          {activeAlarmCount + activeFaultCount > 0 && (
            <span
              className={`px-1.5 rounded-full text-[10px] font-black ${
                activeAlarmCount > 0 ? 'bg-rose-500 text-white' : 'bg-amber-400 text-slate-950'
              }`}
            >
              {activeAlarmCount + activeFaultCount}
            </span>
          )}
        </button>

        {activeViewMode === 'location_view' && (
          <button
            onClick={toggleExploded}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all border cursor-pointer ${
              isExploded
                ? 'bg-cyan-500 text-slate-950 border-cyan-400'
                : 'bg-slate-900 text-slate-200 border-slate-700/80 hover:border-cyan-500/50 hover:bg-slate-800'
            }`}
          >
            {isExploded ? <Minimize2 className="w-3.5 h-3.5" /> : <Split className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">{isExploded ? 'Stack Floors' : 'Split Floors'}</span>
          </button>
        )}
      </div>
    </header>
  );
};
