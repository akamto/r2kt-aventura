import * as THREE from 'three';
import { createAnimator, modelMaterials, placeModel } from './assets.js';
import { bells, focusTarget, mirrorGoal } from './story.js';
import { floorHeight, layout, points } from './navigation.js';
import { createLandscape } from './landscape.js';
import { boxCollider, cylinderCollider } from './collisions.js';

const paints = new Map();
function paint(color) {
  if (!paints.has(color)) paints.set(color, new THREE.MeshStandardMaterial({ color, roughness: 0.77 }));
  return paints.get(color);
}

function mesh(parent, geometry, material, x = 0, y = 0, z = 0) {
  const item = new THREE.Mesh(geometry, material);
  item.position.set(x, y, z);
  parent.add(item);
  return item;
}

const box = (p, x, y, z, w, h, d, c) => mesh(p, new THREE.BoxGeometry(w, h, d), paint(c), x, y, z);
const sphere = (p, x, y, z, r, c) => mesh(p, new THREE.SphereGeometry(r, 10, 7), paint(c), x, y, z);
const cylinder = (p, x, y, z, top, bottom, h, c, sides = 14) =>
  mesh(p, new THREE.CylinderGeometry(top, bottom, h, sides), paint(c), x, y, z);

function group(parent, x, y, z) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  parent.add(g);
  return g;
}

function sign(parent, lines, x, y, z, color = '#52394f', width = 2.45) {
  const canvas = document.createElement('canvas');
  canvas.width = Math.min(512, Math.max(100, 46 + Math.max(...lines.map(line => line.length)) * 24));
  canvas.height = lines.length * 64;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#fff3ec';
  ctx.beginPath();
  ctx.roundRect(2, 2, canvas.width - 4, canvas.height - 4, 17);
  ctx.fill();
  ctx.strokeStyle = color;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 42px system-ui, sans-serif';
  lines.forEach((line, i) => ctx.fillText(line, canvas.width / 2, 32 + 64 * i, canvas.width - 22));
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({
    map: new THREE.CanvasTexture(canvas), depthWrite: false,
  }));
  sprite.material.map.colorSpace = THREE.SRGBColorSpace;
  sprite.position.set(x, y, z);
  sprite.scale.set(width, width * canvas.height / canvas.width, 1);
  sprite.userData.signRange = width >= 2 ? 10 : 6.2;
  parent.add(sprite);
  return sprite;
}

const finalPalettes = {
  constelacion: [0xb7b7ef, 0xcbbaff, 0xffe6a3],
  carnaval: [0xffc7cf, 0xffbbd0, 0xffd26b],
  susurro: [0xffdfca, 0xffc4a4, 0xffe7b6],
};
const normalPalette = [0xd0e6f4, 0xffeee2, 0xffe4aa];

export function createWorld(scene, models) {
  const world = new THREE.Group();
  scene.add(world);
  const landscape = createLandscape(scene);
  const solids = [...landscape.solids];
  const interactables = [];
  const animations = [];
  const modelBounds = new Map();
  const spawn = (name, parent, x, y, z, scale, yaw) => placeModel(models[name], parent, x, y, z, scale, yaw);
  function localCylinder(parent, name, x, y, z, radius, height) {
    const position = parent.localToWorld(new THREE.Vector3(x, y, z));
    const scale = parent.getWorldScale(new THREE.Vector3());
    const collider = cylinderCollider(name, position.x, position.y, position.z,
      radius * Math.max(scale.x, scale.z), height * scale.y);
    solids.push(collider);
    return collider;
  }
  function solidModel(object) {
    const name = object.name;
    if (name === 'arbol_estilizado') {
      object.userData.solid = localCylinder(object, name, 0, 0, 0, 0.38, 1.94);
      return object;
    }
    if (!modelBounds.has(name)) modelBounds.set(name, new THREE.Box3().setFromObject(models[name].scene));
    const bounds = modelBounds.get(name);
    const center = bounds.getCenter(new THREE.Vector3());
    center.y = bounds.min.y;
    object.localToWorld(center);
    const size = bounds.getSize(new THREE.Vector3()).multiply(object.getWorldScale(new THREE.Vector3()));
    const collider = boxCollider(name, center.x, center.y, center.z, size.x, size.y, size.z, object.rotation.y);
    solids.push(collider);
    object.userData.solid = collider;
    return object;
  }
  const prop = (...args) => solidModel(spawn(...args));
  function animated(name, parent, x, y, z, scale, yaw) {
    const object = spawn(name, parent, x, y, z, scale, yaw);
    const animator = createAnimator(object, models[name]);
    animations.push({ object, animator });
    return { object, animator };
  }
  function interactive(object, action) {
    object.userData.action = action;
    interactables.push(object);
    return object;
  }

  spawn('mapa_islas', world);
  // The eastern bridge rails are baked into the terrain GLB.
  for (const z of [-1.88, 1.88]) {
    solids.push(boxCollider('baranda del puente', (layout.path.start + layout.path.end) / 2, 0, z,
      layout.path.end - layout.path.start, 0.88, 0.24));
  }
  for (const x of [-1.57, 1.57]) {
    for (let z = -layout.path.start - 2; z > -layout.path.end; z -= 4) {
      prop('farolillo', world, x, floorHeight(x, z), z, 0.55);
    }
  }
  // Taller / Plaza
  const plaza = group(world, 0, 0, 0);
  sign(plaza, ['Taller / Plaza'], -1.6, 2.27, -4.1);
  prop('mesa_taller', plaza, -3.69, 0.019, -3.56, 1.17, 0.12);
  prop('banco_madera', plaza, -3.90, 0.019, 3.63, 1, Math.PI / 2.8);
  prop('arbusto', plaza, 4.12, 0.019, 3.53, 0.81);
  const compassStand = group(plaza, -1.78, 0, -1.68);
  cylinder(compassStand, 0, 0.39, 0, 0.67, 0.77, 0.67, 0xa26587, 12);
  const compass = animated('brujula_cristal', compassStand, 0, 0.74, 0, 1.66);
  compass.object.userData.solid = localCylinder(compassStand, 'brújula', 0, 0, 0, 0.82, 1.25);
  interactive(compass.object, 'wake');
  mesh(compass.object, new THREE.CylinderGeometry(0.55, 0.55, 0.48, 12),
    new THREE.MeshBasicMaterial({ visible: false }), 0, 0.09, 0);
  const fragments = ['fragmento_sol', 'fragmento_eco', 'fragmento_brisa'];
  const pieceIds = ['sun', 'echo', 'breeze'];
  const compassSlots = ['sol', 'eco', 'brisa'].map((name, i) => {
    const slot = compass.object.getObjectByName(`slot_${name}`);
    const emitters = modelMaterials(slot, mat => mat.emissive && mat.emissive.getHex() !== 0, true);
    return { model: spawn(fragments[i], slot, 0, 0.14, 0, 0.24), emitters };
  });
  const lampPositions = [[4.40, -4.30], [-4.50, 4.15], [-3, 1.65], [3.6, 1.65]];
  lampPositions.forEach(([x, z]) => prop('farolillo', plaza, x, 0.018, z, 0.94));

  // Invernadero
  const garden = group(world, ...points.garden.toArray());
  for (const x of [-3.55, 3.55]) for (const z of [-3.52, 2.93]) {
    localCylinder(garden, 'poste del invernadero', x, 0, z, 0.234, 1.75);
  }
  sign(garden, ['Invernadero', 'de Linternas'], 0, 2.43, -3.95, '#376658');
  for (let i = 0; i < 4; i++) {
    const x = -3.4 + i * 1.12;
    prop(i % 2 ? 'farolillo' : 'arbusto', garden, x, 0.019, 3.15, 0.75, Math.PI);
  }
  const flower = animated('flor_metalica', garden, 0, 0.019, -2.95, 1.56);
  localCylinder(flower.object, 'flor metálica', 0, 0, 0, 0.43, 1.15);
  const mirrors = [-2.56, 0, 2.56].map((x, i) => {
    const model = interactive(prop('reflector_espejo', garden, x, 0.019, -0.60, 1.12), `mirror-${i}`);
    sign(model, [String(i + 1)], 0, 1.51, 0, '#376658', 0.52);
    return {
      model, pivot: model.getObjectByName('espejo_pivot'),
      lights: modelMaterials(model, mat => mat.name === 'espejo_lente_mat', true),
    };
  });
  const beamMaterial = new THREE.MeshBasicMaterial({ color: 0xffdc78, transparent: true, opacity: 0.72, depthWrite: false });
  const beams = mirrors.map(({ model }) => {
    const start = new THREE.Vector3(model.position.x, 1.12, model.position.z + 0.13);
    const end = new THREE.Vector3(0, 1.03, -2.95);
    const direction = end.clone().sub(start);
    const tube = mesh(garden, new THREE.CylinderGeometry(0.026, 0.047, direction.length(), 5), beamMaterial);
    tube.position.copy(start).lerp(end, 0.5);
    tube.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize());
    return tube;
  });

  // Puente de los Ecos
  const bridge = group(world, ...points.bridge.toArray());
  for (const x of [-3.3, 3.3]) localCylinder(bridge, 'plinto del eco', x, 0, -3.55, 0.39, 0.45);
  sign(bridge, ['Puente de los Ecos'], 0, 2.33, -4.13, '#574574');
  prop('banco_madera', bridge, 3.64, 0.019, 2.86, 0.92, -0.57);
  prop('arbusto', bridge, -2.61, 0.019, -3.52, 0.70);
  const bellBodies = [-2.55, 0, 2.55].map((x, i) => {
    const bell = animated('campana_eco', bridge, x, 0.019, -2.06, 1.50);
    interactive(solidModel(bell.object), `bell-${i}`);
    const colors = [0xb2e4c4, 0xb3d6fc, 0xffce81];
    modelMaterials(bell.object.getObjectByName('campana'), material => material.color, true)
      .forEach(material => material.color.lerp(new THREE.Color(colors[i]), 0.48));
    const label = sign(bell.object, [bells[i]], 0, 1.44, 0, '#574574', 0.74);
    return { ...bell, label, labelScale: label.scale.clone() };
  });
  const stand = interactive(group(bridge, 0, 0, 1.30), 'preview-bells');
  stand.userData.solid = localCylinder(stand, 'atril', 0, 0, 0, 0.39, 0.89);
  cylinder(stand, 0, 0.39, 0, 0.09, 0.32, 0.77, 0x8c6358);
  box(stand, 0, 0.80, 0, 0.75, 0.11, 0.55, 0xd3a878).rotation.x = -0.22;
  sign(stand, ['Ver patrón'], 0, 1.17, 0, '#574574', 0.97);
  const butterflies = Array.from({ length: 5 }, (_, i) => {
    const butterfly = group(bridge, -3.6 + i * 1.52, 0.9, 2.81);
    for (const side of [-1, 1]) {
      const wing = mesh(butterfly, new THREE.OctahedronGeometry(0.23), paint(i % 2 ? 0xffb5c8 : 0xffdd94), side * 0.13, 0, 0);
      wing.scale.set(0.64, 0.9, 0.25);
      wing.rotation.z = side * 0.42;
    }
    return butterfly;
  });

  // Claro y cometa
  const clearing = group(world, ...points.clearing.toArray());
  sign(clearing, ['Claro de la Cometa'], 1.7, 2.06, 3.25, '#4d6249');
  const tree = animated('arbol_estilizado', clearing, -3.35, 0.019, 2.67, 1.07);
  solidModel(tree.object);
  tree.animator.play('brisa');
  prop('arbol_estilizado', clearing, 3.75, 0.019, 1.73, 0.91, 1.4);
  prop('arbol_estilizado', clearing, -3.55, 0.019, -2.5, 0.90, -0.8);
  prop('arbusto', clearing, 3.32, 0.019, -2.35);
  const parked = animated('cometa_companero', clearing, -2.64, 1.86, 2.87, 1.10);
  parked.animator.play('flotar');
  parked.object.rotation.z = 0.23;
  const ribbons = [0xe991be, 0xeabf73].map((c, i) => {
    const ribbon = interactive(box(clearing, -2.58 + i * 0.68, 0.77, 2.63, 0.48, 0.17, 0.17, c), `ribbon-${i}`);
    ribbon.rotation.z = i === 0 ? 0.53 : -0.46;
    sign(ribbon, [i === 0 ? 'Luna' : 'Sol'], 0, 0.54, 0, '#4d6249', 0.64);
    return ribbon;
  });
  const friend = animated('cometa_companero', world, 0, 1.69, 0, 1.21);
  const guest = animated('cometa_companero', plaza, 2.56, 1.53, -1.62, 1.16);

  // Observatorio
  const lookout = group(world, ...points.lookout.toArray());
  for (const x of [-3.81, 3.81]) localCylinder(lookout, 'pilar del observatorio', x, 0, -3.35, 0.32, 2.25);
  sign(lookout, ['Mirador de las Nubes'], 0, 2.29, -4.1, '#5e4881');
  prop('farolillo', lookout, -3.44, 0.02, -2.68, 0.91);
  const scope = animated('telescopio', lookout, 0, 0.14, -2.1, 1.62);
  scope.object.userData.solid = localCylinder(scope.object, 'telescopio', 0, -0.08, 0, 0.46, 1.10);
  interactive(scope.object, 'focus-check');
  const marks = Array.from({ length: 5 }, (_, i) => {
    const marker = group(lookout, -2.3 + i * 1.15, 1.35, -3.74);
    cylinder(marker, 0, -0.65, 0, 0.052, 0.075, 1.32, 0x7b6293);
    return mesh(marker, new THREE.OctahedronGeometry(i === focusTarget ? 0.23 : 0.16),
      paint(i === focusTarget ? 0xffdd96 : 0xe1cde9));
  });
  const companionHints = [
    sphere(lookout, 0.65, 0.28, -0.5, 0.10, 0xffe2a4),
    sphere(lookout, 1.15, 0.49, -2.05, 0.13, 0xffe2a4),
    sphere(lookout, 1.15, 1.79, -3.74, 0.18, 0xffe2a4),
  ];
  const treasure = [
    animated(fragments[0], garden, 0, 1.66, -2.95, 0.76),
    animated(fragments[1], bridge, 0, 1.31, 2.46, 0.89),
    animated(fragments[2], lookout, 1.13, 1.93, -3.22, 0.83),
  ];
  treasure.forEach(({ animator }) => animator.play('levitar'));
  const collectedFor = [-1, -1, -1];

  const beacon = animated('faro_central', plaza, 2.98, 0.019, -3.36, 1.08, -0.35);
  beacon.object.userData.solid = localCylinder(beacon.object, 'faro', 0, 0, 0, 1.13, 4.25);
  interactive(beacon.object, 'open-fair');
  const beaconMaterials = modelMaterials(beacon.object, material => material.emissive && material.emissive.getHex() !== 0, true)
    .map(material => ({ material, intensity: material.emissiveIntensity, original: material.emissive.clone() }));
  const garland = animated('banderines', plaza, 0, 0.019, -2.56, 1.72);
  garland.object.scale.x = 2.36;
  const starMap = group(plaza, -0.75, 4.30, -2.7);
  const nodes = [[-3, 0, 0], [-1.4, 0.78, 0], [-0.5, 0.03, 0], [1.12, 0.52, 0], [2.83, -0.02, 0]];
  starMap.add(new THREE.Line(
    new THREE.BufferGeometry().setFromPoints(nodes.map(xyz => new THREE.Vector3(...xyz))),
    new THREE.LineBasicMaterial({ color: 0xffe0a6 })));
  nodes.forEach(([x, y, z]) => mesh(starMap, new THREE.OctahedronGeometry(0.15), paint(0xffdc96), x, y, z));
  const finalLanterns = Array.from({ length: 6 }, (_, i) => {
    const float = spawn('farolillo', plaza, -3.85 + i * 1.54, 2.1 + (i % 2) * 0.50, -2.0, 0.80);
    for (const id of ['farol_base', 'farol_post', 'farol_aro1', 'farol_aro2', 'farol_aro3', 'farol_brazo']) {
      const part = float.getObjectByName(id);
      if (part) part.visible = false;
    }
    return float;
  });
  const count = 72;
  const particles = new THREE.InstancedMesh(new THREE.OctahedronGeometry(0.105), new THREE.MeshBasicMaterial({ color: 0xffffff }), count);
  particles.frustumCulled = false;
  plaza.add(particles);
  const dummy = new THREE.Object3D();
  const colors = [new THREE.Color(0xffd683), new THREE.Color(0xf69bc4), new THREE.Color(0xabd8e0)];
  for (let i = 0; i < count; i++) particles.setColorAt(i, colors[i % 3]);

  const signs = [];
  world.traverse(node => { if (node.userData.signRange) signs.push(node); });

  let motionTime = 0;
  let previousPhase = '';
  let previousCount = 0;
  let activeFinal = null;
  let friendOn = false;
  let friendFlash = null;
  const assetPosition = new THREE.Vector3();
  const background = new THREE.Color(normalPalette[0]);
  const skyLight = new THREE.Color(normalPalette[1]);
  const beamColor = new THREE.Color(normalPalette[2]);

  return {
    interactables,
    solids,
    sync(state, reduced) {
      if (previousPhase === 'wake' && state.phase === 'route' && !reduced) {
        compass.animator.play('aguja_girar', { once: true, restart: true });
      }
      compassSlots.forEach(({ model, emitters }, i) => {
        model.visible = state.collected.includes(pieceIds[i]);
        emitters.forEach(material => { material.emissiveIntensity = model.visible ? 1.28 : 0.12; });
      });
      if (state.collected.length > previousCount) {
        const last = pieceIds.indexOf(state.collected.at(-1));
        collectedFor[last] = reduced ? -1 : 0.92;
        treasure[last].animator.play('celebrar', { once: true, restart: true });
        if (!reduced) compass.animator.play('encajar_pieza', { once: true, restart: true });
      }
      if (state.phase === 'calibrate' && previousPhase === 'focus' && !reduced) {
        scope.animator.play('enfocado', { once: true, restart: true });
      }
      const open = state.collected.includes('sun');
      const flowerAction = flower.animator.play(open ? 'abrir' : 'cerrada', { once: open, hold: open });
      if (open && reduced) flowerAction.time = flowerAction.getClip().duration;
      butterflies.forEach(butterfly => { butterfly.visible = state.collected.includes('echo'); });
      parked.object.visible = !state.companion && state.phase !== 'ending';
      ribbons.forEach((ribbon, i) => {
        ribbon.visible = ['kite-choice', 'kite-help'].includes(state.phase) && !state.ribbons.includes(i);
      });
      friendOn = state.companion;
      if (!friendOn) friend.object.visible = false;
      if (friendOn && previousPhase === 'kite-help' && !reduced) {
        friendFlash = friend.animator.play('destello', { once: true });
      }
      guest.object.visible = state.phase === 'ending' && !state.companion;
      if (guest.object.visible) guest.animator.play('flotar');
      companionHints.forEach(light => { light.visible = state.companion; });
      activeFinal = state.phase === 'ending' ? state.ending : null;
      garland.object.visible = activeFinal === 'carnaval';
      if (garland.object.visible) garland.animator.play('ondear');
      starMap.visible = activeFinal === 'constelacion';
      finalLanterns.forEach(float => { float.visible = activeFinal === 'susurro'; });
      particles.visible = Boolean(activeFinal);
      beacon.animator.play(activeFinal ? `modo_${activeFinal}` : 'reposo');
      const [sky, light, beam] = finalPalettes[activeFinal] ?? normalPalette;
      background.setHex(sky);
      skyLight.setHex(light);
      beamColor.setHex(beam);
      if (state.phase === 'wake') {
        motionTime = 0;
        collectedFor.fill(-1);
        compass.animator.reset();
        scope.animator.reset();
        friend.animator.reset();
        friendFlash = null;
        bellBodies.forEach(bell => bell.animator.reset());
        treasure.forEach(({ animator }) => {
          animator.reset();
          animator.play('levitar');
        });
      }
      previousPhase = state.phase;
      previousCount = state.collected.length;
    },
    playBell(index) {
      bellBodies[index].animator.play('repicar', { once: true, restart: true });
    },
    highlightBell(index) {
      bellBodies.forEach(({ label, labelScale }, i) => {
        label.scale.copy(labelScale).multiplyScalar(i === index ? 1.35 : 1);
      });
    },
    update(state, player, dt, reduced, { key, camera }) {
      motionTime += dt;
      const t = reduced ? 0 : motionTime;
      const fade = 1 - Math.exp(-4 * dt);
      scene.background.lerp(background, fade);
      scene.fog.color.copy(scene.background);
      landscape.update(camera, scene.fog.color, t);
      key.color.lerp(skyLight, fade);
      key.intensity = THREE.MathUtils.lerp(key.intensity, activeFinal === 'susurro' ? 0.96 : 1.62, fade);
      beaconMaterials.forEach(({ material, intensity, original }) => {
        material.emissive.lerp(activeFinal ? beamColor : original, fade);
        material.emissiveIntensity = intensity * (activeFinal ? 1.20 : 0.70);
      });
      signs.forEach(sign => {
        sign.getWorldPosition(assetPosition);
        sign.visible = assetPosition.distanceToSquared(player.position) < sign.userData.signRange ** 2 &&
          assetPosition.distanceToSquared(camera.position) > 3.2 ** 2;
      });
      mirrors.forEach(({ pivot, lights: lens }, i) => {
        const aligned = state.mirrors[i] === mirrorGoal[i];
        const angle = [0, -0.74, 0.74][state.mirrors[i]];
        pivot.rotation.y = reduced ? angle : THREE.MathUtils.damp(pivot.rotation.y, angle, 9, dt);
        lens.forEach(material => { material.emissiveIntensity = aligned ? 0.66 : 0.12; });
        beams[i].visible = aligned && state.phase !== 'wake';
      });
      butterflies.forEach((fly, i) => {
        fly.position.x = -3.5 + (i * 1.55 + t * 0.92) % 7.6;
        fly.position.y = 1 + Math.sin(t * 2.3 + i) * 0.32;
        fly.children.forEach((wing, j) => { wing.rotation.y = Math.sin(t * 9 + i) * (j ? 0.65 : -0.65); });
      });
      if (friendOn) {
        const x = player.position.x + (activeFinal ? 1.29 : Math.sin(player.rotation.y - 0.75) * -1.35);
        const z = player.position.z + (activeFinal ? -0.26 : Math.cos(player.rotation.y - 0.75) * -1.35);
        const y = floorHeight(x, z) + 1.66;
        if (!friend.object.visible) friend.object.position.set(x, y, z);
        friend.object.visible = true;
        if (!friendFlash?.isRunning()) {
          const following = Math.hypot(friend.object.position.x - x, friend.object.position.z - z) > 0.17;
          friend.animator.play(following ? 'seguir' : 'flotar', { fade: reduced ? 0 : 0.17 });
        }
        friend.object.position.x = THREE.MathUtils.damp(friend.object.position.x, x, 5, dt);
        friend.object.position.y = THREE.MathUtils.damp(friend.object.position.y, y, 5, dt);
        friend.object.position.z = THREE.MathUtils.damp(friend.object.position.z, z, 5, dt);
        friend.object.rotation.y = player.rotation.y;
      }
      scope.object.rotation.y = THREE.MathUtils.damp(scope.object.rotation.y, (state.focus - 2) * -0.23, 9, dt);
      marks.forEach((gem, i) => {
        gem.scale.setScalar(state.focus === i ? 1.54 : 1);
        gem.rotation.y = t * 0.4;
      });
      companionHints.forEach((light, i) => { light.scale.setScalar(1 + Math.sin(t * 3.1 - i * 0.75) * 0.28); });
      finalLanterns.forEach((float, i) => { float.position.y = 2.1 + (i % 2) * 0.50 + Math.sin(t * 0.8 + i) * 0.32; });
      treasure.forEach(({ object }, i) => {
        collectedFor[i] -= dt;
        object.visible = !state.collected.includes(pieceIds[i]) || collectedFor[i] > 0;
      });
      for (const { object, animator } of animations) {
        if (object.visible && object.getWorldPosition(assetPosition).distanceToSquared(player.position) < 30 ** 2) {
          animator.update(reduced ? 0 : dt);
        }
      }
      if (activeFinal) {
        const party = activeFinal === 'carnaval';
        const quiet = activeFinal === 'susurro';
        particles.count = quiet ? 28 : count;
        for (let i = 0; i < particles.count; i++) {
          const a = i * 2.39;
          const radius = 1.1 + (i % 11) * 0.36;
          const phase = ((i / count + t * (party ? 0.38 : 0.075)) % 1);
          dummy.position.set(Math.cos(a) * radius, 0.52 + (quiet ? phase : 1 - phase) * 5.3, Math.sin(a) * radius - 0.5);
          dummy.rotation.set(t + i, a, t * 0.8);
          dummy.scale.setScalar(party ? 1.15 : quiet ? 0.63 : 0.88);
          dummy.updateMatrix();
          particles.setMatrixAt(i, dummy.matrix);
        }
        particles.instanceMatrix.needsUpdate = true;
      }
    },
  };
}
