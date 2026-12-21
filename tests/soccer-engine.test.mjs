import test from 'node:test';
import assert from 'node:assert/strict';
import {newMatch, step, emptyInput, duel, chooseKickoff, GROUND, GOAL, WIDTH, CROSSBAR, POWER_RECHARGE} from '../app/soccer-engine.ts';

const idle=()=>[emptyInput(),emptyInput()];
const frame=(g,controls=idle(),n=1,solo=false)=>{for(let i=0;i<n;i++)step(g,controls,1/120,solo,'pro');};
test('kickoff holds play clock, then clock runs for exactly 60 playing seconds',()=>{
  const g=newMatch();frame(g,idle(),100);assert.equal(g.time,60);
  g.pause=0;g.players[0].x=140;g.players[1].x=WIDTH-140;frame(g,idle(),7201);
  assert.equal(g.time,0);assert.equal(g.done,true);
});
test('arrows move, jump is gravity-based, and slide accelerates',()=>{
  const g=newMatch();g.pause=0;const x=g.players[0].x;
  frame(g,[{...emptyInput(),right:true},emptyInput()],35);assert.ok(g.players[0].x>x+25);
  frame(g,[{...emptyInput(),jump:true},emptyInput()],20);assert.ok(g.players[0].y<GROUND-40);
  frame(g,idle(),150);assert.equal(g.players[0].y,GROUND);
  frame(g,[{...emptyInput(),slide:true},emptyInput()]);assert.ok(g.players[0].slide>0);
});
test('normal and power kicks send ball forward; power has a cooldown',()=>{
  for(const power of [false,true]){
    const g=newMatch();g.pause=0;g.ball={...g.ball,x:g.players[0].x+55,y:GROUND-30};
    frame(g,[{...emptyInput(),kick:!power,power},emptyInput()]);
    assert.ok(g.ball.vx>(power?800:450));assert.ok(g.ball.vy<0);
    assert.equal(g.players[0].power,power?POWER_RECHARGE:0);
  }
});
test('both goal mouths score exactly once and reset kickoff',()=>{
  for(const right of [false,true]){
    const g=newMatch();g.pause=0;g.ball={...g.ball,x:right?WIDTH-GOAL+20:GOAL-20,y:GROUND-18,vx:right?300:-300};
    frame(g);assert.deepEqual(g.score,right?[1,0]:[0,1]);
    assert.equal(g.ball.x,WIDTH/2);assert.ok(g.pause>0);
    frame(g,idle(),20);assert.deepEqual(g.score,right?[1,0]:[0,1]);
  }
});
test('high shots rebound instead of counting as goals',()=>{
  const g=newMatch();g.pause=0;g.ball={...g.ball,x:WIDTH-GOAL+20,y:CROSSBAR-50,vx:300};
  frame(g);assert.deepEqual(g.score,[0,0]);assert.ok(g.ball.vx<0);
});
test('computer opponent moves and match state stays finite',()=>{
  const g=newMatch(()=>0);g.pause=0;const start=g.players[1].x;
  frame(g,idle(),60,true);assert.notEqual(g.players[1].x,start);
  frame(g,idle(),20000,true);assert.ok(g.done);
  for(const value of [g.ball.x,g.ball.y,g.ball.vx,g.ball.vy])assert.ok(Number.isFinite(value));
});
test('all rock paper scissors outcomes',()=>{
  const c=['rock','paper','scissors'];for(const a of c)for(const b of c){
    if(a===b)assert.equal(duel(a,b),0);else assert.equal(duel(a,b)+duel(b,a),3);
  }
  assert.equal(duel('rock','scissors'),1);assert.equal(duel('paper','rock'),1);assert.equal(duel('scissors','paper'),1);
});

test('CPU levels have measurably different running speeds and reaction times',()=>{
  const levels=['rookie','pro','elite'];
  const speeds=[],react=[];
  for(const difficulty of levels){
    const g=newMatch();g.pause=0;g.kickoffElapsed=2;g.players[1].x=740;
    g.ball={...g.ball,x:540,y:205,vx:0,vy:0};
    step(g,idle(),1/120,true,difficulty);react.push(g.think);
    for(let i=0;i<34;i++)step(g,idle(),1/120,true,difficulty);
    speeds.push(Math.abs(g.players[1].vx));
  }
  assert.ok(speeds[0]<speeds[1] && speeds[1]<speeds[2],JSON.stringify(speeds));
  assert.ok(react[0]>react[1] && react[1]>react[2],JSON.stringify(react));
});
test('Rookie cannot power shoot, while Elite uses a power shot',()=>{
  for(const difficulty of ['rookie','elite']){
    const g=newMatch();g.pause=0;g.kickoffElapsed=2;g.players[0].x=120;
    g.ball={...g.ball,x:g.players[1].x-58,y:GROUND-30,vx:0,vy:0};
    step(g,idle(),1/120,true,difficulty);
    assert.ok(g.ball.vx<0);
    assert.ok(g.events.includes(difficulty==='elite'?'power':'kick'));
    assert.equal(g.players[1].power,difficulty==='elite'?POWER_RECHARGE:0);
  }
});
test('match emits audio events on kickoff, successful actions, goals and full time',()=>{
  const g=newMatch();g.pause=.005;
  frame(g);assert.deepEqual(g.events.splice(0),['kickoff']);
  frame(g,[{...emptyInput(),jump:true},emptyInput()]);
  assert.ok(g.events.splice(0).includes('jump'));
  g.players[0].y=GROUND;g.players[0].vy=0;
  frame(g,[{...emptyInput(),slide:true},emptyInput()]);
  assert.ok(g.events.splice(0).includes('slide'));
  g.players[0].slide=0;g.players[0].kick=0;g.ball={...g.ball,x:g.players[0].x+60,y:GROUND-30};
  frame(g,[{...emptyInput(),kick:true},emptyInput()]);assert.ok(g.events.splice(0).includes('kick'));
  g.players[0].kick=0;g.ball={...g.ball,x:g.players[0].x+60,y:GROUND-30};
  frame(g,[{...emptyInput(),power:true},emptyInput()]);assert.ok(g.events.splice(0).includes('power'));
  g.ball={...g.ball,x:WIDTH-GOAL+20,y:GROUND-18,vx:300};
  frame(g);assert.ok(g.events.splice(0).includes('goal'));
  g.pause=0;g.time=.005;
  frame(g);assert.deepEqual(g.events.splice(0),['fulltime']);
});

test('opening tactics are varied and never repeat on consecutive kickoffs',()=>{
  const styles=[.01,.26,.51,.76].map(n=>chooseKickoff(()=>n).style);
  assert.equal(new Set(styles).size,4);
  for(const style of styles)for(const n of [.01,.26,.51,.76]){
    assert.notEqual(chooseKickoff(()=>n,style).style,style);
  }
  const g=newMatch(()=>0);const prior=g.kickoff.style;g.pause=0;
  g.ball={...g.ball,x:WIDTH-GOAL+20,y:GROUND-18,vx:300};
  step(g,idle(),1/120,true,'pro',()=>0);
  assert.notEqual(g.kickoff.style,prior);
  assert.equal(g.kickoffElapsed,0);
});
test('different CPU kickoff plans produce different actual opening movements',()=>{
  const positions=[];
  for(const seed of [.01,.26,.51]){
    const g=newMatch(()=>seed);g.pause=0;
    for(let i=0;i<32;i++)step(g,idle(),1/120,true,'pro');
    positions.push(g.players[1].x);
  }
  assert.ok(positions[0]<675,JSON.stringify(positions)); // charge the ball
  assert.ok(Math.abs(positions[1]-675)<1,JSON.stringify(positions)); // wait
  assert.ok(positions[2]>675,JSON.stringify(positions)); // feint backward
});
test('randomized plans never alter the symmetric local two-player kickoff',()=>{
  const a=newMatch(()=>.01),b=newMatch(()=>.76);
  a.pause=b.pause=0;
  for(let i=0;i<120;i++){step(a,idle(),1/120,false,'pro');step(b,idle(),1/120,false,'pro');}
  assert.deepEqual(a.players,b.players);assert.deepEqual(a.ball,b.ball);
});
test('Pro and Elite defeat a motionless player across varied kickoff seeds',()=>{
  for(const difficulty of ['pro','elite'])for(const seed of [.01,.26,.51,.76]){
    const random=()=>seed,g=newMatch(random);
    for(let i=0;i<24000&&!g.done;i++)step(g,idle(),1/120,true,difficulty,random);
    assert.ok(g.done);
    assert.ok(g.score[1]>g.score[0],difficulty+' '+seed+' '+g.score);
  }
});
