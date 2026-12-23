'use client';

import { useEffect, useRef, useState } from 'react';
import { WIDTH, HEIGHT, POWER_RECHARGE, newMatch, emptyInput, step, duel, type Choice, type Difficulty, type Input } from './soccer-engine';
import { stadium, renderMatch } from './soccer-art';
import { createGameAudio, playGameSound } from './soccer-audio';

export type GameMode = 'solo' | 'local' | 'tournament';
type Phase = 'ready' | 'running' | 'paused' | 'finished';
type Key = keyof Input;
const choices: Choice[] = ['rock', 'paper', 'scissors'];
const randomChoice = (): Choice => choices[Math.floor(Math.random()*choices.length)];
const keyMap: Record<string, [number, Key]> = {
  arrowleft:[0,'left'], arrowright:[0,'right'], arrowup:[0,'jump'], arrowdown:[0,'slide'], a:[0,'kick'], s:[0,'power'],
  j:[1,'left'], l:[1,'right'], i:[1,'jump'], k:[1,'slide'], f:[1,'kick'], g:[1,'power'],
};
const levels: Difficulty[] = ['rookie','pro','elite'];
const labels: Record<Choice,string> = {rock:'✊ Rock',paper:'✋ Paper',scissors:'✌ Scissors'};
const actionLabels: Record<Key,string> = {left:'←',right:'→',jump:'↑ Jump',slide:'↓ Slide',kick:'Kick',power:'Power'};
const directions: Key[] = ['left','right','jump','slide'];
const shots: Key[] = ['kick','power'];
const snapshot = (g: ReturnType<typeof newMatch>)=>({score:[...g.score],time:Math.ceil(g.time),banner:g.banner,power:g.players.map(p=>p.power),done:g.done});
export default function HeadSoccer({ mode, onExit }: {mode:GameMode;onExit:()=>void}) {
  const section = useRef<HTMLElement>(null);
  const playArea = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [expanded,setExpanded] = useState(false);
  const expandedRef = useRef(false);
  const nativeFullscreen = useRef(false);
  // The ready screen uses a deterministic placeholder; start() creates a randomized match.
  const match = useRef(newMatch(()=>0));
  const keys = useRef<[Input,Input]>([emptyInput(),emptyInput()]);
  const touch = useRef<[Input,Input]>([emptyInput(),emptyInput()]);
  const touchPulse = useRef<[Input,Input]>([emptyInput(),emptyInput()]);
  const phaseRef = useRef<Phase>('ready');
  const [phase,setPhase] = useState<Phase>('ready');
  const [state,setState] = useState(()=>snapshot(newMatch(()=>0)));
  const [difficulty,setDifficulty] = useState<Difficulty>('pro');
  const [round,setRound] = useState(0);
  const [first,setFirst] = useState<Choice|null>(null);
  const [second,setSecond] = useState<Choice|null>(null);
  const [handoff,setHandoff] = useState(false);
  const [soundStatus,setSoundStatus] = useState<'off'|'starting'|'on'|'blocked'>('off');
  const soundEnabled = useRef(false);
  const audioRequest = useRef(0);
  const audioRef = useRef<AudioContext|null>(null);
  const solo = mode!=='local';
  const activeLevel = mode==='tournament'?levels[round]:difficulty;
  const rightName = !solo?'PLAYER 2':('CPU · '+activeLevel.toUpperCase());
  const changePhase = (value:Phase) => {phaseRef.current=value;setPhase(value);};
  const setGameView = (value:boolean) => {expandedRef.current=value;setExpanded(value);};
  const toggleFullscreen = async () => {
    const area=playArea.current;
    if(!area) return;
    if(expandedRef.current) {
      setGameView(false);
      if(document.fullscreenElement===area) {
        try {await document.exitFullscreen();} catch { /* the in-page view still exits */ }
      }
      area.scrollIntoView({block:'start'});
    } else {
      // CSS expansion always works, including iPhone Safari without element fullscreen.
      setGameView(true);
      if(area.requestFullscreen && document.fullscreenEnabled) {
        try {
          await area.requestFullscreen();
          if(!expandedRef.current && document.fullscreenElement===area) await document.exitFullscreen();
        } catch { /* keep the in-page fullscreen fallback */ }
      }
    }
    if(phaseRef.current==='running') canvas.current?.focus({preventScroll:true});
  };
  useEffect(()=>{
    const onFullscreenChange=()=>{
      if(document.fullscreenElement===playArea.current) nativeFullscreen.current=true;
      else if(nativeFullscreen.current) {
        nativeFullscreen.current=false;
        expandedRef.current=false;
        setExpanded(false);
      }
    };
    document.addEventListener('fullscreenchange',onFullscreenChange);
    return()=>document.removeEventListener('fullscreenchange',onFullscreenChange);
  },[]);
  useEffect(()=>{
    if(!expanded) return;
    const previousBody=document.body.style.overflow;
    const previousRoot=document.documentElement.style.overflow;
    document.body.style.overflow='hidden';
    document.documentElement.style.overflow='hidden';
    const exitFallback=(event:KeyboardEvent)=>{
      if(event.key==='Escape' && !document.fullscreenElement) {
        expandedRef.current=false;
        setExpanded(false);
      }
    };
    window.addEventListener('keydown',exitFallback);
    return()=>{
      window.removeEventListener('keydown',exitFallback);
      document.body.style.overflow=previousBody;
      document.documentElement.style.overflow=previousRoot;
    };
  },[expanded]);
  const selectDifficulty = (next: Difficulty) => {
    setDifficulty(next);
    match.current.think = 0;
    match.current.ai = emptyInput();
    if(phaseRef.current==='running') {
      keys.current = [emptyInput(),emptyInput()];
      canvas.current?.focus({preventScroll:true});
    }
  };
  const resumeAudio = () => {
    const audio = audioRef.current;
    if(soundEnabled.current && audio && audio.state!=='running') {
      const request = audioRequest.current;
      void audio.resume().then(()=>{
        if(audio.state!=='running') throw new Error('Audio is not running');
      }).catch(()=>{
        if(request===audioRequest.current && soundEnabled.current) {
          soundEnabled.current=false;
          setSoundStatus('blocked');
        }
      });
    }
  };
  const start = () => {
    match.current=newMatch();setState(snapshot(match.current));setFirst(null);setSecond(null);setHandoff(false);
    keys.current=[emptyInput(),emptyInput()];touch.current=[emptyInput(),emptyInput()];touchPulse.current=[emptyInput(),emptyInput()];
    changePhase('running');
    if(!expandedRef.current && window.matchMedia('(pointer: coarse), (max-width: 760px)').matches) {
      playArea.current?.scrollIntoView({block:'start',behavior:'auto'});
    }
    canvas.current?.focus({preventScroll:true});
    resumeAudio();
  };
  const toggleSound = async () => {
    const request = ++audioRequest.current;
    if(soundEnabled.current || soundStatus==='starting') {
      soundEnabled.current = false;
      setSoundStatus('off');
      if(audioRef.current?.state==='running') void audioRef.current.suspend().catch(()=>{});
      if(phaseRef.current==='running')canvas.current?.focus({preventScroll:true});
      return;
    }
    setSoundStatus('starting');
    try {
      if(!audioRef.current || audioRef.current.state==='closed') audioRef.current = createGameAudio();
      const audio = audioRef.current;
      // Context creation and resume happen directly inside a user gesture.
      const resumed = audio.resume();
      let timeout: ReturnType<typeof setTimeout> | undefined;
      try {
        await Promise.race([resumed,new Promise<never>((_,reject)=>{timeout=setTimeout(()=>reject(new Error('Audio unavailable')),1800);})]);
      } finally {if(timeout!==undefined) clearTimeout(timeout);}
      if (request !== audioRequest.current) return;
      if (audio.state!=='running') throw new Error('Audio is not running');
      soundEnabled.current = true;
      playGameSound(audio,'enabled');
      setSoundStatus('on');
      if(phaseRef.current==='running')canvas.current?.focus({preventScroll:true});
    } catch {
      if(request===audioRequest.current) {
        soundEnabled.current = false;
        setSoundStatus('blocked');
      }
    }
  };
  useEffect(()=>{section.current?.scrollIntoView({behavior:'smooth',block:'start'});},[]);
  useEffect(()=>{
    const clear = () => {keys.current=[emptyInput(),emptyInput()];touch.current=[emptyInput(),emptyInput()];touchPulse.current=[emptyInput(),emptyInput()];};
    function pause() {clear();if(phaseRef.current==='running'){phaseRef.current='paused';setPhase('paused');}}
    function keydown(e:KeyboardEvent) {
      if (e.altKey||e.metaKey||e.ctrlKey) return;
      if(e.target instanceof HTMLElement && (e.target.matches('select,input,textarea') || e.target.isContentEditable)) return;
      if (e.key==='Escape'&&phaseRef.current==='running') {pause();return;}
      if (phaseRef.current!=='running') return;
      const binding=keyMap[e.key.toLowerCase()];
      if (!binding || (binding[0]===1&&solo)) return;
      e.preventDefault();
      keys.current[binding[0]][binding[1]]=true;
    }
    function keyup(e:KeyboardEvent) {
      const binding=keyMap[e.key.toLowerCase()];
      if(binding) keys.current[binding[0]][binding[1]]=false;
    }
    const visibility=()=>{if(document.hidden)pause();};
    window.addEventListener('keydown',keydown);window.addEventListener('keyup',keyup);window.addEventListener('blur',pause);
    document.addEventListener('visibilitychange',visibility);
    return()=>{window.removeEventListener('keydown',keydown);window.removeEventListener('keyup',keyup);window.removeEventListener('blur',pause);document.removeEventListener('visibilitychange',visibility);};
  },[solo]);
  useEffect(()=>()=>{
    ++audioRequest.current;
    soundEnabled.current=false;
    const audio=audioRef.current;
    audioRef.current=null;
    if(audio && audio.state!=='closed')void audio.close().catch(()=>{});
  },[]);
  useEffect(()=>{
    const ctx=canvas.current?.getContext('2d');if(!ctx)return;
    const bg=document.createElement('canvas');bg.width=WIDTH;bg.height=HEIGHT;
    const bgCtx=bg.getContext('2d');if(!bgCtx)return;stadium(bgCtx);
    let raf=0,last=0,acc=0,lastUi=0;
    const frame=(now:number)=>{
      const g=match.current;
      const delta=Math.min(.12,(now-(last||now))/1000);last=now;
      if(phaseRef.current==='running'){
        const input=keys.current.map((k,i)=>{
          const t=touch.current[i], pulse=touchPulse.current[i];
          return {left:k.left||t.left,right:k.right||t.right,jump:k.jump||t.jump||pulse.jump,slide:k.slide||t.slide||pulse.slide,kick:k.kick||t.kick||pulse.kick,power:k.power||t.power||pulse.power};
        }) as [Input,Input];
        acc+=delta;
        if(acc>=1/120) touchPulse.current=[emptyInput(),emptyInput()];
        while(acc>=1/120){step(g,input,1/120,solo,activeLevel);acc-=1/120;}
        const events = g.events.splice(0);
        if(soundEnabled.current && audioRef.current?.state==='running') {
          // Merge identical events in a frame to avoid overlapping identical notes.
          for(const event of new Set(events)) playGameSound(audioRef.current,event);
        }
        if(now-lastUi>80||g.done){setState(snapshot(g));lastUi=now;}
        if(g.done){phaseRef.current='finished';setPhase('finished');}
      }else{acc=0;}
      renderMatch(ctx,g,bg);raf=requestAnimationFrame(frame);
    };
    raf=requestAnimationFrame(frame);return()=>cancelAnimationFrame(raf);
  },[solo,activeLevel]);
  const tied=state.score[0]===state.score[1];
  const winner=tied?(first&&second?duel(first,second):null):state.score[0]>state.score[1]?1:2;
  const pick=(choice:Choice)=>{
    if(!first){setFirst(choice);if(solo)setSecond(randomChoice());else setHandoff(true);}
    else if(!second&&!handoff&&!solo)setSecond(choice);
  };
  const resetDuel=()=>{setFirst(null);setSecond(null);setHandoff(false);};
  const title=winner===1?'PLAYER 1 WINS!':winner===2?(solo?'CPU WINS!':'PLAYER 2 WINS!'):winner===0?'SAME PICK!':'IT’S A DRAW.';
  const touchButton=(index:number,action:Key)=><button key={action} type="button"
    aria-label={'Player '+(index+1)+' '+action} className={action==='power'?'arcade-power-button':''}
    disabled={phase!=='running'}
    onPointerDown={e=>{
      e.preventDefault();
      e.currentTarget.setPointerCapture(e.pointerId);
      touch.current[index][action]=true;
      touchPulse.current[index][action]=true;
    }}
    onPointerUp={()=>{touch.current[index][action]=false;}}
    onPointerCancel={()=>{touch.current[index][action]=false;touchPulse.current[index][action]=false;}}
    onLostPointerCapture={()=>{touch.current[index][action]=false;}}
    onContextMenu={e=>e.preventDefault()}>{actionLabels[action]}</button>;
  const touchGroup=(index:number)=><div className="arcade-touch-group" aria-label={'Player '+(index+1)+' touch controls'}>
    {!solo&&<p className="eyebrow">PLAYER {index+1}</p>}
    <div className="touch-directions">{directions.map(action=>touchButton(index,action))}</div>
    <div className="touch-shots">{shots.map(action=>touchButton(index,action))}</div>
  </div>;
  return <section ref={section} className="game-wrap arcade-v2" aria-label="Head Soccer">
    <div className="game-heading"><div><p className="eyebrow">ROME&apos;S ARCADE · {mode==='tournament'?'CUP':solo?'SOLO':'LOCAL 1V1'}</p><h2>HEAD <em>SOCCER.</em></h2><p className="game-desc">Jump, slide, volley and unleash your power shot. Sixty seconds to win.</p></div><button className="exit-button" onClick={onExit}>← BACK TO HOME</button></div>
    <div ref={playArea} className={'arcade-playarea '+(expanded?'is-expanded ':'')+(solo?'is-solo':'is-local')}>
    <div className="arcade-toolbar"><div>{mode==='tournament'?<span className="arcade-round">CUP ROUND {round+1} / 3 · {activeLevel.toUpperCase()}</span>:solo?<label className="difficulty-label">DIFFICULTY <span className="difficulty-select"><select value={difficulty} onChange={e=>selectDifficulty(e.target.value as Difficulty)} aria-label="CPU difficulty"><option value="rookie">Rookie — relaxed</option><option value="pro">Pro — balanced</option><option value="elite">Elite — fast</option></select></span></label>:<span>SHARED KEYBOARD MATCH</span>}</div><div className="arcade-actions"><button type="button" className="fullscreen-toggle" aria-pressed={expanded} onClick={()=>void toggleFullscreen()}><span aria-hidden="true">{expanded?'↙':'⛶'}</span> {expanded?'EXIT FULLSCREEN':'FULLSCREEN'}</button><button type="button" aria-pressed={soundStatus==='on'} className={soundStatus==='on'?'sound-active':''} onClick={()=>void toggleSound()}>{soundStatus==='on'?'SOUND ON':soundStatus==='starting'?'ENABLING…':soundStatus==='blocked'?'RETRY SOUND':'SOUND OFF'}</button>{(phase==='running'||phase==='paused')&&<button onClick={()=>{const running=phase==='running';keys.current=[emptyInput(),emptyInput()];touch.current=[emptyInput(),emptyInput()];touchPulse.current=[emptyInput(),emptyInput()];changePhase(running?'paused':'running');if(!running){resumeAudio();canvas.current?.focus({preventScroll:true});}}}>{phase==='paused'?'RESUME':'PAUSE'}</button>}</div></div>
    {soundStatus==='blocked'&&<p className="arcade-audio-status" role="status">Sound could not start. Click Retry Sound and check your browser or device audio.</p>}
    <div className="game-panel">
      <div className="scorebar"><div className="score-team"><span className="team-dot gold"/>PLAYER 1</div><div className="score-numbers">{state.score[0]} <span>:</span> {state.score[1]}</div><div className="score-team right">{rightName}<span className="team-dot white"/></div></div>
      <div className="arcade-match-info"><div className="power-meter"><span>P1 POWER</span><div role="progressbar" aria-label="Player 1 power charge" aria-valuenow={Math.round(100*(1-state.power[0]/POWER_RECHARGE))}><i style={{width:100*(1-state.power[0]/POWER_RECHARGE)+'%'}}/></div><b>{state.power[0]>0?'CHARGING':'READY'}</b></div><div className="arcade-clock"><strong>{String(state.time).padStart(2,'0')}</strong><span>SEC</span></div><div className="power-meter opponent-meter"><span>{solo?'CPU':'P2'} POWER</span><div role="progressbar" aria-label="Opponent power charge" aria-valuenow={Math.round(100*(1-state.power[1]/POWER_RECHARGE))}><i style={{width:100*(1-state.power[1]/POWER_RECHARGE)+'%'}}/></div><b>{state.power[1]>0?'CHARGING':'READY'}</b></div></div>
      <div className="arena-frame"><canvas className="game-canvas" ref={canvas} width={WIDTH} height={HEIGHT} aria-label="Side-view soccer arena" tabIndex={0}/>
      {phase!=='running'&&<div className="game-overlay"><div className="overlay-card arcade-overlay-card">
        {phase==='ready'?<><p className="eyebrow">{mode==='tournament'?'THREE MATCH CUP':solo?'QUICK MATCH':'LOCAL MATCH'}</p><h3>READY TO PLAY?</h3><p>Score the most goals in 60 seconds. A draw goes to rock, paper, scissors.</p><button className="button button-primary" onClick={start}>KICK OFF →</button></>:phase==='paused'?<><p className="eyebrow">MATCH PAUSED</p><h3>TAKE A BREATHER.</h3><button className="button button-primary" onClick={()=>{changePhase('running');resumeAudio();canvas.current?.focus({preventScroll:true});}}>RESUME MATCH →</button><button className="arcade-text-button" onClick={start}>Restart match</button></>:<>
          <p className="eyebrow">{tied?'TIEBREAKER · ROCK PAPER SCISSORS':'FULL TIME'}</p><h3>{title}</h3>
          {tied&&winner===null?<>{handoff?<><p>Player 1 has locked in their pick. Pass the device to Player 2 without revealing it.</p><button className="button button-primary" onClick={()=>setHandoff(false)}>PLAYER 2 READY →</button></>:<><p>{solo?'Choose your move.':first?'Player 2: choose your move.':'Player 1: choose your move privately.'}</p><div className="rps-buttons">{choices.map(c=><button key={c} onClick={()=>pick(c)}>{labels[c]}</button>)}</div></>}</>:tied?<><p>Player 1: {labels[first!]} · {solo?'CPU':'Player 2'}: {labels[second!]}</p>{winner===0&&<button className="button button-primary" onClick={resetDuel}>DUEL AGAIN →</button>}</>:<p>Final score {state.score[0]} – {state.score[1]}</p>}
          {winner!==null&&winner!==0&&<>{mode==='tournament'&&winner===1&&round<2?<button className="button button-primary" onClick={()=>{setRound(round+1);start();}}>NEXT ROUND →</button>:<><p>{mode==='tournament'&&winner===1?'Cup champion!':mode==='tournament'?'Cup run ended. Try again.':''}</p><button className="button button-primary" onClick={()=>{setRound(0);start();}}>{mode==='tournament'?'NEW CUP':'PLAY AGAIN'} →</button></>}</>}
        </>}
      </div></div>}</div>
    </div>
    <div className="arcade-touch">{touchGroup(0)}{!solo&&touchGroup(1)}</div>
    </div>
    <div className="controls-grid arcade-controls"><div><p className="eyebrow">PLAYER 1</p><div className="key-row"><kbd>←</kbd><kbd>→</kbd><span>RUN</span><kbd>↑</kbd><span>JUMP</span><kbd>↓</kbd><span>SLIDE</span></div><div className="key-row"><kbd>A</kbd><span>SHOOT</span><kbd>S</kbd><span>POWER SHOT</span></div></div>{!solo&&<div><p className="eyebrow">PLAYER 2</p><div className="key-row"><kbd>J</kbd><kbd>L</kbd><span>RUN</span><kbd>I</kbd><span>JUMP</span><kbd>K</kbd><span>SLIDE</span></div><div className="key-row"><kbd>F</kbd><span>SHOOT</span><kbd>G</kbd><span>POWER SHOT</span></div></div>}<p className="arcade-tip">Power shots recharge in 4 seconds. Jump into a high ball to head it over your opponent.</p></div>
  </section>;
}
