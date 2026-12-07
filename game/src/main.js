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
let acc = 0;

function frame(now) {
  const dt = Math.min((now - last) / 1000, 0.25);
  last = now;
  acc += dt;

  const actions = input.takeActions();
  if (actions & ACTION_PAUSE && world.state === STATE_PLAY) world.state = 'paused';
  if (actions & ACTION_PAUSE && world.state === 'paused') world.state = STATE_PLAY;
  if (actions & ACTION_CONFIRM && world.state !== STATE_PLAY) world = createWorld();

  while (acc >= STEP) {
    if (world.state === STATE_PLAY) world = world.step(input.held);
    acc -= STEP;
  }

  renderer.draw(world, input.held);
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
