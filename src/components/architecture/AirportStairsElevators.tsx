import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { UNIT_BOX_GEO, UNIT_CYLINDER_GEO, UNIT_PLANE_GEO, SHARED_MATERIALS } from '../../utils/threeCache';
import { liftAnimRef, useFirstPersonStore } from '../../store/useFirstPersonStore';
import { FLOORS_DATA } from '../../data/floors';
import { FloorId } from '../../types/floor';

interface ElevatorsProps {
  floorId: FloorId;
  currentFloorElevation: number;
}

const SHAFT_GLASS_MAT = new THREE.MeshStandardMaterial({
  color: '#60A5FA',
  roughness: 0.15,
  metalness: 0.2,
  transparent: true,
  opacity: 0.2,
});

const RAILING_GLASS_MAT = new THREE.MeshStandardMaterial({
  color: '#93C5FD',
  roughness: 0.15,
  metalness: 0.15,
  transparent: true,
  opacity: 0.32,
});

export const AirportStairsElevators: React.FC<ElevatorsProps> = React.memo(({
  floorId,
  currentFloorElevation,
}) => {
  const liftDoorsOpen = useFirstPersonStore((s) => s.liftDoorsOpen);
  const liftTargetFloorId = useFirstPersonStore((s) => s.liftTargetFloorId);
  const playerFloorId = useFirstPersonStore((s) => s.playerFloorId);
  const isWalkthroughActive = useFirstPersonStore((s) => s.isWalkthroughActive);

  const leftDoorRef = useRef<THREE.Mesh>(null);
  const rightDoorRef = useRef<THREE.Mesh>(null);
  const cabinGroupRef = useRef<THREE.Group>(null);

  const floorIdx = FLOORS_DATA.findIndex((f) => f.id === floorId);
  const hasUp = floorIdx >= 0 && floorIdx < FLOORS_DATA.length - 1;
  const hasDown = floorIdx > 0;

  const upRise = hasUp
    ? FLOORS_DATA[floorIdx + 1].baseElevation - FLOORS_DATA[floorIdx].baseElevation
    : 5.5;
  const downDrop = hasDown
    ? FLOORS_DATA[floorIdx].baseElevation - FLOORS_DATA[floorIdx - 1].baseElevation
    : 5.5;

  const isHere = playerFloorId === floorId;

  useFrame((_, delta) => {
    // Smoothly slide twin elevator doors open/closed
    const targetDoor = isHere && liftDoorsOpen && !liftTargetFloorId ? 1 : 0;
    if (isHere) {
      liftAnimRef.doorOpenFactor = THREE.MathUtils.lerp(
        liftAnimRef.doorOpenFactor,
        targetDoor,
        Math.min(1, delta * 7.0)
      );
    }

    const slide = (isHere ? liftAnimRef.doorOpenFactor : 0) * 1.18;
    if (leftDoorRef.current) leftDoorRef.current.position.x = -0.68 - slide;
    if (rightDoorRef.current) rightDoorRef.current.position.x = 0.68 + slide;

    // Move cabin vertically in world space during ride!
    if (cabinGroupRef.current) {
      if (isWalkthroughActive && liftTargetFloorId && isHere) {
        cabinGroupRef.current.position.y = liftAnimRef.cabinWorldY - currentFloorElevation;
      } else {
        cabinGroupRef.current.position.y = 0;
      }
    }
  });

  const shaftHeight = Math.max(4.4, upRise);
  const upSteps = 18;
  const downSteps = 18;

  const upStepPositions = useMemo(
    () =>
      Array.from({ length: upSteps }).map((_, i) => {
        const t = (i + 0.5) / upSteps;
        return {
          y: t * upRise,
          z: THREE.MathUtils.lerp(2.0, -3.0, t),
          h: upRise / upSteps + 0.04,
        };
      }),
    [upRise]
  );

  const downStepPositions = useMemo(
    () =>
      Array.from({ length: downSteps }).map((_, i) => {
        const t = (i + 0.5) / downSteps;
        return {
          y: -t * downDrop,
          z: THREE.MathUtils.lerp(2.0, -3.0, t),
          h: downDrop / downSteps + 0.04,
        };
      }),
    [downDrop]
  );

  // Core center is at [-20, 0, 10]
  return (
    <group position={[-20, 0, 10]}>
      {/* 1. PANORAMIC GLASS AIRPORT LIFT (x = -20, z = 10) */}
      <group position={[0, 0, 0]}>
        {/* Glass & Steel Shaft Enclosure */}
        <group position={[0, shaftHeight / 2, 0]}>
          <mesh geometry={UNIT_BOX_GEO} scale={[4, shaftHeight, 0.16]} position={[0, 0, -2]} material={SHAFT_GLASS_MAT} />
          <mesh geometry={UNIT_BOX_GEO} scale={[0.16, shaftHeight, 4]} position={[-2, 0, 0]} material={SHAFT_GLASS_MAT} />
          <mesh geometry={UNIT_BOX_GEO} scale={[0.16, shaftHeight, 4]} position={[2, 0, 0]} material={SHAFT_GLASS_MAT} />
          {/* Steel Corner Posts */}
          {[-1.95, 1.95].map((px, i) =>
            [-1.95, 1.95].map((pz, j) => (
              <mesh
                key={`spost-${i}-${j}`}
                geometry={UNIT_BOX_GEO}
                scale={[0.2, shaftHeight, 0.2]}
                position={[px, 0, pz]}
                material={SHARED_MATERIALS.darkMetal}
              />
            ))
          )}
          {/* Front Door Frame */}
          <mesh geometry={UNIT_BOX_GEO} scale={[0.6, shaftHeight, 0.22]} position={[-1.7, 0, 2]} material={SHARED_MATERIALS.darkMetal} />
          <mesh geometry={UNIT_BOX_GEO} scale={[0.6, shaftHeight, 0.22]} position={[1.7, 0, 2]} material={SHARED_MATERIALS.darkMetal} />
          <mesh geometry={UNIT_BOX_GEO} scale={[4.0, 1.4, 0.22]} position={[0, shaftHeight / 2 - 0.7, 2]} material={SHARED_MATERIALS.darkMetal} />
        </group>

        {/* Animated Twin Sliding Lift Doors */}
        <group position={[0, 1.35, 2]}>
          <mesh
            ref={leftDoorRef}
            geometry={UNIT_BOX_GEO}
            scale={[1.32, 2.7, 0.08]}
            position={[-0.68, 0, 0]}
            material={SHARED_MATERIALS.brushedSteel}
          />
          <mesh
            ref={rightDoorRef}
            geometry={UNIT_BOX_GEO}
            scale={[1.32, 2.7, 0.08]}
            position={[0.68, 0, 0]}
            material={SHARED_MATERIALS.brushedSteel}
          />
          <mesh geometry={UNIT_PLANE_GEO} scale={[1.4, 0.34, 1]} position={[0, 1.65, 0.14]} material={SHARED_MATERIALS.amberGlow} />
          <Html position={[0, 2.1, 0.2]} center distanceFactor={20} zIndexRange={[35, 5]}>
            <div className="pointer-events-none px-1.5 py-0.5 rounded bg-[#13294B] border border-[#EAB308] text-[#FDE68A] font-display font-bold text-[10px] uppercase tracking-wider whitespace-nowrap">
              LIFT (ALL FLOORS)
            </div>
          </Html>
        </group>

        {/* Moving Lift Cabin (only rendered on active floor during ride to avoid duplicate cabins) */}
        <group ref={cabinGroupRef}>
          <mesh geometry={UNIT_BOX_GEO} scale={[3.5, 0.12, 3.5]} position={[0, 0.06, 0]} material={SHARED_MATERIALS.counterBase} />
          <mesh geometry={UNIT_BOX_GEO} scale={[3.5, 0.14, 3.5]} position={[0, 2.95, 0]} material={SHARED_MATERIALS.darkMetal} />
          <mesh geometry={UNIT_PLANE_GEO} scale={[2.2, 2.2, 1]} position={[0, 2.86, 0]} rotation={[Math.PI / 2, 0, 0]} material={SHARED_MATERIALS.whiteGlow} />
          <mesh geometry={UNIT_BOX_GEO} scale={[2.8, 0.08, 0.08]} position={[0, 1.05, -1.65]} material={SHARED_MATERIALS.amberGlow} />
          <mesh geometry={UNIT_BOX_GEO} scale={[0.08, 0.9, 0.35]} position={[1.65, 1.35, 1.2]} material={SHARED_MATERIALS.amberGlow} />
        </group>
      </group>

      {/* 2. FULL-HEIGHT TWO-WAY STAIRWELL (CONNECTS EXACTLY FLOOR-TO-FLOOR) */}
      {/* 2A. STAIRS UP FLIGHT (x = -14.5, z: 12.0 -> 7.0, rises to next floor) */}
      {hasUp && (
        <group position={[5.5, 0, 0]}>
          {upStepPositions.map((st, idx) => (
            <mesh
              key={`up-${idx}`}
              geometry={UNIT_BOX_GEO}
              scale={[2.2, st.h, 0.32]}
              position={[0, st.y, st.z]}
              material={SHARED_MATERIALS.counterBase}
            />
          ))}
          {[-1.12, 1.12].map((rx, idx) => (
            <mesh
              key={`urail-${idx}`}
              geometry={UNIT_CYLINDER_GEO}
              scale={[0.04, Math.hypot(5.0, upRise), 0.04]}
              position={[rx, upRise / 2 + 0.75, -0.5]}
              rotation={[Math.atan2(5.0, upRise), 0, 0]}
              material={SHARED_MATERIALS.amberGlow}
            />
          ))}
          <Html position={[0, 2.2, 1.6]} center distanceFactor={20} zIndexRange={[35, 5]}>
            <div className="pointer-events-none px-1.5 py-0.5 rounded bg-[#15803D] border border-[#86EFAC] text-white font-display font-bold text-[10px] uppercase whitespace-nowrap">
              ▲ UP TO L{floorIdx + 2}
            </div>
          </Html>
        </group>
      )}

      {/* 2B. STAIRS DOWN FLIGHT (x = -11.3, z: 12.0 -> 7.0, descends to lower floor) */}
      {hasDown && (
        <group position={[8.7, 0, 0]}>
          {downStepPositions.map((st, idx) => (
            <mesh
              key={`dn-${idx}`}
              geometry={UNIT_BOX_GEO}
              scale={[2.2, st.h, 0.32]}
              position={[0, st.y, st.z]}
              material={SHARED_MATERIALS.darkMetal}
            />
          ))}
          {[-1.12, 1.12].map((rx, idx) => (
            <mesh
              key={`drail-${idx}`}
              geometry={UNIT_CYLINDER_GEO}
              scale={[0.04, Math.hypot(5.0, downDrop), 0.04]}
              position={[rx, -downDrop / 2 + 0.75, -0.5]}
              rotation={[-Math.atan2(5.0, downDrop), 0, 0]}
              material={SHARED_MATERIALS.cyanGlow}
            />
          ))}
          <Html position={[0, 1.6, 1.6]} center distanceFactor={20} zIndexRange={[35, 5]}>
            <div className="pointer-events-none px-1.5 py-0.5 rounded bg-[#13294B] border border-[#38BDF8] text-[#BAE6FD] font-display font-bold text-[10px] uppercase whitespace-nowrap">
              ▼ DOWN TO L{floorIdx}
            </div>
          </Html>
        </group>
      )}

      {/* Safety Glass Balustrade along Back & East Edges of Stairwell Floor Opening */}
      {hasDown && (
        <group>
          <mesh geometry={UNIT_BOX_GEO} scale={[6.6, 1.05, 0.1]} position={[7.1, 0.52, -3.45]} material={RAILING_GLASS_MAT} />
          <mesh geometry={UNIT_BOX_GEO} scale={[0.1, 1.05, 5.8]} position={[10.15, 0.52, -0.5]} material={RAILING_GLASS_MAT} />
        </group>
      )}
    </group>
  );
});
