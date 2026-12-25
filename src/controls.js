// Separate pointer captures allow one thumb to move and the other to look.
export function createControls(canvas, joystick, { look, wheel, canLock, tap }) {
  const stick = joystick.firstElementChild;
  const movement = { x: 0, z: 0 };
  let stickId = null;
  let drag = null;
  const touchMode = matchMedia('(pointer: coarse)');

  function moveStick(event) {
    const box = joystick.getBoundingClientRect();
    const radius = box.width * 0.32;
    const x = event.clientX - box.left - box.width / 2;
    const y = event.clientY - box.top - box.height / 2;
    const scale = Math.max(radius, Math.hypot(x, y));
    movement.x = x / scale;
    movement.z = -y / scale;
    stick.style.transform = `translate(${movement.x * radius}px, ${-movement.z * radius}px)`;
  }

  function reset() {
    stickId = null;
    drag = null;
    movement.x = movement.z = 0;
    stick.style.transform = '';
  }

  joystick.addEventListener('pointerdown', event => {
    if (stickId !== null) return;
    joystick.setPointerCapture(event.pointerId);
    stickId = event.pointerId;
    moveStick(event);
  });
  joystick.addEventListener('pointermove', event => {
    if (event.pointerId === stickId) moveStick(event);
  });
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    joystick.addEventListener(type, event => {
      if (event.pointerId !== stickId) return;
      stickId = null;
      movement.x = movement.z = 0;
      stick.style.transform = '';
    });
  }

  document.addEventListener('mousemove', event => {
    if (document.pointerLockElement === canvas) look(event.movementX, event.movementY);
  });
  canvas.addEventListener('pointerdown', event => {
    if (drag || (event.pointerType === 'mouse' && event.button !== 0) || document.pointerLockElement === canvas) return;
    canvas.setPointerCapture(event.pointerId);
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY, travel: 0 };
  });
  canvas.addEventListener('pointermove', event => {
    if (event.pointerId !== drag?.id) return;
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;
    drag.x = event.clientX;
    drag.y = event.clientY;
    drag.travel += Math.hypot(dx, dy);
    if (drag.travel > 5) look(dx, dy);
  });
  canvas.addEventListener('pointerup', event => {
    if (event.pointerId !== drag?.id) return;
    const clicked = drag.travel <= 5;
    drag = null;
    if (!clicked) return;
    if (event.pointerType === 'mouse' && canLock()) {
      canvas.focus({ preventScroll: true });
      try { canvas.requestPointerLock()?.catch(() => {}); } catch { /* Drag remains available. */ }
    } else tap?.(event);
  });
  for (const type of ['pointercancel', 'lostpointercapture']) {
    canvas.addEventListener(type, event => { if (drag?.id === event.pointerId) drag = null; });
  }
  canvas.addEventListener('wheel', event => {
    if (event.ctrlKey) return;
    event.preventDefault();
    wheel(event.deltaY);
  }, { passive: false });
  window.addEventListener('blur', reset);
  return { movement, touchMode, reset };
}
