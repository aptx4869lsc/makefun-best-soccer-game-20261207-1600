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

export const STATE_TITLE = 0;
export const STATE_PLAY = 1;
export const STATE_PAUSED = 2;
export const STATE_OVER = 3;

export function createWorld(seed = 1) {
  return {
    state: STATE_TITLE,
    seed,
    goals: 0,
    lives: 3,
    level: 1,
    shotsToWin: LEVEL.shotsToWin,
    player: { x: 200, y: FIELD.groundY, vy: 0, onGround: true },
    ball: { x: 200, y: FIELD.groundY - 20, vx: 0, vy: 0, owner: true },
    keeper: { x: GOAL.x + GOAL.width / 2, y: FIELD.groundY },
    defenders: [],
    rng: createRandom(seed),
  };
}

export function resetBall(world) {
  world.ball.x = world.player.x;
  world.ball.y = FIELD.groundY - 20;
  world.ball.vx = 0;
  world.ball.vy = 0;
  world.ball.owner = true;
}

export function shoot(world) {
  if (!world.ball.owner) return;
  const dx = GOAL.x + GOAL.width / 2 - world.ball.x;
  const dy = FIELD.groundY - GOAL.height / 2 - world.ball.y;
  const dist = Math.hypot(dx, dy) || 1;
  const speed = 900;
  world.ball.vx = (dx / dist) * speed;
  world.ball.vy = (dy / dist) * speed;
  world.ball.owner = false;
}

function spawnDefenders(world) {
  const count = Math.min(LEVEL.startDefenders + world.level - 1, LEVEL.maxDefenders);
  world.defenders = [];
  for (let i = 0; i < count; i++) {
    world.defenders.push({
      x: 500 + i * 120 + world.rng() * 60,
      y: FIELD.groundY,
      dir: world.rng() < 0.5 ? -1 : 1,
    });
  }
}

export function step(world, held) {
  if (world.state !== STATE_PLAY) return 0;

  const p = world.player;
  if (held.left) p.x -= PLAYER.speed * STEP;
  if (held.right) p.x += PLAYER.speed * STEP;
  p.x = Math.max(PLAYER.width / 2, Math.min(GOAL.x - 40, p.x));

  if (held.up && p.onGround) {
    p.vy = -PLAYER.jumpSpeed;
    p.onGround = false;
  }
  p.vy += PLAYER.gravity * STEP;
  p.y += p.vy * STEP;
  if (p.y >= FIELD.groundY) {
    p.y = FIELD.groundY;
    p.vy = 0;
    p.onGround = true;
  }

  const b = world.ball;
  if (b.owner) {
    b.x = p.x;
    b.y = p.y - 20;
  } else {
    b.vy += BALL.gravity * STEP;
    b.x += b.vx * STEP;
    b.y += b.vy * STEP;
    b.vx *= BALL.friction;
    if (b.y >= FIELD.groundY - BALL.radius) {
      b.y = FIELD.groundY - BALL.radius;
      b.vy = -b.vy * BALL.bounce;
      b.vx *= 0.8;
      if (Math.abs(b.vy) < 40) b.vy = 0;
    }
    if (b.x < BALL.radius || b.x > FIELD.width - BALL.radius) {
      b.vx = -b.vx * 0.6;
      b.x = Math.max(BALL.radius, Math.min(FIELD.width - BALL.radius, b.x));
    }
  }

  const k = world.keeper;
  const target = b.owner ? p.x : b.x;
  const kd = target - k.x;
  k.x += Math.sign(kd) * Math.min(Math.abs(kd), KEEPER.speed * STEP);
  k.x = Math.max(GOAL.x + 10, Math.min(GOAL.x + GOAL.width - 10, k.x));

  for (const d of world.defenders) {
    d.x += d.dir * DEFENDER.speed * STEP;
    if (d.x < 400 || d.x > GOAL.x - 60) d.dir = -d.dir;
  }

  let events = 0;
  if (!b.owner) {
    if (b.x > GOAL.x + 10 && b.x < GOAL.x + GOAL.width - 10 && b.y > FIELD.groundY - GOAL.height && b.y < FIELD.groundY) {
      if (Math.abs(b.x - k.x) > KEEPER.width / 2 + BALL.radius) {
        world.goals++;
        events |= EVENT_GOAL;
        if (world.goals >= world.shotsToWin) {
          world.state = STATE_OVER;
          world.won = true;
          events |= EVENT_OVER;
        }
        resetBall(world);
      } else {
        events |= EVENT_MISS;
        resetBall(world);
      }
    }
    if (b.y >= FIELD.groundY - BALL.radius - 1 && b.x < GOAL.x && Math.abs(b.vx) < 20) {
      events |= EVENT_MISS;
      world.lives--;
      if (world.lives <= 0) {
        world.state = STATE_OVER;
        world.won = false;
        events |= EVENT_OVER;
      }
      resetBall(world);
    }
  }

  for (const d of world.defenders) {
    if (Math.abs(d.x - p.x) < PLAYER.width / 2 + DEFENDER.width / 2 && p.y > FIELD.groundY - DEFENDER.height) {
      events |= EVENT_TACKLE;
      world.lives--;
      if (world.lives <= 0) {
        world.state = STATE_OVER;
        world.won = false;
        events |= EVENT_OVER;
      }
      p.x = 200;
      resetBall(world);
      break;
    }
  }

  return events;
}
