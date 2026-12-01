import React, { useMemo } from 'react';
import { getCachedBoxEdges, UNIT_BOX_GEO, UNIT_PLANE_GEO } from '../../utils/threeCache';

interface CeilingGridProps {
  width: number;
  length: number;
  height: number;
  isSelected: boolean;
  isDimmed: boolean;
  wireframe: boolean;
}

export const CeilingGrid: React.FC<CeilingGridProps> = React.memo(({
  width,
  length,
  height,
  isSelected,
  isDimmed,
  wireframe,
}) => {
  const ceilingColor = isSelected ? '#0369a1' : isDimmed ? '#0c1626' : '#1e293b';
  const edgeColor = isSelected ? '#38bdf8' : isDimmed ? '#1e293b' : '#334155';

  const edgesGeo = useMemo(
    () => getCachedBoxEdges(width * 0.98, 0.1, length * 0.98),
    [width, length]
  );

  return (
    <group position={[0, height - 0.1, 0]}>
      <mesh geometry={UNIT_BOX_GEO} scale={[width * 0.98, 0.1, length * 0.98]}>
        <meshStandardMaterial
          color={ceilingColor}
          transparent
          opacity={isDimmed ? 0.05 : 0.38}
          roughness={0.7}
          metalness={0.1}
          wireframe={wireframe}
          depthWrite={false}
        />
      </mesh>

      <lineSegments geometry={edgesGeo}>
        <lineBasicMaterial
          color={edgeColor}
          transparent
          opacity={isSelected ? 0.75 : isDimmed ? 0.15 : 0.35}
        />
      </lineSegments>

      {!wireframe && !isDimmed && (
        <mesh
          geometry={UNIT_PLANE_GEO}
          scale={[width * 0.9, length * 0.9, 1]}
          position={[0, -0.06, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <meshBasicMaterial
            color={isSelected ? '#38bdf8' : '#475569'}
            wireframe
            transparent
            opacity={0.12}
          />
        </mesh>
      )}
    </group>
  );
});
