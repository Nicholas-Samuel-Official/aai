import React, { useState } from 'react';
import { FLOORS_DATA } from '../../data/floors';
import { useELVStore } from '../../store/useELVStore';
import { useSimulationStore } from '../../store/useSimulationStore';

interface LightweightTerminalPreviewProps {
  onSelectFloor: (floorId: typeof FLOORS_DATA[number]['id']) => void;
}

/**
 * Lightweight preloaded isometric 5-level T3 preview for the Welcome Screen.
 * Renders instantaneously without mounting the full high-detail 3D WebGL scene.
 */
export const LightweightTerminalPreview: React.FC<LightweightTerminalPreviewProps> = ({
  onSelectFloor,
}) => {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const devices = useELVStore((s) => s.devices);
  const activeAlarmCount = useSimulationStore((s) => s.activeAlarmCount);

  const layers = [...FLOORS_DATA].reverse();

  return (
    <div className="relative w-full h-full flex flex-col justify-between p-5 rounded-2xl bg-gradient-to-br from-[#0b1326] via-[#09101f] to-[#060b16] border border-slate-800/90 overflow-hidden">
      {/* Subtle blueprint grid background */}
      <div
        className="absolute inset-0 opacity-20 pointer-events-none"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(56,189,248,0.14) 1px, transparent 1px), linear-gradient(to bottom, rgba(56,189,248,0.14) 1px, transparent 1px)',
          backgroundSize: '28px 28px',
        }}
      />

      {/* Top Tag */}
      <div className="relative z-10 flex items-center justify-between text-[11px] font-mono">
        <span className="px-2.5 py-1 rounded-md bg-slate-950/90 border border-cyan-500/40 text-cyan-300 font-bold">
          CONCEPTUAL DEMO MODEL · 5 LEVELS
        </span>
        <span className="text-slate-400">
          Ref: ~86,135 m² Overall T3 Integrated Area
        </span>
      </div>

      {/* Isometric 5-Level Terminal Stack Visualization */}
      <div className="relative z-10 flex-1 flex items-center justify-center my-2">
        <svg viewBox="0 0 540 330" className="w-full max-w-[520px] h-auto drop-shadow-2xl">
          <defs>
            <linearGradient id="slabGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#0f2942" />
              <stop offset="100%" stopColor="#0a1628" />
            </linearGradient>
          </defs>

          {/* Vertical alignment axes */}
          <line x1="270" y1="30" x2="270" y2="305" stroke="#0284c7" strokeOpacity="0.25" strokeDasharray="4 4" />
          <line x1="120" y1="80" x2="120" y2="275" stroke="#0284c7" strokeOpacity="0.18" strokeDasharray="3 3" />
          <line x1="420" y1="80" x2="420" y2="275" stroke="#0284c7" strokeOpacity="0.18" strokeDasharray="3 3" />

          {layers.map((floor, revIdx) => {
            const yBase = 58 + revIdx * 54;
            const isHovered = hoveredId === floor.id;
            const widthScale = floor.id === 'l4_cip_lounge' ? 0.78 : floor.id === 'l2_mezzanine' ? 0.88 : 1.0;
            const dx = 148 * widthScale;
            const dy = 34 * widthScale;
            const count = devices.filter((d) => d.floorId === floor.id).length;

            const pts = `${270},${yBase - dy} ${270 + dx},${yBase} ${270},${yBase + dy} ${270 - dx},${yBase}`;
            const strokeColor = activeAlarmCount > 0 && floor.id === 'l3_departure' ? '#ef4444' : isHovered ? '#00f2fe' : floor.accentColor;

            return (
              <g
                key={floor.id}
                className="cursor-pointer transition-transform duration-200"
                style={{ transform: isHovered ? 'translateY(-4px)' : 'translateY(0)' }}
                onMouseEnter={() => setHoveredId(floor.id)}
                onMouseLeave={() => setHoveredId(null)}
                onClick={() => onSelectFloor(floor.id)}
              >
                {/* Slab Thickness Rim */}
                <polygon
                  points={`${270 - dx},${yBase} ${270},${yBase + dy} ${270 + dx},${yBase} ${270 + dx},${yBase + 8} ${270},${yBase + dy + 8} ${270 - dx},${yBase + 8}`}
                  fill="#091322"
                  stroke={strokeColor}
                  strokeOpacity={0.5}
                  strokeWidth={1}
                />
                {/* Main Isometric Floorplate */}
                <polygon
                  points={pts}
                  fill={isHovered ? '#11304f' : 'url(#slabGrad)'}
                  fillOpacity={0.92}
                  stroke={strokeColor}
                  strokeWidth={isHovered ? 2.2 : 1.3}
                />

                {/* Conceptual ELV Nodes along floorplate */}
                {[-0.55, -0.2, 0.2, 0.55].map((t, idx) => (
                  <circle
                    key={idx}
                    cx={270 + t * dx * 0.8}
                    cy={yBase + (idx % 2 === 0 ? -4 : 6)}
                    r={3.2}
                    fill={idx === 0 ? '#ef4444' : idx === 1 ? '#06b6d4' : idx === 2 ? '#10b981' : '#eab308'}
                  />
                ))}

                {/* Level Callout */}
                <text
                  x={270 + dx + 14}
                  y={yBase + 4}
                  fill={isHovered ? '#00f2fe' : '#cbd5e1'}
                  fontSize="11"
                  fontFamily="JetBrains Mono, monospace"
                  fontWeight="700"
                >
                  {floor.code} · {floor.name}
                </text>
                <text
                  x={270 - dx - 14}
                  y={yBase + 4}
                  textAnchor="end"
                  fill="#94a3b8"
                  fontSize="10"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {count} demo pts
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Bottom Interactive Hint */}
      <div className="relative z-10 flex items-center justify-between text-[11px] font-mono text-slate-400 border-t border-slate-800/80 pt-3">
        <span>Click any level above to launch 3D Overview focused on that floor</span>
        <span className="text-emerald-400">Preloaded · 0ms WebGL Idle</span>
      </div>
    </div>
  );
};
