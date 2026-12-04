import React from 'react';
import { Grid, GizmoHelper, GizmoViewport } from '@react-three/drei';
import { useBuildingStore } from '../../store/useBuildingStore';

export const GridReference: React.FC = () => {
  const showGrid = useBuildingStore((s) => s.showGrid);
  const isExteriorView = useBuildingStore((s) => s.isExteriorView);

  if (!showGrid || isExteriorView) {
    return (
      <GizmoHelper alignment="bottom-right" margin={[72, 72]}>
        <GizmoViewport
          axisColors={['#dc2626', '#15803d', '#13294b']}
          labelColor="#ffffff"
        />
      </GizmoHelper>
    );
  }

  return (
    <group position={[0, -0.45, 0]}>
      <Grid
        args={[120, 120]}
        cellSize={2}
        cellThickness={0.65}
        cellColor="#CBD5E1"
        sectionSize={10}
        sectionThickness={1.1}
        sectionColor="#94A3B8"
        fadeDistance={120}
        fadeStrength={1.6}
      />

      <GizmoHelper alignment="bottom-right" margin={[72, 72]}>
        <GizmoViewport
          axisColors={['#dc2626', '#15803d', '#13294b']}
          labelColor="#ffffff"
        />
      </GizmoHelper>
    </group>
  );
};
