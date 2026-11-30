import React, { useMemo } from 'react';
import * as THREE from 'three';

interface StructuralColumnsProps {
  width: number;
  length: number;
  height: number;
  isSelected: boolean;
  isDimmed: boolean;
  wireframe: boolean;
}

export const StructuralColumns: React.FC<StructuralColumnsProps> = ({
  width,
  length,
  height,
  isSelected,
  isDimmed,
  wireframe,
}) => {
  // Generate column coordinates based on a regular 9m grid inside the perimeter
  const columns = useMemo(() => {
    const coords: [number, number][] = [];
    const spacingX = 10;
    const spacingZ = 9;

    const countX = Math.floor((width - 6) / spacingX);
    const countZ = Math.floor((length - 6) / spacingZ);

    const startX = -((countX - 1) * spacingX) / 2;
    const startZ = -((countZ - 1) * spacingZ) / 2;

    for (let i = 0; i < countX; i++) {
      for (let j = 0; j < countZ; j++) {
        coords.push([startX + i * spacingX, startZ + j * spacingZ]);
      }
    }
    return coords;
  }, [width, length]);

  const columnRadius = 0.45;
  const colColor = isSelected ? '#38bdf8' : isDimmed ? '#1e293b' : '#334155';
  const capitalColor = isSelected ? '#00f2fe' : isDimmed ? '#0f172a' : '#1e293b';
  const opacity = isDimmed ? 0.2 : 0.95;

  return (
    <group>
      {columns.map(([cx, cz], idx) => (
        <group key={idx} position={[cx, 0, cz]}>
          {/* Main Column Shaft (Cylindrical Concrete Column) */}
          <mesh position={[0, height / 2, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[columnRadius, columnRadius, height, 16]} />
            <meshStandardMaterial
              color={colColor}
              roughness={0.5}
              metalness={0.2}
              wireframe={wireframe}
              transparent={isDimmed}
              opacity={opacity}
            />
          </mesh>

          {/* Column Capital / Drop Panel Head at ceiling connection */}
          <mesh position={[0, height - 0.2, 0]}>
            <boxGeometry args={[1.5, 0.4, 1.5]} />
            <meshStandardMaterial
              color={capitalColor}
              roughness={0.4}
              metalness={0.3}
              wireframe={wireframe}
              transparent={isDimmed}
              opacity={opacity}
            />
          </mesh>

          {/* Structural Column Footing Pedestal */}
          <mesh position={[0, 0.15, 0]}>
            <boxGeometry args={[1.3, 0.3, 1.3]} />
            <meshStandardMaterial
              color={capitalColor}
              roughness={0.6}
              metalness={0.1}
              wireframe={wireframe}
              transparent={isDimmed}
              opacity={opacity}
            />
          </mesh>

          {/* Vertical Engineering Line Accent for Selected state */}
          {isSelected && (
            <lineSegments position={[0, height / 2, 0]}>
              <edgesGeometry args={[new THREE.CylinderGeometry(columnRadius + 0.02, columnRadius + 0.02, height, 8)]} />
              <lineBasicMaterial color="#00f2fe" transparent opacity={0.6} />
            </lineSegments>
          )}
        </group>
      ))}
    </group>
  );
};
