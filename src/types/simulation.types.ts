import { ELVSystemId } from './system.types';
import { FloorId } from './floor';

export type EventSeverity = 'CRITICAL' | 'WARNING' | 'INFO';

export type SimulationEventType =
  | 'MCP_ALARM'
  | 'SMOKE_ALARM'
  | 'HEAT_ALARM'
  | 'VESDA_PRE_ALARM'
  | 'VESDA_ALARM'
  | 'VESDA_FAULT'
  | 'FA_INTERFACE_EVENT'
  | 'CCTV_OFFLINE'
  | 'ACCESS_GRANTED'
  | 'ACCESS_DENIED'
  | 'DOOR_HELD_OPEN'
  | 'DOOR_FORCED_OPEN'
  | 'ACS_READER_OFFLINE'
  | 'ACS_CONTROLLER_FAULT'
  | 'BMS_COMMS_LOST'
  | 'BMS_THRESHOLD_ALARM'
  | 'PAVA_EVAC_TRIGGER'
  | 'PAVA_FAULT'
  | 'SPRINKLER_FLOW_ALARM'
  | 'SPRINKLER_SUPERVISORY'
  | 'DEVICE_OFFLINE'
  | 'SENSOR_TEST_PASSED'
  | 'ALARM_RESET';

export type DeviceOperationalStatus = 'Normal' | 'Pre-Alarm' | 'Alarm' | 'Fault' | 'Offline' | 'Supervisory';

export interface DeviceRuntimeState {
  deviceId: string;
  status: DeviceOperationalStatus;
  online: boolean;
  readingValue?: number;
  readingUnit?: string;
  alarmState: boolean;
  faultState: boolean;
  acknowledged: boolean;
  lastUpdatedTick: number;
  lastTestedAt?: string;
  lastTestResult?: 'Passed' | 'Failed';
  // PTZ specific
  panDeg?: number;
  tiltDeg?: number;
  zoomLevel?: number;
  // Fire specific
  smokeObscuration?: number; // % obs/m
  temperatureC?: number;     // Celsius
  // VESDA specific
  airflowLpm?: number;
}

export interface SimulationEvent {
  id: string;
  timestamp: string;
  eventType: SimulationEventType;
  severity: EventSeverity;
  deviceId: string;
  deviceName: string;
  system: ELVSystemId | 'sprinkler';
  floorId: FloorId;
  zone: string;
  message: string;
  propagatedTo?: string[];
  acknowledged: boolean;
  active: boolean;
}

export type ScenarioPresetId =
  | 'normal_operation'
  | 'mcp_activation'
  | 'smoke_detection'
  | 'vesda_pre_alarm'
  | 'vesda_alarm'
  | 'fa_interface_event'
  | 'cctv_offline'
  | 'access_denied'
  | 'door_held_open'
  | 'bms_comms_fault'
  | 'sprinkler_supervisory'
  | 'multiple_system_faults';

export interface FireThresholdConfig {
  smokePreAlarmObsPerM: number;   // e.g. 1.2 %/m (DEMO)
  smokeAlarmObsPerM: number;      // e.g. 2.5 %/m (DEMO)
  heatAlarmTempC: number;         // e.g. 58 °C (DEMO)
  vesdaAlertObsPerM: number;      // e.g. 0.04 %/m (DEMO)
  vesdaFire1ObsPerM: number;      // e.g. 0.08 %/m (DEMO)
  vesdaMinFlowLpm: number;        // e.g. 38 L/min (DEMO)
}

export type DoorPhysicalState = 'Closed & Locked' | 'Unlocked (Granted)' | 'Held Open' | 'Forced Open' | 'Emergency Released';

export interface DemoDoorState {
  doorId: string;
  name: string;
  floorId: FloorId;
  zone: string;
  readerDeviceId: string;
  controllerDeviceId: string;
  lockDeviceId: string;
  position: [number, number, number];
  rotationDeg: number;
  physicalState: DoorPhysicalState;
  readerOnline: boolean;
  controllerOnline: boolean;
  requiredClearance: 'Public' | 'Staff' | 'Airside' | 'CCR-Admin' | 'Executive';
  lastCardName?: string;
  lastOutcome?: 'GRANTED' | 'DENIED' | 'HELD_OPEN' | 'FORCED' | 'FAULT';
  lastEventTime?: string;
}

export interface DemoCardProfile {
  cardId: string;
  holderName: string;
  role: string;
  department: string;
  clearance: 'Staff' | 'Airside' | 'CCR-Admin' | 'Executive' | 'Visitor-Expired';
  allowedDoorIds: string[];
  active: boolean;
}

export interface BmsPointState {
  id: string;
  deviceId: string;
  name: string;
  floorId: FloorId;
  zone: string;
  category: 'Temperature' | 'Humidity' | 'Air Quality (CO2)' | 'Chilled Water Flow' | 'AHU Fan Status';
  value: number;
  unit: string;
  minNormal: number;
  maxNormal: number;
  warningThreshold: number;
  alarmThreshold: number;
  manualOverride: number | null;
  commOnline: boolean;
  history: number[];
}

export interface PavaZoneState {
  id: string;
  name: string;
  floorId: FloorId;
  zoneCode: string;
  condition: 'Normal' | 'Emergency Evacuation' | 'Fault' | 'Comms Lost';
  amplifierOnline: boolean;
  speakerLineOk: boolean;
  activeMessage: string;
}

export interface SprinklerInterfaceState {
  id: string;
  name: string;
  floorId: FloorId;
  zone: string;
  linkedFacpModuleId: string;
  flowSwitchActive: boolean;
  supervisoryActive: boolean;
  valveStatus: 'Open (Normal)' | 'Tamper / Throttled' | 'Closed';
  pressureBar: number;
  faultState: boolean;
}

export interface SpecializedAirportSystemState {
  id: 'ATRS' | 'XRAY' | 'PFMS' | 'PFS' | 'FIDS';
  name: string;
  floorId: FloorId;
  zone: string;
  status: 'Online' | 'Degraded' | 'Alarm' | 'Fault';
  activeUnits: number;
  totalUnits: number;
  metricLabel: string;
  metricValue: string;
}
