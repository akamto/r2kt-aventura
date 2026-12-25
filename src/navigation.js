import * as THREE from 'three';

const response = await fetch(new URL('../assets/islands-layout.json', import.meta.url));
if (!response.ok) throw new Error('No se pudo leer el plano de las islas.');
export const layout = await response.json();
export const points = Object.fromEntries(Object.entries(layout.islands).map(([id, island]) =>
  [id, new THREE.Vector3(island.x, island.height, island.z)]));

export const regions = Object.entries(layout.islands).map(([id, island]) => ({
  id, ...island, half: 6.5 * island.scale - 0.26, corner: 2.6 * island.scale,
}));

export function islandAt({ x, z }) {
  return regions.find(island => {
    const straight = island.half - island.corner;
    const dx = Math.max(0, Math.abs(x - island.x) - straight);
    const dz = Math.max(0, Math.abs(z - island.z) - straight);
    return dx * dx + dz * dz <= island.corner ** 2;
  })?.id;
}

export function floorHeight(x, z) {
  const { start, end } = layout.ramp;
  return points.lookout.y * THREE.MathUtils.clamp((-z - start) / (end - start), 0, 1);
}

export function isWalkable(x, z) {
  const { start, end, halfWidth } = layout.path;
  const length = Math.max(Math.abs(x), Math.abs(z));
  const cross = Math.min(Math.abs(x), Math.abs(z));
  return (length >= start && length <= end && cross <= halfWidth) || Boolean(islandAt({ x, z }));
}

export function arm(x, z) {
  const island = islandAt({ x, z });
  if (island) return island;
  if (Math.abs(x) > Math.abs(z)) return x < 0 ? 'garden' : 'bridge';
  return z < 0 ? 'lookout' : 'clearing';
}

function ontoPath(point, zone) {
  return zone === 'garden' || zone === 'bridge'
    ? new THREE.Vector3(point.x, 0, 0) : new THREE.Vector3(0, 0, point.z);
}

export function walkingRoute(from, to) {
  const start = arm(from.x, from.z);
  const end = arm(to.x, to.z);
  if (start === end && (islandAt(from) === start && islandAt(to) === end ||
      [from, to].every(p => Math.min(Math.abs(p.x), Math.abs(p.z)) <= layout.path.halfWidth))) return [to];

  const route = [];
  if (start !== 'plaza') route.push(ontoPath(from, start));
  if (start !== end) route.push(points.plaza);
  if (end !== 'plaza') route.push(ontoPath(to, end));
  return [...route, to];
}
