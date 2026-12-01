import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { ELVDeviceData } from '../../types/device.types';
import { FLOORS_DATA } from '../../data/floors';
import { AIRPORT_ROOMS } from '../../data/rooms';

interface VirtualCameraFeedProps {
  cameraDevice: ELVDeviceData;
  isPrimaryHighRes: boolean;
  isLiveWebGL: boolean;
  isOnline: boolean;
  panDeg: number;
  tiltDeg: number;
  zoomLevel: number;
}

/**
 * Lightweight Virtual 3D Camera Renderer & Cached Canvas Fallback.
 * - Uses 2D canvas cached/procedural snapshots for secondary/paused grid tiles (zero WebGL contexts!).
 * - Uses a compact dedicated Three.js offscreen canvas ONLY when `isLiveWebGL` is true (max 1-4 active views).
 */
export const VirtualCameraFeed: React.FC<VirtualCameraFeedProps> = React.memo(({
  cameraDevice,
  isPrimaryHighRes,
  isLiveWebGL,
  isOnline,
  panDeg,
  tiltDeg,
  zoomLevel,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const width = isPrimaryHighRes ? 480 : 220;
    const height = isPrimaryHighRes ? 270 : 124;
    canvas.width = width;
    canvas.height = height;

    // Offline signal static screen
    if (!isOnline) {
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.fillStyle = '#090d16';
      ctx.fillRect(0, 0, width, height);
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 2;
      ctx.strokeRect(6, 6, width - 12, height - 12);
      ctx.fillStyle = '#f87171';
      ctx.font = `bold ${isPrimaryHighRes ? 15 : 11}px JetBrains Mono, monospace`;
      ctx.textAlign = 'center';
      ctx.fillText('VIDEO LOSS — OFFLINE', width / 2, height / 2 - 4);
      ctx.fillStyle = '#94a3b8';
      ctx.font = `${isPrimaryHighRes ? 11 : 9}px JetBrains Mono, monospace`;
      ctx.fillText(cameraDevice.id, width / 2, height / 2 + 16);
      return;
    }

    // Secondary grid tiles use fast cached 2D architectural schematic rendering (zero WebGL overhead!)
    if (!isLiveWebGL) {
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      const floor = FLOORS_DATA.find((f) => f.id === cameraDevice.floorId) || FLOORS_DATA[3];
      const grad = ctx.createLinearGradient(0, 0, 0, height);
      grad.addColorStop(0, '#091526');
      grad.addColorStop(0.55, '#0f253d');
      grad.addColorStop(1, '#142033');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      // Perspective corridor lines
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.25)';
      ctx.lineWidth = 1;
      const vx = width * 0.5 + (panDeg / 90) * 30;
      const vy = height * 0.42;
      for (const bx of [0, width * 0.25, width * 0.75, width]) {
        ctx.beginPath();
        ctx.moveTo(vx, vy);
        ctx.lineTo(bx, height);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(vx, vy);
        ctx.lineTo(bx, 0);
        ctx.stroke();
      }
      // Conceptual zone blocks
      ctx.fillStyle = 'rgba(14, 165, 233, 0.2)';
      ctx.fillRect(width * 0.12, height * 0.48, width * 0.22, height * 0.25);
      ctx.fillRect(width * 0.66, height * 0.48, width * 0.22, height * 0.25);

      ctx.fillStyle = '#22d3ee';
      ctx.font = 'bold 10px JetBrains Mono, monospace';
      ctx.fillText(`CACHED PREVIEW · ${floor.code}`, 8, 16);
      ctx.fillStyle = '#94a3b8';
      ctx.font = '9px JetBrains Mono, monospace';
      ctx.fillText(`${cameraDevice.zone} · ${cameraDevice.deviceType.replace('cctv_', '').toUpperCase()}`, 8, height - 8);
      return;
    }

    // Live 3D WebGL Virtual Camera inside Conceptual Terminal Environment
    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: isPrimaryHighRes, powerPreference: 'low-power' });
    } catch {
      return;
    }
    renderer.setSize(width, height, false);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#070f1d');
    scene.fog = new THREE.Fog('#070f1d', 18, 65);

    const floor = FLOORS_DATA.find((f) => f.id === cameraDevice.floorId) || FLOORS_DATA[3];
    const rooms = AIRPORT_ROOMS.filter((r) => r.floorId === floor.id);

    // Lightweight lights
    scene.add(new THREE.AmbientLight('#cbd5e1', 1.2));
    const dir = new THREE.DirectionalLight('#ffffff', 1.1);
    dir.position.set(15, 25, 10);
    scene.add(dir);

    // Floor slab
    const slabGeo = new THREE.PlaneGeometry(floor.dimensions.width, floor.dimensions.length);
    const slabMat = new THREE.MeshStandardMaterial({ color: '#101b2e', roughness: 0.5 });
    const slab = new THREE.Mesh(slabGeo, slabMat);
    slab.rotation.x = -Math.PI / 2;
    scene.add(slab);

    // Circulation spine strip
    const spineGeo = new THREE.PlaneGeometry(5.5, floor.dimensions.length * 0.9);
    const spineMat = new THREE.MeshBasicMaterial({ color: '#0c2d48' });
    const spine = new THREE.Mesh(spineGeo, spineMat);
    spine.rotation.x = -Math.PI / 2;
    spine.position.y = 0.02;
    scene.add(spine);

    // Room floor tiles & low partition blocks
    const boxGeo = new THREE.BoxGeometry(1, 1, 1);
    const wallMat = new THREE.MeshStandardMaterial({ color: '#1e3a5f', roughness: 0.5 });
    const counterMat = new THREE.MeshStandardMaterial({ color: '#0284c7', roughness: 0.3 });

    rooms.forEach((rm) => {
      const rw = rm.bounds.xMax - rm.bounds.xMin;
      const rl = rm.bounds.zMax - rm.bounds.zMin;
      const cx = (rm.bounds.xMin + rm.bounds.xMax) / 2;
      const cz = (rm.bounds.zMin + rm.bounds.zMax) / 2;
      const block = new THREE.Mesh(boxGeo, wallMat);
      block.scale.set(rw * 0.25, 1.3, rl * 0.25);
      block.position.set(cx, 0.65, cz);
      scene.add(block);
    });

    // Conceptual counters/columns for depth cue
    for (let x = -18; x <= 18; x += 9) {
      for (let z = -10; z <= 10; z += 10) {
        const col = new THREE.Mesh(boxGeo, counterMat);
        col.scale.set(0.6, floor.height, 0.6);
        col.position.set(x, floor.height / 2, z);
        scene.add(col);
      }
    }

    // Virtual Camera placed at device coordinates
    const fov = Math.max(20, 62 / Math.max(1, zoomLevel));
    const cam = new THREE.PerspectiveCamera(fov, width / height, 0.2, 100);
    cam.position.set(cameraDevice.position.x, Math.max(2.2, cameraDevice.position.y), cameraDevice.position.z);

    const baseYawRad = ((cameraDevice.rotation || 0) * Math.PI) / 180;
    const totalYaw = baseYawRad + (panDeg * Math.PI) / 180;
    const pitchRad = (tiltDeg * Math.PI) / 180;
    cam.rotation.order = 'YXZ';
    cam.rotation.y = totalYaw;
    cam.rotation.x = pitchRad;

    renderer.render(scene, cam);

    // Dispose temporary WebGL resources immediately
    return () => {
      slabGeo.dispose();
      slabMat.dispose();
      spineGeo.dispose();
      spineMat.dispose();
      boxGeo.dispose();
      wallMat.dispose();
      counterMat.dispose();
      renderer?.dispose();
    };
  }, [cameraDevice, isPrimaryHighRes, isLiveWebGL, isOnline, panDeg, tiltDeg, zoomLevel]);

  return (
    <canvas
      ref={canvasRef}
      className="w-full h-full object-cover rounded-lg bg-[#070f1d]"
    />
  );
});
