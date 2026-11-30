import React, { useMemo } from 'react';
import * as THREE from 'three';
import { FloorData } from '../../types/floor';
import { AIRPORT_ROOMS } from '../../data/rooms';

interface FloorPathwayLightingProps {
  floor: FloorData;
  isSelected: boolean;
  isDimmed: boolean;
}

export const FloorPathwayLighting: React.FC<FloorPathwayLightingProps> = ({
  floor,
  isSelected,
  isDimmed,
}) => {
  const rooms = useMemo(
    () => AIRPORT_ROOMS.filter((r) => r.floorId === floor.id),
    [floor.id]
  );

  const { width: floorW, length: floorL } = floor.dimensions;
  const ceilingY = floor.height - 0.35;

  // Determine pathway theme color by floor
  const theme = useMemo(() => {
    switch (floor.id) {
      case 'l0_basement':
        return {
          glow: '#eab308', // Industrial safety yellow
          runner: '#1e293b',
          accent: '#f59e0b',
          lightColor: '#fef08a',
        };
      case 'l4_cip_lounge':
        return {
          glow: '#f59e0b', // Champagne amber
          runner: '#292218',
          accent: '#fbbf24',
          lightColor: '#ffedd5',
        };
      case 'l2_mezzanine':
        return {
          glow: '#00f2fe', // Command cyan
          runner: '#0c1a2e',
          accent: '#38bdf8',
          lightColor: '#f0f9ff',
        };
      default:
        return {
          glow: '#00f2fe', // Modern international airport cyan
          runner: '#0f172a',
          accent: '#38bdf8',
          lightColor: '#f8fafc',
        };
    }
  }, [floor.id]);

  // Main circulation spine dimensions
  const pathwayWidth = 6.0;
  const pathwayLength = floorL * 0.88;

  // Spacing for overhead downlights along the central spine
  const spineLightsCount = Math.floor(pathwayLength / 9);
  const spineLightZPositions = useMemo(() => {
    const list: number[] = [];
    const step = pathwayLength / (spineLightsCount + 1);
    for (let i = 1; i <= spineLightsCount; i++) {
      list.push(-pathwayLength / 2 + i * step);
    }
    return list;
  }, [pathwayLength, spineLightsCount]);

  // Floor pathway directional chevrons / node positions
  const chevronPositions = useMemo(() => {
    const list: number[] = [];
    const step = 4.0;
    const start = -pathwayLength / 2 + 3;
    const end = pathwayLength / 2 - 3;
    for (let z = start; z <= end; z += step) {
      list.push(z);
    }
    return list;
  }, [pathwayLength]);

  // Room overhead light fixtures
  const roomLightFixtures = useMemo(() => {
    return rooms.map((room) => {
      const centerX = (room.bounds.xMin + room.bounds.xMax) / 2;
      const centerZ = (room.bounds.zMin + room.bounds.zMax) / 2;
      const rW = room.bounds.xMax - room.bounds.xMin;
      const rL = room.bounds.zMax - room.bounds.zMin;
      return {
        id: room.id,
        centerX,
        centerZ,
        rW,
        rL,
        name: room.name,
      };
    });
  }, [rooms]);

  if (isDimmed) return null;

  return (
    <group name={`Pathway_Lighting_${floor.code}`}>
      {/* ========================================================= */}
      {/* 1. ILLUMINATED MAIN CIRCULATION PATHWAY (GROUND GUIDANCE) */}
      {/* ========================================================= */}
      <group position={[0, 0.02, 0]}>
        {/* Anti-slip Walkway Runner Plate */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[pathwayWidth, pathwayLength]} />
          <meshStandardMaterial
            color={theme.runner}
            roughness={0.25}
            metalness={0.3}
            transparent
            opacity={0.88}
          />
        </mesh>

        {/* Dual Glowing Pathway Edge Guidance Lines (Left & Right) */}
        <mesh position={[-pathwayWidth / 2, 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.15, pathwayLength]} />
          <meshBasicMaterial color={theme.glow} />
        </mesh>
        <mesh position={[pathwayWidth / 2, 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.15, pathwayLength]} />
          <meshBasicMaterial color={theme.glow} />
        </mesh>

        {/* Secondary Inner Accent Guide Lines */}
        <mesh position={[-pathwayWidth / 2 + 0.3, 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.06, pathwayLength]} />
          <meshBasicMaterial color={theme.accent} transparent opacity={0.6} />
        </mesh>
        <mesh position={[pathwayWidth / 2 - 0.3, 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.06, pathwayLength]} />
          <meshBasicMaterial color={theme.accent} transparent opacity={0.6} />
        </mesh>

        {/* Pathway Directional Guidance Floor Markers (Spaced along spine) */}
        {chevronPositions.map((z, idx) => (
          <group key={idx} position={[0, 0.008, z]}>
            {/* Center LED Dot */}
            <mesh rotation={[-Math.PI / 2, 0, 0]}>
              <circleGeometry args={[0.18, 16]} />
              <meshBasicMaterial color="#ffffff" />
            </mesh>
            {/* Soft Cyan Ring */}
            <mesh rotation={[-Math.PI / 2, 0, 0]}>
              <ringGeometry args={[0.24, 0.32, 16]} />
              <meshBasicMaterial color={theme.glow} transparent opacity={0.7} />
            </mesh>
          </group>
        ))}
      </group>

      {/* ========================================================= */}
      {/* 2. OVERHEAD CENTRAL SPINE LINEAR LED TROFFERS & DOWNLIGHTS */}
      {/* ========================================================= */}
      <group position={[0, ceilingY, 0]}>
        {spineLightZPositions.map((z, idx) => (
          <group key={idx} position={[0, 0, z]}>
            {/* Overhead Linear Troffer Body */}
            <mesh position={[0, 0, 0]}>
              <boxGeometry args={[pathwayWidth * 0.75, 0.1, 0.35]} />
              <meshStandardMaterial color="#0f172a" roughness={0.3} metalness={0.8} />
            </mesh>

            {/* Glowing Diffuser Lens (Emissive Daylight) */}
            <mesh position={[0, -0.055, 0]}>
              <boxGeometry args={[pathwayWidth * 0.72, 0.02, 0.3]} />
              <meshBasicMaterial color="#ffffff" />
            </mesh>

            {/* Real 3D Downlight Illuminating Pathway Below */}
            <pointLight
              color={theme.lightColor}
              intensity={2.8}
              distance={18}
              decay={1.2}
              castShadow={idx % 2 === 0}
              shadow-bias={-0.001}
            />
          </group>
        ))}
      </group>

      {/* ========================================================= */}
      {/* 3. IN-ROOM OVERHEAD MATRIX LIGHTING (ALL AIRPORT ZONES)   */}
      {/* ========================================================= */}
      <group position={[0, ceilingY, 0]}>
        {roomLightFixtures.map((rf) => (
          <group key={rf.id} position={[rf.centerX, 0, rf.centerZ]}>
            {/* Primary Room Downlight (High-CRI Daylight Balanced) */}
            <pointLight
              color="#ffffff"
              intensity={2.4}
              distance={Math.max(rf.rW, rf.rL) * 0.9}
              decay={1.3}
            />

            {/* Ceiling Linear LED Light Bar (Twin Fixtures per Room) */}
            <group position={[0, 0, -rf.rL * 0.2]}>
              <mesh>
                <boxGeometry args={[Math.min(rf.rW * 0.6, 8), 0.08, 0.3]} />
                <meshStandardMaterial color="#020617" roughness={0.4} />
              </mesh>
              <mesh position={[0, -0.045, 0]}>
                <boxGeometry args={[Math.min(rf.rW * 0.58, 7.8), 0.02, 0.26]} />
                <meshBasicMaterial color="#ffffff" />
              </mesh>
            </group>

            <group position={[0, 0, rf.rL * 0.2]}>
              <mesh>
                <boxGeometry args={[Math.min(rf.rW * 0.6, 8), 0.08, 0.3]} />
                <meshStandardMaterial color="#020617" roughness={0.4} />
              </mesh>
              <mesh position={[0, -0.045, 0]}>
                <boxGeometry args={[Math.min(rf.rW * 0.58, 7.8), 0.02, 0.26]} />
                <meshBasicMaterial color="#ffffff" />
              </mesh>
            </group>
          </group>
        ))}
      </group>

      {/* ========================================================= */}
      {/* 4. DOORWAY PORTAL ACCENT LIGHTS (ILLUMINATED ENTRYWAYS)    */}
      {/* ========================================================= */}
      {rooms.map((room) =>
        room.doors.map((door, dIdx) => (
          <group
            key={`doorlight-${room.id}-${dIdx}`}
            position={[door.position[0], door.height + 0.15, door.position[2]]}
          >
            {/* Lintel Beam Emissive Bar */}
            <mesh>
              <boxGeometry args={[door.width * 0.95, 0.08, 0.12]} />
              <meshBasicMaterial color="#00f2fe" />
            </mesh>

            {/* Doorway Downward Spot/Point Fill Light */}
            <pointLight
              color="#38bdf8"
              intensity={2.0}
              distance={7.5}
              decay={1.3}
            />
          </group>
        ))
      )}
    </group>
  );
};
