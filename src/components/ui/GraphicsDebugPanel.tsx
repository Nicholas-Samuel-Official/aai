import React from 'react';
import { Gauge, X } from 'lucide-react';
import {
  GRAPHICS_PRESETS,
  GraphicsQuality,
  useGraphicsStore,
} from '../../store/useGraphicsStore';

export const GraphicsDebugPanel: React.FC = () => {
  const quality = useGraphicsStore((s) => s.quality);
  const setQuality = useGraphicsStore((s) => s.setQuality);
  const autoAdjustQuality = useGraphicsStore((s) => s.autoAdjustQuality);
  const setAutoAdjustQuality = useGraphicsStore((s) => s.setAutoAdjustQuality);
  const showDebugPanel = useGraphicsStore((s) => s.showDebugPanel);
  const setShowDebugPanel = useGraphicsStore((s) => s.setShowDebugPanel);
  const demandRendering = useGraphicsStore((s) => s.demandRendering);
  const setDemandRendering = useGraphicsStore((s) => s.setDemandRendering);
  const telemetry = useGraphicsStore((s) => s.telemetrySnapshot);

  if (!showDebugPanel) return null;

  const preset = GRAPHICS_PRESETS[quality];

  return (
    <div className="absolute bottom-14 right-4 z-40 w-72 rounded-xl bg-white border border-[#D8DEE8] shadow-xl p-4 text-xs select-none pointer-events-auto space-y-3">
      <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-2">
        <div className="flex items-center gap-1.5 font-bold text-[#172033]">
          <Gauge className="w-4 h-4 text-[#2563EB]" />
          <span>3D Performance Monitor</span>
        </div>
        <button
          onClick={() => setShowDebugPanel(false)}
          className="p-1 rounded hover:bg-[#F5F7FA] text-[#64748B] cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="grid grid-cols-3 gap-2 font-mono text-center">
        <div className="p-2 rounded-lg bg-[#F5F7FA] border border-[#D8DEE8]">
          <span className="text-[10px] text-[#64748B] block">FPS</span>
          <strong className="text-sm text-[#16A34A]">{telemetry.fps}</strong>
        </div>
        <div className="p-2 rounded-lg bg-[#F5F7FA] border border-[#D8DEE8]">
          <span className="text-[10px] text-[#64748B] block">CALLS</span>
          <strong className="text-sm text-[#172033]">{telemetry.drawCalls}</strong>
        </div>
        <div className="p-2 rounded-lg bg-[#F5F7FA] border border-[#D8DEE8]">
          <span className="text-[10px] text-[#64748B] block">TRIS</span>
          <strong className="text-sm text-[#2563EB]">
            {telemetry.triangles > 999 ? `${(telemetry.triangles / 1000).toFixed(1)}k` : telemetry.triangles}
          </strong>
        </div>
      </div>

      <div>
        <span className="text-[11px] font-semibold text-[#64748B] block mb-1.5">
          Quality Preset ({preset.pixelDensityLabel} DPR)
        </span>
        <div className="grid grid-cols-3 gap-1.5">
          {(['low', 'medium', 'high'] as GraphicsQuality[]).map((q) => (
            <button
              key={q}
              onClick={() => setQuality(q)}
              className={`py-1.5 rounded-lg text-xs font-semibold uppercase cursor-pointer border ${
                quality === q
                  ? 'bg-[#2563EB] text-white border-[#2563EB]'
                  : 'bg-[#F5F7FA] text-[#172033] border-[#D8DEE8]'
              }`}
            >
              {q}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-1.5 pt-2 border-t border-[#E2E8F0]">
        <label className="flex items-center justify-between cursor-pointer text-[#172033]">
          <span>Demand Rendering</span>
          <input
            type="checkbox"
            checked={demandRendering}
            onChange={(e) => setDemandRendering(e.target.checked)}
            className="accent-[#2563EB]"
          />
        </label>
        <label className="flex items-center justify-between cursor-pointer text-[#172033]">
          <span>Auto-Adjust on FPS Drop</span>
          <input
            type="checkbox"
            checked={autoAdjustQuality}
            onChange={(e) => setAutoAdjustQuality(e.target.checked)}
            className="accent-[#2563EB]"
          />
        </label>
      </div>
    </div>
  );
};
