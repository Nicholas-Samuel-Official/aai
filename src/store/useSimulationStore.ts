import { create } from 'zustand';
import {
  BmsPointState,
  DemoCardProfile,
  DemoDoorState,
  DeviceOperationalStatus,
  DeviceRuntimeState,
  FireThresholdConfig,
  PavaZoneState,
  ScenarioPresetId,
  SimulationEvent,
  SimulationEventType,
  SpecializedAirportSystemState,
  SprinklerInterfaceState,
} from '../types/simulation.types';
import { ELVDeviceData } from '../types/device.types';
import { ALL_DEMO_DEVICES } from '../data/expandedDemoDevices';
import { VESDA_NETWORKS } from '../data/vesdaNetworks';
import { FIRE_ALARM_LOOPS } from '../data/faLoops';
import { ELVSystemId } from '../types/system.types';
import { FloorId } from '../types/floor';

export interface ScenarioPresetMeta {
  id: ScenarioPresetId;
  number: number;
  title: string;
  category: 'Normal' | 'Fire & VESDA' | 'Security' | 'BMS & MEP' | 'Multi-Fault';
  description: string;
}

export const SCENARIO_PRESETS: ScenarioPresetMeta[] = [
  { id: 'normal_operation', number: 1, title: 'Normal Terminal Operation', category: 'Normal', description: 'All ELV subsystems nominal across 5 conceptual levels.' },
  { id: 'mcp_activation', number: 2, title: 'MCP Activation', category: 'Fire & VESDA', description: 'Departure check-in Manual Call Point triggered -> FACP -> PAVA & ACS release.' },
  { id: 'smoke_detection', number: 3, title: 'Smoke Detection', category: 'Fire & VESDA', description: 'Addressable optical detector obscuration exceeds alarm threshold.' },
  { id: 'vesda_pre_alarm', number: 4, title: 'VESDA Pre-Alarm', category: 'Fire & VESDA', description: 'High-vault aspirating unit reaches Alert/Action pre-alarm threshold.' },
  { id: 'vesda_alarm', number: 5, title: 'VESDA Alarm', category: 'Fire & VESDA', description: 'VESDA Fire 1 triggers FACP interface module on Loop 04 & BMS cascade.' },
  { id: 'fa_interface_event', number: 6, title: 'Fire Alarm Interface Event', category: 'Fire & VESDA', description: 'FACP relay interface activates PAVA evac, smoke dampers & door release.' },
  { id: 'cctv_offline', number: 7, title: 'CCTV Camera Offline', category: 'Security', description: 'Departure concourse PTZ heartbeat timeout & RTSP loss.' },
  { id: 'access_denied', number: 8, title: 'Access Denied', category: 'Security', description: 'Expired/unauthorized demo badge presented at CCR Mezzanine reader.' },
  { id: 'door_held_open', number: 9, title: 'Door Held Open', category: 'Security', description: 'MTR Telecom door contact open beyond dwell timer threshold.' },
  { id: 'bms_comms_fault', number: 10, title: 'BMS Communication Fault', category: 'BMS & MEP', description: 'BACnet DDC controller timeout on Basement MEP Chiller Plant.' },
  { id: 'sprinkler_supervisory', number: 11, title: 'Sprinkler Supervisory Event', category: 'BMS & MEP', description: 'Zone isolation valve tamper supervisory signal on Arrival Loop 02.' },
  { id: 'multiple_system_faults', number: 12, title: 'Multiple System Faults', category: 'Multi-Fault', description: 'Combined VESDA airflow restriction, CCTV link loss, PAVA fault & BMS warning.' },
];

export const INITIAL_FIRE_THRESHOLDS: FireThresholdConfig = {
  smokePreAlarmObsPerM: 1.2,
  smokeAlarmObsPerM: 2.5,
  heatAlarmTempC: 58,
  vesdaAlertObsPerM: 0.04,
  vesdaFire1ObsPerM: 0.08,
  vesdaMinFlowLpm: 38,
};

export const FICTIONAL_DEMO_CARDS: DemoCardProfile[] = [
  {
    cardId: 'DEMO-CARD-101',
    holderName: 'A. Narayanan (Fictional)',
    role: 'Chief BMS Duty Engineer',
    department: 'Airport Engineering (Demo)',
    clearance: 'CCR-Admin',
    allowedDoorIds: ['D-L0-MTR', 'D-L1-OPS', 'D-L2-CCR', 'D-L3-G24', 'D-L4-VIP'],
    active: true,
  },
  {
    cardId: 'DEMO-CARD-204',
    holderName: 'P. Subramanian (Fictional)',
    role: 'Airside Terminal Officer',
    department: 'Terminal Operations (Demo)',
    clearance: 'Airside',
    allowedDoorIds: ['D-L1-OPS', 'D-L3-G24'],
    active: true,
  },
  {
    cardId: 'DEMO-CARD-308',
    holderName: 'R. Menon (Fictional)',
    role: 'VIP Protocol Host',
    department: 'Passenger Hospitality (Demo)',
    clearance: 'Executive',
    allowedDoorIds: ['D-L3-G24', 'D-L4-VIP'],
    active: true,
  },
  {
    cardId: 'DEMO-CARD-412',
    holderName: 'K. Varma (Fictional)',
    role: 'MEP Maintenance Tech',
    department: 'Facilities (Demo)',
    clearance: 'Staff',
    allowedDoorIds: ['D-L0-MTR', 'D-L1-OPS'],
    active: true,
  },
  {
    cardId: 'DEMO-CARD-999',
    holderName: 'Demo Visitor Pass #999',
    role: 'Expired Contractor Badge',
    department: 'External Visitor (Demo)',
    clearance: 'Visitor-Expired',
    allowedDoorIds: [],
    active: false,
  },
];

function createInitialDoors(): DemoDoorState[] {
  return [
    {
      doorId: 'D-L0-MTR',
      name: 'MTR Telecom Room Entry [DEMO]',
      floorId: 'l0_basement',
      zone: 'MTR-01',
      readerDeviceId: 'ACS-L0-READER-01',
      controllerDeviceId: 'ACS-L0-CTRL-01',
      lockDeviceId: 'ACS-L0-LOCK-01',
      position: [-17, 0, -3],
      rotationDeg: 0,
      physicalState: 'Closed & Locked',
      readerOnline: true,
      controllerOnline: true,
      requiredClearance: 'Staff',
    },
    {
      doorId: 'D-L1-OPS',
      name: 'Arrival Operations Service Door [DEMO]',
      floorId: 'l1_arrival',
      zone: 'ARR-OPS',
      readerDeviceId: 'ACS-L1-READER-01',
      controllerDeviceId: 'ACS-L1-CTRL-01',
      lockDeviceId: 'ACS-L1-LOCK-01',
      position: [-12, 0, -16],
      rotationDeg: 0,
      physicalState: 'Closed & Locked',
      readerOnline: true,
      controllerOnline: true,
      requiredClearance: 'Airside',
    },
    {
      doorId: 'D-L2-CCR',
      name: 'CCR Control Room Portal [DEMO]',
      floorId: 'l2_mezzanine',
      zone: 'CCR-01',
      readerDeviceId: 'ACS-L2-READER-01',
      controllerDeviceId: 'ACS-L2-CTRL-01',
      lockDeviceId: 'ACS-L2-LOCK-01',
      position: [-3, 0, -5],
      rotationDeg: 90,
      physicalState: 'Closed & Locked',
      readerOnline: true,
      controllerOnline: true,
      requiredClearance: 'CCR-Admin',
    },
    {
      doorId: 'D-L3-G24',
      name: 'Boarding Gate 24 E-Gate Portal [DEMO]',
      floorId: 'l3_departure',
      zone: 'DEP-GATES',
      readerDeviceId: 'ACS-L3-READER-01',
      controllerDeviceId: 'ACS-L3-CTRL-01',
      lockDeviceId: 'ACS-L3-LOCK-01',
      position: [16, 0, 15],
      rotationDeg: 0,
      physicalState: 'Closed & Locked',
      readerOnline: true,
      controllerOnline: true,
      requiredClearance: 'Airside',
    },
    {
      doorId: 'D-L4-VIP',
      name: 'CIP Maharajah Suite Portal [DEMO]',
      floorId: 'l4_cip_lounge',
      zone: 'CIP-VIP',
      readerDeviceId: 'ACS-L4-READER-01',
      controllerDeviceId: 'ACS-L4-CTRL-01',
      lockDeviceId: 'ACS-L4-LOCK-01',
      position: [-1, 0, 0],
      rotationDeg: 90,
      physicalState: 'Closed & Locked',
      readerOnline: true,
      controllerOnline: true,
      requiredClearance: 'Executive',
    },
  ];
}

function createInitialBmsPoints(): BmsPointState[] {
  return [
    {
      id: 'BMS-PT-L0-TEMP', deviceId: 'BMS-L0-TEMP-01', name: 'MTR Server Room Temp [DEMO]',
      floorId: 'l0_basement', zone: 'MTR-01', category: 'Temperature',
      value: 20.4, unit: '°C', minNormal: 18, maxNormal: 24, warningThreshold: 26, alarmThreshold: 30,
      manualOverride: null, commOnline: true, history: [20.1, 20.2, 20.3, 20.4, 20.3, 20.4, 20.5, 20.4],
    },
    {
      id: 'BMS-PT-L0-HUM', deviceId: 'BMS-L0-HUM-01', name: 'MTR Precision Humidity [DEMO]',
      floorId: 'l0_basement', zone: 'MTR-01', category: 'Humidity',
      value: 46.5, unit: '%RH', minNormal: 35, maxNormal: 60, warningThreshold: 65, alarmThreshold: 75,
      manualOverride: null, commOnline: true, history: [46.0, 46.2, 46.3, 46.4, 46.5, 46.4, 46.6, 46.5],
    },
    {
      id: 'BMS-PT-L0-FLOW', deviceId: 'BMS-L0-FLOW-01', name: 'Chiller Plant Water Flow [DEMO]',
      floorId: 'l0_basement', zone: 'MEP-01', category: 'Chilled Water Flow',
      value: 142.0, unit: 'L/s', minNormal: 100, maxNormal: 200, warningThreshold: 220, alarmThreshold: 250,
      manualOverride: null, commOnline: true, history: [140, 141, 142, 142, 143, 142, 141, 142],
    },
    {
      id: 'BMS-PT-L1-TEMP', deviceId: 'BMS-L1-TEMP-01', name: 'Arrival Reclaim Temp [DEMO]',
      floorId: 'l1_arrival', zone: 'ARR-REC', category: 'Temperature',
      value: 23.2, unit: '°C', minNormal: 20, maxNormal: 25, warningThreshold: 27, alarmThreshold: 32,
      manualOverride: null, commOnline: true, history: [23.0, 23.1, 23.1, 23.2, 23.3, 23.2, 23.2, 23.2],
    },
    {
      id: 'BMS-PT-L1-AQI', deviceId: 'BMS-L1-AQI-01', name: 'Arrival Customs CO2 [DEMO]',
      floorId: 'l1_arrival', zone: 'ARR-CUST', category: 'Air Quality (CO2)',
      value: 540, unit: 'ppm', minNormal: 380, maxNormal: 850, warningThreshold: 950, alarmThreshold: 1200,
      manualOverride: null, commOnline: true, history: [520, 528, 532, 535, 540, 542, 539, 540],
    },
    {
      id: 'BMS-PT-L2-TEMP', deviceId: 'BMS-L2-TEMP-01', name: 'CCR Control Room Temp [DEMO]',
      floorId: 'l2_mezzanine', zone: 'CCR-01', category: 'Temperature',
      value: 21.5, unit: '°C', minNormal: 19, maxNormal: 24, warningThreshold: 26, alarmThreshold: 30,
      manualOverride: null, commOnline: true, history: [21.4, 21.5, 21.5, 21.6, 21.5, 21.4, 21.5, 21.5],
    },
    {
      id: 'BMS-PT-L3-TEMP', deviceId: 'BMS-L3-TEMP-01', name: 'Departure Check-In Temp [DEMO]',
      floorId: 'l3_departure', zone: 'DEP-CHK', category: 'Temperature',
      value: 23.8, unit: '°C', minNormal: 20, maxNormal: 26, warningThreshold: 28, alarmThreshold: 33,
      manualOverride: null, commOnline: true, history: [23.5, 23.6, 23.7, 23.8, 23.9, 23.8, 23.7, 23.8],
    },
    {
      id: 'BMS-PT-L3-AQI', deviceId: 'BMS-L3-AQI-01', name: 'Departure Check-In CO2 [DEMO]',
      floorId: 'l3_departure', zone: 'DEP-CHK', category: 'Air Quality (CO2)',
      value: 625, unit: 'ppm', minNormal: 380, maxNormal: 850, warningThreshold: 950, alarmThreshold: 1250,
      manualOverride: null, commOnline: true, history: [610, 615, 618, 622, 625, 628, 626, 625],
    },
    {
      id: 'BMS-PT-L4-HUM', deviceId: 'BMS-L4-HUM-01', name: 'CIP Lounge Humidity [DEMO]',
      floorId: 'l4_cip_lounge', zone: 'CIP-LOUNGE', category: 'Humidity',
      value: 48.0, unit: '%RH', minNormal: 35, maxNormal: 60, warningThreshold: 65, alarmThreshold: 75,
      manualOverride: null, commOnline: true, history: [47.8, 48.0, 48.1, 48.0, 47.9, 48.0, 48.1, 48.0],
    },
  ];
}

function createInitialPavaZones(): PavaZoneState[] {
  return [
    { id: 'PAVA-Z-L0', name: 'Basement BHS & Service Zone [DEMO]', floorId: 'l0_basement', zoneCode: 'Z1-BSMT', condition: 'Normal', amplifierOnline: true, speakerLineOk: true, activeMessage: 'Standby — Background Ready' },
    { id: 'PAVA-Z-L1', name: 'Arrival Reclaim & Customs Zone [DEMO]', floorId: 'l1_arrival', zoneCode: 'Z2-ARR', condition: 'Normal', amplifierOnline: true, speakerLineOk: true, activeMessage: 'Normal Flight Boarding/Welcome Chimes' },
    { id: 'PAVA-Z-L2', name: 'Mezzanine & CCR Operations Zone [DEMO]', floorId: 'l2_mezzanine', zoneCode: 'Z3-MEZZ', condition: 'Normal', amplifierOnline: true, speakerLineOk: true, activeMessage: 'Standby — Supervisory Monitor' },
    { id: 'PAVA-Z-L3', name: 'Departure Check-In & Gate Piers [DEMO]', floorId: 'l3_departure', zoneCode: 'Z4-DEP', condition: 'Normal', amplifierOnline: true, speakerLineOk: true, activeMessage: 'Normal Automated Boarding Announcements' },
    { id: 'PAVA-Z-L4', name: 'CIP Executive Lounge Zone [DEMO]', floorId: 'l4_cip_lounge', zoneCode: 'Z5-CIP', condition: 'Normal', amplifierOnline: true, speakerLineOk: true, activeMessage: 'Low-Volume Ambient Chime Mode' },
  ];
}

function createInitialSprinklers(): SprinklerInterfaceState[] {
  return [
    { id: 'SPRK-L0', name: 'Basement BHS Zone Valve & Flow [DEMO]', floorId: 'l0_basement', zone: 'BHS-01', linkedFacpModuleId: 'FAS-L0-SPRK-01', flowSwitchActive: false, supervisoryActive: false, valveStatus: 'Open (Normal)', pressureBar: 6.8, faultState: false },
    { id: 'SPRK-L1', name: 'Arrival Reclaim Zone Valve & Flow [DEMO]', floorId: 'l1_arrival', zone: 'ARR-REC', linkedFacpModuleId: 'FAS-L1-SPRK-01', flowSwitchActive: false, supervisoryActive: false, valveStatus: 'Open (Normal)', pressureBar: 6.5, faultState: false },
    { id: 'SPRK-L2', name: 'Mezzanine Zone Supervisory Valve [DEMO]', floorId: 'l2_mezzanine', zone: 'MEZ-TRANSIT', linkedFacpModuleId: 'FAS-L2-SPRK-01', flowSwitchActive: false, supervisoryActive: false, valveStatus: 'Open (Normal)', pressureBar: 6.2, faultState: false },
    { id: 'SPRK-L3', name: 'Departure Concourse Sprinkler Riser [DEMO]', floorId: 'l3_departure', zone: 'DEP-CHK', linkedFacpModuleId: 'FAS-L3-SPRK-01', flowSwitchActive: false, supervisoryActive: false, valveStatus: 'Open (Normal)', pressureBar: 6.0, faultState: false },
    { id: 'SPRK-L4', name: 'CIP Lounge Sprinkler Supervisory [DEMO]', floorId: 'l4_cip_lounge', zone: 'CIP-AV', linkedFacpModuleId: 'FAS-L4-SPRK-01', flowSwitchActive: false, supervisoryActive: false, valveStatus: 'Open (Normal)', pressureBar: 5.7, faultState: false },
  ];
}

function createInitialSpecializedSystems(): SpecializedAirportSystemState[] {
  return [
    { id: 'ATRS', name: 'Automated Tray Return System [DEMO]', floorId: 'l3_departure', zone: 'DEP-SHA', status: 'Online', activeUnits: 16, totalUnits: 16, metricLabel: 'Throughput', metricValue: '2,420 trays/hr' },
    { id: 'XRAY', name: 'Dual-View Screening X-Ray / CT [DEMO]', floorId: 'l3_departure', zone: 'DEP-SHA', status: 'Online', activeUnits: 16, totalUnits: 16, metricLabel: 'Lane Health', metricValue: '16/16 Active' },
    { id: 'PFMS', name: 'Passenger Flow Monitoring [DEMO]', floorId: 'l3_departure', zone: 'DEP-SHA', status: 'Online', activeUnits: 12, totalUnits: 12, metricLabel: 'Avg Queue Wait', metricValue: '4.2 min' },
    { id: 'PFS', name: 'Passenger Facilitation DigiYatra [DEMO]', floorId: 'l3_departure', zone: 'DEP-GATES', status: 'Online', activeUnits: 14, totalUnits: 14, metricLabel: 'Match Latency', metricValue: '0.9s' },
    { id: 'FIDS', name: 'Flight Information Display [DEMO]', floorId: 'l3_departure', zone: 'DEP-CHK', status: 'Online', activeUnits: 48, totalUnits: 48, metricLabel: 'Display Mode', metricValue: 'Flight Schedules' },
  ];
}

function buildInitialDeviceStates(devices: ELVDeviceData[]): Record<string, DeviceRuntimeState> {
  const map: Record<string, DeviceRuntimeState> = {};
  for (const dev of devices) {
    const isVesdaUnit = dev.deviceType === 'vesda_unit';
    const isHeat = dev.id.includes('HEAT');
    const isFireDet = dev.deviceType === 'fa_addressable_field';
    map[dev.id] = {
      deviceId: dev.id,
      status: 'Normal',
      online: true,
      alarmState: false,
      faultState: false,
      acknowledged: true,
      lastUpdatedTick: 0,
      panDeg: 0,
      tiltDeg: -15,
      zoomLevel: 1,
      smokeObscuration: isVesdaUnit ? 0.008 : isFireDet ? 0.12 : undefined,
      temperatureC: isHeat ? 26.5 : isFireDet ? 24.0 : undefined,
      airflowLpm: isVesdaUnit ? 48.5 : undefined,
    };
  }
  return map;
}

export interface VesdaNetworkRuntime {
  networkId: string;
  unitDeviceId: string;
  facpInterfaceDeviceId: string;
  loopId: string;
  smokeObsPerM: number;
  airflowLpm: number;
  status: 'Normal' | 'Alert' | 'Action' | 'Fire1' | 'Fault';
}

function createInitialVesdaRuntime(): Record<string, VesdaNetworkRuntime> {
  const out: Record<string, VesdaNetworkRuntime> = {};
  for (const net of VESDA_NETWORKS) {
    out[net.id] = {
      networkId: net.id,
      unitDeviceId: net.unitDeviceId,
      facpInterfaceDeviceId: net.facpInterfaceDeviceId,
      loopId: net.loopId,
      smokeObsPerM: 0.008,
      airflowLpm: net.aspiratingFlowLpm,
      status: 'Normal',
    };
  }
  return out;
}

interface SimulationStoreState {
  isRunning: boolean;
  isPaused: boolean;
  simTick: number;
  lastUpdatedAt: string;
  activeScenarioId: ScenarioPresetId;
  events: SimulationEvent[];
  activeAlarmCount: number;
  activeFaultCount: number;
  offlineDeviceCount: number;
  isDrawerOpen: boolean;

  deviceStates: Record<string, DeviceRuntimeState>;
  fireThresholds: FireThresholdConfig;
  vesdaRuntime: Record<string, VesdaNetworkRuntime>;
  loopStatus: Record<string, 'Normal' | 'Alarm' | 'Fault'>;
  doors: DemoDoorState[];
  bmsPoints: BmsPointState[];
  pavaZones: PavaZoneState[];
  sprinklers: SprinklerInterfaceState[];
  specializedSystems: SpecializedAirportSystemState[];

  // Engine controls
  setDrawerOpen: (open: boolean) => void;
  startSimulation: () => void;
  pauseSimulation: () => void;
  stepSimulation: () => void;
  resetSimulation: () => void;
  applyScenario: (scenarioId: ScenarioPresetId) => void;

  // Threshold config
  updateFireThresholds: (updates: Partial<FireThresholdConfig>) => void;

  // Fire & VESDA actions
  triggerFireEvent: (kind: 'mcp' | 'smoke' | 'heat' | 'vesda_pre' | 'vesda_alarm' | 'vesda_fault' | 'offline', deviceId?: string, readingOverride?: number) => void;
  setDetectorReading: (deviceId: string, smokeObs?: number, tempC?: number) => void;
  triggerVesdaAction: (networkId: string, action: 'pre_alarm' | 'alarm' | 'fault' | 'normal') => void;

  // CCTV actions
  toggleCameraOffline: (deviceId: string, offline?: boolean) => void;
  setCameraPTZ: (deviceId: string, panDeg: number, tiltDeg: number, zoomLevel: number) => void;

  // Access Control actions
  presentDemoCard: (doorId: string, cardId: string) => void;
  triggerDoorCondition: (doorId: string, condition: 'HELD_OPEN' | 'FORCED_OPEN' | 'READER_OFFLINE' | 'CTRL_FAULT' | 'RESET') => void;

  // BMS actions
  setBmsOverride: (pointId: string, value: number | null) => void;
  toggleBmsPointComms: (pointId: string, online?: boolean) => void;

  // PAVA & Sprinkler actions
  triggerPavaZone: (zoneId: string, condition: PavaZoneState['condition']) => void;
  triggerSprinklerAction: (sprinklerId: string, action: 'flow_alarm' | 'supervisory' | 'valve_close' | 'reset') => void;

  // Generic & Event controls
  runSensorTest: (deviceId: string) => void;
  runAllSensorsTest: () => void;
  toggleDeviceConnection: (deviceId: string) => void;
  resetAlarmsWithLog: () => void;
  triggerSimulationEvent: (type: SimulationEventType, targetDeviceId?: string) => void;
  acknowledgeEvent: (eventId: string) => void;
  clearEvent: (eventId: string) => void;
  resetAllEvents: () => void;
}

function recomputeSummaryCounts(
  deviceStates: Record<string, DeviceRuntimeState>,
  events: SimulationEvent[]
) {
  let alarms = 0;
  let faults = 0;
  let offline = 0;
  for (const st of Object.values(deviceStates)) {
    if (st.alarmState) alarms++;
    if (st.faultState) faults++;
    if (!st.online) offline++;
  }
  const activeEvtAlarms = events.filter((e) => e.active && e.severity === 'CRITICAL').length;
  const activeEvtFaults = events.filter((e) => e.active && e.severity === 'WARNING').length;
  return {
    activeAlarmCount: Math.max(alarms, activeEvtAlarms),
    activeFaultCount: Math.max(faults, activeEvtFaults),
    offlineDeviceCount: offline,
  };
}

function makeEvent(
  partial: Omit<SimulationEvent, 'id' | 'timestamp' | 'acknowledged' | 'active'>,
  seq: number
): SimulationEvent {
  return {
    ...partial,
    id: `SIM-${Date.now().toString().slice(-5)}-${seq}`,
    timestamp: new Date().toLocaleTimeString(),
    acknowledged: false,
    active: true,
  };
}

export const useSimulationStore = create<SimulationStoreState>((set, get) => ({
  isRunning: true,
  isPaused: false,
  simTick: 0,
  lastUpdatedAt: new Date().toLocaleTimeString(),
  activeScenarioId: 'normal_operation',
  events: [],
  activeAlarmCount: 0,
  activeFaultCount: 0,
  offlineDeviceCount: 0,
  isDrawerOpen: false,

  deviceStates: buildInitialDeviceStates(ALL_DEMO_DEVICES),
  fireThresholds: INITIAL_FIRE_THRESHOLDS,
  vesdaRuntime: createInitialVesdaRuntime(),
  loopStatus: FIRE_ALARM_LOOPS.reduce((acc, lp) => {
    acc[lp.id] = 'Normal';
    return acc;
  }, {} as Record<string, 'Normal' | 'Alarm' | 'Fault'>),
  doors: createInitialDoors(),
  bmsPoints: createInitialBmsPoints(),
  pavaZones: createInitialPavaZones(),
  sprinklers: createInitialSprinklers(),
  specializedSystems: createInitialSpecializedSystems(),

  setDrawerOpen: (isDrawerOpen) => set({ isDrawerOpen }),
  startSimulation: () => set({ isRunning: true, isPaused: false }),
  pauseSimulation: () => set({ isPaused: true }),

  // Deterministic sinusoidal drift simulation step (no uncontrolled random noise)
  stepSimulation: () => {
    const state = get();
    if (!state.isRunning || state.isPaused) return;
    const nextTick = state.simTick + 1;

    const updatedBms = state.bmsPoints.map((pt, idx) => {
      if (!pt.commOnline) return pt;
      let nextVal = pt.value;
      if (pt.manualOverride !== null) {
        nextVal = pt.manualOverride;
      } else {
        const wave = Math.sin((nextTick + idx * 3) * 0.35);
        const mid = (pt.minNormal + pt.maxNormal) * 0.5;
        const amp = (pt.maxNormal - pt.minNormal) * 0.14;
        nextVal = Number((mid + wave * amp).toFixed(pt.category === 'Air Quality (CO2)' ? 0 : 1));
      }
      const nextHist = [...pt.history.slice(-19), nextVal];
      return { ...pt, value: nextVal, history: nextHist };
    });

    set({ simTick: nextTick, lastUpdatedAt: new Date().toLocaleTimeString(), bmsPoints: updatedBms });
  },

  resetSimulation: () => {
    set({
      simTick: 0,
      isRunning: true,
      isPaused: false,
      activeScenarioId: 'normal_operation',
      events: [],
      activeAlarmCount: 0,
      activeFaultCount: 0,
      offlineDeviceCount: 0,
      deviceStates: buildInitialDeviceStates(ALL_DEMO_DEVICES),
      vesdaRuntime: createInitialVesdaRuntime(),
      loopStatus: FIRE_ALARM_LOOPS.reduce((acc, lp) => {
        acc[lp.id] = 'Normal';
        return acc;
      }, {} as Record<string, 'Normal' | 'Alarm' | 'Fault'>),
      doors: createInitialDoors(),
      bmsPoints: createInitialBmsPoints(),
      pavaZones: createInitialPavaZones(),
      sprinklers: createInitialSprinklers(),
      specializedSystems: createInitialSpecializedSystems(),
    });
  },

  resetAllEvents: () => get().resetSimulation(),

  updateFireThresholds: (updates) =>
    set((s) => ({ fireThresholds: { ...s.fireThresholds, ...updates } })),

  triggerFireEvent: (kind, deviceId, readingOverride) => {
    const state = get();
    const devices = ALL_DEMO_DEVICES;
    const nextStates = { ...state.deviceStates };
    const nextLoops = { ...state.loopStatus };
    let nextPava = [...state.pavaZones];
    let nextDoors = [...state.doors];
    let nextSpec = [...state.specializedSystems];
    const newEvents: SimulationEvent[] = [];
    const tick = state.simTick;

    const findDev = (pred: (d: ELVDeviceData) => boolean) =>
      (deviceId ? devices.find((d) => d.id === deviceId) : undefined) || devices.find(pred);

    if (kind === 'mcp') {
      const mcp = findDev((d) => d.deviceType === 'mcp' && d.floorId === 'l3_departure') || findDev((d) => d.deviceType === 'mcp');
      if (!mcp) return;
      nextStates[mcp.id] = { ...nextStates[mcp.id], status: 'Alarm', alarmState: true, acknowledged: false, lastUpdatedTick: tick };
      if (mcp.loopNumber && nextLoops[mcp.loopNumber]) nextLoops[mcp.loopNumber] = 'Alarm';

      // Propagate to FACP on floor, PAVA zone, and emergency door release
      const facp = devices.find((d) => d.deviceType === 'facp' && d.floorId === mcp.floorId);
      if (facp) nextStates[facp.id] = { ...nextStates[facp.id], status: 'Alarm', alarmState: true, acknowledged: false, lastUpdatedTick: tick };

      const ifMod = devices.find((d) => d.id.includes('-IF-') && d.floorId === mcp.floorId);
      if (ifMod) nextStates[ifMod.id] = { ...nextStates[ifMod.id], status: 'Alarm', alarmState: true, acknowledged: false, lastUpdatedTick: tick };

      nextPava = nextPava.map((pz) =>
        pz.floorId === mcp.floorId
          ? { ...pz, condition: 'Emergency Evacuation', activeMessage: 'FIRE EVACUATION — PROCEED TO NEAREST EXIT [DEMO]' }
          : pz
      );
      nextDoors = nextDoors.map((dr) =>
        dr.floorId === mcp.floorId ? { ...dr, physicalState: 'Emergency Released', lastOutcome: 'GRANTED' } : dr
      );
      nextSpec = nextSpec.map((sp) =>
        sp.id === 'FIDS' ? { ...sp, status: 'Alarm', metricValue: 'EMERGENCY EVAC DISPLAY' } : sp
      );

      newEvents.push(
        makeEvent(
          {
            eventType: 'MCP_ALARM',
            severity: 'CRITICAL',
            deviceId: mcp.id,
            deviceName: mcp.name,
            system: 'fire_alarm',
            floorId: mcp.floorId,
            zone: mcp.zone,
            message: `MCP ACTIVATED at ${mcp.location}. Loop ${mcp.loopNumber} -> FACP ${mcp.panelReference} -> PAVA Evac & Emergency Door Release triggered.`,
            propagatedTo: [mcp.panelReference, `PAVA ${mcp.floorId}`, `ACS Emergency Release`, 'BMS CCR'],
          },
          1
        )
      );
    } else if (kind === 'smoke' || kind === 'heat') {
      const det = findDev((d) =>
        kind === 'heat' ? d.id.includes('HEAT') : d.deviceType === 'fa_addressable_field' && !d.id.includes('SPRK') && !d.id.includes('IF')
      );
      if (!det) return;
      const reading = readingOverride ?? (kind === 'heat' ? 64.5 : 3.4);
      nextStates[det.id] = {
        ...nextStates[det.id],
        status: 'Alarm',
        alarmState: true,
        acknowledged: false,
        smokeObscuration: kind === 'smoke' ? reading : nextStates[det.id]?.smokeObscuration,
        temperatureC: kind === 'heat' ? reading : nextStates[det.id]?.temperatureC,
        lastUpdatedTick: tick,
      };
      if (det.loopNumber && nextLoops[det.loopNumber]) nextLoops[det.loopNumber] = 'Alarm';
      const facp = devices.find((d) => d.deviceType === 'facp' && d.floorId === det.floorId);
      if (facp) nextStates[facp.id] = { ...nextStates[facp.id], status: 'Alarm', alarmState: true, acknowledged: false, lastUpdatedTick: tick };

      newEvents.push(
        makeEvent(
          {
            eventType: kind === 'heat' ? 'HEAT_ALARM' : 'SMOKE_ALARM',
            severity: 'CRITICAL',
            deviceId: det.id,
            deviceName: det.name,
            system: 'fire_alarm',
            floorId: det.floorId,
            zone: det.zone,
            message:
              kind === 'heat'
                ? `THERMAL DETECTOR ALARM: ${reading.toFixed(1)}°C (Demo threshold ${state.fireThresholds.heatAlarmTempC}°C) on ${det.loopNumber}.`
                : `SMOKE DETECTOR ALARM: ${reading.toFixed(2)}%/m obscuration (Demo threshold ${state.fireThresholds.smokeAlarmObsPerM}%/m) on ${det.loopNumber}.`,
            propagatedTo: [det.panelReference, det.loopNumber, 'BMS CCR'],
          },
          2
        )
      );
    } else if (kind === 'offline') {
      const dev = findDev((d) => d.system === 'fire_alarm');
      if (!dev) return;
      nextStates[dev.id] = { ...nextStates[dev.id], status: 'Offline', online: false, faultState: true, acknowledged: false, lastUpdatedTick: tick };
      if (dev.loopNumber && nextLoops[dev.loopNumber] === 'Normal') nextLoops[dev.loopNumber] = 'Fault';
      newEvents.push(
        makeEvent(
          {
            eventType: 'DEVICE_OFFLINE',
            severity: 'WARNING',
            deviceId: dev.id,
            deviceName: dev.name,
            system: dev.system,
            floorId: dev.floorId,
            zone: dev.zone,
            message: `DEVICE OFFLINE: ${dev.id} stopped polling on ${dev.loopNumber || dev.panelReference}.`,
            propagatedTo: [dev.panelReference, 'BMS CCR'],
          },
          3
        )
      );
    }

    const events = [...newEvents, ...state.events].slice(0, 80);
    const counts = recomputeSummaryCounts(nextStates, events);
    set({
      deviceStates: nextStates,
      loopStatus: nextLoops,
      pavaZones: nextPava,
      doors: nextDoors,
      specializedSystems: nextSpec,
      events,
      ...counts,
    });
  },

  setDetectorReading: (deviceId, smokeObs, tempC) => {
    const state = get();
    const dev = ALL_DEMO_DEVICES.find((d) => d.id === deviceId);
    if (!dev) return;
    const prev = state.deviceStates[deviceId];
    const th = state.fireThresholds;
    const nextObs = smokeObs ?? prev?.smokeObscuration ?? 0.12;
    const nextTemp = tempC ?? prev?.temperatureC ?? 24;

    let status: DeviceOperationalStatus = 'Normal';
    let alarmState = false;
    if (nextObs >= th.smokeAlarmObsPerM || nextTemp >= th.heatAlarmTempC) {
      status = 'Alarm';
      alarmState = true;
    } else if (nextObs >= th.smokePreAlarmObsPerM) {
      status = 'Pre-Alarm';
    }

    const nextStates = {
      ...state.deviceStates,
      [deviceId]: {
        ...prev,
        status,
        alarmState,
        smokeObscuration: nextObs,
        temperatureC: nextTemp,
        lastUpdatedTick: state.simTick,
      },
    };

    const nextLoops = { ...state.loopStatus };
    const newEvents: SimulationEvent[] = [];
    if (alarmState && !prev?.alarmState) {
      if (dev.loopNumber && nextLoops[dev.loopNumber]) nextLoops[dev.loopNumber] = 'Alarm';
      newEvents.push(
        makeEvent(
          {
            eventType: nextTemp >= th.heatAlarmTempC ? 'HEAT_ALARM' : 'SMOKE_ALARM',
            severity: 'CRITICAL',
            deviceId: dev.id,
            deviceName: dev.name,
            system: 'fire_alarm',
            floorId: dev.floorId,
            zone: dev.zone,
            message: `THRESHOLD EXCEEDED: ${dev.id} reading ${nextObs.toFixed(2)}%/m, ${nextTemp.toFixed(1)}°C -> ${dev.loopNumber} -> FACP.`,
            propagatedTo: [dev.panelReference, dev.loopNumber, 'BMS CCR'],
          },
          4
        )
      );
    }

    const events = [...newEvents, ...state.events].slice(0, 80);
    set({
      deviceStates: nextStates,
      loopStatus: nextLoops,
      events,
      ...recomputeSummaryCounts(nextStates, events),
    });
  },

  triggerVesdaAction: (networkId, action) => {
    const state = get();
    const net = VESDA_NETWORKS.find((n) => n.id === networkId) || VESDA_NETWORKS[0];
    const nextVesda = { ...state.vesdaRuntime };
    const nextStates = { ...state.deviceStates };
    const nextLoops = { ...state.loopStatus };
    const newEvents: SimulationEvent[] = [];
    const tick = state.simTick;

    const unitDev = ALL_DEMO_DEVICES.find((d) => d.id === net.unitDeviceId);
    const modDev = ALL_DEMO_DEVICES.find((d) => d.id === net.facpInterfaceDeviceId);

    if (action === 'normal') {
      nextVesda[net.id] = { ...nextVesda[net.id], status: 'Normal', smokeObsPerM: 0.008, airflowLpm: net.aspiratingFlowLpm };
      if (unitDev) nextStates[unitDev.id] = { ...nextStates[unitDev.id], status: 'Normal', alarmState: false, faultState: false, smokeObscuration: 0.008, airflowLpm: net.aspiratingFlowLpm, lastUpdatedTick: tick };
      if (modDev) nextStates[modDev.id] = { ...nextStates[modDev.id], status: 'Normal', alarmState: false, faultState: false, lastUpdatedTick: tick };
    } else if (action === 'pre_alarm') {
      const obs = Number((state.fireThresholds.vesdaAlertObsPerM + 0.015).toFixed(3));
      nextVesda[net.id] = { ...nextVesda[net.id], status: 'Action', smokeObsPerM: obs };
      if (unitDev) nextStates[unitDev.id] = { ...nextStates[unitDev.id], status: 'Pre-Alarm', alarmState: false, faultState: false, smokeObscuration: obs, acknowledged: false, lastUpdatedTick: tick };
      if (modDev) nextStates[modDev.id] = { ...nextStates[modDev.id], status: 'Pre-Alarm', lastUpdatedTick: tick };
      newEvents.push(
        makeEvent(
          {
            eventType: 'VESDA_PRE_ALARM',
            severity: 'WARNING',
            deviceId: net.unitDeviceId,
            deviceName: net.name,
            system: 'vesda',
            floorId: net.floorId,
            zone: net.zone,
            message: `VESDA PRE-ALARM (Action): Aspirating chamber ${obs}%/m via sampling pipe network -> Interface ${net.facpInterfaceDeviceId} (${net.loopId}).`,
            propagatedTo: [net.facpInterfaceDeviceId, net.loopId, 'BMS CCR'],
          },
          5
        )
      );
    } else if (action === 'alarm') {
      const obs = Number((state.fireThresholds.vesdaFire1ObsPerM + 0.03).toFixed(3));
      nextVesda[net.id] = { ...nextVesda[net.id], status: 'Fire1', smokeObsPerM: obs };
      if (unitDev) nextStates[unitDev.id] = { ...nextStates[unitDev.id], status: 'Alarm', alarmState: true, faultState: false, smokeObscuration: obs, acknowledged: false, lastUpdatedTick: tick };
      if (modDev) nextStates[modDev.id] = { ...nextStates[modDev.id], status: 'Alarm', alarmState: true, acknowledged: false, lastUpdatedTick: tick };
      nextLoops[net.loopId] = 'Alarm';
      newEvents.push(
        makeEvent(
          {
            eventType: 'VESDA_ALARM',
            severity: 'CRITICAL',
            deviceId: net.unitDeviceId,
            deviceName: net.name,
            system: 'vesda',
            floorId: net.floorId,
            zone: net.zone,
            message: `VESDA FIRE 1 ALARM: ${obs}%/m detected in aspirating chamber -> Energized FACP input module ${net.facpInterfaceDeviceId} on ${net.loopId}.`,
            propagatedTo: [net.facpInterfaceDeviceId, net.loopId, 'FACP Master', 'BMS CCR'],
          },
          6
        )
      );
    } else if (action === 'fault') {
      const lowFlow = Number((state.fireThresholds.vesdaMinFlowLpm - 9.5).toFixed(1));
      nextVesda[net.id] = { ...nextVesda[net.id], status: 'Fault', airflowLpm: lowFlow };
      if (unitDev) nextStates[unitDev.id] = { ...nextStates[unitDev.id], status: 'Fault', faultState: true, alarmState: false, airflowLpm: lowFlow, acknowledged: false, lastUpdatedTick: tick };
      if (modDev) nextStates[modDev.id] = { ...nextStates[modDev.id], status: 'Fault', faultState: true, acknowledged: false, lastUpdatedTick: tick };
      if (nextLoops[net.loopId] === 'Normal') nextLoops[net.loopId] = 'Fault';
      newEvents.push(
        makeEvent(
          {
            eventType: 'VESDA_FAULT',
            severity: 'WARNING',
            deviceId: net.unitDeviceId,
            deviceName: net.name,
            system: 'vesda',
            floorId: net.floorId,
            zone: net.zone,
            message: `VESDA AIRFLOW FAULT: Pipe flow dropped to ${lowFlow} L/min (min ${state.fireThresholds.vesdaMinFlowLpm} L/min). Fault relayed via ${net.facpInterfaceDeviceId}.`,
            propagatedTo: [net.facpInterfaceDeviceId, net.loopId, 'BMS CCR'],
          },
          7
        )
      );
    }

    const events = [...newEvents, ...state.events].slice(0, 80);
    set({
      vesdaRuntime: nextVesda,
      deviceStates: nextStates,
      loopStatus: nextLoops,
      events,
      ...recomputeSummaryCounts(nextStates, events),
    });
  },

  toggleCameraOffline: (deviceId, offline) => {
    const state = get();
    const dev = ALL_DEMO_DEVICES.find((d) => d.id === deviceId && d.system === 'cctv');
    if (!dev) return;
    const prev = state.deviceStates[deviceId];
    const nextOffline = offline !== undefined ? offline : prev.online;
    const nextStates = {
      ...state.deviceStates,
      [deviceId]: {
        ...prev,
        online: !nextOffline,
        faultState: nextOffline,
        status: nextOffline ? ('Offline' as const) : ('Normal' as const),
        acknowledged: !nextOffline,
        lastUpdatedTick: state.simTick,
      },
    };
    const newEvents: SimulationEvent[] = nextOffline
      ? [
          makeEvent(
            {
              eventType: 'CCTV_OFFLINE',
              severity: 'WARNING',
              deviceId: dev.id,
              deviceName: dev.name,
              system: 'cctv',
              floorId: dev.floorId,
              zone: dev.zone,
              message: `CCTV STREAM OFFLINE: ${dev.id} (${dev.deviceAddress}) heartbeat timeout in ${dev.zone}.`,
              propagatedTo: ['VMS Server', 'CCR Video Wall'],
            },
            8
          ),
        ]
      : [];
    const events = [...newEvents, ...state.events].slice(0, 80);
    set({
      deviceStates: nextStates,
      events,
      ...recomputeSummaryCounts(nextStates, events),
    });
  },

  setCameraPTZ: (deviceId, panDeg, tiltDeg, zoomLevel) => {
    set((state) => ({
      deviceStates: {
        ...state.deviceStates,
        [deviceId]: {
          ...state.deviceStates[deviceId],
          panDeg,
          tiltDeg,
          zoomLevel,
          lastUpdatedTick: state.simTick,
        },
      },
    }));
  },

  presentDemoCard: (doorId, cardId) => {
    const state = get();
    const door = state.doors.find((d) => d.doorId === doorId);
    const card = FICTIONAL_DEMO_CARDS.find((c) => c.cardId === cardId);
    if (!door || !card) return;

    const nextStates = { ...state.deviceStates };
    const nowTime = new Date().toLocaleTimeString();

    if (!door.readerOnline || !door.controllerOnline) {
      const events = [
        makeEvent(
          {
            eventType: !door.readerOnline ? 'ACS_READER_OFFLINE' : 'ACS_CONTROLLER_FAULT',
            severity: 'WARNING',
            deviceId: !door.readerOnline ? door.readerDeviceId : door.controllerDeviceId,
            deviceName: door.name,
            system: 'access_control',
            floorId: door.floorId,
            zone: door.zone,
            message: `CARD SWIPE FAILED AT ${door.name}: Reader/ACU offline (${card.cardId}).`,
            propagatedTo: ['ACS Server', 'BMS CCR'],
          },
          9
        ),
        ...state.events,
      ].slice(0, 80);
      set({ events, ...recomputeSummaryCounts(nextStates, events) });
      return;
    }

    const granted = card.active && card.allowedDoorIds.includes(door.doorId);
    const updatedDoors = state.doors.map((d) =>
      d.doorId === doorId
        ? {
            ...d,
            physicalState: granted ? ('Unlocked (Granted)' as const) : ('Closed & Locked' as const),
            lastCardName: `${card.holderName} (${card.cardId})`,
            lastOutcome: granted ? ('GRANTED' as const) : ('DENIED' as const),
            lastEventTime: nowTime,
          }
        : d
    );

    if (!granted) {
      nextStates[door.readerDeviceId] = {
        ...nextStates[door.readerDeviceId],
        status: 'Fault',
        faultState: true,
        acknowledged: false,
        lastUpdatedTick: state.simTick,
      };
    } else {
      nextStates[door.readerDeviceId] = {
        ...nextStates[door.readerDeviceId],
        status: 'Normal',
        faultState: false,
        acknowledged: true,
        lastUpdatedTick: state.simTick,
      };
    }

    const evt = makeEvent(
      {
        eventType: granted ? 'ACCESS_GRANTED' : 'ACCESS_DENIED',
        severity: granted ? 'INFO' : 'WARNING',
        deviceId: door.readerDeviceId,
        deviceName: door.name,
        system: 'access_control',
        floorId: door.floorId,
        zone: door.zone,
        message: granted
          ? `ACCESS GRANTED: ${card.holderName} [${card.clearance}] unlocked ${door.name}.`
          : `ACCESS DENIED: ${card.holderName} [${card.clearance}] lacks clearance for ${door.name} (Requires ${door.requiredClearance}).`,
        propagatedTo: ['ACS Server', 'BMS CCR'],
      },
      10
    );

    const events = [evt, ...state.events].slice(0, 80);
    set({
      doors: updatedDoors,
      deviceStates: nextStates,
      events,
      ...recomputeSummaryCounts(nextStates, events),
    });
  },

  triggerDoorCondition: (doorId, condition) => {
    const state = get();
    const door = state.doors.find((d) => d.doorId === doorId);
    if (!door) return;
    const nextStates = { ...state.deviceStates };
    const nowTime = new Date().toLocaleTimeString();
    let newEvents: SimulationEvent[] = [];

    const updatedDoors = state.doors.map((d) => {
      if (d.doorId !== doorId) return d;
      if (condition === 'RESET') {
        nextStates[d.readerDeviceId] = { ...nextStates[d.readerDeviceId], status: 'Normal', online: true, faultState: false, alarmState: false, acknowledged: true };
        nextStates[d.controllerDeviceId] = { ...nextStates[d.controllerDeviceId], status: 'Normal', online: true, faultState: false, acknowledged: true };
        return { ...d, physicalState: 'Closed & Locked' as const, readerOnline: true, controllerOnline: true, lastOutcome: undefined, lastEventTime: nowTime };
      }
      if (condition === 'HELD_OPEN') {
        nextStates[d.lockDeviceId] = { ...nextStates[d.lockDeviceId], status: 'Fault', faultState: true, acknowledged: false };
        newEvents.push(makeEvent({ eventType: 'DOOR_HELD_OPEN', severity: 'WARNING', deviceId: d.lockDeviceId, deviceName: d.name, system: 'access_control', floorId: d.floorId, zone: d.zone, message: `DOOR HELD OPEN: ${d.name} remained unlatched > 30s dwell timer.`, propagatedTo: ['ACS Server', 'CCR Security'] }, 11));
        return { ...d, physicalState: 'Held Open' as const, lastOutcome: 'HELD_OPEN' as const, lastEventTime: nowTime };
      }
      if (condition === 'FORCED_OPEN') {
        nextStates[d.lockDeviceId] = { ...nextStates[d.lockDeviceId], status: 'Alarm', alarmState: true, acknowledged: false };
        newEvents.push(makeEvent({ eventType: 'DOOR_FORCED_OPEN', severity: 'CRITICAL', deviceId: d.lockDeviceId, deviceName: d.name, system: 'access_control', floorId: d.floorId, zone: d.zone, message: `DOOR FORCED OPEN ALARM: Uncommanded latch break detected at ${d.name}!`, propagatedTo: ['ACS Server', 'CCTV Bookmark', 'BMS CCR'] }, 12));
        return { ...d, physicalState: 'Forced Open' as const, lastOutcome: 'FORCED' as const, lastEventTime: nowTime };
      }
      if (condition === 'READER_OFFLINE') {
        nextStates[d.readerDeviceId] = { ...nextStates[d.readerDeviceId], status: 'Offline', online: false, faultState: true, acknowledged: false };
        newEvents.push(makeEvent({ eventType: 'ACS_READER_OFFLINE', severity: 'WARNING', deviceId: d.readerDeviceId, deviceName: d.name, system: 'access_control', floorId: d.floorId, zone: d.zone, message: `READER OFFLINE: OSDP RS-485 polling timeout on ${d.readerDeviceId}.`, propagatedTo: [d.controllerDeviceId, 'BMS CCR'] }, 13));
        return { ...d, readerOnline: false, lastOutcome: 'FAULT' as const, lastEventTime: nowTime };
      }
      // CTRL_FAULT
      nextStates[d.controllerDeviceId] = { ...nextStates[d.controllerDeviceId], status: 'Fault', online: false, faultState: true, acknowledged: false };
      newEvents.push(makeEvent({ eventType: 'ACS_CONTROLLER_FAULT', severity: 'WARNING', deviceId: d.controllerDeviceId, deviceName: d.name, system: 'access_control', floorId: d.floorId, zone: d.zone, message: `DOOR CONTROLLER COMMS FAULT: Ethernet link lost on ${d.controllerDeviceId}.`, propagatedTo: ['ACS Server', 'BMS CCR'] }, 14));
      return { ...d, controllerOnline: false, lastOutcome: 'FAULT' as const, lastEventTime: nowTime };
    });

    const events = [...newEvents, ...state.events].slice(0, 80);
    set({
      doors: updatedDoors,
      deviceStates: nextStates,
      events,
      ...recomputeSummaryCounts(nextStates, events),
    });
  },

  setBmsOverride: (pointId, value) => {
    const state = get();
    const nextStates = { ...state.deviceStates };
    const newEvents: SimulationEvent[] = [];

    const updatedPoints = state.bmsPoints.map((pt) => {
      if (pt.id !== pointId) return pt;
      const nextVal = value !== null ? value : pt.value;
      if (nextVal >= pt.alarmThreshold && pt.value < pt.alarmThreshold) {
        nextStates[pt.deviceId] = { ...nextStates[pt.deviceId], status: 'Alarm', alarmState: true, readingValue: nextVal, acknowledged: false };
        newEvents.push(makeEvent({ eventType: 'BMS_THRESHOLD_ALARM', severity: 'CRITICAL', deviceId: pt.deviceId, deviceName: pt.name, system: 'bms', floorId: pt.floorId, zone: pt.zone, message: `BMS HIGH ALARM: ${pt.name} reached ${nextVal}${pt.unit} (Demo limit ${pt.alarmThreshold}${pt.unit}).`, propagatedTo: ['BMS CCR', 'AHU DDC'] }, 15));
      } else if (nextVal < pt.warningThreshold) {
        nextStates[pt.deviceId] = { ...nextStates[pt.deviceId], status: 'Normal', alarmState: false, faultState: false, readingValue: nextVal, acknowledged: true };
      }
      return { ...pt, manualOverride: value, value: nextVal, history: [...pt.history.slice(-19), nextVal] };
    });

    const events = [...newEvents, ...state.events].slice(0, 80);
    set({
      bmsPoints: updatedPoints,
      deviceStates: nextStates,
      events,
      ...recomputeSummaryCounts(nextStates, events),
    });
  },

  toggleBmsPointComms: (pointId, online) => {
    const state = get();
    const nextStates = { ...state.deviceStates };
    const newEvents: SimulationEvent[] = [];

    const updatedPoints = state.bmsPoints.map((pt) => {
      if (pt.id !== pointId) return pt;
      const nextOnline = online !== undefined ? online : !pt.commOnline;
      nextStates[pt.deviceId] = {
        ...nextStates[pt.deviceId],
        online: nextOnline,
        faultState: !nextOnline,
        status: nextOnline ? 'Normal' : 'Offline',
        acknowledged: nextOnline,
      };
      if (!nextOnline) {
        newEvents.push(makeEvent({ eventType: 'BMS_COMMS_LOST', severity: 'WARNING', deviceId: pt.deviceId, deviceName: pt.name, system: 'bms', floorId: pt.floorId, zone: pt.zone, message: `BMS BACNET COMMS FAULT: Lost polling from ${pt.deviceId} (${pt.name}).`, propagatedTo: ['BMS CCR'] }, 16));
      }
      return { ...pt, commOnline: nextOnline };
    });

    const events = [...newEvents, ...state.events].slice(0, 80);
    set({
      bmsPoints: updatedPoints,
      deviceStates: nextStates,
      events,
      ...recomputeSummaryCounts(nextStates, events),
    });
  },

  triggerPavaZone: (zoneId, condition) => {
    const state = get();
    const nextStates = { ...state.deviceStates };
    const newEvents: SimulationEvent[] = [];

    const updatedPava = state.pavaZones.map((pz) => {
      if (pz.id !== zoneId) return pz;
      const zoneSpeakers = ALL_DEMO_DEVICES.filter((d) => d.system === 'pava' && d.floorId === pz.floorId);
      for (const spk of zoneSpeakers) {
        nextStates[spk.id] = {
          ...nextStates[spk.id],
          status: condition === 'Emergency Evacuation' ? 'Alarm' : condition === 'Normal' ? 'Normal' : condition === 'Comms Lost' ? 'Offline' : 'Fault',
          online: condition !== 'Comms Lost',
          alarmState: condition === 'Emergency Evacuation',
          faultState: condition === 'Fault' || condition === 'Comms Lost',
        };
      }

      if (condition === 'Emergency Evacuation') {
        newEvents.push(makeEvent({ eventType: 'PAVA_EVAC_TRIGGER', severity: 'CRITICAL', deviceId: zoneSpeakers[0]?.id || pz.id, deviceName: pz.name, system: 'pava', floorId: pz.floorId, zone: pz.zoneCode, message: `PAVA EMERGENCY VOICE EVACUATION active in ${pz.name} [DEMO].`, propagatedTo: ['BMS CCR', 'FIDS Emergency Banner'] }, 17));
      } else if (condition === 'Fault' || condition === 'Comms Lost') {
        newEvents.push(makeEvent({ eventType: 'PAVA_FAULT', severity: 'WARNING', deviceId: zoneSpeakers[0]?.id || pz.id, deviceName: pz.name, system: 'pava', floorId: pz.floorId, zone: pz.zoneCode, message: `PAVA ${condition.toUpperCase()}: ${pz.name} 100V speaker line / OMNEO network alert.`, propagatedTo: ['BMS CCR'] }, 18));
      }

      return {
        ...pz,
        condition,
        amplifierOnline: condition !== 'Comms Lost',
        speakerLineOk: condition !== 'Fault',
        activeMessage:
          condition === 'Emergency Evacuation'
            ? 'EMERGENCY VOICE ALERT PLAYING [DEMO]'
            : condition === 'Fault'
            ? 'SPEAKER LINE IMPEDANCE FAULT'
            : condition === 'Comms Lost'
            ? 'OMNEO NETWORK TIMEOUT'
            : 'Standby — Nominal Operation',
      };
    });

    const events = [...newEvents, ...state.events].slice(0, 80);
    set({
      pavaZones: updatedPava,
      deviceStates: nextStates,
      events,
      ...recomputeSummaryCounts(nextStates, events),
    });
  },

  triggerSprinklerAction: (sprinklerId, action) => {
    const state = get();
    const nextStates = { ...state.deviceStates };
    const nextLoops = { ...state.loopStatus };
    const newEvents: SimulationEvent[] = [];

    const updatedSprk = state.sprinklers.map((sp) => {
      if (sp.id !== sprinklerId) return sp;
      const mod = ALL_DEMO_DEVICES.find((d) => d.id === sp.linkedFacpModuleId);

      if (action === 'reset') {
        if (mod) nextStates[mod.id] = { ...nextStates[mod.id], status: 'Normal', alarmState: false, faultState: false, acknowledged: true };
        return { ...sp, flowSwitchActive: false, supervisoryActive: false, valveStatus: 'Open (Normal)' as const, faultState: false };
      }
      if (action === 'flow_alarm') {
        if (mod) {
          nextStates[mod.id] = { ...nextStates[mod.id], status: 'Alarm', alarmState: true, acknowledged: false };
          if (mod.loopNumber && nextLoops[mod.loopNumber]) nextLoops[mod.loopNumber] = 'Alarm';
        }
        newEvents.push(makeEvent({ eventType: 'SPRINKLER_FLOW_ALARM', severity: 'CRITICAL', deviceId: sp.linkedFacpModuleId, deviceName: sp.name, system: 'fire_alarm', floorId: sp.floorId, zone: sp.zone, message: `SPRINKLER FLOW SWITCH ALARM: Water flow detected in ${sp.name} -> Interface ${sp.linkedFacpModuleId} -> FACP.`, propagatedTo: [sp.linkedFacpModuleId, 'FACP Master', 'BMS CCR'] }, 19));
        return { ...sp, flowSwitchActive: true, pressureBar: 5.1 };
      }
      // supervisory or valve_close
      if (mod) {
        nextStates[mod.id] = { ...nextStates[mod.id], status: 'Supervisory', faultState: true, acknowledged: false };
        if (mod.loopNumber && nextLoops[mod.loopNumber] === 'Normal') nextLoops[mod.loopNumber] = 'Fault';
      }
      newEvents.push(makeEvent({ eventType: 'SPRINKLER_SUPERVISORY', severity: 'WARNING', deviceId: sp.linkedFacpModuleId, deviceName: sp.name, system: 'fire_alarm', floorId: sp.floorId, zone: sp.zone, message: `SPRINKLER SUPERVISORY SIGNAL: Isolation valve ${action === 'valve_close' ? 'closed' : 'tamper switch tripped'} on ${sp.name}.`, propagatedTo: [sp.linkedFacpModuleId, 'FACP Master', 'BMS CCR'] }, 20));
      return {
        ...sp,
        supervisoryActive: true,
        faultState: true,
        valveStatus: action === 'valve_close' ? ('Closed' as const) : ('Tamper / Throttled' as const),
      };
    });

    const events = [...newEvents, ...state.events].slice(0, 80);
    set({
      sprinklers: updatedSprk,
      deviceStates: nextStates,
      loopStatus: nextLoops,
      events,
      ...recomputeSummaryCounts(nextStates, events),
    });
  },

  applyScenario: (scenarioId) => {
    get().resetSimulation();
    if (scenarioId === 'normal_operation') {
      set({ activeScenarioId: 'normal_operation' });
      return;
    }

    const s = get();
    switch (scenarioId) {
      case 'mcp_activation':
        s.triggerFireEvent('mcp', 'FAS-L3-MCP-01');
        break;
      case 'smoke_detection':
        s.triggerFireEvent('smoke', 'FAS-L1-DET-01', 3.6);
        break;
      case 'vesda_pre_alarm':
        s.triggerVesdaAction('VESDA-NET-DEP', 'pre_alarm');
        break;
      case 'vesda_alarm':
        s.triggerVesdaAction('VESDA-NET-DEP', 'alarm');
        break;
      case 'fa_interface_event':
        s.triggerFireEvent('mcp', 'FAS-L2-MCP-01');
        s.triggerPavaZone('PAVA-Z-L2', 'Emergency Evacuation');
        break;
      case 'cctv_offline':
        s.toggleCameraOffline('CCTV-L3-PTZ-01', true);
        break;
      case 'access_denied':
        s.presentDemoCard('D-L2-CCR', 'DEMO-CARD-999');
        break;
      case 'door_held_open':
        s.triggerDoorCondition('D-L0-MTR', 'HELD_OPEN');
        break;
      case 'bms_comms_fault':
        s.toggleBmsPointComms('BMS-PT-L0-FLOW', false);
        break;
      case 'sprinkler_supervisory':
        s.triggerSprinklerAction('SPRK-L1', 'supervisory');
        break;
      case 'multiple_system_faults':
        s.triggerVesdaAction('VESDA-NET-BSMT', 'fault');
        s.toggleCameraOffline('CCTV-L1-PTZ-01', true);
        s.triggerPavaZone('PAVA-Z-L3', 'Fault');
        s.toggleBmsPointComms('BMS-PT-L0-TEMP', false);
        s.triggerDoorCondition('D-L1-OPS', 'READER_OFFLINE');
        break;
    }
    set({ activeScenarioId: scenarioId });
  },

  triggerSimulationEvent: (type, targetDeviceId) => {
    const s = get();
    switch (type) {
      case 'MCP_ALARM':
        s.triggerFireEvent('mcp', targetDeviceId);
        break;
      case 'SMOKE_ALARM':
        s.triggerFireEvent('smoke', targetDeviceId, 3.5);
        break;
      case 'HEAT_ALARM':
        s.triggerFireEvent('heat', targetDeviceId, 64.0);
        break;
      case 'VESDA_PRE_ALARM':
        s.triggerVesdaAction('VESDA-NET-DEP', 'pre_alarm');
        break;
      case 'VESDA_ALARM':
        s.triggerVesdaAction('VESDA-NET-DEP', 'alarm');
        break;
      case 'VESDA_FAULT':
        s.triggerVesdaAction('VESDA-NET-BSMT', 'fault');
        break;
      case 'CCTV_OFFLINE':
        s.toggleCameraOffline(targetDeviceId || 'CCTV-L3-PTZ-01', true);
        break;
      case 'BMS_COMMS_LOST':
        s.toggleBmsPointComms('BMS-PT-L0-FLOW', false);
        break;
      case 'PAVA_EVAC_TRIGGER':
        s.triggerPavaZone('PAVA-Z-L3', 'Emergency Evacuation');
        break;
      case 'SPRINKLER_FLOW_ALARM':
        s.triggerSprinklerAction('SPRK-L1', 'flow_alarm');
        break;
      case 'SPRINKLER_SUPERVISORY':
        s.triggerSprinklerAction('SPRK-L1', 'supervisory');
        break;
      case 'ACCESS_DENIED':
        s.presentDemoCard('D-L2-CCR', 'DEMO-CARD-999');
        break;
      case 'DOOR_HELD_OPEN':
        s.triggerDoorCondition('D-L0-MTR', 'HELD_OPEN');
        break;
      default:
        s.triggerFireEvent('offline', targetDeviceId);
        break;
    }
  },

  runSensorTest: (deviceId) => {
    const state = get();
    const dev = ALL_DEMO_DEVICES.find((d) => d.id === deviceId);
    if (!dev) return;
    const prev = state.deviceStates[deviceId];
    const nowTime = new Date().toLocaleTimeString();
    const isOnline = prev?.online ?? true;

    const nextStates = {
      ...state.deviceStates,
      [deviceId]: {
        ...prev,
        lastTestedAt: nowTime,
        lastTestResult: isOnline ? ('Passed' as const) : ('Failed' as const),
        lastUpdatedTick: state.simTick,
      },
    };

    const evt = makeEvent(
      {
        eventType: isOnline ? 'SENSOR_TEST_PASSED' : 'DEVICE_OFFLINE',
        severity: isOnline ? 'INFO' : 'WARNING',
        deviceId: dev.id,
        deviceName: dev.name,
        system: dev.system,
        floorId: dev.floorId,
        zone: dev.zone,
        message: isOnline
          ? `Sensor test performed: ${dev.name} (${dev.id}) passed diagnostic self-test.`
          : `Sensor test failed: ${dev.name} (${dev.id}) is currently disconnected.`,
        propagatedTo: [dev.panelReference, 'Control Room'],
      },
      21
    );

    const events = [evt, ...state.events].slice(0, 80);
    set({
      deviceStates: nextStates,
      events,
      lastUpdatedAt: nowTime,
      ...recomputeSummaryCounts(nextStates, events),
    });
  },

  runAllSensorsTest: () => {
    const state = get();
    const nowTime = new Date().toLocaleTimeString();
    const nextStates = { ...state.deviceStates };
    let passed = 0;
    let failed = 0;

    for (const dev of ALL_DEMO_DEVICES) {
      const prev = nextStates[dev.id];
      const ok = prev?.online ?? true;
      if (ok) passed++;
      else failed++;
      nextStates[dev.id] = {
        ...prev,
        lastTestedAt: nowTime,
        lastTestResult: ok ? 'Passed' : 'Failed',
        lastUpdatedTick: state.simTick,
      };
    }

    const evt = makeEvent(
      {
        eventType: 'SENSOR_TEST_PASSED',
        severity: failed > 0 ? 'WARNING' : 'INFO',
        deviceId: 'SYSTEM-DIAG',
        deviceName: 'All Terminal Sensors',
        system: 'fire_alarm',
        floorId: 'l2_mezzanine',
        zone: 'CCR-01',
        message: `Sensor test performed across all ${ALL_DEMO_DEVICES.length} sensors: ${passed} Passed, ${failed} Disconnected.`,
        propagatedTo: ['FACP Master', 'Control Room'],
      },
      22
    );

    const events = [evt, ...state.events].slice(0, 80);
    set({
      deviceStates: nextStates,
      events,
      lastUpdatedAt: nowTime,
      ...recomputeSummaryCounts(nextStates, events),
    });
  },

  toggleDeviceConnection: (deviceId) => {
    const state = get();
    const dev = ALL_DEMO_DEVICES.find((d) => d.id === deviceId);
    if (!dev) return;
    const prev = state.deviceStates[deviceId];
    const nextOnline = !(prev?.online ?? true);
    const nowTime = new Date().toLocaleTimeString();
    const nextLoops = { ...state.loopStatus };

    const nextStates = {
      ...state.deviceStates,
      [deviceId]: {
        ...prev,
        online: nextOnline,
        faultState: !nextOnline,
        alarmState: nextOnline ? prev?.alarmState ?? false : false,
        status: nextOnline ? ('Normal' as const) : ('Offline' as const),
        acknowledged: nextOnline,
        lastUpdatedTick: state.simTick,
      },
    };

    if (!nextOnline && dev.loopNumber && nextLoops[dev.loopNumber] === 'Normal') {
      nextLoops[dev.loopNumber] = 'Fault';
    } else if (nextOnline && dev.loopNumber && nextLoops[dev.loopNumber] === 'Fault') {
      nextLoops[dev.loopNumber] = 'Normal';
    }

    const evt = makeEvent(
      {
        eventType: nextOnline ? 'SENSOR_TEST_PASSED' : 'DEVICE_OFFLINE',
        severity: nextOnline ? 'INFO' : 'WARNING',
        deviceId: dev.id,
        deviceName: dev.name,
        system: dev.system,
        floorId: dev.floorId,
        zone: dev.zone,
        message: nextOnline
          ? `Connection restored: ${dev.name} (${dev.id}) is back online.`
          : `Connection lost: ${dev.name} (${dev.id}) stopped communicating with ${dev.panelReference}.`,
        propagatedTo: [dev.panelReference, 'Control Room'],
      },
      23
    );

    const events = [evt, ...state.events].slice(0, 80);
    set({
      deviceStates: nextStates,
      loopStatus: nextLoops,
      events,
      lastUpdatedAt: nowTime,
      ...recomputeSummaryCounts(nextStates, events),
    });
  },

  resetAlarmsWithLog: () => {
    const state = get();
    const nowTime = new Date().toLocaleTimeString();
    const resetEvt = makeEvent(
      {
        eventType: 'ALARM_RESET',
        severity: 'INFO',
        deviceId: 'FACP-MASTER',
        deviceName: 'Fire Safety Control System',
        system: 'fire_alarm',
        floorId: 'l2_mezzanine',
        zone: 'CCR-01',
        message: 'Alarm reset: All active fire, smoke, and interface alerts cleared. System returned to normal monitoring.',
        propagatedTo: ['FACP Master', 'PAVA', 'Door Access', 'Control Room'],
      },
      24
    );
    resetEvt.acknowledged = true;
    resetEvt.active = false;

    set({
      simTick: state.simTick,
      lastUpdatedAt: nowTime,
      activeScenarioId: 'normal_operation',
      events: [resetEvt, ...state.events.map((e) => ({ ...e, active: false, acknowledged: true }))].slice(0, 80),
      activeAlarmCount: 0,
      activeFaultCount: 0,
      offlineDeviceCount: 0,
      deviceStates: buildInitialDeviceStates(ALL_DEMO_DEVICES),
      vesdaRuntime: createInitialVesdaRuntime(),
      loopStatus: FIRE_ALARM_LOOPS.reduce((acc, lp) => {
        acc[lp.id] = 'Normal';
        return acc;
      }, {} as Record<string, 'Normal' | 'Alarm' | 'Fault'>),
      doors: createInitialDoors(),
      bmsPoints: createInitialBmsPoints(),
      pavaZones: createInitialPavaZones(),
      sprinklers: createInitialSprinklers(),
      specializedSystems: createInitialSpecializedSystems(),
    });
  },

  acknowledgeEvent: (eventId) => {
    set((state) => ({
      events: state.events.map((e) => (e.id === eventId ? { ...e, acknowledged: true } : e)),
    }));
  },

  clearEvent: (eventId) => {
    set((state) => {
      const nextEvents = state.events.filter((e) => e.id !== eventId);
      return {
        events: nextEvents,
        ...recomputeSummaryCounts(state.deviceStates, nextEvents),
      };
    });
  },
}));
