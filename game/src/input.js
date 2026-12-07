// Keyboard and pointer input. Held keys give a steering direction; one-shot presses (start or
// restart, pause) are queued as bit flags and taken once by the loop, so a press between two
// frames is never lost and never counted twice.

export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;

const LEFT = new Set(['ArrowLeft', 'KeyA']);
const RIGHT = new Set(['ArrowRight', 'KeyD']);
const UP = new Set(['ArrowUp', 'KeyW']);
const CONFIRM = new Set(['Space', 'Enter']);
const PAUSE = new Set(['KeyP', 'Escape']);

export function createInput(target) {
  const held = { left: false, right: false, up: false };
  let queued = 0;

  const onKeyDown = (event) => {
    if (LEFT.has(event.code)) held.left = true;
    if (RIGHT.has(event.code)) held.right = true;
    if (UP.has(event.code)) held.up = true;
    if (CONFIRM.has(event.code)) queued |= ACTION_CONFIRM;
    if (PAUSE.has(event.code)) queued |= ACTION_PAUSE;
    if (event.code.startsWith('Arrow') || event.code === 'Space') event.preventDefault();
  };

  const onKeyUp = (event) => {
    if (LEFT.has(event.code)) held.left = false;
    if (RIGHT.has(event.code)) held.right = false;
    if (UP.has(event.code)) held.up = false;
  };

  target.addEventListener('keydown', onKeyDown);
  target.addEventListener('keyup', onKeyUp);

  return {
    held,
    takeActions() {
      const actions = queued;
      queued = 0;
      return actions;
    },
    dispose() {
      target.removeEventListener('keydown', onKeyDown);
      target.removeEventListener('keyup', onKeyUp);
    },
  };
}
