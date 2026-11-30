export type FloorId = 'l0_basement' | 'l1_arrival' | 'l2_mezzanine' | 'l3_departure' | 'l4_cip_lounge';

export interface FloorZone {
  id: string;
  name: string;
  code: string;
  color: string;
  areaSqMeters: number;
}

export interface FloorData {
  id: FloorId;
  levelNumber: number;
  code: string;
  name: string;
  subtitle: string;
  description: string;
  baseElevation: number; // In meters or scene units (assembled elevation)
  height: number;        // Height of floor slab to ceiling in meters
  dimensions: {
    width: number;       // X-axis size
    length: number;      // Z-axis size
  };
  areaSqMeters: number;
  color: string;
  accentColor: string;
  zones: FloorZone[];
  // Engineering properties
  structuralType: string;
  ceilingClearance: string;
  targetElvRacks: number;
  plannedDevices: number;
  installedDevices: number;
  commissionedDevices: number;
}
