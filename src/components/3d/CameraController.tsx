import React, { useEffect, useRef } from 'react';
import { useThree, useFrame } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import * as THREE from 'three';
import { useBuildingStore } from '../../store/useBuildingStore';
import { FLOORS_DATA } from '../../data/floors';

export const CameraController: React.FC = () => {
  const { camera } = useThree();
  const controlsRef = useRef<OrbitControlsImpl>(null);

  const selectedFloorId = useBuildingStore((s) => s.selectedFloorId);
  const isExploded = useBuildingStore((s) => s.isExploded);
  const explosionMultiplier = useBuildingStore((s) => s.explosionMultiplier);
  const cameraPreset = useBuildingStore((s) => s.cameraPreset);
  const autoRotate = useBuildingStore((s) => s.autoRotate);

  // Target positions for smooth lerp transitions
  const targetCamPos = useRef(new THREE.Vector3(55, 45, 65));
  const targetLookAt = useRef(new THREE.Vector3(0, 12, 0));
  const isTransitioning = useRef(true);

  // Calculate target camera positions based on state changes
  useEffect(() => {
    isTransitioning.current = true;

    // Selected floor focus
    if (selectedFloorId) {
      const floorIndex = FLOORS_DATA.findIndex((f) => f.id === selectedFloorId);
      const floor = FLOORS_DATA[floorIndex];
      if (floor) {
        const floorY = isExploded
          ? floorIndex * 12 * explosionMultiplier + floor.height / 2
          : floor.baseElevation + floor.height / 2;

        targetLookAt.current.set(0, floorY, 0);

        // Position camera angled toward the selected floor
        const dist = Math.max(floor.dimensions.width, floor.dimensions.length) * 1.35;
        targetCamPos.current.set(dist * 0.85, floorY + 14, dist * 0.95);
        return;
      }
    }

    // Default building framing
    const centerY = isExploded ? ((FLOORS_DATA.length - 1) * 12 * explosionMultiplier) / 2 : 12;
    targetLookAt.current.set(0, centerY, 0);

    const zoomScale = isExploded ? 1.35 : 1.0;

    switch (cameraPreset) {
      case 'iso':
        targetCamPos.current.set(55 * zoomScale, (42 + centerY * 0.5) * zoomScale, 65 * zoomScale);
        break;
      case 'top':
        targetCamPos.current.set(0.01, 95 * zoomScale, 0);
        break;
      case 'front':
        targetCamPos.current.set(0, (22 + centerY) * zoomScale, 75 * zoomScale);
        break;
      case 'side':
        targetCamPos.current.set(85 * zoomScale, (22 + centerY) * zoomScale, 0);
        break;
      case 'focus':
        targetCamPos.current.set(40, centerY + 10, 45);
        break;
    }
  }, [selectedFloorId, isExploded, explosionMultiplier, cameraPreset]);

  // Smooth lerp camera movement
  useFrame((_, delta) => {
    if (!controlsRef.current) return;

    if (isTransitioning.current) {
      const factor = 1 - Math.exp(-6 * delta);

      camera.position.lerp(targetCamPos.current, factor);
      controlsRef.current.target.lerp(targetLookAt.current, factor);
      controlsRef.current.update();

      // Stop high-frequency lerp once within small distance
      if (
        camera.position.distanceTo(targetCamPos.current) < 0.1 &&
        controlsRef.current.target.distanceTo(targetLookAt.current) < 0.1
      ) {
        isTransitioning.current = false;
      }
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      enableDamping
      dampingFactor={0.08}
      rotateSpeed={0.8}
      zoomSpeed={1.0}
      panSpeed={0.8}
      minDistance={10}
      maxDistance={240}
      maxPolarAngle={Math.PI / 2 + 0.05} // Prevent camera going beneath the ground
      autoRotate={autoRotate}
      autoRotateSpeed={0.8}
      makeDefault
    />
  );
};
