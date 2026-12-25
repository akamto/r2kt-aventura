// Static colliders use the X/Z footprint of the object and a vertical interval.
export function boxCollider(name, x, y, z, width, height, depth, yaw = 0) {
  const halfX = width / 2;
  const halfZ = depth / 2;
  return { name, x, y, z, top: y + height, halfX, halfZ,
    bound: Math.hypot(halfX, halfZ), cos: Math.cos(yaw), sin: Math.sin(yaw) };
}

export function cylinderCollider(name, x, y, z, radius, height) {
  return { name, x, y, z, top: y + height, radius, bound: radius };
}

export function distanceToFootprint(solid, x, z) {
  const dx = x - solid.x;
  const dz = z - solid.z;
  if (solid.radius !== undefined) return Math.max(0, Math.hypot(dx, dz) - solid.radius);
  const localX = Math.abs(dx * solid.cos - dz * solid.sin);
  const localZ = Math.abs(dx * solid.sin + dz * solid.cos);
  return Math.hypot(Math.max(0, localX - solid.halfX), Math.max(0, localZ - solid.halfZ));
}

function contactNormal(solid, x, z) {
  const dx = x - solid.x;
  const dz = z - solid.z;
  if (solid.radius !== undefined) {
    const length = Math.hypot(dx, dz);
    return length > 0 ? { x: dx / length, z: dz / length } : { x: 1, z: 0 };
  }
  const { cos, sin, halfX, halfZ } = solid;
  const localX = dx * cos - dz * sin;
  const localZ = dx * sin + dz * cos;
  let nx = localX - Math.max(-halfX, Math.min(halfX, localX));
  let nz = localZ - Math.max(-halfZ, Math.min(halfZ, localZ));
  const length = Math.hypot(nx, nz);
  if (length > 0) {
    nx /= length;
    nz /= length;
  } else if (halfX - Math.abs(localX) < halfZ - Math.abs(localZ)) {
    nx = Math.sign(localX) || 1;
  } else {
    nz = Math.sign(localZ) || 1;
  }
  return { x: nx * cos + nz * sin, z: -nx * sin + nz * cos };
}

export function createCollisionSpace(solids, { radius, height, isWalkable, floorHeight }) {
  function obstacleAt(x, z) {
    const y = floorHeight(x, z);
    for (const solid of solids) {
      if (solid.top <= y || solid.y >= y + height) continue;
      if (Math.abs(x - solid.x) > solid.bound + radius || Math.abs(z - solid.z) > solid.bound + radius) continue;
      if (distanceToFootprint(solid, x, z) < radius) return solid;
    }
    return null;
  }

  function tryStep(position, dx, dz) {
    const x = position.x + dx;
    const z = position.z + dz;
    if (!isWalkable(x, z) || obstacleAt(x, z)) return false;
    position.x = x;
    position.z = z;
    return true;
  }

  function move(position, dx, dz) {
    // Break frame spikes into short steps so that narrow posts and rails cannot be crossed.
    const steps = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.12));
    const stepX = dx / steps;
    const stepZ = dz / steps;
    for (let i = 0; i < steps; i++) {
      if (tryStep(position, stepX, stepZ)) continue;
      const x = position.x + stepX;
      const z = position.z + stepZ;
      const obstacle = obstacleAt(x, z);
      if (obstacle) {
        const normal = contactNormal(obstacle, x, z);
        const inward = stepX * normal.x + stepZ * normal.z;
        if (inward < 0 && tryStep(position, stepX - inward * normal.x, stepZ - inward * normal.z)) continue;
      }
      if (stepX) tryStep(position, stepX, 0);
      if (stepZ) tryStep(position, 0, stepZ);
    }
    position.y = floorHeight(position.x, position.z);
  }

  function cameraReach(start, dx, dy, dz) {
    const clearance = 0.18;
    const minX = start.x + Math.min(dx, 0);
    const maxX = start.x + Math.max(dx, 0);
    const minZ = start.z + Math.min(dz, 0);
    const maxZ = start.z + Math.max(dz, 0);
    const minY = start.y + Math.min(dy, 0);
    const maxY = start.y + Math.max(dy, 0);
    let reach = 1;
    for (const solid of solids) {
      const bound = (solid.radius === undefined ? solid.bound : solid.radius * Math.SQRT2) + clearance * Math.SQRT2;
      if (solid.x + bound < minX || solid.x - bound > maxX || solid.z + bound < minZ || solid.z - bound > maxZ ||
          solid.top + clearance < minY || solid.y - clearance > maxY) continue;
      // The camera boom uses expanded boxes, including conservative bounds for round props.
      const halfX = (solid.halfX ?? solid.radius) + clearance;
      const halfZ = (solid.halfZ ?? solid.radius) + clearance;
      const cos = solid.cos ?? 1;
      const sin = solid.sin ?? 0;
      const x = start.x - solid.x;
      const z = start.z - solid.z;
      const axes = [
        [x * cos - z * sin, dx * cos - dz * sin, -halfX, halfX],
        [start.y, dy, solid.y - clearance, solid.top + clearance],
        [x * sin + z * cos, dx * sin + dz * cos, -halfZ, halfZ],
      ];
      let enter = 0;
      let exit = reach;
      for (const [origin, delta, min, max] of axes) {
        if (Math.abs(delta) < 1e-8) {
          if (origin < min || origin > max) { exit = -1; break; }
        } else {
          const a = (min - origin) / delta;
          const b = (max - origin) / delta;
          enter = Math.max(enter, Math.min(a, b));
          exit = Math.min(exit, Math.max(a, b));
        }
      }
      // Ignore a volume containing the pivot: the player is already outside the actual solid.
      if (enter > 0 && enter <= exit) reach = Math.max(0, enter - 0.008);
    }
    return reach;
  }

  return { move, obstacleAt, cameraReach };
}
