import React, { useMemo } from 'react';
import * as THREE from 'three';
import { VESDA_NETWORKS } from '../../data/vesdaNetworks';
import { FLOORS_DATA } from '../../data/floors';
import { useBuildingStore } from '../../store/useBuildingStore';
import { useELVStore } from '../../store/useELVStore';
import { useSimulationStore } from '../../store/useSimulationStore';
import { UNIT_CONE_GEO, UNIT_CYLINDER_GEO, UNIT_RING_GEO } from '../../utils/threeCache';

export const VesdaPipes3D: React.FC = React.memo(() => {
  const isExploded = useBuildingStore((s) => s.isExploded);
  const explosionMultiplier = useBuildingStore((s) => s.explosionMultiplier);
  const floorVisibility = useBuildingStore((s) => s.floorVisibility);
  const systemVisibility = useELVStore((s) => s.systemVisibility);
  const vesdaRuntime = useSimulationStore((s) => s.vesdaRuntime);

  const precomputed = useMemo(() => {
    const up = new THREE.Vector3(0, 1, 0);
    return VESDA_NETWORKS.map((network) => {
      const floorIndex = FLOORS_DATA.findIndex((f) => f.id === network.floorId);
      const floor = FLOORS_DATA[floorIndex] || FLOORS_DATA[0];
      const segments = network.pipeSegments.map((seg) => {
        const start = new THREE.Vector3(...seg.startPoint);
        const end = new THREE.Vector3(...seg.endPoint);
        const dir = new THREE.Vector3().subVectors(end, start);
        const length = dir.length();
        const midpoint = new THREE.Vector3().addVectors(start, end).multiplyScalar(0.5);
        const quaternion = new THREE.Quaternion().setFromUnitVectors(up, dir.clone().normalize());
        return { id: seg.id, midpoint, quaternion, length };
      });
      return { network, floorIndex, floor, segments };
    });
  }, []);

  if (!systemVisibility.vesda) return null;

  return (
    <group name="VESDA_Pipe_Networks">
      {precomputed.map(({ network, floorIndex, floor, segments }) => {
        if (!floorVisibility[network.floorId]) return null;
        const floorY = isExploded ? floorIndex * 12 * explosionMultiplier : floor.baseElevation;
        const rt = vesdaRuntime[network.id];
        const pipeColor =
          rt?.status === 'Fire1'
            ? '#ef4444'
            : rt?.status === 'Action' || rt?.status === 'Alert'
            ? '#fb923c'
            : rt?.status === 'Fault'
            ? '#eab308'
            : '#f97316';

        return (
          <group key={network.id} position={[0, floorY, 0]}>
            {segments.map((seg) => (
              <mesh
                key={seg.id}
                geometry={UNIT_CYLINDER_GEO}
                scale={[0.055, seg.length, 0.055]}
                position={seg.midpoint}
                quaternion={seg.quaternion}
              >
                <meshStandardMaterial color={pipeColor} roughness={0.3} metalness={0.6} />
              </mesh>
            ))}

            {network.samplingPoints.map((sp) => (
              <group key={sp.id} position={sp.position}>
                <mesh
                  geometry={UNIT_CONE_GEO}
                  scale={[0.14, 0.28, 0.14]}
                  position={[0, -0.14, 0]}
                  rotation={[Math.PI, 0, 0]}
                >
                  <meshStandardMaterial color={pipeColor} metalness={0.4} />
                </mesh>
                <mesh
                  geometry={UNIT_RING_GEO}
                  scale={[0.2, 0.2, 1]}
                  position={[0, -0.28, 0]}
                  rotation={[-Math.PI / 2, 0, 0]}
                >
                  <meshBasicMaterial color="#00f2fe" transparent opacity={0.65} side={THREE.DoubleSide} />
                </mesh>
              </group>
            ))}
          </group>
        );
      })}
    </group>
  );
});
