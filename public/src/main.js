import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { loadModels } from './assets.js';
import { createR2KT } from './r2kt.js';
import { createControls } from './controls.js';
import { createMinimap } from './minimap.js';
import { createGameAudio } from './game-audio.js';
import { createWorld } from './world.js';
import { createCollisionSpace, distanceToFootprint } from './collisions.js';
import { arm, floorHeight, islandAt, isWalkable, points, walkingRoute } from './navigation.js';
import { bellPattern, bells, newStory, playAction, storyView } from './story.js';

const byId = id => document.getElementById(id);
const stage = document.querySelector('.stage');
const canvas = byId('scene');
const loading = byId('loading');
const intro = byId('intro');
const startButton = byId('start-game');
const soundButton = byId('sound');
const audio = createGameAudio();
let started = false;
const answers = byId('answers');
const prompt = byId('interact');
const dialogue = byId('dialogue');
const advance = byId('advance');
const distanceLabel = byId('mission-distance');
const feedback = byId('feedback');
const bellCue = byId('bell-cue');
const rotateGate = byId('rotate-gate');
const rotateAction = byId('rotate-action');
const media = matchMedia('(prefers-reduced-motion: reduce)');
const touchDevice = matchMedia('(pointer: coarse)');
const portraitTouch = matchMedia('(orientation: portrait) and (pointer: coarse)');

async function requestLandscape() {
  if (!touchDevice.matches) return;
  try {
    if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
      await document.documentElement.requestFullscreen({ navigationUI: 'hide' });
    }
  } catch { /* Sin pantalla completa, el bloqueo o el aviso de giro lo resuelven. */ }
  try { await screen.orientation?.lock?.('landscape'); } catch { /* iOS y algunos navegadores no lo permiten. */ }
}

if (globalThis.screen?.orientation?.lock && document.documentElement.requestFullscreen) {
  rotateAction.hidden = false;
  rotateAction.addEventListener('click', () => { void requestLandscape(); });
}

function toggleSound() {
  audio.toggle();
  soundButton.setAttribute('aria-pressed', String(audio.muted));
  soundButton.title = audio.muted ? 'Activar sonido (M)' : 'Silenciar sonido (M)';
  if (started && !audio.muted && state.phase === 'ending') audio.music(state.ending);
}

soundButton.addEventListener('click', toggleSound);
window.addEventListener('keydown', event => {
  if (event.key.toLowerCase() !== 'm' || event.altKey || event.ctrlKey || event.metaKey || event.repeat) return;
  if (orientationBlocked) return;
  event.preventDefault();
  toggleSound();
});

const scene = new THREE.Scene();
scene.background = new THREE.Color(0xd0e6f4);
scene.fog = new THREE.Fog(0xd0e3ef, 50, 165);
const camera = new THREE.PerspectiveCamera(48, 1, 0.1, 200);
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'low-power' });
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.89;

// El sello de la brújula y cada acción usan el mismo estado para el DOM y el mapa.
let state = newStory();
let view = storyView(state);
let nearby = null;
let lastChime = -Infinity;
const spokenLines = new Set();
let missionTick = 0;
const interactionRadius = 1.72;
const velocity = new THREE.Vector3();
const desired = new THREE.Vector3();
const target = new THREE.Vector3();
const forward = new THREE.Vector3();
const sideways = new THREE.Vector3();
const keys = new Set();
const moveKeys = new Set(['w', 'a', 's', 'd', 'arrowup', 'arrowleft', 'arrowdown', 'arrowright']);

const START_AZIMUTH = 0.32;
const START_PITCH = 0.26;
let azimuth = START_AZIMUTH;
let pitch = START_PITCH;
let cameraDistance = 7;
let bellTimers = [];
const controls = createControls(canvas, byId('joystick'), {
  look(dx, dy) {
    azimuth -= dx * 0.0045;
    pitch = THREE.MathUtils.clamp(pitch + dy * 0.0045, 0.15, 0.9);
  },
  wheel(delta) { cameraDistance = THREE.MathUtils.clamp(cameraDistance + delta * 0.009, 3.8, 12); },
  canLock: () => started && answers.hidden && typeof canvas.requestPointerLock === 'function',
  tap: dismissDialogue,
});
let orientationBlocked = portraitTouch.matches;
let focusBeforeBlock = null;

function applyOrientationBlock(blocked, { focus = true } = {}) {
  orientationBlocked = blocked;
  stage.inert = blocked;
  if (blocked) {
    focusBeforeBlock = focus && stage.contains(document.activeElement) ? document.activeElement : null;
    keys.clear();
    velocity.set(0, 0, 0);
    controls.reset();
    audio.pause(true);
    if (focus) (rotateAction.hidden ? rotateGate : rotateAction).focus({ preventScroll: true });
  } else {
    audio.pause(document.hidden);
    if (started && state.phase === 'ending') audio.music(state.ending);
    if (focus) {
      const restore = focusBeforeBlock?.isConnected && !focusBeforeBlock.closest('[hidden]')
        ? focusBeforeBlock
        : (started ? canvas : startButton);
      focusBeforeBlock = null;
      restore.focus({ preventScroll: true });
    }
  }
}

applyOrientationBlock(portraitTouch.matches, { focus: portraitTouch.matches });
portraitTouch.addEventListener('change', () => {
  if (portraitTouch.matches !== orientationBlocked) applyOrientationBlock(portraitTouch.matches);
});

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
const drawMinimap = createMinimap(byId('minimap'), points);
const character = createR2KT(models.r2kt);
const player = character.root;
scene.add(player);
const collisions = createCollisionSpace(world.solids, {
  radius: character.radius,
  height: character.height,
  isWalkable,
  floorHeight,
});

const landmarks = world.interactables.map(object => ({
  id: object.userData.action,
  solid: object.userData.solid,
  point: object.getWorldPosition(new THREE.Vector3()),
}));

function playBell(index) {
  world.playBell(index);
  audio.bell(index);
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

function worldActions() {
  const options = new Map(view.actions.map(action => [action.id, action]));
  return landmarks.flatMap(({ id, point, solid }) => {
    let action = options.get(id);
    if (id === 'focus-check') action = options.get('focus-right') ?? action;
    if (id === 'open-fair' && state.phase === 'calibrate') action = { id: 'choose', label: 'Calibrar faro' };
    if (id === 'open-fair' && state.phase === 'ending') action = options.get('restart');
    return action ? [{ ...action, point, solid, distance: player.position.distanceTo(point) }] : [];
  });
}

function updateContext(actions) {
  const previous = nearby?.point;
  const { x, y, z } = player.position;
  nearby = actions.reduce((closest, action) => {
    const surfaceReach = action.solid && Math.abs(action.point.y - y) < character.height &&
      distanceToFootprint(action.solid, x, z) <= character.radius + 0.48;
    return (action.distance <= interactionRadius || surfaceReach) &&
      (!closest || action.distance < closest.distance) ? action : closest;
  }, null);
  if (started && nearby && nearby.point !== previous && performance.now() - lastChime >= 1250) {
    lastChime = performance.now();
    audio.effect('objetivo');
  }
  const label = nearby ? `${controls.touchMode.matches ? '' : 'F · '}${nearby.label}` : '';
  if (prompt.textContent !== label) prompt.textContent = label;
  const hidePrompt = !nearby || !answers.hidden || !dialogue.hidden;
  if (prompt.hidden !== hidePrompt) prompt.hidden = hidePrompt;
}

function updateMission(actions) {
  const goals = state.phase === 'route' ? [points.garden, points.bridge]
    : ['kite-choice', 'kite-help'].includes(state.phase) ? [points.clearing, points.lookout]
    : actions.length ? [actions.reduce((closest, item) => item.distance < closest.distance ? item : closest).point]
    : [points[view.zone]];
  const distance = Math.min(...goals.map(goal => {
    let from = player.position;
    let length = 0;
    for (const point of walkingRoute(from, goal)) {
      length += Math.hypot(point.x - from.x, point.z - from.z);
      from = point;
    }
    return length;
  }));
  const label = `${Math.round(distance)} m`;
  if (distanceLabel.textContent !== label) distanceLabel.textContent = label;
  drawMinimap(player, goals);
}

function showAnswers() {
  if (document.pointerLockElement === canvas) document.exitPointerLock();
  keys.clear();
  controls.reset();
  answers.replaceChildren(...view.actions.map(({ id, label }, i) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.answer = id;
    button.textContent = `${i + 1} · ${label}`;
    return button;
  }));
  answers.hidden = false;
  showDialogue(view.line);
  advance.hidden = true;
  answers.firstElementChild.focus({ preventScroll: true });
}

function choose(id) {
  if (answers.hidden || !view.actions.some(action => action.id === id)) return;
  answers.hidden = true;
  advance.hidden = false;
  canvas.focus({ preventScroll: true });
  act(id);
}

function interact() {
  if (!started || !answers.hidden) return;
  if (!dialogue.hidden) {
    dismissDialogue();
    return;
  }
  updateContext(worldActions());
  if (nearby?.id === 'choose') showAnswers();
  else if (nearby) act(nearby.id);
}

function showDialogue(line, spoken = true) {
  audio.stopDialogue();
  byId('quote').textContent = line.subtitle;
  dialogue.hidden = false;
  if (spoken && !spokenLines.has(line.id)) {
    spokenLines.add(line.id);
    audio.speak(line);
  }
}

function dismissDialogue() {
  if (!answers.hidden || dialogue.hidden) return;
  if (dialogue.contains(document.activeElement)) canvas.focus({ preventScroll: true });
  dialogue.hidden = true;
  audio.stopDialogue();
  updateContext(worldActions());
}

function sync(changedPhase = false) {
  view = storyView(state);
  byId('objective').textContent = view.objective;
  if (changedPhase) {
    if (state.phase === 'calibrate') {
      showDialogue({ subtitle: 'Tu-lu. Las tres piezas encajan. Volvamos al faro de la plaza.' }, false);
    }
    else showDialogue(view.line);
  }
  byId('clue').textContent = view.clue;
  byId('clue').hidden = !view.clue;
  byId('piece-count').textContent = `${state.collected.length} / 3`;
  feedback.textContent = state.feedback;
  updateContext(worldActions());
  world.sync(state, media.matches);
}

function resetCamera() {
  azimuth = START_AZIMUTH;
  pitch = START_PITCH;
  cameraDistance = 7;
  updateCamera();
}

function reset() {
  state = newStory();
  spokenLines.clear();
  nearby = null;
  lastChime = -Infinity;
  answers.hidden = true;
  advance.hidden = false;
  keys.clear();
  velocity.set(0, 0, 0);
  player.position.set(0, 0, 3.18);
  player.rotation.y = START_AZIMUTH + Math.PI;
  controls.reset();
  character.reset();
  resetCamera();
  clearBellTimers();
  audio.stopAll();
  sync(started);
}

function act(id) {
  const previousPhase = state.phase;
  const previousCount = state.collected.length;
  const event = playAction(state, id);
  if (!event) return;
  if (event.restart) {
    reset();
    return;
  }
  if (previousPhase !== state.phase) clearBellTimers();
  sync(previousPhase !== state.phase);
  if (id.startsWith('mirror-')) audio.effect('espejo');
  if (id.startsWith('ribbon-')) audio.effect('cinta');
  if (state.collected.length > previousCount) audio.effect('pieza');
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
  if (event.music) audio.music(event.music);
}

startButton.addEventListener('click', () => {
  if (started) return;
  started = true;
  void requestLandscape();
  audio.start();
  intro.hidden = true;
  canvas.inert = false;
  canvas.focus({ preventScroll: true });
  sync(true);
});
prompt.addEventListener('click', interact);
dialogue.addEventListener('click', dismissDialogue);
canvas.addEventListener('click', () => {
  if (document.pointerLockElement === canvas) dismissDialogue();
});
answers.addEventListener('click', event => choose(event.target.closest('button')?.dataset.answer));

window.addEventListener('keydown', event => {
  const keyName = event.key.toLowerCase();
  if (!started || orientationBlocked || event.altKey || event.ctrlKey || event.metaKey) return;
  if (keyName === 'escape' && document.pointerLockElement === canvas) {
    document.exitPointerLock();
    return;
  }
  if (!answers.hidden) {
    if (['1', '2', '3'].includes(keyName)) {
      event.preventDefault();
      choose(answers.children[Number(keyName) - 1]?.dataset.answer);
    } else if (keyName === 'escape') {
      answers.hidden = true;
      advance.hidden = false;
      dismissDialogue();
      canvas.focus({ preventScroll: true });
    }
    return;
  }
  if (keyName === 'f') {
    event.preventDefault();
    if (!event.repeat) interact();
  } else if (moveKeys.has(keyName)) {
    event.preventDefault();
    keys.add(keyName);
  }
});
window.addEventListener('keyup', event => keys.delete(event.key.toLowerCase()));
window.addEventListener('blur', () => keys.clear());
document.addEventListener('visibilitychange', () => {
  audio.pause(document.hidden || orientationBlocked);
  if (document.hidden) {
    keys.clear();
    controls.reset();
    clearBellTimers();
  } else if (started && !orientationBlocked && state.phase === 'ending') {
    audio.music(state.ending);
  }
});

function enterArea() {
  if (state.phase === 'route') {
    const zone = islandAt(player.position);
    if (zone === 'garden' || zone === 'bridge') act(zone);
  } else if (['kite-choice', 'kite-help'].includes(state.phase) &&
      arm(player.position.x, player.position.z) === 'lookout') {
    act('skip-kite');
  }
}

function movePlayer(dt) {
  if (dt === 0) return;
  const sx = Number(keys.has('d') || keys.has('arrowright')) - Number(keys.has('a') || keys.has('arrowleft')) + controls.movement.x;
  const sz = Number(keys.has('w') || keys.has('arrowup')) - Number(keys.has('s') || keys.has('arrowdown')) + controls.movement.z;
  const p = player.position;
  const speed = 6.6;
  desired.set(0, 0, 0);
  forward.set(-Math.sin(azimuth), 0, -Math.cos(azimuth));
  sideways.set(Math.cos(azimuth), 0, -Math.sin(azimuth));
  if (answers.hidden) desired.addScaledVector(forward, sz).addScaledVector(sideways, sx).clampLength(0, 1).multiplyScalar(speed);
  const x = p.x;
  const z = p.z;
  collisions.move(p, desired.x * dt, desired.z * dt);
  velocity.set((p.x - x) / dt, 0, (p.z - z) / dt);
}

function updateCamera() {
  target.copy(player.position);
  target.y += 1.12;
  const planar = Math.cos(pitch) * cameraDistance;
  const dx = Math.sin(azimuth) * planar;
  const dz = Math.cos(azimuth) * planar;
  const dy = Math.sin(pitch) * cameraDistance;
  let reach = collisions.cameraReach(target, dx, dy, dz);
  const groundStep = reach / 16;
  for (let sample = 1; sample <= 16; sample++) {
    const t = sample * groundStep;
    const x = target.x + dx * t;
    const z = target.z + dz * t;
    if (isWalkable(x, z) && target.y + dy * t < floorHeight(x, z) + 0.42) {
      reach = (sample - 1) * groundStep;
      break;
    }
  }
  camera.position.set(target.x + dx * reach, target.y + dy * reach, target.z + dz * reach);
  camera.lookAt(target);
  camera.updateMatrixWorld();
}

const canvasObserver = new ResizeObserver(() => {
  const { width, height } = canvas.getBoundingClientRect();
  if (!width || !height) return;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, controls.touchMode.matches ? 1.25 : 1.65));
  renderer.setSize(width, height, false);
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
});
canvasObserver.observe(canvas);

canvas.addEventListener('webglcontextlost', () => {
  byId('graphics-error').hidden = false;
});
canvas.addEventListener('webglcontextrestored', () => { byId('graphics-error').hidden = true; });

reset();
loading.hidden = true;
startButton.disabled = false;
let last = performance.now();
renderer.setAnimationLoop(now => {
  const dt = Math.min(Math.max(0, (now - last) / 1000), 0.10);
  last = now;
  if (started && !orientationBlocked) {
    movePlayer(dt);
    audio.updateWorld(velocity.lengthSq() > 0.0225, state.companion && state.phase !== 'ending');
  }
  character.update(dt, velocity, media.matches);
  updateCamera();
  world.update(state, player, dt, media.matches, { key, camera });
  renderer.render(scene, camera);
  if (started && !orientationBlocked) enterArea();
  const actions = worldActions();
  updateContext(actions);
  if (now >= missionTick) {
    updateMission(actions);
    missionTick = now + 90;
  }
});
