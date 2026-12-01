export type FloorId = 'l0_basement' | 'l1_arrival' | 'l2_mezzanine' | 'l3_departure' | 'l4_cip_lounge';

export interface FloorZone {
  id: string;
  name: string;
  code: string;
  color: string;
  conceptualRole: string;
}

export interface FloorData {
  id: FloorId;
  levelNumber: number;
  code: string;
  name: string;
  subtitle: string;
  description: string;
  baseElevation: number; // Conceptual 3D scene vertical stack offset
  height: number;        // Conceptual 3D scene slab-to-ceiling height
  dimensions: {
    width: number;       // Conceptual 3D X-axis footprint units
    length: number;      // Conceptual 3D Z-axis footprint units
  };
  conceptualLabel: string;
  color: string;
  accentColor: string;
  zones: FloorZone[];
  structuralType: string;
  ceilingClearance: string;
  targetElvRacks: number;
}

export const T3_GROSS_AREA_REFERENCE = {
  overallSqMeters: 86135,
  label: '~86,135 m² (Reported Overall T3 Integrated Terminal Gross Area Reference)',
  disclaimer:
    'CONCEPTUAL DEMO MODEL — Gross terminal area (~86,135 m²) is used solely as a public overall reference and is not divided across levels or used as exact architectural floorplate dimensions.',
};
