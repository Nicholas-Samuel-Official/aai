import { ELVSystemId } from './system.types';
import { FloorId } from './floor';

export type EventSeverity = 'CRITICAL' | 'WARNING' | 'INFO';
export type SimulationEventType =
  | 'MCP_ALARM'
  | 'SMOKE_ALARM'
  | 'VESDA_ALARM'
  | 'VESDA_FAULT'
  | 'CCTV_OFFLINE'
  | 'BMS_COMMS_LOST'
  | 'PAVA_EVAC_TRIGGER'
  | 'SPRINKLER_FLOW_ALARM';

export interface SimulationEvent {
  id: string;
  timestamp: string;
  eventType: SimulationEventType;
  severity: EventSeverity;
  deviceId: string;
  deviceName: string;
  system: ELVSystemId;
  floorId: FloorId;
  zone: string;
  message: string;
  acknowledged: boolean;
  active: boolean;
}
