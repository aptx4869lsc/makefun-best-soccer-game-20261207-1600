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

export function createWorld(seed = 1) {
  const random = createRandom(seed);
  return {
    state: STATE_TITLE,
    level: 1,
    score: 0,
    misses: 0,
    time: 0,
    player: { x: 120, y: FIELD.groundY, vy: 0, onGround: true },
    ball: { x: 160, y: FIELD.groundY - 40, vx: 0, vy: 0, owner: true },
    keeper: { x: GOAL.x + 20, y: FIELD.groundY, vx: 0 },
    defenders: [],
    random,
  };
}

export function resetBall(world) {
  world.ball.x = world.player.x + 40;
  world.ball.y = FIELD.groundY - 40;
  world.ball.vx = 0;
  world.ball.vy = 0;
  world.ball.owner = true;
}

export function shoot(world) {
  if (!world.ball.owner) return;
  world.ball.owner = false;
  world.ball.vx = 620 + world.level * 20;
  world.ball.vy = -260 - world.level * 8;
}

function spawnDefenders(world) {
  world.defenders = [];
  const count = Math.min(2 + world.level, 6);
  for (let i = 0; i < count; i++) {
    world.defenders.push({
      x: 420 + i * 130 + world.random() * 60,
      y: FIELD.groundY,
      vx: (world.random() < 0.5 ? -1 : 1) * DEFENDER.speed,
    });
  }
}

function stepPlayer(world, held, dt) {
  const p = world.player;
  if (held.left) p.x -= PLAYER.speed * dt;
  if (held.right) p.x += PLAYER.speed * dt;
  if (held.up && p.onGround) { p.vy = -PLAYER.jump; p.onGround = false; }
  p.vy += PLAYER.gravity * dt;
  p.y += p.vy * dt;
  if (p.y >= FIELD.groundY) { p.y = FIELD.groundY; p.vy = 0; p.onGround = true; }
  p.x = Math.max(PLAYER.width / 2, Math.min(FIELD.width - PLAYER.width / 2, p.x));
}

function stepKeeper(world, dt) {
  const k = world.keeper;
  const target = world.ball.y < FIELD.groundY - 120 ? FIELD.groundY - 120 : FIELD.groundY;
  k.y += Math.sign(target - k.y) * KEEPER.speed * dt;
}

function stepDefenders(world, dt) {
  for (const d of world.defenders) {
    d.x += d.vx * dt;
    if (d.x < 320 || d.x > GOAL.x - 60) d.vx = -d.vx;
  }
}

function stepBall(world, dt) {
  const b = world.ball;
  if (b.owner) { b.x = world.player.x + 40; return; }
  b.vy += BALL.gravity * dt;
  b.x += b.vx * dt;
  b.y += b.vy * dt;
  if (b.y > FIELD.groundY - BALL.radius) {
    b.y = FIELD.groundY - BALL.radius;
    b.vy = -b.vy * BALL.bounce;
    b.vx *= BALL.friction;
  }
}

function checkGoal(world) {
  const b = world.ball;
  return b.x > GOAL.x + GOAL.post && b.x < GOAL.x + GOAL.width && b.y > GOAL.y && b.y < GOAL.y + GOAL.height;
}

function checkMiss(world) {
  const b = world.ball;
  return b.x > FIELD.width + 40 || b.y > FIELD.groundY + 40 || b.x < -40;
}

function collide(world) {
  const b = world.ball;
  if (b.owner) return 0;
  let hit = 0;
  if (b.x > world.keeper.x - KEEPER.width / 2 && b.x < world.keeper.x + KEEPER.width / 2 && b.y > world.keeper.y - KEEPER.height && b.y < world.keeper.y) hit = 1;
  for (const d of world.defenders) {
    if (b.x > d.x - DEFENDER.width / 2 && b.x < d.x + DEFENDER.width / 2 && b.y > d.y - DEFENDER.height && b.y < d.y) hit = 1;
  }
  return hit;
}

export function step(world, held) {
  if (world.state !== STATE_PLAY) return world.state;
  world.time += STEP;
  stepPlayer(world, held, STEP);
  stepKeeper(world, STEP);
  stepDefenders(world, STEP);
  stepBall(world, STEP);

  let events = 0;
  if (checkGoal(world)) {
    world.score += LEVEL.perLevel;
    world.level += 1;
    spawnDefenders(world);
    resetBall(world);
    events |= EVENT_GOAL;
  } else if (collide(world)) {
    world.misses += 1;
    resetBall(world);
    events |= EVENT_MISS;
  } else if (checkMiss(world)) {
    world.misses += 1;
    resetBall(world);
    events |= EVENT_MISS;
  }

  if (world.misses >= LEVEL.max) world.state = STATE_OVER;
  return world.state;
}
