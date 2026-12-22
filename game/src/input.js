// Keyboard, mouse and touch steering for the player kart. Keys are tracked
// as held state; one-shot actions queue up for the race loop to consume.
export function makeKartInput(canvasEl) {
  const held = { left: false, right: false, gas: false, brake: false, drift: false };
  const queued = [];
  const keyMap = {
    ArrowLeft: 'left', KeyA: 'left',
    ArrowRight: 'right', KeyD: 'right',
    ArrowUp: 'gas', KeyW: 'gas',
    ArrowDown: 'brake', KeyS: 'brake',
    ShiftLeft: 'drift', ShiftRight: 'drift',
  };
  const actionMap = {
    Space: 'item', Enter: 'start', KeyR: 'restart', KeyP: 'pause', KeyM: 'mute',
  };
  window.addEventListener('keydown', (ev) => {
    const heldName = keyMap[ev.code];
    if (heldName) { held[heldName] = true; ev.preventDefault(); }
    const actionName = actionMap[ev.code];
    if (actionName && !ev.repeat) { queued.push(actionName); ev.preventDefault(); }
  });
  window.addEventListener('keyup', (ev) => {
    const heldName = keyMap[ev.code];
    if (heldName) held[heldName] = false;
  });
  let pointerSteer = 0;
  canvasEl.addEventListener('pointerdown', (ev) => {
    const rect = canvasEl.getBoundingClientRect();
    const relX = (ev.clientX - rect.left) / rect.width;
    pointerSteer = relX < 0.42 ? -1 : (relX > 0.58 ? 1 : 0);
    held.gas = true;
    queued.push('start');
  });
  window.addEventListener('pointerup', () => {
    pointerSteer = 0;
    held.gas = false;
  });
  document.querySelectorAll('#touch button').forEach((btn) => {
    const name = btn.dataset.k;
    btn.addEventListener('pointerdown', (ev) => {
      ev.preventDefault();
      if (name === 'item') queued.push('item');
      if (name !== 'item') held[name] = true;
      queued.push('start');
    });
    btn.addEventListener('pointerup', () => { held[name] = false; });
    btn.addEventListener('pointerleave', () => { held[name] = false; });
  });
  return {
    held,
    steer() {
      let value = pointerSteer;
      if (held.left) value -= 1;
      if (held.right) value += 1;
      return Math.max(-1, Math.min(1, value));
    },
    drain() { return queued.splice(0, queued.length); },
  };
}
