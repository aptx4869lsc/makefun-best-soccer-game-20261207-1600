// Every tuning number and colour in one place. The playfield is a fixed 1280x720 logical area;
// the renderer scales it to the window, so no rule below depends on the screen size.

export const FIELD = { width: 1280, height: 720, groundY: 664 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

export const PLAYER = {
  width: 72,
  height: 24,
  speed: 560,
  jumpSpeed: 760,
  gravity: 2200,
  maxLives: 3,
};

export const BALL = {
  radius: 14,
  speed: 520,
  gravity: 900,
  bounce: 0.78,
};

export const GOAL = {
  width: 180,
  height: 240,
  postWidth: 12,
};

export const DEFENDER = {
  width: 56,
  height: 96,
  speed: 220,
};

export const KEEPER = {
  width: 64,
  height: 88,
  speed: 320,
};

export const LEVEL = {
  startSeconds: 90,
  addSecondsPerGoal: 6,
};

export const PALETTE = {
  sky: '#0d1320',
  grass: '#1f7a3d',
  grassDark: '#176433',
  line: '#e8f5e9',
  player: '#ffd54f',
  playerDark: '#f9a825',
  ball: '#ffffff',
  ballDark: '#bdbdbd',
  goal: '#e53935',
  keeper: '#5c6bc0',
  defender: '#455a64',
  text: '#ffffff',
  shadow: 'rgba(0,0,0,0.25)',
};

export const FONT = 'bold 28px system-ui, sans-serif';
