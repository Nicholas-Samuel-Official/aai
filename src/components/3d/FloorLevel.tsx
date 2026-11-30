import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { FloorData } from '../../types/floor';
import { FloorSlab } from './FloorSlab';
import { PerimeterWalls } from './PerimeterWalls';
import { StructuralColumns } from './StructuralColumns';
import { CeilingGrid } from './CeilingGrid';
import { Floor3DLabel } from './Floor3DLabel';
import { ArchitecturalInterior } from '../architecture/ArchitecturalInterior';
import { useBuildingStore } from '../../store/useBuildingStore';
import { useELVStore } from '../../store/useELVStore';
import { ELVDevice } from '../elv/ELVDevice';
import { FloorPlacementReceiver } from '../elv/FloorPlacementReceiver';

interface FloorLevelProps {
  floor: FloorData;
  index: number;
}

export const FloorLevel: React.FC<FloorLevelProps> = ({ floor, index }) => {
  const groupRef = useRef<THREE.Group>(null);

  const selectedFloorId = useBuildingStore((s) => s.selectedFloorId);
  const hoveredFloorId = useBuildingStore((s) => s.hoveredFloorId);
  const floorVisibility = useBuildingStore((s) => s.floorVisibility);
  const isExploded = useBuildingStore((s) => s.isExploded);
  const explosionMultiplier = useBuildingStore((s) => s.explosionMultiplier);
  const wireframeMode = useBuildingStore((s) => s.wireframeMode);
  const showLabels = useBuildingStore((s) => s.showLabels);
  const showColumns = useBuildingStore((s) => s.showColumns);
  const showPartitions = useBuildingStore((s) => s.showPartitions);
  const showCeiling = useBuildingStore((s) => s.showCeiling);
  const transparentWalls = useBuildingStore((s) => s.transparentWalls);

  const setSelectedFloorId = useBuildingStore((s) => s.setSelectedFloorId);
  const setHoveredFloorId = useBuildingStore((s) => s.setHoveredFloorId);

  // ELV Store Integration
  const allDevices = useELVStore((s) => s.devices);
  const systemVisibility = useELVStore((s) => s.systemVisibility);
  const selectedDeviceId = useELVStore((s) => s.selectedDeviceId);
  const hoveredDeviceId = useELVStore((s) => s.hoveredDeviceId);
  const setSelectedDeviceId = useELVStore((s) => s.setSelectedDeviceId);
  const setHoveredDeviceId = useELVStore((s) => s.setHoveredDeviceId);

  const isVisible = floorVisibility[floor.id] ?? true;
  const isSelected = selectedFloorId === floor.id;
  const isAnySelected = selectedFloorId !== null;
  const isDimmed = isAnySelected && !isSelected;
  const isHovered = hoveredFloorId === floor.id;

  // Filter devices belonging to this floor that are currently visible by system toggle
  const floorDevices = allDevices.filter(
    (d) => d.floorId === floor.id && systemVisibility[d.system]
  );

  // Calculate target elevation
  const explodedSpacing = 12 * explosionMultiplier;
  const targetY = isExploded ? index * explodedSpacing : floor.baseElevation;

  // Smooth lerp animation for elevation
  useFrame((_, delta) => {
    if (!groupRef.current) return;
    const currentY = groupRef.current.position.y;
    const t = 1 - Math.exp(-8 * delta);
    groupRef.current.position.y = THREE.MathUtils.lerp(currentY, targetY, t);
  });

  if (!isVisible) {
    return null;
  }

  const { width, length } = floor.dimensions;

  return (
    <group
      ref={groupRef}
      position={[0, targetY, 0]}
      onClick={(e) => {
        e.stopPropagation();
        setSelectedFloorId(floor.id);
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHoveredFloorId(floor.id);
      }}
      onPointerOut={() => {
        setHoveredFloorId(null);
      }}
    >
      {/* Structural Floor Slab */}
      <FloorSlab
        width={width}
        length={length}
        color={floor.color}
        isSelected={isSelected}
        isDimmed={isDimmed}
        wireframe={wireframeMode}
      />

      {/* Perimeter Exterior Facade / Curtain Walls */}
      <PerimeterWalls
        width={width}
        length={length}
        height={floor.height}
        isSelected={isSelected}
        isDimmed={isDimmed}
        wireframe={wireframeMode}
        transparent={transparentWalls}
      />

      {/* Structural Concrete Columns Grid */}
      {showColumns && (
        <StructuralColumns
          width={width}
          length={length}
          height={floor.height}
          isSelected={isSelected}
          isDimmed={isDimmed}
          wireframe={wireframeMode}
        />
      )}

      {/* Human-scale Navigable Architectural Rooms, Corridors & CCR */}
      {showPartitions && (
        <ArchitecturalInterior
          floor={floor}
          isSelected={isSelected}
          isDimmed={isDimmed}
          wireframe={wireframeMode}
        />
      )}

      {/* Technical Ceiling & MEP Duct Grid */}
      {showCeiling && (
        <CeilingGrid
          width={width}
          length={length}
          height={floor.height}
          isSelected={isSelected}
          isDimmed={isDimmed}
          wireframe={wireframeMode}
        />
      )}

      {/* 3D ELV Devices Allocated to this Floor */}
      <group name={`ELV_Devices_${floor.code}`}>
        {floorDevices.map((device) => {
          const isDevSelected = selectedDeviceId === device.id;
          const isDevHovered = hoveredDeviceId === device.id;
          const isDevDimmed =
            (selectedDeviceId !== null && !isDevSelected) ||
            (selectedFloorId !== null && selectedFloorId !== floor.id);

          return (
            <ELVDevice
              key={device.id}
              device={device}
              isSelected={isDevSelected}
              isHovered={isDevHovered}
              isDimmed={isDevDimmed}
              onSelect={() => {
                setSelectedDeviceId(device.id);
                if (selectedFloorId !== floor.id) {
                  setSelectedFloorId(floor.id);
                }
              }}
              onPointerOver={() => setHoveredDeviceId(device.id)}
              onPointerOut={() => setHoveredDeviceId(null)}
            />
          );
        })}
      </group>

      {/* Interactive Raycast Placement Target when in Placement Mode */}
      <FloorPlacementReceiver floor={floor} />

      {/* Floating 3D HUD Badge / Floor Callout */}
      {showLabels && (
        <Floor3DLabel
          floor={floor}
          position={[-width / 2 - 4.5, floor.height * 0.5, 0]}
          isSelected={isSelected}
          isHovered={isHovered}
          onSelect={() => setSelectedFloorId(floor.id)}
          onPointerOver={() => setHoveredFloorId(floor.id)}
          onPointerOut={() => setHoveredFloorId(null)}
        />
      )}
    </group>
  );
};
