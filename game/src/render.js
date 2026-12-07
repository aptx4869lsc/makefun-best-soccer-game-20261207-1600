// Drawing only: the world's state and the current screen in, pixels out. The 1280x720 playfield
// is scaled to fit the window and centred, the margin filled with the backdrop colour. Flat
// rectangles and circles, canvas text for the HUD and the panels.
import { BALL, DEFENDER, FIELD, FONT, GOAL, KEEPER, PALETTE, PLAYER } from './config.js';
import { STATE_OVER, STATE_PAUSED, STATE_PLAY, STATE_TITLE } from './world.js';

export const SCREEN_TITLE = 0;
export const SCREEN_PLAY = 1;
export const SCREEN_OVER = 2;

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  let scale = 1;

  function resize() {
    const dpr = window.devicePixelRatio || 1;
    const w = window.innerWidth;
    const h = window.innerHeight;
    scale = Math.min(w / FIELD.width, h / FIELD.height);
    canvas.width = Math.floor(FIELD.width * scale * dpr);
    canvas.height = Math.floor(FIELD.height * scale * dpr);
    ctx.setTransform(scale * dpr, 0, 0, scale * dpr, 0, 0);
  }

  window.addEventListener('resize', resize);
  resize();

  function drawRect(x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  }

  function drawCircle(x, y, r, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawText(text, x, y, color, size = 28) {
    ctx.fillStyle = color;
    ctx.font = `bold ${size}px system-ui, sans-serif`;
    ctx.fillText(text, x, y);
  }

  function drawField() {
    drawRect(0, FIELD.groundY, FIELD.width, FIELD.height - FIELD.groundY, PALETTE.grass);
    drawRect(0, FIELD.groundY, FIELD.width, 6, PALETTE.grassDark);
    ctx.strokeStyle = PALETTE.line;
    ctx.lineWidth = 3;
    ctx.strokeRect(60, FIELD.groundY - 200, 1100, 200);
    drawRect(GOAL.x, FIELD.groundY - GOAL.height, GOAL.width, GOAL.height, 'rgba(255,255,255,0.08)');
    ctx.strokeStyle = GOAL.postColor;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(GOAL.x, FIELD.groundY);
    ctx.lineTo(GOAL.x, FIELD.groundY - GOAL.height);
    ctx.lineTo(GOAL.x + GOAL.width, FIELD.groundY - GOAL.height);
    ctx.lineTo(GOAL.x + GOAL.width, FIELD.groundY);
    ctx.stroke();
  }

  function drawPlayer(p) {
    drawRect(p.x - PLAYER.width / 2, p.y - PLAYER.height, PLAYER.width, PLAYER.height, PLAYER.color);
    drawCircle(p.x, p.y - PLAYER.height - 14, 14, '#f2c14e');
  }

  function drawBall(b) {
    drawCircle(b.x, b.y, BALL.radius, BALL.color);
  }

  function drawKeeper(k) {
    drawRect(k.x - KEEPER.width / 2, k.y - KEEPER.height, KEEPER.width, KEEPER.height, KEEPER.color);
  }

  function drawDefenders(list) {
    for (const d of list) {
      drawRect(d.x - DEFENDER.width / 2, d.y - DEFENDER.height, DEFENDER.width, DEFENDER.height, DEFENDER.color);
    }
  }

  function drawHUD(world) {
    drawText(`Goals ${world.goals} / ${world.shotsToWin}`, 60, 50, PALETTE.hud);
    drawText(`Lives ${world.lives}`, 60, 90, PALETTE.hud);
    drawText(`Level ${world.level}`, FIELD.width - 160, 50, PALETTE.hud);
  }

  function drawPanel(title, body) {
    ctx.fillStyle = 'rgba(13,19,32,0.82)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    drawText(title, FIELD.width / 2, 300, PALETTE.hud, 56);
    drawText(body, FIELD.width / 2, 360, '#e8e8e8', 26);
  }

  function draw(world, held) {
    ctx.fillStyle = PALETTE.sky;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    drawField();
    drawDefenders(world.defenders);
    drawKeeper(world.keeper);
    drawPlayer(world.player);
    drawBall(world.ball);
    drawHUD(world);

    if (world.state === STATE_TITLE) {
      drawPanel('STRIKER RUSH', 'Arrow keys to move, Space to shoot');
    } else if (world.state === STATE_PAUSED) {
      drawPanel('PAUSED', 'Press P to resume');
    } else if (world.state === STATE_OVER) {
      drawPanel(world.won ? 'YOU WIN' : 'GAME OVER', 'Press Space to play again');
    }
  }

  function flash() {}

  return { draw, flash };
}
