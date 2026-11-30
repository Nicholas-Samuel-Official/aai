import { VesdaNetwork } from '../types/vesda.types';

export const VESDA_NETWORKS: VesdaNetwork[] = [
  {
    id: 'VESDA-NET-DEP',
    name: 'Departure High-Ceiling Vault Aspirating Network',
    unitDeviceId: 'VES-L3-UNIT-01',
    floorId: 'l3_departure',
    zone: 'DEP-CHK',
    facpInterfaceDeviceId: 'VES-L3-MOD-01',
    loopId: 'LOOP-04',
    addressOnLoop: '015',
    aspiratingFlowLpm: 48.5,
    transitTimeSeconds: 42.0,
    maxTransitTimeAllowedSeconds: 60.0,
    status: 'Normal',
    pipeSegments: [
      // Main feeder pipe from unit up to ceiling truss
      { id: 'p-dep-1', startPoint: [-22, 1.8, -8], endPoint: [-22, 5.7, -8], diameterMm: 25 },
      // Horizontal trunk across check-in ceiling
      { id: 'p-dep-2', startPoint: [-22, 5.7, -8], endPoint: [18, 5.7, -8], diameterMm: 25 },
      // Branch line A over check-in islands
      { id: 'p-dep-3', startPoint: [-10, 5.7, -8], endPoint: [-10, 5.7, 4], diameterMm: 20 },
      // Branch line B over security screening
      { id: 'p-dep-4', startPoint: [8, 5.7, -8], endPoint: [8, 5.7, 4], diameterMm: 20 },
    ],
    samplingPoints: [
      { id: 'sp-dep-1', code: 'SP-D1', position: [-18, 5.5, -8], holeDiameterMm: 3.2, sensitivityPercentObsPerM: 0.08, flowRateLpm: 6.2 },
      { id: 'sp-dep-2', code: 'SP-D2', position: [-4, 5.5, -8], holeDiameterMm: 3.2, sensitivityPercentObsPerM: 0.08, flowRateLpm: 6.1 },
      { id: 'sp-dep-3', code: 'SP-D3', position: [14, 5.5, -8], holeDiameterMm: 3.4, sensitivityPercentObsPerM: 0.08, flowRateLpm: 6.0 },
      { id: 'sp-dep-4', code: 'SP-D4', position: [-10, 5.5, 0], holeDiameterMm: 3.2, sensitivityPercentObsPerM: 0.08, flowRateLpm: 6.1 },
      { id: 'sp-dep-5', code: 'SP-D5', position: [8, 5.5, 0], holeDiameterMm: 3.4, sensitivityPercentObsPerM: 0.08, flowRateLpm: 5.9 },
    ],
  },
  {
    id: 'VESDA-NET-BSMT',
    name: 'Basement BHS Conveyor Trench Aspirating Network',
    unitDeviceId: 'VES-L0-UNIT-01',
    floorId: 'l0_basement',
    zone: 'BHS-01',
    facpInterfaceDeviceId: 'VES-L0-MOD-01',
    loopId: 'LOOP-01',
    addressOnLoop: '028',
    aspiratingFlowLpm: 52.0,
    transitTimeSeconds: 38.5,
    maxTransitTimeAllowedSeconds: 60.0,
    status: 'Normal',
    pipeSegments: [
      { id: 'p-bsmt-1', startPoint: [12, 1.6, -11], endPoint: [12, 4.2, -11], diameterMm: 25 },
      { id: 'p-bsmt-2', startPoint: [12, 4.2, -11], endPoint: [-18, 4.2, -11], diameterMm: 25 },
      { id: 'p-bsmt-3', startPoint: [-8, 4.2, -11], endPoint: [-8, 4.2, 10], diameterMm: 20 },
      { id: 'p-bsmt-4', startPoint: [4, 4.2, -11], endPoint: [4, 4.2, 10], diameterMm: 20 },
    ],
    samplingPoints: [
      { id: 'sp-b1', code: 'SP-B1', position: [6, 4.0, -11], holeDiameterMm: 3.2, sensitivityPercentObsPerM: 0.06, flowRateLpm: 6.5 },
      { id: 'sp-b2', code: 'SP-B2', position: [-12, 4.0, -11], holeDiameterMm: 3.4, sensitivityPercentObsPerM: 0.06, flowRateLpm: 6.4 },
      { id: 'sp-b3', code: 'SP-B3', position: [-8, 4.0, 4], holeDiameterMm: 3.2, sensitivityPercentObsPerM: 0.06, flowRateLpm: 6.3 },
      { id: 'sp-b4', code: 'SP-B4', position: [4, 4.0, 4], holeDiameterMm: 3.4, sensitivityPercentObsPerM: 0.06, flowRateLpm: 6.1 },
    ],
  },
];
