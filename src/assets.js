import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const names = [
  'r2kt', 'cometa_companero', 'brujula_cristal', 'fragmento_sol', 'fragmento_eco', 'fragmento_brisa',
  'reflector_espejo', 'flor_metalica', 'campana_eco', 'telescopio', 'faro_central', 'mapa_islas',
  'arbol_estilizado', 'arbusto', 'farolillo', 'banco_madera',
  'mesa_taller', 'banderines',
];
const blenderModels = new Set(['mapa_islas', 'r2kt', 'cometa_companero', 'faro_central', 'telescopio']);

function batchHero(scene, animations) {
  const animated = new Set(animations.flatMap(clip =>
    clip.tracks.map(track => THREE.PropertyBinding.parseTrackName(track.name).nodeName)));
  const parents = [];
  scene.traverse(node => { if (node.children.length > 1) parents.push(node); });
  for (const parent of parents) {
    const groups = new Map();
    for (const mesh of parent.children) {
      if (!mesh.isMesh || mesh.children.length || mesh.isSkinnedMesh || animated.has(mesh.name) ||
        mesh.material.transparent || mesh.material.transmission > 0) continue;
      const { geometry, material } = mesh;
      const layout = Object.keys(geometry.attributes).sort().join();
      const key = `${material.uuid}:${Boolean(geometry.index)}:${layout}`;
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(mesh);
    }
    for (const meshes of groups.values()) {
      if (meshes.length < 2) continue;
      const sources = meshes.map(mesh => {
        mesh.updateMatrix();
        return mesh.geometry.clone().applyMatrix4(mesh.matrix);
      });
      const merged = mergeGeometries(sources);
      sources.forEach(geometry => geometry.dispose());
      if (!merged) continue;
      parent.remove(...meshes);
      parent.add(new THREE.Mesh(merged, meshes[0].material));
    }
  }
}

export async function loadModels(progress) {
  const loader = new GLTFLoader();
  let loaded = 0;
  const results = await Promise.all(names.map(async name => {
    try {
      const directory = blenderModels.has(name) ? 'blender/' : '';
      const url = new URL(`../assets/${directory}${name}.glb`, import.meta.url);
      const { scene, animations } = await loader.loadAsync(url.href);
      // Vidrio translúcido con una sola pasada, también en pantallas pequeñas.
      for (const material of modelMaterials(scene, candidate => candidate.transmission > 0)) {
        material.opacity *= 1 - 0.64 * material.transmission;
        material.transmission = 0;
        material.transparent = true;
        material.depthWrite = false;
        material.forceSinglePass = true;
      }
      if (name === 'r2kt') batchHero(scene, animations);
      progress(++loaded, names.length);
      return { name, scene, animations };
    } catch (error) {
      return { name, error };
    }
  }));
  const failed = results.filter(result => result.error);
  if (failed.length) {
    throw new AggregateError(failed.map(result => result.error),
      `No se pudieron cargar estas piezas: ${failed.map(result => `${result.name}.glb`).join(', ')}.`);
  }
  return Object.fromEntries(results.map(model => [model.name, model]));
}

export function placeModel(model, parent, x = 0, y = 0, z = 0, scale = 1, yaw = 0) {
  const pivot = new THREE.Group();
  pivot.name = model.name;
  pivot.position.set(x, y, z);
  pivot.scale.setScalar(scale);
  pivot.rotation.y = yaw;
  pivot.add(model.scene.clone(true));
  parent.add(pivot);
  return pivot;
}

export function modelMaterials(root, predicate, unique = false) {
  const materials = new Map();
  root.traverse(node => {
    // Los GLB del pack tienen un material por malla.
    if (!node.isMesh || Array.isArray(node.material) || !predicate(node.material)) return;
    const source = node.material;
    if (!materials.has(source)) materials.set(source, unique ? source.clone() : source);
    if (unique) node.material = materials.get(source);
  });
  return [...materials.values()];
}

export function createAnimator(root, model) {
  const mixer = new THREE.AnimationMixer(root);
  const clips = new Map(model.animations.map(clip => [clip.name, clip]));
  let current = null;
  return {
    play(name, { once = false, hold = false, fade = 0, restart = false } = {}) {
      const action = mixer.clipAction(clips.get(name));
      if (action === current && !restart) return action;
      if (current && action !== current) {
        if (fade) current.fadeOut(fade);
        else current.stop();
      }
      action.reset().setEffectiveTimeScale(1).setEffectiveWeight(1)
        .setLoop(once ? THREE.LoopOnce : THREE.LoopRepeat, once ? 1 : Infinity);
      action.clampWhenFinished = hold;
      if (fade) action.fadeIn(fade);
      action.play();
      current = action;
      return action;
    },
    update(dt) { mixer.update(dt); },
    reset() {
      mixer.stopAllAction();
      current = null;
    },
  };
}
