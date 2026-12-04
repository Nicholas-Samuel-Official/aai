import React, { useMemo } from 'react';
import { getCachedBoxEdges, UNIT_BOX_GEO } from '../../utils/threeCache';

interface PerimeterWallsProps {
  width: number;
  length: number;
  height: number;
  isSelected: boolean;
  isDimmed: boolean;
  wireframe: boolean;
  transparent: boolean;
}

export const PerimeterWalls: React.FC<PerimeterWallsProps> = React.memo(({
  width,
  length,
  height,
  isSelected,
  isDimmed,
  wireframe,
  transparent,
}) => {
  const wallThickness = 0.22;
  const glassColor = isSelected ? '#3B82A6' : isDimmed ? '#94A3B8' : '#5B98BD';
  const glassOpacity = isDimmed ? 0.08 : transparent ? (isSelected ? 0.26 : 0.16) : 0.68;
  const mullionColor = isSelected ? '#D97706' : isDimmed ? '#94A3B8' : '#13294B';

  const walls = useMemo(() => {
    const halfW = width / 2;
    const halfL = length / 2;
    return [
      { pos: [0, height / 2, halfL] as [number, number, number], size: [width, height, wallThickness] as [number, number, number] },
      { pos: [0, height / 2, -halfL] as [number, number, number], size: [width, height, wallThickness] as [number, number, number] },
      { pos: [halfW, height / 2, 0] as [number, number, number], size: [wallThickness, height, length] as [number, number, number] },
      { pos: [-halfW, height / 2, 0] as [number, number, number], size: [wallThickness, height, length] as [number, number, number] },
    ];
  }, [width, length, height]);

  const edgeGeos = useMemo(
    () => walls.map((w) => getCachedBoxEdges(w.size[0], w.size[1], w.size[2])),
    [walls]
  );

  // Shared materials for this floor's walls & corners
  const glassMat = useMemo(
    () => ({
      color: glassColor,
      roughness: 0.15,
      metalness: 0.25,
      transparent: true,
      opacity: glassOpacity,
      wireframe,
      depthWrite: !transparent,
    }),
    [glassColor, glassOpacity, wireframe, transparent]
  );

  return (
    <group>
      {walls.map((wall, idx) => (
        <group key={idx} position={wall.pos}>
          {/* Fast non-transmissive glazed curtain wall */}
          <mesh geometry={UNIT_BOX_GEO} scale={wall.size}>
            <meshStandardMaterial {...glassMat} />
          </mesh>

          <lineSegments geometry={edgeGeos[idx]}>
            <lineBasicMaterial
              color={mullionColor}
              transparent
              opacity={isSelected ? 0.85 : isDimmed ? 0.15 : 0.4}
            />
          </lineSegments>
        </group>
      ))}

      {/* Corner Structural Mullion Caps */}
      {[-width / 2, width / 2].map((cx, i) =>
        [-length / 2, length / 2].map((cz, j) => (
          <mesh
            key={`corner-${i}-${j}`}
            geometry={UNIT_BOX_GEO}
            scale={[0.5, height, 0.5]}
            position={[cx, height / 2, cz]}
          >
            <meshStandardMaterial
              color={isSelected ? '#38bdf8' : isDimmed ? '#1e293b' : '#0f172a'}
              metalness={0.75}
              roughness={0.25}
              transparent={isDimmed}
              opacity={isDimmed ? 0.2 : 0.92}
            />
          </mesh>
        ))
      )}
    </group>
  );
});
