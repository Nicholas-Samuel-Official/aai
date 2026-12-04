import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html, Line } from '@react-three/drei';
import * as THREE from 'three';
import { useELVStore } from '../../store/useELVStore';
import { useBuildingStore } from '../../store/useBuildingStore';
import {
  getDeviceWorldPos,
  resolveSensorConnections,
} from '../../utils/sensorConnections';
import { UNIT_RING_GEO, UNIT_SPHERE_GEO } from '../../utils/threeCache';

/**
 * Renders live 3D glowing connection wires, animated signal pulses, and halo rings
 * from the currently selected sensor to all connected panels, peers, interlocks,
 * and the Central Control Room (CCR-01).
 */
export const SelectedSensorConnections3D: React.FC = () => {
  const selectedDeviceId = useELVStore((s) => s.selectedDeviceId);
  const devices = useELVStore((s) => s.devices);
  const isExploded = useBuildingStore((s) => s.isExploded);
  const explosionMultiplier = useBuildingStore((s) => s.explosionMultiplier);
  const isExteriorView = useBuildingStore((s) => s.isExteriorView);

  const pulseGroupRef = useRef<THREE.Group>(null);

  const connectionData = useMemo(() => {
    if (!selectedDeviceId) return null;
    const source = devices.find((d) => d.id === selectedDeviceId);
    if (!source) return null;

    const graph = resolveSensorConnections(
      source,
      devices,
      isExploded,
      explosionMultiplier
    );
    const sourcePos = getDeviceWorldPos(source, isExploded, explosionMultiplier);

    const segments = graph.links.map((link) => {
      const targetPos = getDeviceWorldPos(link.target, isExploded, explosionMultiplier);
      // Route neatly along ceiling/riser orthogonal-ish arch so wires read like architectural conduits
      const midY = Math.max(sourcePos.y, targetPos.y) + 0.55;
      const mid1 = new THREE.Vector3(sourcePos.x, midY, sourcePos.z);
      const mid2 = new THREE.Vector3(targetPos.x, midY, targetPos.z);
      return {
        link,
        targetPos,
        points: [sourcePos, mid1, mid2, targetPos],
      };
    });

    // Also draw uplink from the upstream panel (or source) to the Central Control Room
    const uplinkOrigin = graph.upstreamPanel
      ? getDeviceWorldPos(graph.upstreamPanel, isExploded, explosionMultiplier)
      : sourcePos;
    const riserX = -12;
    const riserZ = -5;
    const uplinkPoints = [
      uplinkOrigin,
      new THREE.Vector3(riserX, uplinkOrigin.y + 0.6, riserZ),
      graph.ccrPoint,
    ];

    return {
      source,
      sourcePos,
      graph,
      segments,
      uplinkPoints,
    };
  }, [selectedDeviceId, devices, isExploded, explosionMultiplier]);

  useFrame(({ clock }) => {
    if (!pulseGroupRef.current || !connectionData) return;
    const t = clock.getElapsedTime();
    const children = pulseGroupRef.current.children;

    connectionData.segments.forEach((seg, idx) => {
      const mesh = children[idx];
      if (!mesh) return;
      const p = (t * 0.65 + idx * 0.14) % 1;
      // Interpolate along 3 subsegments of [sourcePos, mid1, mid2, targetPos]
      const scaled = p * 3;
      const segIdx = Math.min(2, Math.floor(scaled));
      const localT = scaled - segIdx;
      const a = seg.points[segIdx];
      const b = seg.points[segIdx + 1];
      mesh.position.set(
        THREE.MathUtils.lerp(a.x, b.x, localT),
        THREE.MathUtils.lerp(a.y, b.y, localT),
        THREE.MathUtils.lerp(a.z, b.z, localT)
      );
    });

    // Uplink pulse at last child
    const uplinkMesh = children[connectionData.segments.length];
    if (uplinkMesh) {
      const p = (t * 0.45) % 1;
      const scaled = p * 2;
      const segIdx = Math.min(1, Math.floor(scaled));
      const localT = scaled - segIdx;
      const a = connectionData.uplinkPoints[segIdx];
      const b = connectionData.uplinkPoints[segIdx + 1];
      uplinkMesh.position.set(
        THREE.MathUtils.lerp(a.x, b.x, localT),
        THREE.MathUtils.lerp(a.y, b.y, localT),
        THREE.MathUtils.lerp(a.z, b.z, localT)
      );
    }
  });

  if (!connectionData || isExteriorView) {
    return null;
  }

  return (
    <group name="Selected_Sensor_Connections_3D">
      {/* Connection Wire Conduits */}
      {connectionData.segments.map((seg) => (
        <group key={`conn-${seg.link.target.id}`}>
          <Line
            points={seg.points}
            color={seg.link.color}
            lineWidth={3}
            transparent
            opacity={0.92}
          />
          {/* Halo Ring around connected target device */}
          <mesh
            geometry={UNIT_RING_GEO}
            scale={[0.85, 0.85, 1]}
            position={[seg.targetPos.x, seg.targetPos.y - 0.15, seg.targetPos.z]}
            rotation={[-Math.PI / 2, 0, 0]}
          >
            <meshBasicMaterial color={seg.link.color} transparent opacity={0.88} side={THREE.DoubleSide} />
          </mesh>
          {/* Compact badge on Upstream Panel or Interlocks */}
          {(seg.link.relation === 'panel' || seg.link.relation === 'interlock') && (
            <Html
              position={[seg.targetPos.x, seg.targetPos.y + 0.9, seg.targetPos.z]}
              center
              distanceFactor={30}
              zIndexRange={[150, 20]}
            >
              <div
                className="pointer-events-none px-2 py-0.5 rounded bg-[#13294B] text-[#FBF9F5] border text-[10px] font-mono font-semibold whitespace-nowrap shadow"
                style={{ borderColor: seg.link.color }}
              >
                {seg.link.label}
              </div>
            </Html>
          )}
        </group>
      ))}

      {/* Uplink Backbone Wire to Central Control Room */}
      <Line
        points={connectionData.uplinkPoints}
        color="#EAB308"
        lineWidth={2.5}
        dashed
        dashSize={0.7}
        gapSize={0.35}
        transparent
        opacity={0.85}
      />

      {/* Animated Traveling Signal Pulses */}
      <group ref={pulseGroupRef}>
        {connectionData.segments.map((seg, idx) => (
          <mesh
            key={`pulse-${idx}`}
            geometry={UNIT_SPHERE_GEO}
            scale={[0.18, 0.18, 0.18]}
          >
            <meshBasicMaterial color={seg.link.color} />
          </mesh>
        ))}
        <mesh geometry={UNIT_SPHERE_GEO} scale={[0.22, 0.22, 0.22]}>
          <meshBasicMaterial color="#EAB308" />
        </mesh>
      </group>
    </group>
  );
};
