// Every tuning number and colour in one place. The playfield is a fixed 1280x720 logical area;
// the renderer scales it to the window, so no rule below depends on the screen size.

export const FIELD = { width: 1280, height: 720, groundY: 664 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

export const PLAYER = {
  width: 72,
  height: 24,
  speed: 560,
  jump: 620,
  gravity: 2200,
  color: '#ffd23f',
};

export const BALL = {
  radius: 12,
  gravity: 1500,
  bounce: 0.62,
  friction: 0.86,
  color: '#ffffff',
};

export const KEEPER = {
  width: 44,
  height: 92,
  speed: 320,
  color: '#3ddc97',
};

export const DEFENDER = {
  width: 40,
  height: 76,
  speed: 210,
  color: '#ff6b6b',
};

export const GOAL = {
  x: 1180,
  y: 470,
  width: 90,
  height: 194,
  post: 8,
  color: '#e8eef7',
};

export const LEVEL = {
  start: 60,
  perLevel: 30,
  perMiss: 15,
  perTackle: 10,
  max: 300,
};

export const PALETTE = {
  sky: '#0d1320',
  grass: '#1f7a4d',
  grassDark: '#196b43',
  line: '#e8eef7',
  hud: '#ffd23f',
};

export const FONT = 'bold 28px system-ui, sans-serif';
