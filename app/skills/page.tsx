import type { Metadata } from 'next';
import Link from 'next/link';
import SkillsLibrary from './skills-library';

export const metadata: Metadata = {
  title: "Soccer Skills | Rome's World",
  description: 'Learn soccer skills with animated diagrams, step-by-step coaching cues, practice drills, and selected video tutorials.',
};

export default function SkillsPage() {
  return <main className="skills-page">
    <nav className="nav shell skills-nav">
      <Link className="brand" href="/"><span className="brand-mark">R</span><span>ROME&apos;S WORLD<span className="brand-sub">SOCCER · FAMILY · FUN</span></span></Link>
      <div className="nav-links"><Link href="/#journey">MY TEAMS</Link><Link href="/skills" aria-current="page">SOCCER SKILLS</Link><Link href="/#play">HEAD SOCCER</Link></div>
      <Link className="nav-cta" href="/#play">PLAY A GAME <span>↗</span></Link>
    </nav>
    <header className="skills-hero shell">
      <div>
        <Link className="skills-back" href="/">← ROME&apos;S WORLD</Link>
        <p className="eyebrow">THE TRAINING GROUND</p>
        <h1>Get better.<br/><em>One skill at a time.</em></h1>
        <p className="body-copy">Watch the movement, learn the technique, and take it to the pitch. Start with the foundations and work your way toward the trickier moves.</p>
      </div>
      <aside className="skills-practice">
        <span className="eyebrow">START HERE</span>
        <h2>Build your basics.</h2>
        <p>First touch, close control, and passing make every other skill easier.</p>
        <a href="#first-touch" className="button button-primary">START WITH FIRST TOUCH <span>↓</span></a>
        <p className="skills-practice-note">Practice in a safe, open area. Ask your coach before attempting advanced moves.</p>
      </aside>
    </header>
    <SkillsLibrary/>
    <footer className="skills-footer shell"><Link href="/" className="brand"><span className="brand-mark">R</span><span>ROME&apos;S WORLD</span></Link><p>Keep learning. Keep playing.</p><Link href="/#play" className="text-link">PLAY HEAD SOCCER <span>↗</span></Link></footer>
  </main>;
}
