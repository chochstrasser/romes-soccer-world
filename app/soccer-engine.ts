export const WIDTH = 960;
export const HEIGHT = 540;
export const GROUND = 465;
export const GOAL = 92;
export const CROSSBAR = 330;
export const BALL_RADIUS = 15;
export const MATCH_LENGTH = 60;
export const POWER_RECHARGE = 4;
const LEFT = GOAL, RIGHT = WIDTH - GOAL;
const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));
export type Input = { left: boolean; right: boolean; jump: boolean; slide: boolean; kick: boolean; power: boolean };
export type Player = { x: number; y: number; vx: number; vy: number; face: number; kick: number; slide: number; power: number; cooldown: number; jumpHeld: boolean; slideHeld: boolean; phase: number };
export type Ball = { x: number; y: number; vx: number; vy: number; spin: number; glow: number };
export type Difficulty = 'rookie' | 'pro' | 'elite';
export type Match = { players: [Player, Player]; ball: Ball; score: [number, number]; time: number; pause: number; banner: string; done: boolean; elapsed: number; ai: Input; think: number; goalSide: number; goalFlash: number };
export const emptyInput = (): Input => ({ left: false, right: false, jump: false, slide: false, kick: false, power: false });
function player(x: number, face: number): Player {
  return {x, y: GROUND, vx: 0, vy: 0, face, kick: 0, slide: 0, power: 0, cooldown: 0, jumpHeld: false, slideHeld: false, phase: 0};
}
function kickOff(g: Match) {
  g.players = [player(285, 1), player(675, -1)];
  g.ball = {x: WIDTH/2, y: 235, vx: 0, vy: 0, spin: 0, glow: 0};
  g.pause = 1.45;
}
export function newMatch(): Match {
  const g: Match = {players: [player(285, 1), player(675, -1)], ball: {x: WIDTH/2, y: 235, vx: 0, vy: 0, spin: 0, glow: 0}, score: [0, 0], time: MATCH_LENGTH, pause: 2.5, banner: 'KICK OFF', done: false, elapsed: 0, ai: emptyInput(), think: 0, goalSide: -1, goalFlash: 0};
  return g;
}
function move(p: Player, input: Input, dt: number, speed: number) {
  const dir = Number(input.right) - Number(input.left);
  const grounded = p.y >= GROUND - .1;
  p.kick = Math.max(0, p.kick - dt);
  p.slide = Math.max(0, p.slide - dt);
  p.cooldown = Math.max(0, p.cooldown - dt);
  p.power = Math.max(0, p.power - dt);
  if (dir && p.slide <= 0) p.face = dir;
  if (grounded && input.jump && !p.jumpHeld && !p.slide) p.vy = -570;
  if (grounded && input.slide && !p.slideHeld && !p.slide && p.cooldown <= 0) {
    p.slide = .37; p.cooldown = .85; p.vx = p.face * 520;
  }
  p.jumpHeld = input.jump;
  p.slideHeld = input.slide;
  if (!p.slide) {
    const target = dir * speed;
    const accel = grounded ? 2200 : 1250;
    p.vx += clamp(target - p.vx, -accel*dt, accel*dt);
  } else p.vx *= Math.pow(.44, dt);
  p.vy += 1450 * dt;
  p.x = clamp(p.x + p.vx*dt, LEFT+22, RIGHT-22);
  p.y += p.vy*dt;
  if (p.y >= GROUND) { p.y = GROUND; p.vy = 0; }
  p.phase += Math.abs(p.vx) * dt * .052;
}
function aiInput(g: Match, difficulty: Difficulty, dt: number): Input {
  g.think -= dt;
  if (g.think > 0) return g.ai;
  const p = g.players[1], b = g.ball;
  const delay = difficulty === 'elite' ? .065 : difficulty === 'pro' ? .12 : .24;
  g.think = delay;
  const predicted = clamp(b.x + b.vx*.23, LEFT+30, RIGHT-30);
  const target = b.x < WIDTH*.34 && b.vx >= -45 ? WIDTH*.7 : clamp(predicted + 32, LEFT+24, RIGHT-24);
  const dx = target - p.x;
  const near = Math.abs(b.x-p.x) < 86;
  const elevated = b.y < p.y-76 && b.y > p.y-235;
  const retreat = b.x > p.x+12 && b.x-p.x < 115 && b.y > GROUND-60;
  const shoot = near && b.y > p.y-90 && b.y < p.y+8 && b.x < p.x-5;
  g.ai = { left: dx < -11, right: dx > 11, jump: (near && elevated || retreat) && p.y >= GROUND-.1, slide: difficulty !== 'rookie' && p.x-b.x > 65 && p.x-b.x < 140 && b.y > GROUND-40 && p.face < 0, kick: shoot, power: shoot && difficulty !== 'rookie' && p.power <= 0 && b.x < p.x && Math.random() < (difficulty === 'elite' ? .72 : .38) };
  return g.ai;
}
function hitBall(p: Player, b: Ball, input: Input, defaultFace: number) {
  const dx = b.x-p.x, dy = b.y-(p.y-25);
  const inReach = Math.abs(dx) < 83 && dy > -63 && dy < 34;
  const power = input.power && p.power <= 0;
  if (p.kick <= 0 && inReach && (power || input.kick)) {
    const face = Math.abs(dx) > 8 ? Math.sign(dx) : defaultFace;
    p.face = face; p.kick = .28;
    if (power) p.power = POWER_RECHARGE;
    b.vx = face*(power ? 920 : 560) + p.vx*.24;
    b.vy = -(power ? 240 : 340) + p.vy*.11;
    b.glow = power ? .48 : .08;
  }
}
function bump(b: Ball, x: number, y: number, radius: number, vx: number, vy: number, bounce = .72) {
  let dx = b.x-x, dy = b.y-y;
  let dist = Math.hypot(dx, dy);
  const limit = radius + BALL_RADIUS;
  if (dist >= limit) return;
  if (dist < .001) { dx = 0; dy = -1; dist = 1; }
  const nx = dx/dist, ny = dy/dist;
  b.x += nx*(limit-dist+.05); b.y += ny*(limit-dist+.05);
  const toward = (b.vx-vx)*nx + (b.vy-vy)*ny;
  if (toward < 0) {
    b.vx -= (1+bounce)*toward*nx;
    b.vy -= (1+bounce)*toward*ny;
  }
}
export function step(g: Match, inputs: [Input, Input], dt: number, solo: boolean, difficulty: Difficulty) {
  if (g.done) return;
  g.elapsed += dt;
  g.goalFlash = Math.max(0, g.goalFlash-dt);
  if (g.pause > 0) { g.pause = Math.max(0, g.pause-dt); if (!g.pause) g.banner = 'PLAY'; return; }
  g.time = Math.max(0, g.time-dt);
  if (g.time <= .00001) { g.time = 0; g.done = true; g.banner = 'FULL TIME'; return; }
  const b = g.ball;
  const controls: [Input, Input] = [inputs[0], solo ? aiInput(g, difficulty, dt) : inputs[1]];
  move(g.players[0], controls[0], dt, 320);
  move(g.players[1], controls[1], dt, solo ? ({rookie: 242, pro: 300, elite: 340}[difficulty]) : 320);
  const [p1,p2] = g.players;
  if (Math.abs(p1.y-p2.y)<70 && Math.abs(p1.x-p2.x)<44) {
    const sign = p1.x <= p2.x ? 1 : -1;
    const nudge = (44-Math.abs(p1.x-p2.x))/2;
    p1.x = clamp(p1.x-sign*nudge,LEFT+22,RIGHT-22);
    p2.x = clamp(p2.x+sign*nudge,LEFT+22,RIGHT-22);
  }
  for (let i=0; i<2; i++) hitBall(g.players[i], b, controls[i], i === 0 ? 1 : -1);
  b.vy += 850*dt;
  b.vx *= Math.pow(.91,dt);
  b.vx = clamp(b.vx,-1050,1050); b.vy = clamp(b.vy,-820,820);
  b.x += b.vx*dt; b.y += b.vy*dt;
  b.spin += b.vx*dt*.048; b.glow = Math.max(0,b.glow-dt);
  for (const p of g.players) {
    if (p.slide) {
      bump(b,p.x+p.face*19,p.y-14,20,p.vx,p.vy,.85);
    } else {
      bump(b,p.x,p.y-72,29,p.vx,p.vy);
      bump(b,p.x,p.y-28,20,p.vx,p.vy,.58);
    }
  }
  if (b.y > GROUND-BALL_RADIUS) {
    b.y = GROUND-BALL_RADIUS; b.vy = -Math.abs(b.vy)*.65;
    if (Math.abs(b.vy)<45) b.vy=0;
    b.vx *= Math.pow(.46,dt);
  }
  if (b.y < BALL_RADIUS+8) { b.y = BALL_RADIUS+8; b.vy = Math.abs(b.vy)*.75; }
  for (const post of [LEFT,RIGHT]) bump(b,post,CROSSBAR,6,0,0,.85);
  // Invisible side walls above the goal keep high shots in play.
  if (b.y < CROSSBAR + BALL_RADIUS && b.x < LEFT+BALL_RADIUS) { b.x=LEFT+BALL_RADIUS; b.vx=Math.abs(b.vx)*.78; }
  if (b.y < CROSSBAR + BALL_RADIUS && b.x > RIGHT-BALL_RADIUS) { b.x=RIGHT-BALL_RADIUS; b.vx=-Math.abs(b.vx)*.78; }
  const scorer = b.y >= CROSSBAR+BALL_RADIUS && b.x < LEFT-BALL_RADIUS ? 1 : b.y >= CROSSBAR+BALL_RADIUS && b.x > RIGHT+BALL_RADIUS ? 0 : -1;
  if (scorer !== -1) {
    g.score[scorer]++;
    g.goalSide = scorer; g.goalFlash = 1.5; g.banner = 'GOAL!';
    kickOff(g);
  }
}
export type Choice = 'rock' | 'paper' | 'scissors';
export function duel(a: Choice, b: Choice): 0 | 1 | 2 {
  if (a === b) return 0;
  return (a==='rock'&&b==='scissors')||(a==='paper'&&b==='rock')||(a==='scissors'&&b==='paper') ? 1 : 2;
}
