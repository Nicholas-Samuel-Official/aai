import React, { useEffect, useMemo, useRef } from 'react';
import { useThree, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  CCR_WORKSTATION_POS,
  playerTransformRef,
  useFirstPersonStore,
} from '../../store/useFirstPersonStore';
import { useELVStore } from '../../store/useELVStore';
import { useBuildingStore } from '../../store/useBuildingStore';
import { FLOORS_DATA } from '../../data/floors';
import { ELVDeviceData } from '../../types/device.types';

// Reusable scratch vectors (zero per-frame allocations)
const _forward = new THREE.Vector3();
const _right = new THREE.Vector3();
const _moveDir = new THREE.Vector3();

export const FirstPersonController: React.FC = () => {
  const { camera, gl, invalidate } = useThree();

  const isWalkthroughActive = useFirstPersonStore((s) => s.isWalkthroughActive);
  const playerFloorId = useFirstPersonStore((s) => s.playerFloorId);
  const playerPosition = useFirstPersonStore((s) => s.playerPosition);
  const syncPlayerTelemetry = useFirstPersonStore((s) => s.syncPlayerTelemetry);
  const setInteractiveTarget = useFirstPersonStore((s) => s.setInteractiveTarget);
  const exitWalkthrough = useFirstPersonStore((s) => s.exitWalkthrough);

  const devices = useELVStore((s) => s.devices);
  const setSelectedDeviceId = useELVStore((s) => s.setSelectedDeviceId);
  const setActiveViewMode = useELVStore((s) => s.setActiveViewMode);
  const isExploded = useBuildingStore((s) => s.isExploded);

  const keys = useRef<Record<string, boolean>>({});
  const isPointerLocked = useRef(false);
  const yaw = useRef(0);
  const pitch = useRef(0);
  const lastTelemetrySyncRef = useRef(0);

  const floorDevices = useMemo(
    () => devices.filter((d) => d.floorId === playerFloorId),
    [devices, playerFloorId]
  );

  // Sync ref when teleported or switched floors
  useEffect(() => {
    playerTransformRef.current.x = playerPosition[0];
    playerTransformRef.current.y = playerPosition[1];
    playerTransformRef.current.z = playerPosition[2];
  }, [playerPosition, playerFloorId]);

  const floorIdx = FLOORS_DATA.findIndex((f) => f.id === playerFloorId);
  const targetFloor = FLOORS_DATA[floorIdx] || FLOORS_DATA[3];
  const floorElevation = isExploded ? Math.max(0, floorIdx) * 12 : targetFloor.baseElevation;

  useEffect(() => {
    if (!isWalkthroughActive) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      keys.current[e.code] = true;

      if (e.code === 'KeyE') {
        const fp = useFirstPersonStore.getState();
        if (fp.interactiveTargetType === 'control_room_desk') {
          if (document.pointerLockElement) document.exitPointerLock();
          exitWalkthrough();
          setActiveViewMode('control_room');
        } else if (fp.interactiveTargetDevice) {
          setSelectedDeviceId(fp.interactiveTargetDevice.id);
        }
      }

      if (e.code === 'Escape' && document.pointerLockElement) {
        document.exitPointerLock();
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      keys.current[e.code] = false;
    };

    const handleMouseMove = (e: MouseEvent) => {
      if (!isPointerLocked.current) return;
      const sensitivity = 0.0022;
      yaw.current -= e.movementX * sensitivity;
      pitch.current = Math.max(
        -Math.PI / 2 + 0.05,
        Math.min(Math.PI / 2 - 0.05, pitch.current - e.movementY * sensitivity)
      );
      playerTransformRef.current.yaw = yaw.current;
      invalidate();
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
  }, [isWalkthroughActive, gl.domElement, setSelectedDeviceId, setActiveViewMode, exitWalkthrough, invalidate]);

  useFrame((state, delta) => {
    if (!isWalkthroughActive) return;

    const dt = Math.min(delta, 0.08);
    const speed = keys.current['ShiftLeft'] || keys.current['ShiftRight'] ? 9.0 : 4.8;

    _forward.set(-Math.sin(yaw.current), 0, -Math.cos(yaw.current));
    _right.set(Math.cos(yaw.current), 0, -Math.sin(yaw.current));
    _moveDir.set(0, 0, 0);

    if (keys.current['KeyW'] || keys.current['ArrowUp']) _moveDir.add(_forward);
    if (keys.current['KeyS'] || keys.current['ArrowDown']) _moveDir.sub(_forward);
    if (keys.current['KeyD'] || keys.current['ArrowRight']) _moveDir.add(_right);
    if (keys.current['KeyA'] || keys.current['ArrowLeft']) _moveDir.sub(_right);

    const pos = playerTransformRef.current;

    if (_moveDir.lengthSq() > 0) {
      _moveDir.normalize();
      const nextX = pos.x + _moveDir.x * speed * dt;
      const nextZ = pos.z + _moveDir.z * speed * dt;

      const halfW = targetFloor.dimensions.width / 2 - 1.2;
      const halfL = targetFloor.dimensions.length / 2 - 1.2;

      if (Math.abs(nextX) < halfW) pos.x = nextX;
      if (Math.abs(nextZ) < halfL) pos.z = nextZ;
    }

    camera.position.set(pos.x, floorElevation + 1.7, pos.z);
    camera.rotation.order = 'YXZ';
    camera.rotation.y = yaw.current;
    camera.rotation.x = pitch.current;
    camera.rotation.z = 0;

    // Throttled HUD & minimap telemetry sync (~6 Hz)
    const elapsed = state.clock.elapsedTime;
    if (elapsed - lastTelemetrySyncRef.current > 0.16) {
      lastTelemetrySyncRef.current = elapsed;
      syncPlayerTelemetry([pos.x, 1.7, pos.z]);

      // Check CCR main BMS workstation proximity on Mezzanine
      if (playerFloorId === 'l2_mezzanine') {
        const ccrDist = Math.hypot(pos.x - CCR_WORKSTATION_POS[0], pos.z - CCR_WORKSTATION_POS[2]);
        if (ccrDist < 3.6) {
          setInteractiveTarget('control_room_desk', null);
          return;
        }
      }

      // Check nearest ELV device on current floor
      let nearestDev: ELVDeviceData | null = null;
      let nearestDist = 3.4;
      for (let i = 0; i < floorDevices.length; i++) {
        const dev = floorDevices[i];
        const dist = Math.hypot(pos.x - dev.position.x, pos.z - dev.position.z);
        if (dist < nearestDist) {
          nearestDist = dist;
          nearestDev = dev;
        }
      }
      setInteractiveTarget(nearestDev ? 'device' : null, nearestDev);
    }
  });

  return null;
};
