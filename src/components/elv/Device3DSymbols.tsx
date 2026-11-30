import React from 'react';
import * as THREE from 'three';
import { ELVSystemId } from '../../types/system.types';

interface SymbolProps {
  deviceType: string;
  system: ELVSystemId;
  isSelected: boolean;
  isDimmed: boolean;
  color: string;
}

export const Device3DSymbol: React.FC<SymbolProps> = ({
  deviceType,
  system,
  isSelected,
  isDimmed,
  color,
}) => {
  const primaryColor = isSelected ? '#00f2fe' : color;
  const opacity = isDimmed ? 0.35 : 1.0;
  const roughness = 0.3;
  const metalness = 0.5;

  // ----------------------------------------------------
  // A. FIRE ALARM SYSTEM SYMBOLS
  // ----------------------------------------------------
  if (system === 'fire_alarm') {
    if (deviceType === 'facp') {
      // Fire Alarm Control Panel (Wall/Floor Cabinet)
      return (
        <group scale={[0.9, 0.9, 0.9]}>
          {/* Main Red Cabinet */}
          <mesh castShadow receiveShadow>
            <boxGeometry args={[1.2, 1.8, 0.4]} />
            <meshStandardMaterial color={primaryColor} roughness={roughness} metalness={metalness} transparent opacity={opacity} />
          </mesh>
          {/* Glass LCD Display Window */}
          <mesh position={[0, 0.3, 0.21]}>
            <planeGeometry args={[0.8, 0.5]} />
            <meshBasicMaterial color="#0284c7" />
          </mesh>
          {/* Control Keypad / Bezel */}
          <mesh position={[0, -0.35, 0.21]}>
            <planeGeometry args={[0.8, 0.4]} />
            <meshBasicMaterial color="#1e293b" />
          </mesh>
          {/* Status LEDs */}
          <mesh position={[-0.25, 0.65, 0.21]}>
            <circleGeometry args={[0.04, 8]} />
            <meshBasicMaterial color="#22c55e" />
          </mesh>
          <mesh position={[-0.1, 0.65, 0.21]}>
            <circleGeometry args={[0.04, 8]} />
            <meshBasicMaterial color="#eab308" />
          </mesh>
        </group>
      );
    }

    if (deviceType === 'mcp') {
      // Manual Call Point (Red Break-Glass Box)
      return (
        <group scale={[0.8, 0.8, 0.8]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[0.6, 0.6, 0.25]} />
            <meshStandardMaterial color={primaryColor} roughness={0.2} metalness={0.4} transparent opacity={opacity} />
          </mesh>
          {/* White Center Faceplate */}
          <mesh position={[0, 0, 0.13]}>
            <planeGeometry args={[0.42, 0.42]} />
            <meshBasicMaterial color="#f8fafc" />
          </mesh>
          {/* Black Finger Break Symbol */}
          <mesh position={[0, 0, 0.135]}>
            <ringGeometry args={[0.06, 0.12, 16]} />
            <meshBasicMaterial color="#0f172a" />
          </mesh>
        </group>
      );
    }

    // Default: Addressable Smoke/Heat Detector (Ceiling Disc)
    return (
      <group scale={[0.85, 0.85, 0.85]}>
        {/* Base Flange Disc */}
        <mesh position={[0, 0.08, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.5, 0.55, 0.16, 24]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.3} transparent opacity={opacity} />
        </mesh>
        {/* Center Optical Chamber */}
        <mesh position={[0, -0.06, 0]}>
          <cylinderGeometry args={[0.35, 0.42, 0.15, 20]} />
          <meshStandardMaterial color={primaryColor} roughness={0.4} metalness={0.2} transparent opacity={opacity} />
        </mesh>
        {/* Blinking Red LED Ring */}
        <mesh position={[0, -0.15, 0]}>
          <sphereGeometry args={[0.08, 12, 12]} />
          <meshBasicMaterial color={isSelected ? '#00f2fe' : '#ef4444'} />
        </mesh>
      </group>
    );
  }

  // ----------------------------------------------------
  // B. VESDA SYSTEM SYMBOLS
  // ----------------------------------------------------
  if (system === 'vesda') {
    if (deviceType === 'vesda_unit') {
      // VESDA Laser Aspirating Unit
      return (
        <group scale={[0.85, 0.85, 0.85]}>
          {/* Main Orange Enclosure */}
          <mesh castShadow receiveShadow>
            <boxGeometry args={[1.0, 1.4, 0.45]} />
            <meshStandardMaterial color={primaryColor} roughness={0.3} metalness={0.5} transparent opacity={opacity} />
          </mesh>
          {/* Top 4 Sampling Pipe Ports */}
          {[-0.3, -0.1, 0.1, 0.3].map((px, i) => (
            <mesh key={i} position={[px, 0.78, 0]}>
              <cylinderGeometry args={[0.06, 0.06, 0.22, 12]} />
              <meshStandardMaterial color="#64748b" metalness={0.8} />
            </mesh>
          ))}
          {/* Flow Bar Graph Display Screen */}
          <mesh position={[0, 0.15, 0.23]}>
            <planeGeometry args={[0.65, 0.45]} />
            <meshBasicMaterial color="#0f172a" />
          </mesh>
          {/* Aspirating Flow Indicator Bar */}
          <mesh position={[0, 0.15, 0.24]}>
            <planeGeometry args={[0.5, 0.08]} />
            <meshBasicMaterial color="#22c55e" />
          </mesh>
        </group>
      );
    }

    // VESDA Field Sampling Point (Capillary Cone)
    return (
      <group scale={[0.75, 0.75, 0.75]}>
        <mesh position={[0, 0.15, 0]}>
          <cylinderGeometry args={[0.08, 0.08, 0.3, 12]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.8} />
        </mesh>
        <mesh position={[0, -0.1, 0]}>
          <coneGeometry args={[0.3, 0.35, 16]} />
          <meshStandardMaterial color={primaryColor} roughness={0.3} transparent opacity={opacity} />
        </mesh>
      </group>
    );
  }

  // ----------------------------------------------------
  // C. PAVA SYSTEM SYMBOLS
  // ----------------------------------------------------
  if (system === 'pava') {
    if (deviceType === 'pava_ceiling_speaker') {
      // Ceiling Recessed Round Speaker
      return (
        <group scale={[0.9, 0.9, 0.9]}>
          <mesh position={[0, 0.05, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.55, 0.55, 0.1, 24]} />
            <meshStandardMaterial color="#f1f5f9" roughness={0.2} transparent opacity={opacity} />
          </mesh>
          {/* Perforated Speaker Grille Ring */}
          <mesh position={[0, -0.01, 0]}>
            <cylinderGeometry args={[0.42, 0.42, 0.08, 20]} />
            <meshStandardMaterial color={primaryColor} roughness={0.6} metalness={0.2} transparent opacity={opacity} />
          </mesh>
          {/* Center Sound Cone */}
          <mesh position={[0, -0.06, 0]}>
            <coneGeometry args={[0.2, 0.1, 16]} />
            <meshStandardMaterial color="#1e293b" />
          </mesh>
        </group>
      );
    }

    if (deviceType === 'pava_wall_speaker') {
      // Angled Wall Box Speaker
      return (
        <group scale={[0.8, 0.8, 0.8]}>
          <mesh castShadow receiveShadow rotation={[0.2, 0, 0]}>
            <boxGeometry args={[0.7, 0.9, 0.4]} />
            <meshStandardMaterial color={primaryColor} roughness={0.4} metalness={0.2} transparent opacity={opacity} />
          </mesh>
          {/* Acoustic Cloth Grille */}
          <mesh position={[0, 0.05, 0.22]} rotation={[0.2, 0, 0]}>
            <planeGeometry args={[0.55, 0.7]} />
            <meshBasicMaterial color="#1e293b" />
          </mesh>
        </group>
      );
    }

    if (deviceType === 'pava_horn_speaker') {
      // High-Output Flare Horn Speaker
      return (
        <group scale={[0.8, 0.8, 0.8]} rotation={[0, 0, -Math.PI / 2]}>
          {/* Rear Compression Driver */}
          <mesh position={[-0.3, 0, 0]}>
            <cylinderGeometry args={[0.25, 0.25, 0.4, 16]} />
            <meshStandardMaterial color="#334155" metalness={0.7} />
          </mesh>
          {/* Flared Conical Horn Bell */}
          <mesh position={[0.2, 0, 0]} rotation={[0, 0, -Math.PI / 2]}>
            <cylinderGeometry args={[0.55, 0.22, 0.6, 20, 1, true]} />
            <meshStandardMaterial color={primaryColor} roughness={0.3} metalness={0.4} side={THREE.DoubleSide} transparent opacity={opacity} />
          </mesh>
        </group>
      );
    }

    // Generic PAVA Equipment Module
    return (
      <group scale={[0.8, 0.8, 0.8]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[0.9, 0.6, 0.35]} />
          <meshStandardMaterial color={primaryColor} roughness={0.4} metalness={0.5} transparent opacity={opacity} />
        </mesh>
      </group>
    );
  }

  // ----------------------------------------------------
  // D. CCTV SYSTEM SYMBOLS
  // ----------------------------------------------------
  if (system === 'cctv') {
    if (deviceType === 'cctv_bullet') {
      // Cylindrical Fixed Bullet Camera
      return (
        <group scale={[0.85, 0.85, 0.85]} rotation={[0, 0, 0]}>
          {/* Wall Mount Base / Arm */}
          <mesh position={[0, 0.2, -0.4]}>
            <cylinderGeometry args={[0.15, 0.15, 0.1, 16]} />
            <meshStandardMaterial color="#334155" metalness={0.8} />
          </mesh>
          <mesh position={[0, 0.2, -0.2]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.06, 0.06, 0.4, 12]} />
            <meshStandardMaterial color="#475569" metalness={0.8} />
          </mesh>
          {/* Camera Cylinder Body */}
          <mesh position={[0, 0, 0.1]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.22, 0.22, 0.7, 20]} />
            <meshStandardMaterial color={primaryColor} roughness={0.2} metalness={0.6} transparent opacity={opacity} />
          </mesh>
          {/* Top Sunshield Visor */}
          <mesh position={[0, 0.18, 0.12]}>
            <boxGeometry args={[0.48, 0.05, 0.75]} />
            <meshStandardMaterial color="#1e293b" />
          </mesh>
          {/* Dark Glass Lens Face */}
          <mesh position={[0, 0, 0.46]} rotation={[Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.2, 20]} />
            <meshBasicMaterial color="#0284c7" />
          </mesh>
        </group>
      );
    }

    if (deviceType === 'cctv_dome') {
      // Ceiling Hemispherical Mini-Dome Camera
      return (
        <group scale={[0.85, 0.85, 0.85]}>
          {/* Ceiling Mount Ring */}
          <mesh position={[0, 0.06, 0]} castShadow>
            <cylinderGeometry args={[0.48, 0.48, 0.1, 24]} />
            <meshStandardMaterial color="#f1f5f9" roughness={0.2} transparent opacity={opacity} />
          </mesh>
          {/* Clear / Tinted Dome Bubble */}
          <mesh position={[0, -0.06, 0]} rotation={[Math.PI, 0, 0]}>
            <sphereGeometry args={[0.38, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshPhysicalMaterial
              color={primaryColor}
              transmission={0.85}
              roughness={0.1}
              transparent
              opacity={isDimmed ? 0.3 : 0.75}
            />
          </mesh>
          {/* Internal Gimbal Eye Lens */}
          <mesh position={[0, -0.08, 0]}>
            <sphereGeometry args={[0.2, 16, 16]} />
            <meshStandardMaterial color="#0f172a" roughness={0.1} metalness={0.9} />
          </mesh>
        </group>
      );
    }

    if (deviceType === 'cctv_ptz') {
      // Motorized Pan-Tilt-Zoom (PTZ) Pendant Camera
      return (
        <group scale={[0.9, 0.9, 0.9]}>
          {/* Pendant Mount Stem */}
          <mesh position={[0, 0.4, 0]}>
            <cylinderGeometry args={[0.08, 0.08, 0.5, 16]} />
            <meshStandardMaterial color="#64748b" metalness={0.8} />
          </mesh>
          {/* Upper Pan Housing */}
          <mesh position={[0, 0.1, 0]}>
            <cylinderGeometry args={[0.36, 0.45, 0.25, 20]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.2} transparent opacity={opacity} />
          </mesh>
          {/* Lower Tilt Sphere Housing */}
          <mesh position={[0, -0.15, 0]} castShadow>
            <sphereGeometry args={[0.4, 24, 24]} />
            <meshStandardMaterial color={primaryColor} roughness={0.3} metalness={0.4} transparent opacity={opacity} />
          </mesh>
          {/* Optical Zoom Lens Glass Eye */}
          <mesh position={[0, -0.15, 0.36]}>
            <circleGeometry args={[0.16, 20]} />
            <meshBasicMaterial color="#0284c7" />
          </mesh>
        </group>
      );
    }
  }

  // ----------------------------------------------------
  // E. ACCESS CONTROL SYSTEM SYMBOLS
  // ----------------------------------------------------
  if (system === 'access_control') {
    if (deviceType === 'acs_reader') {
      // Wall Biometric / Smartcard Reader
      return (
        <group scale={[0.8, 0.8, 0.8]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[0.45, 0.8, 0.18]} />
            <meshStandardMaterial color={primaryColor} roughness={0.2} metalness={0.6} transparent opacity={opacity} />
          </mesh>
          {/* Illuminated RFID Target Bezel */}
          <mesh position={[0, 0.15, 0.1]}>
            <planeGeometry args={[0.32, 0.32]} />
            <meshBasicMaterial color="#1e293b" />
          </mesh>
          {/* Access Granted / Denied LED Indicator Bar */}
          <mesh position={[0, -0.22, 0.1]}>
            <planeGeometry args={[0.32, 0.06]} />
            <meshBasicMaterial color={isSelected ? '#00f2fe' : '#22c55e'} />
          </mesh>
        </group>
      );
    }

    if (deviceType === 'acs_controller') {
      // 2/4 Door Access Control Unit (ACU) Cabinet
      return (
        <group scale={[0.85, 0.85, 0.85]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[1.0, 1.2, 0.35]} />
            <meshStandardMaterial color={primaryColor} roughness={0.4} metalness={0.7} transparent opacity={opacity} />
          </mesh>
          {/* Keylock & Diagnostic LEDs */}
          <mesh position={[0.35, 0, 0.18]}>
            <circleGeometry args={[0.05, 12]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.9} />
          </mesh>
        </group>
      );
    }

    // Door Magnet / Lock Device
    return (
      <group scale={[0.8, 0.8, 0.8]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[0.7, 0.25, 0.22]} />
          <meshStandardMaterial color={primaryColor} metalness={0.8} transparent opacity={opacity} />
        </mesh>
      </group>
    );
  }

  // ----------------------------------------------------
  // F. BMS SYSTEM SYMBOLS
  // ----------------------------------------------------
  if (system === 'bms') {
    if (deviceType === 'bms_controller') {
      // BMS DDC Controller Box
      return (
        <group scale={[0.85, 0.85, 0.85]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[1.1, 0.9, 0.4]} />
            <meshStandardMaterial color={primaryColor} roughness={0.3} metalness={0.4} transparent opacity={opacity} />
          </mesh>
          {/* Removable Terminal Blocks (Top & Bottom) */}
          {[-0.42, 0.42].map((py, idx) => (
            <mesh key={idx} position={[0, py, 0]}>
              <boxGeometry args={[0.95, 0.12, 0.35]} />
              <meshStandardMaterial color="#14532d" />
            </mesh>
          ))}
          {/* Status Display Screen */}
          <mesh position={[0, 0, 0.21]}>
            <planeGeometry args={[0.6, 0.35]} />
            <meshBasicMaterial color="#0f172a" />
          </mesh>
        </group>
      );
    }

    // BMS Field Sensor Probe
    return (
      <group scale={[0.75, 0.75, 0.75]}>
        <mesh castShadow receiveShadow>
          <cylinderGeometry args={[0.25, 0.25, 0.3, 16]} />
          <meshStandardMaterial color={primaryColor} roughness={0.3} transparent opacity={opacity} />
        </mesh>
        {/* Sensor Probe Stem */}
        <mesh position={[0, -0.3, 0]}>
          <cylinderGeometry args={[0.06, 0.06, 0.35, 12]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.9} />
        </mesh>
      </group>
    );
  }

  // Fallback generic engineering symbol
  return (
    <mesh castShadow receiveShadow>
      <boxGeometry args={[0.6, 0.6, 0.6]} />
      <meshStandardMaterial color={primaryColor} transparent opacity={opacity} />
    </mesh>
  );
};
