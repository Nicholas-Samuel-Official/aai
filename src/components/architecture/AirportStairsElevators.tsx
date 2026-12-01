import React from 'react';
import { UNIT_BOX_GEO, UNIT_CYLINDER_GEO, UNIT_PLANE_GEO, SHARED_MATERIALS } from '../../utils/threeCache';

interface ElevatorsProps {
  currentFloorElevation: number;
}

export const AirportStairsElevators: React.FC<ElevatorsProps> = React.memo(() => {
  const shaftHeight = 4.2;

  return (
    <group position={[-20, 0, 10]}>
      {/* 1. Elevator Shaft Enclosure */}
      <group position={[0, shaftHeight / 2, 0]}>
        <mesh geometry={UNIT_BOX_GEO} scale={[4, shaftHeight, 0.2]} position={[0, 0, -2]} material={SHARED_MATERIALS.darkMetal} />
        <mesh geometry={UNIT_BOX_GEO} scale={[0.2, shaftHeight, 4]} position={[-2, 0, 0]} material={SHARED_MATERIALS.darkMetal} />
        <mesh geometry={UNIT_BOX_GEO} scale={[0.2, shaftHeight, 4]} position={[2, 0, 0]} material={SHARED_MATERIALS.darkMetal} />

        {/* Elevator Sliding Doors */}
        <group position={[0, -shaftHeight / 2 + 1.25, 2]}>
          <mesh geometry={UNIT_BOX_GEO} scale={[1.3, 2.5, 0.08]} position={[-0.7, 0, 0]} material={SHARED_MATERIALS.brushedSteel} />
          <mesh geometry={UNIT_BOX_GEO} scale={[1.3, 2.5, 0.08]} position={[0.7, 0, 0]} material={SHARED_MATERIALS.brushedSteel} />
          <mesh geometry={UNIT_PLANE_GEO} scale={[1.2, 0.28, 1]} position={[0, 1.45, 0.05]} material={SHARED_MATERIALS.cyanGlow} />
        </group>
      </group>

      {/* 2. Public Stairwell Flight */}
      <group position={[6.5, 0, 0]}>
        {[0, 1, 2, 3, 4, 5, 6, 7].map((stepIdx) => (
          <mesh
            key={stepIdx}
            geometry={UNIT_BOX_GEO}
            scale={[2.2, 0.25, 0.38]}
            position={[0, stepIdx * 0.25 + 0.125, -stepIdx * 0.38 + 1]}
            material={SHARED_MATERIALS.counterBase}
          />
        ))}
        <mesh
          geometry={UNIT_CYLINDER_GEO}
          scale={[0.03, 3.8, 0.03]}
          position={[-1.1, 1.75, -0.5]}
          rotation={[0.55, 0, 0]}
          material={SHARED_MATERIALS.brushedSteel}
        />
      </group>

      {/* 3. Visual Airport Escalator Run */}
      <group position={[11.2, 0, 0]}>
        {/* Inclined Escalator Truss */}
        <mesh
          geometry={UNIT_BOX_GEO}
          scale={[1.4, 0.45, 4.6]}
          position={[0, 1.3, -0.4]}
          rotation={[0.52, 0, 0]}
          material={SHARED_MATERIALS.darkMetal}
        />
        {/* Moving Balustrade Glass & Handrail */}
        {[-0.68, 0.68].map((bx, i) => (
          <mesh
            key={i}
            geometry={UNIT_BOX_GEO}
            scale={[0.06, 0.9, 4.6]}
            position={[bx, 1.85, -0.4]}
            rotation={[0.52, 0, 0]}
            material={SHARED_MATERIALS.brushedSteel}
          />
        ))}
      </group>
    </group>
  );
});
