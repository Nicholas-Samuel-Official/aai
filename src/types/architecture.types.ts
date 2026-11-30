export type SystemNodeType =
  | 'field_system'
  | 'control_room'
  | 'alcr'
  | 'dlcr'
  | 'datacenter'
  | 'third_party_airport';

export type SignalType = 'Alarm' | 'Fault' | 'Supervisory' | 'Status' | 'Control';

export interface ArchitectureNode {
  id: string;
  name: string;
  shortCode: string;
  tier: 'field' | 'ccr' | 'alcr' | 'dlcr' | 'dc' | 'specialized';
  type: SystemNodeType;
  location: string;
  ipSubnet?: string;
  description: string;
  status: 'Online' | 'Warning' | 'Alarm' | 'Offline';
}

export interface SystemInterfaceLink {
  id: string;
  sourceNodeId: string;
  targetNodeId: string;
  protocol: string;                  // e.g., 'BACnet/IP', 'Modbus TCP', 'Dry Contact Relay', 'EN54 Voltage Trigger'
  signalTypes: SignalType[];
  direction: 'unidirectional' | 'bidirectional';
  description: string;
  status: 'Active' | 'Simulated Alert' | 'Fault';
}
