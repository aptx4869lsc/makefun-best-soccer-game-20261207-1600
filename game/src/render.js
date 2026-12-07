// Drawing only: the world's state and the current screen in, pixels out. The 1280x720 playfield
// is scaled to fit the window and centred, the margin filled with the backdrop colour. Flat
// rectangles and circles, canvas text for the HUD and the panels.
import { BALL, DEFENDER, FIELD, FONT, GOAL, KEEPER, PALETTE, PLAYER } from './config.js';
import { STATE_OVER, STATE_PAUSED, STATE_PLAY, STATE_TITLE } from './world.js';

export function createRenderer(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d')!;
  let scale = 1;

  function resize() {
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.floor(window.innerWidth * dpr);
    canvas.height = Math.floor(window.innerHeight * dpr);
    scale = Math.min(canvas.width / FIELD.width, canvas.height / FIELD.height);
  }
  window.addEventListener('resize', resize);
  resize();

  function draw() {
    ctx.save();
    ctx.fillStyle = PALETTE.sky;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.translate(
      (canvas.width - FIELD.width * scale) / 2,
      (canvas.height - FIELD.height * scale) / 2,
    );
    ctx.scale(scale, scale);

    // Pitch.
    ctx.fillStyle = PALETTE.grass;
    ctx.fillRect(0, FIELD.groundY - 200, FIELD.width, 200);
    ctx.fillStyle = PALETTE.grassDark;
    for (let i = 0; i < FIELD.width; i += 64) ctx.fillRect(i, FIELD.groundY - 200, 32, 200);
    ctx.strokeStyle = PALETTE.line;
    ctx.lineWidth = 4;
    ctx.strokeRect(40, FIELD.groundY - 200, FIELD.width - 80, 200);

    // Goal.
    const goalLeft = FIELD.width - GOAL.width - 40;
    ctx.fillStyle = PALETTE.goal;
    ctx.fillRect(goalLeft, FIELD.groundY - GOAL.height, GOAL.width, GOAL.height);
    ctx.fillStyle = PALETTE.line;
    ctx.fillRect(goalLeft - GOAL.postWidth, FIELD.groundY - GOAL.height, GOAL.postWidth, GOAL.height);
    ctx.fillRect(FIELD.width - 40, FIELD.groundY - GOAL.height, GOAL.postWidth, GOAL.height);

    // Keeper.
    const k = world.keeper;
    ctx.fillStyle = PALETTE.keeper;
    ctx.fillRect(k.x - KEEPER.width / 2, FIELD.groundY - KEEPER.height, KEEPER.width, KEEPER.height);

    // Defenders.
    for (const d of world.defenders) {
      ctx.fillStyle = PALETTE.defender;
      ctx.fillRect(d.x - DEFENDER.width / 2, d.y, DEFENDER.width, DEFENDER.height);
    }

    // Player.
    const p = world.player;
    ctx.fillStyle = PALETTE.shadow;
    ctx.beginPath();
    ctx.ellipse(p.x, FIELD.groundY - 4, PLAYER.width / 2, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.player;
    ctx.fillRect(p.x - PLAYER.width / 2, p.y, PLAYER.width, PLAYER.height);
    ctx.fillStyle = PALETTE.playerDark;
    ctx.fillRect(p.x - PLAYER.width / 2, p.y, PLAYER.width, 6);

    // Ball.
    const b = world.ball;
    ctx.fillStyle = PALETTE.ball;
    ctx.beginPath();
    ctx.arc(b.x, b.y, BALL.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.ballDark;
    ctx.beginPath();
    ctx.arc(b.x + 4, b.y + 4, BALL.radius * 0.5, 0, Math.PI * 2);
    ctx.fill();

    // HUD.
    ctx.fillStyle = PALETTE.text;
    ctx.font = FONT;
    ctx.textAlign = 'left';
    ctx.fillText(`Goals ${world.score}`, 48, 56);
    ctx.fillText(`Lives ${world.lives}`, 48, 96);
    ctx.textAlign = 'right';
    ctx.fillText(`${Math.ceil(world.time)}s`, FIELD.width - 48, 56);

    if (world.flash > 0) {
      ctx.fillStyle = `rgba(255,255,255,${world.flash * 0.4})`;
      ctx.fillRect(0, 0, FIELD.width, FIELD.height);
      ctx.fillStyle = PALETTE.goal;
      ctx.font = 'bold 96px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(world.message, FIELD.width / 2, FIELD.height / 2);
    }

    ctx.restore();
  }

  let world: any;
  function setWorld(w: any) { world = w; }

  function drawScreen() {
    if (!world) return;
    if (world.state === STATE_TITLE) drawTitle();
    else if (world.state === STATE_PAUSED) drawPanel('Paused', 'Press P to resume');
    else if (world.state === STATE_OVER) drawPanel(`Full time: ${world.score} goals`, 'Press Space to play again');
    else draw();
  }

  function drawTitle() {
    ctx.fillStyle = PALETTE.sky;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = PALETTE.grass;
    ctx.fillRect(0, FIELD.groundY - 200, FIELD.width, 200);
    ctx.fillStyle = PALETTE.text;
    ctx.font = 'bold 72px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Striker Rush', FIELD.width / 2, 240);
    ctx.font = FONT;
    ctx.fillText('Arrows to run, Up to jump, Space to shoot', FIELD.width / 2, 320);
    ctx.fillText('Score before the whistle, dodge the defenders', FIELD.width / 2, 360);
  }

  function drawPanel(title: string, sub: string) {
    draw();
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = PALETTE.text;
    ctx.font = 'bold 56px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(title, FIELD.width / 2, FIELD.height / 2 - 20);
    ctx.font = FONT;
    ctx.fillText(sub, FIELD.width / 2, FIELD.height / 2 + 40);
  }

  return { draw: drawScreen, setWorld };
}
