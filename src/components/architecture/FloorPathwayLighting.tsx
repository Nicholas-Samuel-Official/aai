import React, { useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { FloorData } from '../../types/floor';
import { AIRPORT_ROOMS } from '../../data/rooms';
import { UNIT_BOX_GEO, UNIT_CIRCLE_GEO, UNIT_PLANE_GEO } from '../../utils/threeCache';

interface FloorPathwayLightingProps {
  floor: FloorData;
  isSelected: boolean;
  isDimmed: boolean;
}

/**
 * High-performance emissive architectural lighting (ZERO dynamic pointLights).
 * Uses InstancedMesh for troffer housings, diffuser lenses, and floor pathway dots.
 */
export const FloorPathwayLighting: React.FC<FloorPathwayLightingProps> = React.memo(({
  floor,
  isDimmed,
}) => {
  const trofferBodyRef = useRef<THREE.InstancedMesh>(null);
  const trofferLensRef = useRef<THREE.InstancedMesh>(null);
  const markerRef = useRef<THREE.InstancedMesh>(null);

  const rooms = useMemo(
    () => AIRPORT_ROOMS.filter((r) => r.floorId === floor.id),
    [floor.id]
  );

  const { length: floorL } = floor.dimensions;
  const ceilingY = floor.height - 0.32;

  const theme = useMemo(() => {
    switch (floor.id) {
      case 'l0_basement':
        return { glow: '#eab308', runner: '#334155', accent: '#f59e0b' };
      case 'l4_cip_lounge':
        return { glow: '#f59e0b', runner: '#9C7A49', accent: '#fbbf24' };
      case 'l2_mezzanine':
        return { glow: '#eab308', runner: '#13294B', accent: '#fbbf24' };
      default:
        return { glow: '#FFFBEB', runner: '#C8B9A0', accent: '#D97706' };
    }
  }, [floor.id]);

  const pathwayWidth = 5.6;
  const pathwayLength = floorL * 0.88;

  const chevronPositions = useMemo(() => {
    const list: number[] = [];
    const step = 4.5;
    for (let z = -pathwayLength / 2 + 3; z <= pathwayLength / 2 - 3; z += step) {
      list.push(z);
    }
    return list;
  }, [pathwayLength]);

  const fixtures = useMemo(() => {
    const items: { x: number; z: number; w: number }[] = [];
    const spineCount = Math.max(2, Math.floor(pathwayLength / 9));
    const step = pathwayLength / (spineCount + 1);
    for (let i = 1; i <= spineCount; i++) {
      items.push({ x: 0, z: -pathwayLength / 2 + i * step, w: pathwayWidth * 0.72 });
    }
    for (const room of rooms) {
      const cx = (room.bounds.xMin + room.bounds.xMax) / 2;
      const cz = (room.bounds.zMin + room.bounds.zMax) / 2;
      const rW = room.bounds.xMax - room.bounds.xMin;
      const rL = room.bounds.zMax - room.bounds.zMin;
      const barW = Math.min(rW * 0.55, 7.5);
      items.push({ x: cx, z: cz - rL * 0.22, w: barW });
      items.push({ x: cx, z: cz + rL * 0.22, w: barW });
    }
    return items;
  }, [pathwayLength, pathwayWidth, rooms]);

  useLayoutEffect(() => {
    if (isDimmed) return;
    const dummy = new THREE.Object3D();

    if (trofferBodyRef.current && trofferLensRef.current) {
      fixtures.forEach((fx, idx) => {
        dummy.position.set(fx.x, ceilingY, fx.z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(fx.w, 0.08, 0.3);
        dummy.updateMatrix();
        trofferBodyRef.current!.setMatrixAt(idx, dummy.matrix);

        dummy.position.set(fx.x, ceilingY - 0.045, fx.z);
        dummy.scale.set(fx.w * 0.94, 0.02, 0.25);
        dummy.updateMatrix();
        trofferLensRef.current!.setMatrixAt(idx, dummy.matrix);
      });
      trofferBodyRef.current.instanceMatrix.needsUpdate = true;
      trofferLensRef.current.instanceMatrix.needsUpdate = true;
    }

    if (markerRef.current) {
      chevronPositions.forEach((z, idx) => {
        dummy.position.set(0, 0.028, z);
        dummy.rotation.set(-Math.PI / 2, 0, 0);
        dummy.scale.set(0.22, 0.22, 1);
        dummy.updateMatrix();
        markerRef.current!.setMatrixAt(idx, dummy.matrix);
      });
      markerRef.current.instanceMatrix.needsUpdate = true;
    }
  }, [fixtures, chevronPositions, ceilingY, isDimmed]);

  if (isDimmed) return null;

  return (
    <group name={`Pathway_Lighting_${floor.code}`}>
      {/* Main Circulation Spine Runner */}
      <mesh
        geometry={UNIT_PLANE_GEO}
        scale={[pathwayWidth, pathwayLength, 1]}
        position={[0, 0.018, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <meshStandardMaterial color={theme.runner} roughness={0.3} metalness={0.25} />
      </mesh>

      {/* Edge Guidance Strips */}
      <mesh
        geometry={UNIT_PLANE_GEO}
        scale={[0.14, pathwayLength, 1]}
        position={[-pathwayWidth / 2, 0.022, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <meshBasicMaterial color={theme.glow} />
      </mesh>
      <mesh
        geometry={UNIT_PLANE_GEO}
        scale={[0.14, pathwayLength, 1]}
        position={[pathwayWidth / 2, 0.022, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <meshBasicMaterial color={theme.glow} />
      </mesh>

      {/* Instanced Pathway Floor Markers */}
      <instancedMesh
        ref={markerRef}
        args={[UNIT_CIRCLE_GEO, undefined, chevronPositions.length]}
      >
        <meshBasicMaterial color={theme.accent} />
      </instancedMesh>

      {/* Instanced Ceiling Linear Troffers */}
      <instancedMesh
        ref={trofferBodyRef}
        args={[UNIT_BOX_GEO, undefined, fixtures.length]}
      >
        <meshStandardMaterial color="#0f172a" roughness={0.4} metalness={0.7} />
      </instancedMesh>

      <instancedMesh
        ref={trofferLensRef}
        args={[UNIT_BOX_GEO, undefined, fixtures.length]}
      >
        <meshBasicMaterial color="#e2f1ff" />
      </instancedMesh>
    </group>
  );
});
