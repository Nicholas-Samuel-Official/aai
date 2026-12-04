import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { ELVDeviceData } from '../types/device.types';
import { ELVSystemId, ProjectFireAlarmConfig } from '../types/system.types';
import { FloorId } from '../types/floor';
import { ALL_DEMO_DEVICES } from '../data/expandedDemoDevices';
import { DEFAULT_FIRE_ALARM_CONFIG } from '../data/systems';

export type MainNavSection =
  | 'dashboard'
  | 'sensor_network'
  | 'test_sensors'
  | 'alarm_testing'
  | 'location_view'
  | 'settings';

export type ActiveViewMode = MainNavSection;

export type TestSensorsSubTab = 'fire_sensors' | 'bms_climate' | 'cctv' | 'access_control';
export type SimulationSubTab =
  | 'scenarios'
  | 'fire_vesda'
  | 'cctv'
  | 'access_control'
  | 'bms'
  | 'pava_sprinkler';

export interface PlacementConfig {
  system: ELVSystemId;
  deviceType: string;
  targetFloorId: FloorId;
  snapToGrid: boolean;
  gridStep: number;
}

interface ELVStoreState {
  devices: ELVDeviceData[];
  selectedDeviceId: string | null;
  hoveredDeviceId: string | null;
  systemVisibility: Record<ELVSystemId, boolean>;

  isPlacementMode: boolean;
  placementConfig: PlacementConfig;

  fireAlarmConfig: ProjectFireAlarmConfig;

  activeViewMode: MainNavSection;
  testSensorsSubTab: TestSensorsSubTab;
  simulationSubTab: SimulationSubTab;

  setSelectedDeviceId: (id: string | null) => void;
  setHoveredDeviceId: (id: string | null) => void;
  toggleSystemVisibility: (system: ELVSystemId) => void;
  setAllSystemsVisibility: (visible: boolean) => void;
  isolateSystem: (system: ELVSystemId) => void;

  addDevice: (device: ELVDeviceData) => void;
  updateDevice: (id: string, updates: Partial<ELVDeviceData>) => void;
  deleteDevice: (id: string) => void;
  duplicateDevice: (id: string) => void;

  enterPlacementMode: (system: ELVSystemId, deviceType: string, floorId: FloorId) => void;
  exitPlacementMode: () => void;
  setPlacementConfig: (config: Partial<PlacementConfig>) => void;

  updateFireAlarmConfig: (updates: Partial<ProjectFireAlarmConfig>) => void;
  setActiveViewMode: (
    mode:
      | MainNavSection
      | 'welcome'
      | '3d_viewer'
      | 'walkthrough'
      | 'control_room'
      | 'simulation_centre'
      | 'device_register'
      | 'fa_loops'
      | 'vesda_network'
      | 'system_architecture'
  ) => void;
  setTestSensorsSubTab: (tab: TestSensorsSubTab) => void;
  setSimulationSubTab: (tab: SimulationSubTab) => void;
  openDeviceInSimulator: (device: ELVDeviceData) => void;
  importDevices: (imported: ELVDeviceData[], replaceAll?: boolean) => void;
  resetToDemoData: () => void;
}

const defaultSystemVisibility: Record<ELVSystemId, boolean> = {
  fire_alarm: true,
  vesda: true,
  pava: true,
  cctv: true,
  access_control: true,
  bms: true,
};

function normalizeSection(mode: string): MainNavSection {
  switch (mode) {
    case 'dashboard':
    case 'sensor_network':
    case 'test_sensors':
    case 'alarm_testing':
    case 'location_view':
    case 'settings':
      return mode;
    case 'welcome':
    case 'control_room':
      return 'dashboard';
    case 'fa_loops':
    case 'vesda_network':
    case 'system_architecture':
      return 'sensor_network';
    case 'simulation_centre':
      return 'alarm_testing';
    case '3d_viewer':
    case 'walkthrough':
      return 'location_view';
    case 'device_register':
      return 'settings';
    default:
      return 'dashboard';
  }
}

export const useELVStore = create<ELVStoreState>()(
  persist(
    (set, get) => ({
      devices: ALL_DEMO_DEVICES,
      selectedDeviceId: null,
      hoveredDeviceId: null,
      systemVisibility: defaultSystemVisibility,

      isPlacementMode: false,
      placementConfig: {
        system: 'cctv',
        deviceType: 'cctv_dome',
        targetFloorId: 'l3_departure',
        snapToGrid: true,
        gridStep: 1.0,
      },

      fireAlarmConfig: DEFAULT_FIRE_ALARM_CONFIG,
      activeViewMode: 'location_view',
      testSensorsSubTab: 'fire_sensors',
      simulationSubTab: 'scenarios',

      setSelectedDeviceId: (id) => set({ selectedDeviceId: id }),
      setHoveredDeviceId: (id) => set({ hoveredDeviceId: id }),

      toggleSystemVisibility: (system) =>
        set((state) => ({
          systemVisibility: {
            ...state.systemVisibility,
            [system]: !state.systemVisibility[system],
          },
        })),

      setAllSystemsVisibility: (visible) =>
        set({
          systemVisibility: {
            fire_alarm: visible,
            vesda: visible,
            pava: visible,
            cctv: visible,
            access_control: visible,
            bms: visible,
          },
        }),

      isolateSystem: (system) =>
        set({
          systemVisibility: {
            fire_alarm: system === 'fire_alarm',
            vesda: system === 'vesda',
            pava: system === 'pava',
            cctv: system === 'cctv',
            access_control: system === 'access_control',
            bms: system === 'bms',
          },
        }),

      addDevice: (device) =>
        set((state) => ({
          devices: [...state.devices, device],
          selectedDeviceId: device.id,
        })),

      updateDevice: (id, updates) =>
        set((state) => ({
          devices: state.devices.map((d) =>
            d.id === id ? { ...d, ...updates, updatedAt: new Date().toISOString() } : d
          ),
        })),

      deleteDevice: (id) =>
        set((state) => ({
          devices: state.devices.filter((d) => d.id !== id),
          selectedDeviceId: state.selectedDeviceId === id ? null : state.selectedDeviceId,
        })),

      duplicateDevice: (id) => {
        const state = get();
        const original = state.devices.find((d) => d.id === id);
        if (!original) return;

        const newId = `${original.id}-COPY-${Math.floor(100 + Math.random() * 900)}`;
        const duplicated: ELVDeviceData = {
          ...original,
          id: newId,
          name: `${original.name} (Copy)`,
          position: {
            x: original.position.x + 2,
            y: original.position.y,
            z: original.position.z + 2,
          },
          installationStatus: 'Not Installed',
          testingStatus: 'Pending',
          commissioningStatus: 'Pending',
          dataSource: 'MANUAL_ENTRY',
          createdAt: new Date().toISOString(),
        };

        set({
          devices: [...state.devices, duplicated],
          selectedDeviceId: newId,
        });
      },

      enterPlacementMode: (system, deviceType, floorId) =>
        set((state) => ({
          isPlacementMode: true,
          placementConfig: {
            ...state.placementConfig,
            system,
            deviceType,
            targetFloorId: floorId,
          },
        })),

      exitPlacementMode: () => set({ isPlacementMode: false }),

      setPlacementConfig: (config) =>
        set((state) => ({
          placementConfig: { ...state.placementConfig, ...config },
        })),

      updateFireAlarmConfig: (updates) =>
        set((state) => ({
          fireAlarmConfig: { ...state.fireAlarmConfig, ...updates },
        })),

      setActiveViewMode: (mode) => set({ activeViewMode: normalizeSection(mode) }),
      setTestSensorsSubTab: (testSensorsSubTab) => set({ testSensorsSubTab }),
      setSimulationSubTab: (simulationSubTab) => set({ simulationSubTab }),

      openDeviceInSimulator: (device) => {
        let subTab: TestSensorsSubTab = 'fire_sensors';
        if (device.system === 'cctv') subTab = 'cctv';
        else if (device.system === 'access_control') subTab = 'access_control';
        else if (device.system === 'bms') subTab = 'bms_climate';
        set({
          selectedDeviceId: device.id,
          activeViewMode: 'test_sensors',
          testSensorsSubTab: subTab,
        });
      },

      importDevices: (imported, replaceAll = false) =>
        set((state) => ({
          devices: replaceAll ? imported : [...state.devices, ...imported],
        })),

      resetToDemoData: () =>
        set({
          devices: ALL_DEMO_DEVICES,
          selectedDeviceId: null,
          isPlacementMode: false,
          systemVisibility: defaultSystemVisibility,
          fireAlarmConfig: DEFAULT_FIRE_ALARM_CONFIG,
        }),
    }),
    {
      name: 'maa-t3-elv-storage-v4',
      partialize: (state) => ({
        devices: state.devices,
        fireAlarmConfig: state.fireAlarmConfig,
        systemVisibility: state.systemVisibility,
      }),
    }
  )
);
