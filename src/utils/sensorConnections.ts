import * as THREE from 'three';
import { ELVDeviceData } from '../types/device.types';
import { FLOORS_DATA } from '../data/floors';
import { FIRE_ALARM_LOOPS } from '../data/faLoops';
import { VESDA_NETWORKS } from '../data/vesdaNetworks';
import { FloorId } from '../types/floor';

import { getAnchoredDeviceTransform } from './sensorMounting';

export interface ConnectedLink {
  target: ELVDeviceData;
  relation: 'panel' | 'loop_peer' | 'zone_peer' | 'interlock' | 'ccr_uplink';
  label: string;
  color: string;
}

export interface SensorConnectionGraph {
  source: ELVDeviceData;
  upstreamPanel: ELVDeviceData | null;
  links: ConnectedLink[];
  ccrPoint: THREE.Vector3;
}

export function getDeviceWorldPos(
  device: ELVDeviceData,
  isExploded: boolean,
  explosionMultiplier: number
): THREE.Vector3 {
  const floorIndex = FLOORS_DATA.findIndex((f) => f.id === device.floorId);
  const floor = FLOORS_DATA[floorIndex] || FLOORS_DATA[0];
  const floorY = isExploded
    ? floorIndex * 12 * explosionMultiplier
    : floor.baseElevation;

  const anchored = getAnchoredDeviceTransform(device);
  return new THREE.Vector3(
    anchored.x,
    floorY + anchored.y,
    anchored.z
  );
}

export function getFloorElevation(
  floorId: FloorId,
  isExploded: boolean,
  explosionMultiplier: number
): number {
  const floorIndex = FLOORS_DATA.findIndex((f) => f.id === floorId);
  const floor = FLOORS_DATA[floorIndex] || FLOORS_DATA[0];
  return isExploded ? floorIndex * 12 * explosionMultiplier : floor.baseElevation;
}

const PANEL_TYPES = new Set([
  'facp',
  'vesda_unit',
  'acs_controller',
  'bms_controller',
  'pava_generic_equipment',
]);

/**
 * Resolves all physical and logical ELV connections for a clicked sensor:
 * - Upstream local panel / controller / NVR
 * - Peer devices sharing the same loop, VESDA pipe, or panel/zone on that floor
 * - Emergency interlocks (fire/VESDA -> PAVA speakers & access doors in same zone)
 * - Uplink to Central Control Room (CCR-01 on Mezzanine)
 */
export function resolveSensorConnections(
  source: ELVDeviceData,
  allDevices: ELVDeviceData[],
  isExploded: boolean,
  explosionMultiplier: number
): SensorConnectionGraph {
  const links: ConnectedLink[] = [];
  const addedIds = new Set<string>([source.id]);

  // 1. Find Fire Alarm Loop peers if this device belongs to a loop
  const loop = FIRE_ALARM_LOOPS.find((l) => l.assignedDeviceIds.includes(source.id));

  // 2. Find VESDA Network peers if applicable
  const vesdaNet = VESDA_NETWORKS.find(
    (v) =>
      v.unitDeviceId === source.id ||
      v.facpInterfaceDeviceId === source.id ||
      (source.system === 'vesda' && source.floorId === v.floorId)
  );

  // 3. Find Upstream Panel / Controller
  let upstreamPanel: ELVDeviceData | null = null;
  if (loop) {
    upstreamPanel = allDevices.find((d) => d.id === loop.facpId) || null;
  } else if (vesdaNet && source.id !== vesdaNet.unitDeviceId) {
    upstreamPanel = allDevices.find((d) => d.id === vesdaNet.unitDeviceId) || null;
  } else {
    upstreamPanel =
      allDevices.find(
        (d) =>
          d.id !== source.id &&
          d.system === source.system &&
          d.floorId === source.floorId &&
          PANEL_TYPES.has(d.deviceType)
      ) ||
      allDevices.find(
        (d) =>
          d.id !== source.id &&
          d.system === source.system &&
          PANEL_TYPES.has(d.deviceType)
      ) ||
      null;
  }

  if (upstreamPanel && !addedIds.has(upstreamPanel.id)) {
    addedIds.add(upstreamPanel.id);
    links.push({
      target: upstreamPanel,
      relation: 'panel',
      label: `Panel: ${upstreamPanel.id}`,
      color: '#D97706',
    });
  }

  // 4. Loop peers (same Fire Alarm Loop on same floor / zone)
  if (loop) {
    for (const devId of loop.assignedDeviceIds) {
      if (addedIds.has(devId)) continue;
      const dev = allDevices.find((d) => d.id === devId);
      if (!dev) continue;
      addedIds.add(dev.id);
      links.push({
        target: dev,
        relation: 'loop_peer',
        label: `${loop.id} Peer`,
        color: '#EF4444',
      });
    }
  }

  // 5. Same-panel / same-zone peers on the same floor
  const samePlacePeers = allDevices.filter(
    (d) =>
      !addedIds.has(d.id) &&
      d.floorId === source.floorId &&
      (d.panelReference === source.panelReference ||
        (d.zone === source.zone && d.system === source.system))
  );
  for (const peer of samePlacePeers.slice(0, 10)) {
    addedIds.add(peer.id);
    links.push({
      target: peer,
      relation: 'zone_peer',
      label: `${peer.zone} · ${peer.system.toUpperCase()}`,
      color: '#0EA5E9',
    });
  }

  // 6. Cross-system safety interlocks in the same place (Fire/VESDA <-> PAVA & Door Access)
  if (source.system === 'fire_alarm' || source.system === 'vesda') {
    const interlocks = allDevices.filter(
      (d) =>
        !addedIds.has(d.id) &&
        d.floorId === source.floorId &&
        d.zone === source.zone &&
        (d.system === 'pava' || d.system === 'access_control')
    );
    for (const il of interlocks.slice(0, 6)) {
      addedIds.add(il.id);
      links.push({
        target: il,
        relation: 'interlock',
        label: il.system === 'pava' ? 'Evac Audio Interlock' : 'Door Release Interlock',
        color: '#F59E0B',
      });
    }
  } else {
    // Show nearby local zone sensors in the same room/zone so clicking any sensor maps its place
    const localNearby = allDevices.filter(
      (d) => !addedIds.has(d.id) && d.floorId === source.floorId && d.zone === source.zone
    );
    for (const near of localNearby.slice(0, 5)) {
      addedIds.add(near.id);
      links.push({
        target: near,
        relation: 'zone_peer',
        label: `Zone ${near.zone}`,
        color: '#10B981',
      });
    }
  }

  // Central Control Room Desk on Mezzanine (l2_mezzanine)
  const mezzElev = getFloorElevation('l2_mezzanine', isExploded, explosionMultiplier);
  const ccrPoint = new THREE.Vector3(-12, mezzElev + 2.0, -5);

  return {
    source,
    upstreamPanel,
    links,
    ccrPoint,
  };
}
