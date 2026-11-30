import React, { useMemo } from 'react';
import * as THREE from 'three';

interface PerimeterWallsProps {
  width: number;
  length: number;
  height: number;
  isSelected: boolean;
  isDimmed: boolean;
  wireframe: boolean;
  transparent: boolean;
}

export const PerimeterWalls: React.FC<PerimeterWallsProps> = ({
  width,
  length,
  height,
  isSelected,
  isDimmed,
  wireframe,
  transparent,
}) => {
  const wallThickness = 0.25;
  const glassColor = isSelected ? '#155e75' : isDimmed ? '#0c1626' : '#0369a1';
  const glassOpacity = isDimmed ? 0.08 : transparent ? (isSelected ? 0.35 : 0.22) : 0.85;
  const mullionColor = isSelected ? '#22d3ee' : isDimmed ? '#1e293b' : '#0284c7';

  // Define wall segments: North, South, East, West
  const walls = useMemo(() => {
    const halfW = width / 2;
    const halfL = length / 2;
    return [
      // North (+Z)
      { pos: [0, height / 2, halfL] as [number, number, number], size: [width, height, wallThickness] },
      // South (-Z)
      { pos: [0, height / 2, -halfL] as [number, number, number], size: [width, height, wallThickness] },
      // East (+X)
      { pos: [halfW, height / 2, 0] as [number, number, number], size: [wallThickness, height, length] },
      // West (-X)
      { pos: [-halfW, height / 2, 0] as [number, number, number], size: [wallThickness, height, length] },
    ];
  }, [width, length, height]);

  return (
    <group>
      {walls.map((wall, idx) => (
        <group key={idx} position={wall.pos}>
          {/* Glass / Facade Panel */}
          <mesh castShadow receiveShadow>
            <boxGeometry args={[wall.size[0], wall.size[1], wall.size[2]]} />
            <meshPhysicalMaterial
              color={glassColor}
              roughness={0.1}
              metalness={0.2}
              transmission={transparent ? 0.75 : 0}
              thickness={0.5}
              transparent
              opacity={glassOpacity}
              wireframe={wireframe}
            />
          </mesh>

          {/* Architectural Mullions / Outer Edges */}
          <lineSegments>
            <edgesGeometry args={[new THREE.BoxGeometry(wall.size[0], wall.size[1], wall.size[2])]} />
            <lineBasicMaterial
              color={mullionColor}
              transparent
              opacity={isSelected ? 0.85 : isDimmed ? 0.15 : 0.45}
            />
          </lineSegments>
        </group>
      ))}

      {/* Structural Corner Columns / Facade Mullion Caps */}
      {[-width / 2, width / 2].map((cx, i) =>
        [-length / 2, length / 2].map((cz, j) => (
          <mesh key={`corner-${i}-${j}`} position={[cx, height / 2, cz]}>
            <boxGeometry args={[0.5, height, 0.5]} />
            <meshStandardMaterial
              color={isSelected ? '#38bdf8' : isDimmed ? '#1e293b' : '#0f172a'}
              metalness={0.8}
              roughness={0.2}
              transparent={isDimmed}
              opacity={isDimmed ? 0.2 : 0.9}
            />
          </mesh>
        ))
      )}
    </group>
  );
};
