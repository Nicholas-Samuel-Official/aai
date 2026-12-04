import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import {
  UNIT_BOX_GEO,
  UNIT_CIRCLE_GEO,
  UNIT_CYLINDER_GEO,
  UNIT_PLANE_GEO,
  SHARED_MATERIALS,
} from '../../utils/threeCache';
import { useSimulationStore } from '../../store/useSimulationStore';
import { useELVStore } from '../../store/useELVStore';
import { useFirstPersonStore } from '../../store/useFirstPersonStore';

function drawVideoWallCanvas(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number
) {
  const sim = useSimulationStore.getState();
  const elv = useELVStore.getState();

  const alarms = sim.activeAlarmCount;
  const faults = sim.activeFaultCount;
  const doors = sim.doors;
  const loops = sim.loopStatus;
  const totalDevices = elv.devices.length;
  const onlineDevices = elv.devices.filter(
    (d) => sim.deviceStates[d.id]?.online !== false
  ).length;

  ctx.fillStyle = '#091322';
  ctx.fillRect(0, 0, w, h);

  const cellW = w / 3;
  const cellH = h / 2;
  const pad = 10;

  const drawPanelFrame = (
    col: number,
    row: number,
    title: string,
    accent: string
  ) => {
    const x = col * cellW + pad;
    const y = row * cellH + pad;
    const pw = cellW - pad * 2;
    const ph = cellH - pad * 2;

    ctx.fillStyle = '#0F1E34';
    ctx.fillRect(x, y, pw, ph);
    ctx.strokeStyle = accent;
    ctx.lineWidth = 3;
    ctx.strokeRect(x, y, pw, ph);

    ctx.fillStyle = '#13294B';
    ctx.fillRect(x, y, pw, 28);
    ctx.fillStyle = accent;
    ctx.font = 'bold 14px monospace';
    ctx.fillText(title, x + 10, y + 19);

    return { x, y: y + 32, pw, ph: ph - 36 };
  };

  // --- TV 1 (Top-Left): LIVE AIRFIELD & FLIGHT RADAR ---
  {
    const { x, y, pw, ph } = drawPanelFrame(0, 0, 'TV-1 · AIRFIELD FLIGHT RADAR', '#38BDF8');
    const cx = x + pw * 0.45;
    const cy = y + ph * 0.52;
    const r = Math.min(pw, ph) * 0.42;

    ctx.strokeStyle = 'rgba(56, 189, 248, 0.32)';
    ctx.lineWidth = 1.5;
    [0.35, 0.68, 1.0].forEach((m) => {
      ctx.beginPath();
      ctx.arc(cx, cy, r * m, 0, Math.PI * 2);
      ctx.stroke();
    });

    // Runway line
    ctx.strokeStyle = '#EAB308';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx - r * 0.8, cy + 6);
    ctx.lineTo(cx + r * 0.8, cy + 6);
    ctx.stroke();

    // Sweeping radar beam
    const angle = (t * 1.4) % (Math.PI * 2);
    ctx.strokeStyle = '#22C55E';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(angle) * r, cy + Math.sin(angle) * r);
    ctx.stroke();

    // Moving aircraft blips
    const f1x = cx + (((t * 18) % (r * 1.6)) - r * 0.8);
    const f2x = cx + (r * 0.8 - ((t * 13) % (r * 1.6)));
    ctx.fillStyle = '#FACC15';
    ctx.fillRect(f1x - 4, cy - 18, 8, 8);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '11px monospace';
    ctx.fillText('AI-302 DEP', f1x + 8, cy - 10);

    ctx.fillStyle = '#38BDF8';
    ctx.fillRect(f2x - 4, cy + 20, 8, 8);
    ctx.fillText('6E-418 ARR', f2x + 8, cy + 28);
  }

  // --- TV 2 (Top-Center): TERMINAL 3 FIRE & SAFETY STATUS ---
  {
    const isAlarm = alarms > 0;
    const isWarn = faults > 0;
    const accent = isAlarm ? '#EF4444' : isWarn ? '#F59E0B' : '#22C55E';
    const { x, y, pw, ph } = drawPanelFrame(1, 0, 'TV-2 · FIRE & SAFETY MIMIC', accent);

    const flash = isAlarm && Math.floor(t * 3) % 2 === 0;
    ctx.fillStyle = flash ? '#7F1D1D' : isAlarm ? '#450A0A' : '#052E16';
    ctx.fillRect(x + 12, y + 8, pw - 24, 48);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText(
      isAlarm ? `FIRE ALARM (${alarms} ACTIVE)` : isWarn ? `WARNING (${faults} FAULT)` : 'ALL SYSTEMS NORMAL',
      x + 22,
      y + 39
    );

    ctx.font = '13px monospace';
    ctx.fillStyle = '#CBD5E1';
    ctx.fillText(`SENSORS ONLINE: ${onlineDevices} / ${totalDevices}`, x + 14, y + 78);

    const loopEntries = Object.entries(loops).slice(0, 4);
    loopEntries.forEach(([id, st], idx) => {
      const bx = x + 14 + idx * ((pw - 28) / 4);
      const by = y + ph - 52;
      ctx.fillStyle = st === 'Alarm' ? '#EF4444' : st === 'Fault' ? '#F59E0B' : '#16A34A';
      ctx.fillRect(bx, by, (pw - 44) / 4, 34);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 11px monospace';
      ctx.fillText(id.replace('LOOP-', 'L'), bx + 8, by + 21);
    });
  }

  // --- TV 3 (Top-Right): VESDA SMOKE WAVEFORM ---
  {
    const { x, y, pw, ph } = drawPanelFrame(2, 0, 'TV-3 · VESDA SMOKE TELEMETRY', '#F97316');
    ctx.strokeStyle = 'rgba(249, 115, 22, 0.25)';
    ctx.lineWidth = 1;
    for (let gy = 0; gy < 4; gy++) {
      const yy = y + 18 + gy * (ph * 0.2);
      ctx.beginPath();
      ctx.moveTo(x + 10, yy);
      ctx.lineTo(x + pw - 10, yy);
      ctx.stroke();
    }

    ctx.strokeStyle = alarms > 0 ? '#EF4444' : '#FB923C';
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let i = 0; i <= 40; i++) {
      const px = x + 12 + (i / 40) * (pw - 24);
      const amp = alarms > 0 ? 28 : 10;
      const py = y + ph * 0.45 + Math.sin(i * 0.45 + t * 3.5) * amp + Math.cos(i * 0.9 - t * 2) * 5;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();

    ctx.fillStyle = '#FDBA74';
    ctx.font = 'bold 13px monospace';
    ctx.fillText('DEP VAULT: 48.5 L/min · 0.04% obs/m', x + 12, y + ph - 16);
  }

  // --- TV 4 (Bottom-Left): LIVE CCTV QUAD SURVEILLANCE ---
  {
    const { x, y, pw, ph } = drawPanelFrame(0, 1, 'TV-4 · TERMINAL CCTV QUAD', '#22D3EE');
    const cams = ['CAM-1 CHECK-IN', 'CAM-2 BAGGAGE', 'CAM-3 GATE D7', 'CAM-4 APRON'];
    const qw = (pw - 24) / 2;
    const qh = (ph - 20) / 2;

    cams.forEach((label, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const qx = x + 8 + col * (qw + 8);
      const qy = y + 6 + row * (qh + 6);

      ctx.fillStyle = '#0B1726';
      ctx.fillRect(qx, qy, qw, qh);
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(qx, qy, qw, qh);

      // Animated moving person/plane silhouette in each camera feed
      const mx = qx + 12 + (((t * (16 + idx * 5)) % Math.max(20, qw - 28)));
      ctx.fillStyle = idx === 3 ? '#EAB308' : '#38BDF8';
      ctx.fillRect(mx, qy + qh * 0.52, 10, 14);
      ctx.fillStyle = '#E2E8F0';
      ctx.font = '10px monospace';
      ctx.fillText(label, qx + 6, qy + 14);

      if (Math.floor(t * 2) % 2 === 0) {
        ctx.fillStyle = '#EF4444';
        ctx.beginPath();
        ctx.arc(qx + qw - 12, qy + 11, 3.5, 0, Math.PI * 2);
        ctx.fill();
      }
    });
  }

  // --- TV 5 (Bottom-Center): ACCESS DOORS & PASSENGER FLOW ---
  {
    const { x, y, pw } = drawPanelFrame(1, 1, 'TV-5 · ACCESS DOORS & FLOW', '#EAB308');
    const released = doors.filter((d) => d.physicalState === 'Emergency Released').length;
    ctx.fillStyle = released > 0 ? '#EF4444' : '#FDE68A';
    ctx.font = 'bold 13px monospace';
    ctx.fillText(
      released > 0 ? `EMERGENCY UNLOCK: ${released} DOORS` : `DOORS SECURED: ${doors.length} ACTIVE`,
      x + 12,
      y + 20
    );

    doors.slice(0, 4).forEach((door, i) => {
      const dy = y + 36 + i * 32;
      const isOpen = door.physicalState !== 'Closed & Locked';
      ctx.fillStyle = '#162946';
      ctx.fillRect(x + 12, dy, pw - 24, 24);
      ctx.fillStyle = isOpen ? '#22C55E' : '#94A3B8';
      ctx.font = '11px monospace';
      ctx.fillText(`${door.doorId} · ${door.physicalState}`, x + 18, dy + 16);
    });
  }

  // --- TV 6 (Bottom-Right): BMS CLIMATE & POWER ---
  {
    const { x, y, pw } = drawPanelFrame(2, 1, 'TV-6 · BMS CLIMATE & POWER', '#10B981');
    const metrics = [
      { label: 'CONCOURSE TEMP', val: '22.4 °C', pct: 0.62, color: '#38BDF8' },
      { label: 'HUMIDITY RH', val: '48 %', pct: 0.48, color: '#10B981' },
      { label: 'CHILLER LOAD', val: `${Math.round(62 + Math.sin(t) * 6)} %`, pct: 0.64 + Math.sin(t) * 0.05, color: '#EAB308' },
      { label: 'MAIN POWER', val: 'ONLINE · 415V', pct: 0.94, color: '#22C55E' },
    ];

    metrics.forEach((m, idx) => {
      const my = y + 14 + idx * 42;
      ctx.fillStyle = '#CBD5E1';
      ctx.font = '11px monospace';
      ctx.fillText(m.label, x + 12, my + 12);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText(m.val, x + pw - 105, my + 12);

      ctx.fillStyle = '#1E293B';
      ctx.fillRect(x + 12, my + 18, pw - 24, 10);
      ctx.fillStyle = m.color;
      ctx.fillRect(x + 12, my + 18, (pw - 24) * m.pct, 10);
    });
  }
}

export const ControlRoom3D: React.FC = React.memo(() => {
  const activeAlarmCount = useSimulationStore((s) => s.activeAlarmCount);
  const activeFaultCount = useSimulationStore((s) => s.activeFaultCount);
  const setActiveViewMode = useELVStore((s) => s.setActiveViewMode);
  const exitWalkthrough = useFirstPersonStore((s) => s.exitWalkthrough);

  const lastDrawRef = useRef(0);

  const { wallCanvas, wallTexture, deskTexture } = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 1024;
    c.height = 512;
    const ctx = c.getContext('2d');
    if (ctx) drawVideoWallCanvas(ctx, c.width, c.height, 0);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.minFilter = THREE.LinearFilter;

    // Compact live desk screen texture
    const dc = document.createElement('canvas');
    dc.width = 256;
    dc.height = 128;
    const dctx = dc.getContext('2d');
    if (dctx) {
      dctx.fillStyle = '#0F1E34';
      dctx.fillRect(0, 0, 256, 128);
      dctx.fillStyle = '#EAB308';
      dctx.fillRect(0, 0, 256, 22);
      dctx.fillStyle = '#13294B';
      dctx.font = 'bold 12px monospace';
      dctx.fillText('CCR OPERATOR CONSOLE', 10, 15);
      dctx.fillStyle = '#22C55E';
      dctx.font = 'bold 16px monospace';
      dctx.fillText('BMS · FAS · CCTV OK', 18, 66);
      dctx.fillStyle = '#94A3B8';
      dctx.font = '11px monospace';
      dctx.fillText('PRESS E TO OPEN PANEL', 18, 102);
    }
    const dtex = new THREE.CanvasTexture(dc);
    dtex.colorSpace = THREE.SRGBColorSpace;

    return { wallCanvas: c, wallTexture: tex, deskTexture: dtex };
  }, []);

  useEffect(() => {
    return () => {
      wallTexture.dispose();
      deskTexture.dispose();
    };
  }, [wallTexture, deskTexture]);

  // Redraw live TV wall ~6 times/second so CCTV, Radar, VESDA waveforms, and Alarms run live!
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (t - lastDrawRef.current < 0.16) return;
    lastDrawRef.current = t;
    const ctx = wallCanvas.getContext('2d');
    if (ctx) {
      drawVideoWallCanvas(ctx, wallCanvas.width, wallCanvas.height, t);
      wallTexture.needsUpdate = true;
    }
  });

  const indicatorColor =
    activeAlarmCount > 0 ? '#EF4444' : activeFaultCount > 0 ? '#F59E0B' : '#22C55E';

  const handleOpenDashboard = () => {
    if (document.pointerLockElement) document.exitPointerLock();
    exitWalkthrough();
    setActiveViewMode('dashboard');
  };

  return (
    <group position={[-12, 0, -5]}>
      {/* 1. Main Central Live Working 6-Screen TV Wall */}
      <group
        position={[0, 2.35, -6.5]}
        onClick={(e) => {
          e.stopPropagation();
          handleOpenDashboard();
        }}
      >
        {/* TV Cabinet Bezel */}
        <mesh geometry={UNIT_BOX_GEO} scale={[11.4, 3.0, 0.32]} material={SHARED_MATERIALS.darkMetal} />

        {/* Live Animated 6-TV Video Wall CanvasTexture */}
        <mesh geometry={UNIT_PLANE_GEO} scale={[11.0, 2.7, 1]} position={[0, 0, 0.17]}>
          <meshBasicMaterial map={wallTexture} toneMapped={false} />
        </mesh>

        {/* Overhead Control Room Signage */}
        <Html position={[0, 1.78, 0.2]} center distanceFactor={28} zIndexRange={[50, 10]}>
          <div className="pointer-events-none px-2.5 py-0.5 rounded bg-[#13294B] border border-[#EAB308] text-[#FDE68A] font-display font-bold text-[11px] uppercase tracking-wider whitespace-nowrap shadow">
            LIVE CONTROL ROOM TV WALL · CLICK OR PRESS E
          </div>
        </Html>
      </group>

      {/* 2. Operator Desks & Live Consoles */}
      {[-3, 3].map((dx, i) => (
        <group key={i} position={[dx, 0, -1]}>
          <mesh geometry={UNIT_BOX_GEO} scale={[3.2, 0.08, 1.4]} position={[0, 0.75, 0]} material={SHARED_MATERIALS.counterBase} />
          {[-1.4, 1.4].map((lx, j) => (
            <mesh key={j} geometry={UNIT_CYLINDER_GEO} scale={[0.04, 0.74, 0.04]} position={[lx, 0.37, 0]} material={SHARED_MATERIALS.brushedSteel} />
          ))}

          {[-0.7, 0.7].map((mx, k) => (
            <group key={k} position={[mx, 1.15, -0.2]}>
              <mesh geometry={UNIT_BOX_GEO} scale={[1.1, 0.65, 0.05]} material={SHARED_MATERIALS.darkMetal} />
              <mesh geometry={UNIT_PLANE_GEO} scale={[1.04, 0.58, 1]} position={[0, 0, 0.03]}>
                <meshBasicMaterial map={deskTexture} toneMapped={false} />
              </mesh>
              <mesh geometry={UNIT_CYLINDER_GEO} scale={[0.03, 0.25, 0.03]} position={[0, -0.36, 0]} material={SHARED_MATERIALS.brushedSteel} />
            </group>
          ))}

          {/* Operator Chair */}
          <group position={[0, 0, 1.1]}>
            <mesh geometry={UNIT_BOX_GEO} scale={[0.6, 0.1, 0.6]} position={[0, 0.45, 0]} material={SHARED_MATERIALS.darkMetal} />
            <mesh geometry={UNIT_BOX_GEO} scale={[0.55, 0.7, 0.08]} position={[0, 0.85, -0.25]} rotation={[0.1, 0, 0]} material={SHARED_MATERIALS.counterBase} />
            <mesh geometry={UNIT_CYLINDER_GEO} scale={[0.05, 0.45, 0.05]} position={[0, 0.22, 0]} material={SHARED_MATERIALS.brushedSteel} />
          </group>
        </group>
      ))}

      {/* Interactive BMS Workstation Floor Marker (Press E prompt target) */}
      <mesh
        geometry={UNIT_CIRCLE_GEO}
        scale={[1.15, 1.15, 1]}
        position={[0, 0.03, -1.5]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <meshBasicMaterial color={indicatorColor} transparent opacity={0.35} />
      </mesh>

      {/* 3. Server Enclosure Racks */}
      <group position={[0, 1.1, 4.5]}>
        {[-3, -1, 1, 3].map((rx, idx) => (
          <group key={idx} position={[rx, 0, 0]}>
            <mesh geometry={UNIT_BOX_GEO} scale={[1.0, 2.2, 0.9]} material={SHARED_MATERIALS.darkMetal} />
            <mesh geometry={UNIT_PLANE_GEO} scale={[0.8, 1.4, 1]} position={[0, 0.2, 0.46]}>
              <meshBasicMaterial color="#0A2239" />
            </mesh>
            {[-0.2, 0, 0.2].map((lx, lidx) => (
              <mesh key={lidx} geometry={UNIT_CIRCLE_GEO} scale={[0.03, 0.03, 1]} position={[lx, 0.6, 0.47]}>
                <meshBasicMaterial color={lidx === 1 ? '#EAB308' : '#22C55E'} />
              </mesh>
            ))}
          </group>
        ))}
      </group>
    </group>
  );
});
