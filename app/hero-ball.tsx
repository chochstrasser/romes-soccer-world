'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { ballPanels, rotate, visibleOutline } from './ball-mesh';

const size=480;
const reducedMotion='(prefers-reduced-motion: reduce)';
function subscribeMotion(callback:()=>void) {
  const media=window.matchMedia(reducedMotion);
  media.addEventListener('change',callback);
  return ()=>media.removeEventListener('change',callback);
}
const readMotion=()=>window.matchMedia(reducedMotion).matches;
const serverMotion=()=>true;

function drawBall(ctx:CanvasRenderingContext2D,time:number,mouseX:number,mouseY:number) {
  const cx=size/2, cy=size/2+Math.sin(time*.85)*7, radius=179;
  const yaw=.7+time*.37+mouseX*.22, pitch=-.28+Math.sin(time*.54)*.12+mouseY*.13;
  ctx.clearRect(0,0,size,size);
  // Ground contact shadow follows the floating ball.
  const shadow=ctx.createRadialGradient(cx,432,2,cx,432,122);
  shadow.addColorStop(0,'#000b');shadow.addColorStop(1,'#0000');
  ctx.save();ctx.translate(cx,432);ctx.scale(1,.19);ctx.translate(-cx,-432);
  ctx.fillStyle=shadow;ctx.fillRect(cx-122,310,244,244);ctx.restore();

  ctx.save();ctx.beginPath();ctx.arc(cx,cy,radius,0,Math.PI*2);ctx.clip();
  ctx.fillStyle='#d0bd8e';ctx.fillRect(cx-radius,cy-radius,radius*2,radius*2);
  for(const panel of ballPanels) {
    const outline=visibleOutline(panel.outline.map(v=>rotate(v,yaw,pitch)));
    if(outline.length<3) continue;
    const normal=rotate(panel.normal,yaw,pitch);
    const light=Math.max(0,normal[0]*-.42+normal[1]*.58+normal[2]*.69);
    const shade=.57+.43*light;
    const base=panel.kind==='pentagon'?[35,31,25]:[247,232,195];
    ctx.fillStyle=`rgb(${base.map(c=>Math.round(c*shade)).join(',')})`;
    ctx.beginPath();
    const xy=(p:readonly number[])=>[cx+p[0]*radius,cy-p[1]*radius] as const;
    for(let i=0;i<=outline.length;i++) {
      const p=outline[i%outline.length],previous=outline[(i+outline.length-1)%outline.length];
      const [x,y]=xy(p);
      if(i===0)ctx.moveTo(x,y);
      else if(Math.abs(previous[2])<1e-8&&Math.abs(p[2])<1e-8) {
        const a=Math.atan2(-previous[1],previous[0]),b=Math.atan2(-p[1],p[0]);
        const delta=Math.atan2(Math.sin(b-a),Math.cos(b-a));
        ctx.arc(cx,cy,radius,a,a+delta,delta<0);
      } else ctx.lineTo(x,y);
    }
    ctx.closePath();ctx.fill();
    ctx.strokeStyle=panel.kind==='pentagon'?'#a58a50':'#806c46';
    ctx.lineWidth=1.8;ctx.stroke();
  }
  // One soft sphere-wide light pass ties every panel together.
  const reflection=ctx.createRadialGradient(cx-radius*.46,cy-radius*.55,radius*.025,cx,cy,radius*1.12);
  reflection.addColorStop(0,'rgba(255,249,218,.35)');reflection.addColorStop(.48,'rgba(255,244,204,.04)');reflection.addColorStop(.76,'rgba(12,10,6,.13)');reflection.addColorStop(1,'rgba(0,0,0,.6)');
  ctx.fillStyle=reflection;ctx.fillRect(cx-radius,cy-radius,radius*2,radius*2);
  ctx.restore();
  ctx.beginPath();ctx.arc(cx,cy,radius,0,Math.PI*2);ctx.strokeStyle='rgba(231,181,72,.45)';ctx.lineWidth=1.4;ctx.stroke();
}

export default function HeroBall() {
  const canvas=useRef<HTMLCanvasElement>(null);
  const elapsed=useRef(0);
  const reduced=useSyncExternalStore(subscribeMotion,readMotion,serverMotion);
  const [override,setOverride]=useState<boolean|null>(null);
  const playing=override??!reduced;

  useEffect(()=>{
    const node=canvas.current,ctx=node?.getContext('2d');
    if(!node||!ctx)return;
    let frame=0,last=0,visible=true,mouseX=0,mouseY=0,targetX=0,targetY=0;
    const render=()=>drawBall(ctx,elapsed.current,mouseX,mouseY);
    const schedule=()=>{
      if(!frame&&playing&&visible&&!document.hidden)frame=requestAnimationFrame(tick);
    };
    function tick(now:number) {
      frame=0;
      if(!playing||!visible||document.hidden){last=0;return;}
      if(!last)last=now;
      // Cap render rate and avoid jumping ahead when a tab is restored.
      if(now-last>=32) {
        elapsed.current+=Math.min(.1,(now-last)/1000);last=now;
        mouseX+=(targetX-mouseX)*.08;mouseY+=(targetY-mouseY)*.08;
        render();
      }
      schedule();
    }
    const stop=()=>{cancelAnimationFrame(frame);frame=0;last=0;};
    const visibilityChange=()=>{if(document.hidden)stop();else schedule();};
    const observer=typeof IntersectionObserver==='undefined'?null:new IntersectionObserver(([entry])=>{
      visible=entry.isIntersecting;
      if(visible)schedule();else stop();
    },{threshold:.05});
    observer?.observe(node);
    const move=(event:PointerEvent)=>{
      if(event.pointerType==='touch')return;
      const rect=node.getBoundingClientRect();
      targetX=(event.clientX-rect.left)/rect.width*2-1;
      targetY=(event.clientY-rect.top)/rect.height*2-1;
    };
    const leave=()=>{targetX=targetY=0;};
    node.addEventListener('pointermove',move);
    node.addEventListener('pointerleave',leave);
    document.addEventListener('visibilitychange',visibilityChange);
    render();schedule();
    return ()=>{
      stop();observer?.disconnect();
      node.removeEventListener('pointermove',move);
      node.removeEventListener('pointerleave',leave);
      document.removeEventListener('visibilitychange',visibilityChange);
    };
  },[playing]);

  return <div className="hero-ball-stage" data-motion={playing?'playing':'paused'}>
    <div className="scene-ring scene-ring-outer" aria-hidden="true"/>
    <div className="scene-ring scene-ring-inner" aria-hidden="true"/>
    <canvas ref={canvas} width={size} height={size} className="hero-ball-canvas" aria-hidden="true"/>
    <span className="scene-label" aria-hidden="true"><i/> MATCH BALL / 3D</span>
    <button className="scene-motion" type="button" aria-label={playing?'Pause 3D animation':'Play 3D animation'} onClick={()=>setOverride(!playing)}><span aria-hidden="true">{playing?'||':'>'}</span> {playing?'PAUSE':'PLAY'} MOTION</button>
  </div>;
}
