import React from 'react';
import { useGraphicsStore, GRAPHICS_PRESETS } from '../../store/useGraphicsStore';

export const SceneLighting: React.FC = () => {
  const quality = useGraphicsStore((s) => s.quality);
  const preset = GRAPHICS_PRESETS[quality];

  return (
    <>
      {/* Clean daylight depth fog matching light architectural viewport */}
      <fog attach="fog" args={['#E6ECF4', 210, 520]} />

      {/* Balanced ambient & hemisphere illumination (zero extra point lights) */}
      <ambientLight intensity={1.35} color="#ffffff" />
      <hemisphereLight args={['#ffffff', '#94a3b8', 1.0]} />

      {/* Single Primary Directional Light with quality-scaled shadow map */}
      <directionalLight
        position={[50, 85, 55]}
        intensity={1.65}
        color="#ffffff"
        castShadow={preset.shadows}
        shadow-mapSize-width={preset.shadowMapSize}
        shadow-mapSize-height={preset.shadowMapSize}
        shadow-camera-far={220}
        shadow-camera-left={-60}
        shadow-camera-right={60}
        shadow-camera-top={60}
        shadow-camera-bottom={-60}
        shadow-bias={-0.0002}
      />
    </>
  );
};
