import { FloorId } from '../types/floor';

export interface RoomDoor {
  position: [number, number, number];
  width: number;
  height: number;
  rotation: number;
  label?: string;
  isAccessControlled?: boolean;
}

export interface ArchitecturalRoom {
  id: string;
  name: string;
  code: string;
  floorId: FloorId;
  bounds: {
    xMin: number;
    xMax: number;
    zMin: number;
    zMax: number;
  };
  floorHeight: number;
  floorColor: string;
  wallColor: string;
  ceilingColor: string;
  purpose: 'passenger' | 'technical' | 'control_room' | 'security' | 'commercial' | 'circulation';
  doors: RoomDoor[];
  description: string;
}

export const AIRPORT_ROOMS: ArchitecturalRoom[] = [
  // -----------------------------------------------------------------
  // LEVEL 0: BASEMENT (Elevation 0.0m, Height 4.5m)
  // -----------------------------------------------------------------
  {
    id: 'room-l0-bhs',
    name: 'Baggage Handling Sorting Hall',
    code: 'BHS-HALL',
    floorId: 'l0_basement',
    bounds: { xMin: -23, xMax: 10, zMin: -2, zMax: 15 },
    floorHeight: 4.5,
    floorColor: '#1e293b', // Industrial polished concrete
    wallColor: '#334155',
    ceilingColor: '#0f172a',
    purpose: 'technical',
    doors: [
      { position: [-6, 0, -2], width: 3.5, height: 3.0, rotation: 0, label: 'BHS SERVICE ENTRANCE' },
    ],
    description: 'High-speed baggage conveyor matrix, induction belts and tilt-tray sorters.',
  },
  {
    id: 'room-l0-mtr',
    name: 'Main Telecom Room & Data Center (MTR)',
    code: 'MTR-01',
    floorId: 'l0_basement',
    bounds: { xMin: -23, xMax: -11, zMin: -15, zMax: -3 },
    floorHeight: 4.5,
    floorColor: '#0f172a', // Anti-static server floor
    wallColor: '#1e3a5f',
    ceilingColor: '#082f49',
    purpose: 'technical',
    doors: [
      { position: [-17, 0, -3], width: 1.6, height: 2.4, rotation: 0, label: 'MTR SECURE ENTRY', isAccessControlled: true },
    ],
    description: 'Central server racks, fiber distribution frames, master FACP and core network switches.',
  },
  {
    id: 'room-l0-mep',
    name: 'MEP & Chiller Plant Room',
    code: 'MEP-01',
    floorId: 'l0_basement',
    bounds: { xMin: 11, xMax: 23, zMin: -15, zMax: 15 },
    floorHeight: 4.5,
    floorColor: '#1f2937',
    wallColor: '#374151',
    ceilingColor: '#111827',
    purpose: 'technical',
    doors: [
      { position: [11, 0, 0], width: 2.8, height: 3.0, rotation: 90, label: 'MEP CHILLER ACCESS' },
    ],
    description: 'Primary terminal chillers, water pumps, secondary VFDs and BMS DDC panels.',
  },
  {
    id: 'room-l0-corridor',
    name: 'Basement Service Backbone Corridor',
    code: 'BSMT-CORR',
    floorId: 'l0_basement',
    bounds: { xMin: -10, xMax: 10, zMin: -15, zMax: -3 },
    floorHeight: 4.5,
    floorColor: '#262e3d',
    wallColor: '#334155',
    ceilingColor: '#1e293b',
    purpose: 'circulation',
    doors: [],
    description: 'Main service corridor connecting MTR, BHS and the airside vertical elevator shafts.',
  },

  // -----------------------------------------------------------------
  // LEVEL 1: ARRIVAL CONCOURSE (Elevation 5.5m, Height 5.0m)
  // -----------------------------------------------------------------
  {
    id: 'room-l1-reclaim',
    name: 'Baggage Reclaim Concourse (6 Belts)',
    code: 'ARR-REC',
    floorId: 'l1_arrival',
    bounds: { xMin: -24, xMax: 24, zMin: 0, zMax: 16 },
    floorHeight: 5.0,
    floorColor: '#1e293b', // Polished granite terrazzo
    wallColor: '#0f2942',
    ceilingColor: '#0c1a2e',
    purpose: 'passenger',
    doors: [
      { position: [0, 0, 0], width: 8.0, height: 3.5, rotation: 0, label: 'CUSTOMS EXIT CHANNELS' },
    ],
    description: 'Arrival passenger reclaim hall with 6 flight baggage carousels and flight info screens.',
  },
  {
    id: 'room-l1-customs',
    name: 'Customs & Border Control Hall',
    code: 'ARR-CUST',
    floorId: 'l1_arrival',
    bounds: { xMin: -24, xMax: 24, zMin: -16, zMax: -1 },
    floorHeight: 5.0,
    floorColor: '#172554',
    wallColor: '#1e3a8a',
    ceilingColor: '#0f172a',
    purpose: 'security',
    doors: [
      { position: [-12, 0, -16], width: 2.2, height: 2.6, rotation: 0, label: 'STAFF BORDER POST', isAccessControlled: true },
    ],
    description: 'Immigration desks, e-Visa biometric scanners, customs declarations and exit greeting lobby.',
  },

  // -----------------------------------------------------------------
  // LEVEL 2: MEZZANINE (Elevation 11.5m, Height 4.2m)
  // -----------------------------------------------------------------
  {
    id: 'room-l2-control-room',
    name: 'Central Airport Control Room (CCR & BMS)',
    code: 'CCR-01',
    floorId: 'l2_mezzanine',
    bounds: { xMin: -21, xMax: -3, zMin: -12, zMax: 1 },
    floorHeight: 4.2,
    floorColor: '#081c30', // High-tech operator floor
    wallColor: '#0f385c',
    ceilingColor: '#041324',
    purpose: 'control_room',
    doors: [
      { position: [-3, 0, -5], width: 1.8, height: 2.4, rotation: 90, label: 'CCR SECURE ENTRY', isAccessControlled: true },
    ],
    description: 'Command and control hub: Central BMS workstation, multi-screen video wall, CCTV surveillance consoles, and emergency PAVA desk.',
  },
  {
    id: 'room-l2-aoc',
    name: 'Airline Operations Center (AOC)',
    code: 'MEZ-AOC',
    floorId: 'l2_mezzanine',
    bounds: { xMin: 2, xMax: 21, zMin: -12, zMax: 1 },
    floorHeight: 4.2,
    floorColor: '#1e293b',
    wallColor: '#2e384d',
    ceilingColor: '#131b2e',
    purpose: 'technical',
    doors: [
      { position: [2, 0, -5], width: 1.8, height: 2.4, rotation: 90, label: 'AOC STATION ENTRY', isAccessControlled: true },
    ],
    description: 'Flight dispatch offices, station manager suites, crew briefing and intermediate telecom closets.',
  },
  {
    id: 'room-l2-transit',
    name: 'International Transit Security Corridor',
    code: 'MEZ-TRANSIT',
    floorId: 'l2_mezzanine',
    bounds: { xMin: -21, xMax: 21, zMin: 2, zMax: 12 },
    floorHeight: 4.2,
    floorColor: '#1e293b',
    wallColor: '#3b4252',
    ceilingColor: '#1e2538',
    purpose: 'passenger',
    doors: [],
    description: 'Glazed balustrade corridor overlooking the arrival hall for transiting passengers.',
  },

  // -----------------------------------------------------------------
  // LEVEL 3: DEPARTURE CONCOURSE (Elevation 17.0m, Height 6.0m)
  // -----------------------------------------------------------------
  {
    id: 'room-l3-checkin',
    name: 'Check-In Hall (64 Counters & Self Bag Drop)',
    code: 'DEP-CHK',
    floorId: 'l3_departure',
    bounds: { xMin: -26, xMax: 26, zMin: -17, zMax: -2 },
    floorHeight: 6.0,
    floorColor: '#1e293b', // Polished porcelain airport tile
    wallColor: '#164e63',
    ceilingColor: '#083344',
    purpose: 'passenger',
    doors: [
      { position: [0, 0, -2], width: 10.0, height: 4.0, rotation: 0, label: 'SECURITY SHA SCREENING PORTAL' },
    ],
    description: 'Double-height vaulted hall with 4 check-in islands, digital FIDS video walls and DigiYatra biometric e-gates.',
  },
  {
    id: 'room-l3-sha',
    name: 'Security Hold Area (SHA Screening 16 Lanes)',
    code: 'DEP-SHA',
    floorId: 'l3_departure',
    bounds: { xMin: -26, xMax: 26, zMin: -1, zMax: 7 },
    floorHeight: 6.0,
    floorColor: '#152538',
    wallColor: '#1e3852',
    ceilingColor: '#0a1d2e',
    purpose: 'security',
    doors: [
      { position: [0, 0, 7], width: 12.0, height: 4.0, rotation: 0, label: 'PROMENADE & GATES ENTRANCE' },
    ],
    description: '16 ATRS automated tray return X-ray lanes, passenger body scanners and security supervision post.',
  },
  {
    id: 'room-l3-gates',
    name: 'Boarding Gate Piers & Duty Free Promenade',
    code: 'DEP-GATES',
    floorId: 'l3_departure',
    bounds: { xMin: -26, xMax: 26, zMin: 8, zMax: 17 },
    floorHeight: 6.0,
    floorColor: '#1e293b',
    wallColor: '#0e7490',
    ceilingColor: '#164e63',
    purpose: 'passenger',
    doors: [],
    description: 'Passenger retail concessions, food court and passenger departure boarding gate lounges (Gates 21-32).',
  },

  // -----------------------------------------------------------------
  // LEVEL 4: CIP LOUNGE (Elevation 24.5m, Height 4.5m)
  // -----------------------------------------------------------------
  {
    id: 'room-l4-maharajah',
    name: 'Maharajah State & VIP Protocol Suite',
    code: 'CIP-VIP',
    floorId: 'l4_cip_lounge',
    bounds: { xMin: -18, xMax: -1, zMin: -11, zMax: 11 },
    floorHeight: 4.5,
    floorColor: '#2a2415', // Premium hardwood & acoustic carpet
    wallColor: '#453518',
    ceilingColor: '#1f190d',
    purpose: 'passenger',
    doors: [
      { position: [-1, 0, 0], width: 2.0, height: 2.6, rotation: 90, label: 'VIP SUITE ENTRANCE', isAccessControlled: true },
    ],
    description: 'Dedicated dignitary reception suites, private conference rooms and executive meeting facilities.',
  },
  {
    id: 'room-l4-lounge',
    name: 'First & Business Class Lounge with Apron Terrace',
    code: 'CIP-LOUNGE',
    floorId: 'l4_cip_lounge',
    bounds: { xMin: 1, xMax: 18, zMin: -11, zMax: 11 },
    floorHeight: 4.5,
    floorColor: '#1e293b',
    wallColor: '#383020',
    ceilingColor: '#19150b',
    purpose: 'passenger',
    doors: [],
    description: 'Buffet dining, quiet relaxation zones, workstation pods and glazed panoramic airfield observation deck.',
  },
];
