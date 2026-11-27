// Keyboard and mouse, read once per frame: held directions, one-shot presses and mouse clicks
// in canvas coordinates (the canvas is scaled, so clicks are mapped back to 1280 x 800).
import { VIEW } from './config.js';

const KEYS = {
  ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down',
  ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right',
  ShiftLeft: 'dash', ShiftRight: 'dash', Space: 'flap', KeyE: 'hide',
  Enter: 'confirm', KeyR: 'restart', KeyP: 'pause', Escape: 'pause', KeyM: 'mute',
};

export function createInput(canvas) {
  const held = new Set();
  const pressed = new Set();
  const clicks = [];
  const mouse = { x: 0, y: 0 };

  function toCanvas(event) {
    const box = canvas.getBoundingClientRect();
    const scale = Math.min(box.width / VIEW.width, box.height / VIEW.height);
    const left = box.left + (box.width - VIEW.width * scale) / 2;
    const top = box.top + (box.height - VIEW.height * scale) / 2;
    return { x: (event.clientX - left) / scale, y: (event.clientY - top) / scale };
  }

  window.addEventListener('keydown', (event) => {
    const action = KEYS[event.code];
    if (!action) return;
    event.preventDefault();
    if (!held.has(action)) pressed.add(action);
    held.add(action);
  });
  window.addEventListener('keyup', (event) => {
    const action = KEYS[event.code];
    if (action) held.delete(action);
  });
  window.addEventListener('blur', () => held.clear());
  canvas.addEventListener('mousemove', (event) => Object.assign(mouse, toCanvas(event)));
  canvas.addEventListener('mousedown', (event) => {
    event.preventDefault();
    clicks.push({ ...toCanvas(event), button: event.button });
  });
  canvas.addEventListener('contextmenu', (event) => event.preventDefault());

  return {
    mouse,
    /** The direction held now, as { x, y } with each part -1, 0 or 1. */
    direction() {
      return {
        x: (held.has('right') ? 1 : 0) - (held.has('left') ? 1 : 0),
        y: (held.has('down') ? 1 : 0) - (held.has('up') ? 1 : 0),
      };
    },
    held: (action) => held.has(action),
    /** True once per key press. */
    take(action) {
      const had = pressed.has(action);
      pressed.delete(action);
      return had;
    },
    takeClicks() {
      return clicks.splice(0, clicks.length);
    },
    endFrame() {
      pressed.clear();
    },
  };
}
