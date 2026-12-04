import React, { useLayoutEffect, useMemo, useRef } from 'react';
import { ThreeEvent, useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { ELVDeviceData } from '../../types/device.types';
import { ELV_SYSTEMS_LIST } from '../../data/systems';
import { useSimulationStore } from '../../store/useSimulationStore';
import {
  UNIT_BOX_GEO,
  UNIT_CONE_GEO,
  UNIT_CYLINDER_GEO,
  UNIT_RING_GEO,
  UNIT_SPHERE_GEO,
  SHARED_MATERIALS,
} from '../../utils/threeCache';
import { getAnchoredDeviceTransform } from '../../utils/sensorMounting';

type ArchetypeKey = 'box' | 'cylinder' | 'cone' | 'sphere';

interface InstancedELVDevicesProps {
  devices: ELVDeviceData[];
  selectedDeviceId: string | null;
  hoveredDeviceId: string | null;
  isFloorDimmed: boolean;
  onSelectDevice: (device: ELVDeviceData) => void;
  onHoverDevice: (deviceId: string | null) => void;
}

const SYSTEM_COLOR_MAP: Record<string, string> = ELV_SYSTEMS_LIST.reduce((acc, s) => {
  acc[s.id] = s.color;
  return acc;
}, {} as Record<string, string>);

function getArchetype(device: ELVDeviceData): {
  key: ArchetypeKey;
  scale: [number, number, number];
} {
  switch (device.deviceType) {
    case 'facp':
      return { key: 'box', scale: [0.95, 1.45, 0.35] };
    case 'mcp':
      return { key: 'box', scale: [0.48, 0.48, 0.22] };
    case 'vesda_unit':
      return { key: 'box', scale: [0.85, 1.2, 0.38] };
    case 'acs_controller':
      return { key: 'box', scale: [0.85, 1.0, 0.3] };
    case 'acs_reader':
      return { key: 'box', scale: [0.36, 0.65, 0.16] };
    case 'acs_door_device':
      return { key: 'box', scale: [0.58, 0.2, 0.18] };
    case 'bms_controller':
      return { key: 'box', scale: [0.9, 0.75, 0.34] };
    case 'pava_wall_speaker':
      return { key: 'box', scale: [0.55, 0.72, 0.32] };
    case 'pava_generic_equipment':
      return { key: 'box', scale: [0.78, 0.55, 0.3] };
    case 'bms_generic_equipment':
      return { key: 'box', scale: [0.68, 0.68, 0.45] };
    case 'fa_addressable_field':
      return { key: 'cylinder', scale: [0.42, 0.22, 0.42] };
    case 'pava_ceiling_speaker':
      return { key: 'cylinder', scale: [0.48, 0.14, 0.48] };
    case 'cctv_bullet':
      return { key: 'cylinder', scale: [0.2, 0.62, 0.2] };
    case 'bms_field_device':
      return { key: 'cylinder', scale: [0.24, 0.35, 0.24] };
    case 'vesda_field_component':
    case 'pava_horn_speaker':
      return { key: 'cone', scale: [0.3, 0.42, 0.3] };
    case 'cctv_dome':
    case 'cctv_ptz':
      return { key: 'sphere', scale: [0.34, 0.34, 0.34] };
    default:
      return { key: 'box', scale: [0.5, 0.5, 0.5] };
  }
}

export const InstancedELVDevices: React.FC<InstancedELVDevicesProps> = ({
  devices,
  selectedDeviceId,
  hoveredDeviceId,
  isFloorDimmed,
  onSelectDevice,
  onHoverDevice,
}) => {
  const deviceStates = useSimulationStore((s) => s.deviceStates);

  const boxRef = useRef<THREE.InstancedMesh>(null);
  const cylRef = useRef<THREE.InstancedMesh>(null);
  const coneRef = useRef<THREE.InstancedMesh>(null);
  const sphereRef = useRef<THREE.InstancedMesh>(null);
  const postRef = useRef<THREE.InstancedMesh>(null);
  const alarmBeaconRef = useRef<THREE.Group>(null);

  const anchoredList = useMemo(
    () =>
      devices.map((device) => ({
        device,
        anchor: getAnchoredDeviceTransform(device),
      })),
    [devices]
  );

  const buckets = useMemo(() => {
    const grouped: Record<
      ArchetypeKey,
      { device: ELVDeviceData; scale: [number, number, number]; anchor: ReturnType<typeof getAnchoredDeviceTransform> }[]
    > = {
      box: [],
      cylinder: [],
      cone: [],
      sphere: [],
    };
    for (const { device, anchor } of anchoredList) {
      const arch = getArchetype(device);
      grouped[arch.key].push({ device, scale: arch.scale, anchor });
    }
    return grouped;
  }, [anchoredList]);

  const postItems = useMemo(
    () => anchoredList.filter((item) => item.anchor.needsPost),
    [anchoredList]
  );

  useLayoutEffect(() => {
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();

    const populate = (
      mesh: THREE.InstancedMesh | null,
      items: { device: ELVDeviceData; scale: [number, number, number]; anchor: ReturnType<typeof getAnchoredDeviceTransform> }[]
    ) => {
      if (!mesh || items.length === 0) return;

      items.forEach(({ device, scale, anchor }, idx) => {
        const rotRad = ((device.rotation || 0) * Math.PI) / 180;
        dummy.position.set(anchor.x, anchor.y, anchor.z);
        if (device.deviceType === 'cctv_bullet') {
          dummy.rotation.set(Math.PI / 2, 0, rotRad);
        } else if (device.deviceType === 'vesda_field_component') {
          dummy.rotation.set(Math.PI, rotRad, 0);
        } else {
          dummy.rotation.set(0, rotRad, 0);
        }

        const isSel = device.id === selectedDeviceId;
        const isHov = device.id === hoveredDeviceId;
        const mult = isSel ? 1.25 : isHov ? 1.12 : 1.0;
        dummy.scale.set(scale[0] * mult, scale[1] * mult, scale[2] * mult);
        dummy.updateMatrix();
        mesh.setMatrixAt(idx, dummy.matrix);

        const rt = deviceStates[device.id];
        if (isSel || isHov) {
          color.set('#EAB308');
        } else if (rt?.alarmState) {
          color.set('#ef4444');
        } else if (rt?.faultState) {
          color.set('#f59e0b');
        } else if (rt && !rt.online) {
          color.set('#475569');
        } else if (rt?.status === 'Pre-Alarm') {
          color.set('#fb923c');
        } else {
          color.set(SYSTEM_COLOR_MAP[device.system] || '#00f2fe');
        }
        if (isFloorDimmed && !isSel) {
          color.multiplyScalar(0.35);
        }
        mesh.setColorAt(idx, color);
      });

      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    };

    populate(boxRef.current, buckets.box);
    populate(cylRef.current, buckets.cylinder);
    populate(coneRef.current, buckets.cone);
    populate(sphereRef.current, buckets.sphere);

    if (postRef.current && postItems.length > 0) {
      postItems.forEach(({ anchor }, idx) => {
        dummy.position.set(anchor.x, anchor.y / 2, anchor.z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(0.055, anchor.y, 0.055);
        dummy.updateMatrix();
        postRef.current!.setMatrixAt(idx, dummy.matrix);
      });
      postRef.current.instanceMatrix.needsUpdate = true;
    }
  }, [buckets, postItems, deviceStates, selectedDeviceId, hoveredDeviceId, isFloorDimmed]);

  // Active alarm/fault devices on this floor for lightweight beacon highlight
  const alarmingDevices = useMemo(
    () =>
      devices.filter((d) => {
        const st = deviceStates[d.id];
        return st?.alarmState || st?.faultState || st?.status === 'Pre-Alarm';
      }),
    [devices, deviceStates]
  );

  // Subtle pulse ONLY when this floor actually has an active alarm
  useFrame(({ clock }) => {
    if (!alarmBeaconRef.current || alarmingDevices.length === 0) return;
    const pulse = 1 + Math.sin(clock.elapsedTime * 5.0) * 0.22;
    alarmBeaconRef.current.children.forEach((child) => {
      child.scale.set(pulse, pulse, 1);
    });
  });

  const focusedDevice = useMemo(
    () => devices.find((d) => d.id === selectedDeviceId) || devices.find((d) => d.id === hoveredDeviceId) || null,
    [devices, selectedDeviceId, hoveredDeviceId]
  );
  const focusedAnchor = useMemo(
    () => (focusedDevice ? getAnchoredDeviceTransform(focusedDevice) : null),
    [focusedDevice]
  );
  const focusedRuntime = focusedDevice ? deviceStates[focusedDevice.id] : undefined;

  const makeHandlers = (key: ArchetypeKey) => ({
    onClick: (e: ThreeEvent<MouseEvent>) => {
      e.stopPropagation();
      if (e.instanceId === undefined) return;
      const item = buckets[key][e.instanceId];
      if (item) onSelectDevice(item.device);
    },
    onPointerMove: (e: ThreeEvent<PointerEvent>) => {
      e.stopPropagation();
      if (e.instanceId === undefined) return;
      const item = buckets[key][e.instanceId];
      if (item && item.device.id !== hoveredDeviceId) {
        onHoverDevice(item.device.id);
      }
    },
    onPointerOut: () => {
      onHoverDevice(null);
    },
  });

  return (
    <group>
      {buckets.box.length > 0 && (
        <instancedMesh
          key={`box-${buckets.box.length}`}
          ref={boxRef}
          args={[UNIT_BOX_GEO, undefined, buckets.box.length]}
          frustumCulled
          {...makeHandlers('box')}
        >
          <meshStandardMaterial roughness={0.35} metalness={0.45} />
        </instancedMesh>
      )}

      {buckets.cylinder.length > 0 && (
        <instancedMesh
          key={`cyl-${buckets.cylinder.length}`}
          ref={cylRef}
          args={[UNIT_CYLINDER_GEO, undefined, buckets.cylinder.length]}
          frustumCulled
          {...makeHandlers('cylinder')}
        >
          <meshStandardMaterial roughness={0.3} metalness={0.35} />
        </instancedMesh>
      )}

      {buckets.cone.length > 0 && (
        <instancedMesh
          key={`cone-${buckets.cone.length}`}
          ref={coneRef}
          args={[UNIT_CONE_GEO, undefined, buckets.cone.length]}
          frustumCulled
          {...makeHandlers('cone')}
        >
          <meshStandardMaterial roughness={0.35} metalness={0.4} />
        </instancedMesh>
      )}

      {buckets.sphere.length > 0 && (
        <instancedMesh
          key={`sph-${buckets.sphere.length}`}
          ref={sphereRef}
          args={[UNIT_SPHERE_GEO, undefined, buckets.sphere.length]}
          frustumCulled
          {...makeHandlers('sphere')}
        >
          <meshStandardMaterial roughness={0.2} metalness={0.55} />
        </instancedMesh>
      )}

      {/* Mounting Posts for Open-Area Wall Devices (Nothing Hangs in Mid-Air) */}
      {postItems.length > 0 && (
        <instancedMesh
          key={`posts-${postItems.length}`}
          ref={postRef}
          args={[UNIT_CYLINDER_GEO, SHARED_MATERIALS.brushedSteel, postItems.length]}
          frustumCulled
        />
      )}

      {/* Active Alarm / Fault Beacons */}
      {alarmingDevices.length > 0 && (
        <group ref={alarmBeaconRef}>
          {alarmingDevices.map((dev) => {
            const st = deviceStates[dev.id];
            const anc = getAnchoredDeviceTransform(dev);
            const beaconColor = st?.alarmState ? '#ef4444' : '#f59e0b';
            return (
              <mesh
                key={`beacon-${dev.id}`}
                geometry={UNIT_RING_GEO}
                position={[anc.x, 0.06, anc.z]}
                rotation={[-Math.PI / 2, 0, 0]}
              >
                <meshBasicMaterial color={beaconColor} transparent opacity={0.85} side={THREE.DoubleSide} />
              </mesh>
            );
          })}
        </group>
      )}

      {/* Compact Single-Pill Selected/Hovered Device Halo + Tooltip */}
      {focusedDevice && focusedAnchor && (
        <group position={[focusedAnchor.x, focusedAnchor.y, focusedAnchor.z]}>
          <mesh
            geometry={UNIT_RING_GEO}
            scale={[0.95, 0.95, 1]}
            position={[0, -focusedAnchor.y + 0.04, 0]}
            rotation={[-Math.PI / 2, 0, 0]}
          >
            <meshBasicMaterial color="#EAB308" transparent opacity={0.9} side={THREE.DoubleSide} />
          </mesh>
          <Html position={[0, 0.75, 0]} center distanceFactor={15} zIndexRange={[200, 50]}>
            <div className="pointer-events-none px-2 py-1 rounded-md bg-[#13294B]/95 border border-[#EAB308] text-left whitespace-nowrap shadow max-w-[190px]">
              <div className="flex items-center gap-1.5">
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{
                    backgroundColor: focusedRuntime?.alarmState
                      ? '#DC2626'
                      : focusedRuntime?.faultState
                      ? '#F59E0B'
                      : SYSTEM_COLOR_MAP[focusedDevice.system] || '#EAB308',
                  }}
                />
                <span className="font-mono text-[10px] font-bold text-[#FDE68A] truncate">
                  {focusedDevice.id}
                </span>
              </div>
              <div className="text-[10px] text-[#FBF9F5] truncate">
                {focusedDevice.name.replace(' [DEMO]', '')}
              </div>
            </div>
          </Html>
        </group>
      )}
    </group>
  );
};
