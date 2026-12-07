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
  const which = params.get('shot') ?? 'start';
  const seed = Number(params.get('seed') ?? '1');
  const world = createWorld(seed);
  const held = { left: false, right: false, up: false };

  if (which === 'start') {
    return { screen: SCREEN_TITLE, world };
  }

  world.state = STATE_PLAY;
  const steps = Math.round((which === 'play' ? PLAY_SECONDS : END_LIMIT_SECONDS) / STEP);
  for (let i = 0; i < steps; i++) {
    held.right = world.player.x < FIELD.width - 120;
    if (i % 40 === 0) shoot(world);
    const next = world.step(held);
    if (next === STATE_OVER) break;
  }

  return { screen: which === 'play' ? SCREEN_PLAY : SCREEN_OVER, world };
}
