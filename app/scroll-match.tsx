'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

function Player({kit,number,keeper=false}:{kit:string;number:string;keeper?:boolean}) {
  return <>
    <ellipse cy="3" rx="22" ry="7" fill="#07100b" opacity=".5"/>
    <g stroke="#171914" strokeWidth="2.5" strokeLinejoin="round">
      <path className={keeper?'':'match-player-leg-left'} d="M-8-25 L-13-9 L-8-4 L-2-19" stroke="#eee5d1" strokeWidth="7" fill="none" strokeLinecap="round" transform="rotate(0 -8 -25)"/>
      <path className={keeper?'':'match-player-leg-right'} d="M8-25 L15-12 L12-5 L5-17" stroke="#eee5d1" strokeWidth="7" fill="none" strokeLinecap="round" transform="rotate(0 8 -25)"/>
      <path d="M-14-8 L-3-8 L-1-3 L-16-3Z M7-8 L20-8 L22-3 L7-3Z" fill="#151813"/>
      <path d="M-11-40 L-19-27 L-17-20 M11-40 L19-28 L17-21" stroke="#caa576" strokeWidth="7" fill="none" strokeLinecap="round"/>
      <path d="M-12-43 Q0-49 12-43 L14-28 Q0-24 -14-28Z" fill={kit}/>
      <path d="M-13-28 L13-28 L10-16 L1-16 L0-23 L-2-16 L-11-16Z" fill="#20241d"/>
      <circle cy="-51" r="10" fill="#cda77d"/>
      <path d="M-10-54 Q-8-64 2-63 Q12-62 10-51 Q4-55 -6-53Z" fill="#33241c" strokeWidth="1.7"/>
    </g>
    <text x="0" y="-32" textAnchor="middle" fontFamily="monospace" fontWeight="bold" fontSize="11" fill="#10150d">{number}</text>
  </>;
}

export default function ScrollMatch() {
  const section=useRef<HTMLElement>(null);
  useEffect(()=>{
    const root=section.current;
    if(!root)return;
    gsap.registerPlugin(ScrollTrigger);
    const media=gsap.matchMedia();
    media.add('(prefers-reduced-motion: no-preference) and (min-height: 541px)',()=>{
      root.dataset.scrollEnabled='true';
      const timeline=gsap.timeline({
        defaults:{ease:'none'},
        scrollTrigger:{trigger:root,start:'top 12%',end:'bottom bottom',scrub:.45, invalidateOnRefresh:true},
      });
      // A reversible sequence: build up, beat the defender, shoot, celebrate.
      timeline
        .to('.match-progress-fill',{scaleX:1,duration:4.2,transformOrigin:'left center'},0)
        .to('.match-home',{attr:{transform:'translate(253 315) scale(.94)'},duration:.85},0)
        .to('.match-home .match-player-leg-left, .match-defender .match-player-leg-left',{attr:{transform:'rotate(-24 -8 -25)'},duration:.17,repeat:11,yoyo:true},0)
        .to('.match-home .match-player-leg-right, .match-defender .match-player-leg-right',{attr:{transform:'rotate(24 8 -25)'},duration:.17,repeat:11,yoyo:true},0)
        .to('.match-ball',{attr:{transform:'translate(273 295) scale(.94)'},duration:.85},0)
        .to('.match-defender',{attr:{transform:'translate(355 275) scale(.9)'},duration:.95},0)
        .to('.match-ball-spin',{attr:{transform:'rotate(210)'},duration:.85},0)
        .to('.match-phase-build',{autoAlpha:.38,duration:.2},.8)
        .to('.match-phase-beat',{autoAlpha:1,duration:.2},.8)
        .to('.match-home',{attr:{transform:'translate(430 268) scale(.82)'},duration:1.2,ease:'power1.inOut'},.85)
        .to('.match-ball',{attr:{transform:'translate(448 249) scale(.82)'},duration:1.2,ease:'power1.inOut'},.85)
        .to('.match-defender',{attr:{transform:'translate(330 289) scale(.9)'},duration:1.2,ease:'power1.inOut'},.85)
        .to('.match-ball-spin',{attr:{transform:'rotate(590)'},duration:1.2},.85)
        .to('.match-phase-beat',{autoAlpha:.38,duration:.2},2)
        .to('.match-phase-shot',{autoAlpha:1,duration:.2},2)
        .to('.match-home',{attr:{transform:'translate(448 251) scale(.8)'},duration:.5,ease:'power1.out'},2.05)
        .to('.match-home .match-player-leg-right',{attr:{transform:'rotate(-42 8 -25)'},duration:.2,ease:'power1.out'},2.05)
        .to('.match-home .match-player-leg-right',{attr:{transform:'rotate(0 8 -25)'},duration:.27,ease:'power1.in'},2.25)
        .to('.match-shot-trail',{autoAlpha:.9,duration:.15},2.1)
        .to('.match-keeper',{attr:{transform:'translate(310 147) scale(.7)'},duration:.56,ease:'power1.inOut'},2.15)
        .to('.match-ball',{attr:{transform:'translate(420 174) scale(.72)'},duration:.43,ease:'power1.out'},2.15)
        .to('.match-ball',{attr:{transform:'translate(380 117) scale(.66)'},duration:.43,ease:'power1.in'},2.58)
        .to('.match-ball-spin',{attr:{transform:'rotate(1120)'},duration:.86},2.15)
        .to('.match-net-flash',{autoAlpha:1,duration:.18},3.01)
        .to('.match-shot-trail',{autoAlpha:0,duration:.25},3.06)
        .to('.match-net-flash',{autoAlpha:0,duration:.4},3.2)
        .to('.match-score-zero',{autoAlpha:0,duration:.15},3.05)
        .to('.match-score-one',{autoAlpha:1,duration:.15},3.05)
        .to('.match-goal',{autoAlpha:1,scale:1,duration:.4,ease:'back.out(1.4)'},3.12)
        .to('.match-phase-shot',{autoAlpha:.38,duration:.2},3.1)
        .to('.match-phase-goal',{autoAlpha:1,duration:.2},3.1)
        .to('.match-home',{attr:{transform:'translate(448 232) scale(.81)'},duration:.32,ease:'power1.out'},3.2)
        .to('.match-home',{attr:{transform:'translate(448 251) scale(.8)'},duration:.3,ease:'power1.in'},3.52);
      return ()=>{timeline.kill();delete root.dataset.scrollEnabled;};
    },root);
    return ()=>media.revert();
  },[]);

  return <section className="match-story shell" id="match-moment" ref={section} aria-labelledby="match-story-heading">
    <div className="match-story-sticky">
      <div className="match-story-copy">
        <p className="eyebrow">THE MATCH MOMENT</p>
        <h2 id="match-story-heading">Make the<br/>{' '}<em>beautiful play.</em></h2>
        <p className="body-copy">Build the attack, beat your defender and find the back of the net.</p>
        <p className="match-scroll-instruction"><span aria-hidden="true">↓</span> SCROLL TO PLAY THE ATTACK</p>
        <p className="match-static-instruction">A moment from the pitch.</p>
        <a className="text-link match-skip" href="#about">KEEP EXPLORING <span>↓</span></a>
      </div>
      <div className="match-scene" aria-hidden="true">
        <div className="match-scoreboard">
          <div className="match-score-team"><i/> ROME</div>
          <div className="match-score"><span className="match-score-home"><span className="match-score-zero">0</span><span className="match-score-one">1</span></span><span>:</span><span>0</span></div>
          <div className="match-score-team match-away"><i/> RIVALS</div>
        </div>
        <svg className="match-pitch" viewBox="0 0 680 420" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="match-sky" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#283a2d"/><stop offset="1" stopColor="#0a1511"/></linearGradient>
            <linearGradient id="match-turf" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#476649"/><stop offset="1" stopColor="#214b32"/></linearGradient>
            <linearGradient id="match-stand" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#26372d"/><stop offset="1" stopColor="#101c17"/></linearGradient>
            <pattern id="match-net" width="12" height="11" patternUnits="userSpaceOnUse"><path d="M0 0H12V11H0Z" fill="none" stroke="#d6e0bc" strokeWidth=".7" opacity=".45"/></pattern>
            <clipPath id="match-field-clip"><path d="M136 151H544L640 402H40Z"/></clipPath>
          </defs>
          <rect width="680" height="420" fill="url(#match-sky)"/>
          <path d="M0 50H680V155H0Z" fill="url(#match-stand)"/>
          {Array.from({length:5},(_,r)=><g key={r} opacity=".65">
            <path d={`M0 ${68+r*15}H680`} stroke="#79917b" strokeWidth="1" opacity=".3"/>
            {Array.from({length:46},(_,c)=><circle key={c} cx={8+c*15+(r%2)*6} cy={74+r*15} r={2.3} fill={(c+r)%7===0?'#e7b548':(c+r)%3===0?'#a9b9a1':'#637c6d'}/>)}
          </g>)}
          <path d="M0 150H680" stroke="#ab8951" strokeWidth="2"/>
          <path d="M136 151H544L640 402H40Z" fill="url(#match-turf)" stroke="#b7cba2" strokeWidth="1.4"/>
          <g clipPath="url(#match-field-clip)" fill="#c0d0a3" opacity=".055">
            {Array.from({length:7},(_,i)=><path key={i} d={`M${136+i*64} 151h32L${40+i*92+46} 402h-46Z`}/>)}
          </g>
          <g fill="none" stroke="#c1d5b0" strokeWidth="1.35" opacity=".68">
            <path d="M134 156H546L632 395H48Z M92 280H588"/>
            <ellipse cx="340" cy="280" rx="78" ry="37"/>
            <path d="M243 156L228 218H452L437 156 M294 156L287 186H393L386 156 M207 395L226 354H454L473 395"/>
            <circle cx="340" cy="280" r="3" fill="#d1e0c1"/>
          </g>
          <g className="match-goal-posts">
            <path d="M268 153V88H412V153Z" fill="#10251c" fillOpacity=".6" stroke="#acbfa3" strokeWidth="2"/>
            <path d="M268 88L280 77H401L412 88V153L400 141H280L268 153Z" fill="url(#match-net)" stroke="#e5eccf" strokeWidth="1.5"/>
            <path d="M268 153V88H412V153" stroke="#f0efdb" strokeWidth="5" fill="none" strokeLinejoin="round"/>
            <path className="match-net-flash" d="M268 88H412V153H268Z" fill="#f5df87" opacity="0"/>
          </g>
          <path className="match-shot-trail" d="M448 249Q423 156 380 117" stroke="#f7d276" strokeWidth="3" strokeDasharray="5 7" strokeLinecap="round" fill="none" opacity="0"/>
          <g className="match-keeper" transform="translate(350 154) scale(.7)"><Player kit="#91bc87" number="1" keeper/></g>
          <g className="match-defender" transform="translate(416 250) scale(.88)"><Player kit="#83b7db" number="4"/></g>
          <g className="match-home" transform="translate(178 344) scale(1)"><Player kit="#efbe52" number="9"/></g>
          <g className="match-ball" transform="translate(198 324) scale(1)">
            <ellipse cy="8" rx="9" ry="3" fill="#07100b" opacity=".55"/>
            <g className="match-ball-spin" transform="rotate(0)">
              <circle r="9" fill="#f8edce" stroke="#2d3127" strokeWidth="1.3"/>
              <path d="M0-4L4-1L2 4L-3 3L-4-1Z M-7-6L-3-9L0-7L-4-4Z M7 1L9 4L5 8L3 4Z" fill="#272824"/>
              <path d="M0-4L0-7 M4-1L8-3 M-3 3L-6 6" stroke="#66604e" strokeWidth=".75"/>
            </g>
          </g>
        </svg>
        <div className="match-goal"><small>ROME SCORES</small><strong>GOAL!</strong></div>
        <div className="match-phases"><span className="match-phase-build">01 BUILD UP</span><span className="match-phase-beat">02 DRIBBLE</span><span className="match-phase-shot">03 STRIKE</span><span className="match-phase-goal">04 GOAL</span></div>
        <div className="match-progress"><div className="match-progress-fill"/></div>
      </div>
    </div>
  </section>;
}
