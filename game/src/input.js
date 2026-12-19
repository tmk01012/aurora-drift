// Keyboard and mouse input. One job: turn devices into a flight control struct.
export function createInput(canvas) {
  const keys = new Set();
  const state = { pitch: 0, roll: 0, throttle: 0, gearToggle: false, start: false, brake: 0 };
  let mouseSteer = null;
  addEventListener('keydown', (e) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
    if (e.code === 'KeyG' && !keys.has('KeyG')) state.gearToggle = true;
    if (e.code === 'Enter' || e.code === 'Space') state.start = true;
    keys.add(e.code);
  });
  addEventListener('keyup', (e) => keys.delete(e.code));
  canvas.addEventListener('pointermove', (e) => {
    const r = canvas.getBoundingClientRect();
    mouseSteer = { x: (e.clientX - r.left) / r.width - 0.5, y: (e.clientY - r.top) / r.height - 0.5 };
  });
  canvas.addEventListener('pointerdown', () => { state.start = true; });
  canvas.addEventListener('pointerleave', () => { mouseSteer = null; });

  function poll() {
    let pitch = 0, roll = 0, throttle = 0;
    if (keys.has('ArrowUp') || keys.has('KeyW')) pitch += 1;      // nose up (climb)
    if (keys.has('ArrowDown') || keys.has('KeyS')) pitch -= 1;   // nose down
    if (keys.has('ArrowLeft') || keys.has('KeyA')) roll -= 1;
    if (keys.has('ArrowRight') || keys.has('KeyD')) roll += 1;
    if (keys.has('KeyE') || keys.has('PageUp')) throttle += 1;
    if (keys.has('KeyQ') || keys.has('PageDown')) throttle -= 1;
    if (keys.has('ShiftLeft')) throttle += 1;
    if (keys.has('ControlLeft')) throttle -= 1;
    if (mouseSteer && keys.size === 0) {
      roll = mouseSteer.x * 1.6; pitch = -mouseSteer.y * 1.2;
    }
    state.pitch = pitch; state.roll = roll; state.throttle = throttle;
    const out = { ...state };
    state.gearToggle = false; state.start = false;
    return out;
  }
  return { poll, keys };
}
