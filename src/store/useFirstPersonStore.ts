import { create } from 'zustand';
import { FloorId } from '../types/floor';
import { ELVDeviceData } from '../types/device.types';
import { AIRPORT_ROOMS } from '../data/rooms';

interface FirstPersonStoreState {
  isWalkthroughActive: boolean;
  playerFloorId: FloorId;
  playerPosition: [number, number, number];
  currentRoomName: string;
  interactiveTargetDevice: ELVDeviceData | null;
  crosshairEnabled: boolean;

  enterWalkthrough: (floorId?: FloorId, spawnPos?: [number, number, number]) => void;
  exitWalkthrough: () => void;
  setPlayerFloor: (floorId: FloorId) => void;
  setPlayerPosition: (pos: [number, number, number]) => void;
  setInteractiveTargetDevice: (device: ELVDeviceData | null) => void;
  teleportToDevice: (device: ELVDeviceData) => void;
}

export const useFirstPersonStore = create<FirstPersonStoreState>((set, get) => ({
  isWalkthroughActive: false,
  playerFloorId: 'l3_departure',
  playerPosition: [0, 1.7, -10], // Spawn near check-in hall
  currentRoomName: 'Check-In Concourse',
  interactiveTargetDevice: null,
  crosshairEnabled: true,

  enterWalkthrough: (floorId = 'l3_departure', spawnPos) => {
    // Determine spawn position by floor
    let defaultSpawn: [number, number, number] = [0, 1.7, -10];
    if (floorId === 'l0_basement') defaultSpawn = [0, 1.7, -5];
    else if (floorId === 'l1_arrival') defaultSpawn = [0, 1.7, 5];
    else if (floorId === 'l2_mezzanine') defaultSpawn = [-12, 1.7, -5]; // Spawn directly inside Central Control Room!
    else if (floorId === 'l4_cip_lounge') defaultSpawn = [0, 1.7, 0];

    set({
      isWalkthroughActive: true,
      playerFloorId: floorId,
      playerPosition: spawnPos || defaultSpawn,
      interactiveTargetDevice: null,
    });
  },

  exitWalkthrough: () => set({ isWalkthroughActive: false, interactiveTargetDevice: null }),

  setPlayerFloor: (floorId) => {
    let spawn: [number, number, number] = [0, 1.7, 0];
    if (floorId === 'l2_mezzanine') spawn = [-12, 1.7, -5]; // Inside CCR
    set({ playerFloorId: floorId, playerPosition: spawn });
  },

  setPlayerPosition: (pos) => {
    // Detect current room from bounds
    const floorId = get().playerFloorId;
    const rooms = AIRPORT_ROOMS.filter((r) => r.floorId === floorId);
    const room = rooms.find(
      (r) =>
        pos[0] >= r.bounds.xMin &&
        pos[0] <= r.bounds.xMax &&
        pos[2] >= r.bounds.zMin &&
        pos[2] <= r.bounds.zMax
    );

    set({
      playerPosition: pos,
      currentRoomName: room ? room.name : 'Passenger Circulation Spine',
    });
  },

  setInteractiveTargetDevice: (device) => set({ interactiveTargetDevice: device }),

  teleportToDevice: (device) => {
    // Teleport player directly in front of the device on that floor
    const targetPos: [number, number, number] = [
      device.position.x,
      1.7,
      device.position.z + (device.position.z > 0 ? -1.8 : 1.8),
    ];
    set({
      isWalkthroughActive: true,
      playerFloorId: device.floorId,
      playerPosition: targetPos,
      interactiveTargetDevice: device,
    });
  },
}));
