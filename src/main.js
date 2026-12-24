import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { loadModels } from './assets.js';
import { createR2KT } from './r2kt.js';
import { createWorld, floorHeight, isWalkable, points, walkingRoute } from './world.js';
import { acts, bellPattern, bells, newStory, pieces, places, playAction, storyView } from './story.js';

const byId = id => document.getElementById(id);
const canvas = byId('scene');
const loading = byId('loading');
const notebook = byId('notebook');
const panel = byId('actions');
const feedback = byId('feedback');
const bellCue = byId('bell-cue');
const media = matchMedia('(prefers-reduced-motion: reduce)');

const scene = new THREE.Scene();
scene.background = new THREE.Color(0xe3d2ee);
scene.fog = new THREE.Fog(0xe3d2ee, 26, 64);
const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 105);
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'low-power' });
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.89;

const models = await loadModels((loaded, total) => {
  loading.textContent = `Preparando el mapa · ${loaded} de ${total} modelos…`;
});
const room = new RoomEnvironment();
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(room, 0.04).texture;
scene.environmentIntensity = 0.47;
room.dispose();
pmrem.dispose();

const sky = new THREE.HemisphereLight(0xffeafa, 0x88618c, 1.48);
const key = new THREE.DirectionalLight(0xffeee2, 1.62);
key.position.set(-5, 12, 6);
scene.add(sky, key);

const world = createWorld(scene, models);
const character = createR2KT(models.r2kt);
const player = character.root;
scene.add(player);

// El sello de la brújula y cada acción usan el mismo estado para el DOM y el mapa.
let state = newStory();
let view = storyView(state);
let inReach = false;
let route = [];
const velocity = new THREE.Vector3();
const desired = new THREE.Vector3();
const target = new THREE.Vector3();
const forward = new THREE.Vector3();
const sideways = new THREE.Vector3();
const ray = new THREE.Raycaster();
const pointer = new THREE.Vector2();
const keys = new Set();
const moveKeys = new Set(['w', 'a', 's', 'd', 'arrowup', 'arrowleft', 'arrowdown', 'arrowright']);
const compassRows = pieces.map(piece => {
  const row = document.createElement('li');
  const icon = document.createElement('span');
  const status = document.createElement('span');
  icon.className = 'piece-icon';
  icon.setAttribute('aria-hidden', 'true');
  status.className = 'sr-only';
  row.append(icon, document.createTextNode(piece.name), status);
  byId('pieces').append(row);
  return { row, icon, status };
});

const START_AZIMUTH = 0.56;
const START_PITCH = 0.78;
let azimuth = START_AZIMUTH;
let pitch = START_PITCH;
let zoom = 1;
let camReady = false;
const cameraAim = new THREE.Vector3();
let framingDistance = 13;
let framingWidth = 13;
let drag = null;
let bellTimers = [];

// Identificadores de las grabaciones del blockout, relativos también al publicarlo en una subcarpeta.
const audioFiles = {
  bells: ['bell-hoja', 'bell-gota', 'bell-estrella'].map(name => `./assets/audio/${name}.mp3`),
  constelacion: './assets/audio/constelacion.mp3',
  carnaval: './assets/audio/carnaval.mp3',
  susurro: './assets/audio/susurro.mp3',
};
const music = new Audio();
music.preload = 'none';
music.volume = 0.32;
const bellAudio = [];
let soundOn = false;
const soundButton = byId('sound');

soundButton.hidden = false;
for (const path of audioFiles.bells) {
  const sound = new Audio(path);
  sound.preload = 'auto';
  sound.volume = 0.48;
  bellAudio.push(sound);
}

function stopSound() {
  music.pause();
  for (const sound of bellAudio) sound.pause();
}

function playMusic(ending) {
  if (!soundOn || !audioFiles[ending]) return;
  music.src = audioFiles[ending];
  music.play().catch(() => {});
}

soundButton.addEventListener('click', () => {
  soundOn = !soundOn;
  soundButton.setAttribute('aria-pressed', String(soundOn));
  soundButton.textContent = soundOn ? 'Silenciar' : 'Activar sonido';
  if (!soundOn) stopSound();
  else if (state.phase === 'ending') playMusic(state.ending);
  else {
    // Desbloquea los reproductores para los ecos programados después del gesto.
    for (const sound of bellAudio) {
      sound.muted = true;
      sound.play().then(() => {
        sound.pause();
        sound.currentTime = 0;
        sound.muted = false;
      }).catch(() => { sound.muted = false; });
    }
  }
});

function playBell(index) {
  world.playBell(index);
  if (!soundOn || !bellAudio[index]) return;
  const sound = bellAudio[index];
  sound.currentTime = 0;
  sound.play().catch(() => {});
}

function clearBellTimers() {
  bellTimers.forEach(timer => clearTimeout(timer));
  bellTimers = [];
  showBellCue();
}

function showBellCue(index) {
  world.highlightBell(index);
  bellCue.textContent = bells[index] ?? '';
  bellCue.hidden = index === undefined;
}

function near(place) {
  const p = points[place];
  return Math.hypot(player.position.x - p.x, player.position.z - p.z) <= 4.1;
}

function renderActions() {
  const desiredActions = inReach || state.phase === 'ending'
    ? view.actions
    : [{ id: 'travel', label: `Ir a ${places[view.zone]}` }];
  const focused = document.activeElement?.closest('#actions button');
  const existing = new Map(Array.from(panel.children, button => [button.dataset.action, button]));
  const nodes = desiredActions.map(({ id, label, detail }) => {
    const button = existing.get(id) ?? document.createElement('button');
    button.className = 'action';
    button.type = 'button';
    button.dataset.action = id;
    if (button.dataset.label !== label || button.dataset.detail !== (detail ?? '')) {
      button.dataset.label = label;
      button.dataset.detail = detail ?? '';
      button.textContent = label;
      if (detail) {
        const caption = document.createElement('small');
        caption.textContent = detail;
        button.append(caption);
      }
    }
    return button;
  });
  if (nodes.length !== panel.children.length || nodes.some((node, i) => node !== panel.children[i])) {
    panel.replaceChildren(...nodes);
    if (focused && !nodes.includes(focused)) nodes[0]?.focus({ preventScroll: true });
    else if (focused) focused.focus({ preventScroll: true });
  }
}

function sync() {
  view = storyView(state);
  inReach = near(view.zone);
  byId('chapter').textContent = `Acto ${view.act} · ${acts[view.act - 1]}`;
  byId('objective').textContent = view.objective;
  byId('quote').textContent = view.quote;
  byId('clue').textContent = view.clue;
  byId('clue').hidden = !view.clue;
  byId('piece-count').textContent = `${state.collected.length} / 3`;
  compassRows.forEach(({ row, icon, status }, i) => {
    const has = state.collected.includes(pieces[i].id);
    row.classList.toggle('collected', has);
    icon.textContent = has ? pieces[i].symbol : '○';
    status.textContent = has ? ', recogida' : ', pendiente';
  });
  feedback.textContent = state.feedback;
  renderActions();
  world.sync(state, view.zone, media.matches);
}

function walkTo(point) {
  route = walkingRoute(player.position, point.clone());
}

function showNotebook(open, focusAction = false) {
  const focusInside = notebook.contains(document.activeElement);
  notebook.hidden = !open;
  if (open && focusAction) {
    panel.querySelector('button')?.focus({ preventScroll: true });
  } else if (!open && focusInside) {
    canvas.focus({ preventScroll: true });
  }
}

function resetCamera() {
  azimuth = START_AZIMUTH;
  pitch = START_PITCH;
  zoom = 1;
  camReady = false;
  updateCamera(0);
}

function reset() {
  state = newStory();
  route = [];
  keys.clear();
  velocity.set(0, 0, 0);
  player.position.set(0, 0, 3.18);
  player.rotation.y = 0.35;
  character.reset();
  resetCamera();
  clearBellTimers();
  stopSound();
  sync();
  showNotebook(true);
  notebook.scrollTop = 0;
}

function act(id) {
  if (id === 'travel') {
    walkTo(points[view.zone]);
    feedback.textContent = `En camino · ${places[view.zone]}`;
    return;
  }
  if ((!near(view.zone) && state.phase !== 'ending') || !id) return;
  const previousPhase = state.phase;
  const event = playAction(state, id);
  if (!event) return;
  if (event.restart) {
    reset();
    return;
  }
  if (previousPhase !== state.phase) {
    clearBellTimers();
    route = [];
  }
  sync();
  if (state.phase === 'ending') notebook.scrollTop = 0;
  if (event.gesture) character.react(event.gesture);
  if (event.bell !== undefined) {
    clearBellTimers();
    playBell(event.bell);
  }
  if (event.preview) {
    clearBellTimers();
    const show = bell => {
      showBellCue(bell);
      playBell(bell);
    };
    const interval = 1100;
    show(bellPattern[0]);
    bellTimers = bellPattern.slice(1).map((bell, i) => setTimeout(() => show(bell), (i + 1) * interval));
    bellTimers.push(setTimeout(() => showBellCue(), bellPattern.length * interval));
  }
  if (event.music) playMusic(event.music);
}

panel.addEventListener('click', event => act(event.target.closest('button')?.dataset.action));
byId('close-notebook').addEventListener('click', () => showNotebook(false));

window.addEventListener('keydown', event => {
  const keyName = event.key.toLowerCase();
  if (event.altKey || event.ctrlKey || event.metaKey) return;
  if (keyName === 'e' || (event.target === canvas && (keyName === 'enter' || keyName === ' '))) {
    event.preventDefault();
    if (!event.repeat) showNotebook(notebook.hidden, true);
    return;
  }
  if (keyName === 'escape' && !notebook.hidden) {
    event.preventDefault();
    showNotebook(false);
    return;
  }
  if (!moveKeys.has(keyName)) return;
  event.preventDefault();
  keys.add(keyName);
  route = [];
});
window.addEventListener('keyup', event => keys.delete(event.key.toLowerCase()));
window.addEventListener('blur', () => keys.clear());
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    keys.clear();
    clearBellTimers();
    stopSound();
  }
});

function onCanvasTap(clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  pointer.set((clientX - rect.left) / rect.width * 2 - 1, (clientY - rect.top) / rect.height * -2 + 1);
  ray.setFromCamera(pointer, camera);
  const floor = ray.intersectObjects(world.walkMeshes, false)[0];
  for (const hit of ray.intersectObjects(world.interactables)) {
    if (floor && hit.distance > floor.distance + 0.02) break;
    let node = hit.object;
    let visible = true;
    for (let parent = node; parent; parent = parent.parent) visible &&= parent.visible;
    if (!visible) continue;
    while (node && !node.userData.action) node = node.parent;
    const action = node?.userData.action;
    if (view.actions.some(item => item.id === action)) {
      showNotebook(true);
      if (state.phase === 'kite-choice' && near(view.zone)) return;
      if (near(view.zone)) act(action);
      else act('travel');
      return;
    }
  }
  const characterHit = ray.intersectObject(player)[0];
  if (characterHit && (!floor || characterHit.distance <= floor.distance + 0.02)) {
    showNotebook(true);
    return;
  }
  if (floor && isWalkable(floor.point.x, floor.point.z)) walkTo(floor.point);
}

canvas.addEventListener('pointerdown', event => {
  if (drag || (event.pointerType === 'mouse' && event.button !== 0)) return;
  canvas.setPointerCapture(event.pointerId);
  drag = { id: event.pointerId, x: event.clientX, y: event.clientY, distance: 0 };
});
canvas.addEventListener('pointermove', event => {
  if (drag?.id !== event.pointerId) return;
  const x = event.clientX - drag.x;
  const y = event.clientY - drag.y;
  drag.x = event.clientX;
  drag.y = event.clientY;
  drag.distance += Math.hypot(x, y);
  if (drag.distance <= 6) return;
  azimuth -= x * 0.007;
  pitch = THREE.MathUtils.clamp(pitch + y * 0.006, 0.31, 1.34);
});
canvas.addEventListener('pointerup', event => {
  if (drag?.id !== event.pointerId) return;
  if (drag.distance <= 6) onCanvasTap(event.clientX, event.clientY);
  drag = null;
});
for (const name of ['pointercancel', 'lostpointercapture']) {
  canvas.addEventListener(name, event => { if (drag?.id === event.pointerId) drag = null; });
}
canvas.addEventListener('wheel', event => {
  if (!event.ctrlKey) {
    event.preventDefault();
    zoom = THREE.MathUtils.clamp(zoom + event.deltaY * 0.0010, 0.63, 1.40);
  }
}, { passive: false });

function movePlayer(dt) {
  if (dt === 0) return;
  const sx = Number(keys.has('d') || keys.has('arrowright')) - Number(keys.has('a') || keys.has('arrowleft'));
  const sz = Number(keys.has('w') || keys.has('arrowup')) - Number(keys.has('s') || keys.has('arrowdown'));
  const p = player.position;
  const speed = 6.6;
  desired.set(0, 0, 0);
  if (sx || sz) {
    forward.set(-Math.sin(azimuth), 0, -Math.cos(azimuth));
    sideways.set(Math.cos(azimuth), 0, -Math.sin(azimuth));
    desired.addScaledVector(forward, sz).addScaledVector(sideways, sx).normalize().multiplyScalar(speed);
  } else {
    while (route.length && Math.hypot(p.x - route[0].x, p.z - route[0].z) < 0.065) route.shift();
    if (route.length) {
      desired.set(route[0].x - p.x, 0, route[0].z - p.z);
      desired.clampLength(0, speed * dt).multiplyScalar(1 / dt);
    }
  }
  const x = p.x;
  const z = p.z;
  const nextX = x + desired.x * dt;
  const nextZ = z + desired.z * dt;
  if (isWalkable(nextX, nextZ)) {
    p.x = nextX;
    p.z = nextZ;
  } else {
    if (isWalkable(nextX, z)) p.x = nextX;
    if (isWalkable(p.x, nextZ)) p.z = nextZ;
  }
  p.y = floorHeight(p.x, p.z);
  velocity.set((p.x - x) / dt, 0, (p.z - z) / dt);
}

function updateCamera(dt) {
  target.copy(player.position);
  const stop = points[view.zone];
  const distanceToStop = Math.hypot(target.x - stop.x, target.z - stop.z);
  const zoneWeight = 1 - THREE.MathUtils.smoothstep(distanceToStop, 4.1, 6.3);
  target.lerp(stop, 0.78 * zoneWeight);
  if (view.zone === 'bridge') target.z -= 2.05 * zoneWeight;
  target.y += 0.82 + 0.46 * zoneWeight;
  if (!camReady) {
    cameraAim.copy(target);
    camReady = true;
  } else cameraAim.lerp(target, 1 - Math.exp(-7 * dt));
  // La entrada lateral del Puente necesita incluir a R2-KT y las tres campanas.
  const bridgeApproach = view.zone === 'bridge' ? zoneWeight * Math.min(distanceToStop / 4.1, 1) : 0;
  const distance = Math.max(framingDistance, framingWidth * (1 + 0.30 * bridgeApproach)) * zoom;
  const planar = Math.cos(pitch) * distance;
  camera.position.set(
    cameraAim.x + Math.sin(azimuth) * planar,
    cameraAim.y + Math.sin(pitch) * distance,
    cameraAim.z + Math.cos(azimuth) * planar,
  );
  camera.lookAt(cameraAim);
  camera.updateMatrixWorld();
}

function updateFraming() {
  const { width, height } = canvas.getBoundingClientRect();
  if (!width || !height) return;
  const bounds = notebook.getBoundingClientRect();
  const bottomPanel = bounds.width > width / 2;
  const visibleWidth = !notebook.hidden && !bottomPanel ? bounds.left : width;
  const visibleHeight = !notebook.hidden && bottomPanel ? bounds.top : height;
  const verticalSpan = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
  // Mantiene espacio para los atriles y las campanas en la parte visible del mapa.
  framingWidth = 6.0 * height / (visibleWidth * verticalSpan);
  framingDistance = Math.max(width < height ? 12 : 13, framingWidth,
    4.0 * height / (visibleHeight * verticalSpan));
  camera.setViewOffset(width, height, (width - visibleWidth) / 2, (height - visibleHeight) / 2, width, height);
  updateCamera(1);
}

const canvasObserver = new ResizeObserver(() => {
  const { width, height } = canvas.getBoundingClientRect();
  if (!width || !height) return;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.65));
  renderer.setSize(width, height, false);
  updateFraming();
});
canvasObserver.observe(canvas);
new ResizeObserver(updateFraming).observe(notebook);

canvas.addEventListener('webglcontextlost', () => {
  loading.hidden = false;
  loading.textContent = 'La vista 3D se interrumpió. Recarga para abrir la bitácora.';
});
canvas.addEventListener('webglcontextrestored', () => { loading.hidden = true; });

reset();
loading.hidden = true;
let last = performance.now();
renderer.setAnimationLoop(now => {
  const dt = Math.min(Math.max(0, (now - last) / 1000), 0.10);
  last = now;
  movePlayer(dt);
  character.update(dt, velocity, media.matches);
  world.update(state, player, dt, media.matches, { key });
  updateCamera(dt);
  renderer.render(scene, camera);

  const reachable = near(view.zone);
  if (reachable !== inReach) {
    inReach = reachable;
    renderActions();
    if (reachable && feedback.textContent.startsWith('En camino ·')) feedback.textContent = '';
  }
});
