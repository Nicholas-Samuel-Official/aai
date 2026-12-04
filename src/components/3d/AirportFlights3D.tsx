import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { UNIT_BOX_GEO, UNIT_CYLINDER_GEO, UNIT_SPHERE_GEO } from '../../utils/threeCache';

const AIRCRAFT_MATERIALS = {
  fuselage: new THREE.MeshStandardMaterial({ color: '#F8FAFC', roughness: 0.28, metalness: 0.25 }),
  belly: new THREE.MeshStandardMaterial({ color: '#CBD5E1', roughness: 0.35, metalness: 0.35 }),
  navyLivery: new THREE.MeshStandardMaterial({ color: '#13294B', roughness: 0.35, metalness: 0.3 }),
  goldLivery: new THREE.MeshStandardMaterial({ color: '#EAB308', roughness: 0.3, metalness: 0.35 }),
  wing: new THREE.MeshStandardMaterial({ color: '#E2E8F0', roughness: 0.35, metalness: 0.3 }),
  engineMetal: new THREE.MeshStandardMaterial({ color: '#475569', roughness: 0.3, metalness: 0.7 }),
  cockpitGlass: new THREE.MeshStandardMaterial({ color: '#0F172A', roughness: 0.1, metalness: 0.8 }),
  contrail: new THREE.MeshBasicMaterial({ color: '#FFFFFF', transparent: true, opacity: 0.32, depthWrite: false }),
};

interface CommercialAircraftProps {
  scale?: number;
  withContrail?: boolean;
  liveryAccent?: 'navy' | 'crimson' | 'teal';
}

export const CommercialAircraft: React.FC<CommercialAircraftProps> = React.memo(({
  scale = 1,
  withContrail = false,
  liveryAccent = 'navy',
}) => {
  const tailMat = useMemo(() => {
    const color =
      liveryAccent === 'crimson' ? '#B91C1C' : liveryAccent === 'teal' ? '#0F766E' : '#13294B';
    return new THREE.MeshStandardMaterial({ color, roughness: 0.35, metalness: 0.3 });
  }, [liveryAccent]);

  // Aircraft faces +X locally
  return (
    <group scale={scale}>
      {/* Main Fuselage */}
      <mesh
        geometry={UNIT_CYLINDER_GEO}
        scale={[1.05, 11.5, 1.05]}
        rotation={[0, 0, Math.PI / 2]}
        material={AIRCRAFT_MATERIALS.fuselage}
        castShadow
      />

      {/* Tapered Nose Cone */}
      <mesh
        geometry={UNIT_SPHERE_GEO}
        scale={[1.9, 1.04, 1.04]}
        position={[5.7, -0.05, 0]}
        material={AIRCRAFT_MATERIALS.fuselage}
      />

      {/* Cockpit Windshield */}
      <mesh
        geometry={UNIT_BOX_GEO}
        scale={[0.9, 0.35, 1.15]}
        position={[6.15, 0.38, 0]}
        rotation={[0, 0, -0.35]}
        material={AIRCRAFT_MATERIALS.cockpitGlass}
      />

      {/* Tapered Tail Cone */}
      <mesh
        geometry={UNIT_SPHERE_GEO}
        scale={[2.6, 0.9, 0.9]}
        position={[-5.7, 0.08, 0]}
        material={AIRCRAFT_MATERIALS.fuselage}
      />

      {/* Gold Cheatline Stripe */}
      <mesh
        geometry={UNIT_BOX_GEO}
        scale={[10.8, 0.14, 2.13]}
        position={[0, 0.08, 0]}
        material={AIRCRAFT_MATERIALS.goldLivery}
      />

      {/* Vertical Tail Fin */}
      <mesh
        geometry={UNIT_BOX_GEO}
        scale={[2.5, 2.9, 0.18]}
        position={[-5.9, 1.75, 0]}
        rotation={[0, 0, 0.48]}
        material={tailMat}
        castShadow
      />

      {/* Horizontal Tail Stabilizers */}
      {[-1, 1].map((side) => (
        <mesh
          key={`htail-${side}`}
          geometry={UNIT_BOX_GEO}
          scale={[1.6, 0.12, 3.2]}
          position={[-6.2, 0.35, side * 1.55]}
          rotation={[0, side * -0.45, 0]}
          material={AIRCRAFT_MATERIALS.wing}
        />
      ))}

      {/* Swept Main Wings + Winglets + Engines */}
      {[-1, 1].map((side) => (
        <group key={`wing-${side}`}>
          <mesh
            geometry={UNIT_BOX_GEO}
            scale={[2.9, 0.18, 7.6]}
            position={[0.2, -0.25, side * 3.9]}
            rotation={[0, side * -0.36, side * -0.06]}
            material={AIRCRAFT_MATERIALS.wing}
            castShadow
          />
          {/* Wingtip Winglet */}
          <mesh
            geometry={UNIT_BOX_GEO}
            scale={[0.8, 0.9, 0.12]}
            position={[-1.35, 0.38, side * 7.45]}
            rotation={[side * 0.25, 0, 0.2]}
            material={tailMat}
          />
          {/* Underwing Jet Engine */}
          <group position={[0.95, -0.78, side * 2.75]}>
            <mesh
              geometry={UNIT_CYLINDER_GEO}
              scale={[0.45, 1.85, 0.45]}
              rotation={[0, 0, Math.PI / 2]}
              material={AIRCRAFT_MATERIALS.fuselage}
            />
            <mesh
              geometry={UNIT_CYLINDER_GEO}
              scale={[0.48, 0.25, 0.48]}
              position={[0.92, 0, 0]}
              rotation={[0, 0, Math.PI / 2]}
              material={AIRCRAFT_MATERIALS.engineMetal}
            />
            <mesh
              geometry={UNIT_CYLINDER_GEO}
              scale={[0.36, 0.35, 0.36]}
              position={[-0.95, 0, 0]}
              rotation={[0, 0, Math.PI / 2]}
              material={AIRCRAFT_MATERIALS.engineMetal}
            />
          </group>
        </group>
      ))}

      {/* Subtle Contrails for Sky Flights */}
      {withContrail && (
        <group position={[-13, -0.3, 0]}>
          <mesh geometry={UNIT_BOX_GEO} scale={[18, 0.12, 0.28]} position={[0, 0, 2.75]} material={AIRCRAFT_MATERIALS.contrail} />
          <mesh geometry={UNIT_BOX_GEO} scale={[18, 0.12, 0.28]} position={[0, 0, -2.75]} material={AIRCRAFT_MATERIALS.contrail} />
        </group>
      )}
    </group>
  );
});

/**
 * Animated live airport flights:
 * 1. Takeoff jet rolling down the runway and climbing majestically over Terminal 3
 * 2. Approaching jet descending onto the runway
 * 3. High-altitude sky overflights with contrails
 */
export const AirportFlights3D: React.FC = () => {
  const takeoffRef = useRef<THREE.Group>(null);
  const landingRef = useRef<THREE.Group>(null);
  const cruiseEastRef = useRef<THREE.Group>(null);
  const cruiseWestRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();

    // 1. Takeoff Jet (24s cycle): Runway roll -> rotation -> dramatic climb past wavy terminal roof
    if (takeoffRef.current) {
      const cycle = (t % 24) / 24; // 0..1
      if (cycle < 0.35) {
        // Accelerate along runway (Z = -84, X: -155 -> +5)
        const p = cycle / 0.35;
        const accel = p * p;
        const x = THREE.MathUtils.lerp(-155, 8, accel);
        const pitch = p > 0.78 ? ((p - 0.78) / 0.22) * 0.26 : 0;
        takeoffRef.current.position.set(x, 1.35 + (p > 0.85 ? (p - 0.85) * 8 : 0), -84);
        takeoffRef.current.rotation.set(0, 0, pitch);
      } else {
        // Climb gracefully over the terminal sky & curve slightly toward camera horizon
        const p = (cycle - 0.35) / 0.65;
        const x = THREE.MathUtils.lerp(8, 175, p);
        const y = THREE.MathUtils.lerp(2.5, 76, Math.pow(p, 1.15));
        const z = THREE.MathUtils.lerp(-84, 18, Math.pow(p, 1.3));
        const bank = Math.sin(p * Math.PI) * -0.18;
        takeoffRef.current.position.set(x, y, z);
        takeoffRef.current.rotation.set(bank, -0.35 * p, 0.28 - p * 0.08);
      }
    }

    // 2. Approach & Landing Jet (28s cycle, offset)
    if (landingRef.current) {
      const cycle = ((t + 11) % 28) / 28;
      if (cycle < 0.65) {
        // Final glideslope descending to runway threshold
        const p = cycle / 0.65;
        const x = THREE.MathUtils.lerp(-200, -35, p);
        const y = THREE.MathUtils.lerp(50, 1.35, Math.pow(p, 0.92));
        const pitch = p > 0.88 ? 0.06 : -0.12;
        landingRef.current.position.set(x, y, -84);
        landingRef.current.rotation.set(0, 0, pitch);
      } else {
        // Rollout & deceleration
        const p = (cycle - 0.65) / 0.35;
        const decel = 1 - Math.pow(1 - p, 2);
        const x = THREE.MathUtils.lerp(-35, 130, decel);
        landingRef.current.position.set(x, 1.35, -84);
        landingRef.current.rotation.set(0, 0, 0);
      }
    }

    // 3. Sky Cruise Jet 1 (Eastbound high above terminal roof, matching poster plane)
    if (cruiseEastRef.current) {
      const p = ((t * 0.032) + 0.15) % 1;
      const x = THREE.MathUtils.lerp(-180, 180, p);
      const y = 48 + Math.sin(p * Math.PI) * 14;
      const z = THREE.MathUtils.lerp(-28, -52, p);
      cruiseEastRef.current.position.set(x, y, z);
      cruiseEastRef.current.rotation.set(-0.08, 0.06, 0.14);
    }

    // 4. Sky Cruise Jet 2 (Westbound distant horizon)
    if (cruiseWestRef.current) {
      const p = ((t * 0.022) + 0.6) % 1;
      const x = THREE.MathUtils.lerp(185, -185, p);
      const y = 62;
      const z = -125;
      cruiseWestRef.current.position.set(x, y, z);
      cruiseWestRef.current.rotation.set(0.05, Math.PI, 0.04);
    }
  });

  return (
    <group name="Airport_Live_Flights">
      <group ref={takeoffRef}>
        <CommercialAircraft scale={0.95} withContrail liveryAccent="navy" />
      </group>
      <group ref={landingRef}>
        <CommercialAircraft scale={0.92} liveryAccent="crimson" />
      </group>
      <group ref={cruiseEastRef}>
        <CommercialAircraft scale={0.85} withContrail liveryAccent="teal" />
      </group>
      <group ref={cruiseWestRef}>
        <CommercialAircraft scale={0.82} withContrail liveryAccent="navy" />
      </group>
    </group>
  );
};
