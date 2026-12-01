import React from 'react';
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  Cpu,
  Eye,
  Flame,
  Layers,
  Monitor,
  Radio,
  RotateCcw,
  ShieldCheck,
  Sliders,
  Volume2,
  Wind,
  Zap,
} from 'lucide-react';
import { useELVStore } from '../../store/useELVStore';
import { useLoopStore } from '../../store/useLoopStore';
import { useSimulationStore } from '../../store/useSimulationStore';
import { useFirstPersonStore } from '../../store/useFirstPersonStore';
import { FLOORS_DATA } from '../../data/floors';
import { VESDA_NETWORKS } from '../../data/vesdaNetworks';
import { ELV_SYSTEMS_LIST } from '../../data/systems';

export const ControlRoomDashboard: React.FC = () => {
  const devices = useELVStore((s) => s.devices);
  const setActiveViewMode = useELVStore((s) => s.setActiveViewMode);
  const setSimulationSubTab = useELVStore((s) => s.setSimulationSubTab);
  const loops = useLoopStore((s) => s.loops);

  const deviceStates = useSimulationStore((s) => s.deviceStates);
  const events = useSimulationStore((s) => s.events);
  const activeAlarmCount = useSimulationStore((s) => s.activeAlarmCount);
  const activeFaultCount = useSimulationStore((s) => s.activeFaultCount);
  const offlineDeviceCount = useSimulationStore((s) => s.offlineDeviceCount);
  const vesdaRuntime = useSimulationStore((s) => s.vesdaRuntime);
  const loopStatus = useSimulationStore((s) => s.loopStatus);
  const doors = useSimulationStore((s) => s.doors);
  const bmsPoints = useSimulationStore((s) => s.bmsPoints);
  const pavaZones = useSimulationStore((s) => s.pavaZones);
  const sprinklers = useSimulationStore((s) => s.sprinklers);
  const specializedSystems = useSimulationStore((s) => s.specializedSystems);
  const acknowledgeEvent = useSimulationStore((s) => s.acknowledgeEvent);
  const resetSimulation = useSimulationStore((s) => s.resetSimulation);

  const enterWalkthrough = useFirstPersonStore((s) => s.enterWalkthrough);

  // Dynamically computed totals from shared Central Simulation Engine + ELV Store
  const totalDevices = devices.length;
  const normalDevices = devices.filter((d) => {
    const st = deviceStates[d.id];
    return !st || (st.online && !st.alarmState && !st.faultState && st.status === 'Normal');
  }).length;

  const cctvDevs = devices.filter((d) => d.system === 'cctv');
  const cctvOnline = cctvDevs.filter((d) => deviceStates[d.id]?.online !== false).length;

  const acsAlarmOrFaultDoors = doors.filter(
    (d) =>
      d.physicalState === 'Forced Open' ||
      d.physicalState === 'Held Open' ||
      !d.readerOnline ||
      !d.controllerOnline
  ).length;

  const pavaAlarmOrFault = pavaZones.filter((z) => z.condition !== 'Normal').length;
  const sprkAlarmOrFault = sprinklers.filter(
    (s) => s.flowSwitchActive || s.supervisoryActive || s.faultState
  ).length;

  const openSimTab = (tab: 'scenarios' | 'fire_vesda' | 'cctv' | 'access_control' | 'bms' | 'pava_sprinkler') => {
    setSimulationSubTab(tab);
    setActiveViewMode('simulation_centre');
  };

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-[#080c14] overflow-y-auto p-5 select-none space-y-5">
      {/* Safety Banner */}
      <div className="px-4 py-2 rounded-xl bg-amber-950/60 border border-amber-500/50 text-amber-200 text-xs font-mono font-bold flex flex-wrap items-center justify-between gap-2">
        <span className="flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-amber-400" />
          SIMULATION ONLY — NOT CONNECTED TO LIVE AIRPORT EQUIPMENT.
        </span>
        <span className="text-[10px] text-amber-300/80">
          Populated live from Central Simulation Engine · Conceptual Demo Model
        </span>
      </div>

      {/* Control Room Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-2xl bg-gradient-to-r from-slate-900/95 via-cyan-950/35 to-slate-900/95 border border-cyan-500/30">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-cyan-500/20 border border-cyan-400 flex items-center justify-center text-cyan-300">
            <Monitor className="w-6 h-6" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg font-bold text-white">
                MAA T3 MAIN BMS CONTROL ROOM (CCR-01)
              </h2>
              <span
                className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold border ${
                  activeAlarmCount > 0
                    ? 'bg-rose-950 text-rose-300 border-rose-500/60'
                    : activeFaultCount > 0
                    ? 'bg-amber-950 text-amber-300 border-amber-500/60'
                    : 'bg-emerald-950 text-emerald-400 border-emerald-700/60'
                }`}
              >
                {activeAlarmCount > 0
                  ? 'ACTIVE ALARM CONDITION'
                  : activeFaultCount > 0
                  ? 'SUPERVISORY / FAULT'
                  : 'ALL DEMO SYSTEMS NORMAL'}
              </span>
            </div>
            <span className="text-xs text-slate-400 font-mono">
              Mezzanine CCR Supervisory Workstation · 12 Integrated Airport Systems
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => openSimTab('scenarios')}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-cyan-300 font-mono font-bold text-xs cursor-pointer"
          >
            <Sliders className="w-4 h-4" />
            <span>SIMULATION CENTRE</span>
          </button>
          <button
            onClick={() => {
              setActiveViewMode('walkthrough');
              enterWalkthrough('l2_mezzanine', [-12, 1.7, -3.5]);
            }}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-mono font-bold text-xs cursor-pointer"
          >
            <Eye className="w-4 h-4" />
            <span>ENTER 3D CCR WALKTHROUGH</span>
          </button>
        </div>
      </div>

      {/* 5 Top Telemetry Summary Cards (Never Hardcoded) */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800">
          <span className="text-[10px] font-mono uppercase text-slate-400 block">Total Demo Devices</span>
          <div className="text-2xl font-bold font-mono text-white mt-0.5">{totalDevices}</div>
          <span className="text-[10px] font-mono text-cyan-400">5 Conceptual Levels</span>
        </div>
        <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800">
          <span className="text-[10px] font-mono uppercase text-slate-400 block">Normal Devices</span>
          <div className="text-2xl font-bold font-mono text-emerald-400 mt-0.5">{normalDevices}</div>
          <span className="text-[10px] font-mono text-slate-400">
            {totalDevices > 0 ? Math.round((normalDevices / totalDevices) * 100) : 100}% Healthy
          </span>
        </div>
        <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800">
          <span className="text-[10px] font-mono uppercase text-slate-400 block">Active Alarms</span>
          <div className={`text-2xl font-bold font-mono mt-0.5 ${activeAlarmCount > 0 ? 'text-rose-400' : 'text-slate-200'}`}>
            {activeAlarmCount}
          </div>
          <span className="text-[10px] font-mono text-slate-400">Critical Priority</span>
        </div>
        <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800">
          <span className="text-[10px] font-mono uppercase text-slate-400 block">Active Faults</span>
          <div className={`text-2xl font-bold font-mono mt-0.5 ${activeFaultCount > 0 ? 'text-amber-400' : 'text-slate-200'}`}>
            {activeFaultCount}
          </div>
          <span className="text-[10px] font-mono text-slate-400">Supervisory / Comms</span>
        </div>
        <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800">
          <span className="text-[10px] font-mono uppercase text-slate-400 block">Offline Devices</span>
          <div className={`text-2xl font-bold font-mono mt-0.5 ${offlineDeviceCount > 0 ? 'text-rose-300' : 'text-slate-200'}`}>
            {offlineDeviceCount}
          </div>
          <span className="text-[10px] font-mono text-slate-400">Heartbeat Timeout</span>
        </div>
      </div>

      {/* 12-System Supervisory Matrix */}
      <div className="p-4 rounded-2xl bg-slate-900/75 border border-slate-800 space-y-3">
        <div className="flex items-center justify-between border-b border-slate-800 pb-2">
          <span className="text-xs font-mono font-bold text-white flex items-center gap-2">
            <Radio className="w-4 h-4 text-cyan-400" />
            SYSTEM-WISE STATUS (ALL 12 CONFIGURED SYSTEMS)
          </span>
          <button
            onClick={resetSimulation}
            className="text-[10px] font-mono text-cyan-400 hover:text-cyan-200 flex items-center gap-1 cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" /> Reset All Demo States
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          {/* 1. Fire Alarm */}
          <button
            onClick={() => openSimTab('fire_vesda')}
            className="p-3 rounded-xl bg-slate-950/85 border border-slate-800 hover:border-rose-500/50 text-left cursor-pointer"
          >
            <div className="flex items-center justify-between">
              <span className="font-bold text-rose-400 flex items-center gap-1.5"><Flame className="w-3.5 h-3.5" /> 1. Fire Safety (FAS)</span>
              <span className="font-mono text-[10px] text-slate-300">{loops.length} Loops</span>
            </div>
            <div className="text-[11px] font-mono text-slate-400 mt-1">
              {Object.values(loopStatus).includes('Alarm')
                ? 'ALARM ACTIVE ON LOOP'
                : Object.values(loopStatus).includes('Fault')
                ? 'LOOP FAULT'
                : 'All 4 Loops Normal'}
            </div>
          </button>

          {/* 2. VESDA */}
          <button
            onClick={() => openSimTab('fire_vesda')}
            className="p-3 rounded-xl bg-slate-950/85 border border-slate-800 hover:border-orange-500/50 text-left cursor-pointer"
          >
            <div className="flex items-center justify-between">
              <span className="font-bold text-orange-400 flex items-center gap-1.5"><Wind className="w-3.5 h-3.5" /> 2. Early Smoke (VESDA)</span>
              <span className="font-mono text-[10px] text-slate-300">{VESDA_NETWORKS.length} Networks</span>
            </div>
            <div className="text-[11px] font-mono text-slate-400 mt-1">
              {Object.values(vesdaRuntime).some((v) => v.status === 'Fire1')
                ? 'FIRE 1 ALARM'
                : Object.values(vesdaRuntime).some((v) => v.status !== 'Normal')
                ? 'PRE-ALARM / FAULT'
                : 'Aspirating Flow Normal'}
            </div>
          </button>

          {/* 3. PAVA */}
          <button
            onClick={() => openSimTab('pava_sprinkler')}
            className="p-3 rounded-xl bg-slate-950/85 border border-slate-800 hover:border-amber-500/50 text-left cursor-pointer"
          >
            <div className="flex items-center justify-between">
              <span className="font-bold text-amber-400 flex items-center gap-1.5"><Volume2 className="w-3.5 h-3.5" /> 3. Voice Alerts (PAVA)</span>
              <span className="font-mono text-[10px] text-slate-300">{pavaZones.length} Zones</span>
            </div>
            <div className="text-[11px] font-mono text-slate-400 mt-1">
              {pavaAlarmOrFault > 0 ? `${pavaAlarmOrFault} Zone(s) Active/Fault` : 'All 5 Zones Standby'}
            </div>
          </button>

          {/* 4. CCTV */}
          <button
            onClick={() => openSimTab('cctv')}
            className="p-3 rounded-xl bg-slate-950/85 border border-slate-800 hover:border-cyan-500/50 text-left cursor-pointer"
          >
            <div className="flex items-center justify-between">
              <span className="font-bold text-cyan-400 flex items-center gap-1.5"><Camera className="w-3.5 h-3.5" /> 4. Cameras (CCTV)</span>
              <span className="font-mono text-[10px] text-slate-300">{cctvOnline}/{cctvDevs.length} Online</span>
            </div>
            <div className="text-[11px] font-mono text-slate-400 mt-1">
              {cctvOnline < cctvDevs.length ? `${cctvDevs.length - cctvOnline} Stream Offline` : 'All Virtual Feeds Online'}
            </div>
          </button>

          {/* 5. Access Control */}
          <button
            onClick={() => openSimTab('access_control')}
            className="p-3 rounded-xl bg-slate-950/85 border border-slate-800 hover:border-blue-500/50 text-left cursor-pointer"
          >
            <div className="flex items-center justify-between">
              <span className="font-bold text-blue-400 flex items-center gap-1.5"><ShieldCheck className="w-3.5 h-3.5" /> 5. Door Access (ACS)</span>
              <span className="font-mono text-[10px] text-slate-300">{doors.length} Doors</span>
            </div>
            <div className="text-[11px] font-mono text-slate-400 mt-1">
              {acsAlarmOrFaultDoors > 0 ? `${acsAlarmOrFaultDoors} Door Alert(s)` : 'All Portals Secured'}
            </div>
          </button>

          {/* 6. BMS Sensors */}
          <button
            onClick={() => openSimTab('bms')}
            className="p-3 rounded-xl bg-slate-950/85 border border-slate-800 hover:border-emerald-500/50 text-left cursor-pointer"
          >
            <div className="flex items-center justify-between">
              <span className="font-bold text-emerald-400 flex items-center gap-1.5"><Cpu className="w-3.5 h-3.5" /> 6. Climate &amp; Air (BMS)</span>
              <span className="font-mono text-[10px] text-slate-300">{bmsPoints.length} Points</span>
            </div>
            <div className="text-[11px] font-mono text-slate-400 mt-1">
              {bmsPoints.some((p) => !p.commOnline || p.value >= p.alarmThreshold)
                ? 'Point Alarm / Comms Fault'
                : 'BACnet DDC Healthy'}
            </div>
          </button>

          {/* 7. Sprinkler Interfaces */}
          <button
            onClick={() => openSimTab('pava_sprinkler')}
            className="p-3 rounded-xl bg-slate-950/85 border border-slate-800 hover:border-sky-500/50 text-left cursor-pointer"
          >
            <div className="flex items-center justify-between">
              <span className="font-bold text-sky-400 flex items-center gap-1.5"><Zap className="w-3.5 h-3.5" /> 7. Fire Sprinklers</span>
              <span className="font-mono text-[10px] text-slate-300">{sprinklers.length} Risers</span>
            </div>
            <div className="text-[11px] font-mono text-slate-400 mt-1">
              {sprkAlarmOrFault > 0 ? `${sprkAlarmOrFault} Flow/Supervisory` : 'Valves Open · Normal'}
            </div>
          </button>

          {/* 8-12. Specialized Airport Systems (ATRS, XRAY, PFMS, PFS, FIDS) */}
          {specializedSystems.map((sys, idx) => (
            <div
              key={sys.id}
              className={`p-3 rounded-xl bg-slate-950/85 border ${
                sys.status === 'Alarm' ? 'border-rose-500/60' : 'border-slate-800'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-100">
                  {8 + idx}. {sys.id}
                </span>
                <span
                  className={`text-[10px] font-mono font-bold ${
                    sys.status === 'Alarm' ? 'text-rose-400' : 'text-emerald-400'
                  }`}
                >
                  {sys.status.toUpperCase()}
                </span>
              </div>
              <div className="text-[10px] text-slate-400 truncate mt-0.5">{sys.name}</div>
              <div className="text-[10px] font-mono text-cyan-300 mt-1">
                {sys.metricLabel}: {sys.metricValue}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Floor-wise Status + Recent Events */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Floor-wise Status */}
        <div className="lg:col-span-6 p-4 rounded-2xl bg-slate-900/75 border border-slate-800 space-y-3">
          <div className="flex items-center gap-2 text-xs font-mono font-bold text-white border-b border-slate-800 pb-2">
            <Layers className="w-4 h-4 text-cyan-400" />
            <span>FLOOR-WISE STATUS (CONCEPTUAL 5 LEVELS)</span>
          </div>
          <div className="space-y-2">
            {FLOORS_DATA.map((floor) => {
              const fDevs = devices.filter((d) => d.floorId === floor.id);
              const fAlarms = fDevs.filter((d) => deviceStates[d.id]?.alarmState).length;
              const fFaults = fDevs.filter((d) => deviceStates[d.id]?.faultState).length;
              const fOffline = fDevs.filter((d) => deviceStates[d.id]?.online === false).length;

              return (
                <div
                  key={floor.id}
                  className="p-2.5 rounded-xl bg-slate-950/85 border border-slate-800 flex items-center justify-between text-xs font-mono"
                >
                  <div>
                    <div className="font-bold text-white">
                      <span style={{ color: floor.accentColor }}>{floor.code}</span> · {floor.name}
                    </div>
                    <div className="text-[10px] text-slate-400">
                      {fDevs.length} Demo Devices · {ELV_SYSTEMS_LIST.length} Subsystems
                    </div>
                  </div>
                  <div className="flex items-center gap-2 text-[10px]">
                    {fAlarms > 0 && (
                      <span className="px-2 py-0.5 rounded bg-rose-950 text-rose-300 border border-rose-500/50 font-bold">
                        {fAlarms} ALARM
                      </span>
                    )}
                    {fFaults > 0 && (
                      <span className="px-2 py-0.5 rounded bg-amber-950 text-amber-300 border border-amber-500/50 font-bold">
                        {fFaults} FAULT
                      </span>
                    )}
                    {fOffline > 0 && (
                      <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 font-bold">
                        {fOffline} OFFLINE
                      </span>
                    )}
                    {fAlarms === 0 && fFaults === 0 && fOffline === 0 && (
                      <span className="px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 font-bold">
                        NORMAL
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Recent Events */}
        <div className="lg:col-span-6 p-4 rounded-2xl bg-slate-900/75 border border-slate-800 space-y-3">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <span className="text-xs font-mono font-bold text-white">
              RECENT CENTRAL EVENTS ({events.length})
            </span>
            <button
              onClick={() => openSimTab('scenarios')}
              className="text-[10px] font-mono text-cyan-400 hover:text-cyan-200 cursor-pointer"
            >
              Open Full Event Log →
            </button>
          </div>
          {events.length === 0 ? (
            <div className="p-6 text-center text-xs font-mono text-slate-500 bg-slate-950/70 rounded-xl">
              No active alarm or fault events. Use the Simulation Centre to trigger demo scenarios.
            </div>
          ) : (
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {events.slice(0, 10).map((evt) => (
                <div
                  key={evt.id}
                  className="p-2.5 rounded-xl bg-slate-950/90 border border-slate-800 flex items-start justify-between gap-2 text-xs font-mono"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span
                        className={
                          evt.severity === 'CRITICAL'
                            ? 'text-rose-400 font-bold'
                            : evt.severity === 'WARNING'
                            ? 'text-amber-300 font-bold'
                            : 'text-emerald-400 font-bold'
                        }
                      >
                        {evt.eventType}
                      </span>
                      <span className="text-[10px] text-slate-500">{evt.timestamp}</span>
                    </div>
                    <div className="text-[11px] font-sans text-slate-200 mt-0.5">{evt.message}</div>
                  </div>
                  {!evt.acknowledged ? (
                    <button
                      onClick={() => acknowledgeEvent(evt.id)}
                      className="px-2 py-1 rounded bg-cyan-950 text-cyan-300 border border-cyan-500/40 text-[10px] shrink-0 cursor-pointer"
                    >
                      ACK
                    </button>
                  ) : (
                    <span className="text-emerald-400 text-[10px] flex items-center gap-1 shrink-0">
                      <CheckCircle2 className="w-3 h-3" /> ACK
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
