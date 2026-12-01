import React from 'react';
import { Activity, Cpu, Eye, RotateCcw, Wifi, WifiOff } from 'lucide-react';
import { useSimulationStore } from '../../store/useSimulationStore';
import { useELVStore } from '../../store/useELVStore';
import { useBuildingStore } from '../../store/useBuildingStore';

function buildSparklinePoints(values: number[], min: number, max: number): string {
  if (values.length === 0) return '';
  const w = 160;
  const h = 38;
  const span = Math.max(1, max - min);
  return values
    .map((v, i) => {
      const x = (i / Math.max(1, values.length - 1)) * w;
      const clamped = Math.max(min, Math.min(max, v));
      const y = h - ((clamped - min) / span) * (h - 6) - 3;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');
}

export const BMSSensorSim: React.FC = () => {
  const bmsPoints = useSimulationStore((s) => s.bmsPoints);
  const events = useSimulationStore((s) => s.events);
  const setBmsOverride = useSimulationStore((s) => s.setBmsOverride);
  const toggleBmsPointComms = useSimulationStore((s) => s.toggleBmsPointComms);

  const setSelectedDeviceId = useELVStore((s) => s.setSelectedDeviceId);
  const setActiveViewMode = useELVStore((s) => s.setActiveViewMode);
  const setSelectedFloorId = useBuildingStore((s) => s.setSelectedFloorId);

  const bmsEvents = events.filter((e) => e.system === 'bms');

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl bg-slate-900/80 border border-emerald-500/30">
        <div className="flex items-center gap-2.5">
          <Cpu className="w-5 h-5 text-emerald-400" />
          <div>
            <h3 className="text-sm font-bold text-white">
              BMS Environmental &amp; Plant Sensor Telemetry ({bmsPoints.length} Demo Points)
            </h3>
            <p className="text-[10px] font-mono text-slate-400">
              Deterministic simulation timer · Override sliders update CCR &amp; 3D highlighting immediately
            </p>
          </div>
        </div>
        <span className="text-[10px] font-mono px-2 py-1 rounded bg-slate-950 border border-slate-800 text-emerald-300">
          BACnet IP / MS/TP Demo Bus
        </span>
      </div>

      {/* Sensor Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {bmsPoints.map((pt) => {
          const isAlarm = pt.value >= pt.alarmThreshold;
          const isWarning = !isAlarm && pt.value >= pt.warningThreshold;
          const statusLabel = !pt.commOnline
            ? 'COMMS FAULT'
            : isAlarm
            ? 'ALARM'
            : isWarning
            ? 'WARNING'
            : 'NORMAL';
          const badgeClass = !pt.commOnline
            ? 'bg-slate-800 text-amber-300 border-amber-500/60'
            : isAlarm
            ? 'bg-rose-950 text-rose-300 border-rose-500/60'
            : isWarning
            ? 'bg-amber-950 text-amber-300 border-amber-500/60'
            : 'bg-emerald-950 text-emerald-400 border-emerald-500/40';

          const sliderMin = Math.floor(pt.minNormal * 0.6);
          const sliderMax = Math.ceil(pt.alarmThreshold * 1.25);
          const sparkPoints = buildSparklinePoints(pt.history, sliderMin, sliderMax);
          const strokeColor = !pt.commOnline ? '#64748b' : isAlarm ? '#ef4444' : isWarning ? '#f59e0b' : '#10b981';

          return (
            <div
              key={pt.id}
              className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800 space-y-2.5"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-xs font-bold text-white">{pt.name}</div>
                  <div className="text-[10px] font-mono text-slate-400">
                    {pt.deviceId} · {pt.floorId} · {pt.zone}
                  </div>
                </div>
                <span className={`px-1.5 py-0.5 rounded text-[9px] font-mono font-bold border ${badgeClass}`}>
                  {statusLabel}
                </span>
              </div>

              {/* Numeric Reading + Live Trend Sparkline */}
              <div className="flex items-center justify-between bg-slate-950/90 p-2.5 rounded-lg border border-slate-800/80">
                <div>
                  <div className="text-[9px] font-mono text-slate-500 uppercase">{pt.category}</div>
                  <div className="text-xl font-bold font-mono text-white">
                    {pt.commOnline ? `${pt.value} ${pt.unit}` : '---'}
                  </div>
                  <div className="text-[9px] font-mono text-slate-500">
                    Warn: {pt.warningThreshold} · Alarm: {pt.alarmThreshold} {pt.unit}
                  </div>
                </div>
                <svg width="160" height="38" className="overflow-visible">
                  <polyline
                    fill="none"
                    stroke={strokeColor}
                    strokeWidth="2"
                    points={sparkPoints}
                  />
                </svg>
              </div>

              {/* Manual Override Slider */}
              <div className="space-y-1 text-[10px] font-mono">
                <div className="flex items-center justify-between text-slate-400">
                  <span>Simulate Value Override</span>
                  {pt.manualOverride !== null && (
                    <button
                      onClick={() => setBmsOverride(pt.id, null)}
                      className="text-cyan-400 hover:text-cyan-200 flex items-center gap-1 cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" /> Auto
                    </button>
                  )}
                </div>
                <input
                  type="range"
                  min={sliderMin}
                  max={sliderMax}
                  step={pt.category === 'Air Quality (CO2)' ? 10 : 0.5}
                  value={pt.value}
                  onChange={(e) => setBmsOverride(pt.id, parseFloat(e.target.value))}
                  className="w-full accent-emerald-400"
                />
              </div>

              <div className="flex items-center justify-between pt-1 border-t border-slate-800/80 text-[10px] font-mono">
                <button
                  onClick={() => toggleBmsPointComms(pt.id)}
                  className={`px-2 py-1 rounded flex items-center gap-1 cursor-pointer border ${
                    pt.commOnline
                      ? 'bg-slate-950 border-slate-700 text-slate-300 hover:border-amber-500/60'
                      : 'bg-emerald-950 border-emerald-500/60 text-emerald-300'
                  }`}
                >
                  {pt.commOnline ? <WifiOff className="w-3 h-3" /> : <Wifi className="w-3 h-3" />}
                  {pt.commOnline ? 'Drop Comms' : 'Restore Comms'}
                </button>
                <button
                  onClick={() => {
                    setSelectedFloorId(pt.floorId);
                    setSelectedDeviceId(pt.deviceId);
                    setActiveViewMode('3d_viewer');
                  }}
                  className="text-cyan-400 hover:text-cyan-200 flex items-center gap-1 cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5" /> 3D Sensor
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Historical BMS Event Timeline */}
      <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-2">
        <div className="flex items-center gap-2 text-xs font-mono font-bold text-white">
          <Activity className="w-4 h-4 text-emerald-400" />
          <span>BMS Historical Event Timeline ({bmsEvents.length})</span>
        </div>
        {bmsEvents.length === 0 ? (
          <div className="p-3 rounded-lg bg-slate-950/70 text-[11px] font-mono text-slate-500">
            All BMS points operating within normal deterministic range. Move any slider past its threshold or drop comms to generate events.
          </div>
        ) : (
          <div className="space-y-1.5 max-h-40 overflow-y-auto">
            {bmsEvents.map((evt) => (
              <div
                key={evt.id}
                className="p-2 rounded-lg bg-slate-950/90 border border-slate-800 flex items-center justify-between text-[11px] font-mono"
              >
                <span className="text-slate-200">{evt.message}</span>
                <span className="text-slate-400 ml-3 shrink-0">{evt.timestamp}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
