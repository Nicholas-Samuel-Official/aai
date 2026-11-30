import React from 'react';
import * as THREE from 'three';

export const ControlRoom3D: React.FC = () => {
  return (
    <group position={[-12, 0, -5]}>
      {/* 1. Main Central Video Wall (Front Wall) */}
      <group position={[0, 2.4, -6.5]}>
        {/* Curved / Multi-Panel Video Wall Frame */}
        <mesh castShadow receiveShadow>
          <boxGeometry args={[11, 2.6, 0.3]} />
          <meshStandardMaterial color="#0f172a" roughness={0.5} metalness={0.7} />
        </mesh>

        {/* 6 High-Resolution Simulated Displays */}
        {[-3.6, 0, 3.6].map((xOffset, colIdx) =>
          [0.6, -0.6].map((yOffset, rowIdx) => (
            <group key={`${colIdx}-${rowIdx}`} position={[xOffset, yOffset, 0.16]}>
              <mesh>
                <planeGeometry args={[3.3, 1.1]} />
                <meshBasicMaterial
                  color={
                    colIdx === 0 && rowIdx === 0
                      ? '#082f49' // CCTV Grid
                      : colIdx === 1 && rowIdx === 0
                      ? '#0f385c' // Terminal Floor Plan & FA Loops
                      : colIdx === 2 && rowIdx === 0
                      ? '#064e3b' // BMS Plant Gauges
                      : colIdx === 0 && rowIdx === 1
                      ? '#1e293b' // Flight Schedule FIDS
                      : colIdx === 1 && rowIdx === 1
                      ? '#164e63' // Access Control e-Gates
                      : '#311042' // Security Analytics
                  }
                />
              </mesh>
              {/* Screen Bezel Glow Line */}
              <lineSegments>
                <edgesGeometry args={[new THREE.PlaneGeometry(3.3, 1.1)]} />
                <lineBasicMaterial color="#00f2fe" transparent opacity={0.4} />
              </lineSegments>
            </group>
          ))
        )}
      </group>

      {/* 2. Primary Operator Desks & Workstation Consoles */}
      {[-3, 3].map((dx, i) => (
        <group key={i} position={[dx, 0, -1]}>
          {/* Curved Operator Desk Surface */}
          <mesh position={[0, 0.75, 0]} castShadow receiveShadow>
            <boxGeometry args={[3.2, 0.08, 1.4]} />
            <meshStandardMaterial color="#1e293b" roughness={0.4} metalness={0.2} />
          </mesh>

          {/* Desk Metal Legs */}
          {[-1.4, 1.4].map((lx, j) => (
            <mesh key={j} position={[lx, 0.37, 0]}>
              <cylinderGeometry args={[0.04, 0.04, 0.74, 12]} />
              <meshStandardMaterial color="#475569" metalness={0.8} />
            </mesh>
          ))}

          {/* Dual Desktop Widescreen Monitors */}
          {[-0.7, 0.7].map((mx, k) => (
            <group key={k} position={[mx, 1.15, -0.2]}>
              <mesh castShadow>
                <boxGeometry args={[1.1, 0.65, 0.05]} />
                <meshStandardMaterial color="#0f172a" />
              </mesh>
              <mesh position={[0, 0, 0.03]}>
                <planeGeometry args={[1.04, 0.58]} />
                <meshBasicMaterial color="#0284c7" />
              </mesh>
              {/* Stand */}
              <mesh position={[0, -0.36, 0]}>
                <cylinderGeometry args={[0.03, 0.03, 0.25, 8]} />
                <meshStandardMaterial color="#64748b" />
              </mesh>
            </group>
          ))}

          {/* Operator Keyboard & Mouse */}
          <mesh position={[0, 0.8, 0.2]}>
            <boxGeometry args={[0.7, 0.02, 0.25]} />
            <meshStandardMaterial color="#334155" />
          </mesh>

          {/* Ergonomic Mesh Operator Chair */}
          <group position={[0, 0, 1.1]}>
            <mesh position={[0, 0.45, 0]}>
              <boxGeometry args={[0.6, 0.1, 0.6]} />
              <meshStandardMaterial color="#0f172a" />
            </mesh>
            <mesh position={[0, 0.85, -0.25]} rotation={[0.1, 0, 0]}>
              <boxGeometry args={[0.55, 0.7, 0.08]} />
              <meshStandardMaterial color="#1e293b" />
            </mesh>
            <mesh position={[0, 0.22, 0]}>
              <cylinderGeometry args={[0.05, 0.05, 0.45, 8]} />
              <meshStandardMaterial color="#64748b" metalness={0.8} />
            </mesh>
          </group>
        </group>
      ))}

      {/* 3. Server Enclosure Racks (Back Wall of CCR) */}
      <group position={[0, 1.1, 4.5]}>
        {[-3, -1, 1, 3].map((rx, idx) => (
          <group key={idx} position={[rx, 0, 0]}>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[1.0, 2.2, 0.9]} />
              <meshStandardMaterial color="#0b1120" roughness={0.3} metalness={0.7} />
            </mesh>
            {/* Server LED Activity Rows */}
            <mesh position={[0, 0.2, 0.46]}>
              <planeGeometry args={[0.8, 1.4]} />
              <meshBasicMaterial color="#042f2e" />
            </mesh>
            {/* Blinking Status LED cluster */}
            {[-0.2, 0, 0.2].map((lx, lidx) => (
              <mesh key={lidx} position={[lx, 0.6, 0.47]}>
                <circleGeometry args={[0.03, 8]} />
                <meshBasicMaterial color={lidx === 1 ? '#00f2fe' : '#22c55e'} />
              </mesh>
            ))}
          </group>
        ))}
      </group>
    </group>
  );
};
