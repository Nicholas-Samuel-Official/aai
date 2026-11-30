import React, { useState } from 'react';
import {
  Flame,
  Wind,
  Volume2,
  Camera,
  Cpu,
  AlertTriangle,
  RotateCcw,
  CheckCircle,
  Radio,
  Zap,
  X,
  Play,
} from 'lucide-react';
import { useSimulationStore } from '../../store/useSimulationStore';
import { useELVStore } from '../../store/useELVStore';
import { useBuildingStore } from '../../store/useBuildingStore';
import { SimulationEventType } from '../../types/simulation.types';

interface SimulationDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SimulationDrawer: React.FC<SimulationDrawerProps> = ({ isOpen, onClose }) => {
  const triggerSimulationEvent = useSimulationStore((s) => s.triggerSimulationEvent);
  const resetAllEvents = useSimulationStore((s) => s.resetAllEvents);
  const events = useSimulationStore((s) => s.events);

  const setSelectedFloorId = useBuildingStore((s) => s.setSelectedFloorId);
  const setSelectedDeviceId = useELVStore((s) => s.setSelectedDeviceId);
  const setActiveViewMode = useELVStore((s) => s.setActiveViewMode);

  if (!isOpen) return null;

  const simulationScenarios: { type: SimulationEventType; title: string; desc: string; icon: any; color: string }[] = [
    {
      type: 'MCP_ALARM',
      title: 'Manual Call Point Pull (Departure)',
      desc: 'Simulate passenger break-glass alarm on Concourse Loop 04.',
      icon: Flame,
      color: '#ef4444',
    },
    {
      type: 'SMOKE_ALARM',
      title: 'Ceiling Smoke Obscuration Alarm',
      desc: 'Trigger addressable photoelectric detector in Customs Hall (Loop 02).',
      icon: Flame,
      color: '#f97316',
    },
    {
      type: 'VESDA_ALARM',
      title: 'VESDA High-Sensitivity Fire 1 Alert',
      desc: 'Aspirating chamber reaches 0.08% obs/m in High-Ceiling Vault.',
      icon: Wind,
      color: '#f97316',
    },
    {
      type: 'VESDA_FAULT',
      title: 'VESDA Sampling Pipe Airflow Fault',
      desc: 'Aspirating pipe pressure drops 28% below baseline.',
      icon: AlertTriangle,
      color: '#eab308',
    },
    {
      type: 'CCTV_OFFLINE',
      title: 'Surveillance Camera Stream Drop',
      desc: 'Simulate switch port communication loss on transit PTZ.',
      icon: Camera,
      color: '#06b6d4',
    },
    {
      type: 'BMS_COMMS_LOST',
      title: 'BMS BACnet Field Gateway Timeout',
      desc: 'Simulate DDC controller communication drop in chiller plant.',
      icon: Cpu,
      color: '#10b981',
    },
    {
      type: 'PAVA_EVAC_TRIGGER',
      title: 'PAVA Emergency Voice Broadcast',
      desc: 'Activate EN54-16 automated evacuation tone in departure zone.',
      icon: Volume2,
      color: '#eab308',
    },
    {
      type: 'SPRINKLER_FLOW_ALARM',
      title: 'Sprinkler Water Flow Switch Trip',
      desc: 'Simulate airside fire sprinkler water movement in Baggage Hall.',
      icon: Zap,
      color: '#3b82f6',
    },
  ];

  const handleRunScenario = (type: SimulationEventType) => {
    triggerSimulationEvent(type);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md select-none">
      <div className="w-full max-w-2xl bg-[#0d1322] border border-cyan-500/40 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-cyan-950/80 border border-cyan-500/50 flex items-center justify-center text-cyan-400">
              <Radio className="w-4 h-4 animate-pulse" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">
                Interactive ELV Engineering Monitoring Simulation Engine
              </h3>
              <p className="text-[11px] font-mono text-cyan-400">
                Visual Testing & Emergency Supervisory Signal Simulator (Demonstration Only)
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 space-y-4 overflow-y-auto scrollbar-thin scrollbar-thumb-slate-800 text-xs">
          {/* Disclaimer */}
          <div className="p-2.5 rounded-lg bg-cyan-950/30 border border-cyan-800/40 text-cyan-200/90 text-[11px] flex items-center justify-between font-mono">
            <span>Simulation engine triggers event logs, updates 3D highlighting & BMS telemetry without affecting real airport hardware.</span>
            {events.length > 0 && (
              <button
                onClick={resetAllEvents}
                className="ml-3 px-2 py-1 rounded bg-slate-800 text-rose-300 hover:bg-rose-950 flex items-center gap-1 shrink-0"
              >
                <RotateCcw className="w-3 h-3" /> Clear Active
              </button>
            )}
          </div>

          {/* Scenario Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {simulationScenarios.map((sc) => {
              const IconComp = sc.icon;
              return (
                <div
                  key={sc.type}
                  className="p-3 rounded-xl bg-slate-900/70 border border-slate-800 hover:border-slate-700 flex flex-col justify-between space-y-2"
                >
                  <div className="flex items-start gap-2.5">
                    <div
                      className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5"
                      style={{ backgroundColor: `${sc.color}20`, color: sc.color }}
                    >
                      <IconComp className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="font-bold text-slate-100 text-xs">{sc.title}</div>
                      <div className="text-[10px] text-slate-400 leading-tight mt-0.5">{sc.desc}</div>
                    </div>
                  </div>

                  <button
                    onClick={() => handleRunScenario(sc.type)}
                    className="w-full py-1.5 rounded-lg bg-slate-950 hover:bg-cyan-950/80 border border-slate-800 hover:border-cyan-500/60 text-cyan-300 font-mono text-[10px] font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                  >
                    <Play className="w-3 h-3" /> Trigger Simulation Event
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-3 border-t border-slate-800 flex items-center justify-between text-xs font-mono">
          <span className="text-slate-400">
            Active Alarms: <strong className="text-rose-400">{events.filter((e) => e.severity === 'CRITICAL').length}</strong> | Active Faults: <strong className="text-amber-400">{events.filter((e) => e.severity === 'WARNING').length}</strong>
          </span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-mono text-xs"
          >
            Close Simulator
          </button>
        </div>
      </div>
    </div>
  );
};
