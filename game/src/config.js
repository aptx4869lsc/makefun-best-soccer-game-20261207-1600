// Every tuning number and colour in one place. The playfield is a fixed 1280x720 logical area;
// the renderer scales it to the window, so no rule below depends on the screen size.

export const FIELD = { width: 1280, height: 720, groundY: 664 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

export const PLAYER = {
  width: 72,
  height: 24,
  speed: 560,
  jumpSpeed: 620,
  gravity: 1800,
  color: '#f2c14e',
};

export const BALL = {
  radius: 12,
  gravity: 1600,
  bounce: 0.55,
  friction: 0.985,
  color: '#ffffff',
};

export const KEEPER = {
  width: 44,
  height: 96,
  speed: 420,
  color: '#3da9fc',
};

export const DEFENDER = {
  width: 40,
  height: 88,
  speed: 260,
  color: '#ef6f6c',
};

export const GOAL = {
  x: 1180,
  width: 90,
  height: 200,
  postColor: '#e8e8e8',
};

export const LEVEL = {
  startDefenders: 2,
  maxDefenders: 6,
  shotsToWin: 5,
};

export const PALETTE = {
  sky: '#0d1320',
  grass: '#1f6f3f',
  grassDark: '#175a33',
  line: '#e8e8e8',
  hud: '#f2c14e',
};

export const FONT = 'bold 28px system-ui, sans-serif';
