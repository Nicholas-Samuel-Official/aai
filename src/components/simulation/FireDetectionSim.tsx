import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Eye,
  Flame,
  Radio,
  RotateCcw,
  Sliders,
  Wind,
  Zap,
} from 'lucide-react';
import { useELVStore } from '../../store/useELVStore';
import { useSimulationStore } from '../../store/useSimulationStore';
import { useBuildingStore } from '../../store/useBuildingStore';
import { FIRE_ALARM_LOOPS } from '../../data/faLoops';
import { VESDA_NETWORKS } from '../../data/vesdaNetworks';

export const FireDetectionSim: React.FC = () => {
  const devices = useELVStore((s) => s.devices);
  const setSelectedDeviceId = useELVStore((s) => s.setSelectedDeviceId);
  const setActiveViewMode = useELVStore((s) => s.setActiveViewMode);
  const setSelectedFloorId = useBuildingStore((s) => s.setSelectedFloorId);

  const deviceStates = useSimulationStore((s) => s.deviceStates);
  const fireThresholds = useSimulationStore((s) => s.fireThresholds);
  const updateFireThresholds = useSimulationStore((s) => s.updateFireThresholds);
  const vesdaRuntime = useSimulationStore((s) => s.vesdaRuntime);
  const loopStatus = useSimulationStore((s) => s.loopStatus);
  const sprinklers = useSimulationStore((s) => s.sprinklers);
  const events = useSimulationStore((s) => s.events);

  const triggerFireEvent = useSimulationStore((s) => s.triggerFireEvent);
  const setDetectorReading = useSimulationStore((s) => s.setDetectorReading);
  const triggerVesdaAction = useSimulationStore((s) => s.triggerVesdaAction);
  const triggerSprinklerAction = useSimulationStore((s) => s.triggerSprinklerAction);
  const acknowledgeEvent = useSimulationStore((s) => s.acknowledgeEvent);
  const resetSimulation = useSimulationStore((s) => s.resetSimulation);

  const fireDevices = useMemo(
    () => devices.filter((d) => d.system === 'fire_alarm'),
    [devices]
  );

  const [selectedFireDevId, setSelectedFireDevId] = useState<string>(
    fireDevices.find((d) => d.deviceType === 'fa_addressable_field')?.id || 'FAS-L3-DET-01'
  );
  const [selectedVesdaNetId, setSelectedVesdaNetId] = useState<string>(VESDA_NETWORKS[0].id);

  const selectedDev = fireDevices.find((d) => d.id === selectedFireDevId) || fireDevices[0];
  const selectedRt = selectedDev ? deviceStates[selectedDev.id] : undefined;
  const activeVesdaNet = VESDA_NETWORKS.find((n) => n.id === selectedVesdaNetId) || VESDA_NETWORKS[0];
  const activeVesdaRt = vesdaRuntime[activeVesdaNet.id];

  const handleLocate3D = (deviceId: string, floorId: any) => {
    setSelectedFloorId(floorId);
    setSelectedDeviceId(deviceId);
    setActiveViewMode('3d_viewer');
  };

  const fireEvents = events.filter(
    (e) => e.system === 'fire_alarm' || e.system === 'vesda' || e.system === 'sprinkler'
  );

  return (
    <div className="space-y-5">
      {/* FACP Mimic Banner */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7 p-4 rounded-xl bg-slate-900/80 border border-rose-500/30 space-y-3">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <div className="flex items-center gap-2 text-rose-400 font-bold text-sm">
              <Flame className="w-4 h-4" />
              <span>FACP Master Mimic &amp; Addressable Loops (4 Loops)</span>
            </div>
            <button
              onClick={resetSimulation}
              className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-[10px] font-mono text-slate-200 flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" /> RESTORE NORMAL
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {FIRE_ALARM_LOOPS.map((lp) => {
              const st = loopStatus[lp.id] || 'Normal';
              return (
                <div
                  key={lp.id}
                  className={`p-2.5 rounded-lg border font-mono ${
                    st === 'Alarm'
                      ? 'bg-rose-950/70 border-rose-500 text-rose-200'
                      : st === 'Fault'
                      ? 'bg-amber-950/60 border-amber-500 text-amber-200'
                      : 'bg-slate-950/80 border-slate-800 text-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between text-[10px]">
                    <span className="font-bold">{lp.id}</span>
                    <span
                      className={`px-1 rounded text-[9px] font-bold ${
                        st === 'Alarm'
                          ? 'bg-rose-500 text-white'
                          : st === 'Fault'
                          ? 'bg-amber-500 text-slate-950'
                          : 'bg-emerald-950 text-emerald-400'
                      }`}
                    >
                      {st.toUpperCase()}
                    </span>
                  </div>
                  <div className="text-[10px] text-slate-400 mt-1 truncate">{lp.facpId}</div>
                  <div className="text-[9px] text-slate-500">{lp.assignedDeviceIds.length} Loop Pts</div>
                </div>
              );
            })}
          </div>

          {/* Quick Fire Controls */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
            <button
              onClick={() => triggerFireEvent('mcp', 'FAS-L3-MCP-01')}
              className="py-2 px-2.5 rounded-lg bg-rose-950/80 hover:bg-rose-900 border border-rose-500/60 text-rose-200 text-[11px] font-mono font-bold cursor-pointer"
            >
              Trigger MCP Event
            </button>
            <button
              onClick={() => triggerFireEvent('smoke', selectedDev?.id)}
              className="py-2 px-2.5 rounded-lg bg-orange-950/80 hover:bg-orange-900 border border-orange-500/60 text-orange-200 text-[11px] font-mono font-bold cursor-pointer"
            >
              Increase Smoke Alarm
            </button>
            <button
              onClick={() => triggerFireEvent('heat', 'FAS-L0-HEAT-01')}
              className="py-2 px-2.5 rounded-lg bg-amber-950/80 hover:bg-amber-900 border border-amber-500/60 text-amber-200 text-[11px] font-mono font-bold cursor-pointer"
            >
              Increase Heat Alarm
            </button>
            <button
              onClick={() => triggerFireEvent('offline', selectedDev?.id)}
              className="py-2 px-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-200 text-[11px] font-mono font-bold cursor-pointer"
            >
              Simulate Device Offline
            </button>
          </div>
        </div>

        {/* Configurable Demonstration Thresholds */}
        <div className="lg:col-span-5 p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-3">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <div className="flex items-center gap-2 text-cyan-300 font-bold text-xs font-mono">
              <Sliders className="w-4 h-4" />
              <span>CONFIGURABLE DEMO THRESHOLDS</span>
            </div>
            <span className="px-1.5 py-0.5 rounded bg-amber-950/80 text-amber-300 border border-amber-500/40 text-[9px] font-mono">
              EXAMPLE ONLY
            </span>
          </div>
          <p className="text-[10px] font-mono text-slate-400">
            Example demonstration thresholds — distinct from approved project fire engineering design settings.
          </p>

          <div className="grid grid-cols-2 gap-3 text-xs font-mono">
            <div>
              <label className="text-[10px] text-slate-400 block mb-1">
                Smoke Alarm ({fireThresholds.smokeAlarmObsPerM} %/m)
              </label>
              <input
                type="range"
                min={1.0}
                max={5.0}
                step={0.2}
                value={fireThresholds.smokeAlarmObsPerM}
                onChange={(e) => updateFireThresholds({ smokeAlarmObsPerM: parseFloat(e.target.value) })}
                className="w-full accent-rose-400"
              />
            </div>
            <div>
              <label className="text-[10px] text-slate-400 block mb-1">
                Heat Alarm ({fireThresholds.heatAlarmTempC} °C)
              </label>
              <input
                type="range"
                min={45}
                max={75}
                step={1}
                value={fireThresholds.heatAlarmTempC}
                onChange={(e) => updateFireThresholds({ heatAlarmTempC: parseInt(e.target.value, 10) })}
                className="w-full accent-amber-400"
              />
            </div>
            <div>
              <label className="text-[10px] text-slate-400 block mb-1">
                VESDA Fire 1 ({fireThresholds.vesdaFire1ObsPerM} %/m)
              </label>
              <input
                type="range"
                min={0.04}
                max={0.2}
                step={0.01}
                value={fireThresholds.vesdaFire1ObsPerM}
                onChange={(e) => updateFireThresholds({ vesdaFire1ObsPerM: parseFloat(e.target.value) })}
                className="w-full accent-orange-400"
              />
            </div>
            <div>
              <label className="text-[10px] text-slate-400 block mb-1">
                VESDA Min Flow ({fireThresholds.vesdaMinFlowLpm} L/min)
              </label>
              <input
                type="range"
                min={25}
                max={45}
                step={1}
                value={fireThresholds.vesdaMinFlowLpm}
                onChange={(e) => updateFireThresholds({ vesdaMinFlowLpm: parseInt(e.target.value, 10) })}
                className="w-full accent-cyan-400"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Selected Detector Live Analog Adjustment + VESDA Network Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Selected Detector / Sprinkler Interface */}
        <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono font-bold text-white">
              Addressable Device Analog Simulator
            </span>
            {selectedDev && (
              <button
                onClick={() => handleLocate3D(selectedDev.id, selectedDev.floorId)}
                className="text-[10px] font-mono text-cyan-400 hover:text-cyan-300 flex items-center gap-1 cursor-pointer"
              >
                <Eye className="w-3.5 h-3.5" /> Locate in 3D
              </button>
            )}
          </div>

          <select
            value={selectedFireDevId}
            onChange={(e) => setSelectedFireDevId(e.target.value)}
            className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-1.5 text-xs font-mono text-slate-200"
          >
            {fireDevices.map((d) => (
              <option key={d.id} value={d.id}>
                {d.id} — {d.name} ({d.loopNumber} #{d.deviceAddress})
              </option>
            ))}
          </select>

          {selectedDev && selectedRt && (
            <div className="p-3 rounded-lg bg-slate-950/90 border border-slate-800 space-y-2.5 text-xs font-mono">
              <div className="flex items-center justify-between">
                <span className="text-slate-400">FACP: <strong className="text-slate-200">{selectedDev.panelReference}</strong></span>
                <span className="text-slate-400">Loop/Addr: <strong className="text-cyan-300">{selectedDev.loopNumber} / {selectedDev.deviceAddress}</strong></span>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <div className="flex justify-between text-[10px] text-slate-400 mb-1">
                    <span>Smoke Obscuration</span>
                    <span className="text-white">{(selectedRt.smokeObscuration ?? 0.12).toFixed(2)} %/m</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={4.5}
                    step={0.1}
                    value={selectedRt.smokeObscuration ?? 0.12}
                    onChange={(e) =>
                      setDetectorReading(selectedDev.id, parseFloat(e.target.value), undefined)
                    }
                    className="w-full accent-rose-400"
                  />
                </div>
                <div>
                  <div className="flex justify-between text-[10px] text-slate-400 mb-1">
                    <span>Thermal Reading</span>
                    <span className="text-white">{(selectedRt.temperatureC ?? 24).toFixed(1)} °C</span>
                  </div>
                  <input
                    type="range"
                    min={18}
                    max={80}
                    step={0.5}
                    value={selectedRt.temperatureC ?? 24}
                    onChange={(e) =>
                      setDetectorReading(selectedDev.id, undefined, parseFloat(e.target.value))
                    }
                    className="w-full accent-amber-400"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Sprinkler Interface Quick Triggers */}
          <div className="pt-2 border-t border-slate-800">
            <div className="text-[10px] font-mono uppercase text-slate-400 mb-2 flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 text-blue-400" />
              <span>Sprinkler Alarm / Supervisory Interfaces</span>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => triggerSprinklerAction(sprinklers[1].id, 'supervisory')}
                className="px-2.5 py-1.5 rounded-lg bg-amber-950/70 hover:bg-amber-900 border border-amber-500/50 text-amber-200 text-[10px] font-mono font-bold cursor-pointer"
              >
                Trigger Supervisory (L1)
              </button>
              <button
                onClick={() => triggerSprinklerAction(sprinklers[3].id, 'flow_alarm')}
                className="px-2.5 py-1.5 rounded-lg bg-rose-950/70 hover:bg-rose-900 border border-rose-500/50 text-rose-200 text-[10px] font-mono font-bold cursor-pointer"
              >
                Trigger Flow Alarm (L3)
              </button>
              <button
                onClick={() => sprinklers.forEach((s) => triggerSprinklerAction(s.id, 'reset'))}
                className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-[10px] font-mono cursor-pointer"
              >
                Reset Sprinklers
              </button>
            </div>
          </div>
        </div>

        {/* VESDA Separate Aspirating Pipe Network Simulator */}
        <div className="p-4 rounded-xl bg-slate-900/80 border border-orange-500/30 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-orange-400 font-bold text-xs font-mono">
              <Wind className="w-4 h-4" />
              <span>VESDA ASPIRATING PIPE &amp; FACP INTERFACE</span>
            </div>
            <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-slate-950 text-orange-300 border border-orange-800/60">
              Non-Loop Sampling Pipe
            </span>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {VESDA_NETWORKS.map((net) => (
              <button
                key={net.id}
                onClick={() => setSelectedVesdaNetId(net.id)}
                className={`px-2.5 py-1 rounded-lg text-[10px] font-mono font-bold cursor-pointer ${
                  selectedVesdaNetId === net.id
                    ? 'bg-orange-500 text-slate-950'
                    : 'bg-slate-950 border border-slate-800 text-slate-300'
                }`}
              >
                {net.id}
              </button>
            ))}
          </div>

          <div className="p-3 rounded-lg bg-slate-950/90 border border-slate-800 text-xs font-mono space-y-2">
            <div className="flex justify-between">
              <span className="text-slate-400">Unit: <strong className="text-white">{activeVesdaNet.unitDeviceId}</strong></span>
              <span className="text-slate-400">Status: <strong className="text-orange-300">{activeVesdaRt?.status || 'Normal'}</strong></span>
            </div>
            <div className="flex justify-between text-[11px]">
              <span className="text-slate-400">Chamber Obscuration: <strong className="text-cyan-300">{activeVesdaRt?.smokeObsPerM ?? 0.008} %/m</strong></span>
              <span className="text-slate-400">Airflow: <strong className="text-emerald-400">{activeVesdaRt?.airflowLpm ?? activeVesdaNet.aspiratingFlowLpm} L/min</strong></span>
            </div>
            <div className="text-[10px] text-slate-400 border-t border-slate-800 pt-1.5">
              Sampling Points ({activeVesdaNet.samplingPoints.length} physical pipe ports) → Aspirating Chamber →{' '}
              <span className="text-rose-300">Electrical Interface {activeVesdaNet.facpInterfaceDeviceId}</span> ({activeVesdaNet.loopId} Addr {activeVesdaNet.addressOnLoop})
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <button
              onClick={() => triggerVesdaAction(activeVesdaNet.id, 'pre_alarm')}
              className="py-1.5 px-2 rounded-lg bg-amber-950/80 hover:bg-amber-900 border border-amber-500/50 text-amber-200 text-[10px] font-mono font-bold cursor-pointer"
            >
              VESDA Pre-Alarm
            </button>
            <button
              onClick={() => triggerVesdaAction(activeVesdaNet.id, 'alarm')}
              className="py-1.5 px-2 rounded-lg bg-rose-950/80 hover:bg-rose-900 border border-rose-500/50 text-rose-200 text-[10px] font-mono font-bold cursor-pointer"
            >
              VESDA Alarm
            </button>
            <button
              onClick={() => triggerVesdaAction(activeVesdaNet.id, 'fault')}
              className="py-1.5 px-2 rounded-lg bg-yellow-950/80 hover:bg-yellow-900 border border-yellow-500/50 text-yellow-200 text-[10px] font-mono font-bold cursor-pointer"
            >
              VESDA Fault
            </button>
            <button
              onClick={() => triggerVesdaAction(activeVesdaNet.id, 'normal')}
              className="py-1.5 px-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-[10px] font-mono cursor-pointer"
            >
              Clear VESDA
            </button>
          </div>
        </div>
      </div>

      {/* Live Addressable Field Device Telemetry Table */}
      <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-mono font-bold text-white">
            Fire Detection Devices Live Telemetry ({fireDevices.length} Configured Demo Devices)
          </span>
          <span className="text-[10px] font-mono text-slate-400">
            Active Fire/VESDA Events: {fireEvents.length}
          </span>
        </div>

        <div className="overflow-x-auto max-h-64 overflow-y-auto">
          <table className="w-full text-left border-collapse text-[11px] font-mono">
            <thead className="sticky top-0 bg-slate-950 text-slate-400 border-b border-slate-800">
              <tr>
                <th className="py-2 px-2">Device ID</th>
                <th className="py-2 px-2">Floor</th>
                <th className="py-2 px-2">Zone</th>
                <th className="py-2 px-2">Status</th>
                <th className="py-2 px-2">Reading</th>
                <th className="py-2 px-2">Alarm / Fault</th>
                <th className="py-2 px-2">FACP / Loop / Addr</th>
                <th className="py-2 px-2">3D</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {fireDevices.map((dev) => {
                const rt = deviceStates[dev.id];
                const readingText =
                  rt?.smokeObscuration !== undefined
                    ? `${rt.smokeObscuration.toFixed(2)} %/m`
                    : rt?.temperatureC !== undefined
                    ? `${rt.temperatureC.toFixed(1)} °C`
                    : 'Digital';
                return (
                  <tr
                    key={dev.id}
                    onClick={() => setSelectedFireDevId(dev.id)}
                    className={`cursor-pointer hover:bg-slate-800/40 ${
                      selectedFireDevId === dev.id ? 'bg-cyan-950/30' : ''
                    }`}
                  >
                    <td className="py-1.5 px-2 text-cyan-300 font-bold">{dev.id}</td>
                    <td className="py-1.5 px-2 text-slate-300">{dev.floorId}</td>
                    <td className="py-1.5 px-2 text-slate-400">{dev.zone}</td>
                    <td className="py-1.5 px-2">
                      <span
                        className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${
                          rt?.alarmState
                            ? 'bg-rose-950 text-rose-300 border border-rose-500/60'
                            : rt?.faultState || !rt?.online
                            ? 'bg-amber-950 text-amber-300 border border-amber-500/60'
                            : 'bg-emerald-950 text-emerald-400'
                        }`}
                      >
                        {rt?.status || 'Normal'}
                      </span>
                    </td>
                    <td className="py-1.5 px-2 text-slate-200">{readingText}</td>
                    <td className="py-1.5 px-2">
                      {rt?.alarmState ? (
                        <span className="text-rose-400 font-bold">ALARM</span>
                      ) : rt?.faultState ? (
                        <span className="text-amber-400 font-bold">FAULT</span>
                      ) : (
                        <span className="text-slate-500">Clear</span>
                      )}
                    </td>
                    <td className="py-1.5 px-2 text-slate-400">
                      {dev.panelReference} · {dev.loopNumber} #{dev.deviceAddress}
                    </td>
                    <td className="py-1.5 px-2">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleLocate3D(dev.id, dev.floorId);
                        }}
                        className="text-cyan-400 hover:text-cyan-200"
                        title="Highlight in 3D"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {fireEvents.length > 0 && (
          <div className="pt-2 border-t border-slate-800 space-y-1.5">
            {fireEvents.slice(0, 4).map((evt) => (
              <div
                key={evt.id}
                className="p-2 rounded-lg bg-slate-950/90 border border-slate-800 flex items-center justify-between gap-2 text-[11px] font-mono"
              >
                <div className="flex items-center gap-2">
                  <AlertTriangle className={evt.severity === 'CRITICAL' ? 'w-3.5 h-3.5 text-rose-400' : 'w-3.5 h-3.5 text-amber-400'} />
                  <span className="text-slate-200">{evt.message}</span>
                </div>
                {!evt.acknowledged ? (
                  <button
                    onClick={() => acknowledgeEvent(evt.id)}
                    className="px-2 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-500/40 shrink-0 cursor-pointer"
                  >
                    ACK
                  </button>
                ) : (
                  <span className="text-emerald-400 flex items-center gap-1 shrink-0">
                    <CheckCircle2 className="w-3 h-3" /> ACKED
                  </span>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
