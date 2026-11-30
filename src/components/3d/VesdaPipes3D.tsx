import React from 'react';
import * as THREE from 'three';
import { VESDA_NETWORKS } from '../../data/vesdaNetworks';
import { FLOORS_DATA } from '../../data/floors';
import { useBuildingStore } from '../../store/useBuildingStore';
import { useELVStore } from '../../store/useELVStore';

export const VesdaPipes3D: React.FC = () => {
  const isExploded = useBuildingStore((s) => s.isExploded);
  const explosionMultiplier = useBuildingStore((s) => s.explosionMultiplier);
  const systemVisibility = useELVStore((s) => s.systemVisibility);

  // If VESDA system is toggled off, hide pipe networks
  if (!systemVisibility.vesda) return null;

  return (
    <group name="VESDA_Pipe_Networks">
      {VESDA_NETWORKS.map((network) => {
        const floorIndex = FLOORS_DATA.findIndex((f) => f.id === network.floorId);
        const floor = FLOORS_DATA[floorIndex] || FLOORS_DATA[0];
        const floorY = isExploded
          ? floorIndex * 12 * explosionMultiplier
          : floor.baseElevation;

        return (
          <group key={network.id} position={[0, floorY, 0]}>
            {/* 1. Physical Aspirating Pipes */}
            {network.pipeSegments.map((segment) => {
              const start = new THREE.Vector3(...segment.startPoint);
              const end = new THREE.Vector3(...segment.endPoint);
              const direction = new THREE.Vector3().subVectors(end, start);
              const length = direction.length();
              const midpoint = new THREE.Vector3().addVectors(start, end).multiplyScalar(0.5);

              // Calculate orientation quaternion to align cylinder between start and end
              const orientation = new THREE.Quaternion();
              const up = new THREE.Vector3(0, 1, 0);
              const dirNorm = direction.clone().normalize();
              orientation.setFromUnitVectors(up, dirNorm);

              const radius = segment.diameterMm / 2000; // In meters (approx 0.05m visual)

              return (
                <group key={segment.id} position={midpoint} quaternion={orientation}>
                  <mesh castShadow>
                    <cylinderGeometry args={[0.06, 0.06, length, 12]} />
                    <meshStandardMaterial
                      color="#f97316" // Industrial safety orange aspirating pipe
                      roughness={0.3}
                      metalness={0.6}
                    />
                  </mesh>
                </group>
              );
            })}

            {/* 2. Capillary Sampling Points with Indicator Cones */}
            {network.samplingPoints.map((sp) => (
              <group key={sp.id} position={sp.position}>
                {/* Sampling Hole Dropper Nozzle */}
                <mesh position={[0, -0.15, 0]}>
                  <coneGeometry args={[0.15, 0.3, 12]} />
                  <meshStandardMaterial color="#f97316" metalness={0.4} />
                </mesh>
                {/* Flow Intake Indicator Halo */}
                <mesh position={[0, -0.3, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                  <ringGeometry args={[0.1, 0.22, 16]} />
                  <meshBasicMaterial color="#00f2fe" transparent opacity={0.7} side={THREE.DoubleSide} />
                </mesh>
              </group>
            ))}
          </group>
        );
      })}
    </group>
  );
};
