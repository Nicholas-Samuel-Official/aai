import { AIRPORT_ROOMS } from '../data/rooms';
import { FLOORS_DATA } from '../data/floors';
import { ELVDeviceData } from '../types/device.types';

/**
 * Computes an anchored 3D position for a sensor so nothing hangs in mid-air:
 * - Ceiling devices snap flush to the ceiling slab (floor.height - 0.16)
 * - Floor/Rack devices rest near floor level
 * - Wall devices snap flush onto the nearest room wall or perimeter wall (within 6m),
 *   or flag `needsPost: true` if in an open concourse so a mounting post is rendered.
 */
export function getAnchoredDeviceTransform(device: ELVDeviceData): {
  x: number;
  y: number;
  z: number;
  needsPost: boolean;
  isCeiling: boolean;
} {
  const floor = FLOORS_DATA.find((f) => f.id === device.floorId) || FLOORS_DATA[0];
  const { x, y, z } = device.position;

  if (device.mountingType === 'Ceiling') {
    return {
      x,
      y: Math.min(y, floor.height - 0.16),
      z,
      needsPost: false,
      isCeiling: true,
    };
  }

  if (device.mountingType === 'Floor/Rack') {
    return {
      x,
      y: Math.min(y, 1.15),
      z,
      needsPost: false,
      isCeiling: false,
    };
  }

  // Wall-mounted device: find nearest room wall or floor perimeter wall within 6.5m
  const rooms = AIRPORT_ROOMS.filter((r) => r.floorId === device.floorId);
  const halfW = floor.dimensions.width / 2;
  const halfL = floor.dimensions.length / 2;

  let bestDist = 6.5;
  let bestX = x;
  let bestZ = z;
  let snapped = false;

  const trySnapX = (wallX: number, zMin: number, zMax: number) => {
    if (z < zMin - 0.5 || z > zMax + 0.5) return;
    const d = Math.abs(x - wallX);
    if (d < bestDist) {
      bestDist = d;
      const offset = x >= wallX ? 0.22 : -0.22;
      bestX = wallX + offset;
      bestZ = Math.max(zMin + 0.4, Math.min(zMax - 0.4, z));
      snapped = true;
    }
  };

  const trySnapZ = (wallZ: number, xMin: number, xMax: number) => {
    if (x < xMin - 0.5 || x > xMax + 0.5) return;
    const d = Math.abs(z - wallZ);
    if (d < bestDist) {
      bestDist = d;
      const offset = z >= wallZ ? 0.22 : -0.22;
      bestX = Math.max(xMin + 0.4, Math.min(xMax - 0.4, x));
      bestZ = wallZ + offset;
      snapped = true;
    }
  };

  for (const r of rooms) {
    trySnapX(r.bounds.xMin, r.bounds.zMin, r.bounds.zMax);
    trySnapX(r.bounds.xMax, r.bounds.zMin, r.bounds.zMax);
    trySnapZ(r.bounds.zMin, r.bounds.xMin, r.bounds.xMax);
    trySnapZ(r.bounds.zMax, r.bounds.xMin, r.bounds.xMax);
  }

  // Also check perimeter walls
  trySnapX(-halfW, -halfL, halfL);
  trySnapX(halfW, -halfL, halfL);
  trySnapZ(-halfL, -halfW, halfW);
  trySnapZ(halfL, -halfW, halfW);

  return {
    x: snapped ? bestX : x,
    y: Math.max(0.8, Math.min(y, floor.height - 0.5)),
    z: snapped ? bestZ : z,
    needsPost: !snapped,
    isCeiling: false,
  };
}
