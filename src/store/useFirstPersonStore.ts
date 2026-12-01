import { create } from 'zustand';
import { FloorId } from '../types/floor';
import { ELVDeviceData } from '../types/device.types';
import { AIRPORT_ROOMS } from '../data/rooms';

export type InteractiveTargetType = 'device' | 'control_room_desk' | 'door' | null;

// High-frequency mutable transform ref — mutated inside useFrame without triggering React re-renders
export const playerTransformRef: {
  current: { x: number; y: number; z: number; yaw: number };
} = {
  current: { x: 0, y: 1.7, z: -10, yaw: 0 },
};

// Control room main BMS workstation location on Mezzanine (l2_mezzanine)
export const CCR_WORKSTATION_POS: [number, number, number] = [-12, 1.2, -6.5];

interface FirstPersonStoreState {
  isWalkthroughActive: boolean;
  playerFloorId: FloorId;
  playerPosition: [number, number, number];
  currentRoomName: string;
  interactiveTargetDevice: ELVDeviceData | null;
  interactiveTargetType: InteractiveTargetType;
  interactiveDoorId: string | null;
  crosshairEnabled: boolean;

  enterWalkthrough: (floorId?: FloorId, spawnPos?: [number, number, number]) => void;
  exitWalkthrough: () => void;
  setPlayerFloor: (floorId: FloorId) => void;
  syncPlayerTelemetry: (pos: [number, number, number]) => void;
  setInteractiveTarget: (
    type: InteractiveTargetType,
    device: ELVDeviceData | null,
    doorId?: string | null
  ) => void;
  teleportToDevice: (device: ELVDeviceData) => void;
}

function getDefaultSpawnForFloor(floorId: FloorId): [number, number, number] {
  switch (floorId) {
    case 'l0_basement':
      return [0, 1.7, -7];
    case 'l1_arrival':
      return [0, 1.7, 6];
    case 'l2_mezzanine':
      return [-12, 1.7, -3.5]; // Inside CCR overlooking main display wall
    case 'l3_departure':
      return [0, 1.7, -11];
    case 'l4_cip_lounge':
      return [0, 1.7, 0];
  }
}

export function detectRoomName(floorId: FloorId, x: number, z: number): string {
  const room = AIRPORT_ROOMS.find(
    (r) =>
      r.floorId === floorId &&
      x >= r.bounds.xMin &&
      x <= r.bounds.xMax &&
      z >= r.bounds.zMin &&
      z <= r.bounds.zMax
  );
  return room ? room.name : 'Passenger Circulation Spine';
}

export const useFirstPersonStore = create<FirstPersonStoreState>((set, get) => ({
  isWalkthroughActive: false,
  playerFloorId: 'l3_departure',
  playerPosition: [0, 1.7, -11],
  currentRoomName: 'Check-In Hall (64 Counters & Self Bag Drop)',
  interactiveTargetDevice: null,
  interactiveTargetType: null,
  interactiveDoorId: null,
  crosshairEnabled: true,

  enterWalkthrough: (floorId = 'l3_departure', spawnPos) => {
    const pos = spawnPos || getDefaultSpawnForFloor(floorId);
    playerTransformRef.current.x = pos[0];
    playerTransformRef.current.y = pos[1];
    playerTransformRef.current.z = pos[2];

    set({
      isWalkthroughActive: true,
      playerFloorId: floorId,
      playerPosition: pos,
      currentRoomName: detectRoomName(floorId, pos[0], pos[2]),
      interactiveTargetDevice: null,
      interactiveTargetType: null,
      interactiveDoorId: null,
    });
  },

  exitWalkthrough: () =>
    set({
      isWalkthroughActive: false,
      interactiveTargetDevice: null,
      interactiveTargetType: null,
      interactiveDoorId: null,
    }),

  setPlayerFloor: (floorId) => {
    const spawn = getDefaultSpawnForFloor(floorId);
    playerTransformRef.current.x = spawn[0];
    playerTransformRef.current.y = spawn[1];
    playerTransformRef.current.z = spawn[2];

    set({
      playerFloorId: floorId,
      playerPosition: spawn,
      currentRoomName: detectRoomName(floorId, spawn[0], spawn[2]),
      interactiveTargetDevice: null,
      interactiveTargetType: null,
      interactiveDoorId: null,
    });
  },

  // Called throttled (~5Hz) from FirstPersonController instead of every frame
  syncPlayerTelemetry: (pos) => {
    const floorId = get().playerFloorId;
    const roomName = detectRoomName(floorId, pos[0], pos[2]);
    const prev = get().playerPosition;
    const prevRoom = get().currentRoomName;

    if (
      Math.abs(prev[0] - pos[0]) < 0.15 &&
      Math.abs(prev[2] - pos[2]) < 0.15 &&
      prevRoom === roomName
    ) {
      return;
    }

    set({
      playerPosition: pos,
      currentRoomName: roomName,
    });
  },

  setInteractiveTarget: (type, device, doorId = null) => {
    const state = get();
    if (
      state.interactiveTargetType === type &&
      state.interactiveTargetDevice?.id === device?.id &&
      state.interactiveDoorId === doorId
    ) {
      return; // Avoid redundant re-render
    }
    set({
      interactiveTargetType: type,
      interactiveTargetDevice: device,
      interactiveDoorId: doorId,
    });
  },

  teleportToDevice: (device) => {
    const targetPos: [number, number, number] = [
      device.position.x,
      1.7,
      device.position.z + (device.position.z > 0 ? -1.8 : 1.8),
    ];
    playerTransformRef.current.x = targetPos[0];
    playerTransformRef.current.y = targetPos[1];
    playerTransformRef.current.z = targetPos[2];

    set({
      isWalkthroughActive: true,
      playerFloorId: device.floorId,
      playerPosition: targetPos,
      currentRoomName: detectRoomName(device.floorId, targetPos[0], targetPos[2]),
      interactiveTargetType: 'device',
      interactiveTargetDevice: device,
      interactiveDoorId: null,
    });
  },
}));
