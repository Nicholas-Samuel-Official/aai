import { create } from 'zustand';
import { SimulationEvent, SimulationEventType } from '../types/simulation.types';
import { useELVStore } from './useELVStore';

interface SimulationStoreState {
  events: SimulationEvent[];
  activeAlarmCount: number;
  activeFaultCount: number;
  isDrawerOpen: boolean;

  setDrawerOpen: (open: boolean) => void;
  triggerSimulationEvent: (type: SimulationEventType, targetDeviceId?: string) => void;
  acknowledgeEvent: (eventId: string) => void;
  resetAllEvents: () => void;
}

export const useSimulationStore = create<SimulationStoreState>((set, get) => ({
  events: [],
  activeAlarmCount: 0,
  activeFaultCount: 0,
  isDrawerOpen: false,

  setDrawerOpen: (open) => set({ isDrawerOpen: open }),

  triggerSimulationEvent: (type, targetDeviceId) => {
    const elvDevices = useELVStore.getState().devices;
    const defaultDev = elvDevices[0];

    // Find specific device or pick relevant default
    let device = elvDevices.find((d) => d.id === targetDeviceId);
    if (!device) {
      if (type === 'MCP_ALARM') device = elvDevices.find((d) => d.deviceType === 'mcp');
      else if (type === 'SMOKE_ALARM') device = elvDevices.find((d) => d.deviceType === 'fa_addressable_field');
      else if (type === 'VESDA_ALARM' || type === 'VESDA_FAULT') device = elvDevices.find((d) => d.system === 'vesda');
      else if (type === 'CCTV_OFFLINE') device = elvDevices.find((d) => d.system === 'cctv');
      else if (type === 'BMS_COMMS_LOST') device = elvDevices.find((d) => d.system === 'bms');
      else device = defaultDev;
    }

    if (!device) return;

    let message = '';
    let severity: 'CRITICAL' | 'WARNING' | 'INFO' = 'CRITICAL';
    let isAlarm = false;
    let isFault = false;

    switch (type) {
      case 'MCP_ALARM':
        message = `MANUAL CALL POINT ACTIVATED: Emergency glass break confirmed at ${device.location}. Evacuation stage 1 initiated.`;
        severity = 'CRITICAL';
        isAlarm = true;
        break;
      case 'SMOKE_ALARM':
        message = `PHOTOELECTRIC SMOKE DETECTOR ALARM: High obscuration > 3.2%/m detected at ${device.location}.`;
        severity = 'CRITICAL';
        isAlarm = true;
        break;
      case 'VESDA_ALARM':
        message = `VESDA FIRE 1 ALARM: Aspirating laser chamber detected sustained smoke in high-ceiling concourse.`;
        severity = 'CRITICAL';
        isAlarm = true;
        break;
      case 'VESDA_FAULT':
        message = `VESDA AIRFLOW FAULT: Flow sensor detected sampling pipe restriction (-28% flow below baseline).`;
        severity = 'WARNING';
        isFault = true;
        break;
      case 'CCTV_OFFLINE':
        message = `CCTV VIDEO SIGNAL LOSS: Camera heartbeat timeout on IP switch port. No RTSP stream.`;
        severity = 'WARNING';
        isFault = true;
        break;
      case 'BMS_COMMS_LOST':
        message = `BMS BACNET GATEWAY TIMEOUT: Lost communication with DDC field controller node.`;
        severity = 'WARNING';
        isFault = true;
        break;
      case 'PAVA_EVAC_TRIGGER':
        message = `PAVA AUTOMATED EVACUATION: Phase 1 voice alert message playing in active concourse zone.`;
        severity = 'CRITICAL';
        isAlarm = true;
        break;
      case 'SPRINKLER_FLOW_ALARM':
        message = `SPRINKLER WATER FLOW SWITCH: Water movement detected in zone branch pipe.`;
        severity = 'CRITICAL';
        isAlarm = true;
        break;
    }

    const newEvent: SimulationEvent = {
      id: `SIM-EVT-${Date.now().toString().slice(-6)}`,
      timestamp: new Date().toLocaleTimeString(),
      eventType: type,
      severity,
      deviceId: device.id,
      deviceName: device.name,
      system: device.system,
      floorId: device.floorId,
      zone: device.zone,
      message,
      acknowledged: false,
      active: true,
    };

    set((state) => ({
      events: [newEvent, ...state.events],
      activeAlarmCount: isAlarm ? state.activeAlarmCount + 1 : state.activeAlarmCount,
      activeFaultCount: isFault ? state.activeFaultCount + 1 : state.activeFaultCount,
    }));
  },

  acknowledgeEvent: (eventId) => {
    set((state) => ({
      events: state.events.map((e) =>
        e.id === eventId ? { ...e, acknowledged: true } : e
      ),
    }));
  },

  resetAllEvents: () => {
    set({
      events: [],
      activeAlarmCount: 0,
      activeFaultCount: 0,
    });
  },
}));
