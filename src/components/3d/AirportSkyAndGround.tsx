import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { UNIT_BOX_GEO, UNIT_CYLINDER_GEO, UNIT_PLANE_GEO, UNIT_SPHERE_GEO } from '../../utils/threeCache';
import { CommercialAircraft } from './AirportFlights3D';

const GROUND_MATS = {
  turf: new THREE.MeshStandardMaterial({ color: '#DCE3D2', roughness: 0.95, metalness: 0 }),
  forecourt: new THREE.MeshStandardMaterial({ color: '#ECE6DA', roughness: 0.85, metalness: 0.02 }),
  apron: new THREE.MeshStandardMaterial({ color: '#CED6E0', roughness: 0.8, metalness: 0.05 }),
  runway: new THREE.MeshStandardMaterial({ color: '#293241', roughness: 0.85, metalness: 0.05 }),
  yellowStripe: new THREE.MeshBasicMaterial({ color: '#EAB308' }),
  whiteStripe: new THREE.MeshBasicMaterial({ color: '#F8FAFC' }),
  foliageDark: new THREE.MeshStandardMaterial({ color: '#3F7D4C', roughness: 0.85 }),
  foliageLight: new THREE.MeshStandardMaterial({ color: '#589C56', roughness: 0.85 }),
  trunk: new THREE.MeshStandardMaterial({ color: '#785A40', roughness: 0.9 }),
  jetbridgeGlass: new THREE.MeshStandardMaterial({ color: '#7BB3D4', roughness: 0.2, metalness: 0.3, transparent: true, opacity: 0.78 }),
  jetbridgeSteel: new THREE.MeshStandardMaterial({ color: '#CBD5E1', roughness: 0.4, metalness: 0.5 }),
  edgeLight: new THREE.MeshBasicMaterial({ color: '#FACC15' }),
};

/**
 * Soft warm sunlit daylight sky dome echoing the uploaded artwork's warm horizon & sky
 */
const AirportSkyDome: React.FC = () => {
  const skyGeo = useMemo(() => {
    const geo = new THREE.SphereGeometry(340, 32, 20);
    const pos = geo.attributes.position;
    const colors = new Float32Array(pos.count * 3);

    const lowColor = new THREE.Color('#F7E2E7'); // soft warm sunrise blush near horizon
    const midColor = new THREE.Color('#DCEBF7'); // crisp sunlit sky blue
    const highColor = new THREE.Color('#7EB3E0'); // rich clear upper sky
    const tmp = new THREE.Color();

    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i);
      const h = THREE.MathUtils.clamp((y + 20) / 240, 0, 1);
      if (h < 0.25) {
        tmp.copy(lowColor).lerp(midColor, h / 0.25);
      } else {
        tmp.copy(midColor).lerp(highColor, (h - 0.25) / 0.75);
      }
      colors[i * 3] = tmp.r;
      colors[i * 3 + 1] = tmp.g;
      colors[i * 3 + 2] = tmp.b;
    }

    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    return geo;
  }, []);

  const cloudsRef = useRef<THREE.Group>(null);
  const cloudClusters = useMemo(
    () => [
      { pos: [-85, 58, -95] as [number, number, number], scale: 1.35 },
      { pos: [65, 64, -105] as [number, number, number], scale: 1.5 },
      { pos: [-15, 72, -135] as [number, number, number], scale: 1.8 },
      { pos: [120, 52, -75] as [number, number, number], scale: 1.2 },
      { pos: [-130, 54, -55] as [number, number, number], scale: 1.25 },
    ],
    []
  );

  useFrame(({ clock }) => {
    if (cloudsRef.current) {
      cloudsRef.current.position.x = Math.sin(clock.getElapsedTime() * 0.04) * 14;
    }
  });

  return (
    <group name="Airport_Sky_Dome">
      <mesh geometry={skyGeo}>
        <meshBasicMaterial vertexColors side={THREE.BackSide} fog={false} />
      </mesh>

      {/* Stylized Architectural Clouds */}
      <group ref={cloudsRef}>
        {cloudClusters.map((c, idx) => (
          <group key={idx} position={c.pos} scale={c.scale}>
            <mesh geometry={UNIT_SPHERE_GEO} scale={[11, 3.2, 5.5]}>
              <meshBasicMaterial color="#FFFFFF" transparent opacity={0.82} fog={false} />
            </mesh>
            <mesh geometry={UNIT_SPHERE_GEO} scale={[7, 3.8, 4.5]} position={[-4.5, 1.3, 0.5]}>
              <meshBasicMaterial color="#FFFDF9" transparent opacity={0.86} fog={false} />
            </mesh>
            <mesh geometry={UNIT_SPHERE_GEO} scale={[6.5, 3.4, 4.5]} position={[4.8, 0.9, -0.4]}>
              <meshBasicMaterial color="#FFFDF9" transparent opacity={0.84} fog={false} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
};

/**
 * Airfield, Apron, Active Runway with yellow markings, Parked Aircraft, Jetbridges & Landscaping
 */
export const AirportSkyAndGround: React.FC = React.memo(() => {
  const centerlineDashes = useMemo(() => {
    const xs: number[] = [];
    for (let x = -175; x <= 175; x += 14) xs.push(x);
    return xs;
  }, []);

  const edgeLights = useMemo(() => {
    const xs: number[] = [];
    for (let x = -180; x <= 180; x += 22) xs.push(x);
    return xs;
  }, []);

  const trees = useMemo(
    () => [
      [-38, 22], [-34, 24], [-29, 23], [-24, 25],
      [25, 25], [30, 23], [35, 24], [40, 22],
      [-42, 10], [-40, -2], [41, 14], [43, 6],
      [-50, 34], [-44, 36], [46, 36], [52, 33],
    ] as [number, number][],
    []
  );

  return (
    <group name="Airport_Environment">
      <AirportSkyDome />

      {/* Ground Plane */}
      <mesh
        geometry={UNIT_PLANE_GEO}
        scale={[680, 680, 1]}
        position={[0, -0.66, -20]}
        rotation={[-Math.PI / 2, 0, 0]}
        material={GROUND_MATS.turf}
        receiveShadow
      />

      {/* Landside Forecourt Plaza (+Z) */}
      <mesh
        geometry={UNIT_BOX_GEO}
        scale={[126, 0.14, 48]}
        position={[0, -0.58, 34]}
        material={GROUND_MATS.forecourt}
        receiveShadow
      />

      {/* Airside Concrete Apron (-Z) */}
      <mesh
        geometry={UNIT_BOX_GEO}
        scale={[170, 0.16, 46]}
        position={[0, -0.57, -38]}
        material={GROUND_MATS.apron}
        receiveShadow
      />

      {/* Taxiway Connectors from Apron to Main Runway */}
      {[-52, 52].map((tx, i) => (
        <group key={`taxiway-${i}`} position={[tx, -0.55, -67]}>
          <mesh geometry={UNIT_BOX_GEO} scale={[9, 0.12, 22]} material={GROUND_MATS.runway} receiveShadow />
          <mesh geometry={UNIT_PLANE_GEO} scale={[0.45, 21, 1]} position={[0, 0.08, 0]} rotation={[-Math.PI / 2, 0, 0]} material={GROUND_MATS.yellowStripe} />
        </group>
      ))}

      {/* Active Runway (Z = -84) */}
      <group position={[0, -0.54, -84]}>
        <mesh
          geometry={UNIT_BOX_GEO}
          scale={[380, 0.14, 16]}
          material={GROUND_MATS.runway}
          receiveShadow
        />
        {/* Runway Edge Borders */}
        {[-7.4, 7.4].map((ez, idx) => (
          <mesh
            key={`redge-${idx}`}
            geometry={UNIT_PLANE_GEO}
            scale={[376, 0.35, 1]}
            position={[0, 0.09, ez]}
            rotation={[-Math.PI / 2, 0, 0]}
            material={GROUND_MATS.whiteStripe}
          />
        ))}
        {/* Yellow Centerline Dashes */}
        {centerlineDashes.map((cx, i) => (
          <mesh
            key={`dash-${i}`}
            geometry={UNIT_PLANE_GEO}
            scale={[7.5, 0.55, 1]}
            position={[cx, 0.09, 0]}
            rotation={[-Math.PI / 2, 0, 0]}
            material={GROUND_MATS.yellowStripe}
          />
        ))}
        {/* Threshold Piano Keys */}
        {[-180, 180].map((tx, sideIdx) =>
          [-5, -3, -1, 1, 3, 5].map((tz, kIdx) => (
            <mesh
              key={`thresh-${sideIdx}-${kIdx}`}
              geometry={UNIT_PLANE_GEO}
              scale={[8, 0.85, 1]}
              position={[tx, 0.09, tz]}
              rotation={[-Math.PI / 2, 0, 0]}
              material={GROUND_MATS.whiteStripe}
            />
          ))
        )}
        {/* Runway Edge Lights */}
        {edgeLights.map((lx, i) =>
          [-8.2, 8.2].map((lz, j) => (
            <mesh
              key={`rlight-${i}-${j}`}
              geometry={UNIT_SPHERE_GEO}
              scale={[0.25, 0.25, 0.25]}
              position={[lx, 0.25, lz]}
              material={GROUND_MATS.edgeLight}
            />
          ))
        )}
      </group>

      {/* Passenger Boarding Jetbridges & Parked Airliners on Apron (-Z) */}
      {[-22, 0, 22].map((gx, idx) => (
        <group key={`gate-${idx}`} position={[gx, 0, -25]}>
          {/* Jetbridge Corridor */}
          <mesh
            geometry={UNIT_BOX_GEO}
            scale={[2.4, 2.5, 11]}
            position={[0, 6.2, -3]}
            material={GROUND_MATS.jetbridgeGlass}
          />
          <mesh
            geometry={UNIT_BOX_GEO}
            scale={[2.6, 0.3, 11]}
            position={[0, 7.5, -3]}
            material={GROUND_MATS.jetbridgeSteel}
          />
          {/* Support Stanchion */}
          <mesh
            geometry={UNIT_CYLINDER_GEO}
            scale={[0.45, 6.4, 0.45]}
            position={[0, 2.8, -7.2]}
            material={GROUND_MATS.jetbridgeSteel}
          />
          {/* Lead-in Yellow Gate Line */}
          <mesh
            geometry={UNIT_PLANE_GEO}
            scale={[0.35, 16, 1]}
            position={[1.8, -0.46, -15]}
            rotation={[-Math.PI / 2, 0, 0]}
            material={GROUND_MATS.yellowStripe}
          />
          {/* Parked Aircraft */}
          <group position={[2.2, 1.35, -15]} rotation={[0, Math.PI / 2, 0]}>
            <CommercialAircraft
              scale={0.88}
              liveryAccent={idx === 1 ? 'navy' : idx === 0 ? 'teal' : 'crimson'}
            />
          </group>
        </group>
      ))}

      {/* Lush Landscaping Trees along Forecourt & Ramps */}
      {trees.map(([tx, tz], idx) => (
        <group key={`tree-${idx}`} position={[tx, -0.5, tz]}>
          <mesh
            geometry={UNIT_CYLINDER_GEO}
            scale={[0.22, 1.8, 0.22]}
            position={[0, 0.9, 0]}
            material={GROUND_MATS.trunk}
          />
          <mesh
            geometry={UNIT_SPHERE_GEO}
            scale={[1.85, 1.45, 1.85]}
            position={[0, 2.3, 0]}
            material={idx % 2 === 0 ? GROUND_MATS.foliageDark : GROUND_MATS.foliageLight}
            castShadow
          />
          <mesh
            geometry={UNIT_SPHERE_GEO}
            scale={[1.25, 1.05, 1.25]}
            position={[0.8, 1.85, 0.5]}
            material={GROUND_MATS.foliageLight}
          />
        </group>
      ))}
    </group>
  );
});
