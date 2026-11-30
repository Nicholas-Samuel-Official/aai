export type ElvSubsystemId = 
  | 'cctv'
  | 'access_control'
  | 'fire_alarm'
  | 'pava'
  | 'fids'
  | 'structured_cabling'
  | 'bms'
  | 'wifi';

export interface ElvSubsystem {
  id: ElvSubsystemId;
  name: string;
  code: string;
  description: string;
  iconName: string;
  color: string;
  totalDevices: number;
  installedCount: number;
  commissionedPercent: number;
  isActive: boolean;
}

export interface ElvDevicePlaceholder {
  id: string;
  name: string;
  tag: string;
  subsystemId: ElvSubsystemId;
  floorId: string;
  zone: string;
  status: 'planned' | 'procured' | 'installed' | 'commissioned' | 'fault';
  ipAddress?: string;
  switchPort?: string;
  specNotes: string;
}
