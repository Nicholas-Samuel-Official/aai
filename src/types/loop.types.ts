import { FloorId } from './floor';

export interface FireAlarmLoop {
  id: string;
  name: string;
  facpId: string;
  facpName: string;
  floorId: FloorId;
  maxCapacity: number;                // Standard project limit: 256
  planningThresholdPercent: number;   // Project planning utilization: 80%
  color: string;
  assignedDeviceIds: string[];        // Device IDs in logical loop sequence
  description: string;
  status: 'Normal' | 'Alarm' | 'Fault';
}

export interface LoopCalculationResult {
  maxCapacity: number;
  allocatedCount: number;
  remainingCapacity: number;
  utilisationPercent: number;
  planningLimitCount: number;
  isOverPlanningThreshold: boolean;
  isOverCapacity: boolean;
}
