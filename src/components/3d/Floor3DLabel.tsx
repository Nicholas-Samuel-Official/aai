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
              ? 'bg-[#13294B] border-[#EAB308] text-[#FBF9F5]'
              : isHovered
              ? 'bg-[#FBF9F5] border-[#13294B] text-[#172235]'
              : 'bg-[#FBF9F5]/95 border-[#DDD5C5] text-[#172235] hover:border-[#13294B]'
          }`}
        >
          <span
            className={`flex items-center justify-center w-5 h-5 rounded text-[11px] font-display font-bold ${
              isSelected ? 'bg-[#EAB308] text-[#13294B]' : 'bg-[#13294B] text-[#FBF9F5]'
            }`}
          >
            L{floor.levelNumber}
          </span>
          <div className="flex flex-col">
            <span className="text-xs font-display font-bold leading-tight uppercase tracking-wide">
              {floor.name}
            </span>
            <span className={`text-[10px] font-mono ${isSelected ? 'text-[#FDE68A]' : 'text-[#526075]'}`}>
              {deviceCount} pts
            </span>
          </div>
        </button>
      </Html>
    </group>
  );
});
