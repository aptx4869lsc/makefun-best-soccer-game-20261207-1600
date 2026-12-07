// Boot and the one loop: input is read every frame, the world advances in fixed 1/60 s steps
// (several in a slow frame, none in a fast one), and the renderer paints what is there. The game
// moves between four screens: title, play, paused and game over.
import { STEP } from './config.js';
import { createWorld, EVENT_OVER, resetBall, STATE_OVER, STATE_PLAY, STATE_TITLE } from './world.js';
import { ACTION_CONFIRM, ACTION_PAUSE, createInput } from './input.js';
import { createRenderer } from './render.js';

const canvas = document.getElementById('game') as HTMLCanvasElement;
const renderer = createRenderer(canvas);
const input = createInput(window);

let world = createWorld(1);
renderer.setWorld(world);
let acc = 0;
let last = performance.now();

function startGame() {
  world = createWorld(1);
  renderer.setWorld(world);
  world.state = STATE_PLAY;
  acc = 0;
}

function frame(now: number) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  acc += dt;

  if (input.take(ACTION_PAUSE) && world.state === STATE_PLAY) {
    world.state = 'paused';
  } else if (input.take(ACTION_PAUSE) && world.state === 'paused') {
    world.state = STATE_PLAY;
  }

  if (input.take(ACTION_CONFIRM)) {
    if (world.state === STATE_TITLE || world.state === STATE_OVER) startGame();
  }

  if (world.state === STATE_PLAY) {
    while (acc >= STEP) {
      acc -= STEP;
      const dir = input.dir;
      const jump = input.jump;
      input.jump = false;
      const events = step(world, { dir, jump });
      if (events & EVENT_OVER) break;
      if (world.ball.free === false && (dir !== 0 || jump)) {
        // hold the ball at the player's feet
      }
      if (world.ball.free === false && input.take(ACTION_CONFIRM)) {
        shoot(world, dir >= 0 ? 1 : -1);
      }
    }
  }

  renderer.draw();
  requestAnimationFrame(frame);
}

import { shoot, step } from './world.js';
requestAnimationFrame(frame);
