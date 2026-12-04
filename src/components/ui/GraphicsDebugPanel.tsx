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
    <div className="absolute bottom-11 sm:bottom-14 left-2.5 right-2.5 sm:left-auto sm:right-4 z-40 sm:w-72 max-h-[74dvh] overflow-y-auto rounded-xl bg-[#FBF9F5] border border-[#DDD5C5] shadow-xl p-3.5 sm:p-4 text-xs select-none pointer-events-auto space-y-3">
      <div className="flex items-center justify-between border-b border-[#E5DEC9] pb-2">
        <div className="flex items-center gap-1.5 font-display font-bold text-sm uppercase tracking-wide text-[#13294B]">
          <Gauge className="w-4 h-4 text-[#D97706]" />
          <span>3D Performance Monitor</span>
        </div>
        <button
          onClick={() => setShowDebugPanel(false)}
          className="p-1 rounded hover:bg-[#EFE9DD] text-[#526075] cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="grid grid-cols-3 gap-2 font-mono text-center">
        <div className="p-2 rounded-lg bg-[#F3EFE6] border border-[#DDD5C5]">
          <span className="text-[10px] text-[#526075] block">FPS</span>
          <strong className="text-sm text-[#15803D]">{telemetry.fps}</strong>
        </div>
        <div className="p-2 rounded-lg bg-[#F3EFE6] border border-[#DDD5C5]">
          <span className="text-[10px] text-[#526075] block">CALLS</span>
          <strong className="text-sm text-[#172235]">{telemetry.drawCalls}</strong>
        </div>
        <div className="p-2 rounded-lg bg-[#F3EFE6] border border-[#DDD5C5]">
          <span className="text-[10px] text-[#526075] block">TRIS</span>
          <strong className="text-sm text-[#13294B]">
            {telemetry.triangles > 999 ? `${(telemetry.triangles / 1000).toFixed(1)}k` : telemetry.triangles}
          </strong>
        </div>
      </div>

      <div>
        <span className="text-[11px] font-semibold text-[#526075] block mb-1.5">
          Quality Preset ({preset.pixelDensityLabel} DPR)
        </span>
        <div className="grid grid-cols-3 gap-1.5">
          {(['low', 'medium', 'high'] as GraphicsQuality[]).map((q) => (
            <button
              key={q}
              onClick={() => setQuality(q)}
              className={`py-1.5 rounded-lg text-xs font-semibold uppercase cursor-pointer border ${
                quality === q
                  ? 'bg-[#13294B] text-[#FBF9F5] border-[#13294B]'
                  : 'bg-[#F3EFE6] text-[#172235] border-[#DDD5C5]'
              }`}
            >
              {q}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-1.5 pt-2 border-t border-[#E5DEC9]">
        <label className="flex items-center justify-between cursor-pointer text-[#172235]">
          <span>Demand Rendering</span>
          <input
            type="checkbox"
            checked={demandRendering}
            onChange={(e) => setDemandRendering(e.target.checked)}
            className="accent-[#13294B]"
          />
        </label>
        <label className="flex items-center justify-between cursor-pointer text-[#172235]">
          <span>Auto-Adjust on FPS Drop</span>
          <input
            type="checkbox"
            checked={autoAdjustQuality}
            onChange={(e) => setAutoAdjustQuality(e.target.checked)}
            className="accent-[#13294B]"
          />
        </label>
      </div>
    </div>
  );
};
