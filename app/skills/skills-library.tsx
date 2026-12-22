'use client';

import Image from 'next/image';
import { useState } from 'react';
import { categories, skills, type Skill, type SkillCategory } from './skills-data';

type Filter = 'All skills' | SkillCategory;

function SkillCard({ skill }: {skill: Skill}) {
  const [playing, setPlaying] = useState(false);
  return <article id={skill.id} className="skill-card">
    <div className="skill-card-heading">
      <span className="skill-category">{skill.category}</span>
      <span className={'skill-level level-'+skill.level.toLowerCase()}>{skill.coachOnly?'Coach-led advanced':skill.level}</span>
    </div>
    <h3>{skill.title}</h3>
    <p className="skill-summary">{skill.summary}</p>
    <div className="skill-demo">
      <Image src={'/skills/'+skill.id+(playing?'.gif':'.png')} alt={skill.demoAlt} width={520} height={292} unoptimized />
      <button className="skill-demo-toggle" type="button" aria-label={(playing?'Stop':'Play')+' demonstration of '+skill.title} aria-pressed={playing} onClick={()=>setPlaying(!playing)}><span aria-hidden="true">{playing?'❚❚':'▶'}</span> {playing?'Stop animation':'Play animation'}</button>
    </div>
    <div className="skill-card-content">
      <h4>{skill.coachOnly?'Safe progression':'How to do it'}</h4>
      <ol>{skill.steps.map(step=><li key={step}>{step}</li>)}</ol>
      <div className="skill-drill">
        <h4>Practice drill</h4><p>{skill.drill}</p>
      </div>
      <div className={'skill-tip '+(skill.coachOnly?'skill-safety':'')}>
        <strong>{skill.coachOnly?'Safety first':'Coaching tip'}</strong>
        <p>{skill.tip}{skill.coachOnly&&<> <a href="https://www.theifab.com/laws/latest/fouls-and-misconduct/" target="_blank" rel="noopener noreferrer">Read Law 12 ↗</a></>}</p>
      </div>
    </div>
    <a className="skill-video-link" href={'https://www.youtube.com/watch?v='+skill.video.id} target="_blank" rel="noopener noreferrer">
      <span className="skill-youtube-icon" aria-hidden="true">▶</span><span><strong>{skill.video.title}</strong><small>{skill.video.creator} · YouTube</small></span><span className="skill-video-arrow" aria-hidden="true">↗</span>
    </a>
  </article>;
}

export default function SkillsLibrary() {
  const [filter,setFilter] = useState<Filter>('All skills');
  const [search,setSearch] = useState('');
  const filtered=skills.filter(skill=>(filter==='All skills'||skill.category===filter) && (skill.title+' '+skill.category+' '+skill.summary+' '+skill.level).toLowerCase().includes(search.trim().toLowerCase()));
  const filters: Filter[]=['All skills',...categories];
  return <section className="skills-library shell" aria-labelledby="skills-heading">
    <div className="skills-library-head">
      <div><h2 id="skills-heading">Skill library</h2><p>Choose a skill and practice at your own pace.</p></div>
      <div className="skills-search"><label htmlFor="skills-search">Find a skill</label><input type="search" id="skills-search" placeholder="Search skills…" value={search} onChange={e=>setSearch(e.target.value)}/></div>
    </div>
    <div className="skills-filter-row"><div className="skills-filters" aria-label="Filter by soccer skill category">{filters.map(item=><button key={item} type="button" aria-pressed={filter===item} className={filter===item?'selected':''} onClick={()=>setFilter(item)}>{item}</button>)}</div><span role="status" className="skills-count">{filtered.length} {filtered.length===1?'skill':'skills'}</span></div>
    {filtered.length>0?<div className="skill-grid">{filtered.map(skill=><SkillCard key={skill.id} skill={skill}/>)}</div>:<div className="skills-empty"><h3>No matching skills</h3><p>Try another search or clear the filters.</p><button type="button" className="button button-primary" onClick={()=>{setFilter('All skills');setSearch('');}}>SHOW ALL SKILLS</button></div>}
    <p className="skills-source-note">The animations are original illustrated training diagrams. Video links open external tutorials on YouTube; watch advanced techniques with a coach or parent.</p>
  </section>;
}
