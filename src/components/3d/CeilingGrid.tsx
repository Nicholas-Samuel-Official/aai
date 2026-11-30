import React from 'react';
import * as THREE from 'three';

interface CeilingGridProps {
  width: number;
  length: number;
  height: number;
  isSelected: boolean;
  isDimmed: boolean;
  wireframe: boolean;
}

export const CeilingGrid: React.FC<CeilingGridProps> = ({
  width,
  length,
  height,
  isSelected,
  isDimmed,
  wireframe,
}) => {
  const ceilingColor = isSelected ? '#0369a1' : isDimmed ? '#0c1626' : '#1e293b';
  const edgeColor = isSelected ? '#38bdf8' : isDimmed ? '#1e293b' : '#334155';

  return (
    <group position={[0, height - 0.1, 0]}>
      {/* Ceiling Plane / Acoustic Baffle Panel */}
      <mesh receiveShadow>
        <boxGeometry args={[width * 0.98, 0.1, length * 0.98]} />
        <meshStandardMaterial
          color={ceilingColor}
          transparent
          opacity={isDimmed ? 0.05 : 0.4}
          roughness={0.7}
          metalness={0.1}
          wireframe={wireframe}
        />
      </mesh>

      {/* Ceiling Frame Edge / Cable Tray Perimeter */}
      <lineSegments>
        <edgesGeometry args={[new THREE.BoxGeometry(width * 0.98, 0.1, length * 0.98)]} />
        <lineBasicMaterial
          color={edgeColor}
          transparent
          opacity={isSelected ? 0.8 : isDimmed ? 0.15 : 0.4}
        />
      </lineSegments>

      {/* Technical MEP Grid Lines */}
      {!wireframe && !isDimmed && (
        <group position={[0, -0.06, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[width * 0.9, length * 0.9]} />
          <meshBasicMaterial
            color={isSelected ? '#38bdf8' : '#475569'}
            wireframe
            transparent
            opacity={0.15}
          />
        </group>
      )}
    </group>
  );
};
