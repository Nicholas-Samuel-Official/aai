import React, { useEffect, useRef } from 'react';
import { useThree, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useFirstPersonStore } from '../../store/useFirstPersonStore';
import { useELVStore } from '../../store/useELVStore';
import { useBuildingStore } from '../../store/useBuildingStore';
import { FLOORS_DATA } from '../../data/floors';

export const FirstPersonController: React.FC = () => {
  const { camera, gl } = useThree();

  const isWalkthroughActive = useFirstPersonStore((s) => s.isWalkthroughActive);
  const playerFloorId = useFirstPersonStore((s) => s.playerFloorId);
  const playerPosition = useFirstPersonStore((s) => s.playerPosition);
  const setPlayerPosition = useFirstPersonStore((s) => s.setPlayerPosition);
  const setInteractiveTargetDevice = useFirstPersonStore((s) => s.setInteractiveTargetDevice);
  const exitWalkthrough = useFirstPersonStore((s) => s.exitWalkthrough);

  const devices = useELVStore((s) => s.devices);
  const setSelectedDeviceId = useELVStore((s) => s.setSelectedDeviceId);
  const isExploded = useBuildingStore((s) => s.isExploded);

  // Movement keys state
  const keys = useRef<{ [key: string]: boolean }>({});
  const isPointerLocked = useRef(false);

  // Camera angles
  const yaw = useRef(0);
  const pitch = useRef(0);
  const playerLightGroupRef = useRef<THREE.Group>(null);

  // Player position vector in local floor space
  const localPos = useRef(new THREE.Vector3(playerPosition[0], playerPosition[1], playerPosition[2]));

  // Sync when playerPosition in store changes externally (e.g. floor switch or teleport)
  useEffect(() => {
    localPos.current.set(playerPosition[0], playerPosition[1], playerPosition[2]);
  }, [playerPosition[0], playerPosition[1], playerPosition[2], playerFloorId]);

  const targetFloor = FLOORS_DATA.find((f) => f.id === playerFloorId) || FLOORS_DATA[3];
  const floorElevation = isExploded
    ? (FLOORS_DATA.findIndex((f) => f.id === playerFloorId) || 0) * 12
    : targetFloor.baseElevation;

  useEffect(() => {
    if (!isWalkthroughActive) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      keys.current[e.code] = true;

      // Handle 'E' key for interaction
      if (e.code === 'KeyE') {
        const targetDev = useFirstPersonStore.getState().interactiveTargetDevice;
        if (targetDev) {
          setSelectedDeviceId(targetDev.id);
        }
      }

      // Escape to release or exit
      if (e.code === 'Escape') {
        if (document.pointerLockElement) {
          document.exitPointerLock();
        }
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      keys.current[e.code] = false;
    };

    const handleMouseMove = (e: MouseEvent) => {
      if (!isPointerLocked.current) return;
      const sensitivity = 0.0022;
      yaw.current -= e.movementX * sensitivity;
      pitch.current -= e.movementY * sensitivity;

      // Clamp pitch to prevent somersaults
      const maxPitch = Math.PI / 2 - 0.05;
      pitch.current = Math.max(-maxPitch, Math.min(maxPitch, pitch.current));
    };

    const handlePointerLockChange = () => {
      isPointerLocked.current = document.pointerLockElement === gl.domElement;
    };

    const handleCanvasClick = () => {
      if (isWalkthroughActive && !document.pointerLockElement) {
        gl.domElement.requestPointerLock();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('pointerlockchange', handlePointerLockChange);
    gl.domElement.addEventListener('click', handleCanvasClick);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('pointerlockchange', handlePointerLockChange);
      gl.domElement.removeEventListener('click', handleCanvasClick);
      if (document.pointerLockElement) {
        document.exitPointerLock();
      }
    };
  }, [isWalkthroughActive, gl.domElement, setSelectedDeviceId]);

  // Frame tick: update movement, collision against floor bounds & check nearest device
  useFrame((_, delta) => {
    if (!isWalkthroughActive) return;

    const dt = Math.min(delta, 0.1);
    const speed = keys.current['ShiftLeft'] || keys.current['ShiftRight'] ? 8.5 : 4.5;

    // Calculate forward & right directions based on yaw
    const forward = new THREE.Vector3(-Math.sin(yaw.current), 0, -Math.cos(yaw.current));
    const right = new THREE.Vector3(Math.cos(yaw.current), 0, -Math.sin(yaw.current));

    const moveDir = new THREE.Vector3(0, 0, 0);
    if (keys.current['KeyW'] || keys.current['ArrowUp']) moveDir.add(forward);
    if (keys.current['KeyS'] || keys.current['ArrowDown']) moveDir.sub(forward);
    if (keys.current['KeyD'] || keys.current['ArrowRight']) moveDir.add(right);
    if (keys.current['KeyA'] || keys.current['ArrowLeft']) moveDir.sub(right);

    if (moveDir.lengthSq() > 0) {
      moveDir.normalize();
      const nextX = localPos.current.x + moveDir.x * speed * dt;
      const nextZ = localPos.current.z + moveDir.z * speed * dt;

      // Floor boundaries collision check
      const halfW = targetFloor.dimensions.width / 2 - 1.2;
      const halfL = targetFloor.dimensions.length / 2 - 1.2;

      if (Math.abs(nextX) < halfW) localPos.current.x = nextX;
      if (Math.abs(nextZ) < halfL) localPos.current.z = nextZ;

      setPlayerPosition([localPos.current.x, 1.7, localPos.current.z]);
    }

    // Update camera position and orientation in world space
    camera.position.set(
      localPos.current.x,
      floorElevation + 1.7, // Eye level 1.7m above floor
      localPos.current.z
    );

    // Apply rotation
    camera.rotation.order = 'YXZ';
    camera.rotation.y = yaw.current;
    camera.rotation.x = pitch.current;
    camera.rotation.z = 0;

    // Check device proximity (< 3.0 meters)
    const floorDevs = devices.filter((d) => d.floorId === playerFloorId);
    let nearestDev = null;
    let nearestDist = 3.2;

    for (const dev of floorDevs) {
      const dist = Math.hypot(
        localPos.current.x - dev.position.x,
        localPos.current.z - dev.position.z
      );
      if (dist < nearestDist) {
        nearestDist = dist;
        nearestDev = dev;
      }
    }

    setInteractiveTargetDevice(nearestDev);

    // Update player lantern light position
    if (playerLightGroupRef.current) {
      playerLightGroupRef.current.position.set(
        localPos.current.x,
        floorElevation + 1.8,
        localPos.current.z
      );
    }
  });

  return (
    <group ref={playerLightGroupRef}>
      {/* 360-degree Player Ambient Eye Lantern */}
      <pointLight color="#ffffff" intensity={3.5} distance={26} decay={1.1} />
      {/* Soft Forward Hallway Fill */}
      <pointLight
        position={[
          -Math.sin(yaw.current) * 2.5,
          0,
          -Math.cos(yaw.current) * 2.5,
        ]}
        color="#f0f9ff"
        intensity={2.8}
        distance={32}
        decay={1.1}
      />
    </group>
  );
};
