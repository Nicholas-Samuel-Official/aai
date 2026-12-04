import { AIRPORT_ROOMS } from '../data/rooms';
import { FloorId } from '../types/floor';

export interface WallAABB {
  xMin: number;
  xMax: number;
  zMin: number;
  zMax: number;
}

const WALL_HALF_T = 0.24;

/**
 * Builds solid wall AABB segments for all interior room walls on a floor,
 * automatically carving out clear doorway openings for every RoomDoor.
 */
export function buildFloorWallColliders(
  floorId: FloorId,
  elevatorDoorsOpen: boolean
): WallAABB[] {
  const colliders: WallAABB[] = [];
  const rooms = AIRPORT_ROOMS.filter((r) => r.floorId === floorId);

  for (const room of rooms) {
    const { xMin, xMax, zMin, zMax } = room.bounds;

    const addHorizontalWall = (z: number, doorCenterX?: number, doorWidth?: number) => {
      if (doorCenterX === undefined || doorWidth === undefined) {
        colliders.push({ xMin, xMax, zMin: z - WALL_HALF_T, zMax: z + WALL_HALF_T });
        return;
      }
      const gapMin = doorCenterX - doorWidth / 2 + 0.15;
      const gapMax = doorCenterX + doorWidth / 2 - 0.15;
      if (gapMin > xMin + 0.15) {
        colliders.push({ xMin, xMax: gapMin, zMin: z - WALL_HALF_T, zMax: z + WALL_HALF_T });
      }
      if (xMax > gapMax + 0.15) {
        colliders.push({ xMin: gapMax, xMax, zMin: z - WALL_HALF_T, zMax: z + WALL_HALF_T });
      }
    };

    const addVerticalWall = (x: number, doorCenterZ?: number, doorWidth?: number) => {
      if (doorCenterZ === undefined || doorWidth === undefined) {
        colliders.push({ xMin: x - WALL_HALF_T, xMax: x + WALL_HALF_T, zMin, zMax });
        return;
      }
      const gapMin = doorCenterZ - doorWidth / 2 + 0.15;
      const gapMax = doorCenterZ + doorWidth / 2 - 0.15;
      if (gapMin > zMin + 0.15) {
        colliders.push({ xMin: x - WALL_HALF_T, xMax: x + WALL_HALF_T, zMin, zMax: gapMin });
      }
      if (zMax > gapMax + 0.15) {
        colliders.push({ xMin: x - WALL_HALF_T, xMax: x + WALL_HALF_T, zMin: gapMax, zMax });
      }
    };

    const northDoor = room.doors.find((d) => Math.abs(d.position[2] - zMax) < 1.5);
    const southDoor = room.doors.find((d) => Math.abs(d.position[2] - zMin) < 1.5);
    const westDoor = room.doors.find((d) => Math.abs(d.position[0] - xMin) < 1.5);
    const eastDoor = room.doors.find((d) => Math.abs(d.position[0] - xMax) < 1.5);

    addHorizontalWall(zMax, northDoor?.position[0], northDoor?.width);
    addHorizontalWall(zMin, southDoor?.position[0], southDoor?.width);
    addVerticalWall(xMin, westDoor?.position[2], westDoor?.width);
    addVerticalWall(xMax, eastDoor?.position[2], eastDoor?.width);
  }

  // Elevator shaft solid walls at [-20, 0, 10] (4x4m enclosure: x -22..-18, z 8..12)
  colliders.push({ xMin: -22.2, xMax: -17.8, zMin: 7.85, zMax: 8.2 }); // Back wall
  colliders.push({ xMin: -22.2, xMax: -21.8, zMin: 7.85, zMax: 12.15 }); // Left wall
  colliders.push({ xMin: -18.2, xMax: -17.8, zMin: 7.85, zMax: 12.15 }); // Right wall

  // Front elevator doors at z = 12: solid when closed, wide open when open!
  if (!elevatorDoorsOpen) {
    colliders.push({ xMin: -21.8, xMax: -18.2, zMin: 11.8, zMax: 12.2 });
  }

  // Stairwell opening back & east glass railings on upper floors (prevents walking sideways into shaft)
  if (floorId !== 'l0_basement') {
    colliders.push({ xMin: -16.4, xMax: -9.8, zMin: 6.4, zMax: 6.75 }); // Back railing
    colliders.push({ xMin: -10.0, xMax: -9.7, zMin: 6.5, zMax: 12.3 }); // East railing
  }

  return colliders;
}

function overlapsAny(x: number, z: number, radius: number, colliders: WallAABB[]): boolean {
  for (let i = 0; i < colliders.length; i++) {
    const c = colliders[i];
    if (
      x + radius > c.xMin &&
      x - radius < c.xMax &&
      z + radius > c.zMin &&
      z - radius < c.zMax
    ) {
      return true;
    }
  }
  return false;
}

/**
 * Resolves movement with sub-stepping & smooth X/Z wall sliding so the player
 * can never tunnel through or walk through any wall.
 */
export function resolveWalkCollision(
  curX: number,
  curZ: number,
  nextX: number,
  nextZ: number,
  halfW: number,
  halfL: number,
  colliders: WallAABB[],
  radius = 0.42
): [number, number] {
  const dx = nextX - curX;
  const dz = nextZ - curZ;
  const dist = Math.hypot(dx, dz);
  const steps = Math.max(1, Math.ceil(dist / 0.15));

  let outX = curX;
  let outZ = curZ;

  for (let s = 0; s < steps; s++) {
    const targetX = Math.max(-halfW, Math.min(halfW, outX + dx / steps));
    if (!overlapsAny(targetX, outZ, radius, colliders)) {
      outX = targetX;
    }

    const targetZ = Math.max(-halfL, Math.min(halfL, outZ + dz / steps));
    if (!overlapsAny(outX, targetZ, radius, colliders)) {
      outZ = targetZ;
    }
  }

  return [outX, outZ];
}
