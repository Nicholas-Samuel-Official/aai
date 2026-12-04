import React from 'react';
import { FLOORS_DATA } from '../../data/floors';
import { FloorLevel } from './FloorLevel';
import { LoopLines3D } from './LoopLines3D';
import { VesdaPipes3D } from './VesdaPipes3D';
import { SelectedSensorConnections3D } from './SelectedSensorConnections3D';
import { useBuildingStore } from '../../store/useBuildingStore';
import { UNIT_CYLINDER_GEO } from '../../utils/threeCache';

export const BuildingModel: React.FC = React.memo(() => {
  const isExploded = useBuildingStore((s) => s.isExploded);
  const explosionMultiplier = useBuildingStore((s) => s.explosionMultiplier);

  const totalExplodedHeight = (FLOORS_DATA.length - 1) * 12 * explosionMultiplier + 5;

  return (
    <group name="MAA_Terminal_3_Building">
      {FLOORS_DATA.map((floor, index) => (
        <FloorLevel key={floor.id} floor={floor} index={index} />
      ))}

      <LoopLines3D />
      <VesdaPipes3D />
      <SelectedSensorConnections3D />

      {isExploded && (
        <group name="Explosion_Guides" position={[0, totalExplodedHeight / 2, 0]}>
          <mesh geometry={UNIT_CYLINDER_GEO} scale={[0.07, totalExplodedHeight, 0.07]}>
            <meshBasicMaterial color="#00f2fe" transparent opacity={0.28} />
          </mesh>
          {[-23, 23].map((cx, i) =>
            [-15, 15].map((cz, j) => (
              <mesh
                key={`plumb-${i}-${j}`}
                geometry={UNIT_CYLINDER_GEO}
                scale={[0.035, totalExplodedHeight, 0.035]}
                position={[cx, 0, cz]}
              >
                <meshBasicMaterial color="#0284c7" transparent opacity={0.18} />
              </mesh>
            ))
          )}
        </group>
      )}
    </group>
  );
});
