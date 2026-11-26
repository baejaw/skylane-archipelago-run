// Keyboard and mouse flight controls. Held keys (and the mouse position
// relative to the centre of the canvas) become smooth roll / pitch /
// throttle axes; one-shot presses are queued as bit flags so a tap between
// frames is never lost.
export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;
export const ACTION_MUTE = 4;
export const ACTION_RESTART = 8;

const CONFIRM = new Set(['Space', 'Enter']);
const PAUSE = new Set(['KeyP', 'Escape']);
export function createInput(target) {
  const held = new Set();
  let actions = 0;
  let mouseX = null; let mouseY = null;
  window.addEventListener('keydown', (e) => {
    if (CONFIRM.has(e.code)) { if (!e.repeat) actions |= ACTION_CONFIRM; }
    else if (PAUSE.has(e.code)) { if (!e.repeat) actions |= ACTION_PAUSE; }
    else if (e.code === 'KeyM') { if (!e.repeat) actions |= ACTION_MUTE; }
    else if (e.code === 'KeyR') { if (!e.repeat) actions |= ACTION_RESTART; }
    else held.add(e.code);
    if (e.code.startsWith('Arrow') || e.code === 'Space') e.preventDefault();
  });
  window.addEventListener('keyup', (e) => held.delete(e.code));
  window.addEventListener('blur', () => { held.clear(); mouseX = null; mouseY = null; });
  target.addEventListener('pointermove', (e) => {
    const r = target.getBoundingClientRect();
    mouseX = ((e.clientX - r.left) / r.width) * 2 - 1;
    mouseY = ((e.clientY - r.top) / r.height) * 2 - 1;
  });
  target.addEventListener('pointerdown', () => { actions |= ACTION_CONFIRM; });
  target.addEventListener('pointerleave', () => { mouseX = null; mouseY = null; });
  const key = (a, b) => (held.has(a) || held.has(b) ? 1 : 0);
  return {
    axes() {
      let roll = key('ArrowRight', 'KeyD') - key('ArrowLeft', 'KeyA');
      let pitch = key('ArrowDown', 'KeyS') - key('ArrowUp', 'KeyW');
      // W/S double as gentle throttle when tapped with Shift held; plain
      // throttle keys are Shift (up) and Control / X (down).
      let throttle = (held.has('ShiftLeft') || held.has('ShiftRight') ? 1 : 0)
        - (held.has('KeyX') || held.has('ControlLeft') ? 1 : 0);
      if (mouseX !== null && roll === 0 && pitch === 0) {
        roll = Math.max(-1, Math.min(1, mouseX * 1.15));
        pitch = Math.max(-1, Math.min(1, mouseY * 1.1));
      }
      // ArrowUp/Down are the primary pitch; W/S pitch too when no Shift.
      if (held.has('KeyW') && throttle === 0) pitch = -1;
      if (held.has('KeyS') && throttle === 0) pitch = 1;
      return { roll, pitch, throttle };
    },
    takeActions() { const t = actions; actions = 0; return t; },
  };
}
