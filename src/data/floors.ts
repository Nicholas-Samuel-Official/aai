import { FloorData } from '../types/floor';

/**
 * CONCEPTUAL DEMO MODEL — MAA Chennai Airport Terminal 3 (Phase 2)
 * Five project levels representing passenger-facing and generic service spaces.
 * Note: 3D scene dimensions are conceptual layout units for visualization, NOT exact architectural survey dimensions.
 */
export const FLOORS_DATA: FloorData[] = [
  {
    id: 'l0_basement',
    levelNumber: 1,
    code: 'L0-BSMT',
    name: 'Basement',
    subtitle: 'Generic Service & Technical Backbone (Demo)',
    description:
      'Conceptual service level housing demo Baggage Handling Systems (BHS), MEP plant equipment, Main Telecom Room (MTR), and generic service corridors.',
    baseElevation: 0,
    height: 4.5,
    dimensions: {
      width: 50,
      length: 34,
    },
    conceptualLabel: 'Conceptual Demo Level 1',
    color: '#0284c7',
    accentColor: '#38bdf8',
    zones: [
      { id: 'z-bhs', name: 'Baggage Handling System Zone', code: 'BHS-01', color: '#0ea5e9', conceptualRole: 'Generic Service Area' },
      { id: 'z-mtr', name: 'Main Telecom & Equipment Room', code: 'MTR-01', color: '#06b6d4', conceptualRole: 'Technical Demo Space' },
      { id: 'z-mep', name: 'MEP & HVAC Plant Room', code: 'MEP-01', color: '#64748b', conceptualRole: 'Technical Demo Space' },
      { id: 'z-svc', name: 'Service Circulation Spine', code: 'SVC-01', color: '#f59e0b', conceptualRole: 'Generic Service Area' },
    ],
    structuralType: 'Conceptual Reinforced Service Deck',
    ceilingClearance: 'Conceptual Technical Open Grid',
    targetElvRacks: 18,
  },
  {
    id: 'l1_arrival',
    levelNumber: 2,
    code: 'L1-ARR',
    name: 'Arrival',
    subtitle: 'Arrival Concourse, Reclaim & Intermodal Lobby (Demo)',
    description:
      'Conceptual arrival concourse featuring passenger circulation, baggage reclaim belts, customs concourse channels, and public greeting lobby.',
    baseElevation: 5.5,
    height: 5.0,
    dimensions: {
      width: 52,
      length: 34,
    },
    conceptualLabel: 'Conceptual Demo Level 2',
    color: '#0d9488',
    accentColor: '#2dd4bf',
    zones: [
      { id: 'z-reclaim', name: 'Baggage Reclaim Concourse', code: 'ARR-REC', color: '#14b8a6', conceptualRole: 'Passenger Circulation' },
      { id: 'z-customs', name: 'Arrival Processing Hall', code: 'ARR-CUST', color: '#06b6d4', conceptualRole: 'Passenger Processing' },
      { id: 'z-lobby', name: 'Arrival Greeting Concourse', code: 'ARR-LOBBY', color: '#3b82f6', conceptualRole: 'Passenger Facilities' },
      { id: 'z-service', name: 'Operations Support Post', code: 'ARR-OPS', color: '#6366f1', conceptualRole: 'Generic Service Area' },
    ],
    structuralType: 'Conceptual Long-Span Concourse Slab',
    ceilingClearance: 'Conceptual Acoustic Baffle Matrix',
    targetElvRacks: 14,
  },
  {
    id: 'l2_mezzanine',
    levelNumber: 3,
    code: 'L2-MEZZ',
    name: 'Mezzanine',
    subtitle: 'Operations Gallery & BMS Control Room (Demo)',
    description:
      'Conceptual mezzanine gallery housing the Central BMS Control Room (CCR), passenger transit corridor, airline operations offices, and telecom distribution.',
    baseElevation: 11.5,
    height: 4.2,
    dimensions: {
      width: 46,
      length: 28,
    },
    conceptualLabel: 'Conceptual Demo Level 3',
    color: '#6366f1',
    accentColor: '#818cf8',
    zones: [
      { id: 'z-ccr', name: 'BMS Central Control Room', code: 'CCR-01', color: '#00f2fe', conceptualRole: 'Control & Monitoring Hub' },
      { id: 'z-transfer', name: 'Passenger Transit Gallery', code: 'MEZ-TRANSIT', color: '#818cf8', conceptualRole: 'Passenger Circulation' },
      { id: 'z-ops', name: 'Airline Operations Suite', code: 'MEZ-AOC', color: '#a855f7', conceptualRole: 'Generic Service Area' },
      { id: 'z-ser', name: 'Telecom Distribution Closet', code: 'MEZ-TR3', color: '#2dd4bf', conceptualRole: 'Technical Demo Space' },
    ],
    structuralType: 'Conceptual Mezzanine Steel Deck',
    ceilingClearance: 'Conceptual Linear Metal Ceiling',
    targetElvRacks: 10,
  },
  {
    id: 'l3_departure',
    levelNumber: 4,
    code: 'L3-DEP',
    name: 'Departure',
    subtitle: 'Check-In Hall, Concourse & Gate Piers (Demo)',
    description:
      'Conceptual departure concourse with check-in islands, passenger screening lanes, commercial promenade, and boarding gate seating lounges.',
    baseElevation: 17.0,
    height: 6.0,
    dimensions: {
      width: 56,
      length: 36,
    },
    conceptualLabel: 'Conceptual Demo Level 4',
    color: '#06b6d4',
    accentColor: '#22d3ee',
    zones: [
      { id: 'z-checkin', name: 'Check-In Concourse Islands', code: 'DEP-CHK', color: '#00f2fe', conceptualRole: 'Check-In Area' },
      { id: 'z-sha', name: 'Passenger Screening Lanes', code: 'DEP-SHA', color: '#38bdf8', conceptualRole: 'Departure Concourse' },
      { id: 'z-gates', name: 'Boarding Gate Concourse', code: 'DEP-GATE', color: '#0284c7', conceptualRole: 'Departure Concourse' },
      { id: 'z-retail', name: 'Commercial & Retail Facilities', code: 'DEP-RET', color: '#f59e0b', conceptualRole: 'Commercial & Facilities' },
    ],
    structuralType: 'Conceptual Vaulted Concourse Roof Span',
    ceilingClearance: 'Conceptual High-Volume Vault (VESDA Zone)',
    targetElvRacks: 22,
  },
  {
    id: 'l4_cip_lounge',
    levelNumber: 5,
    code: 'L4-CIP',
    name: 'CIP Lounge',
    subtitle: 'Executive Lounge Seating & Observation Deck (Demo)',
    description:
      'Conceptual upper-level lounge featuring executive seating pods, dining facilities, private suites, and glazed apron observation terrace.',
    baseElevation: 24.5,
    height: 4.5,
    dimensions: {
      width: 40,
      length: 26,
    },
    conceptualLabel: 'Conceptual Demo Level 5',
    color: '#f59e0b',
    accentColor: '#fbbf24',
    zones: [
      { id: 'z-vip', name: 'VIP Reception Suite', code: 'CIP-VIP', color: '#fbbf24', conceptualRole: 'Lounge Seating' },
      { id: 'z-lounge', name: 'Executive Lounge Seating', code: 'CIP-LOUNGE', color: '#f59e0b', conceptualRole: 'Lounge Seating' },
      { id: 'z-terrace', name: 'Observation Promenade', code: 'CIP-DECK', color: '#38bdf8', conceptualRole: 'Commercial & Facilities' },
      { id: 'z-av', name: 'Lounge Service & AV Rack', code: 'CIP-AV', color: '#10b981', conceptualRole: 'Generic Service Area' },
    ],
    structuralType: 'Conceptual Glazed Mezzanine Canopy',
    ceilingClearance: 'Conceptual Acoustic Louver Ceiling',
    targetElvRacks: 8,
  },
];
