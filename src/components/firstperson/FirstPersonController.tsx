import React, { useEffect, useMemo, useRef } from 'react';
import { useThree, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  CCR_WORKSTATION_POS,
  liftAnimRef,
  mobileMoveInputRef,
  playerTransformRef,
  useFirstPersonStore,
} from '../../store/useFirstPersonStore';
import { useELVStore } from '../../store/useELVStore';
import { useBuildingStore } from '../../store/useBuildingStore';
import { FLOORS_DATA } from '../../data/floors';
import { ELVDeviceData } from '../../types/device.types';
import { buildFloorWallColliders, resolveWalkCollision } from '../../utils/walkCollision';
import { getAnchoredDeviceTransform } from '../../utils/sensorMounting';

// Reusable scratch vectors (zero per-frame allocations)
const _forward = new THREE.Vector3();
const _right = new THREE.Vector3();
const _moveDir = new THREE.Vector3();

// Stairwell coordinates on every floor (see AirportStairsElevators.tsx)
const STAIR_UP_X_MIN = -15.7;
const STAIR_UP_X_MAX = -13.3;
const STAIR_DOWN_X_MIN = -12.5;
const STAIR_DOWN_X_MAX = -10.1;
const STAIR_Z_BOTTOM = 12.0;
const STAIR_Z_TOP = 7.0;

export const FirstPersonController: React.FC = () => {
  const { camera, gl, invalidate } = useThree();

  const isWalkthroughActive = useFirstPersonStore((s) => s.isWalkthroughActive);
  const playerFloorId = useFirstPersonStore((s) => s.playerFloorId);
  const spawnVersion = useFirstPersonStore((s) => s.spawnVersion);
  const liftDoorsOpen = useFirstPersonStore((s) => s.liftDoorsOpen);
  const liftTargetFloorId = useFirstPersonStore((s) => s.liftTargetFloorId);
  const syncPlayerTelemetry = useFirstPersonStore((s) => s.syncPlayerTelemetry);
  const setInteractiveTarget = useFirstPersonStore((s) => s.setInteractiveTarget);
  const setPointerLocked = useFirstPersonStore((s) => s.setPointerLocked);
  const transitionStairsFloor = useFirstPersonStore((s) => s.transitionStairsFloor);
  const setLiftDoorsOpen = useFirstPersonStore((s) => s.setLiftDoorsOpen);
  const setInsideLift = useFirstPersonStore((s) => s.setInsideLift);
  const startLiftRide = useFirstPersonStore((s) => s.startLiftRide);
  const finishLiftRide = useFirstPersonStore((s) => s.finishLiftRide);
  const exitWalkthrough = useFirstPersonStore((s) => s.exitWalkthrough);

  const devices = useELVStore((s) => s.devices);
  const setSelectedDeviceId = useELVStore((s) => s.setSelectedDeviceId);
  const setActiveViewMode = useELVStore((s) => s.setActiveViewMode);
  const isExploded = useBuildingStore((s) => s.isExploded);
  const setSelectedFloorId = useBuildingStore((s) => s.setSelectedFloorId);

  const keys = useRef<Record<string, boolean>>({});
  const isPointerLocked = useRef(false);
  const isDraggingLook = useRef(false);
  const lastMouse = useRef({ x: 0, y: 0 });
  const lookTouchId = useRef<number | null>(null);
  const lastTouch = useRef({ x: 0, y: 0 });
  const yaw = useRef(0);
  const pitch = useRef(0);
  const lastTelemetrySyncRef = useRef(0);
  const stairCooldownRef = useRef(0);

  const floorDevices = useMemo(
    () => devices.filter((d) => d.floorId === playerFloorId),
    [devices, playerFloorId]
  );

  // Wall & doorway colliders for current floor (lift door opens when liftDoorsOpen=true)
  const wallColliders = useMemo(
    () => buildFloorWallColliders(playerFloorId, liftDoorsOpen && !liftTargetFloorId),
    [playerFloorId, liftDoorsOpen, liftTargetFloorId]
  );

  // Only reset look orientation on explicit spawn / floor jump (NOT when climbing stairs or riding lift!)
  useEffect(() => {
    yaw.current = playerTransformRef.current.yaw;
    pitch.current = playerTransformRef.current.pitch;
  }, [spawnVersion]);

  const floorIdx = FLOORS_DATA.findIndex((f) => f.id === playerFloorId);
  const targetFloor = FLOORS_DATA[floorIdx] || FLOORS_DATA[3];
  const floorElevation = isExploded ? Math.max(0, floorIdx) * 12 : targetFloor.baseElevation;

  const requestLock = () => {
    try {
      const maybePromise = gl.domElement.requestPointerLock?.() as unknown as Promise<void> | undefined;
      if (maybePromise && typeof maybePromise.catch === 'function') {
        maybePromise.catch(() => {});
      }
    } catch {
      // Fallback to drag-look if pointer lock is blocked
    }
  };

  useEffect(() => {
    if (!isWalkthroughActive) return;

    const climbFloor = (direction: 'up' | 'down') => {
      const curFloorId = useFirstPersonStore.getState().playerFloorId;
      const idx = FLOORS_DATA.findIndex((f) => f.id === curFloorId);
      const nextIdx = direction === 'up' ? idx + 1 : idx - 1;
      if (nextIdx < 0 || nextIdx >= FLOORS_DATA.length) return;
      const nextFloor = FLOORS_DATA[nextIdx];
      const spawnX = THREE.MathUtils.clamp(playerTransformRef.current.x, -15.0, -8.0);
      transitionStairsFloor(nextFloor.id, [spawnX, 1.7, 12.2]);
      setSelectedFloorId(nextFloor.id);
      stairCooldownRef.current = performance.now() + 850;
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      keys.current[e.code] = true;

      const fp = useFirstPersonStore.getState();

      // Number keys 1..5 select destination floor when inside the Lift!
      if (fp.isInsideLift && !fp.liftTargetFloorId) {
        const digitMap: Record<string, number> = {
          Digit1: 0,
          Digit2: 1,
          Digit3: 2,
          Digit4: 3,
          Digit5: 4,
        };
        if (e.code in digitMap) {
          const fl = FLOORS_DATA[digitMap[e.code]];
          if (fl && fl.id !== fp.playerFloorId) {
            startLiftRide(fl.id);
          }
          return;
        }
      }

      if (e.code === 'KeyE') {
        if (fp.isInsideLift && !fp.liftTargetFloorId) {
          const idx = FLOORS_DATA.findIndex((f) => f.id === fp.playerFloorId);
          if (idx < FLOORS_DATA.length - 1) startLiftRide(FLOORS_DATA[idx + 1].id);
        } else if (fp.interactiveTargetType === 'control_room_desk') {
          if (document.pointerLockElement) document.exitPointerLock();
          exitWalkthrough();
          setActiveViewMode('dashboard');
        } else if (fp.interactiveTargetType === 'stairs') {
          climbFloor('up');
        } else if (fp.interactiveTargetType === 'lift') {
          setLiftDoorsOpen(true);
        } else if (fp.interactiveTargetDevice) {
          setSelectedDeviceId(fp.interactiveTargetDevice.id);
        }
      }

      if (e.code === 'KeyQ') {
        if (fp.isInsideLift && !fp.liftTargetFloorId) {
          const idx = FLOORS_DATA.findIndex((f) => f.id === fp.playerFloorId);
          if (idx > 0) startLiftRide(FLOORS_DATA[idx - 1].id);
        } else if (fp.interactiveTargetType === 'stairs') {
          climbFloor('down');
        }
      }

      if (e.code === 'KeyL') {
        if (document.pointerLockElement) {
          document.exitPointerLock();
        } else {
          requestLock();
        }
      }

      if (e.code === 'Escape' && document.pointerLockElement) {
        document.exitPointerLock();
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      keys.current[e.code] = false;
    };

    const handleMouseDown = (e: MouseEvent) => {
      if (e.target !== gl.domElement) return;
      if (!isPointerLocked.current && e.button === 0) {
        requestLock();
      }
      isDraggingLook.current = true;
      lastMouse.current = { x: e.clientX, y: e.clientY };
    };

    const handleMouseUp = () => {
      isDraggingLook.current = false;
    };

    const handleMouseMove = (e: MouseEvent) => {
      if (isPointerLocked.current) {
        const sensitivity = 0.0024;
        yaw.current -= e.movementX * sensitivity;
        pitch.current = Math.max(
          -Math.PI / 2 + 0.06,
          Math.min(Math.PI / 2 - 0.06, pitch.current - e.movementY * sensitivity)
        );
        playerTransformRef.current.yaw = yaw.current;
        playerTransformRef.current.pitch = pitch.current;
        invalidate();
        return;
      }

      if (isDraggingLook.current) {
        const dx = e.clientX - lastMouse.current.x;
        const dy = e.clientY - lastMouse.current.y;
        lastMouse.current = { x: e.clientX, y: e.clientY };
        const sensitivity = 0.0045;
        yaw.current -= dx * sensitivity;
        pitch.current = Math.max(
          -Math.PI / 2 + 0.06,
          Math.min(Math.PI / 2 - 0.06, pitch.current - dy * sensitivity)
        );
        playerTransformRef.current.yaw = yaw.current;
        playerTransformRef.current.pitch = pitch.current;
        invalidate();
      }
    };

    const handlePointerLockChange = () => {
      const locked = document.pointerLockElement === gl.domElement;
      isPointerLocked.current = locked;
      setPointerLocked(locked);
    };

    const handleContextMenu = (e: MouseEvent) => {
      if (isWalkthroughActive) e.preventDefault();
    };

    const handleTouchStart = (e: TouchEvent) => {
      if (e.target !== gl.domElement || lookTouchId.current !== null) return;
      const t = e.changedTouches[0];
      if (!t) return;
      lookTouchId.current = t.identifier;
      lastTouch.current = { x: t.clientX, y: t.clientY };
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (lookTouchId.current === null) return;
      for (let i = 0; i < e.changedTouches.length; i++) {
        const t = e.changedTouches[i];
        if (t.identifier === lookTouchId.current) {
          if (e.cancelable) e.preventDefault();
          const dx = t.clientX - lastTouch.current.x;
          const dy = t.clientY - lastTouch.current.y;
          lastTouch.current = { x: t.clientX, y: t.clientY };
          const sensitivity = 0.0052;
          yaw.current -= dx * sensitivity;
          pitch.current = Math.max(
            -Math.PI / 2 + 0.06,
            Math.min(Math.PI / 2 - 0.06, pitch.current - dy * sensitivity)
          );
          playerTransformRef.current.yaw = yaw.current;
          playerTransformRef.current.pitch = pitch.current;
          invalidate();
          break;
        }
      }
    };

    const handleTouchEnd = (e: TouchEvent) => {
      if (lookTouchId.current === null) return;
      for (let i = 0; i < e.changedTouches.length; i++) {
        if (e.changedTouches[i].identifier === lookTouchId.current) {
          lookTouchId.current = null;
          break;
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mouseup', handleMouseUp);
    window.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('pointerlockchange', handlePointerLockChange);
    gl.domElement.addEventListener('contextmenu', handleContextMenu);
    gl.domElement.addEventListener('touchstart', handleTouchStart, { passive: true });
    gl.domElement.addEventListener('touchmove', handleTouchMove, { passive: false });
    gl.domElement.addEventListener('touchend', handleTouchEnd, { passive: true });
    gl.domElement.addEventListener('touchcancel', handleTouchEnd, { passive: true });

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mouseup', handleMouseUp);
      window.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('pointerlockchange', handlePointerLockChange);
      gl.domElement.removeEventListener('contextmenu', handleContextMenu);
      gl.domElement.removeEventListener('touchstart', handleTouchStart);
      gl.domElement.removeEventListener('touchmove', handleTouchMove);
      gl.domElement.removeEventListener('touchend', handleTouchEnd);
      gl.domElement.removeEventListener('touchcancel', handleTouchEnd);
      lookTouchId.current = null;
      if (document.pointerLockElement) {
        document.exitPointerLock();
      }
      setPointerLocked(false);
    };
  }, [
    isWalkthroughActive,
    gl.domElement,
    setSelectedDeviceId,
    setActiveViewMode,
    exitWalkthrough,
    setPointerLocked,
    transitionStairsFloor,
    setLiftDoorsOpen,
    startLiftRide,
    setSelectedFloorId,
    invalidate,
  ]);

  useFrame((state, delta) => {
    if (!isWalkthroughActive) return;

    const dt = Math.min(delta, 0.08);
    const pos = playerTransformRef.current;

    // 1. Handle active Realistic Lift Ride animation
    if (liftTargetFloorId) {
      const destFloorIdx = FLOORS_DATA.findIndex((f) => f.id === liftTargetFloorId);
      const destFloor = FLOORS_DATA[destFloorIdx];
      const destElev = destFloor
        ? isExploded
          ? destFloorIdx * 12
          : destFloor.baseElevation
        : floorElevation;

      // Start moving smoothly as soon as doors close past halfway
      if (liftAnimRef.doorOpenFactor < 0.45) {
        const diff = destElev - liftAnimRef.cabinWorldY;
        const step = Math.sign(diff) * Math.min(Math.abs(diff), 5.2 * dt);
        liftAnimRef.cabinWorldY += step;

        if (Math.abs(destElev - liftAnimRef.cabinWorldY) < 0.05) {
          liftAnimRef.cabinWorldY = destElev;
          finishLiftRide(liftTargetFloorId);
          setSelectedFloorId(liftTargetFloorId);
        }
      }

      camera.position.set(pos.x, liftAnimRef.cabinWorldY + 1.7, pos.z);
      camera.rotation.order = 'YXZ';
      camera.rotation.y = yaw.current;
      camera.rotation.x = pitch.current;
      camera.rotation.z = 0;
      return;
    }

    // Keep lift cabin synced to current floor when idle
    liftAnimRef.cabinWorldY = floorElevation;

    // 2. Player Movement (Keyboard WASD + Mobile Touch Thumbstick) + Wall & Doorway Collision
    const joy = mobileMoveInputRef.current;
    const isSprinting = Boolean(
      keys.current['ShiftLeft'] || keys.current['ShiftRight'] || joy.sprint
    );
    const speed = isSprinting ? 9.5 : 5.2;

    _forward.set(-Math.sin(yaw.current), 0, -Math.cos(yaw.current));
    _right.set(Math.cos(yaw.current), 0, -Math.sin(yaw.current));
    _moveDir.set(0, 0, 0);

    if (keys.current['KeyW'] || keys.current['ArrowUp']) _moveDir.add(_forward);
    if (keys.current['KeyS'] || keys.current['ArrowDown']) _moveDir.sub(_forward);
    if (keys.current['KeyD'] || keys.current['ArrowRight']) _moveDir.add(_right);
    if (keys.current['KeyA'] || keys.current['ArrowLeft']) _moveDir.sub(_right);

    if (Math.abs(joy.y) > 0.04) _moveDir.addScaledVector(_forward, joy.y);
    if (Math.abs(joy.x) > 0.04) _moveDir.addScaledVector(_right, joy.x);

    const rawLen = _moveDir.length();
    if (rawLen > 0.02) {
      if (rawLen > 1) _moveDir.divideScalar(rawLen);
      const nextX = pos.x + _moveDir.x * speed * dt;
      const nextZ = pos.z + _moveDir.z * speed * dt;

      const halfW = targetFloor.dimensions.width / 2 - 0.8;
      const halfL = targetFloor.dimensions.length / 2 - 0.8;

      const [resolvedX, resolvedZ] = resolveWalkCollision(
        pos.x,
        pos.z,
        nextX,
        nextZ,
        halfW,
        halfL,
        wallColliders,
        0.36
      );
      pos.x = resolvedX;
      pos.z = resolvedZ;
    }

    // 3. Physical Two-Way Stairwell (UP & DOWN) spanning exact floor-to-floor height
    const inZRange = pos.z >= STAIR_Z_TOP && pos.z <= STAIR_Z_BOTTOM;
    const onUpStairs = inZRange && pos.x >= STAIR_UP_X_MIN && pos.x <= STAIR_UP_X_MAX && floorIdx < FLOORS_DATA.length - 1;
    const onDownStairs = inZRange && pos.x >= STAIR_DOWN_X_MIN && pos.x <= STAIR_DOWN_X_MAX && floorIdx > 0;

    let climbOffset = 0;
    if (onUpStairs) {
      const upRise = FLOORS_DATA[floorIdx + 1].baseElevation - targetFloor.baseElevation;
      const progress = THREE.MathUtils.clamp(
        (STAIR_Z_BOTTOM - pos.z) / (STAIR_Z_BOTTOM - STAIR_Z_TOP),
        0,
        1
      );
      climbOffset = progress * upRise;

      const now = performance.now();
      if (now > stairCooldownRef.current && progress >= 0.94) {
        const upperFloor = FLOORS_DATA[floorIdx + 1];
        stairCooldownRef.current = now + 900;
        transitionStairsFloor(upperFloor.id, [pos.x, 1.7, STAIR_Z_BOTTOM + 0.7]);
        setSelectedFloorId(upperFloor.id);
        return;
      }
    } else if (onDownStairs) {
      const downDrop = targetFloor.baseElevation - FLOORS_DATA[floorIdx - 1].baseElevation;
      const progress = THREE.MathUtils.clamp(
        (STAIR_Z_BOTTOM - pos.z) / (STAIR_Z_BOTTOM - STAIR_Z_TOP),
        0,
        1
      );
      climbOffset = -progress * downDrop;

      const now = performance.now();
      if (now > stairCooldownRef.current && progress >= 0.94) {
        const lowerFloor = FLOORS_DATA[floorIdx - 1];
        stairCooldownRef.current = now + 900;
        transitionStairsFloor(lowerFloor.id, [pos.x, 1.7, STAIR_Z_BOTTOM + 0.7]);
        setSelectedFloorId(lowerFloor.id);
        return;
      }
    }

    pos.y = 1.7 + climbOffset;
    camera.position.set(pos.x, floorElevation + pos.y, pos.z);
    camera.rotation.order = 'YXZ';
    camera.rotation.y = yaw.current;
    camera.rotation.x = pitch.current;
    camera.rotation.z = 0;

    // 4. Throttled HUD & Proximity Checks (~6 Hz)
    const elapsed = state.clock.elapsedTime;
    if (elapsed - lastTelemetrySyncRef.current > 0.16) {
      lastTelemetrySyncRef.current = elapsed;
      syncPlayerTelemetry([pos.x, pos.y, pos.z]);

      // Check Lift proximity & cabin occupancy (Lift at x=-20, z=10)
      const insideLift = pos.x >= -21.8 && pos.x <= -18.2 && pos.z >= 8.2 && pos.z <= 11.8;
      setInsideLift(insideLift);

      const nearLiftDoor = Math.hypot(pos.x - -20, pos.z - 12.2) < 3.4;
      if (insideLift || nearLiftDoor) {
        setLiftDoorsOpen(true);
        setInteractiveTarget('lift', null);
        return;
      } else if (Math.hypot(pos.x - -20, pos.z - 12.2) > 4.2) {
        setLiftDoorsOpen(false);
      }

      // Check stairwell / escalator proximity
      if (Math.hypot(pos.x - -11.4, pos.z - 10.0) < 4.6) {
        setInteractiveTarget('stairs', null);
        return;
      }

      // Check CCR main BMS workstation & TV wall proximity on Mezzanine
      if (playerFloorId === 'l2_mezzanine') {
        const ccrDist = Math.hypot(pos.x - CCR_WORKSTATION_POS[0], pos.z - CCR_WORKSTATION_POS[2]);
        if (ccrDist < 4.5) {
          setInteractiveTarget('control_room_desk', null);
          return;
        }
      }

      // Check nearest ELV device on current floor
      let nearestDev: ELVDeviceData | null = null;
      let nearestDist = 3.8;
      for (let i = 0; i < floorDevices.length; i++) {
        const dev = floorDevices[i];
        const anc = getAnchoredDeviceTransform(dev);
        const dist = Math.hypot(pos.x - anc.x, pos.z - anc.z);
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
