import React, { useMemo } from 'react';
import * as THREE from 'three';
import { Line } from '@react-three/drei';
import { useLoopStore } from '../../store/useLoopStore';
import { useELVStore } from '../../store/useELVStore';
import { useBuildingStore } from '../../store/useBuildingStore';
import { FLOORS_DATA } from '../../data/floors';

export const LoopLines3D: React.FC = () => {
  const selectedLoopId = useLoopStore((s) => s.selectedLoopId);
  const showLoopLines = useLoopStore((s) => s.showLoopLines);
  const loops = useLoopStore((s) => s.loops);

  const devices = useELVStore((s) => s.devices);
  const isExploded = useBuildingStore((s) => s.isExploded);
  const explosionMultiplier = useBuildingStore((s) => s.explosionMultiplier);

  const currentLoop = loops.find((l) => l.id === selectedLoopId);

  // Calculate ordered 3D world points for all assigned devices in the loop
  const points = useMemo(() => {
    if (!currentLoop || !showLoopLines) return [];

    const pts: THREE.Vector3[] = [];

    for (const devId of currentLoop.assignedDeviceIds) {
      const dev = devices.find((d) => d.id === devId);
      if (!dev) continue;

      const floorIndex = FLOORS_DATA.findIndex((f) => f.id === dev.floorId);
      const floor = FLOORS_DATA[floorIndex] || FLOORS_DATA[0];

      const floorY = isExploded
        ? floorIndex * 12 * explosionMultiplier
        : floor.baseElevation;

      pts.push(
        new THREE.Vector3(
          dev.position.x,
          floorY + dev.position.y,
          dev.position.z
        )
      );
    }

    return pts;
  }, [currentLoop, showLoopLines, devices, isExploded, explosionMultiplier]);

  if (!currentLoop || !showLoopLines || points.length < 2) {
    return null;
  }

  return (
    <group name={`Loop_Lines_${currentLoop.id}`}>
      {/* 1. Main Logical Circuit Loop Trace Line (Drei Line2) */}
      <Line
        points={points}
        color={currentLoop.color || '#ef4444'}
        lineWidth={2.5}
        transparent
        opacity={0.85}
      />

      {/* 2. Sequence Node Indicator Orbs */}
      {points.map((pt, idx) => (
        <group key={idx} position={pt}>
          <mesh>
            <sphereGeometry args={[0.22, 12, 12]} />
            <meshBasicMaterial color={currentLoop.color || '#ef4444'} />
          </mesh>
          <mesh>
            <sphereGeometry args={[0.35, 12, 12]} />
            <meshBasicMaterial
              color="#00f2fe"
              wireframe
              transparent
              opacity={0.4}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
};
