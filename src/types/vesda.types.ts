import { FloorId } from './floor';

export interface SamplingPoint {
  id: string;
  code: string;
  position: [number, number, number]; // Local coordinates relative to floor
  holeDiameterMm: number;
  sensitivityPercentObsPerM: number;
  flowRateLpm: number;
}

export interface PipeSegment {
  id: string;
  startPoint: [number, number, number];
  endPoint: [number, number, number];
  diameterMm: number;
}

export interface VesdaNetwork {
  id: string;
  name: string;
  unitDeviceId: string;               // ID of the VESDA Unit
  floorId: FloorId;
  zone: string;
  facpInterfaceDeviceId: string;      // Addressable loop interface module on FACP
  loopId: string;                     // Loop ID it interfaces with
  addressOnLoop: string;              // Address on fire alarm loop
  pipeSegments: PipeSegment[];
  samplingPoints: SamplingPoint[];
  aspiratingFlowLpm: number;
  transitTimeSeconds: number;
  maxTransitTimeAllowedSeconds: number; // typically 60s
  status: 'Normal' | 'Alert' | 'Action' | 'Fire1' | 'Fault';
  faultReason?: string;
}
