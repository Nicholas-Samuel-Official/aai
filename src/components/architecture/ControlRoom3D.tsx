import React, { useMemo } from 'react';
import { UNIT_BOX_GEO, UNIT_CIRCLE_GEO, UNIT_CYLINDER_GEO, UNIT_PLANE_GEO, getCachedPlaneEdges, SHARED_MATERIALS } from '../../utils/threeCache';
import { useSimulationStore } from '../../store/useSimulationStore';

export const ControlRoom3D: React.FC = React.memo(() => {
  const activeAlarmCount = useSimulationStore((s) => s.activeAlarmCount);
  const activeFaultCount = useSimulationStore((s) => s.activeFaultCount);

  const screenEdges = useMemo(() => getCachedPlaneEdges(3.3, 1.1), []);

  const wallStatusColor =
    activeAlarmCount > 0 ? '#7f1d1d' : activeFaultCount > 0 ? '#78350f' : '#0f385c';
  const indicatorColor =
    activeAlarmCount > 0 ? '#ef4444' : activeFaultCount > 0 ? '#f59e0b' : '#22c55e';

  return (
    <group position={[-12, 0, -5]}>
      {/* 1. Main Central Video Wall */}
      <group position={[0, 2.4, -6.5]}>
        <mesh geometry={UNIT_BOX_GEO} scale={[11, 2.6, 0.3]} material={SHARED_MATERIALS.darkMetal} />

        {/* 6 Simulated Mimic Displays */}
        {[-3.6, 0, 3.6].map((xOffset, colIdx) =>
          [0.6, -0.6].map((yOffset, rowIdx) => {
            const screenColor =
              colIdx === 1 && rowIdx === 0
                ? wallStatusColor
                : colIdx === 0 && rowIdx === 0
                ? '#082f49'
                : colIdx === 2 && rowIdx === 0
                ? '#064e3b'
                : colIdx === 0 && rowIdx === 1
                ? '#1e293b'
                : colIdx === 1 && rowIdx === 1
                ? '#164e63'
                : '#311042';
            return (
              <group key={`${colIdx}-${rowIdx}`} position={[xOffset, yOffset, 0.16]}>
                <mesh geometry={UNIT_PLANE_GEO} scale={[3.3, 1.1, 1]}>
                  <meshBasicMaterial color={screenColor} />
                </mesh>
                <lineSegments geometry={screenEdges}>
                  <lineBasicMaterial color={indicatorColor} transparent opacity={0.55} />
                </lineSegments>
              </group>
            );
          })
        )}
      </group>

      {/* 2. Operator Desks & Consoles */}
      {[-3, 3].map((dx, i) => (
        <group key={i} position={[dx, 0, -1]}>
          <mesh geometry={UNIT_BOX_GEO} scale={[3.2, 0.08, 1.4]} position={[0, 0.75, 0]} material={SHARED_MATERIALS.counterBase} />
          {[-1.4, 1.4].map((lx, j) => (
            <mesh key={j} geometry={UNIT_CYLINDER_GEO} scale={[0.04, 0.74, 0.04]} position={[lx, 0.37, 0]} material={SHARED_MATERIALS.brushedSteel} />
          ))}

          {[-0.7, 0.7].map((mx, k) => (
            <group key={k} position={[mx, 1.15, -0.2]}>
              <mesh geometry={UNIT_BOX_GEO} scale={[1.1, 0.65, 0.05]} material={SHARED_MATERIALS.darkMetal} />
              <mesh geometry={UNIT_PLANE_GEO} scale={[1.04, 0.58, 1]} position={[0, 0, 0.03]}>
                <meshBasicMaterial color={i === 0 ? indicatorColor : '#0284c7'} />
              </mesh>
              <mesh geometry={UNIT_CYLINDER_GEO} scale={[0.03, 0.25, 0.03]} position={[0, -0.36, 0]} material={SHARED_MATERIALS.brushedSteel} />
            </group>
          ))}

          {/* Operator Chair */}
          <group position={[0, 0, 1.1]}>
            <mesh geometry={UNIT_BOX_GEO} scale={[0.6, 0.1, 0.6]} position={[0, 0.45, 0]} material={SHARED_MATERIALS.darkMetal} />
            <mesh geometry={UNIT_BOX_GEO} scale={[0.55, 0.7, 0.08]} position={[0, 0.85, -0.25]} rotation={[0.1, 0, 0]} material={SHARED_MATERIALS.counterBase} />
            <mesh geometry={UNIT_CYLINDER_GEO} scale={[0.05, 0.45, 0.05]} position={[0, 0.22, 0]} material={SHARED_MATERIALS.brushedSteel} />
          </group>
        </group>
      ))}

      {/* Interactive BMS Workstation Floor Marker (Press E prompt target) */}
      <mesh
        geometry={UNIT_CIRCLE_GEO}
        scale={[1.1, 1.1, 1]}
        position={[0, 0.03, -1.5]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <meshBasicMaterial color="#00f2fe" transparent opacity={0.25} />
      </mesh>

      {/* 3. Server Enclosure Racks */}
      <group position={[0, 1.1, 4.5]}>
        {[-3, -1, 1, 3].map((rx, idx) => (
          <group key={idx} position={[rx, 0, 0]}>
            <mesh geometry={UNIT_BOX_GEO} scale={[1.0, 2.2, 0.9]} material={SHARED_MATERIALS.darkMetal} />
            <mesh geometry={UNIT_PLANE_GEO} scale={[0.8, 1.4, 1]} position={[0, 0.2, 0.46]}>
              <meshBasicMaterial color="#042f2e" />
            </mesh>
            {[-0.2, 0, 0.2].map((lx, lidx) => (
              <mesh key={lidx} geometry={UNIT_CIRCLE_GEO} scale={[0.03, 0.03, 1]} position={[lx, 0.6, 0.47]}>
                <meshBasicMaterial color={lidx === 1 ? '#00f2fe' : '#22c55e'} />
              </mesh>
            ))}
          </group>
        ))}
      </group>
    </group>
  );
});
