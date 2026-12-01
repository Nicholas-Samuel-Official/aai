import React, { useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { UNIT_BOX_GEO, UNIT_CYLINDER_GEO } from '../../utils/threeCache';

interface StructuralColumnsProps {
  width: number;
  length: number;
  height: number;
  isSelected: boolean;
  isDimmed: boolean;
  wireframe: boolean;
  castShadow: boolean;
}

export const StructuralColumns: React.FC<StructuralColumnsProps> = React.memo(({
  width,
  length,
  height,
  isSelected,
  isDimmed,
  wireframe,
  castShadow,
}) => {
  const shaftRef = useRef<THREE.InstancedMesh>(null);
  const capRef = useRef<THREE.InstancedMesh>(null);

  const columns = useMemo(() => {
    const coords: [number, number][] = [];
    const spacingX = 11;
    const spacingZ = 10;
    const countX = Math.max(2, Math.floor((width - 6) / spacingX));
    const countZ = Math.max(2, Math.floor((length - 6) / spacingZ));
    const startX = -((countX - 1) * spacingX) / 2;
    const startZ = -((countZ - 1) * spacingZ) / 2;

    for (let i = 0; i < countX; i++) {
      for (let j = 0; j < countZ; j++) {
        coords.push([startX + i * spacingX, startZ + j * spacingZ]);
      }
    }
    return coords;
  }, [width, length]);

  useLayoutEffect(() => {
    const dummy = new THREE.Object3D();
    if (shaftRef.current) {
      columns.forEach(([cx, cz], idx) => {
        dummy.position.set(cx, height / 2, cz);
        dummy.scale.set(0.42, height, 0.42);
        dummy.rotation.set(0, 0, 0);
        dummy.updateMatrix();
        shaftRef.current!.setMatrixAt(idx, dummy.matrix);
      });
      shaftRef.current.instanceMatrix.needsUpdate = true;
    }

    if (capRef.current) {
      let cIdx = 0;
      columns.forEach(([cx, cz]) => {
        // Capital
        dummy.position.set(cx, height - 0.18, cz);
        dummy.scale.set(1.35, 0.34, 1.35);
        dummy.updateMatrix();
        capRef.current!.setMatrixAt(cIdx++, dummy.matrix);

        // Footing
        dummy.position.set(cx, 0.14, cz);
        dummy.scale.set(1.2, 0.28, 1.2);
        dummy.updateMatrix();
        capRef.current!.setMatrixAt(cIdx++, dummy.matrix);
      });
      capRef.current.instanceMatrix.needsUpdate = true;
    }
  }, [columns, height]);

  const colColor = isSelected ? '#38bdf8' : isDimmed ? '#1e293b' : '#334155';
  const capitalColor = isSelected ? '#00f2fe' : isDimmed ? '#0f172a' : '#1e293b';
  const opacity = isDimmed ? 0.2 : 0.95;

  return (
    <group>
      <instancedMesh
        ref={shaftRef}
        args={[UNIT_CYLINDER_GEO, undefined, columns.length]}
        castShadow={castShadow}
        frustumCulled
      >
        <meshStandardMaterial
          color={colColor}
          roughness={0.5}
          metalness={0.2}
          wireframe={wireframe}
          transparent={isDimmed}
          opacity={opacity}
        />
      </instancedMesh>

      <instancedMesh
        ref={capRef}
        args={[UNIT_BOX_GEO, undefined, columns.length * 2]}
        frustumCulled
      >
        <meshStandardMaterial
          color={capitalColor}
          roughness={0.45}
          metalness={0.25}
          wireframe={wireframe}
          transparent={isDimmed}
          opacity={opacity}
        />
      </instancedMesh>
    </group>
  );
});
