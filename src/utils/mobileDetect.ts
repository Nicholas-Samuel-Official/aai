import { useEffect, useState } from 'react';

/**
 * Lightweight runtime device, orientation & touch capability helpers for Android / iPhone optimization.
 */

export function isMobileOrTouchDevice(): boolean {
  if (typeof window === 'undefined') return false;
  const coarsePointer =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(pointer: coarse)').matches;
  const smallViewport = window.innerWidth < 768 || window.innerHeight <= 540;
  const mobileUA = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
    navigator.userAgent || ''
  );
  return coarsePointer || smallViewport || mobileUA;
}

export function isCompactPhoneViewport(): boolean {
  if (typeof window === 'undefined') return false;
  return window.innerWidth < 768 || window.innerHeight <= 540;
}

export function isLandscapeMobileViewport(): boolean {
  if (typeof window === 'undefined') return false;
  return window.innerWidth > window.innerHeight && window.innerHeight <= 540;
}

export interface ViewportMetrics {
  isCompactViewport: boolean;
  isLandscapeMobile: boolean;
  isPortraitPhone: boolean;
}

function readViewportMetrics(): ViewportMetrics {
  if (typeof window === 'undefined') {
    return {
      isCompactViewport: false,
      isLandscapeMobile: false,
      isPortraitPhone: false,
    };
  }
  const w = window.innerWidth;
  const h = window.innerHeight;
  const isLandscapeMobile = w > h && h <= 540;
  const isPortraitPhone = h >= w && w < 768;
  return {
    isCompactViewport: w < 768 || h <= 540,
    isLandscapeMobile,
    isPortraitPhone,
  };
}

/**
 * Reactive viewport metrics hook — updates live when rotating an iPhone or Android device.
 */
export function useViewportMetrics(): ViewportMetrics {
  const [metrics, setMetrics] = useState<ViewportMetrics>(readViewportMetrics);

  useEffect(() => {
    const update = () => {
      const next = readViewportMetrics();
      setMetrics((prev) =>
        prev.isCompactViewport === next.isCompactViewport &&
        prev.isLandscapeMobile === next.isLandscapeMobile &&
        prev.isPortraitPhone === next.isPortraitPhone
          ? prev
          : next
      );
    };

    window.addEventListener('resize', update);
    window.addEventListener('orientationchange', update);
    return () => {
      window.removeEventListener('resize', update);
      window.removeEventListener('orientationchange', update);
    };
  }, []);

  return metrics;
}
