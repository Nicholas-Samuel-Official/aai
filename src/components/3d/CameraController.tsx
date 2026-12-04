import React, { useEffect, useRef } from 'react';
import { useThree, useFrame } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import * as THREE from 'three';
import { useBuildingStore } from '../../store/useBuildingStore';
import { FLOORS_DATA } from '../../data/floors';

export const CameraController: React.FC = () => {
  const { camera, invalidate } = useThree();
  const controlsRef = useRef<OrbitControlsImpl>(null);

  const selectedFloorId = useBuildingStore((s) => s.selectedFloorId);
  const isExteriorView = useBuildingStore((s) => s.isExteriorView);
  const isExploded = useBuildingStore((s) => s.isExploded);
  const explosionMultiplier = useBuildingStore((s) => s.explosionMultiplier);
  const cameraPreset = useBuildingStore((s) => s.cameraPreset);
  const autoRotate = useBuildingStore((s) => s.autoRotate);

  const targetCamPos = useRef(new THREE.Vector3(52, 23, 72));
  const targetLookAt = useRef(new THREE.Vector3(4, 14, -4));
  const isTransitioning = useRef(true);

  useEffect(() => {
    isTransitioning.current = true;
    invalidate();

    if (selectedFloorId) {
      const floorIndex = FLOORS_DATA.findIndex((f) => f.id === selectedFloorId);
      const floor = FLOORS_DATA[floorIndex];
      if (floor) {
        const floorY = isExploded
          ? floorIndex * 12 * explosionMultiplier + floor.height / 2
          : floor.baseElevation + floor.height / 2;

        targetLookAt.current.set(0, floorY, 0);
        const dist = Math.max(floor.dimensions.width, floor.dimensions.length) * 1.25;
        targetCamPos.current.set(dist * 0.8, floorY + 13, dist * 0.9);
        return;
      }
    }

    if (isExteriorView && cameraPreset === 'exterior') {
      targetLookAt.current.set(5, 13, -4);
      targetCamPos.current.set(52, 23, 72);
      return;
    }

    const centerY = isExploded ? ((FLOORS_DATA.length - 1) * 12 * explosionMultiplier) / 2 : 12;
    targetLookAt.current.set(0, centerY, 0);
    const zoomScale = isExploded ? 1.35 : 1.0;

    switch (cameraPreset) {
      case 'exterior':
        targetLookAt.current.set(5, 13, -4);
        targetCamPos.current.set(52, 23, 72);
        break;
      case 'iso':
        targetCamPos.current.set(48 * zoomScale, (36 + centerY * 0.45) * zoomScale, 58 * zoomScale);
        break;
      case 'top':
        targetCamPos.current.set(0.01, 95 * zoomScale, 0);
        break;
      case 'front':
        targetCamPos.current.set(0, (20 + centerY) * zoomScale, 72 * zoomScale);
        break;
      case 'side':
        targetCamPos.current.set(82 * zoomScale, (20 + centerY) * zoomScale, 0);
        break;
      case 'focus':
        targetCamPos.current.set(38, centerY + 10, 44);
        break;
    }
  }, [selectedFloorId, isExteriorView, isExploded, explosionMultiplier, cameraPreset, invalidate]);

  useFrame((_, delta) => {
    if (!controlsRef.current) return;

    if (isTransitioning.current) {
      const factor = 1 - Math.exp(-7 * Math.min(delta, 0.1));
      camera.position.lerp(targetCamPos.current, factor);
      controlsRef.current.target.lerp(targetLookAt.current, factor);
      controlsRef.current.update();
      invalidate();

      if (
        camera.position.distanceTo(targetCamPos.current) < 0.12 &&
        controlsRef.current.target.distanceTo(targetLookAt.current) < 0.12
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
      rotateSpeed={0.85}
      zoomSpeed={1.0}
      panSpeed={0.85}
      touches={{
        ONE: THREE.TOUCH.ROTATE,
        TWO: THREE.TOUCH.DOLLY_PAN,
      }}
      minDistance={10}
      maxDistance={240}
      maxPolarAngle={Math.PI / 2 - 0.02}
      autoRotate={autoRotate}
      autoRotateSpeed={0.6}
      onChange={() => invalidate()}
      makeDefault
    />
  );
};
