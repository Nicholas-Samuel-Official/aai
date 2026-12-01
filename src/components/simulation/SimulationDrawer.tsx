import React from 'react';
import {
  AlertTriangle,
  Flame,
  Play,
  Radio,
  RotateCcw,
  Sliders,
  X,
} from 'lucide-react';
import { SCENARIO_PRESETS, useSimulationStore } from '../../store/useSimulationStore';
import { useELVStore } from '../../store/useELVStore';

interface SimulationDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SimulationDrawer: React.FC<SimulationDrawerProps> = ({ isOpen, onClose }) => {
  const applyScenario = useSimulationStore((s) => s.applyScenario);
  const resetSimulation = useSimulationStore((s) => s.resetSimulation);
  const activeScenarioId = useSimulationStore((s) => s.activeScenarioId);
  const events = useSimulationStore((s) => s.events);
  const activeAlarmCount = useSimulationStore((s) => s.activeAlarmCount);
  const activeFaultCount = useSimulationStore((s) => s.activeFaultCount);

  const setActiveViewMode = useELVStore((s) => s.setActiveViewMode);
  const setSimulationSubTab = useELVStore((s) => s.setSimulationSubTab);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md select-none">
      <div className="w-full max-w-3xl bg-[#0d1322] border border-cyan-500/40 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[86vh]">
        <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-cyan-950/80 border border-cyan-500/50 flex items-center justify-center text-cyan-400">
              <Radio className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">
                Central Simulation Engine — Quick Scenario Launcher
              </h3>
              <p className="text-[11px] font-mono text-amber-300">
                SIMULATION ONLY — NOT CONNECTED TO LIVE AIRPORT EQUIPMENT
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4 overflow-y-auto text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-lg bg-cyan-950/30 border border-cyan-800/40 font-mono text-[11px]">
            <span className="text-cyan-200">
              Triggering a scenario updates 3D devices, doors, loops, VESDA &amp; BMS CCR everywhere.
            </span>
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  onClose();
                  setSimulationSubTab('scenarios');
                  setActiveViewMode('simulation_centre');
                }}
                className="px-2.5 py-1 rounded bg-cyan-500 text-slate-950 font-bold flex items-center gap-1 cursor-pointer"
              >
                <Sliders className="w-3 h-3" /> Full Sim Centre
              </button>
              {events.length > 0 && (
                <button
                  onClick={resetSimulation}
                  className="px-2.5 py-1 rounded bg-slate-800 text-rose-300 hover:bg-rose-950 flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" /> Restore Normal
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
            {SCENARIO_PRESETS.map((sc) => {
              const isActive = activeScenarioId === sc.id;
              return (
                <button
                  key={sc.id}
                  onClick={() => applyScenario(sc.id)}
                  className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between space-y-2 ${
                    isActive
                      ? 'bg-cyan-950/60 border-cyan-400'
                      : 'bg-slate-900/70 border-slate-800 hover:border-slate-600'
                  }`}
                >
                  <div>
                    <div className="text-[10px] font-mono text-cyan-300 font-bold">
                      #{sc.number} · {sc.category}
                    </div>
                    <div className="font-bold text-slate-100 text-xs mt-0.5">{sc.title}</div>
                    <div className="text-[10px] text-slate-400 leading-tight mt-1">{sc.description}</div>
                  </div>
                  <div className="flex items-center gap-1 text-[10px] font-mono text-cyan-400 font-bold">
                    <Play className="w-3 h-3" /> {isActive ? 'ACTIVE SCENARIO' : 'Activate'}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="px-5 py-3 border-t border-slate-800 flex items-center justify-between text-xs font-mono">
          <span className="text-slate-400 flex items-center gap-3">
            <span className="flex items-center gap-1"><Flame className="w-3.5 h-3.5 text-rose-400" /> Alarms: <strong className="text-rose-400">{activeAlarmCount}</strong></span>
            <span className="flex items-center gap-1"><AlertTriangle className="w-3.5 h-3.5 text-amber-400" /> Faults: <strong className="text-amber-400">{activeFaultCount}</strong></span>
          </span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-mono text-xs cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
