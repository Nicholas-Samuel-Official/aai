import React, { useEffect, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { FloorId } from '../../types/floor';
import { useFloorModelStore } from '../../store/useFloorModelStore';
import { UNIT_PLANE_GEO } from '../../utils/threeCache';

interface FloorUnderlayAndModelsProps {
  floorId: FloorId;
}

export const FloorUnderlayAndModels: React.FC<FloorUnderlayAndModelsProps> = React.memo(({ floorId }) => {
  const customModel = useFloorModelStore((s) => s.customModels[floorId]);
  const underlay = useFloorModelStore((s) => s.underlays[floorId]);

  const [loadedScene, setLoadedScene] = useState<THREE.Object3D | null>(null);
  const [underlayTex, setUnderlayTex] = useState<THREE.Texture | null>(null);

  // Load local GLB/GLTF model when configured
  useEffect(() => {
    if (!customModel || !customModel.visible) {
      setLoadedScene(null);
      return;
    }

    let cancelled = false;
    const loader = new GLTFLoader();
    loader.load(
      customModel.objectUrl,
      (gltf) => {
        if (cancelled) return;
        setLoadedScene(gltf.scene);
      },
      undefined,
      () => {
        if (!cancelled) setLoadedScene(null);
      }
    );

    return () => {
      cancelled = true;
    };
  }, [customModel?.objectUrl, customModel?.visible]);

  // Load floor-plan image underlay texture when configured
  useEffect(() => {
    if (!underlay || !underlay.visible) {
      setUnderlayTex(null);
      return;
    }

    let cancelled = false;
    const loader = new THREE.TextureLoader();
    loader.load(underlay.imageUrl, (tex) => {
      if (cancelled) {
        tex.dispose();
        return;
      }
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 4;
      setUnderlayTex(tex);
    });

    return () => {
      cancelled = true;
    };
  }, [underlay?.imageUrl, underlay?.visible]);

  // Clean up GPU texture on change/unmount
  useEffect(() => {
    return () => {
      underlayTex?.dispose();
    };
  }, [underlayTex]);

  return (
    <group>
      {underlay && underlay.visible && underlayTex && (
        <mesh
          geometry={UNIT_PLANE_GEO}
          scale={[underlay.widthMeters, underlay.lengthMeters, 1]}
          position={[underlay.offsetX, 0.035, underlay.offsetZ]}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <meshBasicMaterial
            map={underlayTex}
            transparent
            opacity={underlay.opacity}
            depthWrite={false}
          />
        </mesh>
      )}

      {customModel && customModel.visible && loadedScene && (
        <primitive
          object={loadedScene}
          position={[customModel.offsetX, customModel.offsetY, customModel.offsetZ]}
          rotation={[0, (customModel.rotationYDeg * Math.PI) / 180, 0]}
          scale={[customModel.scale, customModel.scale, customModel.scale]}
        />
      )}
    </group>
  );
});
