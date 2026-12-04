import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { UNIT_BOX_GEO, UNIT_CYLINDER_GEO, UNIT_SPHERE_GEO } from '../../utils/threeCache';

interface AirportExterior3DProps {
  showShell: boolean;
  showRoofOnly: boolean;
  onClickTerminal?: () => void;
}

const EXT_MATS = {
  roofTop: new THREE.MeshStandardMaterial({ color: '#F5EFE4', roughness: 0.42, metalness: 0.08, side: THREE.DoubleSide }),
  roofSoffit: new THREE.MeshStandardMaterial({ color: '#D6B98D', roughness: 0.65, metalness: 0.05, side: THREE.DoubleSide }),
  roofTrim: new THREE.MeshStandardMaterial({ color: '#13294B', roughness: 0.35, metalness: 0.5 }),
  column: new THREE.MeshStandardMaterial({ color: '#EFE6D5', roughness: 0.45, metalness: 0.1 }),
  curtainGlass: new THREE.MeshStandardMaterial({
    color: '#4B8BB8',
    roughness: 0.12,
    metalness: 0.35,
    transparent: true,
    opacity: 0.46,
  }),
  warmInteriorGlow: new THREE.MeshBasicMaterial({
    color: '#FCD34D',
    transparent: true,
    opacity: 0.32,
  }),
  mullion: new THREE.MeshStandardMaterial({ color: '#1E293B', roughness: 0.35, metalness: 0.6 }),
  viaductConcrete: new THREE.MeshStandardMaterial({ color: '#E8E2D5', roughness: 0.7, metalness: 0.05 }),
  roadAsphalt: new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.85, metalness: 0.05 }),
  lampPost: new THREE.MeshStandardMaterial({ color: '#475569', roughness: 0.4, metalness: 0.6 }),
  lampGlow: new THREE.MeshBasicMaterial({ color: '#FDE68A' }),
  towerShaft: new THREE.MeshStandardMaterial({ color: '#F3EFE6', roughness: 0.45, metalness: 0.1 }),
  towerGlass: new THREE.MeshStandardMaterial({ color: '#2563A6', roughness: 0.12, metalness: 0.45, transparent: true, opacity: 0.82 }),
  beaconRed: new THREE.MeshBasicMaterial({ color: '#EF4444' }),
  yellowLine: new THREE.MeshBasicMaterial({ color: '#EAB308' }),
};

/**
 * Evaluates the iconic Terminal 3 multi-wave undulating roof height at (x, z)
 */
function evalWaveRoofY(x: number, z: number): number {
  const waveX = Math.cos((x / 37) * Math.PI * 2.5); // 3 peaks across terminal width
  const archZ = Math.cos((z / 23) * Math.PI * 0.45); // gentle longitudinal arch
  return 31.4 + 2.8 * waveX + 1.4 * archZ;
}

/**
 * Creates a thick sculpted undulating wave roof geometry + fascia trim geometry
 */
function buildWaveRoofGeometries(width = 74, depth = 46, segX = 48, segZ = 18) {
  const topGeo = new THREE.PlaneGeometry(width, depth, segX, segZ);
  topGeo.rotateX(-Math.PI / 2);

  const pos = topGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    pos.setY(i, evalWaveRoofY(x, z));
  }
  topGeo.computeVertexNormals();

  // Lower soffit surface offset slightly downward for architectural roof thickness
  const soffitGeo = topGeo.clone();
  const sPos = soffitGeo.attributes.position;
  for (let i = 0; i < sPos.count; i++) {
    sPos.setY(i, sPos.getY(i) - 0.55);
  }
  soffitGeo.computeVertexNormals();

  return { topGeo, soffitGeo };
}

/**
 * Builds an elevated curved viaduct approach ramp geometry
 */
function buildViaductTube(points: THREE.Vector3[]) {
  const curve = new THREE.CatmullRomCurve3(points);
  const steps = 28;
  const sampled = curve.getPoints(steps);
  return { curve, sampled };
}

export const AirportExterior3D: React.FC<AirportExterior3DProps> = React.memo(({
  showShell,
  showRoofOnly,
  onClickTerminal,
}) => {
  const radarRef = useRef<THREE.Group>(null);

  const { topGeo, soffitGeo } = useMemo(() => buildWaveRoofGeometries(74, 46, 48, 18), []);

  // Y-columns positioned along front (+Z) & rear (-Z) colonnades supporting the wave roof
  const yColumnPositions = useMemo(() => {
    const xs = [-28, -14, 0, 14, 28];
    const list: { x: number; z: number; topY: number }[] = [];
    for (const x of xs) {
      list.push({ x, z: 20.5, topY: evalWaveRoofY(x, 20.5) - 0.5 });
      list.push({ x, z: -20.5, topY: evalWaveRoofY(x, -20.5) - 0.5 });
    }
    return list;
  }, []);

  // Front Curtain Wall Mullion X-positions
  const mullionXs = useMemo(() => {
    const xs: number[] = [];
    for (let x = -28; x <= 28; x += 3.5) xs.push(x);
    return xs;
  }, []);

  // Curved Viaduct Ramps sweeping up to Terminal Forecourt (+Z)
  const rampSegments = useMemo(() => {
    const rightRamp = buildViaductTube([
      new THREE.Vector3(56, -0.3, 46),
      new THREE.Vector3(44, 2.2, 34),
      new THREE.Vector3(26, 6.2, 26),
      new THREE.Vector3(0, 7.2, 24.5),
      new THREE.Vector3(-26, 6.2, 26),
      new THREE.Vector3(-44, 2.2, 34),
      new THREE.Vector3(-56, -0.3, 46),
    ]);
    return rightRamp;
  }, []);

  useFrame((_, delta) => {
    if (radarRef.current) {
      radarRef.current.rotation.y += delta * 1.1;
    }
  });

  const renderRoof = showShell || showRoofOnly;

  return (
    <group name="Airport_Exterior_Architecture">
      {/* 1. ICONIC MULTI-WAVE UNDULATING ROOF CANOPY */}
      {renderRoof && (
        <group
          name="Wave_Roof_Canopy"
          onClick={(e) => {
            if (showShell && onClickTerminal) {
              e.stopPropagation();
              onClickTerminal();
            }
          }}
        >
          <mesh geometry={topGeo} material={EXT_MATS.roofTop} castShadow receiveShadow />
          <mesh geometry={soffitGeo} material={EXT_MATS.roofSoffit} />

          {/* Architectural Roof Ribs along the Z-span */}
          {[-28, -14, 0, 14, 28].map((rx, idx) => (
            <group key={`rib-${idx}`}>
              {[-16, -8, 0, 8, 16].map((rz, j) => (
                <mesh
                  key={`rib-seg-${idx}-${j}`}
                  geometry={UNIT_BOX_GEO}
                  scale={[0.45, 0.75, 8.2]}
                  position={[rx, evalWaveRoofY(rx, rz) - 0.3, rz]}
                  material={EXT_MATS.roofTrim}
                />
              ))}
            </group>
          ))}

          {/* Front Facade Signage Crest */}
          {showShell && (
            <group position={[0, 29.8, 22.8]}>
              <mesh geometry={UNIT_BOX_GEO} scale={[22, 1.9, 0.35]} material={EXT_MATS.roofTrim} />
              <mesh geometry={UNIT_BOX_GEO} scale={[22.2, 0.22, 0.42]} position={[0, -0.95, 0]} material={EXT_MATS.yellowLine} />
              <Html center position={[0, 0, 0.25]} distanceFactor={55} zIndexRange={[20, 0]}>
                <div className="px-3 py-0.5 rounded bg-[#13294B] border border-[#EAB308] text-[#FBF9F5] font-display font-extrabold tracking-widest text-xs whitespace-nowrap shadow">
                  CHENNAI AIRPORT · TERMINAL 3
                </div>
              </Html>
            </group>
          )}
        </group>
      )}

      {/* 2. SCULPTURAL Y-COLUMNS & ARCHED GLASS CURTAIN SHELL */}
      {showShell && (
        <group
          name="Terminal_Exterior_Facade"
          onClick={(e) => {
            if (onClickTerminal) {
              e.stopPropagation();
              onClickTerminal();
            }
          }}
        >
          {/* Flared Y-Columns */}
          {yColumnPositions.map((col, idx) => {
            const shaftH = col.topY - 5.5;
            return (
              <group key={`ycol-${idx}`} position={[col.x, 0, col.z]}>
                {/* Main Vertical Column */}
                <mesh
                  geometry={UNIT_CYLINDER_GEO}
                  scale={[0.55, shaftH, 0.55]}
                  position={[0, shaftH / 2 - 0.4, 0]}
                  material={EXT_MATS.column}
                  castShadow
                />
                {/* Left & Right Flared Y-Arms cradling the wave arch */}
                {[-1, 1].map((side) => (
                  <mesh
                    key={`yarm-${side}`}
                    geometry={UNIT_CYLINDER_GEO}
                    scale={[0.38, 6.2, 0.38]}
                    position={[side * 1.7, col.topY - 2.9, 0]}
                    rotation={[0, 0, side * -0.52]}
                    material={EXT_MATS.column}
                  />
                ))}
              </group>
            );
          })}

          {/* Front & Back Sweeping Curtain Glass Facades */}
          {[18.8, -18.8].map((fz, fIdx) => (
            <group key={`facade-${fIdx}`} position={[0, 14.5, fz]}>
              {/* Main Blue-Reflective Architectural Glass */}
              <mesh geometry={UNIT_BOX_GEO} scale={[58, 29, 0.24]} material={EXT_MATS.curtainGlass} />
              {/* Warm Golden Sunlit Interior Glow Band */}
              <mesh geometry={UNIT_BOX_GEO} scale={[56, 11, 0.14]} position={[0, -4.5, 0]} material={EXT_MATS.warmInteriorGlow} />

              {/* Vertical Steel Curtain Mullions */}
              {mullionXs.map((mx, mIdx) => {
                const topY = evalWaveRoofY(mx, fz) - 14.8;
                return (
                  <mesh
                    key={`mull-${mIdx}`}
                    geometry={UNIT_BOX_GEO}
                    scale={[0.16, 29 + Math.max(0, topY - 14), 0.36]}
                    position={[mx, 0.5, 0]}
                    material={EXT_MATS.mullion}
                  />
                );
              })}

              {/* Horizontal Spandrel Mullions */}
              {[-10, -4, 2, 8, 14].map((hy, hIdx) => (
                <mesh
                  key={`hmull-${hIdx}`}
                  geometry={UNIT_BOX_GEO}
                  scale={[58, 0.22, 0.34]}
                  position={[0, hy, 0]}
                  material={EXT_MATS.mullion}
                />
              ))}
            </group>
          ))}

          {/* East & West Glazed Side Curtain Walls */}
          {[-29.2, 29.2].map((sx, sIdx) => (
            <group key={`side-facade-${sIdx}`} position={[sx, 14.5, 0]}>
              <mesh geometry={UNIT_BOX_GEO} scale={[0.24, 29, 37.6]} material={EXT_MATS.curtainGlass} />
              {[-12, -4, 4, 12].map((sz, szIdx) => (
                <mesh
                  key={`smull-${szIdx}`}
                  geometry={UNIT_BOX_GEO}
                  scale={[0.36, 29, 0.18]}
                  position={[0, 0, sz]}
                  material={EXT_MATS.mullion}
                />
              ))}
            </group>
          ))}
        </group>
      )}

      {/* 3. ELEVATED VIADUCT APPROACH RAMPS (Always Visible) */}
      <group name="Elevated_Viaduct_Ramps">
        {rampSegments.sampled.slice(0, -1).map((pt, i) => {
          const next = rampSegments.sampled[i + 1];
          const mid = pt.clone().add(next).multiplyScalar(0.5);
          const dir = next.clone().sub(pt);
          const len = dir.length();
          const yaw = Math.atan2(dir.x, dir.z);
          const pitch = -Math.asin(THREE.MathUtils.clamp(dir.y / len, -1, 1));

          return (
            <group key={`ramp-${i}`} position={[mid.x, mid.y, mid.z]} rotation={[0, yaw, 0]}>
              <group rotation={[pitch, 0, 0]}>
                {/* Concrete Deck */}
                <mesh geometry={UNIT_BOX_GEO} scale={[6.8, 0.55, len + 0.35]} material={EXT_MATS.viaductConcrete} receiveShadow castShadow />
                {/* Asphalt Road Surface */}
                <mesh geometry={UNIT_BOX_GEO} scale={[5.6, 0.08, len + 0.32]} position={[0, 0.3, 0]} material={EXT_MATS.roadAsphalt} />
                {/* Yellow Centerline */}
                <mesh geometry={UNIT_BOX_GEO} scale={[0.18, 0.04, len * 0.65]} position={[0, 0.35, 0]} material={EXT_MATS.yellowLine} />
                {/* Guard Parapets */}
                {[-3.2, 3.2].map((px, pIdx) => (
                  <mesh key={`par-${pIdx}`} geometry={UNIT_BOX_GEO} scale={[0.35, 0.9, len + 0.3]} position={[px, 0.55, 0]} material={EXT_MATS.viaductConcrete} />
                ))}
              </group>

              {/* Viaduct Support Piers every 4 segments */}
              {i % 4 === 2 && mid.y > 0.6 && (
                <mesh
                  geometry={UNIT_CYLINDER_GEO}
                  scale={[0.75, mid.y + 0.6, 0.75]}
                  position={[0, -(mid.y + 0.6) / 2, 0]}
                  material={EXT_MATS.column}
                  castShadow
                />
              )}

              {/* Warm Roadway Streetlamps */}
              {i % 5 === 1 && (
                <group position={[3.1, 0.8, 0]}>
                  <mesh geometry={UNIT_CYLINDER_GEO} scale={[0.08, 3.2, 0.08]} position={[0, 1.6, 0]} material={EXT_MATS.lampPost} />
                  <mesh geometry={UNIT_SPHERE_GEO} scale={[0.28, 0.22, 0.28]} position={[-0.35, 3.2, 0]} material={EXT_MATS.lampGlow} />
                </group>
              )}
            </group>
          );
        })}
      </group>

      {/* 4. AIR TRAFFIC CONTROL (ATC) TOWER ON RIGHT SIDE */}
      <group name="ATC_Control_Tower" position={[48, -0.5, -14]}>
        {/* Base Podium */}
        <mesh geometry={UNIT_BOX_GEO} scale={[8.5, 3.2, 8.5]} position={[0, 1.6, 0]} material={EXT_MATS.towerShaft} castShadow receiveShadow />
        {/* Tapered Main Shaft */}
        <mesh geometry={UNIT_CYLINDER_GEO} scale={[2.3, 33, 2.3]} position={[0, 18.5, 0]} material={EXT_MATS.towerShaft} castShadow />
        {/* Architectural Vertical Fins */}
        {[0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2].map((ang, i) => (
          <mesh
            key={`tfin-${i}`}
            geometry={UNIT_BOX_GEO}
            scale={[0.45, 32, 0.9]}
            position={[Math.cos(ang) * 2.3, 18, Math.sin(ang) * 2.3]}
            rotation={[0, -ang, 0]}
            material={EXT_MATS.roofTrim}
          />
        ))}
        {/* Observation Gallery Collar */}
        <mesh geometry={UNIT_CYLINDER_GEO} scale={[4.4, 1.4, 4.4]} position={[0, 35.2, 0]} material={EXT_MATS.towerShaft} />
        {/* Flared Glazed Control Cab */}
        <mesh geometry={UNIT_CYLINDER_GEO} scale={[4.9, 3.6, 4.9]} position={[0, 37.6, 0]} material={EXT_MATS.towerGlass} />
        {/* Warm Interior Cab Desk Glow */}
        <mesh geometry={UNIT_CYLINDER_GEO} scale={[3.4, 1.4, 3.4]} position={[0, 37.1, 0]} material={EXT_MATS.warmInteriorGlow} />
        {/* Control Cab Roof Cap */}
        <mesh geometry={UNIT_CYLINDER_GEO} scale={[5.6, 0.9, 5.6]} position={[0, 39.8, 0]} material={EXT_MATS.roofTrim} />
        {/* Rotating Radar Array */}
        <group ref={radarRef} position={[0, 42.1, 0]}>
          <mesh geometry={UNIT_CYLINDER_GEO} scale={[0.2, 2.2, 0.2]} position={[0, -0.7, 0]} material={EXT_MATS.lampPost} />
          <mesh geometry={UNIT_BOX_GEO} scale={[4.2, 0.85, 0.45]} position={[0, 0.5, 0]} material={EXT_MATS.towerShaft} />
        </group>
        {/* Aviation Red Obstruction Beacon */}
        <mesh geometry={UNIT_SPHERE_GEO} scale={[0.35, 0.35, 0.35]} position={[0, 44.2, 0]} material={EXT_MATS.beaconRed} />
      </group>
    </group>
  );
});
