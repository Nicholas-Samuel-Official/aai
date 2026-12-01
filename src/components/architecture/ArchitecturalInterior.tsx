import React, { useMemo } from 'react';
import { FloorData } from '../../types/floor';
import { AIRPORT_ROOMS, RoomDoor } from '../../data/rooms';
import { ControlRoom3D } from './ControlRoom3D';
import { AirportStairsElevators } from './AirportStairsElevators';
import { FloorPathwayLighting } from './FloorPathwayLighting';
import { AirportFurnishings } from './AirportFurnishings';
import { useSimulationStore } from '../../store/useSimulationStore';
import { useGraphicsStore, GRAPHICS_PRESETS } from '../../store/useGraphicsStore';
import { UNIT_BOX_GEO, UNIT_PLANE_GEO, getCachedPlaneEdges, SHARED_MATERIALS } from '../../utils/threeCache';

interface ArchitecturalInteriorProps {
  floor: FloorData;
  isSelected: boolean;
  isDimmed: boolean;
  wireframe: boolean;
}

export const ArchitecturalInterior: React.FC<ArchitecturalInteriorProps> = React.memo(({
  floor,
  isSelected,
  isDimmed,
  wireframe,
}) => {
  const quality = useGraphicsStore((s) => s.quality);
  const showFurnishings = GRAPHICS_PRESETS[quality].showFurnishings;

  // Subscribe only to doors on this floor
  const floorDoors = useSimulationStore((s) => s.doors);
  const doorsOnThisFloor = useMemo(
    () => floorDoors.filter((d) => d.floorId === floor.id),
    [floorDoors, floor.id]
  );

  const rooms = useMemo(
    () => AIRPORT_ROOMS.filter((r) => r.floorId === floor.id),
    [floor.id]
  );

  const opacity = isDimmed ? 0.2 : 0.95;
  const wallHeight = floor.height * 0.85;

  const renderHorizontalWall = (
    wallZ: number,
    wallWidth: number,
    door: RoomDoor | undefined,
    doorLocalX: number,
    wallColor: string,
    keySuffix: string
  ) => {
    if (!door) {
      return (
        <mesh
          key={keySuffix}
          geometry={UNIT_BOX_GEO}
          scale={[wallWidth, wallHeight, 0.2]}
          position={[0, wallHeight / 2, wallZ]}
        >
          <meshStandardMaterial color={wallColor} roughness={0.5} metalness={0.12} transparent={isDimmed} opacity={opacity} wireframe={wireframe} />
        </mesh>
      );
    }

    const doorW = Math.min(door.width, wallWidth - 0.4);
    const doorH = Math.min(door.height, wallHeight - 0.4);
    const leftWidth = Math.max(0.1, wallWidth / 2 + (doorLocalX - doorW / 2));
    const rightWidth = Math.max(0.1, wallWidth / 2 - (doorLocalX + doorW / 2));
    const lintelH = Math.max(0.1, wallHeight - doorH);
    const leftCenterX = -wallWidth / 2 + leftWidth / 2;
    const rightCenterX = wallWidth / 2 - rightWidth / 2;

    return (
      <group position={[0, 0, wallZ]} key={keySuffix}>
        {leftWidth > 0.3 && (
          <mesh geometry={UNIT_BOX_GEO} scale={[leftWidth, wallHeight, 0.2]} position={[leftCenterX, wallHeight / 2, 0]}>
            <meshStandardMaterial color={wallColor} roughness={0.5} metalness={0.12} transparent={isDimmed} opacity={opacity} wireframe={wireframe} />
          </mesh>
        )}
        {rightWidth > 0.3 && (
          <mesh geometry={UNIT_BOX_GEO} scale={[rightWidth, wallHeight, 0.2]} position={[rightCenterX, wallHeight / 2, 0]}>
            <meshStandardMaterial color={wallColor} roughness={0.5} metalness={0.12} transparent={isDimmed} opacity={opacity} wireframe={wireframe} />
          </mesh>
        )}
        <mesh geometry={UNIT_BOX_GEO} scale={[doorW, lintelH, 0.2]} position={[doorLocalX, doorH + lintelH / 2, 0]}>
          <meshStandardMaterial color={wallColor} roughness={0.5} metalness={0.12} transparent={isDimmed} opacity={opacity} wireframe={wireframe} />
        </mesh>
        <mesh geometry={UNIT_BOX_GEO} scale={[doorW + 0.1, 0.09, 0.24]} position={[doorLocalX, doorH, 0]} material={SHARED_MATERIALS.cyanGlow} />
      </group>
    );
  };

  const renderVerticalWall = (
    wallX: number,
    wallLength: number,
    door: RoomDoor | undefined,
    doorLocalZ: number,
    wallColor: string,
    keySuffix: string
  ) => {
    if (!door) {
      return (
        <mesh
          key={keySuffix}
          geometry={UNIT_BOX_GEO}
          scale={[0.2, wallHeight, wallLength]}
          position={[wallX, wallHeight / 2, 0]}
        >
          <meshStandardMaterial color={wallColor} roughness={0.5} metalness={0.12} transparent={isDimmed} opacity={opacity} wireframe={wireframe} />
        </mesh>
      );
    }

    const doorW = Math.min(door.width, wallLength - 0.4);
    const doorH = Math.min(door.height, wallHeight - 0.4);
    const bottomLength = Math.max(0.1, wallLength / 2 + (doorLocalZ - doorW / 2));
    const topLength = Math.max(0.1, wallLength / 2 - (doorLocalZ + doorW / 2));
    const lintelH = Math.max(0.1, wallHeight - doorH);
    const bottomCenterZ = -wallLength / 2 + bottomLength / 2;
    const topCenterZ = wallLength / 2 - topLength / 2;

    return (
      <group position={[wallX, 0, 0]} key={keySuffix}>
        {bottomLength > 0.3 && (
          <mesh geometry={UNIT_BOX_GEO} scale={[0.2, wallHeight, bottomLength]} position={[0, wallHeight / 2, bottomCenterZ]}>
            <meshStandardMaterial color={wallColor} roughness={0.5} metalness={0.12} transparent={isDimmed} opacity={opacity} wireframe={wireframe} />
          </mesh>
        )}
        {topLength > 0.3 && (
          <mesh geometry={UNIT_BOX_GEO} scale={[0.2, wallHeight, topLength]} position={[0, wallHeight / 2, topCenterZ]}>
            <meshStandardMaterial color={wallColor} roughness={0.5} metalness={0.12} transparent={isDimmed} opacity={opacity} wireframe={wireframe} />
          </mesh>
        )}
        <mesh geometry={UNIT_BOX_GEO} scale={[0.2, lintelH, doorW]} position={[0, doorH + lintelH / 2, doorLocalZ]}>
          <meshStandardMaterial color={wallColor} roughness={0.5} metalness={0.12} transparent={isDimmed} opacity={opacity} wireframe={wireframe} />
        </mesh>
        <mesh geometry={UNIT_BOX_GEO} scale={[0.24, 0.09, doorW + 0.1]} position={[0, doorH, doorLocalZ]} material={SHARED_MATERIALS.cyanGlow} />
      </group>
    );
  };

  return (
    <group name={`Architectural_Interior_${floor.code}`}>
      <FloorPathwayLighting floor={floor} isSelected={isSelected} isDimmed={isDimmed} />

      {/* Finished Room Floor Plates */}
      {rooms.map((room) => {
        const width = room.bounds.xMax - room.bounds.xMin;
        const length = room.bounds.zMax - room.bounds.zMin;
        const centerX = (room.bounds.xMin + room.bounds.xMax) / 2;
        const centerZ = (room.bounds.zMin + room.bounds.zMax) / 2;
        const edgesGeo = getCachedPlaneEdges(width - 0.1, length - 0.1);

        return (
          <group key={room.id} position={[centerX, 0.01, centerZ]}>
            <mesh
              geometry={UNIT_PLANE_GEO}
              scale={[width - 0.1, length - 0.1, 1]}
              rotation={[-Math.PI / 2, 0, 0]}
            >
              <meshStandardMaterial
                color={isSelected ? '#0f2942' : isDimmed ? '#080d16' : room.floorColor}
                roughness={0.35}
                metalness={0.2}
                transparent={isDimmed}
                opacity={opacity}
                wireframe={wireframe}
              />
            </mesh>
            {!wireframe && !isDimmed && (
              <lineSegments geometry={edgesGeo} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]}>
                <lineBasicMaterial color="#38bdf8" transparent opacity={0.28} />
              </lineSegments>
            )}
          </group>
        );
      })}

      {/* Partition Walls with Doorways */}
      {rooms.map((room) => {
        const width = room.bounds.xMax - room.bounds.xMin;
        const length = room.bounds.zMax - room.bounds.zMin;
        const centerX = (room.bounds.xMin + room.bounds.xMax) / 2;
        const centerZ = (room.bounds.zMin + room.bounds.zMax) / 2;
        const wallColor = isSelected ? '#1e3a5f' : room.wallColor;

        const northDoor = room.doors.find((d) => Math.abs(d.position[2] - room.bounds.zMax) < 1.5);
        const southDoor = room.doors.find((d) => Math.abs(d.position[2] - room.bounds.zMin) < 1.5);
        const westDoor = room.doors.find((d) => Math.abs(d.position[0] - room.bounds.xMin) < 1.5);
        const eastDoor = room.doors.find((d) => Math.abs(d.position[0] - room.bounds.xMax) < 1.5);

        return (
          <group key={`walls-${room.id}`} position={[centerX, 0, centerZ]}>
            {renderHorizontalWall(length / 2, width, northDoor, northDoor ? northDoor.position[0] - centerX : 0, wallColor, `n-${room.id}`)}
            {renderHorizontalWall(-length / 2, width, southDoor, southDoor ? southDoor.position[0] - centerX : 0, wallColor, `s-${room.id}`)}
            {renderVerticalWall(-width / 2, length, westDoor, westDoor ? westDoor.position[2] - centerZ : 0, wallColor, `w-${room.id}`)}
            {renderVerticalWall(width / 2, length, eastDoor, eastDoor ? eastDoor.position[2] - centerZ : 0, wallColor, `e-${room.id}`)}
          </group>
        );
      })}

      {/* Interactive Access-Controlled 3D Doors synced with Central Simulation Engine */}
      {!isDimmed &&
        doorsOnThisFloor.map((door) => {
          const isOpen = door.physicalState !== 'Closed & Locked';
          const statusColor =
            door.physicalState === 'Forced Open'
              ? '#ef4444'
              : door.physicalState === 'Held Open' || !door.readerOnline || !door.controllerOnline
              ? '#f59e0b'
              : isOpen
              ? '#22c55e'
              : '#0ea5e9';
          const leafPivotDeg = isOpen ? 72 : 0;
          const baseRotRad = (door.rotationDeg * Math.PI) / 180;
          const leafRotRad = (leafPivotDeg * Math.PI) / 180;

          return (
            <group key={door.doorId} position={door.position} rotation={[0, baseRotRad, 0]}>
              {/* Door Pivot Frame */}
              <group position={[-0.85, 1.15, 0]} rotation={[0, leafRotRad, 0]}>
                <mesh geometry={UNIT_BOX_GEO} scale={[1.65, 2.3, 0.07]} position={[0.825, 0, 0]}>
                  <meshStandardMaterial
                    color={isOpen ? '#064e3b' : '#1e293b'}
                    roughness={0.25}
                    metalness={0.6}
                    transparent
                    opacity={0.78}
                  />
                </mesh>
              </group>
              {/* Overhead Door Status Indicator Strip */}
              <mesh geometry={UNIT_BOX_GEO} scale={[1.7, 0.1, 0.24]} position={[0, 2.45, 0]}>
                <meshBasicMaterial color={statusColor} />
              </mesh>
            </group>
          );
        })}

      {/* Instanced Airport Terminal Furnishings */}
      {showFurnishings && <AirportFurnishings floorId={floor.id} isDimmed={isDimmed} />}

      {/* Central Airport Control Room Furnishings */}
      {floor.id === 'l2_mezzanine' && <ControlRoom3D />}

      {/* Vertical Circulation Core (Elevators, Stairs, Escalator) */}
      <AirportStairsElevators currentFloorElevation={floor.baseElevation} />
    </group>
  );
});
