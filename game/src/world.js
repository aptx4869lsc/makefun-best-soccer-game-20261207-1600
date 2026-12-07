// The game's rules and state, with no drawing and no browser in it: the striker, the ball,
// the keeper, the defenders, the goal, the score and the clock. step() advances one fixed
// step and returns what happened as bit flags, so the caller can react without the world
// knowing about screens or sound.
import { BALL, DEFENDER, FIELD, GOAL, KEEPER, LEVEL, PLAYER, STEP } from './config.js';
import { createRandom } from './random.js';

export const EVENT_GOAL = 1;
export const EVENT_MISS = 2;
export const EVENT_TACKLE = 4;
export const EVENT_OVER = 8;

export const STATE_TITLE = 'title';
export const STATE_PLAY = 'play';
export const STATE_PAUSED = 'paused';
export const STATE_OVER = 'over';

export function createWorld(seed: number) {
  const random = createRandom(seed);
  const world: any = {
    state: STATE_TITLE,
    seed,
    random,
    time: LEVEL.startSeconds,
    score: 0,
    lives: PLAYER.maxLives,
    player: { x: FIELD.width / 2, y: FIELD.groundY - PLAYER.height, vy: 0, onGround: true },
    ball: { x: FIELD.width / 2, y: FIELD.groundY - 120, vx: 0, vy: 0, free: false },
    keeper: { x: FIELD.width - GOAL.width / 2 - 40 },
    defenders: [],
    flash: 0,
    message: '',
  };

  for (let i = 0; i < 3; i++) {
    world.defenders.push({
      x: 320 + i * 240 + random() * 80,
      y: FIELD.groundY - DEFENDER.height,
      dir: random() < 0.5 ? -1 : 1,
    });
  }

  return world;
}

export function resetBall(world: any) {
  world.ball.x = world.player.x;
  world.ball.y = world.player.y - 20;
  world.ball.vx = 0;
  world.ball.vy = 0;
  world.ball.free = false;
}

export function shoot(world: any, dir: number) {
  const b = world.ball;
  b.free = true;
  b.vx = dir * BALL.speed;
  b.vy = -BALL.speed * 0.55;
}

export function step(world: any, input: { dir: number; jump: boolean }): number {
  if (world.state !== STATE_PLAY) return 0;
  let events = 0;
  const dt = STEP;
  const p = world.player;
  const b = world.ball;

  // Player movement.
  p.x += input.dir * PLAYER.speed * dt;
  p.x = Math.max(PLAYER.width / 2, Math.min(FIELD.width - PLAYER.width / 2, p.x));
  if (input.jump && p.onGround) { p.vy = -PLAYER.jumpSpeed; p.onGround = false; }
  p.vy += PLAYER.gravity * dt;
  p.y += p.vy * dt;
  if (p.y >= FIELD.groundY - PLAYER.height) {
    p.y = FIELD.groundY - PLAYER.height;
    p.vy = 0;
    p.onGround = true;
  }

  // Ball follows the player until shot.
  if (!b.free) {
    b.x = p.x;
    b.y = p.y - 20;
  } else {
    b.vy += BALL.gravity * dt;
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    if (b.y > FIELD.groundY - BALL.radius) {
      b.y = FIELD.groundY - BALL.radius;
      b.vy *= -BALL.bounce;
      b.vx *= 0.86;
      if (Math.abs(b.vy) < 40) { b.vy = 0; }
    }
    if (b.x < BALL.radius || b.x > FIELD.width - BALL.radius) {
      b.vx *= -0.7;
      b.x = Math.max(BALL.radius, Math.min(FIELD.width - BALL.radius, b.x));
    }
  }

  // Keeper tracks the ball.
  const targetX = b.free ? b.x : FIELD.width / 2;
  const k = world.keeper;
  const dx = targetX - k.x;
  k.x += Math.sign(dx) * Math.min(Math.abs(dx), KEEPER.speed * dt);
  k.x = Math.max(FIELD.width - GOAL.width - 40, Math.min(FIELD.width - 40, k.x));

  // Defenders patrol.
  for (const d of world.defenders) {
    d.x += d.dir * DEFENDER.speed * dt;
    if (d.x < 120 || d.x > FIELD.width - 220) d.dir *= -1;
  }

  // Goal check.
  const goalLeft = FIELD.width - GOAL.width - 40;
  const goalRight = FIELD.width - 40;
  const goalTop = FIELD.groundY - GOAL.height;
  if (
    b.free &&
    b.x > goalLeft && b.x < goalRight &&
    b.y > goalTop && b.y < FIELD.groundY - BALL.radius
  ) {
    if (Math.abs(b.x - k.x) > KEEPER.width / 2 + BALL.radius) {
      world.score += 1;
      world.time += LEVEL.addSecondsPerGoal;
      world.flash = 1;
      world.message = 'GOAL!';
      events |= EVENT_GOAL;
      resetBall(world);
    } else {
      b.vx = -Math.abs(b.vx) * 0.6;
      events |= EVENT_MISS;
    }
  }

  // Defender tackle.
  for (const d of world.defenders) {
    if (
      b.free &&
      Math.abs(b.x - d.x) < DEFENDER.width / 2 + BALL.radius &&
      Math.abs(b.y - d.y) < DEFENDER.height / 2 + BALL.radius
    ) {
      b.vx = -b.vx * 0.5;
      b.vy = -200;
      events |= EVENT_TACKLE;
      world.lives -= 1;
      if (world.lives <= 0) {
        world.state = STATE_OVER;
        events |= EVENT_OVER;
      } else {
        resetBall(world);
      }
      break;
    }
  }

  // Clock.
  world.time -= dt;
  if (world.time <= 0) {
    world.time = 0;
    world.state = STATE_OVER;
    events |= EVENT_OVER;
  }

  if (world.flash > 0) world.flash = Math.max(0, world.flash - dt * 2);
  return events;
}
