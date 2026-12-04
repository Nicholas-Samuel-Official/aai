import React, { useEffect, useRef, useState } from 'react';
import { Gauge } from 'lucide-react';
import { mobileMoveInputRef } from '../../store/useFirstPersonStore';
import { useViewportMetrics } from '../../utils/mobileDetect';

/**
 * Zero-rerender virtual analog thumbstick + sprint toggle for Android & iPhone walkthroughs.
 */
export const MobileTouchControls: React.FC = () => {
  const { isLandscapeMobile } = useViewportMetrics();
  const padRef = useRef<HTMLDivElement>(null);
  const knobRef = useRef<HTMLDivElement>(null);
  const activePointerId = useRef<number | null>(null);
  const [sprinting, setSprinting] = useState(false);

  const resetStick = () => {
    activePointerId.current = null;
    mobileMoveInputRef.current.x = 0;
    mobileMoveInputRef.current.y = 0;
    if (knobRef.current) {
      knobRef.current.style.transform = 'translate3d(0px, 0px, 0px)';
    }
  };

  useEffect(() => {
    return () => {
      mobileMoveInputRef.current.x = 0;
      mobileMoveInputRef.current.y = 0;
      mobileMoveInputRef.current.sprint = false;
    };
  }, []);

  const updateStickFromClient = (clientX: number, clientY: number) => {
    const pad = padRef.current;
    if (!pad) return;
    const rect = pad.getBoundingClientRect();
    const maxRadius = Math.max(24, rect.width * 0.34);
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);

    if (dist > maxRadius && dist > 0) {
      const scale = maxRadius / dist;
      dx *= scale;
      dy *= scale;
    }

    mobileMoveInputRef.current.x = dx / maxRadius;
    // Screen Y points down; forward movement is negative screen dy
    mobileMoveInputRef.current.y = -dy / maxRadius;

    if (knobRef.current) {
      knobRef.current.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0px)`;
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    if (activePointerId.current !== null) return;
    activePointerId.current = e.pointerId;
    e.currentTarget.setPointerCapture(e.pointerId);
    updateStickFromClient(e.clientX, e.clientY);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (activePointerId.current !== e.pointerId) return;
    e.stopPropagation();
    updateStickFromClient(e.clientX, e.clientY);
  };

  const handlePointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    if (activePointerId.current !== e.pointerId) return;
    e.stopPropagation();
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    resetStick();
  };

  const toggleSprint = () => {
    setSprinting((prev) => {
      const next = !prev;
      mobileMoveInputRef.current.sprint = next;
      return next;
    });
  };

  return (
    <div className="pointer-events-auto flex items-end gap-2 select-none">
      {/* Virtual Analog Thumbstick */}
      <div
        ref={padRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
        className={`relative rounded-full bg-[#13294B]/45 backdrop-blur-sm border-2 border-[#EAB308]/75 shadow-xl flex items-center justify-center touch-none cursor-grab active:cursor-grabbing ${
          isLandscapeMobile ? 'w-20 h-20' : 'w-28 h-28'
        }`}
        aria-label="Walk joystick"
      >
        {/* Crosshair ticks */}
        <div className="absolute inset-2.5 rounded-full border border-white/15 pointer-events-none" />
        <span className="absolute top-1 text-[8px] font-mono font-bold text-[#FDE68A]/70 pointer-events-none">
          FWD
        </span>
        <div
          ref={knobRef}
          className={`rounded-full bg-[#EAB308] border-2 border-[#FBF9F5] shadow-md pointer-events-none will-change-transform ${
            isLandscapeMobile ? 'w-8 h-8' : 'w-11 h-11'
          }`}
        />
      </div>

      {/* Walk / Sprint Toggle */}
      <button
        type="button"
        onClick={toggleSprint}
        className={`rounded-full border text-[11px] font-mono font-bold flex items-center gap-1.5 shadow-lg cursor-pointer transition-colors ${
          isLandscapeMobile ? 'h-9 px-2.5' : 'h-11 px-3'
        } ${
          sprinting
            ? 'bg-[#EAB308] border-[#FBF9F5] text-[#13294B]'
            : 'bg-[#13294B]/80 border-[#EAB308]/60 text-[#FBF9F5]'
        }`}
      >
        <Gauge className="w-3.5 h-3.5" />
        <span>{sprinting ? 'RUN' : 'WALK'}</span>
      </button>
    </div>
  );
};
