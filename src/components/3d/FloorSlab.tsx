import React, { useMemo } from 'react';
import * as THREE from 'three';
import { getCachedBoxEdges, UNIT_BOX_GEO, UNIT_PLANE_GEO } from '../../utils/threeCache';

interface FloorSlabProps {
  width: number;
  length: number;
  slabThickness?: number;
  color: string;
  isSelected: boolean;
  isDimmed: boolean;
  wireframe: boolean;
  receiveShadow: boolean;
}

export const FloorSlab: React.FC<FloorSlabProps> = React.memo(({
  width,
  length,
  slabThickness = 0.45,
  color,
  isSelected,
  isDimmed,
  wireframe,
  receiveShadow,
}) => {
  const slabColor = isSelected ? '#0f2942' : isDimmed ? '#080d16' : '#0e1626';
  const edgeColor = isSelected ? '#00f2fe' : isDimmed ? '#1e293b' : '#38bdf8';
  const opacity = isDimmed ? 0.25 : 0.96;

  const edgesGeo = useMemo(
    () => getCachedBoxEdges(width, slabThickness, length),
    [width, slabThickness, length]
  );

  return (
    <group position={[0, -slabThickness / 2, 0]}>
      {/* Main Structural Slab using shared unit box scaled */}
      <mesh
        geometry={UNIT_BOX_GEO}
        scale={[width, slabThickness, length]}
        receiveShadow={receiveShadow}
      >
        <meshStandardMaterial
          color={slabColor}
          roughness={0.45}
          metalness={0.25}
          wireframe={wireframe}
          transparent={isDimmed}
          opacity={opacity}
        />
      </mesh>

      {/* Cached Edge Trim */}
      <lineSegments geometry={edgesGeo}>
        <lineBasicMaterial
          color={edgeColor}
          transparent
          opacity={isSelected ? 0.95 : isDimmed ? 0.2 : 0.55}
        />
      </lineSegments>

      {/* Subtle Finished Surface Overlay */}
      {!wireframe && !isDimmed && (
        <mesh
          geometry={UNIT_PLANE_GEO}
          scale={[width * 0.96, length * 0.96, 1]}
          position={[0, slabThickness / 2 + 0.004, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <meshBasicMaterial
            color={isSelected ? '#00f2fe' : color}
            wireframe
            transparent
            opacity={isSelected ? 0.25 : 0.09}
          />
        </mesh>
      )}

      {/* Selected Floor Highlight Border */}
      {isSelected && (
        <mesh
          geometry={UNIT_PLANE_GEO}
          scale={[width + 1.0, length + 1.0, 1]}
          position={[0, -slabThickness / 2 - 0.04, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <meshBasicMaterial
            color="#00f2fe"
            transparent
            opacity={0.2}
            side={THREE.DoubleSide}
          />
        </mesh>
      )}
    </group>
  );
});
