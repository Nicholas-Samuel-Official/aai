/**
 * Lightweight runtime device & touch capability helpers for Android / iPhone optimization.
 */

export function isMobileOrTouchDevice(): boolean {
  if (typeof window === 'undefined') return false;
  const coarsePointer =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(pointer: coarse)').matches;
  const smallViewport = window.innerWidth < 768;
  const mobileUA = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
    navigator.userAgent || ''
  );
  return coarsePointer || smallViewport || mobileUA;
}

export function isCompactPhoneViewport(): boolean {
  if (typeof window === 'undefined') return false;
  return window.innerWidth < 768;
}
