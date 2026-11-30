import React from 'react';
import * as THREE from 'three';
import { Html } from '@react-three/drei';
import { ELVDeviceData } from '../../types/device.types';
import { ELVSystemId } from '../../types/system.types';
import { Device3DSymbol } from './Device3DSymbols';
import { ELV_SYSTEMS_LIST } from '../../data/systems';
import { useELVStore } from '../../store/useELVStore';

interface ELVDeviceProps {
  device: ELVDeviceData;
  isSelected: boolean;
  isHovered: boolean;
  isDimmed: boolean;
  onSelect: () => void;
  onPointerOver: () => void;
  onPointerOut: () => void;
}

export const ELVDevice: React.FC<ELVDeviceProps> = ({
  device,
  isSelected,
  isHovered,
  isDimmed,
  onSelect,
  onPointerOver,
  onPointerOut,
}) => {
  const systemMeta = ELV_SYSTEMS_LIST.find((s) => s.id === device.system);
  const systemColor = systemMeta?.color || '#00f2fe';

  const rotRad = ((device.rotation || 0) * Math.PI) / 180;
  const showLabel = isSelected || isHovered;

  return (
    <group
      position={[device.position.x, device.position.y, device.position.z]}
      rotation={[0, rotRad, 0]}
      onClick={(e) => {
        e.stopPropagation();
        onSelect();
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        onPointerOver();
      }}
      onPointerOut={() => {
        onPointerOut();
      }}
    >
      {/* 3D Distinguishable Engineering Symbol */}
      <Device3DSymbol
        deviceType={device.deviceType}
        system={device.system}
        isSelected={isSelected}
        isDimmed={isDimmed}
        color={systemColor}
      />

      {/* Selected Halo Ring & Highlight Effect */}
      {isSelected && (
        <group>
          {/* Ground Projection Target Ring */}
          <mesh position={[0, -device.position.y + 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.9, 1.1, 32]} />
            <meshBasicMaterial color="#00f2fe" transparent opacity={0.8} side={THREE.DoubleSide} />
          </mesh>

          {/* Vertical Plumb Tracing Line down to Floor */}
          <mesh position={[0, -device.position.y / 2, 0]}>
            <cylinderGeometry args={[0.02, 0.02, device.position.y, 8]} />
            <meshBasicMaterial color="#00f2fe" transparent opacity={0.6} />
          </mesh>

          {/* Spherical Selection Aura */}
          <mesh>
            <sphereGeometry args={[1.2, 16, 16]} />
            <meshBasicMaterial color="#00f2fe" wireframe transparent opacity={0.35} />
          </mesh>
        </group>
      )}

      {/* Hover Spotlight Ring */}
      {isHovered && !isSelected && (
        <mesh position={[0, -device.position.y + 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.6, 0.8, 24]} />
          <meshBasicMaterial color={systemColor} transparent opacity={0.6} side={THREE.DoubleSide} />
        </mesh>
      )}

      {/* Selective 3D Label: Only on Hover or Selection to avoid clutter */}
      {showLabel && (
        <Html
          position={[0, 1.4, 0]}
          center
          distanceFactor={40}
          zIndexRange={[200, 50]}
        >
          <div
            className={`pointer-events-none px-2.5 py-1.5 rounded-md backdrop-blur-md text-left whitespace-nowrap shadow-xl border transition-all ${
              isSelected
                ? 'bg-slate-950/95 border-cyan-400 text-cyan-200 ring-2 ring-cyan-400/30'
                : 'bg-slate-900/90 border-slate-700 text-slate-200'
            }`}
          >
            <div className="flex items-center gap-1.5 mb-0.5">
              <span
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: systemColor }}
              />
              <span className="font-mono text-[10px] font-bold text-white tracking-wider">
                {device.id}
              </span>
            </div>
            <div className="text-[11px] font-medium text-slate-300">
              {device.name}
            </div>
            <div className="flex items-center gap-2 mt-0.5 text-[9px] font-mono text-slate-400">
              <span>{device.zone}</span>
              <span>•</span>
              <span
                className="px-1 rounded"
                style={{
                  backgroundColor:
                    device.installationStatus === 'Commissioned'
                      ? '#065f46'
                      : device.installationStatus === 'Installed'
                      ? '#1e3a8a'
                      : '#374151',
                  color: '#e2e8f0',
                }}
              >
                {device.installationStatus}
              </span>
            </div>
          </div>
        </Html>
      )}
    </group>
  );
};
