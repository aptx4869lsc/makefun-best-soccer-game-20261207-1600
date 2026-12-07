// The screenshot scenes behind ?shot=start|play|end. Each one plays the real rules forward from a
// fresh world for a fixed number of steps, steered by a simple autopilot, so the frame is what a
// short game really looks like and the same seed always gives the same frame.
import { FIELD, PLAYER, STEP } from './config.js';
import { createWorld, resetBall, shoot, STATE_OVER, STATE_PLAY, STATE_TITLE } from './world.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

const START_SECONDS = 5;
const PLAY_SECONDS = 26;
const END_LIMIT_SECONDS = 600;

export function stageShot(canvas: HTMLCanvasElement, query: string) {
  const params = new URLSearchParams(query);
  const shot = params.get('shot');
  const seed = Number(params.get('seed') ?? '1');
  const world = createWorld(seed);
  const renderer = createRenderer(canvas);
  renderer.setWorld(world);

  if (shot === 'start') {
    world.state = STATE_TITLE;
    renderer.draw();
    window.__shotReady = true;
    return;
  }

  world.state = STATE_PLAY;
  const steps = shot === 'play' ? PLAY_SECONDS / STEP : END_LIMIT_SECONDS / STEP;
  for (let i = 0; i < steps; i++) {
    const dir = Math.sin(i / 40) > 0 ? 1 : -1;
    step(world, { dir, jump: false });
    if (world.state === STATE_OVER) break;
    if (i % 90 === 0) shoot(world, dir);
  }
  renderer.draw();
  window.__shotReady = true;
}
