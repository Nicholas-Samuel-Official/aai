import React, { useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { FloorId } from '../../types/floor';
import { UNIT_BOX_GEO, UNIT_CYLINDER_GEO, SHARED_MATERIALS } from '../../utils/threeCache';

interface AirportFurnishingsProps {
  floorId: FloorId;
  isDimmed: boolean;
}

interface BoxPlacement {
  pos: [number, number, number];
  scale: [number, number, number];
  rotY?: number;
}

/**
 * Instanced conceptual airport furnishings (check-in counters, seating rows, FIDS boards,
 * baggage carousels, BHS conveyors, X-ray screening lanes, CIP lounge sofas, technical racks).
 * Renders dozens of recognizable architectural details in ~6 draw calls per floor.
 */
export const AirportFurnishings: React.FC<AirportFurnishingsProps> = React.memo(({
  floorId,
  isDimmed,
}) => {
  const baseRef = useRef<THREE.InstancedMesh>(null);
  const topRef = useRef<THREE.InstancedMesh>(null);
  const seatRef = useRef<THREE.InstancedMesh>(null);
  const screenRef = useRef<THREE.InstancedMesh>(null);
  const carouselRef = useRef<THREE.InstancedMesh>(null);

  const layout = useMemo(() => {
    const bases: BoxPlacement[] = [];
    const tops: BoxPlacement[] = [];
    const seats: BoxPlacement[] = [];
    const screens: BoxPlacement[] = [];
    const carousels: BoxPlacement[] = [];

    if (floorId === 'l0_basement') {
      // BHS conveyor lines
      for (const z of [2, 6.5, 11]) {
        bases.push({ pos: [-6, 0.45, z], scale: [26, 0.9, 1.4] });
        tops.push({ pos: [-6, 0.95, z], scale: [25.8, 0.12, 1.2] });
      }
      // MTR Server Racks
      for (let i = 0; i < 4; i++) {
        bases.push({ pos: [-20 + i * 2.2, 1.1, -11], scale: [1.0, 2.2, 1.1] });
        screens.push({ pos: [-20 + i * 2.2, 1.5, -10.42], scale: [0.7, 0.8, 0.04] });
      }
      // MEP Chiller Plant skids
      for (const z of [-9, -1, 7]) {
        bases.push({ pos: [17, 1.0, z], scale: [4.2, 2.0, 2.6] });
        tops.push({ pos: [17, 2.15, z], scale: [3.6, 0.3, 2.0] });
      }
    } else if (floorId === 'l1_arrival') {
      // 4 Baggage Reclaim Carousels
      for (const [cx, cz] of [
        [-14, 6], [-14, 12], [14, 6], [14, 12],
      ] as [number, number][]) {
        carousels.push({ pos: [cx, 0.38, cz], scale: [4.6, 0.75, 2.0] });
        screens.push({ pos: [cx, 3.0, cz], scale: [2.6, 0.7, 0.12] });
      }
      // Customs & Immigration Desks
      for (let i = -3; i <= 3; i++) {
        if (i === 0) continue;
        bases.push({ pos: [i * 5.2, 0.55, -7], scale: [2.4, 1.1, 1.0] });
        tops.push({ pos: [i * 5.2, 1.15, -7], scale: [2.6, 0.1, 1.2] });
      }
      // Greeting Lobby Waiting Benches
      for (const x of [-15, -8, 8, 15]) {
        seats.push({ pos: [x, 0.42, -13], scale: [3.6, 0.45, 0.8] });
      }
    } else if (floorId === 'l2_mezzanine') {
      // AOC Operations Desks
      for (const x of [7, 14]) {
        for (const z of [-8, -4]) {
          bases.push({ pos: [x, 0.38, z], scale: [3.2, 0.76, 1.2] });
          screens.push({ pos: [x, 1.1, z - 0.3], scale: [1.8, 0.55, 0.06] });
        }
      }
      // Transit Lounge Bench Rows
      for (const x of [-14, -7, 7, 14]) {
        seats.push({ pos: [x, 0.42, 6.5], scale: [4.0, 0.45, 0.85] });
        seats.push({ pos: [x, 0.42, 9.2], scale: [4.0, 0.45, 0.85] });
      }
    } else if (floorId === 'l3_departure') {
      // 4 Check-In Islands (Counters + FIDS Boards)
      for (const x of [-16, -7, 7, 16]) {
        bases.push({ pos: [x, 0.55, -10.5], scale: [4.2, 1.1, 10.0] });
        tops.push({ pos: [x, 1.15, -10.5], scale: [4.5, 0.1, 10.3] });
        screens.push({ pos: [x, 3.6, -15.2], scale: [3.8, 0.9, 0.12] });
      }
      // Security Screening X-Ray / ATRS Lanes
      for (const x of [-18, -11, -4, 4, 11, 18]) {
        bases.push({ pos: [x, 0.55, 3], scale: [1.5, 1.1, 5.2] });
        tops.push({ pos: [x, 1.35, 3], scale: [1.6, 0.55, 1.6] });
      }
      // Departure Gate Hold Seating Rows
      for (const x of [-18, -9, 9, 18]) {
        seats.push({ pos: [x, 0.42, 11.2], scale: [5.4, 0.45, 0.85] });
        seats.push({ pos: [x, 0.42, 13.8], scale: [5.4, 0.45, 0.85] });
        screens.push({ pos: [x, 3.3, 15.8], scale: [2.6, 0.75, 0.12] });
      }
    } else if (floorId === 'l4_cip_lounge') {
      // VIP Suite & Lounge Seating Pods + Dining Tables
      for (const x of [-13, -7, 7, 13]) {
        seats.push({ pos: [x, 0.42, -5], scale: [3.2, 0.52, 1.1] });
        seats.push({ pos: [x, 0.42, 4], scale: [3.2, 0.52, 1.1] });
        tops.push({ pos: [x, 0.55, -2], scale: [2.0, 0.1, 1.1] });
      }
      // Reception & Buffet Counter
      bases.push({ pos: [9, 0.55, -9], scale: [6.0, 1.1, 1.3] });
      tops.push({ pos: [9, 1.15, -9], scale: [6.2, 0.1, 1.5] });
    }

    return { bases, tops, seats, screens, carousels };
  }, [floorId]);

  useLayoutEffect(() => {
    const apply = (ref: React.RefObject<THREE.InstancedMesh | null>, list: BoxPlacement[]) => {
      if (!ref.current || list.length === 0) return;
      const dummy = new THREE.Object3D();
      list.forEach((item, i) => {
        dummy.position.set(item.pos[0], item.pos[1], item.pos[2]);
        dummy.scale.set(item.scale[0], item.scale[1], item.scale[2]);
        dummy.rotation.set(0, item.rotY || 0, 0);
        dummy.updateMatrix();
        ref.current!.setMatrixAt(i, dummy.matrix);
      });
      ref.current.instanceMatrix.needsUpdate = true;
    };

    apply(baseRef, layout.bases);
    apply(topRef, layout.tops);
    apply(seatRef, layout.seats);
    apply(screenRef, layout.screens);
    apply(carouselRef, layout.carousels);
  }, [layout]);

  if (isDimmed) return null;

  return (
    <group name={`Airport_Furnishings_${floorId}`}>
      {layout.bases.length > 0 && (
        <instancedMesh
          ref={baseRef}
          args={[UNIT_BOX_GEO, SHARED_MATERIALS.counterBase, layout.bases.length]}
          frustumCulled
        />
      )}
      {layout.tops.length > 0 && (
        <instancedMesh
          ref={topRef}
          args={[UNIT_BOX_GEO, SHARED_MATERIALS.counterTop, layout.tops.length]}
          frustumCulled
        />
      )}
      {layout.seats.length > 0 && (
        <instancedMesh
          ref={seatRef}
          args={[UNIT_BOX_GEO, SHARED_MATERIALS.seatingFabric, layout.seats.length]}
          frustumCulled
        />
      )}
      {layout.screens.length > 0 && (
        <instancedMesh
          ref={screenRef}
          args={[UNIT_BOX_GEO, SHARED_MATERIALS.cyanGlow, layout.screens.length]}
          frustumCulled
        />
      )}
      {layout.carousels.length > 0 && (
        <instancedMesh
          ref={carouselRef}
          args={[UNIT_CYLINDER_GEO, SHARED_MATERIALS.conveyorBelt, layout.carousels.length]}
          frustumCulled
        />
      )}
    </group>
  );
});
