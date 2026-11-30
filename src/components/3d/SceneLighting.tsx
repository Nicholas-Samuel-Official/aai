import React from 'react';

export const SceneLighting: React.FC = () => {
  return (
    <>
      {/* Engineering Scene Depth Fog - relaxed to prevent obscuring interior pathways */}
      <fog attach="fog" args={['#080c14', 180, 550]} />

      {/* High-Clarity Daylight Balanced Ambient Light */}
      <ambientLight intensity={1.6} color="#e2e8f0" />

      {/* Primary Key Light (Overhead Terminal Sun Angle) */}
      <directionalLight
        position={[45, 90, 50]}
        intensity={1.8}
        color="#ffffff"
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-far={250}
        shadow-camera-left={-70}
        shadow-camera-right={70}
        shadow-camera-top={70}
        shadow-camera-bottom={-70}
        shadow-bias={-0.0001}
      />

      {/* Secondary Fill Light from Opposite Elevation */}
      <directionalLight position={[-50, 70, -45]} intensity={1.3} color="#f1f5f9" />

      {/* Cyan Rim Light for BIM Architectural Edge Definition */}
      <directionalLight position={[-60, 40, -50]} intensity={1.0} color="#00f2fe" />

      {/* Soft Upward Ground Bounce Fill */}
      <directionalLight position={[0, -30, 0]} intensity={0.6} color="#38bdf8" />

      {/* Natural Terminal Sky/Ground Gradient Light */}
      <hemisphereLight args={['#ffffff', '#1e293b', 1.2]} />
    </>
  );
};
