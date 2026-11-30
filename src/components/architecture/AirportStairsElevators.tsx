import React from 'react';
import * as THREE from 'three';

interface ElevatorsProps {
  currentFloorElevation: number;
}

export const AirportStairsElevators: React.FC<ElevatorsProps> = () => {
  const shaftHeight = 4.2;

  return (
    <group position={[-20, 0, 10]}>
      {/* 1. Elevator Shaft Enclosure at Current Level */}
      <group position={[0, shaftHeight / 2, 0]}>
        {/* Rear Wall */}
        <mesh position={[0, 0, -2]}>
          <boxGeometry args={[4, shaftHeight, 0.2]} />
          <meshStandardMaterial color="#0f172a" metalness={0.7} />
        </mesh>
        {/* Side Walls */}
        <mesh position={[-2, 0, 0]}>
          <boxGeometry args={[0.2, shaftHeight, 4]} />
          <meshStandardMaterial color="#0f172a" metalness={0.7} />
        </mesh>
        <mesh position={[2, 0, 0]}>
          <boxGeometry args={[0.2, shaftHeight, 4]} />
          <meshStandardMaterial color="#0f172a" metalness={0.7} />
        </mesh>

        {/* Glazed Front with Elevator Sliding Doors */}
        <group position={[0, -shaftHeight / 2 + 1.25, 2]}>
          {/* Left Door */}
          <mesh position={[-0.7, 0, 0]}>
            <boxGeometry args={[1.3, 2.5, 0.08]} />
            <meshStandardMaterial color="#38bdf8" metalness={0.9} roughness={0.1} />
          </mesh>
          {/* Right Door */}
          <mesh position={[0.7, 0, 0]}>
            <boxGeometry args={[1.3, 2.5, 0.08]} />
            <meshStandardMaterial color="#38bdf8" metalness={0.9} roughness={0.1} />
          </mesh>
          {/* Door Header Indicator Screen */}
          <mesh position={[0, 1.45, 0.05]}>
            <planeGeometry args={[1.2, 0.3]} />
            <meshBasicMaterial color="#0284c7" />
          </mesh>
        </group>
      </group>

      {/* Floor Call Button Stanchion */}
      <group position={[2.6, 1.1, 1.8]}>
        <mesh>
          <boxGeometry args={[0.15, 0.35, 0.08]} />
          <meshStandardMaterial color="#1e293b" />
        </mesh>
        <mesh position={[0, 0.05, 0.05]}>
          <circleGeometry args={[0.04, 16]} />
          <meshBasicMaterial color="#00f2fe" />
        </mesh>
      </group>

      {/* 2. Public Stairwell Flight Structure */}
      <group position={[7, 0, 0]}>
        {/* Stair Steps */}
        {[0, 1, 2, 3, 4, 5, 6, 7].map((stepIdx) => (
          <mesh
            key={stepIdx}
            position={[0, stepIdx * 0.25 + 0.125, -stepIdx * 0.38 + 1]}
            receiveShadow
          >
            <boxGeometry args={[2.4, 0.25, 0.38]} />
            <meshStandardMaterial color="#334155" roughness={0.6} />
          </mesh>
        ))}

        {/* Stainless Steel Handrail */}
        <group position={[-1.2, 1.0, 0]}>
          <mesh position={[0, 0.8, -0.5]} rotation={[0.55, 0, 0]}>
            <cylinderGeometry args={[0.03, 0.03, 3.8, 12]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.9} />
          </mesh>
        </group>
      </group>
    </group>
  );
};
