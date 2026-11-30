import React from 'react';
import { Grid, GizmoHelper, GizmoViewport } from '@react-three/drei';
import { useBuildingStore } from '../../store/useBuildingStore';

export const GridReference: React.FC = () => {
  const showGrid = useBuildingStore((s) => s.showGrid);

  if (!showGrid) {
    return (
      <GizmoHelper alignment="bottom-right" margin={[80, 80]}>
        <GizmoViewport
          axisColors={['#ef4444', '#10b981', '#3b82f6']}
          labelColor="#ffffff"
        />
      </GizmoHelper>
    );
  }

  return (
    <group position={[0, -0.6, 0]}>
      {/* High-tech Engineering Ground Grid */}
      <Grid
        args={[160, 160]}
        cellSize={2}
        cellThickness={0.8}
        cellColor="#0f2b48"
        sectionSize={10}
        sectionThickness={1.4}
        sectionColor="#00e5ff"
        fadeDistance={140}
        fadeStrength={1.5}
        infiniteGrid
      />

      {/* Axis Compass & Terminal Survey Coordinates Reference */}
      <group position={[0, -0.05, 0]}>
        {/* Cardinal North Indicator (Airfield Apron Direction) */}
        <group position={[0, 0, -45]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <coneGeometry args={[1.5, 4, 3]} />
            <meshBasicMaterial color="#00f2fe" wireframe />
          </mesh>
        </group>

        {/* Airport Apron Ground Shadow Catcher */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[200, 200]} />
          <shadowMaterial opacity={0.4} />
        </mesh>
      </group>

      {/* 3D Axis Gizmo in bottom right of viewport */}
      <GizmoHelper alignment="bottom-right" margin={[80, 80]}>
        <GizmoViewport
          axisColors={['#ef4444', '#10b981', '#3b82f6']}
          labelColor="#ffffff"
        />
      </GizmoHelper>
    </group>
  );
};
