import * as THREE from 'three';
import { floorHeight, isWalkable, layout, regions } from './navigation.js';
import { boxCollider, cylinderCollider } from './collisions.js';

export function createLandscape(scene) {
  const identity = new THREE.Object3D();
  const color = new THREE.Color();
  let seed = 12;
  const random = () => {
    seed = (1664525 * seed + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const transform = (x, y, z, sx, sy, sz, yaw = 0, tint) => ({ x, y, z, sx, sy, sz, yaw, tint });

  function batch(parent, geometry, material, placements) {
    const mesh = new THREE.InstancedMesh(geometry, material, placements.length);
    placements.forEach(({ x, y, z, sx, sy, sz, yaw, tint }, i) => {
      identity.position.set(x, y, z);
      identity.scale.set(sx, sy, sz);
      identity.rotation.set(0, yaw, 0);
      identity.updateMatrix();
      mesh.setMatrixAt(i, identity.matrix);
      if (tint !== undefined) mesh.setColorAt(i, color.setHex(tint));
    });
    parent.add(mesh);
    return mesh;
  }

  const horizon = new THREE.Color(0xd0e6f4);
  const zenith = new THREE.Color(0x82badf);
  const sky = new THREE.Mesh(new THREE.SphereGeometry(160, 24, 16), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false, toneMapped: false,
    uniforms: { horizon: { value: horizon }, zenith: { value: zenith } },
    vertexShader: `
      varying vec3 direction;
      void main() {
        direction = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: `
      uniform vec3 horizon;
      uniform vec3 zenith;
      varying vec3 direction;
      void main() {
        float elevation = normalize(direction).y;
        vec3 sky = mix(horizon, zenith, smoothstep(-0.15, 0.53, elevation));
        gl_FragColor = vec4(sky, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }));
  sky.frustumCulled = false;
  sky.renderOrder = -10;
  scene.add(sky);

  const muted = new THREE.MeshStandardMaterial({ roughness: 0.94, flatShading: true });
  const soft = new THREE.MeshBasicMaterial({ color: 0xf2f9ff, toneMapped: false });
  // Suelo runtime: el modelo mapa_islas.glb pertenece al paquete de Blender y no
  // se publica en Workers. Estas plataformas conservan el mapa jugable sin él.
  const terrain = new THREE.Group();
  scene.add(terrain);
  const islandTop = new THREE.MeshStandardMaterial({ color: 0xb9d39f, roughness: 0.98, flatShading: true });
  const islandSide = new THREE.MeshStandardMaterial({ color: 0x7f789d, roughness: 1, flatShading: true });
  for (const island of regions) {
    const radius = 6.35 * island.scale;
    const platform = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius * 0.76, 1.15, 8), islandTop);
    platform.position.set(island.x, island.height - 0.58, island.z);
    platform.scale.z = 0.88;
    terrain.add(platform);
    const underside = new THREE.Mesh(new THREE.ConeGeometry(radius * 0.70, 4.8, 8), islandSide);
    underside.position.set(island.x, island.height - 3.45, island.z);
    underside.scale.z = 0.88;
    terrain.add(underside);
  }
  const pathTop = new THREE.MeshStandardMaterial({ color: 0xd7c9b0, roughness: 1, flatShading: true });
  const pathSide = new THREE.MeshStandardMaterial({ color: 0x9b8e86, roughness: 1, flatShading: true });
  for (const [axis, sign] of [['x', -1], ['x', 1], ['z', -1], ['z', 1]]) {
    const length = layout.path.end - layout.path.start;
    const center = (layout.path.start + layout.path.end) / 2 * sign;
    const ramp = new THREE.Mesh(new THREE.BoxGeometry(
      axis === 'x' ? length : layout.path.halfWidth * 2,
      0.34,
      axis === 'z' ? length : layout.path.halfWidth * 2,
    ), pathTop);
    ramp.position.set(axis === 'x' ? center : 0, axis === 'z' && sign < 0 ? 1.6 : 0, axis === 'z' ? center : 0);
    ramp.rotation.y = axis === 'x' ? 0 : 0;
    terrain.add(ramp);
    const edge = new THREE.Mesh(new THREE.BoxGeometry(
      axis === 'x' ? length : layout.path.halfWidth * 2,
      1.1,
      axis === 'z' ? length : layout.path.halfWidth * 2,
    ), pathSide);
    edge.position.copy(ramp.position);
    edge.position.y -= 0.7;
    terrain.add(edge);
  }
  const clouds = new THREE.Group();
  scene.add(clouds);
  const cloudPuffs = [];
  for (let i = 0; i < 50; i++) {
    const a = i * 2.39996;
    const r = 9 + Math.sqrt(i) * 13.4;
    const x = Math.cos(a) * r;
    const z = Math.sin(a) * r;
    const y = -8.0 - random() * 5.2;
    const size = 2.3 + random() * 3;
    for (let j = -1; j <= 1; j++) {
      cloudPuffs.push(transform(x + j * size * 0.9, y + (j === 0 ? 0.7 : 0), z - j * size * 0.28,
        size * (j === 0 ? 1.28 : 0.95), size * 0.32, size * 0.72, a));
    }
  }
  batch(clouds, new THREE.SphereGeometry(1, 12, 8), soft, cloudPuffs);

  const rock = [], grassCaps = [];
  for (let i = 0; i < 22; i++) {
    const a = i / 22 * Math.PI * 2 + 0.10;
    const r = 62 + (i % 5) * 10 + random() * 6;
    const x = Math.cos(a) * r;
    const z = Math.sin(a) * r;
    const size = 3 + random() * 5.3;
    const y = -4.5 + random() * 6.5;
    rock.push(transform(x, y - size * 0.52, z, size, size, size * 0.77, a, 0x9ca8c6));
    grassCaps.push(transform(x, y, z, size, 0.7, size * 0.77, a, i % 2 ? 0x9dcca1 : 0x80b39c));
  }
  batch(scene, new THREE.CylinderGeometry(1, 0.16, 1, 7), muted, rock);
  batch(scene, new THREE.CylinderGeometry(1.02, 0.98, 1, 7), muted, grassCaps);

  const grass = [], flowers = [], stones = [], leaves = [];
  const posts = [], rails = [], lights = [], trunks = [], crowns = [];
  const green = [0x519357, 0x77ae58, 0x397d5c];
  const petals = [0xf8a1b9, 0xffdf83, 0xf5ebda];
  function patch(x, z, count) {
    for (let j = 0; j < count; j++) {
      const px = x + (random() - 0.5) * 0.8;
      const pz = z + (random() - 0.5) * 0.8;
      if (!isWalkable(px, pz)) continue;
      const y = floorHeight(px, pz);
      const h = 0.14 + random() * 0.29;
      grass.push(transform(px, y + h * 0.48, pz, 0.056, h, 0.044, random() * Math.PI, green[j % 3]));
      if (j % 4 === 0) flowers.push(transform(px, y + h, pz, 0.098, 0.048, 0.098, 0, petals[j % 3]));
      if (j % 5 === 0) stones.push(transform(px, y + 0.032, pz, 0.16, 0.06, 0.11, j, 0xcfbda6));
    }
  }

  for (const island of regions) {
    for (let i = 0; i < 36; i++) {
      const offset = (random() - 0.5) * island.half * 1.74;
      const edge = (0.82 + random() * 0.12) * island.half;
      const sign = i % 2 ? 1 : -1;
      const x = island.x + (i % 4 < 2 ? edge * sign : offset);
      const z = island.z + (i % 4 < 2 ? offset : edge * sign);
      if (Math.min(Math.abs(x - island.x), Math.abs(z - island.z)) > 2.45) patch(x, z, 7);
    }
    for (const [ox, oz] of [[-5.8, -5.8], [6.9, 4.7], [-6.4, 5.9]]) {
      const x = island.x + ox;
      const z = island.z + oz;
      const y = island.height;
      const size = 0.85 + random() * 0.30;
      trunks.push(transform(x, y + size, z, 0.23 * size, size * 2, 0.23 * size, 0, 0xa97754));
      for (let j = 0; j < 3; j++) {
        crowns.push(transform(x + (j - 1) * 0.51, y + size * (2.65 + (j % 2) * 0.43), z,
          size * 0.93, size * 0.92, size * 0.85, j * 2, green[j]));
        leaves.push(transform(x + (j - 1) * 0.88, y + size * 1.66, z + j * 0.41,
          0.12, 0.021, 0.060, j, green[(j + 1) % 3]));
      }
    }
  }

  for (let arm = 0; arm < 4; arm++) {
    const a = arm * Math.PI / 2;
    const alongX = Math.sin(a), alongZ = Math.cos(a);
    const acrossX = Math.cos(a), acrossZ = -Math.sin(a);
    for (const side of [-1, 1]) {
      for (let d = layout.path.start + 1; d < layout.path.end - 0.5; d += 2.45) {
        const lateral = side * 1.72;
        const x = alongX * d + acrossX * lateral;
        const z = alongZ * d + acrossZ * lateral;
        const y = floorHeight(x, z);
        patch(x, z, 3);
        if (arm === 1) continue; // El puente ya incluye su propia baranda.
        const firstPost = d < layout.path.start + 2;
        posts.push(transform(x, y + (firstPost ? 0.57 : 0.36), z, 0.14, firstPost ? 1.14 : 0.72, 0.14, a, 0xa87953));
        if (firstPost || d + 2.45 >= layout.path.end - 0.5) {
          lights.push(transform(x, y + (firstPost ? 1.24 : 0.87), z, 0.14, 0.19, 0.14, a, 0xffd484));
        }
        if (arm !== 2 && d + 2.45 < layout.path.end - 0.5) {
          const mx = x + alongX * 1.225;
          const mz = z + alongZ * 1.225;
          rails.push(transform(mx, floorHeight(mx, mz) + 0.54, mz, 0.09, 0.13, 2.36, a, 0xa87953));
        }
      }
    }
  }

  batch(scene, new THREE.ConeGeometry(1, 1, 4), muted, grass);
  batch(scene, new THREE.IcosahedronGeometry(1, 0), muted, stones);
  batch(scene, new THREE.IcosahedronGeometry(1, 1), muted, flowers);
  batch(scene, new THREE.BoxGeometry(), muted, [...posts, ...rails]);
  batch(scene, new THREE.OctahedronGeometry(1), new THREE.MeshBasicMaterial(), lights);
  batch(scene, new THREE.CylinderGeometry(1, 1, 1, 6), muted, trunks);
  batch(scene, new THREE.IcosahedronGeometry(1, 1), muted, crowns);
  const drifting = batch(scene, new THREE.OctahedronGeometry(1), muted, leaves);
  const blue = new THREE.Color(0x75b6e4);
  const solids = [
    ...trunks.map(({ x, y, z, sx, sy }) => cylinderCollider('tronco', x, y - sy / 2, z, sx, sy)),
    ...[...posts, ...rails].map(({ x, y, z, sx, sy, sz, yaw }) =>
      boxCollider('valla', x, y - sy / 2, z, sx, sy, sz, yaw)),
  ];

  return {
    solids,
    update(camera, fogColor, time) {
      sky.position.copy(camera.position);
      horizon.copy(fogColor);
      zenith.copy(fogColor).lerp(blue, 0.63);
      clouds.position.x = Math.sin(time * 0.11) * 2.8;
      clouds.position.z = Math.sin(time * 0.07) * 1.4;
      drifting.position.x = Math.sin(time * 0.88) * 0.42;
      drifting.position.y = Math.sin(time * 1.27) * 0.30;
      drifting.position.z = Math.sin(time * 0.51) * 0.41;
    },
  };
}
