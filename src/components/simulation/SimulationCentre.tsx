import React from 'react';
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  Cpu,
  Flame,
  Pause,
  Play,
  Radio,
  RotateCcw,
  ShieldCheck,
  Sliders,
  Trash2,
  Volume2,
} from 'lucide-react';
import {
  SCENARIO_PRESETS,
  useSimulationStore,
} from '../../store/useSimulationStore';
import { SimulationSubTab, useELVStore } from '../../store/useELVStore';
import { FireDetectionSim } from './FireDetectionSim';
import { CCTVMonitoringSim } from './CCTVMonitoringSim';
import { AccessControlSim } from './AccessControlSim';
import { BMSSensorSim } from './BMSSensorSim';
import { PavaSprinklerSim } from './PavaSprinklerSim';

export const SimulationCentre: React.FC = () => {
  const simulationSubTab = useELVStore((s) => s.simulationSubTab);
  const setSimulationSubTab = useELVStore((s) => s.setSimulationSubTab);

  const isRunning = useSimulationStore((s) => s.isRunning);
  const isPaused = useSimulationStore((s) => s.isPaused);
  const simTick = useSimulationStore((s) => s.simTick);
  const activeScenarioId = useSimulationStore((s) => s.activeScenarioId);
  const events = useSimulationStore((s) => s.events);
  const activeAlarmCount = useSimulationStore((s) => s.activeAlarmCount);
  const activeFaultCount = useSimulationStore((s) => s.activeFaultCount);

  const startSimulation = useSimulationStore((s) => s.startSimulation);
  const pauseSimulation = useSimulationStore((s) => s.pauseSimulation);
  const resetSimulation = useSimulationStore((s) => s.resetSimulation);
  const applyScenario = useSimulationStore((s) => s.applyScenario);
  const acknowledgeEvent = useSimulationStore((s) => s.acknowledgeEvent);
  const clearEvent = useSimulationStore((s) => s.clearEvent);

  const tabs: { id: SimulationSubTab; label: string; hint: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'scenarios', label: 'Quick Scenarios', hint: '12 one-click terminal tests', icon: Sliders },
    { id: 'fire_vesda', label: 'Fire & Smoke (VESDA)', hint: 'Alarms, heat & air sampling', icon: Flame },
    { id: 'cctv', label: 'Security Cameras', hint: '4/9/16 camera grid & PTZ', icon: Camera },
    { id: 'access_control', label: 'Door Access', hint: 'Swipe cards & door locks', icon: ShieldCheck },
    { id: 'bms', label: 'Climate & Air (BMS)', hint: 'Temp, CO2 & humidity trends', icon: Cpu },
    { id: 'pava_sprinkler', label: 'Voice Alerts & Sprinklers', hint: 'PA announcements & valves', icon: Volume2 },
  ];

  const tabIntro: Record<SimulationSubTab, string> = {
    scenarios: 'Pick any scenario below to simulate a real-world event and watch how all building systems respond together.',
    fire_vesda: 'Test fire break-glass alarms, smoke/heat sensors, sprinkler switches, and high-ceiling VESDA smoke pipes.',
    cctv: 'View simulated terminal cameras in a 4, 9, or 16-screen grid. Click any camera to view it up close, pan/zoom PTZ cameras, or test an offline alert.',
    access_control: 'Select a terminal door and swipe a fictional demo badge to see whether access is granted or denied, and watch the door open in 3D.',
    bms: 'Monitor live temperature, humidity, CO2 air quality, and chiller water flow. Move any slider to test high-level alarms.',
    pava_sprinkler: 'Trigger emergency voice evacuation messages across terminal floors or test fire sprinkler flow and valve switches.',
  };

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-[#080c14] overflow-y-auto p-5 select-none space-y-4">
      {/* Mandatory Safety Banner */}
      <div className="px-4 py-2 rounded-xl bg-amber-950/60 border border-amber-500/50 text-amber-200 text-xs font-mono font-bold flex flex-wrap items-center justify-between gap-2">
        <span className="flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-amber-400" />
          SIMULATION ONLY — NOT CONNECTED TO LIVE AIRPORT EQUIPMENT.
        </span>
        <span className="text-[11px] text-amber-300/80">
          Central Deterministic Engine · Tick #{simTick} · {isRunning && !isPaused ? 'RUNNING' : 'PAUSED'}
        </span>
      </div>

      {/* Central Simulation Controls Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl bg-slate-900/85 border border-cyan-500/30">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-cyan-500/20 border border-cyan-400 flex items-center justify-center text-cyan-300">
            <Radio className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-white">
              CENTRAL INTEGRATED ELV SIMULATION ENGINE
            </h2>
            <p className="text-xs font-mono text-slate-400">
              All views subscribe to this shared state · Active Alarms:{' '}
              <strong className="text-rose-400">{activeAlarmCount}</strong> · Faults:{' '}
              <strong className="text-amber-300">{activeFaultCount}</strong>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
          {isPaused ? (
            <button
              onClick={startSimulation}
              className="px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <Play className="w-3.5 h-3.5" /> Start Sim
            </button>
          ) : (
            <button
              onClick={pauseSimulation}
              className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <Pause className="w-3.5 h-3.5" /> Pause Sim
            </button>
          )}
          <button
            onClick={resetSimulation}
            className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-100 font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5 text-cyan-400" /> Restore Normal Demo State
          </button>
        </div>
      </div>

      {/* Sub-module Tabs */}
      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-xl bg-slate-950 border border-slate-800">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = simulationSubTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setSimulationSubTab(tab.id)}
                title={tab.hint}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  active
                    ? 'bg-cyan-500 text-slate-950'
                    : 'text-slate-300 hover:text-white hover:bg-slate-900'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
        <div className="px-3.5 py-2 rounded-xl bg-cyan-950/35 border border-cyan-500/30 text-xs text-cyan-100">
          <strong className="text-cyan-300 mr-1.5">How this works:</strong>
          {tabIntro[simulationSubTab]}
        </div>
      </div>

      {/* Tab Content */}
      {simulationSubTab === 'scenarios' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* 12 Scenario Presets */}
          <div className="lg:col-span-7 p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-bold text-white">
                12 Integrated Scenario Presets
              </span>
              <span className="text-[10px] font-mono text-cyan-300">
                Active: {SCENARIO_PRESETS.find((p) => p.id === activeScenarioId)?.title}
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {SCENARIO_PRESETS.map((preset) => {
                const isActive = activeScenarioId === preset.id;
                return (
                  <button
                    key={preset.id}
                    onClick={() => applyScenario(preset.id)}
                    className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                      isActive
                        ? 'bg-cyan-950/70 border-cyan-400'
                        : 'bg-slate-950/80 border-slate-800 hover:border-slate-600'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[10px] font-mono mb-1">
                      <span className="font-bold text-cyan-300">#{preset.number} · {preset.category}</span>
                      {isActive && <span className="text-emerald-400 font-bold">ACTIVE</span>}
                    </div>
                    <div className="text-xs font-bold text-white">{preset.title}</div>
                    <div className="text-[10px] text-slate-400 mt-0.5 leading-snug">{preset.description}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Live Event History */}
          <div className="lg:col-span-5 p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-bold text-white">
                Central Event History ({events.length})
              </span>
              {events.length > 0 && (
                <button
                  onClick={resetSimulation}
                  className="text-[10px] font-mono text-rose-300 hover:text-rose-200 cursor-pointer"
                >
                  Clear All
                </button>
              )}
            </div>

            {events.length === 0 ? (
              <div className="p-6 rounded-xl bg-slate-950/70 border border-slate-800/80 text-center text-xs font-mono text-slate-500">
                All systems normal. Select any scenario preset or use a subsystem simulator tab to observe live cross-system event propagation.
              </div>
            ) : (
              <div className="space-y-2 max-h-[520px] overflow-y-auto">
                {events.map((evt) => (
                  <div
                    key={evt.id}
                    className={`p-3 rounded-xl border text-xs font-mono space-y-1.5 ${
                      evt.severity === 'CRITICAL'
                        ? 'bg-rose-950/40 border-rose-500/50'
                        : evt.severity === 'WARNING'
                        ? 'bg-amber-950/40 border-amber-500/50'
                        : 'bg-slate-950/80 border-slate-800'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-white">
                        {evt.eventType} · {evt.deviceId}
                      </span>
                      <span className="text-[10px] text-slate-400">{evt.timestamp}</span>
                    </div>
                    <p className="text-[11px] font-sans text-slate-200 leading-snug">{evt.message}</p>
                    {evt.propagatedTo && evt.propagatedTo.length > 0 && (
                      <div className="text-[10px] text-cyan-300">
                        Cascade → {evt.propagatedTo.join(' → ')}
                      </div>
                    )}
                    <div className="flex items-center justify-end gap-2 pt-1">
                      {!evt.acknowledged ? (
                        <button
                          onClick={() => acknowledgeEvent(evt.id)}
                          className="px-2 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-500/40 text-[10px] cursor-pointer"
                        >
                          Acknowledge
                        </button>
                      ) : (
                        <span className="text-emerald-400 text-[10px] flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" /> Acknowledged
                        </span>
                      )}
                      <button
                        onClick={() => clearEvent(evt.id)}
                        className="p-1 rounded hover:bg-slate-800 text-slate-400 hover:text-rose-300 cursor-pointer"
                        title="Clear event"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {simulationSubTab === 'fire_vesda' && <FireDetectionSim />}
      {simulationSubTab === 'cctv' && <CCTVMonitoringSim />}
      {simulationSubTab === 'access_control' && <AccessControlSim />}
      {simulationSubTab === 'bms' && <BMSSensorSim />}
      {simulationSubTab === 'pava_sprinkler' && <PavaSprinklerSim />}
    </div>
  );
};

export default SimulationCentre;
