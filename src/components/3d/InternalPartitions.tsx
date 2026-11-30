import React from 'react';
import * as THREE from 'three';
import { FloorId } from '../../types/floor';

interface InternalPartitionsProps {
  floorId: FloorId;
  width: number;
  length: number;
  height: number;
  isSelected: boolean;
  isDimmed: boolean;
  wireframe: boolean;
}

export const InternalPartitions: React.FC<InternalPartitionsProps> = ({
  floorId,
  width,
  length,
  height,
  isSelected,
  isDimmed,
  wireframe,
}) => {
  const wallHeight = height * 0.75;
  const wallColor = isSelected ? '#1e3a5f' : isDimmed ? '#0c1626' : '#1e293b';
  const edgeColor = isSelected ? '#38bdf8' : isDimmed ? '#1e293b' : '#475569';
  const accentColor = isSelected ? '#00f2fe' : '#0284c7';
  const opacity = isDimmed ? 0.2 : 0.85;

  // Render specific layout based on floor role
  switch (floorId) {
    case 'l0_basement':
      return (
        <group position={[0, wallHeight / 2, 0]}>
          {/* Main Telecom Room (MTR) Secure Enclosure */}
          <group position={[-width * 0.28, 0, -length * 0.25]}>
            <mesh receiveShadow castShadow>
              <boxGeometry args={[10, wallHeight, 8]} />
              <meshStandardMaterial color="#0c4a6e" wireframe={wireframe} transparent opacity={opacity} />
            </mesh>
            <lineSegments>
              <edgesGeometry args={[new THREE.BoxGeometry(10, wallHeight, 8)]} />
              <lineBasicMaterial color="#38bdf8" />
            </lineSegments>
          </group>

          {/* MEP Plant Room Dividers */}
          <group position={[width * 0.25, 0, -length * 0.2]}>
            <mesh receiveShadow castShadow>
              <boxGeometry args={[14, wallHeight, 9]} />
              <meshStandardMaterial color={wallColor} wireframe={wireframe} transparent opacity={opacity} />
            </mesh>
            <lineSegments>
              <edgesGeometry args={[new THREE.BoxGeometry(14, wallHeight, 9)]} />
              <lineBasicMaterial color={edgeColor} />
            </lineSegments>
          </group>

          {/* Baggage Handling System (BHS) Sorting Conveyor Mockup Loops */}
          {[-8, 4, 16].map((xOffset, i) => (
            <group key={i} position={[xOffset, -wallHeight / 2 + 0.6, length * 0.18]}>
              <mesh>
                <boxGeometry args={[9, 0.6, 5]} />
                <meshStandardMaterial
                  color={isSelected ? '#0284c7' : '#1e293b'}
                  wireframe={wireframe}
                  transparent
                  opacity={opacity}
                />
              </mesh>
              <lineSegments>
                <edgesGeometry args={[new THREE.BoxGeometry(9, 0.6, 5)]} />
                <lineBasicMaterial color="#38bdf8" transparent opacity={0.6} />
              </lineSegments>
            </group>
          ))}
        </group>
      );

    case 'l1_arrival':
      return (
        <group position={[0, wallHeight / 2, 0]}>
          {/* Customs & Immigration Control Barrier */}
          <group position={[0, 0, -length * 0.22]}>
            <mesh receiveShadow castShadow>
              <boxGeometry args={[width * 0.85, wallHeight * 0.8, 0.4]} />
              <meshStandardMaterial color={wallColor} wireframe={wireframe} transparent opacity={opacity} />
            </mesh>
            <lineSegments>
              <edgesGeometry args={[new THREE.BoxGeometry(width * 0.85, wallHeight * 0.8, 0.4)]} />
              <lineBasicMaterial color={accentColor} />
            </lineSegments>
          </group>

          {/* Baggage Reclaim Carousels (Oval/Rectangular belts) */}
          {[-15, 0, 15].map((xPos, idx) => (
            <group key={idx} position={[xPos, -wallHeight / 2 + 0.4, length * 0.12]}>
              <mesh receiveShadow>
                <boxGeometry args={[7, 0.45, 12]} />
                <meshStandardMaterial
                  color={isSelected ? '#0e7490' : '#1e293b'}
                  wireframe={wireframe}
                  transparent
                  opacity={opacity}
                />
              </mesh>
              <lineSegments>
                <edgesGeometry args={[new THREE.BoxGeometry(7, 0.45, 12)]} />
                <lineBasicMaterial color="#2dd4bf" />
              </lineSegments>
            </group>
          ))}
        </group>
      );

    case 'l2_mezzanine':
      return (
        <group position={[0, wallHeight / 2, 0]}>
          {/* Airline Operations Offices & Meeting Pods */}
          {[-12, 0, 12].map((xOffset, i) => (
            <group key={i} position={[xOffset, 0, -length * 0.2]}>
              <mesh receiveShadow castShadow>
                <boxGeometry args={[8, wallHeight, 6]} />
                <meshStandardMaterial color={wallColor} wireframe={wireframe} transparent opacity={opacity} />
              </mesh>
              <lineSegments>
                <edgesGeometry args={[new THREE.BoxGeometry(8, wallHeight, 6)]} />
                <lineBasicMaterial color="#818cf8" />
              </lineSegments>
            </group>
          ))}

          {/* Central Void Balustrade Edge Railing */}
          <group position={[0, -wallHeight / 2 + 0.6, length * 0.2]}>
            <mesh>
              <boxGeometry args={[width * 0.8, 1.2, 0.2]} />
              <meshPhysicalMaterial
                color="#6366f1"
                transmission={0.8}
                transparent
                opacity={0.5}
                roughness={0.1}
              />
            </mesh>
            <lineSegments>
              <edgesGeometry args={[new THREE.BoxGeometry(width * 0.8, 1.2, 0.2)]} />
              <lineBasicMaterial color="#818cf8" />
            </lineSegments>
          </group>
        </group>
      );

    case 'l3_departure':
      return (
        <group position={[0, wallHeight / 2, 0]}>
          {/* Check-In Counter Islands (4 parallel islands with queuing space) */}
          {[-16, -6, 6, 16].map((xPos, idx) => (
            <group key={idx} position={[xPos, -wallHeight / 2 + 0.6, -length * 0.2]}>
              <mesh receiveShadow castShadow>
                <boxGeometry args={[4.5, 1.2, 14]} />
                <meshStandardMaterial
                  color={isSelected ? '#0891b2' : '#1e293b'}
                  wireframe={wireframe}
                  transparent
                  opacity={opacity}
                />
              </mesh>
              <lineSegments>
                <edgesGeometry args={[new THREE.BoxGeometry(4.5, 1.2, 14)]} />
                <lineBasicMaterial color="#22d3ee" />
              </lineSegments>
            </group>
          ))}

          {/* Central Security Hold Area (SHA) Screening Pods */}
          <group position={[0, 0, length * 0.15]}>
            <mesh receiveShadow castShadow>
              <boxGeometry args={[width * 0.7, wallHeight * 0.7, 0.3]} />
              <meshStandardMaterial color={wallColor} wireframe={wireframe} transparent opacity={opacity} />
            </mesh>
            <lineSegments>
              <edgesGeometry args={[new THREE.BoxGeometry(width * 0.7, wallHeight * 0.7, 0.3)]} />
              <lineBasicMaterial color="#38bdf8" />
            </lineSegments>
          </group>
        </group>
      );

    case 'l4_cip_lounge':
      return (
        <group position={[0, wallHeight / 2, 0]}>
          {/* VIP Suites & Private Lounges */}
          {[-10, 10].map((xPos, idx) => (
            <group key={idx} position={[xPos, 0, -length * 0.18]}>
              <mesh receiveShadow castShadow>
                <boxGeometry args={[11, wallHeight, 9]} />
                <meshStandardMaterial color="#1e2235" wireframe={wireframe} transparent opacity={opacity} />
              </mesh>
              <lineSegments>
                <edgesGeometry args={[new THREE.BoxGeometry(11, wallHeight, 9)]} />
                <lineBasicMaterial color="#fbbf24" />
              </lineSegments>
            </group>
          ))}

          {/* Observation Gallery Glazed Divider */}
          <group position={[0, -wallHeight / 2 + 0.6, length * 0.28]}>
            <mesh>
              <boxGeometry args={[width * 0.85, 1.2, 0.15]} />
              <meshPhysicalMaterial
                color="#fbbf24"
                transmission={0.85}
                transparent
                opacity={0.4}
                roughness={0.1}
              />
            </mesh>
            <lineSegments>
              <edgesGeometry args={[new THREE.BoxGeometry(width * 0.85, 1.2, 0.15)]} />
              <lineBasicMaterial color="#f59e0b" />
            </lineSegments>
          </group>
        </group>
      );

    default:
      return null;
  }
};
