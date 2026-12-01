import React, { useState } from 'react';
import {
  Box,
  Cpu,
  Flame,
  Footprints,
  HelpCircle,
  Layers,
  Monitor,
  Play,
  Radio,
  ShieldCheck,
  Sliders,
  Wind,
  Camera,
  Volume2,
  X,
  ChevronRight,
  Sparkles,
  CreditCard,
} from 'lucide-react';
import { FLOORS_DATA } from '../../data/floors';
import { FloorId, T3_GROSS_AREA_REFERENCE } from '../../types/floor';
import { ELV_SYSTEMS_LIST } from '../../data/systems';
import { useELVStore } from '../../store/useELVStore';
import { useBuildingStore } from '../../store/useBuildingStore';
import { useFirstPersonStore } from '../../store/useFirstPersonStore';
import { useSimulationStore } from '../../store/useSimulationStore';
import { LightweightTerminalPreview } from './LightweightTerminalPreview';

const GUIDED_DEMO_STEPS = [
  {
    title: '1. Explore the 5-Floor Terminal Model',
    description:
      'See all 5 levels of Terminal 3 in 3D (Basement, Arrival, Mezzanine, Departure, and CIP Lounge). You can split the floors apart, click any level to focus on it, and inspect every sensor.',
    actionLabel: 'Open 3D Terminal View',
    target: '3d_viewer' as const,
  },
  {
    title: '2. Walk Inside & Visit the Control Room',
    description:
      'Walk around inside the airport like a video game (or use the quick-jump buttons). Walk up to any device or the Control Room desk and press E to interact with it.',
    actionLabel: 'Walk Into Control Room',
    target: 'walkthrough' as const,
  },
  {
    title: '3. Test a Fire Alarm & Watch Everything Respond',
    description:
      'Pull a simulated fire call point or increase smoke levels. Watch the fire alarm panel alert, voice evacuation turn on, access doors unlock automatically, and the Control Room update.',
    actionLabel: 'Try Fire Simulation',
    target: 'sim_fire' as const,
  },
  {
    title: '4. View Security Cameras & Swipe Access Cards',
    description:
      'Check live virtual 3D views from terminal cameras (even pan & zoom PTZ cameras), or swipe demo staff badges at locked doors to watch them open or deny access in 3D.',
    actionLabel: 'Open Camera Grid',
    target: 'sim_cctv' as const,
  },
  {
    title: '5. Monitor Everything from the Main Control Room',
    description:
      'View the all-in-one supervisory dashboard showing Fire Safety, Cameras, Door Access, Climate Sensors, Sprinklers, and Passenger Systems live from one shared engine.',
    actionLabel: 'Open BMS Control Room',
    target: 'control_room' as const,
  },
];

const PLAIN_SYSTEM_INFO: Record<string, { friendly: string; summary: string }> = {
  fire_alarm: { friendly: 'Fire Safety & Alarms', summary: 'Smoke/heat sensors & break-glass call points' },
  vesda: { friendly: 'Early Smoke Air Sampling', summary: 'High-ceiling air-sampling pipes (VESDA)' },
  pava: { friendly: 'Voice & PA Announcements', summary: 'Terminal speakers & emergency voice alerts' },
  cctv: { friendly: 'Security Cameras (CCTV)', summary: 'Virtual fixed, dome & pan-tilt-zoom feeds' },
  access_control: { friendly: 'Door Badge Access', summary: 'Smartcard readers, locks & door status' },
  bms: { friendly: 'Climate & Energy (BMS)', summary: 'Temperature, humidity, air quality & chillers' },
};

export const WelcomeScreen: React.FC = () => {
  const devices = useELVStore((s) => s.devices);
  const setActiveViewMode = useELVStore((s) => s.setActiveViewMode);
  const setSimulationSubTab = useELVStore((s) => s.setSimulationSubTab);
  const setSelectedFloorId = useBuildingStore((s) => s.setSelectedFloorId);
  const enterWalkthrough = useFirstPersonStore((s) => s.enterWalkthrough);

  const activeAlarmCount = useSimulationStore((s) => s.activeAlarmCount);
  const activeFaultCount = useSimulationStore((s) => s.activeFaultCount);
  const applyScenario = useSimulationStore((s) => s.applyScenario);

  const [showGuidedDemo, setShowGuidedDemo] = useState(false);
  const [guidedStep, setGuidedStep] = useState(0);

  const handleEnterWalkthrough = (floorId: FloorId = 'l3_departure') => {
    enterWalkthrough(floorId);
    setActiveViewMode('walkthrough');
  };

  const handleOpen3D = (floorId?: FloorId) => {
    if (floorId) setSelectedFloorId(floorId);
    setActiveViewMode('3d_viewer');
  };

  const handleOpenControlRoom = () => {
    setActiveViewMode('control_room');
  };

  const handleOpenSimCentre = (
    subTab: 'scenarios' | 'fire_vesda' | 'cctv' | 'access_control' | 'bms' | 'pava_sprinkler' = 'scenarios'
  ) => {
    setSimulationSubTab(subTab);
    setActiveViewMode('simulation_centre');
  };

  const runGuidedTarget = (target: typeof GUIDED_DEMO_STEPS[number]['target']) => {
    setShowGuidedDemo(false);
    if (target === '3d_viewer') handleOpen3D();
    else if (target === 'walkthrough') handleEnterWalkthrough('l2_mezzanine');
    else if (target === 'sim_fire') handleOpenSimCentre('fire_vesda');
    else if (target === 'sim_cctv') handleOpenSimCentre('cctv');
    else if (target === 'control_room') handleOpenControlRoom();
  };

  const systemIcons: Record<string, React.ComponentType<{ className?: string }>> = {
    fire_alarm: Flame,
    vesda: Wind,
    pava: Volume2,
    cctv: Camera,
    access_control: ShieldCheck,
    bms: Cpu,
  };

  return (
    <div className="flex-1 overflow-y-auto bg-[#070b14] text-slate-100 p-5 md:p-7 select-none">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Clear Friendly Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800/80 pb-5">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-1.5">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-amber-500/15 text-amber-300 border border-amber-500/40">
                DEMO SIMULATION
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-cyan-500/15 text-cyan-300 border border-cyan-500/40">
                CONCEPTUAL 3D MODEL
              </span>
              <span className="text-xs text-slate-400">
                {T3_GROSS_AREA_REFERENCE.label}
              </span>
            </div>
            <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-white">
              T3 ELV VISION
            </h1>
            <p className="text-sm font-mono tracking-wider text-cyan-400 mt-0.5">
              MAA AIRPORT — TERMINAL 3 — PHASE 2 RENOVATION
            </p>
          </div>

          <button
            onClick={() => setShowGuidedDemo(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/60 text-cyan-200 text-xs font-bold transition-all cursor-pointer"
          >
            <Play className="w-4 h-4 text-cyan-400" />
            <span>Start 1-Minute Guided Tour</span>
          </button>
        </div>

        {/* Hero Row */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-5 flex flex-col justify-between space-y-4">
            {/* Plain-English Explanation + 4 Main Actions */}
            <div className="p-5 rounded-2xl bg-slate-900/75 border border-slate-800 space-y-4">
              <div>
                <h2 className="text-sm font-bold text-white mb-1">
                  What can you do in this interactive demo?
                </h2>
                <p className="text-sm text-slate-300 leading-relaxed">
                  Explore a 5-floor conceptual model of Terminal 3, walk inside the terminal, test
                  fire alarms, check virtual security cameras, swipe access badges at doors, and
                  watch the Control Room update in real time.
                </p>
              </div>

              {/* 4 Main Actions */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  onClick={() => handleEnterWalkthrough('l3_departure')}
                  className="flex items-center justify-between p-3.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold transition-all cursor-pointer shadow-lg shadow-cyan-500/20"
                >
                  <div className="flex items-center gap-2.5 text-left">
                    <Footprints className="w-5 h-5 shrink-0" />
                    <div>
                      <div className="text-xs font-extrabold">ENTER TERMINAL</div>
                      <div className="text-[11px] opacity-85 font-medium">Walk inside in 1st person</div>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4" />
                </button>

                <button
                  onClick={() => handleOpen3D()}
                  className="flex items-center justify-between p-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 hover:border-cyan-400 text-white font-bold transition-all cursor-pointer"
                >
                  <div className="flex items-center gap-2.5 text-left">
                    <Box className="w-5 h-5 text-cyan-400 shrink-0" />
                    <div>
                      <div className="text-xs font-extrabold">3D BUILDING OVERVIEW</div>
                      <div className="text-[11px] text-slate-300 font-medium">View &amp; split all 5 floors</div>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-400" />
                </button>

                <button
                  onClick={handleOpenControlRoom}
                  className="flex items-center justify-between p-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 hover:border-emerald-400 text-white font-bold transition-all cursor-pointer"
                >
                  <div className="flex items-center gap-2.5 text-left">
                    <Monitor className="w-5 h-5 text-emerald-400 shrink-0" />
                    <div>
                      <div className="text-xs font-extrabold">BMS CONTROL ROOM</div>
                      <div className="text-[11px] text-slate-300 font-medium">Live status of all 12 systems</div>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-400" />
                </button>

                <button
                  onClick={() => handleOpenSimCentre('scenarios')}
                  className="flex items-center justify-between p-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 hover:border-amber-400 text-white font-bold transition-all cursor-pointer"
                >
                  <div className="flex items-center gap-2.5 text-left">
                    <Sliders className="w-5 h-5 text-amber-400 shrink-0" />
                    <div>
                      <div className="text-xs font-extrabold">SIMULATION CENTRE</div>
                      <div className="text-[11px] text-slate-300 font-medium">Test Fire, CCTV, Doors &amp; Air</div>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-400" />
                </button>
              </div>
            </div>

            {/* 1-Click Quick Try Demos */}
            <div className="p-4 rounded-2xl bg-slate-900/65 border border-cyan-500/25 space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-bold text-cyan-300">
                <Sparkles className="w-4 h-4" />
                <span>Not sure where to start? Try a 1-click demo:</span>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <button
                  onClick={() => {
                    applyScenario('mcp_activation');
                    handleOpenControlRoom();
                  }}
                  className="p-2.5 rounded-xl bg-rose-950/60 hover:bg-rose-900/70 border border-rose-500/40 text-left text-rose-100 cursor-pointer"
                >
                  <div className="font-bold flex items-center gap-1.5">
                    <Flame className="w-3.5 h-3.5 text-rose-400" /> Test a Fire Alarm
                  </div>
                  <div className="text-[10px] text-rose-200/80 mt-0.5">See Control Room respond</div>
                </button>

                <button
                  onClick={() => handleOpenSimCentre('cctv')}
                  className="p-2.5 rounded-xl bg-cyan-950/60 hover:bg-cyan-900/70 border border-cyan-500/40 text-left text-cyan-100 cursor-pointer"
                >
                  <div className="font-bold flex items-center gap-1.5">
                    <Camera className="w-3.5 h-3.5 text-cyan-400" /> Watch Live Cameras
                  </div>
                  <div className="text-[10px] text-cyan-200/80 mt-0.5">Pan &amp; zoom virtual feeds</div>
                </button>

                <button
                  onClick={() => handleOpenSimCentre('access_control')}
                  className="p-2.5 rounded-xl bg-blue-950/60 hover:bg-blue-900/70 border border-blue-500/40 text-left text-blue-100 cursor-pointer"
                >
                  <div className="font-bold flex items-center gap-1.5">
                    <CreditCard className="w-3.5 h-3.5 text-blue-400" /> Swipe a Door Badge
                  </div>
                  <div className="text-[10px] text-blue-200/80 mt-0.5">Test locked terminal doors</div>
                </button>

                <button
                  onClick={() => handleEnterWalkthrough('l2_mezzanine')}
                  className="p-2.5 rounded-xl bg-emerald-950/60 hover:bg-emerald-900/70 border border-emerald-500/40 text-left text-emerald-100 cursor-pointer"
                >
                  <div className="font-bold flex items-center gap-1.5">
                    <Monitor className="w-3.5 h-3.5 text-emerald-400" /> Visit Control Room
                  </div>
                  <div className="text-[10px] text-emerald-200/80 mt-0.5">Walk inside Mezzanine CCR</div>
                </button>
              </div>
            </div>

            {/* Simple Status + Controls Summary */}
            <div className="grid grid-cols-3 gap-2.5 text-center">
              <div className="p-3 rounded-xl bg-slate-900/70 border border-slate-800">
                <div className="text-xl font-bold text-white">{devices.length}</div>
                <div className="text-[11px] text-slate-400">Demo Devices</div>
              </div>
              <div className="p-3 rounded-xl bg-slate-900/70 border border-slate-800">
                <div className="text-xl font-bold text-cyan-300">5 Floors</div>
                <div className="text-[11px] text-slate-400">Interactive Levels</div>
              </div>
              <div className="p-3 rounded-xl bg-slate-900/70 border border-slate-800">
                <div className={`text-sm font-bold mt-1 ${activeAlarmCount > 0 ? 'text-rose-400' : activeFaultCount > 0 ? 'text-amber-300' : 'text-emerald-400'}`}>
                  {activeAlarmCount > 0 ? `${activeAlarmCount} Alarm` : activeFaultCount > 0 ? `${activeFaultCount} Alert` : 'All Normal'}
                </div>
                <div className="text-[11px] text-slate-400 mt-0.5">Live Sim Status</div>
              </div>
            </div>
          </div>

          {/* Right Column: Preloaded Interactive 5-Floor Terminal Preview */}
          <div className="lg:col-span-7 flex flex-col gap-4">
            <div className="flex-1 min-h-[360px]">
              <LightweightTerminalPreview onSelectFloor={(flId) => handleOpen3D(flId)} />
            </div>

            {/* Easy Controls Box */}
            <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800/90 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2 font-bold text-slate-200">
                <HelpCircle className="w-4 h-4 text-cyan-400" />
                <span>How to Navigate:</span>
              </div>
              <div className="flex flex-wrap gap-x-5 gap-y-1 text-slate-300">
                <span><strong className="text-cyan-300">3D View:</strong> Drag to rotate · Scroll to zoom · Click any floor or device</span>
                <span><strong className="text-cyan-300">Walk Inside:</strong> WASD to walk · Click screen to look · E to interact · ESC to unlock mouse</span>
              </div>
            </div>
          </div>
        </div>

        {/* 5 Floors + Plain-English Systems */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 p-4 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-200">
                <Layers className="w-4 h-4 text-cyan-400" />
                <span>Explore the 5 Conceptual Terminal Levels</span>
              </div>
              <span className="text-xs text-slate-400">Click any floor to view in 3D</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-5 gap-2.5">
              {FLOORS_DATA.map((floor) => {
                const count = devices.filter((d) => d.floorId === floor.id).length;
                return (
                  <button
                    key={floor.id}
                    onClick={() => handleOpen3D(floor.id)}
                    className="p-3 rounded-xl bg-slate-950/80 hover:bg-slate-800/80 border border-slate-800 hover:border-cyan-500/60 text-left transition-all cursor-pointer"
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[10px] font-mono font-bold" style={{ color: floor.accentColor }}>
                        Level {floor.levelNumber}
                      </span>
                      <span className="text-[10px] font-mono text-slate-400">{count} pts</span>
                    </div>
                    <div className="text-xs font-bold text-white">{floor.name}</div>
                    <div className="text-[11px] text-slate-400 mt-1 line-clamp-2">{floor.subtitle}</div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-5 p-4 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-200">
                <Radio className="w-4 h-4 text-cyan-400" />
                <span>Building Systems You Can Test</span>
              </div>
              <span className="text-xs text-slate-400">Click any system to test it</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {ELV_SYSTEMS_LIST.map((sys) => {
                const Icon = systemIcons[sys.id] || Cpu;
                const info = PLAIN_SYSTEM_INFO[sys.id] || { friendly: sys.name, summary: sys.description };
                const count = devices.filter((d) => d.system === sys.id).length;
                const tab =
                  sys.id === 'fire_alarm' || sys.id === 'vesda'
                    ? 'fire_vesda'
                    : sys.id === 'cctv'
                    ? 'cctv'
                    : sys.id === 'access_control'
                    ? 'access_control'
                    : sys.id === 'bms'
                    ? 'bms'
                    : 'pava_sprinkler';
                return (
                  <button
                    key={sys.id}
                    onClick={() => handleOpenSimCentre(tab)}
                    className="p-2.5 rounded-xl bg-slate-950/80 hover:bg-slate-800/80 border border-slate-800 hover:border-slate-600 text-left transition-all cursor-pointer"
                  >
                    <div className="flex items-center justify-between">
                      <Icon className="w-4 h-4" />
                      <span className="text-[11px] font-mono font-bold text-slate-300">{count}</span>
                    </div>
                    <div className="text-xs font-bold mt-1.5" style={{ color: sys.accentColor }}>
                      {info.friendly}
                    </div>
                    <div className="text-[10px] text-slate-400 mt-0.5 line-clamp-2">{info.summary}</div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="text-xs text-slate-400 text-center py-2 border-t border-slate-800/60">
          {T3_GROSS_AREA_REFERENCE.disclaimer} · SIMULATION ONLY — NOT CONNECTED TO LIVE AIRPORT EQUIPMENT.
        </div>
      </div>

      {/* Guided Tour Modal */}
      {showGuidedDemo && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md">
          <div className="w-full max-w-xl rounded-2xl bg-[#0d1425] border border-cyan-500/50 shadow-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2 text-cyan-300 font-bold text-xs">
                <Play className="w-4 h-4" />
                <span>Guided Tour · Step {guidedStep + 1} of {GUIDED_DEMO_STEPS.length}</span>
              </div>
              <button
                onClick={() => setShowGuidedDemo(false)}
                className="p-1 rounded hover:bg-slate-800 text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 space-y-4">
              <div className="flex gap-1.5">
                {GUIDED_DEMO_STEPS.map((_, idx) => (
                  <button
                    key={idx}
                    onClick={() => setGuidedStep(idx)}
                    className={`h-1.5 flex-1 rounded-full cursor-pointer ${
                      idx === guidedStep ? 'bg-cyan-400' : idx < guidedStep ? 'bg-cyan-800' : 'bg-slate-800'
                    }`}
                  />
                ))}
              </div>
              <div>
                <h3 className="text-lg font-bold text-white mb-2">
                  {GUIDED_DEMO_STEPS[guidedStep].title}
                </h3>
                <p className="text-sm text-slate-300 leading-relaxed">
                  {GUIDED_DEMO_STEPS[guidedStep].description}
                </p>
              </div>
              <div className="flex items-center justify-between pt-2">
                <div className="flex gap-2">
                  <button
                    disabled={guidedStep === 0}
                    onClick={() => setGuidedStep((s) => Math.max(0, s - 1))}
                    className="px-3 py-1.5 rounded-lg bg-slate-800 disabled:opacity-40 text-xs font-bold text-slate-200 cursor-pointer"
                  >
                    Back
                  </button>
                  <button
                    disabled={guidedStep === GUIDED_DEMO_STEPS.length - 1}
                    onClick={() => setGuidedStep((s) => Math.min(GUIDED_DEMO_STEPS.length - 1, s + 1))}
                    className="px-3 py-1.5 rounded-lg bg-slate-800 disabled:opacity-40 text-xs font-bold text-slate-200 cursor-pointer"
                  >
                    Next
                  </button>
                </div>
                <button
                  onClick={() => runGuidedTarget(GUIDED_DEMO_STEPS[guidedStep].target)}
                  className="px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-bold cursor-pointer"
                >
                  {GUIDED_DEMO_STEPS[guidedStep].actionLabel}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
