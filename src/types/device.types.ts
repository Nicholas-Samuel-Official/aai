import { FloorId } from './floor';
import { ELVSystemId } from './system.types';

export type InstallationStatus =
  | 'Not Installed'
  | 'Installed'
  | 'Connected'
  | 'Tested'
  | 'Commissioned';

export type MountingType =
  | 'Ceiling'
  | 'Wall'
  | 'Floor/Rack'
  | 'Pole/Pendant';

export interface DeviceTypeDefinition {
  id: string;
  system: ELVSystemId;
  name: string;
  category: string;
  symbolShape: 'box' | 'cylinder' | 'cone' | 'sphere' | 'pyramid' | 'wedge' | 'compound';
  defaultMountingType: MountingType;
  defaultMountingHeight: number; // In meters
  isConfigurableCategory?: boolean;
}

export interface ELVDeviceData {
  id: string;
  name: string;
  system: ELVSystemId;
  deviceType: string;
  floorId: FloorId;
  zone: string;
  location: string;
  position: {
    x: number;
    y: number; // elevation offset relative to floor slab
    z: number;
  };
  rotation?: number; // Y-axis rotation in degrees
  mountingType: MountingType;
  mountingHeight: number;
  manufacturer: string;
  model: string;
  serialNumber: string;
  panelReference: string;
  loopNumber: string;
  deviceAddress: string;
  installationStatus: InstallationStatus;
  testingStatus: string;
  commissioningStatus: string;
  drawingReference: string;
  remarks: string;
  dataSource: 'DEMO' | 'MANUAL_ENTRY' | 'IMPORTED_JSON' | 'IMPORTED_CSV';
  createdAt?: string;
  updatedAt?: string;
}
