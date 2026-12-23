import { WIDTH as W, HEIGHT as H, GROUND, GOAL, CROSSBAR, BALL_RADIUS, type Match, type Player } from './soccer-engine';

const TAU = Math.PI*2;
function oval(ctx: CanvasRenderingContext2D,x:number,y:number,rx:number,ry:number,color:string){
  ctx.fillStyle=color; ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,TAU);ctx.fill();
}
function line(ctx: CanvasRenderingContext2D,x:number,y:number,xx:number,yy:number,color:string,width:number){
  ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(xx,yy);ctx.stroke();
}
function goal(ctx:CanvasRenderingContext2D, left:boolean) {
  ctx.save(); if(!left){ctx.translate(W,0);ctx.scale(-1,1);}
  ctx.fillStyle='#142d2c';ctx.fillRect(19,CROSSBAR,GOAL-19,GROUND-CROSSBAR);
  ctx.strokeStyle='#72958b55';ctx.lineWidth=1;
  for(let x=24;x<GOAL;x+=12){line(ctx,x,CROSSBAR,x,GROUND,'#88ada455',1);}
  for(let y=CROSSBAR;y<GROUND;y+=12){line(ctx,20,y,GOAL,y,'#88ada455',1);}
  line(ctx,20,GROUND,20,CROSSBAR+10,'#95b4a9',4);
  line(ctx,20,CROSSBAR+10,GOAL,CROSSBAR,'#e2f0e5',7);
  line(ctx,GOAL,CROSSBAR,GOAL,GROUND,'#e2f0e5',7);
  ctx.restore();
}
export function stadium(ctx: CanvasRenderingContext2D) {
  const sky=ctx.createLinearGradient(0,0,0,H);sky.addColorStop(0,'#08171b');sky.addColorStop(.55,'#294b46');sky.addColorStop(1,'#102d28');
  ctx.fillStyle=sky;ctx.fillRect(0,0,W,H);
  for(let i=0;i<2;i++){
    const x=i===0?115:W-115;
    const beam=ctx.createRadialGradient(x,30,10,x,30,310);beam.addColorStop(0,'#eaf8d849');beam.addColorStop(1,'#eaf8d800');
    ctx.fillStyle=beam;ctx.fillRect(x-310,0,620,340);
    line(ctx,x,24,x,145,'#7e938f',5);
    ctx.fillStyle='#d4e7d8';ctx.fillRect(x-38,20,76,23);
    ctx.fillStyle='#fcffe9';
    for(let j=0;j<5;j++)ctx.fillRect(x-34+j*15,24,11,15);
  }
  for(let row=0;row<7;row++){
    const y=128+row*31;
    ctx.fillStyle=row%2?'#243e3a':'#1e3533';ctx.fillRect(0,y,W,29);
    for(let col=0;col<64;col++){
      const x=col*15+((row%2)*7);
      const hash=(row*173+col*73+row*col*41)%17;
      oval(ctx,x,y+10,3.3,3.5,['#647974','#738675','#405b58','#c3d2a8','#8b9b92'][hash%5]);
      ctx.fillStyle=hash%6===0?'#e7b548':'#49635d';ctx.fillRect(x-4,y+15,8,9);
    }
    line(ctx,0,y+28,W,y+28,'#101e21',2);
  }
  ctx.fillStyle='#152c2a';ctx.fillRect(0,353,W,48);
  ctx.font='bold 18px Arial';ctx.textAlign='center';ctx.fillStyle='#e7b548';
  ctx.fillText("ROME'S WORLD  ⚡  PLAY WITH HEART",W/2,383);
  const turf=ctx.createLinearGradient(0,401,0,H);turf.addColorStop(0,'#4e8c55');turf.addColorStop(.47,'#2e6c47');turf.addColorStop(1,'#153b30');
  ctx.fillStyle=turf;ctx.fillRect(0,401,W,H-401);
  for(let i=0;i<12;i++){ctx.fillStyle=i%2?'#e4f2c50c':'#143b1f16';ctx.fillRect(i*80,401,80,H-401);}
  ctx.strokeStyle='#c5e8ba90';ctx.lineWidth=2;ctx.strokeRect(GOAL+25,417,W-2*(GOAL+25),83);
  line(ctx,W/2,417,W/2,500,'#d1e9b993',2);
  ctx.strokeStyle='#d1e9b993';ctx.beginPath();ctx.ellipse(W/2,458,80,32,0,0,TAU);ctx.stroke();
  ctx.strokeRect(GOAL+25,433,100,52);ctx.strokeRect(W-GOAL-125,433,100,52);
  goal(ctx,true);goal(ctx,false);
}
function athlete(ctx:CanvasRenderingContext2D,p:Player,side:number) {
  const color=side===0?'#e7b548':'#92c7f4', dark=side===0?'#a56e1f':'#23577c';
  oval(ctx,p.x,GROUND+3,p.y<GROUND-2?17:30,6,'#071b1580');
  ctx.save();ctx.translate(p.x,p.y);ctx.scale(p.face,1);
  if(p.slide>0){ctx.rotate(-.88);ctx.translate(8,-8);}
  const swing=Math.sin(p.phase)*Math.min(12,Math.abs(p.vx)/24);
  const kicking=p.kick>0;
  // Boots, shorts, kit and oversized original illustrated head.
  line(ctx,-8,-25,-11-swing,-5,'#12292b',13);
  line(ctx,8,-25,kicking?36:11+swing,kicking?-18:-5,'#12292b',13);
  line(ctx,-11-swing,-5,-3-swing,-4,'#f2eee0',9);
  line(ctx,kicking?34:11+swing,kicking?-18:-5,kicking?43:19+swing,kicking?-17:-4,'#f2eee0',9);
  oval(ctx,0,-38,21,24,dark);
  ctx.fillStyle=color;ctx.beginPath();ctx.roundRect(-19,-57,38,34,9);ctx.fill();
  ctx.fillStyle=dark;ctx.fillRect(-18,-30,36,7);
  ctx.font='bold 13px Arial';ctx.textAlign='center';ctx.fillStyle='#102726';ctx.fillText(side===0?'10':'7',0,-39);
  line(ctx,-18,-45,-26,-31,'#d69e72',9);line(ctx,18,-45,25,-34,'#d69e72',9);
  oval(ctx,0,-75,29,31,side===0?'#dca578':'#bd835b');
  oval(ctx,-23,-75,6,9,side===0?'#c38c64':'#a87250');
  ctx.fillStyle=side===0?'#392720':'#162b35';ctx.beginPath();ctx.ellipse(-3,-91,26,15,-.08,Math.PI,TAU);ctx.lineTo(22,-89);ctx.quadraticCurveTo(4,-85,-6,-91);ctx.quadraticCurveTo(-19,-82,-28,-85);ctx.closePath();ctx.fill();
  oval(ctx,8,-78,5.3,7,'#fff7e8');oval(ctx,10,-78,2.3,4,'#142a2b');
  oval(ctx,21,-77,4.4,6,'#fff7e8');oval(ctx,23,-77,2,3.7,'#142a2b');
  ctx.strokeStyle='#754c39';ctx.lineWidth=2;ctx.beginPath();ctx.arc(13,-67,6,0,Math.PI*.75);ctx.stroke();
  if(p.power<=0){ctx.strokeStyle=color+'80';ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,-75,34,-Math.PI,0);ctx.stroke();}
  ctx.restore();
}
export function renderMatch(ctx: CanvasRenderingContext2D,g: Match,bg:HTMLCanvasElement){
  ctx.drawImage(bg,0,0);
  for(let i=0;i<2;i++)athlete(ctx,g.players[i],i);
  const b=g.ball;
  oval(ctx,b.x,GROUND+2,Math.max(7,19-(GROUND-b.y)*.025),4,'#061b1577');
  if(b.glow>0.1){
    const glow=ctx.createRadialGradient(b.x,b.y,3,b.x,b.y,66);glow.addColorStop(0,'#fffac5cc');glow.addColorStop(1,'#e4ed7200');
    ctx.fillStyle=glow;ctx.fillRect(b.x-66,b.y-66,132,132);
    for(let i=1;i<5;i++)oval(ctx,b.x-b.vx*i*.017,b.y-b.vy*i*.017,Math.max(3,15-i*2),Math.max(3,15-i*2),'#e7b54844');
  }
  ctx.save();ctx.translate(b.x,b.y);ctx.rotate(b.spin);
  oval(ctx,0,0,BALL_RADIUS,BALL_RADIUS,'#f7f9e9');
  ctx.strokeStyle='#213b38';ctx.lineWidth=1.2;ctx.stroke();
  for(let j=0;j<6;j++){
    ctx.save();ctx.rotate(j*TAU/5);const offset=j===5?0:12;
    ctx.fillStyle='#213b38';ctx.beginPath();
    for(let i=0;i<5;i++){const a=-Math.PI/2+i*TAU/5,x=offset+Math.cos(a)*5,y=Math.sin(a)*5;if(i)ctx.lineTo(x,y);else ctx.moveTo(x,y);}
    ctx.closePath();ctx.fill();ctx.restore();
  }
  ctx.restore();
  if(g.pause>0){
    ctx.fillStyle='#061a19bc';ctx.fillRect(W/2-174,55,348,83);
    ctx.textAlign='center';ctx.fillStyle='#f3ce73';ctx.font='900 34px Arial';
    ctx.fillText(g.banner==='GOAL!'?'GOAL!':Math.ceil(g.pause).toString(),W/2,100);
    ctx.fillStyle='#f0f6e9';ctx.font='bold 12px Arial';ctx.fillText(g.banner==='GOAL!'?'NEXT KICK OFF':'GET READY',W/2,121);
    if(g.goalFlash>0)for(let i=0;i<32;i++){
      const x=W/2+Math.sin(i*2.4)*(170+(1.5-g.goalFlash)*230),y=45+(i*29)%270+(1.5-g.goalFlash)*85;
      ctx.fillStyle=i%2?'#e7b548':'#92c7f4';ctx.fillRect(x,y,4,8);
    }
  }
}
