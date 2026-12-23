'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

const features = [
  {
    label: 'THE GAME',
    title: 'Play with heart.',
    description: 'Every touch, every pass, every shot. The best part is getting out there and playing.',
    play: '01 / FINISH THE MOVE',
    route: 'M54 105 Q95 91 126 64 Q179 16 265 69',
    start: [54, 105],
    players: [[38, 111, '9'], [124, 77, '10']],
    defenders: [[169, 59, '4'], [225, 76, '1']],
    finish: [265, 69],
  },
  {
    label: 'THE CHALLENGE',
    title: 'Always level up.',
    description: 'Learn new moves, sharpen your skills, and never stop trying to get better.',
    play: '02 / MASTER THE DRIBBLE',
    route: 'M42 82 C65 82 63 40 90 40 S115 108 142 108 S165 40 191 40 S217 82 242 82',
    start: [42, 82],
    players: [[28, 92, '9']],
    cones: [[82, 77], [130, 77], [178, 77], [226, 77]],
    finish: [242, 82],
  },
  {
    label: 'THE FUN',
    title: 'Bring your friends.',
    description: 'Good games are even better with friends. Friendly competition starts here.',
    play: '03 / ONE-TOUCH TEAMWORK',
    route: 'M54 101 L136 34 L226 101 L54 101',
    start: [54, 101],
    players: [[42, 112, '9'], [136, 22, '7'], [238, 112, '10']],
    finish: [54, 101],
  },
] as const;

type Feature = typeof features[number];

function TacticsBoard({ feature }: { feature: Feature }) {
  return <div className="tactics-board" aria-hidden="true">
    <div className="tactics-board-label"><span>{feature.play}</span><span className="tactics-live-dot"/></div>
    <svg className="tactics-field" viewBox="0 0 280 142" focusable="false">
      <rect x="12" y="11" width="256" height="120" rx="2" fill="#172d23"/>
      {Array.from({ length: 8 }, (_, i) => <rect key={i} x={12 + i * 32} y="11" width="32" height="120" fill={i % 2 ? '#203b2c' : '#1b3327'}/>)}
      <g fill="none" stroke="#a3b5a0" strokeWidth=".9" opacity=".6">
        <rect x="12" y="11" width="256" height="120" rx="2"/>
        <path d="M140 11V131 M12 40H43V102H12 M268 40H237V102H268 M12 54H24V88H12 M268 54H256V88H268"/>
        <circle cx="140" cy="71" r="20"/>
        <path d="M268 57H276V85H268 M12 57H4V85H12"/>
        <circle cx="140" cy="71" r="1.5" fill="#a3b5a0"/>
      </g>
      <path d={feature.route} stroke="#e7b548" opacity=".25" strokeWidth="1.5" strokeDasharray="3 5" fill="none"/>
      <path className="tactics-route" d={feature.route} stroke="#f4cc72" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
      {'cones' in feature && feature.cones.map(([x, y]) => <g key={x} transform={`translate(${x} ${y})`}>
        <ellipse cy="6" rx="8" ry="3" fill="#0d1b14"/>
        <path d="M0-9L7 5H-7Z" fill="#e6a84b" stroke="#5d4622" strokeWidth="1"/>
        <path d="M-5 1H5" stroke="#f7e3c0" strokeWidth="2"/>
      </g>)}
      {'defenders' in feature && feature.defenders.map(([x, y, n]) => <g key={n} transform={`translate(${x} ${y})`}>
        <circle r="11" fill="#162d40" stroke="#83b7db" strokeWidth="1.5"/>
        <text y="3.5" textAnchor="middle" fontSize="9" fontWeight="700" fill="#bde0f5">{n}</text>
      </g>)}
      {feature.players.map(([x, y, n]) => <g key={n} transform={`translate(${x} ${y})`}>
        <circle r="15" fill="#e7b548" opacity=".1"/>
        <circle r="11" fill="#d9a747" stroke="#ffe3a1" strokeWidth="1.3"/>
        <text y="3.5" textAnchor="middle" fontSize="9" fontWeight="700" fill="#20170b">{n}</text>
      </g>)}
      <circle className="tactics-finish" cx={feature.finish[0]} cy={feature.finish[1]} r="12" fill="none" stroke="#ffe0a1" strokeWidth="1.4" opacity=".35"/>
      <g className="tactics-ball" transform={`translate(${feature.start.join(' ')})`}>
        <circle r="9" fill="#000" opacity=".25"/>
        <circle r="6.2" fill="#fff7df" stroke="#3c3b30" strokeWidth="1"/>
        <path d="M0-3L3-1L2 3H-2L-3-1Z M-4-4L-1-6L0-4 M4 3L6 0L4-1" fill="#283026"/>
      </g>
    </svg>
    <div className="tactics-track"><div className="tactics-progress"/></div>
  </div>;
}

export default function PitchFeatures() {
  const section = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = section.current;
    if (!root) return;
    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia();

    media.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.fromTo(root.querySelector('.section-heading'), { y: 16, opacity: .65 }, {
        y: 0, opacity: 1, duration: .65, ease: 'power2.out',
        scrollTrigger: { trigger: root.querySelector('.section-heading'), start: 'top 90%', toggleActions: 'play none none reverse' },
      });
      const restores: (() => void)[] = [];
      root.querySelectorAll<HTMLElement>('.feature-card').forEach(card => {
        const route = card.querySelector<SVGPathElement>('.tactics-route');
        const ball = card.querySelector<SVGGElement>('.tactics-ball');
        const finish = card.querySelector<SVGCircleElement>('.tactics-finish');
        const progress = card.querySelector<HTMLElement>('.tactics-progress');
        if (!route || !ball || !finish || !progress) return;
        const length = route.getTotalLength();
        const initialTransform = ball.getAttribute('transform') ?? '';
        const position = { value: 0 };
        gsap.timeline({
          scrollTrigger: { trigger: card, start: 'top 92%', end: 'bottom 38%', scrub: .35 },
          defaults: { ease: 'none' },
        })
          .fromTo(route, { strokeDasharray: length, strokeDashoffset: length }, { strokeDashoffset: 0, duration: 1 }, 0)
          .fromTo(position, { value: 0 }, {
            value: 1, duration: 1,
            onUpdate: () => {
              const point = route.getPointAtLength(length * position.value);
              ball.setAttribute('transform', `translate(${point.x} ${point.y})`);
            },
          }, 0)
          .fromTo(progress, { scaleX: 0 }, { scaleX: 1, duration: 1, transformOrigin: 'left center' }, 0)
          .fromTo(finish, { opacity: .2, attr: { r: 8 } }, { opacity: 1, attr: { r: 15 }, duration: .18 }, .82);
        restores.push(() => ball.setAttribute('transform', initialTransform));
      });
      return () => restores.forEach(restore => restore());
    }, root);

    return () => media.revert();
  }, []);

  return <section className="feature-section shell" id="soccer" ref={section} aria-labelledby="pitch-heading">
    <div className="section-heading">
      <div><p className="eyebrow">02 — THE BEAUTIFUL GAME</p><h2 id="pitch-heading">All about <em>the pitch.</em></h2></div>
      <p className="section-note">Practice. Play. Compete.<br/>Then do it all again.</p>
    </div>
    <div className="feature-grid">
      {features.map((feature, index) => <article className="feature-card" key={feature.label}>
        <div className="card-top"><span>{String(index + 1).padStart(2, '0')}</span><span aria-hidden="true">↗</span></div>
        <TacticsBoard feature={feature}/>
        <p className="eyebrow">{feature.label}</p><h3>{feature.title}</h3><p>{feature.description}</p>
      </article>)}
    </div>
  </section>;
}
