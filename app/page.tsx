'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

type Mode = 'solo' | 'local' | 'online';
type Choice = 'rock' | 'paper' | 'scissors';
type Player = { x: number; y: number; vx: number; vy: number; kick: number };
type Ball = { x: number; y: number; vx: number; vy: number };

const W = 900;
const H = 500;
const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));

function HeadSoccer({ mode, onExit }: { mode: Mode; onExit: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const keys = useRef<Record<string, boolean>>({});
  const game = useRef({
    players: [{ x: 190, y: 250, vx: 0, vy: 0, kick: 0 }, { x: 710, y: 250, vx: 0, vy: 0, kick: 0 }] as Player[],
    ball: { x: 450, y: 250, vx: 0, vy: 0 } as Ball,
    score: [0, 0], time: 60, uiSecond: 60, running: true, last: 0, aiThink: 0, aiX: 0, aiY: 0,
  });
  const [score, setScore] = useState([0, 0]);
  const [time, setTime] = useState(60);
  const [finished, setFinished] = useState(false);
  const [tieChoice, setTieChoice] = useState<Choice | null>(null);
  const [aiChoice, setAiChoice] = useState<Choice | null>(null);
  const [message, setMessage] = useState('KICK OFF');

  const reset = useCallback(() => {
    game.current.players = [{ x: 190, y: 250, vx: 0, vy: 0, kick: 0 }, { x: 710, y: 250, vx: 0, vy: 0, kick: 0 }];
    game.current.ball = { x: 450, y: 250, vx: 0, vy: 0 };
    game.current.score = [0, 0]; game.current.time = 60; game.current.running = true;
    setScore([0, 0]); setTime(60); setFinished(false); setTieChoice(null); setAiChoice(null); setMessage('KICK OFF');
  }, []);

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) e.preventDefault();
      keys.current[key] = true;
    };
    const up = (e: KeyboardEvent) => { keys.current[e.key.toLowerCase()] = false; };
    window.addEventListener('keydown', down); window.addEventListener('keyup', up);
    return () => { window.removeEventListener('keydown', down); window.removeEventListener('keyup', up); };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current; const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    let raf = 0;
    const draw = (now: number) => {
      const g = game.current; const dt = Math.min((now - (g.last || now)) / 1000, 0.035); g.last = now;
      if (g.running && !finished) {
        g.time = Math.max(0, g.time - dt);
        if (Math.ceil(g.time) !== g.uiSecond) { g.uiSecond = Math.ceil(g.time); setTime(g.uiSecond); }
        const p1 = g.players[0]; const p2 = g.players[1]; const b = g.ball;
        const move = (p: Player, up: boolean, down: boolean, left: boolean, right: boolean) => {
          const accel = 980; p.vx += ((right ? 1 : 0) - (left ? 1 : 0)) * accel * dt; p.vy += ((down ? 1 : 0) - (up ? 1 : 0)) * accel * dt;
          p.vx *= Math.pow(0.0008, dt); p.vy *= Math.pow(0.0008, dt);
          const speed = Math.hypot(p.vx, p.vy); if (speed > 260) { p.vx *= 260 / speed; p.vy *= 260 / speed; }
          p.x = clamp(p.x + p.vx * dt, 34, W - 34); p.y = clamp(p.y + p.vy * dt, 48, H - 48);
          p.kick = Math.max(0, p.kick - dt);
        };
        move(p1, keys.current.arrowup, keys.current.arrowdown, keys.current.arrowleft, keys.current.arrowright);
        if (mode === 'local') move(p2, keys.current.w, keys.current.s, keys.current.a, keys.current.d);
        else if (mode === 'solo') {
          const dx = b.x - p2.x; const dy = b.y - p2.y;
          const targetX = b.x > W * .48 ? b.x + 35 : 680;
          const targetY = b.y;
          const aimX = targetX - p2.x; const aimY = targetY - p2.y;
          const speed = Math.hypot(aimX, aimY) || 1;
          p2.vx += (aimX / speed) * 640 * dt; p2.vy += (aimY / speed) * 640 * dt;
          p2.vx *= Math.pow(0.0008, dt); p2.vy *= Math.pow(0.0008, dt);
          const v = Math.hypot(p2.vx, p2.vy); if (v > 205) { p2.vx *= 205 / v; p2.vy *= 205 / v; }
          p2.x = clamp(p2.x + p2.vx * dt, 34, W - 34); p2.y = clamp(p2.y + p2.vy * dt, 48, H - 48);
          p2.kick = Math.max(0, p2.kick - dt);
          if (Math.hypot(dx, dy) < 66 && p2.kick <= 0) { p2.kick = 0.5; b.vx -= 350; b.vy += (Math.random() - .5) * 170; }
        }
        const kick = (p: Player, power: number, direction: number) => {
          if (Math.hypot(b.x - p.x, b.y - p.y) < 72 && p.kick <= 0) {
            p.kick = .38; const dx = b.x - p.x; const dy = b.y - p.y; const d = Math.hypot(dx, dy) || 1;
            b.vx += (dx / d * .55 + direction * .45) * power; b.vy += dy / d * power * .8;
          }
        };
        if (keys.current.a) kick(p1, 430, 1);
        if (keys.current.s) kick(p1, 760, 1);
        if (mode === 'local') { if (keys.current.f) kick(p2, 430, -1); if (keys.current.g) kick(p2, 760, -1); }
        b.x += b.vx * dt; b.y += b.vy * dt; b.vx *= Math.pow(.12, dt); b.vy *= Math.pow(.12, dt);
        if (b.y < 22 || b.y > H - 22) { b.y = clamp(b.y, 22, H - 22); b.vy *= -.78; }
        if (b.x < 20 && (b.y < 205 || b.y > 295)) { b.x = 20; b.vx *= -.8; }
        if (b.x > W - 20 && (b.y < 205 || b.y > 295)) { b.x = W - 20; b.vx *= -.8; }
        for (const p of g.players) { const dx = b.x - p.x, dy = b.y - p.y, d = Math.hypot(dx, dy); if (d < 39 && d > 0) { const overlap = 39 - d; b.x += dx / d * overlap; b.y += dy / d * overlap; b.vx += dx / d * 80; b.vy += dy / d * 80; } }
        if (b.x < 12 && b.y > 205 && b.y < 295) { g.score[1]++; b.x = W / 2; b.y = H / 2; b.vx = 0; b.vy = 0; setScore([...g.score]); setMessage('GOAL!'); }
        if (b.x > W - 12 && b.y > 205 && b.y < 295) { g.score[0]++; b.x = W / 2; b.y = H / 2; b.vx = 0; b.vy = 0; setScore([...g.score]); setMessage('GOAL!'); }
        if (g.time <= 0) { g.running = false; setFinished(true); setMessage('FULL TIME'); }
      }
      ctx.clearRect(0, 0, W, H);
      const grad = ctx.createLinearGradient(0, 0, 0, H); grad.addColorStop(0, '#183c2d'); grad.addColorStop(1, '#0c241b'); ctx.fillStyle = grad; ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = 'rgba(220,245,220,.45)'; ctx.lineWidth = 2; ctx.strokeRect(14, 14, W - 28, H - 28); ctx.beginPath(); ctx.moveTo(W / 2, 14); ctx.lineTo(W / 2, H - 14); ctx.stroke(); ctx.beginPath(); ctx.arc(W / 2, H / 2, 68, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeRect(14, 160, 105, 180); ctx.strokeRect(W - 119, 160, 105, 180); ctx.strokeRect(14, 205, 34, 90); ctx.strokeRect(W - 48, 205, 34, 90);
      ctx.fillStyle = 'rgba(255,255,255,.035)'; for (let i = 0; i < 9; i++) ctx.fillRect(14 + i * 97, 14, 48, H - 28);
      const drawPlayer = (p: Player, color: string, number: string) => { ctx.beginPath(); ctx.fillStyle = color; ctx.shadowColor = color; ctx.shadowBlur = p.kick > 0 ? 22 : 8; ctx.arc(p.x, p.y, 25, 0, Math.PI * 2); ctx.fill(); ctx.shadowBlur = 0; ctx.fillStyle = '#07130d'; ctx.font = 'bold 16px Arial'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(number, p.x, p.y + 1); };
      drawPlayer(g.players[0], '#d3f477', '1'); drawPlayer(g.players[1], '#f1eee4', mode === 'solo' ? 'AI' : '2');
      ctx.beginPath(); ctx.fillStyle = '#fff'; ctx.shadowColor = '#fff'; ctx.shadowBlur = 12; ctx.arc(g.ball.x, g.ball.y, 12, 0, Math.PI * 2); ctx.fill(); ctx.shadowBlur = 0; ctx.strokeStyle = '#14231a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(g.ball.x, g.ball.y, 6, 0, Math.PI * 2); ctx.stroke();
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw); return () => cancelAnimationFrame(raf);
  }, [mode, finished]);

  const choose = (choice: Choice) => {
    const choices: Choice[] = ['rock', 'paper', 'scissors']; const ai = choices[Math.floor(Math.random() * 3)];
    setTieChoice(choice); setAiChoice(ai);
  };
  const winner = tieChoice && aiChoice ? tieChoice === aiChoice ? 'DRAW — PLAY AGAIN' : (tieChoice === 'rock' && aiChoice === 'scissors') || (tieChoice === 'paper' && aiChoice === 'rock') || (tieChoice === 'scissors' && aiChoice === 'paper') ? 'YOU WIN THE MATCH!' : 'COMPUTER WINS!' : '';

  return <section className="game-wrap"><div className="game-heading"><div><p className="eyebrow">ROME&apos;S ARCADE · 01</p><h2>HEAD <em>SOCCER.</em></h2><p className="game-desc">Big heads. Big kicks. One minute on the clock.</p></div><button className="exit-button" onClick={onExit}>← BACK TO HOME</button></div>
    <div className="game-panel"><div className="scorebar"><div className="score-team"><span className="team-dot lime"/>PLAYER 1</div><div className="score-numbers">{score[0]} <span>:</span> {score[1]}</div><div className="score-team right">{mode === 'solo' ? 'CPU' : 'PLAYER 2'}<span className="team-dot white"/></div></div><div className="timer-row"><span>{message}</span><strong>{Math.ceil(time).toString().padStart(2, '0')}<small> SEC</small></strong></div><canvas ref={canvasRef} width={W} height={H} className="game-canvas" aria-label="Head Soccer game field" />
      {finished && <div className="game-overlay"><div className="overlay-card"><p className="eyebrow">FULL TIME</p><h3>{score[0] === score[1] ? 'IT’S A DRAW.' : score[0] > score[1] ? 'PLAYER 1 WINS!' : mode === 'solo' ? 'CPU WINS!' : 'PLAYER 2 WINS!'}</h3>{score[0] === score[1] && !tieChoice ? <><p>One final duel decides it.</p><div className="rps-buttons">{(['rock', 'paper', 'scissors'] as Choice[]).map(c => <button key={c} onClick={() => choose(c)}>{c}</button>)}</div></> : score[0] === score[1] ? <><p>You: {tieChoice} · Opponent: {aiChoice}</p><h4>{winner}</h4></> : null}<button className="button button-primary" onClick={reset}>PLAY AGAIN ↗</button></div></div>}
    </div>
    <div className="controls-grid"><div><p className="eyebrow">PLAYER 1 CONTROLS</p><div className="key-row"><kbd>↑</kbd><kbd>←</kbd><kbd>↓</kbd><kbd>→</kbd><span>MOVE</span></div><div className="key-row"><kbd>A</kbd><span>NORMAL KICK</span><kbd>S</kbd><span>POWER KICK</span></div></div>{mode === 'local' && <div><p className="eyebrow">PLAYER 2 CONTROLS</p><div className="key-row"><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd><span>MOVE</span></div><div className="key-row"><kbd>F</kbd><span>NORMAL</span><kbd>G</kbd><span>POWER</span></div></div>}</div>
  </section>;
}

export default function Home() {
  const [mode, setMode] = useState<Mode | null>(null);
  return <main>
    <nav className="nav shell"><a className="brand" href="#top"><span className="brand-mark">R</span><span>ROME&apos;S WORLD<span className="brand-sub">SOCCER · FAMILY · FUN</span></span></a><div className="nav-links"><a href="#about">ABOUT</a><a href="#soccer">SOCCER</a><a href="#play">HEAD SOCCER</a></div><a className="nav-cta" href="#play">PLAY A GAME <span>↗</span></a></nav>
    <section className="hero shell" id="top"><div className="hero-copy"><p className="eyebrow"><span className="live-dot"/> WELCOME TO MY WORLD</p><h1>Soccer is<br/>more than a <em>game.</em></h1><p className="hero-intro">Hey, I&apos;m Rome. This is my place for soccer, competition, family, and having fun. Pick a side, lace up, and let&apos;s play.</p><div className="hero-actions"><a className="button button-primary" href="#play">PLAY HEAD SOCCER <span>↘</span></a><a className="text-link" href="#about">GET TO KNOW ME <span>→</span></a></div></div><div className="hero-art"><div className="stadium-glow"/><div className="pitch-lines"><div className="halfway"/><div className="center-circle"/><div className="box box-left"/><div className="box box-right"/></div><div className="art-caption"><span>ROME&apos;S HOME PITCH</span><span>EST. UTAH</span></div><div className="hero-stamp">PLAY<br/>WITH<br/>HEART<span>✳</span></div></div><div className="hero-bottom"><span>SCROLL TO EXPLORE</span><span className="scroll-line"/><span>01 / 03</span></div></section>
    <section className="intro-section" id="about"><div className="shell intro-grid"><p className="eyebrow">01 — THE PLAYER</p><div><h2>Meet Rome.<br/><span>Soccer is my thing.</span></h2><p className="body-copy">Welcome to my soccer corner of the internet. I love the game, the goals, the skills, and the challenge of getting better. This site is where I can share what I&apos;m into and challenge people to a game.</p><a className="underlined-link" href="#soccer">LET&apos;S TALK SOCCER <span>↗</span></a></div></div></section>
    <section className="feature-section shell" id="soccer"><div className="section-heading"><div><p className="eyebrow">02 — THE BEAUTIFUL GAME</p><h2>All about <em>the pitch.</em></h2></div><p className="section-note">Practice. Play. Compete.<br/>Then do it all again.</p></div><div className="feature-grid"><article className="feature-card"><div className="card-top"><span>01</span><span>↗</span></div><div className="card-orbit"><span className="orbit-ball">✳</span></div><p className="eyebrow">THE GAME</p><h3>Play with heart.</h3><p>Every touch, every pass, every shot. The best part is getting out there and playing.</p></article><article className="feature-card"><div className="card-top"><span>02</span><span>↗</span></div><div className="card-orbit"><span className="orbit-ball">⚡</span></div><p className="eyebrow">THE CHALLENGE</p><h3>Always level up.</h3><p>Learn new moves, sharpen your skills, and never stop trying to get better.</p></article><article className="feature-card"><div className="card-top"><span>03</span><span>↗</span></div><div className="card-orbit"><span className="orbit-ball">★</span></div><p className="eyebrow">THE FUN</p><h3>Bring your friends.</h3><p>Good games are even better with friends. Friendly competition starts here.</p></article></div></section>
    <section className="arcade-section" id="play"><div className="shell arcade-inner"><div><p className="eyebrow">03 — ROME&apos;S ARCADE</p><h2>Ready to<br/><em>head-to-head?</em></h2><p>Choose your game. Score more goals than your opponent before the final whistle. If it&apos;s tied, settle it with rock, paper, scissors.</p></div><div className="arcade-card"><div className="arcade-ball">⚽</div><p className="eyebrow">FEATURED GAME</p><h3>HEAD SOCCER</h3><p>1 minute · Big kicks · Big goals</p><div className="mode-buttons"><button onClick={() => setMode('solo')}>1 PLAYER <span>VS CPU ↗</span></button><button onClick={() => setMode('local')}>2 PLAYERS <span>LOCAL ↗</span></button><button className="online-button" onClick={() => setMode('online')}>ONLINE 1v1 <span>COMING SOON ↗</span></button></div></div></div></section>
    {mode && (mode === 'online' ? <section className="game-wrap"><div className="game-heading"><div><p className="eyebrow">ONLINE MULTIPLAYER</p><h2>PLAY <em>ONLINE.</em></h2><p className="game-desc">Online matches need a live room service to connect two browsers. The local game is ready to play now.</p></div><button className="exit-button" onClick={() => setMode(null)}>← BACK TO HOME</button></div><div className="online-note"><h3>Online 1v1 is the next build step.</h3><p>I can wire this up with a free Supabase Realtime project so Rome can create a room and send a room code to a friend. Both players will use the same arrow / A / S controls on their own devices.</p><button className="button button-primary" onClick={() => setMode('solo')}>TRY 1 PLAYER NOW ↗</button></div></section> : <HeadSoccer mode={mode} onExit={() => setMode(null)}/>)}
    <footer className="footer shell"><a className="brand" href="#top"><span className="brand-mark">R</span><span>ROME&apos;S WORLD<span className="brand-sub">SOCCER · FAMILY · FUN</span></span></a><p>Made for the love of the game.</p><a className="back-top" href="#top">BACK TO TOP ↑</a><div className="footer-bottom"><span>© {new Date().getFullYear()} ROME&apos;S WORLD</span><span>PLAY WITH HEART</span></div></footer>
  </main>;
}
