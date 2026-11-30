import React from 'react';
import { FLOORS_DATA } from '../../data/floors';
import { FloorLevel } from './FloorLevel';
import { LoopLines3D } from './LoopLines3D';
import { VesdaPipes3D } from './VesdaPipes3D';
import { useBuildingStore } from '../../store/useBuildingStore';

export const BuildingModel: React.FC = () => {
  const isExploded = useBuildingStore((s) => s.isExploded);
  const explosionMultiplier = useBuildingStore((s) => s.explosionMultiplier);

  // Approximate building vertical height in exploded mode
  const totalExplodedHeight = (FLOORS_DATA.length - 1) * 12 * explosionMultiplier + 5;

  return (
    <group name="MAA_Terminal_3_Building">
      {/* 5 Levels of Terminal 3 */}
      {FLOORS_DATA.map((floor, index) => (
        <FloorLevel key={floor.id} floor={floor} index={index} />
      ))}

      {/* 3D Logical Fire Alarm Loop Sequence Connections */}
      <LoopLines3D />

      {/* 3D Physical VESDA Aspirating Pipe Networks */}
      <VesdaPipes3D />

      {/* Engineering Vertical Guide Lines (Plumb Lines) when Exploded */}
      {isExploded && (
        <group name="Explosion_Guides" position={[0, totalExplodedHeight / 2, 0]}>
          {/* Central Alignment Core Axis */}
          <mesh>
            <cylinderGeometry args={[0.08, 0.08, totalExplodedHeight, 8]} />
            <meshBasicMaterial color="#00f2fe" transparent opacity={0.3} />
          </mesh>

          {/* Corner Structural Reference Traces */}
          {[-23, 23].map((cx, i) =>
            [-15, 15].map((cz, j) => (
              <mesh key={`plumb-${i}-${j}`} position={[cx, 0, cz]}>
                <cylinderGeometry args={[0.04, 0.04, totalExplodedHeight, 6]} />
                <meshBasicMaterial color="#0284c7" transparent opacity={0.2} />
              </mesh>
            ))
          )}
        </group>
      )}
    </group>
  );
};
