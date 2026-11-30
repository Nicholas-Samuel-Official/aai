import React, { useMemo } from 'react';
import * as THREE from 'three';
import { FloorData } from '../../types/floor';
import { AIRPORT_ROOMS, ArchitecturalRoom, RoomDoor } from '../../data/rooms';
import { ControlRoom3D } from './ControlRoom3D';
import { AirportStairsElevators } from './AirportStairsElevators';
import { FloorPathwayLighting } from './FloorPathwayLighting';

interface ArchitecturalInteriorProps {
  floor: FloorData;
  isSelected: boolean;
  isDimmed: boolean;
  wireframe: boolean;
}

export const ArchitecturalInterior: React.FC<ArchitecturalInteriorProps> = ({
  floor,
  isSelected,
  isDimmed,
  wireframe,
}) => {
  const rooms = useMemo(
    () => AIRPORT_ROOMS.filter((r) => r.floorId === floor.id),
    [floor.id]
  );

  const opacity = isDimmed ? 0.2 : 0.95;
  const wallHeight = floor.height * 0.85;

  // Helper to render wall with open door clearance
  const renderHorizontalWall = (
    wallZ: number,
    wallWidth: number,
    door: RoomDoor | undefined,
    doorLocalX: number,
    materialProps: any,
    keySuffix: string
  ) => {
    if (!door) {
      // Solid wall
      return (
        <group position={[0, wallHeight / 2, wallZ]} key={keySuffix}>
          <mesh receiveShadow castShadow>
            <boxGeometry args={[wallWidth, wallHeight, 0.22]} />
            <meshStandardMaterial {...materialProps} />
          </mesh>
        </group>
      );
    }

    // Doorway cutouts: Left wall, Right wall, and Lintel above door
    const doorW = Math.min(door.width, wallWidth - 0.4);
    const doorH = Math.min(door.height, wallHeight - 0.4);
    const leftWidth = Math.max(0.1, (wallWidth / 2) + (doorLocalX - doorW / 2));
    const rightWidth = Math.max(0.1, (wallWidth / 2) - (doorLocalX + doorW / 2));
    const lintelH = Math.max(0.1, wallHeight - doorH);

    const leftCenterX = -wallWidth / 2 + leftWidth / 2;
    const rightCenterX = wallWidth / 2 - rightWidth / 2;

    return (
      <group position={[0, 0, wallZ]} key={keySuffix}>
        {/* Left Wall Segment */}
        {leftWidth > 0.3 && (
          <mesh position={[leftCenterX, wallHeight / 2, 0]} receiveShadow castShadow>
            <boxGeometry args={[leftWidth, wallHeight, 0.22]} />
            <meshStandardMaterial {...materialProps} />
          </mesh>
        )}

        {/* Right Wall Segment */}
        {rightWidth > 0.3 && (
          <mesh position={[rightCenterX, wallHeight / 2, 0]} receiveShadow castShadow>
            <boxGeometry args={[rightWidth, wallHeight, 0.22]} />
            <meshStandardMaterial {...materialProps} />
          </mesh>
        )}

        {/* Overhead Lintel Segment above Door (Leaves pathway clearance below!) */}
        <mesh position={[doorLocalX, doorH + lintelH / 2, 0]} receiveShadow castShadow>
          <boxGeometry args={[doorW, lintelH, 0.22]} />
          <meshStandardMaterial {...materialProps} />
        </mesh>

        {/* Glowing Portal Archway Trim (High visibility) */}
        <mesh position={[doorLocalX, doorH, 0]}>
          <boxGeometry args={[doorW + 0.1, 0.1, 0.26]} />
          <meshBasicMaterial color="#00f2fe" />
        </mesh>
      </group>
    );
  };

  const renderVerticalWall = (
    wallX: number,
    wallLength: number,
    door: RoomDoor | undefined,
    doorLocalZ: number,
    materialProps: any,
    keySuffix: string
  ) => {
    if (!door) {
      // Solid wall
      return (
        <group position={[wallX, wallHeight / 2, 0]} key={keySuffix}>
          <mesh receiveShadow castShadow>
            <boxGeometry args={[0.22, wallHeight, wallLength]} />
            <meshStandardMaterial {...materialProps} />
          </mesh>
        </group>
      );
    }

    const doorW = Math.min(door.width, wallLength - 0.4);
    const doorH = Math.min(door.height, wallHeight - 0.4);
    const bottomLength = Math.max(0.1, (wallLength / 2) + (doorLocalZ - doorW / 2));
    const topLength = Math.max(0.1, (wallLength / 2) - (doorLocalZ + doorW / 2));
    const lintelH = Math.max(0.1, wallHeight - doorH);

    const bottomCenterZ = -wallLength / 2 + bottomLength / 2;
    const topCenterZ = wallLength / 2 - topLength / 2;

    return (
      <group position={[wallX, 0, 0]} key={keySuffix}>
        {/* Bottom Wall Segment */}
        {bottomLength > 0.3 && (
          <mesh position={[0, wallHeight / 2, bottomCenterZ]} receiveShadow castShadow>
            <boxGeometry args={[0.22, wallHeight, bottomLength]} />
            <meshStandardMaterial {...materialProps} />
          </mesh>
        )}

        {/* Top Wall Segment */}
        {topLength > 0.3 && (
          <mesh position={[0, wallHeight / 2, topCenterZ]} receiveShadow castShadow>
            <boxGeometry args={[0.22, wallHeight, topLength]} />
            <meshStandardMaterial {...materialProps} />
          </mesh>
        )}

        {/* Overhead Lintel above Doorway */}
        <mesh position={[0, doorH + lintelH / 2, doorLocalZ]} receiveShadow castShadow>
          <boxGeometry args={[0.22, lintelH, doorW]} />
          <meshStandardMaterial {...materialProps} />
        </mesh>

        {/* Glowing Portal Archway Trim */}
        <mesh position={[0, doorH, doorLocalZ]}>
          <boxGeometry args={[0.26, 0.1, doorW + 0.1]} />
          <meshBasicMaterial color="#00f2fe" />
        </mesh>
      </group>
    );
  };

  return (
    <group name={`Architectural_Interior_${floor.code}`}>
      {/* ========================================================= */}
      {/* 1. ARCHITECTURAL PATHWAY LIGHTING & RUNWAY GUIDE RAILS    */}
      {/* ========================================================= */}
      <FloorPathwayLighting
        floor={floor}
        isSelected={isSelected}
        isDimmed={isDimmed}
      />

      {/* ========================================================= */}
      {/* 2. FINISHED FLOOR TILE PLATES                            */}
      {/* ========================================================= */}
      {rooms.map((room) => {
        const width = room.bounds.xMax - room.bounds.xMin;
        const length = room.bounds.zMax - room.bounds.zMin;
        const centerX = (room.bounds.xMin + room.bounds.xMax) / 2;
        const centerZ = (room.bounds.zMin + room.bounds.zMax) / 2;

        return (
          <group key={room.id} position={[centerX, 0.01, centerZ]}>
            {/* Finished Floor Tile Plate */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
              <planeGeometry args={[width - 0.1, length - 0.1]} />
              <meshStandardMaterial
                color={isSelected ? '#0f2942' : isDimmed ? '#080d16' : room.floorColor}
                roughness={0.25}
                metalness={0.25}
                transparent={isDimmed}
                opacity={opacity}
                wireframe={wireframe}
              />
            </mesh>

            {/* Subtle Tile Grid Lines */}
            {!wireframe && !isDimmed && (
              <lineSegments rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]}>
                <edgesGeometry args={[new THREE.PlaneGeometry(width - 0.1, length - 0.1)]} />
                <lineBasicMaterial color="#38bdf8" transparent opacity={0.35} />
              </lineSegments>
            )}
          </group>
        );
      })}

      {/* ========================================================= */}
      {/* 3. PARTITION WALLS WITH PASS-THROUGH DOORWAY OPENINGS     */}
      {/* ========================================================= */}
      {rooms.map((room) => {
        const width = room.bounds.xMax - room.bounds.xMin;
        const length = room.bounds.zMax - room.bounds.zMin;
        const centerX = (room.bounds.xMin + room.bounds.xMax) / 2;
        const centerZ = (room.bounds.zMin + room.bounds.zMax) / 2;

        const materialProps = {
          color: isSelected ? '#1e3a5f' : room.wallColor,
          roughness: 0.45,
          metalness: 0.15,
          transparent: isDimmed,
          opacity: opacity,
          wireframe: wireframe,
        };

        // Find doors on each wall side (tolerance within 1.5m)
        const northDoor = room.doors.find((d) => Math.abs(d.position[2] - room.bounds.zMax) < 1.5);
        const southDoor = room.doors.find((d) => Math.abs(d.position[2] - room.bounds.zMin) < 1.5);
        const westDoor = room.doors.find((d) => Math.abs(d.position[0] - room.bounds.xMin) < 1.5);
        const eastDoor = room.doors.find((d) => Math.abs(d.position[0] - room.bounds.xMax) < 1.5);

        return (
          <group key={`walls-${room.id}`} position={[centerX, 0, centerZ]}>
            {/* North Wall Segment with Doorway Clearance */}
            {renderHorizontalWall(
              length / 2,
              width,
              northDoor,
              northDoor ? northDoor.position[0] - centerX : 0,
              materialProps,
              `n-${room.id}`
            )}

            {/* South Wall Segment with Doorway Clearance */}
            {renderHorizontalWall(
              -length / 2,
              width,
              southDoor,
              southDoor ? southDoor.position[0] - centerX : 0,
              materialProps,
              `s-${room.id}`
            )}

            {/* West Wall Segment with Doorway Clearance */}
            {renderVerticalWall(
              -width / 2,
              length,
              westDoor,
              westDoor ? westDoor.position[2] - centerZ : 0,
              materialProps,
              `w-${room.id}`
            )}

            {/* East Wall Segment with Doorway Clearance */}
            {renderVerticalWall(
              width / 2,
              length,
              eastDoor,
              eastDoor ? eastDoor.position[2] - centerZ : 0,
              materialProps,
              `e-${room.id}`
            )}

            {/* Illuminated Overhead Wayfinding Room Signage */}
            {room.doors.map((door, didx) => (
              <group
                key={didx}
                position={[
                  door.position[0] - centerX,
                  Math.min(door.height + 0.4, wallHeight - 0.2),
                  door.position[2] - centerZ,
                ]}
              >
                <mesh>
                  <boxGeometry args={[door.width * 0.9, 0.45, 0.1]} />
                  <meshStandardMaterial color="#0284c7" metalness={0.5} roughness={0.2} />
                </mesh>
                <mesh position={[0, 0, 0.06]}>
                  <planeGeometry args={[door.width * 0.85, 0.35]} />
                  <meshBasicMaterial color="#00f2fe" />
                </mesh>
              </group>
            ))}
          </group>
        );
      })}

      {/* ========================================================= */}
      {/* 4. CENTRAL AIRPORT CONTROL ROOM (CCR) FURNISHINGS          */}
      {/* ========================================================= */}
      {floor.id === 'l2_mezzanine' && <ControlRoom3D />}

      {/* ========================================================= */}
      {/* 5. ELEVATOR CORE & PUBLIC STAIRWELLS                      */}
      {/* ========================================================= */}
      <AirportStairsElevators currentFloorElevation={floor.baseElevation} />
    </group>
  );
};
