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
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    scale = Math.min(canvas.width / FIELD.width, canvas.height / FIELD.height);
  }
  window.addEventListener('resize', resize);
  resize();

  function apply() {
    ctx.setTransform(scale, 0, 0, scale, (canvas.width - FIELD.width * scale) / 2, (canvas.height - FIELD.height * scale) / 2);
  }

  function drawField() {
    ctx.fillStyle = PALETTE.grass;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = PALETTE.grassDark;
    for (let x = 0; x < FIELD.width; x += 64) ctx.fillRect(x, 0, 32, FIELD.height);
    ctx.strokeStyle = PALETTE.line;
    ctx.lineWidth = 4;
    ctx.strokeRect(GOAL.post, GOAL.y, GOAL.width, GOAL.height);
    ctx.beginPath();
    ctx.moveTo(0, FIELD.groundY);
    ctx.lineTo(FIELD.width, FIELD.groundY);
    ctx.stroke();
  }

  function drawActor(actor, color, w, h) {
    ctx.fillStyle = color;
    ctx.fillRect(actor.x - w / 2, actor.y - h, w, h);
  }

  function drawHud(world) {
    ctx.fillStyle = PALETTE.hud;
    ctx.font = FONT;
    ctx.textAlign = 'left';
    ctx.fillText(`Level ${world.level}`, 24, 44);
    ctx.fillText(`Score ${world.score}`, 24, 80);
    ctx.textAlign = 'right';
    ctx.fillText(`Misses ${world.misses}`, FIELD.width - 24, 44);
  }

  function drawPanel(world) {
    ctx.fillStyle = 'rgba(13,19,32,0.82)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = PALETTE.hud;
    ctx.textAlign = 'center';
    ctx.font = 'bold 64px system-ui, sans-serif';
    const label = world.state === STATE_TITLE ? 'STRIKER RUSH' : 'GAME OVER';
    ctx.fillText(label, FIELD.width / 2, FIELD.height / 2 - 20);
    ctx.font = FONT;
    ctx.fillText('Space to start', FIELD.width / 2, FIELD.height / 2 + 40);
  }

  return {
    draw(world, held) {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.fillStyle = PALETTE.sky;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      apply();
      drawField();
      if (world.state === STATE_PLAY || world.state === STATE_PAUSED || world.state === STATE_OVER) {
        drawActor(world.keeper, KEEPER.color, KEEPER.width, KEEPER.height);
        for (const d of world.defenders) drawActor(d, DEFENDER.color, DEFENDER.width, DEFENDER.height);
        drawActor(world.player, PLAYER.color, PLAYER.width, PLAYER.height);
        ctx.fillStyle = BALL.color;
        ctx.beginPath();
        ctx.arc(world.ball.x, world.ball.y, BALL.radius, 0, Math.PI * 2);
        ctx.fill();
        drawHud(world);
        if (world.state === STATE_PAUSED) {
          ctx.fillStyle = 'rgba(13,19,32,0.6)';
          ctx.fillRect(0, 0, FIELD.width, FIELD.height);
          ctx.fillStyle = PALETTE.hud;
          ctx.textAlign = 'center';
          ctx.font = 'bold 56px system-ui, sans-serif';
          ctx.fillText('PAUSED', FIELD.width / 2, FIELD.height / 2);
        }
      }
      if (world.state === STATE_TITLE || world.state === STATE_OVER) drawPanel(world);
    },
  };
}
