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

export function createInput(target: HTMLElement): {
  dir: number;
  jump: boolean;
  take: (action: number) => boolean;
  dispose: () => void;
} {
  let dir = 0;
  let jump = false;
  const queue: number[] = [];

  const onKeyDown = (e: KeyboardEvent) => {
    if (LEFT.has(e.code)) dir = -1;
    else if (RIGHT.has(e.code)) dir = 1;
    if (UP.has(e.code)) jump = true;
    if (CONFIRM.has(e.code)) queue.push(ACTION_CONFIRM);
    if (PAUSE.has(e.code)) queue.push(ACTION_PAUSE);
    if (e.code.startsWith('Arrow') || e.code === 'Space') e.preventDefault();
  };
  const onKeyUp = (e: KeyboardEvent) => {
    if (LEFT.has(e.code) || RIGHT.has(e.code)) dir = 0;
  };

  target.addEventListener('keydown', onKeyDown);
  target.addEventListener('keyup', onKeyUp);

  return {
    get dir() { return dir; },
    get jump() { return jump; },
    take(action) {
      const i = queue.indexOf(action);
      if (i >= 0) { queue.splice(i, 1); return true; }
      return false;
    },
    dispose() {
      target.removeEventListener('keydown', onKeyDown);
      target.removeEventListener('keyup', onKeyUp);
    },
  };
}
