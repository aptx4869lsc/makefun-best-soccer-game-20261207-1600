// The screenshot scenes behind ?shot=start|play|end. Each one plays the real rules forward from a
// fresh world for a fixed number of steps, steered by a simple autopilot, so the frame is what a
// short game really looks like and the same seed always gives the same frame.
import { FIELD, PLAYER, STEP } from './config.js';
import { createWorld, resetBall, shoot, STATE_OVER, STATE_PLAY, STATE_TITLE } from './world.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

const START_SECONDS = 5;
const PLAY_SECONDS = 26;
const END_LIMIT_SECONDS = 600;

export function stageShot(canvas, query) {
  const params = new URLSearchParams(query);
  const shot = params.get('shot') ?? 'start';
  const seed = Number(params.get('seed') ?? '1');
  const world = createWorld(seed);
  const steps = Math.round((shot === 'start' ? START_SECONDS : shot === 'play' ? PLAY_SECONDS : END_LIMIT_SECONDS) / STEP);

  for (let i = 0; i < steps; i++) {
    if (world.state === STATE_TITLE) {
      world.state = STATE_PLAY;
      continue;
    }
    if (world.state === STATE_OVER) break;
    const held = { left: false, right: false, up: false };
    if (world.ball.x < 400) held.right = true;
    if (world.ball.y > FIELD.groundY - 40) held.up = true;
    if (i % 40 === 0 && world.ball.owner) shoot(world);
    world.step(held);
  }

  return { world, screen: world.state === STATE_TITLE ? SCREEN_TITLE : world.state === STATE_OVER ? SCREEN_OVER : SCREEN_PLAY };
}
