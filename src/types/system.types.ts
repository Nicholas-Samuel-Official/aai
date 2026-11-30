export type ELVSystemId =
  | 'fire_alarm'
  | 'vesda'
  | 'pava'
  | 'cctv'
  | 'access_control'
  | 'bms';

export interface ELVSystemMeta {
  id: ELVSystemId;
  name: string;
  shortCode: string;
  color: string;
  accentColor: string;
  description: string;
  iconName: string;
  defaultMountingType: string;
}

export interface ProjectFireAlarmConfig {
  referenceRadiusMeters: number;       // default 3.0m
  ceilingHeightThresholdMeters: number;// default 3.0m
  vesdaRequiredAboveThreshold: boolean;// default true
  designNotes: string;
}
