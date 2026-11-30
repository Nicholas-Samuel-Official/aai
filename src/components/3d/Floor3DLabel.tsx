import React from 'react';
import { Html } from '@react-three/drei';
import { FloorData } from '../../types/floor';

interface Floor3DLabelProps {
  floor: FloorData;
  position: [number, number, number];
  isSelected: boolean;
  isHovered: boolean;
  onSelect: () => void;
  onPointerOver: () => void;
  onPointerOut: () => void;
}

export const Floor3DLabel: React.FC<Floor3DLabelProps> = ({
  floor,
  position,
  isSelected,
  isHovered,
  onSelect,
  onPointerOver,
  onPointerOut,
}) => {
  return (
    <group position={position}>
      <Html
        position={[0, 0, 0]}
        center
        distanceFactor={45}
        zIndexRange={[100, 0]}
      >
        <button
          onClick={(e) => {
            e.stopPropagation();
            onSelect();
          }}
          onMouseEnter={onPointerOver}
          onMouseLeave={onPointerOut}
          className={`group flex items-center gap-2.5 px-3 py-1.5 rounded-md backdrop-blur-md transition-all duration-200 cursor-pointer text-left shadow-lg whitespace-nowrap border ${
            isSelected
              ? 'bg-cyan-950/90 border-cyan-400 text-cyan-200 shadow-cyan-500/30 scale-105 ring-2 ring-cyan-400/40'
              : isHovered
              ? 'bg-slate-900/90 border-sky-400 text-slate-100 shadow-sky-500/20 scale-102'
              : 'bg-slate-950/75 border-slate-700/60 text-slate-300 hover:border-cyan-500/50'
          }`}
          style={{ transformOrigin: 'left center' }}
        >
          {/* Level Indicator Badge */}
          <span
            className="flex items-center justify-center w-6 h-6 rounded text-xs font-mono font-bold tracking-wider"
            style={{
              backgroundColor: isSelected ? floor.accentColor : '#1e293b',
              color: isSelected ? '#030712' : '#94a3b8',
            }}
          >
            {floor.levelNumber}
          </span>

          {/* Level Info */}
          <div className="flex flex-col">
            <div className="flex items-center gap-1.5">
              <span className="font-mono text-[10px] uppercase tracking-wider text-slate-400 font-semibold">
                {floor.code}
              </span>
              <span className="w-1 h-1 rounded-full bg-cyan-400/60" />
              <span className="text-[11px] font-semibold text-slate-100 group-hover:text-cyan-300">
                {floor.name}
              </span>
            </div>
            <span className="text-[9px] text-slate-400 font-mono">
              {floor.areaSqMeters.toLocaleString()} m² • ELV Ready
            </span>
          </div>

          {/* Selection indicator diamond */}
          <div
            className={`w-1.5 h-1.5 rotate-45 ml-1 transition-all ${
              isSelected ? 'bg-cyan-400 shadow-[0_0_8px_#00f2fe]' : 'bg-slate-600 group-hover:bg-cyan-400'
            }`}
          />
        </button>
      </Html>
    </group>
  );
};
