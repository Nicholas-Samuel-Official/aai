import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { FloorId } from '../../types/floor';
import { UNIT_BOX_GEO, UNIT_CYLINDER_GEO, UNIT_PLANE_GEO, UNIT_SPHERE_GEO } from '../../utils/threeCache';
import { useFirstPersonStore } from '../../store/useFirstPersonStore';

interface ChennaiAirportInteriorLifeProps {
  floorId: FloorId;
  floorWidth: number;
  floorLength: number;
  floorHeight: number;
}

const LIFE_MATS = {
  woodSlat: new THREE.MeshStandardMaterial({ color: '#9C5E2E', roughness: 0.58, metalness: 0.08 }),
  ceilingBacking: new THREE.MeshStandardMaterial({ color: '#3E2513', roughness: 0.8 }),
  downlight: new THREE.MeshBasicMaterial({ color: '#FFFBEB' }),
  gateOrange: new THREE.MeshStandardMaterial({ color: '#EA580C', roughness: 0.35, metalness: 0.15 }),
  gateTrim: new THREE.MeshStandardMaterial({ color: '#13294B', roughness: 0.35, metalness: 0.4 }),
  planterBox: new THREE.MeshStandardMaterial({ color: '#E5DEC9', roughness: 0.5 }),
  planterTurf: new THREE.MeshStandardMaterial({ color: '#3F7D4C', roughness: 0.85 }),
  foliage: new THREE.MeshStandardMaterial({ color: '#4D9458', roughness: 0.8 }),
  bronzeGold: new THREE.MeshStandardMaterial({ color: '#D4A024', roughness: 0.28, metalness: 0.78 }),
  skin: new THREE.MeshStandardMaterial({ color: '#F1C27D', roughness: 0.65 }),
  pantsDark: new THREE.MeshStandardMaterial({ color: '#1E293B', roughness: 0.7 }),
  bagNavy: new THREE.MeshStandardMaterial({ color: '#13294B', roughness: 0.45 }),
  bagRed: new THREE.MeshStandardMaterial({ color: '#DC2626', roughness: 0.45 }),
  bagGold: new THREE.MeshStandardMaterial({ color: '#D97706', roughness: 0.45 }),
  bagTeal: new THREE.MeshStandardMaterial({ color: '#0F766E', roughness: 0.45 }),
};

interface WalkerSpec {
  id: string;
  startX: number;
  startZ: number;
  endX: number;
  endZ: number;
  speed: number;
  phase: number;
  shirtColor: string;
  hasSuitcase?: boolean;
}

const WALKERS_BY_FLOOR: Record<FloorId, WalkerSpec[]> = {
  l0_basement: [
    { id: 'w-b1', startX: -18, startZ: -1, endX: 8, endZ: -1, speed: 1.6, phase: 0, shirtColor: '#EAB308' },
    { id: 'w-b2', startX: 6, startZ: 9, endX: -18, endZ: 9, speed: 1.4, phase: 2.1, shirtColor: '#F97316' },
  ],
  l1_arrival: [
    { id: 'w-a1', startX: -20, startZ: 2.5, endX: 20, endZ: 2.5, speed: 1.7, phase: 0.3, shirtColor: '#2563EB', hasSuitcase: true },
    { id: 'w-a2', startX: 18, startZ: 9, endX: -18, endZ: 9, speed: 1.5, phase: 1.8, shirtColor: '#DC2626', hasSuitcase: true },
    { id: 'w-a3', startX: -8, startZ: -4, endX: 10, endZ: -4, speed: 1.4, phase: 3.5, shirtColor: '#0D9488' },
    { id: 'w-a4', startX: 4, startZ: -12, endX: -12, endZ: -12, speed: 1.3, phase: 4.9, shirtColor: '#D97706', hasSuitcase: true },
  ],
  l2_mezzanine: [
    { id: 'w-m1', startX: -17, startZ: -4.2, endX: -6, endZ: -4.2, speed: 1.1, phase: 0.4, shirtColor: '#13294B' },
    { id: 'w-m2', startX: -18, startZ: 5, endX: 18, endZ: 5, speed: 1.6, phase: 2.2, shirtColor: '#0284C7', hasSuitcase: true },
    { id: 'w-m3', startX: 15, startZ: 8.5, endX: -15, endZ: 8.5, speed: 1.45, phase: 4.1, shirtColor: '#7C3AED' },
  ],
  l3_departure: [
    { id: 'w-d1', startX: -22, startZ: -4, endX: 22, endZ: -4, speed: 1.8, phase: 0.2, shirtColor: '#0EA5E9', hasSuitcase: true },
    { id: 'w-d2', startX: 20, startZ: -13.5, endX: -20, endZ: -13.5, speed: 1.5, phase: 1.9, shirtColor: '#EA580C', hasSuitcase: true },
    { id: 'w-d3', startX: -18, startZ: 8.8, endX: 18, endZ: 8.8, speed: 1.75, phase: 3.1, shirtColor: '#16A34A', hasSuitcase: true },
    { id: 'w-d4', startX: 16, startZ: 15.0, endX: -16, endZ: 15.0, speed: 1.4, phase: 4.7, shirtColor: '#EAB308' },
    { id: 'w-d5', startX: 0, startZ: -14, endX: 0, endZ: 13, speed: 1.65, phase: 5.4, shirtColor: '#B91C1C', hasSuitcase: true },
  ],
  l4_cip_lounge: [
    { id: 'w-c1', startX: -12, startZ: 1.5, endX: 12, endZ: 1.5, speed: 1.25, phase: 0.8, shirtColor: '#13294B' },
    { id: 'w-c2', startX: 10, startZ: -3, endX: -10, endZ: -3, speed: 1.15, phase: 2.9, shirtColor: '#B45309' },
  ],
};

function drawFidsCanvas(ctx: CanvasRenderingContext2D, w: number, h: number, floorId: FloorId, t: number) {
  ctx.fillStyle = '#0F1B2E';
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = '#EAB308';
  ctx.fillRect(0, 0, w, 34);
  ctx.fillStyle = '#13294B';
  ctx.font = 'bold 18px sans-serif';
  ctx.fillText(
    floorId === 'l1_arrival' ? 'MAA CHENNAI · ARRIVALS & BAGGAGE BELTS' : 'MAA CHENNAI · DEPARTURES & GATES',
    14,
    24
  );

  const rows =
    floorId === 'l1_arrival'
      ? [
          ['AI 302', 'SINGAPORE', 'BELT 01', 'BAGGAGE ON BELT'],
          ['6E 418', 'NEW DELHI', 'BELT 02', 'LANDED'],
          ['UK 842', 'MUMBAI', 'BELT 03', 'UNLOADING'],
          ['SQ 529', 'KUALA LUMPUR', 'BELT 04', 'ARRIVED'],
        ]
      : [
          ['AI 302', 'SINGAPORE', 'GATE D7', 'BOARDING'],
          ['6E 418', 'NEW DELHI', 'GATE D8', 'FINAL CALL'],
          ['UK 842', 'MUMBAI', 'GATE D9', 'ON TIME'],
          ['EK 545', 'DUBAI', 'GATE D6', 'CHECK-IN OPEN'],
        ];

  rows.forEach((r, idx) => {
    const y = 44 + idx * 48;
    ctx.fillStyle = idx % 2 === 0 ? '#162844' : '#122138';
    ctx.fillRect(10, y, w - 20, 40);

    ctx.fillStyle = '#FACC15';
    ctx.font = 'bold 17px monospace';
    ctx.fillText(r[0], 20, y + 26);

    ctx.fillStyle = '#F8FAFC';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText(r[1], 115, y + 26);

    ctx.fillStyle = '#38BDF8';
    ctx.font = 'bold 16px monospace';
    ctx.fillText(r[2], 295, y + 26);

    const pulse = idx === 0 && Math.floor(t * 2) % 2 === 0;
    ctx.fillStyle = idx === 0 ? (pulse ? '#4ADE80' : '#22C55E') : idx === 1 ? '#FB923C' : '#E2E8F0';
    ctx.font = 'bold 14px monospace';
    ctx.fillText(r[3], 385, y + 26);
  });
}

const RobloxWalker: React.FC<{ spec: WalkerSpec }> = ({ spec }) => {
  const groupRef = useRef<THREE.Group>(null);
  const leftLegRef = useRef<THREE.Mesh>(null);
  const rightLegRef = useRef<THREE.Mesh>(null);
  const leftArmRef = useRef<THREE.Mesh>(null);
  const rightArmRef = useRef<THREE.Mesh>(null);

  const shirtMat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: spec.shirtColor, roughness: 0.6 }),
    [spec.shirtColor]
  );

  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    const t = clock.getElapsedTime();
    const dist = Math.hypot(spec.endX - spec.startX, spec.endZ - spec.startZ) || 1;
    const cycleDuration = (dist / spec.speed) * 2;
    const raw = ((t + spec.phase) % cycleDuration) / cycleDuration; // 0..1 ping-pong
    const forward = raw < 0.5;
    const p = forward ? raw * 2 : (1 - raw) * 2;

    const x = THREE.MathUtils.lerp(spec.startX, spec.endX, p);
    const z = THREE.MathUtils.lerp(spec.startZ, spec.endZ, p);
    const dx = forward ? spec.endX - spec.startX : spec.startX - spec.endX;
    const dz = forward ? spec.endZ - spec.startZ : spec.startZ - spec.endZ;

    groupRef.current.position.set(x, 0.04, z);
    groupRef.current.rotation.y = Math.atan2(dx, dz);

    const swing = Math.sin(t * spec.speed * 4.5) * 0.45;
    if (leftLegRef.current) leftLegRef.current.rotation.x = swing;
    if (rightLegRef.current) rightLegRef.current.rotation.x = -swing;
    if (leftArmRef.current) leftArmRef.current.rotation.x = -swing * 0.7;
    if (rightArmRef.current) rightArmRef.current.rotation.x = swing * 0.7;
  });

  return (
    <group ref={groupRef}>
      {/* Head */}
      <mesh geometry={UNIT_BOX_GEO} scale={[0.34, 0.34, 0.34]} position={[0, 1.54, 0]} material={LIFE_MATS.skin} />
      {/* Torso */}
      <mesh geometry={UNIT_BOX_GEO} scale={[0.42, 0.55, 0.24]} position={[0, 1.08, 0]} material={shirtMat} />
      {/* Left & Right Legs */}
      <mesh ref={leftLegRef} geometry={UNIT_BOX_GEO} scale={[0.17, 0.56, 0.19]} position={[-0.11, 0.5, 0]} material={LIFE_MATS.pantsDark} />
      <mesh ref={rightLegRef} geometry={UNIT_BOX_GEO} scale={[0.17, 0.56, 0.19]} position={[0.11, 0.5, 0]} material={LIFE_MATS.pantsDark} />
      {/* Left & Right Arms */}
      <mesh ref={leftArmRef} geometry={UNIT_BOX_GEO} scale={[0.14, 0.48, 0.16]} position={[-0.3, 1.08, 0]} material={shirtMat} />
      <mesh ref={rightArmRef} geometry={UNIT_BOX_GEO} scale={[0.14, 0.48, 0.16]} position={[0.3, 1.08, 0]} material={shirtMat} />
      {/* Optional Rolling Cabin Suitcase */}
      {spec.hasSuitcase && (
        <mesh geometry={UNIT_BOX_GEO} scale={[0.24, 0.44, 0.32]} position={[0.36, 0.26, -0.24]} material={LIFE_MATS.bagNavy} />
      )}
    </group>
  );
};

export const ChennaiAirportInteriorLife: React.FC<ChennaiAirportInteriorLifeProps> = React.memo(({
  floorId,
  floorWidth,
  floorLength,
  floorHeight,
}) => {
  const isWalkthroughActive = useFirstPersonStore((s) => s.isWalkthroughActive);
  const playerFloorId = useFirstPersonStore((s) => s.playerFloorId);

  const carouselBagsRef = useRef<THREE.Group>(null);
  const bhsBagsRef = useRef<THREE.Group>(null);
  const lastFidsDrawRef = useRef(0);

  const { fidsCanvas, fidsTexture } = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 256;
    const ctx = c.getContext('2d');
    if (ctx) drawFidsCanvas(ctx, c.width, c.height, floorId, 0);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return { fidsCanvas: c, fidsTexture: tex };
  }, [floorId]);

  useEffect(() => {
    return () => {
      fidsTexture.dispose();
    };
  }, [fidsTexture]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();

    // Update FIDS board once per second
    if ((floorId === 'l3_departure' || floorId === 'l1_arrival') && t - lastFidsDrawRef.current > 0.5) {
      lastFidsDrawRef.current = t;
      const ctx = fidsCanvas.getContext('2d');
      if (ctx) {
        drawFidsCanvas(ctx, fidsCanvas.width, fidsCanvas.height, floorId, t);
        fidsTexture.needsUpdate = true;
      }
    }

    // Animate suitcases gliding around Arrival Baggage Reclaim carousels
    if (carouselBagsRef.current && floorId === 'l1_arrival') {
      const centers: [number, number][] = [
        [-14, 6],
        [-14, 12],
        [14, 6],
        [14, 12],
      ];
      let idx = 0;
      for (let c = 0; c < centers.length; c++) {
        const [cx, cz] = centers[c];
        for (let b = 0; b < 4; b++) {
          const mesh = carouselBagsRef.current.children[idx++];
          if (!mesh) continue;
          const ang = t * 0.8 + b * (Math.PI / 2) + c * 0.6;
          mesh.position.set(cx + Math.cos(ang) * 2.0, 0.92, cz + Math.sin(ang) * 0.85);
          mesh.rotation.y = -ang;
        }
      }
    }

    // Animate suitcases moving along Basement BHS conveyors
    if (bhsBagsRef.current && floorId === 'l0_basement') {
      const zs = [2, 6.5, 11];
      let idx = 0;
      for (let r = 0; r < zs.length; r++) {
        for (let b = 0; b < 3; b++) {
          const mesh = bhsBagsRef.current.children[idx++];
          if (!mesh) continue;
          const p = (t * 0.14 + b * 0.33 + r * 0.17) % 1;
          mesh.position.set(THREE.MathUtils.lerp(-18, 6, p), 1.18, zs[r]);
        }
      }
    }
  });

  const showTimberCeiling =
    isWalkthroughActive &&
    playerFloorId === floorId &&
    (floorId === 'l3_departure' || floorId === 'l1_arrival' || floorId === 'l4_cip_lounge');

  const walkers = WALKERS_BY_FLOOR[floorId] || [];

  const bagMats = [LIFE_MATS.bagNavy, LIFE_MATS.bagRed, LIFE_MATS.bagGold, LIFE_MATS.bagTeal];

  return (
    <group name={`Chennai_Airport_Life_${floorId}`}>
      {/* 1. Authentic Chennai Timber-Slatted Acoustic Ceiling + Circular Downlights (Walkthrough) */}
      {showTimberCeiling && (
        <group position={[0, floorHeight - 0.18, 0]}>
          <mesh geometry={UNIT_BOX_GEO} scale={[floorWidth * 0.96, 0.08, floorLength * 0.96]} material={LIFE_MATS.ceilingBacking} />
          {/* Timber Slats */}
          {Array.from({ length: 17 }).map((_, i) => {
            const x = -floorWidth * 0.44 + (i / 16) * (floorWidth * 0.88);
            return (
              <mesh
                key={`slat-${i}`}
                geometry={UNIT_BOX_GEO}
                scale={[0.38, 0.14, floorLength * 0.92]}
                position={[x, -0.07, 0]}
                material={LIFE_MATS.woodSlat}
              />
            );
          })}
          {/* Warm Circular Downlights */}
          {[-18, -6, 6, 18].map((lx, i) =>
            [-10, 0, 10].map((lz, j) => (
              <mesh
                key={`dl-${i}-${j}`}
                geometry={UNIT_CYLINDER_GEO}
                scale={[0.65, 0.05, 0.65]}
                position={[lx, -0.11, lz]}
                material={LIFE_MATS.downlight}
              />
            ))
          )}
        </group>
      )}

      {/* 2. Departure Concourse Iconic Saffron-Orange Gate Portals, FIDS & Cultural Planter */}
      {floorId === 'l3_departure' && (
        <group>
          {/* Bright Saffron-Orange Gate Portals (D6 - D9) along Boarding Pier */}
          {[
            { x: -18, code: 'D6' },
            { x: -9, code: 'D7' },
            { x: 9, code: 'D8' },
            { x: 18, code: 'D9' },
          ].map((gate) => (
            <group key={gate.code} position={[gate.x, 0, 16.0]}>
              {/* Left & Right Orange Pillars */}
              <mesh geometry={UNIT_BOX_GEO} scale={[0.7, 4.4, 0.7]} position={[-2.1, 2.2, 0]} material={LIFE_MATS.gateOrange} />
              <mesh geometry={UNIT_BOX_GEO} scale={[0.7, 4.4, 0.7]} position={[2.1, 2.2, 0]} material={LIFE_MATS.gateOrange} />
              {/* Top Orange Portal Header */}
              <mesh geometry={UNIT_BOX_GEO} scale={[4.9, 0.85, 0.75]} position={[0, 4.4, 0]} material={LIFE_MATS.gateOrange} />
              {/* Gate Number Plaque */}
              <mesh geometry={UNIT_BOX_GEO} scale={[1.8, 0.55, 0.82]} position={[0, 4.4, 0]} material={LIFE_MATS.gateTrim} />
              <Html position={[0, 4.4, 0.45]} center distanceFactor={24} zIndexRange={[30, 5]}>
                <div className="pointer-events-none px-2 py-0.5 rounded bg-[#13294B] border border-[#EAB308] text-[#FACC15] font-display font-extrabold text-xs tracking-wider">
                  GATE {gate.code}
                </div>
              </Html>
            </group>
          ))}

          {/* Live FIDS Boards above Check-In Islands */}
          {[-11.5, 11.5].map((fx, idx) => (
            <group key={`fids-dep-${idx}`} position={[fx, 3.6, -15.05]}>
              <mesh geometry={UNIT_PLANE_GEO} scale={[3.7, 1.8, 1]}>
                <meshBasicMaterial map={fidsTexture} toneMapped={false} />
              </mesh>
            </group>
          ))}

          {/* Chennai Cultural Green Planter & Golden Sculpture Island */}
          <group position={[0, 0, -4.5]}>
            <mesh geometry={UNIT_BOX_GEO} scale={[3.2, 0.65, 3.2]} position={[0, 0.32, 0]} material={LIFE_MATS.planterBox} />
            <mesh geometry={UNIT_BOX_GEO} scale={[2.9, 0.14, 2.9]} position={[0, 0.66, 0]} material={LIFE_MATS.planterTurf} />
            {/* Pedestal + Golden Ring/Sculpture */}
            <mesh geometry={UNIT_CYLINDER_GEO} scale={[0.55, 0.9, 0.55]} position={[0, 1.1, 0]} material={LIFE_MATS.gateTrim} />
            <mesh geometry={UNIT_SPHERE_GEO} scale={[0.62, 0.72, 0.25]} position={[0, 2.05, 0]} material={LIFE_MATS.bronzeGold} />
            {[-1, 1].map((px) =>
              [-1, 1].map((pz) => (
                <mesh
                  key={`shrub-${px}-${pz}`}
                  geometry={UNIT_SPHERE_GEO}
                  scale={[0.5, 0.42, 0.5]}
                  position={[px * 1.05, 0.9, pz * 1.05]}
                  material={LIFE_MATS.foliage}
                />
              ))
            )}
          </group>
        </group>
      )}

      {/* 3. Arrival Hall Green Turf Carousel Islands, Moving Suitcases & Live FIDS */}
      {floorId === 'l1_arrival' && (
        <group>
          {/* Green Turf Center Islands inside the 4 Baggage Carousels */}
          {[
            [-14, 6],
            [-14, 12],
            [14, 6],
            [14, 12],
          ].map(([cx, cz], idx) => (
            <group key={`turf-${idx}`} position={[cx, 0.78, cz]}>
              <mesh geometry={UNIT_BOX_GEO} scale={[3.4, 0.14, 1.2]} material={LIFE_MATS.planterTurf} />
              <mesh geometry={UNIT_PLANE_GEO} scale={[2.45, 0.65, 1]} position={[0, 2.22, 0.08]}>
                <meshBasicMaterial map={fidsTexture} toneMapped={false} />
              </mesh>
            </group>
          ))}

          {/* Moving Suitcases on Baggage Reclaim Carousels */}
          <group ref={carouselBagsRef}>
            {Array.from({ length: 16 }).map((_, idx) => (
              <mesh
                key={`cbag-${idx}`}
                geometry={UNIT_BOX_GEO}
                scale={[0.55, 0.38, 0.36]}
                material={bagMats[idx % bagMats.length]}
              />
            ))}
          </group>

          {/* Iconic Chennai Nataraja/Bronze Sculpture & Green Planter in Greeting Lobby */}
          <group position={[0, 0, 9]}>
            <mesh geometry={UNIT_BOX_GEO} scale={[3.4, 0.65, 3.4]} position={[0, 0.32, 0]} material={LIFE_MATS.planterBox} />
            <mesh geometry={UNIT_BOX_GEO} scale={[3.0, 0.14, 3.0]} position={[0, 0.66, 0]} material={LIFE_MATS.planterTurf} />
            <mesh geometry={UNIT_CYLINDER_GEO} scale={[0.5, 0.85, 0.5]} position={[0, 1.08, 0]} material={LIFE_MATS.gateTrim} />
            <mesh geometry={UNIT_SPHERE_GEO} scale={[0.68, 0.78, 0.24]} position={[0, 2.05, 0]} material={LIFE_MATS.bronzeGold} />
          </group>
        </group>
      )}

      {/* 4. Basement Moving Suitcases on BHS Conveyors */}
      {floorId === 'l0_basement' && (
        <group ref={bhsBagsRef}>
          {Array.from({ length: 9 }).map((_, idx) => (
            <mesh
              key={`bbag-${idx}`}
              geometry={UNIT_BOX_GEO}
              scale={[0.62, 0.42, 0.45]}
              material={bagMats[idx % bagMats.length]}
            />
          ))}
        </group>
      )}

      {/* 5. Live Walking Roblox-Style Passengers & Staff */}
      {walkers.map((spec) => (
        <RobloxWalker key={spec.id} spec={spec} />
      ))}
    </group>
  );
});
