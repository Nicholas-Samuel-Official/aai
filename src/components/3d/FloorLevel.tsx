import React, { useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { FloorData } from '../../types/floor';
import { FloorSlab } from './FloorSlab';
import { PerimeterWalls } from './PerimeterWalls';
import { StructuralColumns } from './StructuralColumns';
import { CeilingGrid } from './CeilingGrid';
import { Floor3DLabel } from './Floor3DLabel';
import { ArchitecturalInterior } from '../architecture/ArchitecturalInterior';
import { FloorUnderlayAndModels } from './FloorUnderlayAndModels';
import { useBuildingStore } from '../../store/useBuildingStore';
import { useELVStore } from '../../store/useELVStore';
import { useFloorModelStore } from '../../store/useFloorModelStore';
import { useGraphicsStore, GRAPHICS_PRESETS } from '../../store/useGraphicsStore';
import { InstancedELVDevices } from '../elv/InstancedELVDevices';
import { FloorPlacementReceiver } from '../elv/FloorPlacementReceiver';

interface FloorLevelProps {
  floor: FloorData;
  index: number;
}

export const FloorLevel: React.FC<FloorLevelProps> = React.memo(({ floor, index }) => {
  const groupRef = useRef<THREE.Group>(null);
  const { invalidate } = useThree();

  const quality = useGraphicsStore((s) => s.quality);
  const preset = GRAPHICS_PRESETS[quality];

  const selectedFloorId = useBuildingStore((s) => s.selectedFloorId);
  const hoveredFloorId = useBuildingStore((s) => s.hoveredFloorId);
  const isExteriorView = useBuildingStore((s) => s.isExteriorView);
  const isVisible = useBuildingStore((s) => s.floorVisibility[floor.id] ?? true);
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

  const allDevices = useELVStore((s) => s.devices);
  const systemVisibility = useELVStore((s) => s.systemVisibility);
  const selectedDeviceId = useELVStore((s) => s.selectedDeviceId);
  const hoveredDeviceId = useELVStore((s) => s.hoveredDeviceId);
  const setSelectedDeviceId = useELVStore((s) => s.setSelectedDeviceId);
  const setHoveredDeviceId = useELVStore((s) => s.setHoveredDeviceId);

  const customModel = useFloorModelStore((s) => s.customModels[floor.id]);

  const isSelected = selectedFloorId === floor.id;
  const isAnySelected = selectedFloorId !== null;
  const isDimmed = isAnySelected && !isSelected;
  const isHovered = hoveredFloorId === floor.id;

  const floorDevices = useMemo(
    () => allDevices.filter((d) => d.floorId === floor.id && systemVisibility[d.system]),
    [allDevices, floor.id, systemVisibility]
  );

  const explodedSpacing = 12 * explosionMultiplier;
  const targetY = isExploded ? index * explodedSpacing : floor.baseElevation;

  // Only animate & invalidate while elevation is transitioning
  useFrame((_, delta) => {
    if (!groupRef.current) return;
    const currentY = groupRef.current.position.y;
    const diff = Math.abs(currentY - targetY);
    if (diff < 0.008) {
      if (currentY !== targetY) groupRef.current.position.y = targetY;
      return;
    }
    const t = 1 - Math.exp(-9 * Math.min(delta, 0.1));
    groupRef.current.position.y = THREE.MathUtils.lerp(currentY, targetY, t);
    invalidate();
  });

  if (!isVisible) {
    return null;
  }

  const { width, length } = floor.dimensions;
  const hideProceduralInterior = Boolean(customModel?.visible && customModel.replaceProceduralInterior);

  return (
    <group
      ref={groupRef}
      position={[0, targetY, 0]}
      onClick={(e) => {
        e.stopPropagation();
        setSelectedFloorId(floor.id);
      }}
    >
      <FloorSlab
        width={width}
        length={length}
        color={floor.color}
        isSelected={isSelected}
        isDimmed={isDimmed}
        wireframe={wireframeMode}
        receiveShadow={preset.shadows}
        hasCoreOpening={floor.id !== 'l0_basement'}
      />

      <PerimeterWalls
        width={width}
        length={length}
        height={floor.height}
        isSelected={isSelected}
        isDimmed={isDimmed}
        wireframe={wireframeMode}
        transparent={transparentWalls}
      />

      {showColumns && preset.showColumns && !hideProceduralInterior && (
        <StructuralColumns
          width={width}
          length={length}
          height={floor.height}
          isSelected={isSelected}
          isDimmed={isDimmed}
          wireframe={wireframeMode}
          castShadow={preset.shadows}
        />
      )}

      {showPartitions && !hideProceduralInterior && (
        <ArchitecturalInterior
          floor={floor}
          isSelected={isSelected}
          isDimmed={isDimmed}
          wireframe={wireframeMode}
        />
      )}

      {/* Imported Local GLB/GLTF Geometry & Floor-Plan Image Underlay */}
      <FloorUnderlayAndModels floorId={floor.id} />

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

      {/* Instanced 3D ELV Devices on this Level */}
      <group name={`ELV_Devices_${floor.code}`}>
        <InstancedELVDevices
          devices={floorDevices}
          selectedDeviceId={selectedDeviceId}
          hoveredDeviceId={hoveredDeviceId}
          isFloorDimmed={isDimmed}
          onSelectDevice={(dev) => {
            setSelectedDeviceId(dev.id);
            if (selectedFloorId !== floor.id) {
              setSelectedFloorId(floor.id);
            }
          }}
          onHoverDevice={setHoveredDeviceId}
        />
      </group>

      <FloorPlacementReceiver floor={floor} />

      {showLabels && !isExteriorView && (
        <Floor3DLabel
          floor={floor}
          deviceCount={floorDevices.length}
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
});
