'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import HeadSoccer, { type GameMode } from './head-soccer';
import HeroBall from './hero-ball';
import ScrollMatch from './scroll-match';
import { teamHistory } from './soccer-journey';

type Mode = GameMode | 'online';

export default function Home() {
  const [mode, setMode] = useState<Mode | null>(null);
  useEffect(() => { if(mode==='online') document.getElementById('online-info')?.scrollIntoView({behavior:'smooth',block:'start'}); }, [mode]);
  return <main>
    <nav className="nav shell"><a className="brand" href="#top"><span className="brand-mark">R</span><span>ROME&apos;S WORLD<span className="brand-sub">SOCCER · FAMILY · FUN</span></span></a><div className="nav-links"><a href="#about">ABOUT</a><a href="#journey">MY TEAMS</a><a href="#soccer">SOCCER</a><Link href="/skills">SOCCER SKILLS</Link><a href="#play">HEAD SOCCER</a></div><a className="nav-cta" href="#play">PLAY A GAME <span>↗</span></a></nav>
    <section className="hero shell" id="top"><div className="hero-copy"><p className="eyebrow"><span className="live-dot"/> WELCOME TO MY WORLD</p><h1>Soccer is<br/>more than a <em>game.</em></h1><p className="hero-intro">Hey, I&apos;m Rome. This is my place for soccer, competition, family, and having fun. Pick a side, lace up, and let&apos;s play.</p><div className="hero-actions"><a className="button button-primary" href="#play">PLAY HEAD SOCCER <span>↘</span></a><a className="text-link" href="#about">GET TO KNOW ME <span>→</span></a></div><Link className="hero-skills-link text-link" href="/skills">SOCCER SKILLS &amp; DRILLS <span>↗</span></Link></div><div className="hero-art"><div className="stadium-glow"/><div className="pitch-lines"><div className="halfway"/><div className="center-circle"/><div className="box box-left"/><div className="box box-right"/></div><HeroBall/><div className="art-caption"><span>ROME&apos;S HOME PITCH</span><span>EST. UTAH</span></div><div className="hero-stamp">PLAY<br/>WITH<br/>HEART<span>✳</span></div></div><div className="hero-bottom"><a href="#match-moment">SCROLL TO PLAY ↓</a><span className="scroll-line"/><span>ROME&apos;S WORLD</span></div></section>
    <ScrollMatch/>
    <section className="intro-section" id="about"><div className="shell intro-grid"><p className="eyebrow">01 — THE PLAYER</p><div><h2>Meet Rome.<br/><span>Soccer is my thing.</span></h2><p className="body-copy">Welcome to my soccer corner of the internet. I love the game, the goals, the skills, and the challenge of getting better. This site is where I can share what I&apos;m into and challenge people to a game.</p><a className="underlined-link" href="#soccer">LET&apos;S TALK SOCCER <span>↗</span></a><a className="underlined-link journey-link" href="#journey">MY FIRST TEAM <span>↘</span></a></div></div></section>
    <section className="journey-section shell" id="journey" aria-labelledby="journey-heading">
      <div className="journey-intro">
        <p className="eyebrow">MY SOCCER JOURNEY</p>
        <h2 id="journey-heading">Every season<br/><em>has a story.</em></h2>
        <p className="body-copy">My teams, coaches, and milestones — from my first competitive team to wherever soccer takes me next.</p>
      </div>
      <div className="team-history">
        {teamHistory.map(chapter => <article className="team-chapter" key={chapter.club+'-'+chapter.team+'-'+(chapter.season??chapter.title)}>
          <div className="chapter-label"><span>{chapter.title}</span>{chapter.season&&<span>{chapter.season}</span>}</div>
          <div className="team-card">
            <div className="team-card-top"><span className="team-club">{chapter.club}</span><span className="team-level">{chapter.level}</span></div>
            <h3>{chapter.team}</h3><p className="team-location">{chapter.location}</p>
            <dl><dt>COACH</dt><dd>{chapter.coach}</dd></dl>
            <p className="team-status">{chapter.status}</p>
            <a className="team-details" href={chapter.detailsUrl} target="_blank" rel="noopener noreferrer">TEAM DETAILS <span aria-hidden="true">↗</span></a>
          </div>
        </article>)}
      </div>
    </section>
    <section className="feature-section shell" id="soccer"><div className="section-heading"><div><p className="eyebrow">02 — THE BEAUTIFUL GAME</p><h2>All about <em>the pitch.</em></h2></div><p className="section-note">Practice. Play. Compete.<br/>Then do it all again.</p></div><div className="feature-grid"><article className="feature-card"><div className="card-top"><span>01</span><span>↗</span></div><div className="card-orbit"><span className="orbit-ball">✳</span></div><p className="eyebrow">THE GAME</p><h3>Play with heart.</h3><p>Every touch, every pass, every shot. The best part is getting out there and playing.</p></article><article className="feature-card"><div className="card-top"><span>02</span><span>↗</span></div><div className="card-orbit"><span className="orbit-ball">⚡</span></div><p className="eyebrow">THE CHALLENGE</p><h3>Always level up.</h3><p>Learn new moves, sharpen your skills, and never stop trying to get better.</p></article><article className="feature-card"><div className="card-top"><span>03</span><span>↗</span></div><div className="card-orbit"><span className="orbit-ball">★</span></div><p className="eyebrow">THE FUN</p><h3>Bring your friends.</h3><p>Good games are even better with friends. Friendly competition starts here.</p></article></div></section>
    <section className="skills-teaser shell" aria-labelledby="skills-teaser-heading">
      <div><p className="eyebrow">THE TRAINING GROUND</p><h2 id="skills-teaser-heading">Learn a new <em>skill.</em></h2><p>Ball control, passing, powerful shots, curve shots, and more. Follow animated drills and video tutorials to get better on the pitch.</p></div>
      <Link className="button button-primary" href="/skills">EXPLORE SOCCER SKILLS <span>↗</span></Link>
    </section>
    <section className="arcade-section" id="play"><div className="shell arcade-inner"><div><p className="eyebrow">03 — ROME&apos;S ARCADE</p><h2>Ready to<br/><em>head-to-head?</em></h2><p>Choose your game. Score more goals than your opponent before the final whistle. If it&apos;s tied, settle it with rock, paper, scissors.</p></div><div className="arcade-card"><div className="arcade-ball">⚽</div><p className="eyebrow">FEATURED GAME</p><h3>HEAD SOCCER</h3><p>1 minute · Jump, slide, power shot</p><div className="mode-buttons"><button onClick={() => setMode('solo')}>1 PLAYER <span>VS CPU ↗</span></button><button onClick={() => setMode('local')}>2 PLAYERS <span>LOCAL ↗</span></button><button onClick={() => setMode('tournament')}>CUP MODE <span>3 ROUNDS ↗</span></button><button className="online-button" onClick={() => setMode('online')}>ONLINE 1v1 <span>COMING SOON ↗</span></button></div></div></div></section>
    {mode && (mode === 'online' ? <section id="online-info" className="game-wrap"><div className="game-heading"><div><p className="eyebrow">ONLINE MULTIPLAYER</p><h2>PLAY <em>ONLINE.</em></h2><p className="game-desc">Online matches need a live room service to connect two browsers. The local game is ready to play now.</p></div><button className="exit-button" onClick={() => setMode(null)}>← BACK TO HOME</button></div><div className="online-note"><h3>Online 1v1 is coming soon.</h3><p>Play a friend on the same keyboard for now, or take on the CPU. Room codes and remote matches are planned for a future update.</p><button className="button button-primary" onClick={() => setMode('solo')}>TRY 1 PLAYER NOW ↗</button></div></section> : <HeadSoccer key={mode} mode={mode} onExit={() => {setMode(null);document.getElementById('play')?.scrollIntoView({behavior:'smooth'});}}/>)}
    <footer className="footer shell"><a className="brand" href="#top"><span className="brand-mark">R</span><span>ROME&apos;S WORLD<span className="brand-sub">SOCCER · FAMILY · FUN</span></span></a><p>Made for the love of the game.</p><a className="back-top" href="#top">BACK TO TOP ↑</a><div className="footer-bottom"><span>© {new Date().getFullYear()} ROME&apos;S WORLD</span><span>PLAY WITH HEART</span></div></footer>
  </main>;
}
