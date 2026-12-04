import { create } from 'zustand';
import { FloorId } from '../types/floor';
import { ELVDeviceData } from '../types/device.types';
import { AIRPORT_ROOMS } from '../data/rooms';
import { FLOORS_DATA } from '../data/floors';
import { isMobileOrTouchDevice } from '../utils/mobileDetect';

export type InteractiveTargetType =
  | 'device'
  | 'control_room_desk'
  | 'door'
  | 'stairs'
  | 'lift'
  | null;

// High-frequency mutable transform ref — mutated inside useFrame without triggering React re-renders
export const playerTransformRef: {
  current: { x: number; y: number; z: number; yaw: number; pitch: number };
} = {
  current: { x: 0, y: 1.7, z: -10, yaw: 0, pitch: 0 },
};

// High-frequency mutable mobile virtual joystick ref (x: -1..1 strafe, y: -1..1 fwd/back)
export const mobileMoveInputRef: {
  current: { x: number; y: number; sprint: boolean };
} = {
  current: { x: 0, y: 0, sprint: false },
};

// Mutable lift animation ref (0..1 door open factor & current world Y elevation during ride)
export const liftAnimRef = {
  doorOpenFactor: 0,
  cabinWorldY: 17.0,
};

// Control room main BMS workstation location on Mezzanine (l2_mezzanine)
export const CCR_WORKSTATION_POS: [number, number, number] = [-12, 1.2, -6.5];

interface FirstPersonStoreState {
  isWalkthroughActive: boolean;
  isPointerLocked: boolean;
  playerFloorId: FloorId;
  playerPosition: [number, number, number];
  currentRoomName: string;
  interactiveTargetDevice: ELVDeviceData | null;
  interactiveTargetType: InteractiveTargetType;
  interactiveDoorId: string | null;
  crosshairEnabled: boolean;
  touchControlsVisible: boolean;
  spawnVersion: number;

  // Realistic Elevator / Lift state
  liftDoorsOpen: boolean;
  isInsideLift: boolean;
  liftTargetFloorId: FloorId | null;
  liftStatusText: string;

  enterWalkthrough: (floorId?: FloorId, spawnPos?: [number, number, number]) => void;
  exitWalkthrough: () => void;
  setPointerLocked: (locked: boolean) => void;
  setTouchControlsVisible: (visible: boolean) => void;
  setPlayerFloor: (floorId: FloorId) => void;
  transitionStairsFloor: (floorId: FloorId, newPos: [number, number, number]) => void;
  syncPlayerTelemetry: (pos: [number, number, number]) => void;
  setInteractiveTarget: (
    type: InteractiveTargetType,
    device: ELVDeviceData | null,
    doorId?: string | null
  ) => void;
  teleportToDevice: (device: ELVDeviceData) => void;
  setLiftDoorsOpen: (open: boolean) => void;
  setInsideLift: (inside: boolean) => void;
  startLiftRide: (targetFloorId: FloorId) => void;
  finishLiftRide: (targetFloorId: FloorId) => void;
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
  if (x >= -22 && x <= -18 && z >= 8 && z <= 12) {
    return 'Terminal Elevator Cabin';
  }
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
  isPointerLocked: false,
  playerFloorId: 'l3_departure',
  playerPosition: [0, 1.7, -11],
  currentRoomName: 'Check-In Hall (64 Counters & Self Bag Drop)',
  interactiveTargetDevice: null,
  interactiveTargetType: null,
  interactiveDoorId: null,
  crosshairEnabled: true,
  touchControlsVisible: isMobileOrTouchDevice(),
  spawnVersion: 0,

  liftDoorsOpen: false,
  isInsideLift: false,
  liftTargetFloorId: null,
  liftStatusText: 'Ready',

  enterWalkthrough: (floorId = 'l3_departure', spawnPos) => {
    const pos = spawnPos || getDefaultSpawnForFloor(floorId);
    const fl = FLOORS_DATA.find((f) => f.id === floorId);
    liftAnimRef.cabinWorldY = fl ? fl.baseElevation : 17.0;
    liftAnimRef.doorOpenFactor = 0;

    playerTransformRef.current.x = pos[0];
    playerTransformRef.current.y = pos[1];
    playerTransformRef.current.z = pos[2];
    playerTransformRef.current.yaw = 0;
    playerTransformRef.current.pitch = 0;

    set((s) => ({
      isWalkthroughActive: true,
      playerFloorId: floorId,
      playerPosition: pos,
      currentRoomName: detectRoomName(floorId, pos[0], pos[2]),
      interactiveTargetDevice: null,
      interactiveTargetType: null,
      interactiveDoorId: null,
      liftDoorsOpen: false,
      isInsideLift: false,
      liftTargetFloorId: null,
      liftStatusText: 'Ready',
      spawnVersion: s.spawnVersion + 1,
    }));
  },

  exitWalkthrough: () => {
    mobileMoveInputRef.current.x = 0;
    mobileMoveInputRef.current.y = 0;
    mobileMoveInputRef.current.sprint = false;
    set({
      isWalkthroughActive: false,
      isPointerLocked: false,
      interactiveTargetDevice: null,
      interactiveTargetType: null,
      interactiveDoorId: null,
      liftDoorsOpen: false,
      isInsideLift: false,
      liftTargetFloorId: null,
    });
  },

  setPointerLocked: (locked) => set({ isPointerLocked: locked }),
  setTouchControlsVisible: (visible) => set({ touchControlsVisible: visible }),

  setPlayerFloor: (floorId) => {
    const spawn = getDefaultSpawnForFloor(floorId);
    const fl = FLOORS_DATA.find((f) => f.id === floorId);
    liftAnimRef.cabinWorldY = fl ? fl.baseElevation : 17.0;
    playerTransformRef.current.x = spawn[0];
    playerTransformRef.current.y = spawn[1];
    playerTransformRef.current.z = spawn[2];
    playerTransformRef.current.yaw = 0;
    playerTransformRef.current.pitch = 0;

    set((s) => ({
      playerFloorId: floorId,
      playerPosition: spawn,
      currentRoomName: detectRoomName(floorId, spawn[0], spawn[2]),
      interactiveTargetDevice: null,
      interactiveTargetType: null,
      interactiveDoorId: null,
      liftTargetFloorId: null,
      isInsideLift: false,
      spawnVersion: s.spawnVersion + 1,
    }));
  },

  // Seamless stair/escalator transition between floors — preserves player's look direction!
  transitionStairsFloor: (floorId, newPos) => {
    const fl = FLOORS_DATA.find((f) => f.id === floorId);
    if (fl && !get().liftTargetFloorId) {
      liftAnimRef.cabinWorldY = fl.baseElevation;
    }
    playerTransformRef.current.x = newPos[0];
    playerTransformRef.current.y = newPos[1];
    playerTransformRef.current.z = newPos[2];

    set({
      playerFloorId: floorId,
      playerPosition: newPos,
      currentRoomName: detectRoomName(floorId, newPos[0], newPos[2]),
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
      Math.abs(prev[1] - pos[1]) < 0.15 &&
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
      return;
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

    set((s) => ({
      isWalkthroughActive: true,
      playerFloorId: device.floorId,
      playerPosition: targetPos,
      currentRoomName: detectRoomName(device.floorId, targetPos[0], targetPos[2]),
      interactiveTargetType: 'device',
      interactiveTargetDevice: device,
      interactiveDoorId: null,
      spawnVersion: s.spawnVersion + 1,
    }));
  },

  setLiftDoorsOpen: (open) => {
    if (get().liftDoorsOpen !== open) {
      set({ liftDoorsOpen: open });
    }
  },

  setInsideLift: (inside) => {
    if (get().isInsideLift !== inside) {
      set({ isInsideLift: inside });
    }
  },

  startLiftRide: (targetFloorId) => {
    const curFloor = get().playerFloorId;
    if (curFloor === targetFloorId || get().liftTargetFloorId) return;
    const target = FLOORS_DATA.find((f) => f.id === targetFloorId);
    set({
      liftDoorsOpen: false,
      liftTargetFloorId: targetFloorId,
      liftStatusText: target ? `Moving to L${target.levelNumber} ${target.name}...` : 'Moving...',
    });
  },

  finishLiftRide: (targetFloorId) => {
    const target = FLOORS_DATA.find((f) => f.id === targetFloorId);
    set({
      playerFloorId: targetFloorId,
      liftTargetFloorId: null,
      liftDoorsOpen: true,
      liftStatusText: target ? `Arrived L${target.levelNumber} · Doors Open` : 'Arrived',
    });
  },
}));
