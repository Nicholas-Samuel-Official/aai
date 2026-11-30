import React from 'react';
import {
  Activity,
  Flame,
  Wind,
  Volume2,
  Camera,
  ShieldCheck,
  Cpu,
  AlertTriangle,
  CheckCircle,
  Eye,
  RotateCcw,
  Sliders,
  ExternalLink,
  Radio,
  Server,
  Zap,
} from 'lucide-react';
import { useELVStore } from '../../store/useELVStore';
import { useLoopStore } from '../../store/useLoopStore';
import { useSimulationStore } from '../../store/useSimulationStore';
import { useFirstPersonStore } from '../../store/useFirstPersonStore';
import { VESDA_NETWORKS } from '../../data/vesdaNetworks';
import { FLOORS_DATA } from '../../data/floors';

export const ControlRoomDashboard: React.FC = () => {
  const devices = useELVStore((s) => s.devices);
  const setActiveViewMode = useELVStore((s) => s.setActiveViewMode);
  const loops = useLoopStore((s) => s.loops);
  const getLoopCalculation = useLoopStore((s) => s.getLoopCalculation);

  const events = useSimulationStore((s) => s.events);
  const activeAlarmCount = useSimulationStore((s) => s.activeAlarmCount);
  const activeFaultCount = useSimulationStore((s) => s.activeFaultCount);
  const resetAllEvents = useSimulationStore((s) => s.resetAllEvents);

  const enterWalkthrough = useFirstPersonStore((s) => s.enterWalkthrough);

  // Subsystem stats dynamically calculated from shared device database
  const faDevices = devices.filter((d) => d.system === 'fire_alarm');
  const vesdaDevices = devices.filter((d) => d.system === 'vesda');
  const pavaDevices = devices.filter((d) => d.system === 'pava');
  const cctvDevices = devices.filter((d) => d.system === 'cctv');
  const acsDevices = devices.filter((d) => d.system === 'access_control');
  const bmsDevices = devices.filter((d) => d.system === 'bms');

  const cctvOnline = cctvDevices.filter((d) => d.installationStatus === 'Commissioned').length;
  const acsOnline = acsDevices.filter((d) => d.installationStatus === 'Commissioned').length;

  return (
    <div className="flex-1 flex flex-col h-[calc(100vh-3.5rem-4.5rem)] bg-[#080c14] overflow-y-auto p-5 select-none scrollbar-thin scrollbar-thumb-slate-800 space-y-5">
      {/* 1. Header Bar: Control Room Status & Walkthrough Link */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-2xl bg-gradient-to-r from-slate-900/95 via-cyan-950/40 to-slate-900/95 border border-cyan-500/30 shadow-2xl">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-cyan-500/20 border border-cyan-400 flex items-center justify-center text-cyan-300 shadow-lg shadow-cyan-500/20">
            <Cpu className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-white tracking-wide">
                MAA T3 CENTRAL AIRPORT CONTROL ROOM (CCR)
              </h2>
              <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-950/90 text-emerald-400 border border-emerald-700/60 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                ONLINE • ALL BUSES HEALTHY
              </span>
            </div>
            <span className="text-xs text-slate-400 font-mono">
              BMS Workstation Host: 10.120.20.10 • Mezzanine CCR-01 • Desigo CC v5.1 Central Supervisory Hub
            </span>
          </div>
        </div>

        {/* Enter Physical Control Room in 3D Button */}
        <div className="flex items-center gap-2.5">
          <button
            onClick={() => {
              setActiveViewMode('walkthrough');
              enterWalkthrough('l2_mezzanine', [-12, 1.7, -5]);
            }}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs font-mono tracking-wider shadow-lg shadow-cyan-500/30 transition-all cursor-pointer"
          >
            <Eye className="w-4 h-4" />
            <span>ENTER 3D CONTROL ROOM (WALKTHROUGH)</span>
          </button>
        </div>
      </div>

      {/* 2. Top Metric KPI Gauges */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5">
        <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-mono uppercase text-slate-400 block mb-0.5">Active Alarms</span>
            <div className="text-2xl font-bold font-mono text-white flex items-center gap-2">
              <span className={activeAlarmCount > 0 ? 'text-rose-400 animate-pulse' : 'text-emerald-400'}>
                {activeAlarmCount}
              </span>
              <span className="text-xs font-sans font-normal text-slate-400">
                {activeAlarmCount === 0 ? 'All Clear' : 'Requires Action'}
              </span>
            </div>
          </div>
          <Flame className={`w-8 h-8 ${activeAlarmCount > 0 ? 'text-rose-400' : 'text-slate-700'}`} />
        </div>

        <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-mono uppercase text-slate-400 block mb-0.5">System Faults</span>
            <div className="text-2xl font-bold font-mono text-white flex items-center gap-2">
              <span className={activeFaultCount > 0 ? 'text-amber-400' : 'text-slate-300'}>
                {activeFaultCount}
              </span>
              <span className="text-xs font-sans font-normal text-slate-400">Degraded Nodes</span>
            </div>
          </div>
          <AlertTriangle className={`w-8 h-8 ${activeFaultCount > 0 ? 'text-amber-400' : 'text-slate-700'}`} />
        </div>

        <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-mono uppercase text-slate-400 block mb-0.5">CCTV Video Availability</span>
            <div className="text-2xl font-bold font-mono text-cyan-300">
              {cctvDevices.length > 0 ? Math.round((cctvOnline / cctvDevices.length) * 100) : 100}%
            </div>
          </div>
          <Camera className="w-8 h-8 text-cyan-500/60" />
        </div>

        <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-mono uppercase text-slate-400 block mb-0.5">DigiYatra E-Gates</span>
            <div className="text-2xl font-bold font-mono text-emerald-400">
              {acsOnline}/{acsDevices.length} Online
            </div>
          </div>
          <ShieldCheck className="w-8 h-8 text-emerald-500/60" />
        </div>
      </div>

      {/* 3. Subsystem Detailed Monitoring Blocks (Fire Alarm, VESDA, PAVA, BMS) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* BLOCK A: FIRE ALARM SYSTEM & 4 ADDRESSABLE LOOPS */}
        <div className="p-4 rounded-xl bg-slate-900/70 border border-slate-800 space-y-3">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <div className="flex items-center gap-2 text-rose-400 font-bold text-sm">
              <Flame className="w-4 h-4" />
              <span>Fire Alarm Addressable Loop Telemetry ({loops.length} Loops)</span>
            </div>
            <button
              onClick={() => setActiveViewMode('fa_loops')}
              className="text-[11px] font-mono text-cyan-400 hover:text-cyan-300 flex items-center gap-1"
            >
              Loop Manager <ExternalLink className="w-3 h-3" />
            </button>
          </div>

          <div className="space-y-2">
            {loops.map((lp) => {
              const calc = getLoopCalculation(lp.id);
              return (
                <div key={lp.id} className="p-2.5 rounded-lg bg-slate-950/70 border border-slate-800/80">
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: lp.color }} />
                      <span className="text-xs font-bold text-slate-100">{lp.name}</span>
                    </div>
                    <span className="text-[10px] font-mono text-cyan-300">
                      {calc?.allocatedCount} / {calc?.maxCapacity} Devices ({calc?.utilisationPercent}%)
                    </span>
                  </div>
                  {/* Progress bar with 80% planning limit mark */}
                  <div className="relative w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-cyan-500 to-rose-500 transition-all"
                      style={{ width: `${calc?.utilisationPercent}%` }}
                    />
                    {/* 80% threshold marker */}
                    <div className="absolute top-0 bottom-0 left-[80%] w-0.5 bg-amber-400" title="80% Planning Limit" />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* BLOCK B: VESDA ASPIRATING LASER NETWORK */}
        <div className="p-4 rounded-xl bg-slate-900/70 border border-slate-800 space-y-3">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <div className="flex items-center gap-2 text-orange-400 font-bold text-sm">
              <Wind className="w-4 h-4" />
              <span>VESDA Aspirating Network Status ({VESDA_NETWORKS.length} Networks)</span>
            </div>
            <button
              onClick={() => setActiveViewMode('vesda_network')}
              className="text-[11px] font-mono text-cyan-400 hover:text-cyan-300 flex items-center gap-1"
            >
              Network View <ExternalLink className="w-3 h-3" />
            </button>
          </div>

          <div className="space-y-2">
            {VESDA_NETWORKS.map((vnet) => (
              <div key={vnet.id} className="p-2.5 rounded-lg bg-slate-950/70 border border-slate-800/80 text-xs">
                <div className="flex items-center justify-between mb-1 font-bold text-slate-200">
                  <span>{vnet.name}</span>
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-emerald-950 text-emerald-400 border border-emerald-800">
                    {vnet.status}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-2 text-[10px] font-mono text-slate-400 mt-2">
                  <div>
                    <span>Air Flow:</span>
                    <span className="text-cyan-300 block font-bold">{vnet.aspiratingFlowLpm} L/min</span>
                  </div>
                  <div>
                    <span>Transit Time:</span>
                    <span className="text-emerald-400 block font-bold">{vnet.transitTimeSeconds}s (OK)</span>
                  </div>
                  <div>
                    <span>Loop Interface:</span>
                    <span className="text-slate-200 block font-bold">{vnet.loopId} Addr {vnet.addressOnLoop}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 4. Live Central Event Log & Alarm History */}
      <div className="p-4 rounded-xl bg-slate-900/70 border border-slate-800 space-y-3">
        <div className="flex items-center justify-between border-b border-slate-800 pb-2">
          <div className="flex items-center gap-2 text-cyan-400 font-bold text-sm">
            <Radio className="w-4 h-4" />
            <span>Integrated Central Event Log & Supervisory Audit ({events.length} Events)</span>
          </div>
          {events.length > 0 && (
            <button
              onClick={resetAllEvents}
              className="text-xs font-mono text-slate-400 hover:text-white flex items-center gap-1"
            >
              <RotateCcw className="w-3 h-3" /> Reset Event Log
            </button>
          )}
        </div>

        {events.length === 0 ? (
          <div className="p-6 text-center text-slate-500 font-mono text-xs">
            <CheckCircle className="w-6 h-6 text-emerald-500/60 mx-auto mb-1.5" />
            No active alarms or faults. All airport ELV subsystems operating normally within baseline thresholds.
          </div>
        ) : (
          <div className="space-y-2 max-h-56 overflow-y-auto scrollbar-thin scrollbar-thumb-slate-800 font-mono text-xs">
            {events.map((evt) => (
              <div
                key={evt.id}
                className={`p-2.5 rounded-lg border flex items-center justify-between gap-3 ${
                  evt.severity === 'CRITICAL'
                    ? 'bg-rose-950/50 border-rose-800/80 text-rose-200'
                    : 'bg-amber-950/40 border-amber-800/80 text-amber-200'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="text-[10px] text-slate-400">{evt.timestamp}</span>
                  <span
                    className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                      evt.severity === 'CRITICAL' ? 'bg-rose-900 text-rose-200' : 'bg-amber-900 text-amber-200'
                    }`}
                  >
                    {evt.eventType}
                  </span>
                  <span className="font-sans text-xs">{evt.message}</span>
                </div>
                <span className="text-[10px] text-slate-400">{evt.floorId} • {evt.zone}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
