import React, { useState } from 'react';
import {
  Download,
  Gauge,
  Pause,
  Play,
  RotateCcw,
  Settings,
  Sliders,
  Upload,
} from 'lucide-react';
import { useSimulationStore } from '../../store/useSimulationStore';
import { useELVStore } from '../../store/useELVStore';
import {
  GRAPHICS_PRESETS,
  GraphicsQuality,
  useGraphicsStore,
} from '../../store/useGraphicsStore';
import { useFloorModelStore } from '../../store/useFloorModelStore';
import { FLOORS_DATA } from '../../data/floors';

export const SettingsPage: React.FC = () => {
  const isPaused = useSimulationStore((s) => s.isPaused);
  const simTick = useSimulationStore((s) => s.simTick);
  const fireThresholds = useSimulationStore((s) => s.fireThresholds);
  const startSimulation = useSimulationStore((s) => s.startSimulation);
  const pauseSimulation = useSimulationStore((s) => s.pauseSimulation);
  const resetSimulation = useSimulationStore((s) => s.resetSimulation);
  const updateFireThresholds = useSimulationStore((s) => s.updateFireThresholds);

  const devices = useELVStore((s) => s.devices);
  const resetToDemoData = useELVStore((s) => s.resetToDemoData);

  const quality = useGraphicsStore((s) => s.quality);
  const setQuality = useGraphicsStore((s) => s.setQuality);
  const autoAdjustQuality = useGraphicsStore((s) => s.autoAdjustQuality);
  const setAutoAdjustQuality = useGraphicsStore((s) => s.setAutoAdjustQuality);
  const demandRendering = useGraphicsStore((s) => s.demandRendering);
  const setDemandRendering = useGraphicsStore((s) => s.setDemandRendering);
  const telemetry = useGraphicsStore((s) => s.telemetrySnapshot);

  const setFloorManagerOpen = useFloorModelStore((s) => s.setFloorManagerOpen);

  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const handleExportJSON = () => {
    const blob = new Blob([JSON.stringify(devices, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `t3-fire-safety-sensors-${devices.length}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setSavedNotice(`Exported ${devices.length} sensor records to JSON.`);
    window.setTimeout(() => setSavedNotice(null), 4000);
  };

  return (
    <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6 bg-transparent">
      <div className="bg-[#FBF9F5]/95 rounded-xl border border-[#DDD5C5] p-5 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-[#172235] flex items-center gap-2">
            <Settings className="w-5 h-5 text-[#13294B]" />
            System Settings &amp; Configuration
          </h2>
          <p className="text-sm text-[#526075] mt-0.5">
            Configure simulation playback, alarm thresholds, 3D graphics quality, and local floor plans.
          </p>
        </div>
      </div>

      {savedNotice && (
        <div className="px-4 py-3 rounded-lg bg-[#F0FDF4] border border-[#BBF7D0] text-sm font-medium text-[#15803D]">
          {savedNotice}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Simulation Mode Controls */}
        <div className="bg-[#FBF9F5]/95 rounded-xl border border-[#DDD5C5] p-5 shadow-sm space-y-4">
          <h3 className="text-base font-bold text-[#172235]">Simulation Engine Mode</h3>
          <p className="text-xs text-[#526075]">
            This system runs in <strong>Simulation Mode</strong> using deterministic sensor timers and demonstration devices. It is not connected to live airport hardware.
          </p>

          <div className="p-3.5 rounded-lg bg-[#F3EFE6] border border-[#DDD5C5] flex items-center justify-between text-xs">
            <span>
              Engine Status: <strong className="text-[#172235]">{isPaused ? 'Paused' : 'Running'}</strong> • Tick #{simTick}
            </span>
            <div className="flex gap-2">
              {isPaused ? (
                <button
                  onClick={startSimulation}
                  className="px-3 py-1.5 rounded-lg bg-[#16A34A] text-white font-semibold flex items-center gap-1 cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5" /> Resume
                </button>
              ) : (
                <button
                  onClick={pauseSimulation}
                  className="px-3 py-1.5 rounded-lg bg-[#F59E0B] text-white font-semibold flex items-center gap-1 cursor-pointer"
                >
                  <Pause className="w-3.5 h-3.5" /> Pause
                </button>
              )}
              <button
                onClick={resetSimulation}
                className="px-3 py-1.5 rounded-lg bg-white border border-[#DDD5C5] text-[#172235] font-semibold flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Reset
              </button>
            </div>
          </div>

          {/* Demo Alarm Thresholds */}
          <div className="pt-2 border-t border-[#E2E8F0] space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-[#172235] flex items-center gap-1.5">
                <Sliders className="w-4 h-4 text-[#13294B]" />
                Demo Alarm Thresholds
              </span>
              <span className="px-2 py-0.5 rounded bg-[#FFFBEB] text-[#B45309] border border-[#FDE68A] text-[10px] font-semibold">
                Example Values Only
              </span>
            </div>

            <div className="grid grid-cols-2 gap-4 text-xs">
              <label className="block">
                <span className="text-[#526075] block mb-1">
                  Smoke Alarm: <strong className="text-[#172235]">{fireThresholds.smokeAlarmObsPerM} %/m</strong>
                </span>
                <input
                  type="range"
                  min={1.0}
                  max={5.0}
                  step={0.2}
                  value={fireThresholds.smokeAlarmObsPerM}
                  onChange={(e) => updateFireThresholds({ smokeAlarmObsPerM: parseFloat(e.target.value) })}
                  className="w-full accent-[#13294B]"
                />
              </label>

              <label className="block">
                <span className="text-[#526075] block mb-1">
                  Heat Alarm: <strong className="text-[#172235]">{fireThresholds.heatAlarmTempC} °C</strong>
                </span>
                <input
                  type="range"
                  min={45}
                  max={75}
                  step={1}
                  value={fireThresholds.heatAlarmTempC}
                  onChange={(e) => updateFireThresholds({ heatAlarmTempC: parseInt(e.target.value, 10) })}
                  className="w-full accent-[#13294B]"
                />
              </label>

              <label className="block">
                <span className="text-[#526075] block mb-1">
                  VESDA Fire 1: <strong className="text-[#172235]">{fireThresholds.vesdaFire1ObsPerM} %/m</strong>
                </span>
                <input
                  type="range"
                  min={0.04}
                  max={0.2}
                  step={0.01}
                  value={fireThresholds.vesdaFire1ObsPerM}
                  onChange={(e) => updateFireThresholds({ vesdaFire1ObsPerM: parseFloat(e.target.value) })}
                  className="w-full accent-[#13294B]"
                />
              </label>

              <label className="block">
                <span className="text-[#526075] block mb-1">
                  VESDA Min Flow: <strong className="text-[#172235]">{fireThresholds.vesdaMinFlowLpm} L/min</strong>
                </span>
                <input
                  type="range"
                  min={25}
                  max={45}
                  step={1}
                  value={fireThresholds.vesdaMinFlowLpm}
                  onChange={(e) => updateFireThresholds({ vesdaMinFlowLpm: parseInt(e.target.value, 10) })}
                  className="w-full accent-[#13294B]"
                />
              </label>
            </div>
          </div>
        </div>

        {/* 3D Performance & Floor Plans */}
        <div className="bg-[#FBF9F5]/95 rounded-xl border border-[#DDD5C5] p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-[#172235] flex items-center gap-2">
              <Gauge className="w-4 h-4 text-[#13294B]" />
              Location View Performance &amp; Quality
            </h3>
            <span className="text-xs font-mono text-[#526075]">
              {telemetry.fps} FPS • {telemetry.drawCalls} draw calls
            </span>
          </div>

          <div>
            <span className="text-xs font-medium text-[#526075] block mb-2">
              Graphics Quality Preset ({GRAPHICS_PRESETS[quality].pixelDensityLabel} DPR)
            </span>
            <div className="grid grid-cols-3 gap-2">
              {(['low', 'medium', 'high'] as GraphicsQuality[]).map((q) => (
                <button
                  key={q}
                  onClick={() => setQuality(q)}
                  className={`py-2 rounded-lg text-xs font-semibold uppercase border cursor-pointer ${
                    quality === q
                      ? 'bg-[#13294B] text-white border-[#13294B]'
                      : 'bg-[#F3EFE6] text-[#172235] border-[#DDD5C5]'
                  }`}
                >
                  {q}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2 text-xs">
            <label className="flex items-center justify-between p-2.5 rounded-lg bg-[#F3EFE6] border border-[#DDD5C5] cursor-pointer">
              <span className="font-medium text-[#172235]">Demand-Based Rendering (saves GPU when idle)</span>
              <input
                type="checkbox"
                checked={demandRendering}
                onChange={(e) => setDemandRendering(e.target.checked)}
                className="accent-[#13294B]"
              />
            </label>
            <label className="flex items-center justify-between p-2.5 rounded-lg bg-[#F3EFE6] border border-[#DDD5C5] cursor-pointer">
              <span className="font-medium text-[#172235]">Auto-Lower Quality if FPS Drops</span>
              <input
                type="checkbox"
                checked={autoAdjustQuality}
                onChange={(e) => setAutoAdjustQuality(e.target.checked)}
                className="accent-[#13294B]"
              />
            </label>
          </div>

          {/* Floor Plans & Device Data Management */}
          <div className="pt-2 border-t border-[#E2E8F0] space-y-2.5">
            <h4 className="text-sm font-bold text-[#172235]">Floor Plans &amp; Sensor Data</h4>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setFloorManagerOpen(true)}
                className="px-3.5 py-2 rounded-lg bg-[#FEF3C7] hover:bg-[#FDE68A] border border-[#EAB308] text-xs font-semibold text-[#13294B] flex items-center gap-1.5 cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5" />
                Import Floor Plan / .GLB
              </button>
              <button
                onClick={handleExportJSON}
                className="px-3.5 py-2 rounded-lg bg-white hover:bg-[#F3EFE6] border border-[#DDD5C5] text-xs font-semibold text-[#172235] flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                Export Sensors ({devices.length})
              </button>
              <button
                onClick={() => {
                  resetToDemoData();
                  setSavedNotice('Restored default 128 demonstration sensors.');
                  window.setTimeout(() => setSavedNotice(null), 4000);
                }}
                className="px-3.5 py-2 rounded-lg bg-white hover:bg-[#F3EFE6] border border-[#DDD5C5] text-xs font-semibold text-[#172235] flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset Device List
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Sensor Summary Table */}
      <div className="bg-[#FBF9F5]/95 rounded-xl border border-[#DDD5C5] p-5 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-[#172235]">
            Configured Demonstration Sensors ({devices.length})
          </h3>
          <span className="text-xs text-[#526075]">5 Terminal Levels</span>
        </div>
        <div className="overflow-x-auto max-h-72 overflow-y-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead className="sticky top-0 bg-[#F3EFE6] text-[#526075] border-b border-[#DDD5C5]">
              <tr>
                <th className="py-2 px-3">Device ID</th>
                <th className="py-2 px-3">Name</th>
                <th className="py-2 px-3">System</th>
                <th className="py-2 px-3">Floor</th>
                <th className="py-2 px-3">Zone</th>
                <th className="py-2 px-3">Panel / Loop</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {devices.slice(0, 40).map((d) => (
                <tr key={d.id} className="hover:bg-[#F3EFE6]">
                  <td className="py-2 px-3 font-mono font-semibold text-[#13294B]">{d.id}</td>
                  <td className="py-2 px-3 text-[#172235]">{d.name}</td>
                  <td className="py-2 px-3 text-[#526075] uppercase">{d.system.replace('_', ' ')}</td>
                  <td className="py-2 px-3 text-[#526075]">
                    {FLOORS_DATA.find((f) => f.id === d.floorId)?.name}
                  </td>
                  <td className="py-2 px-3 font-mono text-[#526075]">{d.zone}</td>
                  <td className="py-2 px-3 font-mono text-[#526075]">{d.panelReference}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
