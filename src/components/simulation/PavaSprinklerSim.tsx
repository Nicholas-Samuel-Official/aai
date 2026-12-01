import React from 'react';
import { Volume2, Zap, AlertTriangle, RotateCcw } from 'lucide-react';
import { useSimulationStore } from '../../store/useSimulationStore';

export const PavaSprinklerSim: React.FC = () => {
  const pavaZones = useSimulationStore((s) => s.pavaZones);
  const sprinklers = useSimulationStore((s) => s.sprinklers);
  const triggerPavaZone = useSimulationStore((s) => s.triggerPavaZone);
  const triggerSprinklerAction = useSimulationStore((s) => s.triggerSprinklerAction);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
      {/* PAVA Zones */}
      <div className="p-4 rounded-xl bg-slate-900/80 border border-amber-500/30 space-y-3">
        <div className="flex items-center justify-between border-b border-slate-800 pb-2">
          <div className="flex items-center gap-2 text-amber-400 font-bold text-sm">
            <Volume2 className="w-4 h-4" />
            <span>PAVA Acoustic Zone Simulation (5 Zones)</span>
          </div>
          <span className="text-[10px] font-mono text-slate-400">Demo Only — No Audio Output</span>
        </div>

        <div className="space-y-2.5">
          {pavaZones.map((pz) => (
            <div
              key={pz.id}
              className={`p-3 rounded-xl border space-y-2 ${
                pz.condition === 'Emergency Evacuation'
                  ? 'bg-rose-950/50 border-rose-500/70'
                  : pz.condition !== 'Normal'
                  ? 'bg-amber-950/50 border-amber-500/60'
                  : 'bg-slate-950/80 border-slate-800'
              }`}
            >
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs font-bold text-white">{pz.name}</div>
                  <div className="text-[10px] font-mono text-slate-400">
                    {pz.zoneCode} · Amp: {pz.amplifierOnline ? 'Online' : 'Offline'} · Line: {pz.speakerLineOk ? 'Healthy' : 'Fault'}
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-slate-900 border border-slate-700 text-cyan-300">
                  {pz.condition}
                </span>
              </div>
              <div className="text-[11px] font-mono text-slate-300 bg-slate-900/70 px-2.5 py-1.5 rounded">
                {pz.activeMessage}
              </div>
              <div className="flex flex-wrap gap-1.5 text-[10px] font-mono">
                <button
                  onClick={() => triggerPavaZone(pz.id, 'Emergency Evacuation')}
                  className="px-2 py-1 rounded bg-rose-950 hover:bg-rose-900 border border-rose-500/50 text-rose-200 cursor-pointer"
                >
                  Emergency Evac
                </button>
                <button
                  onClick={() => triggerPavaZone(pz.id, 'Fault')}
                  className="px-2 py-1 rounded bg-amber-950 hover:bg-amber-900 border border-amber-500/50 text-amber-200 cursor-pointer"
                >
                  Line Fault
                </button>
                <button
                  onClick={() => triggerPavaZone(pz.id, 'Comms Lost')}
                  className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-200 cursor-pointer"
                >
                  Comms Lost
                </button>
                <button
                  onClick={() => triggerPavaZone(pz.id, 'Normal')}
                  className="px-2 py-1 rounded bg-emerald-950 hover:bg-emerald-900 border border-emerald-500/50 text-emerald-200 cursor-pointer"
                >
                  Normal
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Sprinkler Interfaces */}
      <div className="p-4 rounded-xl bg-slate-900/80 border border-blue-500/30 space-y-3">
        <div className="flex items-center justify-between border-b border-slate-800 pb-2">
          <div className="flex items-center gap-2 text-blue-400 font-bold text-sm">
            <Zap className="w-4 h-4" />
            <span>Sprinkler Flow &amp; Supervisory Interfaces</span>
          </div>
          <span className="text-[10px] font-mono text-slate-400">Linked to FACP Loop Modules</span>
        </div>

        <div className="space-y-2.5">
          {sprinklers.map((sp) => (
            <div
              key={sp.id}
              className={`p-3 rounded-xl border space-y-2 ${
                sp.flowSwitchActive
                  ? 'bg-rose-950/50 border-rose-500/70'
                  : sp.supervisoryActive || sp.faultState
                  ? 'bg-amber-950/50 border-amber-500/60'
                  : 'bg-slate-950/80 border-slate-800'
              }`}
            >
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs font-bold text-white">{sp.name}</div>
                  <div className="text-[10px] font-mono text-slate-400">
                    FACP Interface: <strong className="text-cyan-300">{sp.linkedFacpModuleId}</strong> · Pressure: {sp.pressureBar} bar
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-slate-900 border border-slate-700 text-slate-200">
                  {sp.valveStatus}
                </span>
              </div>

              <div className="flex items-center gap-3 text-[10px] font-mono">
                <span className={sp.flowSwitchActive ? 'text-rose-400 font-bold' : 'text-emerald-400'}>
                  Flow Switch: {sp.flowSwitchActive ? 'WATER FLOW ALARM' : 'Dry / Normal'}
                </span>
                <span className={sp.supervisoryActive ? 'text-amber-300 font-bold' : 'text-slate-400'}>
                  Supervisory: {sp.supervisoryActive ? 'ACTIVE' : 'Clear'}
                </span>
              </div>

              <div className="flex flex-wrap gap-1.5 text-[10px] font-mono">
                <button
                  onClick={() => triggerSprinklerAction(sp.id, 'flow_alarm')}
                  className="px-2 py-1 rounded bg-rose-950 hover:bg-rose-900 border border-rose-500/50 text-rose-200 cursor-pointer"
                >
                  Trigger Flow Switch
                </button>
                <button
                  onClick={() => triggerSprinklerAction(sp.id, 'supervisory')}
                  className="px-2 py-1 rounded bg-amber-950 hover:bg-amber-900 border border-amber-500/50 text-amber-200 cursor-pointer"
                >
                  Supervisory Tamper
                </button>
                <button
                  onClick={() => triggerSprinklerAction(sp.id, 'valve_close')}
                  className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-200 cursor-pointer"
                >
                  Close Valve
                </button>
                <button
                  onClick={() => triggerSprinklerAction(sp.id, 'reset')}
                  className="px-2 py-1 rounded bg-emerald-950 hover:bg-emerald-900 border border-emerald-500/50 text-emerald-200 flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" /> Reset
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
