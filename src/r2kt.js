import * as THREE from 'three';
import { createAnimator, placeModel } from './assets.js';

const gestures = {
  greet: 'saludo',
  surprise: 'sorpresa',
  constelacion: 'sorpresa',
  carnaval: 'celebracion',
  susurro: 'reverencia',
};

export function createR2KT(model) {
  const root = new THREE.Group();
  root.name = 'R2-KT';
  const character = placeModel(model, root);
  const bounds = new THREE.Box3().setFromObject(character);
  const size = bounds.getSize(new THREE.Vector3());
  character.position.y = -bounds.min.y;
  const animator = createAnimator(character, model);
  const shade = new THREE.Mesh(new THREE.CircleGeometry(0.68, 20),
    new THREE.MeshBasicMaterial({ color: 0x39263e, opacity: 0.21, transparent: true, depthWrite: false }));
  shade.rotation.x = -Math.PI / 2;
  shade.position.y = 0.106;
  shade.scale.y = 0.77;
  root.add(shade);

  let remaining = 0;
  return {
    root,
    radius: Math.max(size.x, size.z) / 2 + 0.025,
    height: size.y,
    react(name) {
      const action = animator.play(gestures[name], { once: true, restart: true, fade: 0.12 });
      remaining = action.getClip().duration;
    },
    reset() {
      remaining = 0;
      animator.reset();
      animator.play('idle');
    },
    update(dt, velocity, reduced) {
      const moving = velocity.lengthSq() > 0.0225;
      if (moving) {
        const heading = Math.atan2(velocity.x, velocity.z);
        const delta = Math.atan2(Math.sin(heading - root.rotation.y), Math.cos(heading - root.rotation.y));
        root.rotation.y += delta * (1 - Math.exp(-13 * dt));
      }
      remaining -= dt;
      if (remaining <= 0 || moving || reduced) {
        remaining = 0;
        animator.play(moving && !reduced ? 'desplazamiento' : 'idle', { fade: reduced ? 0 : 0.16 });
      }
      animator.update(reduced ? 0 : dt);
    },
  };
}
