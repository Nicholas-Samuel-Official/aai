import React from 'react';
import * as THREE from 'three';

interface FloorSlabProps {
  width: number;
  length: number;
  slabThickness?: number;
  color: string;
  isSelected: boolean;
  isDimmed: boolean;
  wireframe: boolean;
}

export const FloorSlab: React.FC<FloorSlabProps> = ({
  width,
  length,
  slabThickness = 0.45,
  color,
  isSelected,
  isDimmed,
  wireframe,
}) => {
  // Material tuning based on selection state
  const slabColor = isSelected ? '#0f2942' : isDimmed ? '#080d16' : '#0e1626';
  const edgeColor = isSelected ? '#00f2fe' : isDimmed ? '#1e293b' : '#38bdf8';
  const opacity = isDimmed ? 0.25 : 0.95;

  return (
    <group position={[0, -slabThickness / 2, 0]}>
      {/* Main Structural Slab */}
      <mesh receiveShadow castShadow>
        <boxGeometry args={[width, slabThickness, length]} />
        <meshStandardMaterial
          color={slabColor}
          roughness={0.4}
          metalness={0.3}
          wireframe={wireframe}
          transparent={isDimmed}
          opacity={opacity}
        />
      </mesh>

      {/* Engineering Edge Outline / Slab Trim */}
      <lineSegments>
        <edgesGeometry args={[new THREE.BoxGeometry(width, slabThickness, length)]} />
        <lineBasicMaterial
          color={edgeColor}
          transparent
          opacity={isSelected ? 1.0 : isDimmed ? 0.2 : 0.65}
          linewidth={isSelected ? 2 : 1}
        />
      </lineSegments>

      {/* Surface Accent Grid Lines for Engineering Aesthetics */}
      {!wireframe && !isDimmed && (
        <group position={[0, slabThickness / 2 + 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[width * 0.96, length * 0.96]} />
          <meshBasicMaterial
            color={isSelected ? '#00f2fe' : color}
            wireframe
            transparent
            opacity={isSelected ? 0.35 : 0.12}
          />
        </group>
      )}

      {/* Selected Floor Underglow Glow Ring */}
      {isSelected && (
        <mesh position={[0, -slabThickness / 2 - 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[width + 1.2, length + 1.2]} />
          <meshBasicMaterial
            color="#00f2fe"
            transparent
            opacity={0.25}
            side={THREE.DoubleSide}
          />
        </mesh>
      )}
    </group>
  );
};
