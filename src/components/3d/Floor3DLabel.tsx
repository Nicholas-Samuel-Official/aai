import React from 'react';
import { Html } from '@react-three/drei';
import { FloorData } from '../../types/floor';

interface Floor3DLabelProps {
  floor: FloorData;
  deviceCount: number;
  position: [number, number, number];
  isSelected: boolean;
  isHovered: boolean;
  onSelect: () => void;
  onPointerOver: () => void;
  onPointerOut: () => void;
}

export const Floor3DLabel: React.FC<Floor3DLabelProps> = React.memo(({
  floor,
  deviceCount,
  position,
  isSelected,
  isHovered,
  onSelect,
  onPointerOver,
  onPointerOut,
}) => {
  return (
    <group position={position}>
      <Html position={[0, 0, 0]} center distanceFactor={45} zIndexRange={[100, 0]}>
        <button
          onClick={(e) => {
            e.stopPropagation();
            onSelect();
          }}
          onMouseEnter={onPointerOver}
          onMouseLeave={onPointerOut}
          className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg transition-all cursor-pointer text-left shadow-md whitespace-nowrap border ${
            isSelected
              ? 'bg-[#2563EB] border-[#1D4ED8] text-white'
              : isHovered
              ? 'bg-white border-[#2563EB] text-[#172033]'
              : 'bg-white/95 border-[#D8DEE8] text-[#172033] hover:border-[#2563EB]'
          }`}
        >
          <span
            className={`flex items-center justify-center w-5 h-5 rounded text-[11px] font-bold ${
              isSelected ? 'bg-white text-[#2563EB]' : 'bg-[#EFF6FF] text-[#2563EB]'
            }`}
          >
            {floor.levelNumber}
          </span>
          <div className="flex flex-col">
            <span className="text-[11px] font-bold leading-tight">{floor.name}</span>
            <span className={`text-[9px] ${isSelected ? 'text-blue-100' : 'text-[#64748B]'}`}>
              {deviceCount} sensors
            </span>
          </div>
        </button>
      </Html>
    </group>
  );
});
