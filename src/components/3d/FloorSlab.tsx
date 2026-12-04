import React, { useMemo } from 'react';
import * as THREE from 'three';
import { getCachedBoxEdges, UNIT_BOX_GEO, UNIT_PLANE_GEO } from '../../utils/threeCache';

// Core opening around Lift + Two-Way Stairs (x: -22.2..-9.8, z: 6.6..12.4)
const CORE_X_MIN = -22.2;
const CORE_X_MAX = -9.8;
const CORE_Z_MIN = 6.6;
const CORE_Z_MAX = 12.4;

interface FloorSlabProps {
  width: number;
  length: number;
  slabThickness?: number;
  color: string;
  isSelected: boolean;
  isDimmed: boolean;
  wireframe: boolean;
  receiveShadow: boolean;
  hasCoreOpening?: boolean;
}

export const FloorSlab: React.FC<FloorSlabProps> = React.memo(({
  width,
  length,
  slabThickness = 0.45,
  color,
  isSelected,
  isDimmed,
  wireframe,
  receiveShadow,
  hasCoreOpening = true,
}) => {
  const slabColor = isSelected ? '#DCE6F2' : isDimmed ? '#D6D0C4' : '#ECE7DC';
  const edgeColor = isSelected ? '#D97706' : isDimmed ? '#94A3B8' : '#13294B';
  const opacity = isDimmed ? 0.35 : 0.98;

  const edgesGeo = useMemo(
    () => getCachedBoxEdges(width, slabThickness, length),
    [width, slabThickness, length]
  );

  // Split slab into 4 rectangles around the stairwell & lift opening on upper floors
  const slabPieces = useMemo(() => {
    const hw = width / 2;
    const hl = length / 2;
    if (!hasCoreOpening || CORE_X_MIN <= -hw || CORE_Z_MAX >= hl) {
      return [{ cx: 0, cz: 0, w: width, l: length }];
    }
    const pieces: { cx: number; cz: number; w: number; l: number }[] = [];
    // 1. South section (z: -hl .. CORE_Z_MIN)
    const sL = CORE_Z_MIN - -hl;
    if (sL > 0.2) pieces.push({ cx: 0, cz: -hl + sL / 2, w: width, l: sL });
    // 2. North section (z: CORE_Z_MAX .. hl)
    const nL = hl - CORE_Z_MAX;
    if (nL > 0.2) pieces.push({ cx: 0, cz: CORE_Z_MAX + nL / 2, w: width, l: nL });
    // 3. West strip beside core (x: -hw .. CORE_X_MIN, z: CORE_Z_MIN .. CORE_Z_MAX)
    const cL = CORE_Z_MAX - CORE_Z_MIN;
    const wW = CORE_X_MIN - -hw;
    if (wW > 0.2) pieces.push({ cx: -hw + wW / 2, cz: CORE_Z_MIN + cL / 2, w: wW, l: cL });
    // 4. East section beside core (x: CORE_X_MAX .. hw, z: CORE_Z_MIN .. CORE_Z_MAX)
    const eW = hw - CORE_X_MAX;
    if (eW > 0.2) pieces.push({ cx: CORE_X_MAX + eW / 2, cz: CORE_Z_MIN + cL / 2, w: eW, l: cL });
    return pieces;
  }, [width, length, hasCoreOpening]);

  return (
    <group position={[0, -slabThickness / 2, 0]}>
      {slabPieces.map((p, idx) => (
        <mesh
          key={`slab-${idx}`}
          geometry={UNIT_BOX_GEO}
          scale={[p.w, slabThickness, p.l]}
          position={[p.cx, 0, p.cz]}
          receiveShadow={receiveShadow}
        >
          <meshStandardMaterial
            color={slabColor}
            roughness={0.45}
            metalness={0.25}
            wireframe={wireframe}
            transparent={isDimmed}
            opacity={opacity}
          />
        </mesh>
      ))}

      {/* Cached Edge Trim */}
      <lineSegments geometry={edgesGeo}>
        <lineBasicMaterial
          color={edgeColor}
          transparent
          opacity={isSelected ? 0.95 : isDimmed ? 0.2 : 0.55}
        />
      </lineSegments>

      {/* Subtle Finished Surface Overlay */}
      {!wireframe && !isDimmed && !hasCoreOpening && (
        <mesh
          geometry={UNIT_PLANE_GEO}
          scale={[width * 0.96, length * 0.96, 1]}
          position={[0, slabThickness / 2 + 0.004, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <meshBasicMaterial
            color={isSelected ? '#00f2fe' : color}
            wireframe
            transparent
            opacity={isSelected ? 0.25 : 0.09}
          />
        </mesh>
      )}

      {/* Selected Floor Highlight Border */}
      {isSelected && (
        <mesh
          geometry={UNIT_PLANE_GEO}
          scale={[width + 1.0, length + 1.0, 1]}
          position={[0, -slabThickness / 2 - 0.04, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <meshBasicMaterial
            color="#EAB308"
            transparent
            opacity={0.32}
            side={THREE.DoubleSide}
          />
        </mesh>
      )}
    </group>
  );
});
