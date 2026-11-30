import React, { useState } from 'react';
import { ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import { FloorData } from '../../types/floor';
import { useELVStore } from '../../store/useELVStore';
import { DEVICE_TYPES } from '../../data/deviceTypes';
import { ELV_SYSTEMS_LIST } from '../../data/systems';
import { Device3DSymbol } from './Device3DSymbols';
import { ELVDeviceData } from '../../types/device.types';

interface FloorPlacementReceiverProps {
  floor: FloorData;
}

export const FloorPlacementReceiver: React.FC<FloorPlacementReceiverProps> = ({ floor }) => {
  const isPlacementMode = useELVStore((s) => s.isPlacementMode);
  const placementConfig = useELVStore((s) => s.placementConfig);
  const addDevice = useELVStore((s) => s.addDevice);
  const setSelectedDeviceId = useELVStore((s) => s.setSelectedDeviceId);

  const [hoverPos, setHoverPos] = useState<[number, number, number] | null>(null);

  // Active only if placement mode is enabled and target floor matches
  const isTargetFloor = isPlacementMode && placementConfig.targetFloorId === floor.id;

  if (!isTargetFloor) {
    return null;
  }

  const { width, length } = floor.dimensions;
  const currentDeviceType = DEVICE_TYPES.find((d) => d.id === placementConfig.deviceType);
  const currentSystem = ELV_SYSTEMS_LIST.find((s) => s.id === placementConfig.system);

  // Default mounting height
  const mountingHeight =
    currentDeviceType?.defaultMountingType === 'Ceiling'
      ? floor.height - 0.2
      : currentDeviceType?.defaultMountingHeight || 1.5;

  const handlePointerMove = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    const point = e.point;

    // Convert world point to local slab point
    // Note: In Three.js, e.point is in world space; we can use e.intersections[0].point or relative to parent
    if (e.uv) {
      // UV is 0 to 1 across the plane
      let localX = (e.uv.x - 0.5) * width;
      let localZ = (0.5 - e.uv.y) * length;

      if (placementConfig.snapToGrid) {
        const step = placementConfig.gridStep || 1.0;
        localX = Math.round(localX / step) * step;
        localZ = Math.round(localZ / step) * step;
      }

      setHoverPos([localX, mountingHeight, localZ]);
    }
  };

  const handlePointerOut = () => {
    setHoverPos(null);
  };

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    if (!hoverPos) return;

    const [px, py, pz] = hoverPos;

    // Generate unique engineering ID
    const sysCode = currentSystem?.shortCode || 'ELV';
    const floorCode = floor.code.replace('L', 'FL');
    const randomSuffix = Math.floor(100 + Math.random() * 900);
    const newId = `${sysCode}-${floorCode}-${currentDeviceType?.id.toUpperCase().slice(0, 4)}-${randomSuffix}`;

    // Auto determine nearest zone from floor data or default zone
    const targetZone = floor.zones[0]?.code || 'GEN-ZONE';

    const newDevice: ELVDeviceData = {
      id: newId,
      name: `${currentDeviceType?.name || 'Device'} (${floor.code})`,
      system: placementConfig.system,
      deviceType: placementConfig.deviceType,
      floorId: floor.id,
      zone: targetZone,
      location: `${floor.name} Sector Grid [${px.toFixed(0)}, ${pz.toFixed(0)}]`,
      position: { x: px, y: py, z: pz },
      rotation: 0,
      mountingType: currentDeviceType?.defaultMountingType || 'Ceiling',
      mountingHeight: py,
      manufacturer: 'Airport Certified OEM',
      model: 'Standard Specification',
      serialNumber: `SN-AUTO-${Date.now().toString().slice(-6)}`,
      panelReference: `PANEL-${floor.code}-01`,
      loopNumber: 'Loop 1',
      deviceAddress: String(randomSuffix).slice(-2),
      installationStatus: 'Not Installed',
      testingStatus: 'Pending Installation',
      commissioningStatus: 'Phase 2 Planned',
      drawingReference: `MAA-T3-ELV-${floor.code}-01`,
      remarks: 'Manually placed via 3D BIM coordinate placement tool.',
      dataSource: 'MANUAL_ENTRY',
      createdAt: new Date().toISOString(),
    };

    addDevice(newDevice);
    setSelectedDeviceId(newId);
  };

  return (
    <group position={[0, 0.05, 0]}>
      {/* Invisible Raycasting Hit Plane with Glowing Placement Grid */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        onPointerMove={handlePointerMove}
        onPointerOut={handlePointerOut}
        onClick={handleClick}
      >
        <planeGeometry args={[width, length]} />
        <meshBasicMaterial
          color="#00f2fe"
          transparent
          opacity={0.15}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Outer Grid Placement Guide Boundary */}
      <lineSegments rotation={[-Math.PI / 2, 0, 0]}>
        <edgesGeometry args={[new THREE.PlaneGeometry(width, length)]} />
        <lineBasicMaterial color="#00f2fe" linewidth={2} />
      </lineSegments>

      {/* Ghost Preview of Device following the cursor */}
      {hoverPos && (
        <group position={hoverPos}>
          {/* Ghost Symbol */}
          <Device3DSymbol
            deviceType={placementConfig.deviceType}
            system={placementConfig.system}
            isSelected={true}
            isDimmed={false}
            color={currentSystem?.color || '#00f2fe'}
          />

          {/* Crosshairs & Target Ring */}
          <mesh position={[0, -hoverPos[1] + 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.5, 0.7, 32]} />
            <meshBasicMaterial color="#00f2fe" transparent opacity={0.9} side={THREE.DoubleSide} />
          </mesh>

          {/* Coordinate Guide Beam to Floor */}
          <mesh position={[0, -hoverPos[1] / 2, 0]}>
            <cylinderGeometry args={[0.015, 0.015, hoverPos[1], 8]} />
            <meshBasicMaterial color="#00f2fe" transparent opacity={0.7} />
          </mesh>
        </group>
      )}
    </group>
  );
};
