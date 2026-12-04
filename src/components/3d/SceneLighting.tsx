import React from 'react';
import { useGraphicsStore, GRAPHICS_PRESETS } from '../../store/useGraphicsStore';

export const SceneLighting: React.FC = () => {
  const quality = useGraphicsStore((s) => s.quality);
  const preset = GRAPHICS_PRESETS[quality];

  return (
    <>
      {/* Soft horizon atmospheric haze blending airport ground into warm sky */}
      <fog attach="fog" args={['#EBF1F6', 235, 580]} />

      {/* Warm daylight ambient & sky-earth hemisphere fill */}
      <ambientLight intensity={1.15} color="#FFFBF2" />
      <hemisphereLight args={['#E0F2FE', '#D6CEBE', 1.05]} />

      {/* Warm afternoon sun directional light */}
      <directionalLight
        position={[68, 95, 62]}
        intensity={1.75}
        color="#FFF7E8"
        castShadow={preset.shadows}
        shadow-mapSize-width={preset.shadowMapSize}
        shadow-mapSize-height={preset.shadowMapSize}
        shadow-camera-far={260}
        shadow-camera-left={-75}
        shadow-camera-right={75}
        shadow-camera-top={75}
        shadow-camera-bottom={-75}
        shadow-bias={-0.0002}
      />
    </>
  );
};
