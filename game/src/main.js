// Boot and the one loop: input is read every frame, the world advances in fixed 1/60 s steps
// (several in a slow frame, none in a fast one), and the renderer paints what is there. The game
// moves between four screens: title, play, paused and game over.
import { STEP } from './config.js';
import { createWorld, EVENT_OVER, resetBall, STATE_OVER, STATE_PLAY, STATE_TITLE } from './world.js';
import { ACTION_CONFIRM, ACTION_PAUSE, createInput } from './input.js';
import { createRenderer } from './render.js';

const canvas = document.getElementById('game');
const renderer = createRenderer(canvas);
const input = createInput(window);

let world = createWorld();
let last = performance.now();
let accumulator = 0;

function frame(now: number) {
  const dt = Math.min((now - last) / 1000, 0.25);
  last = now;
  accumulator += dt;

  while (accumulator >= STEP) {
    stepOnce();
    accumulator -= STEP;
  }

  renderer.draw(world, input.held());
  requestAnimationFrame(frame);
}

function stepOnce() {
  const actions = input.takeActions();
  if (world.state === STATE_TITLE) {
    if (actions & ACTION_CONFIRM) {
      world = createWorld();
      world.state = STATE_PLAY;
    }
    return;
  }
  if (actions & ACTION_PAUSE) {
    if (world.state === STATE_PLAY) world.state = STATE_PAUSED;
    else if (world.state === STATE_PAUSED) world.state = STATE_PLAY;
    return;
  }
  if (world.state === STATE_OVER) {
    if (actions & ACTION_CONFIRM) {
      world = createWorld();
      world.state = STATE_PLAY;
    }
    return;
  }
  if (world.state !== STATE_PLAY) return;

  const events = world.step(input.held());
  if (events & EVENT_OVER) renderer.flash();
}

requestAnimationFrame(frame);
