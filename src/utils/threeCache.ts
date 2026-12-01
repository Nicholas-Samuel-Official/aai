import * as THREE from 'three';

// Shared unit geometries (never recreated per render)
export const UNIT_BOX_GEO = new THREE.BoxGeometry(1, 1, 1);
export const UNIT_PLANE_GEO = new THREE.PlaneGeometry(1, 1);
export const UNIT_CYLINDER_GEO = new THREE.CylinderGeometry(1, 1, 1, 14);
export const UNIT_CONE_GEO = new THREE.ConeGeometry(1, 1, 12);
export const UNIT_SPHERE_GEO = new THREE.SphereGeometry(1, 14, 12);
export const UNIT_RING_GEO = new THREE.RingGeometry(0.75, 1, 20);
export const UNIT_CIRCLE_GEO = new THREE.CircleGeometry(1, 14);

// Cache for Box/Plane EdgesGeometry keyed by dimensions
const boxEdgesCache = new Map<string, THREE.EdgesGeometry>();
const planeEdgesCache = new Map<string, THREE.EdgesGeometry>();

export function getCachedBoxEdges(w: number, h: number, d: number): THREE.EdgesGeometry {
  const key = `${w.toFixed(2)}_${h.toFixed(2)}_${d.toFixed(2)}`;
  let geo = boxEdgesCache.get(key);
  if (!geo) {
    const tmp = new THREE.BoxGeometry(w, h, d);
    geo = new THREE.EdgesGeometry(tmp);
    tmp.dispose();
    boxEdgesCache.set(key, geo);
  }
  return geo;
}

export function getCachedPlaneEdges(w: number, h: number): THREE.EdgesGeometry {
  const key = `${w.toFixed(2)}_${h.toFixed(2)}`;
  let geo = planeEdgesCache.get(key);
  if (!geo) {
    const tmp = new THREE.PlaneGeometry(w, h);
    geo = new THREE.EdgesGeometry(tmp);
    tmp.dispose();
    planeEdgesCache.set(key, geo);
  }
  return geo;
}

// Reusable shared materials for architectural & structural parts
export const SHARED_MATERIALS = {
  darkMetal: new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.4, metalness: 0.7 }),
  brushedSteel: new THREE.MeshStandardMaterial({ color: '#94a3b8', roughness: 0.3, metalness: 0.8 }),
  warmWood: new THREE.MeshStandardMaterial({ color: '#78512a', roughness: 0.65, metalness: 0.1 }),
  seatingFabric: new THREE.MeshStandardMaterial({ color: '#1e3a5f', roughness: 0.7, metalness: 0.1 }),
  counterTop: new THREE.MeshStandardMaterial({ color: '#e2e8f0', roughness: 0.3, metalness: 0.2 }),
  counterBase: new THREE.MeshStandardMaterial({ color: '#0f2942', roughness: 0.4, metalness: 0.3 }),
  conveyorBelt: new THREE.MeshStandardMaterial({ color: '#1f2937', roughness: 0.8, metalness: 0.1 }),
  cyanGlow: new THREE.MeshBasicMaterial({ color: '#00f2fe' }),
  whiteGlow: new THREE.MeshBasicMaterial({ color: '#f8fafc' }),
  amberGlow: new THREE.MeshBasicMaterial({ color: '#fbbf24' }),
  vesdaPipe: new THREE.MeshStandardMaterial({ color: '#f97316', roughness: 0.3, metalness: 0.6 }),
};
