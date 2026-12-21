import test from 'node:test';
import assert from 'node:assert/strict';
import {newMatch, step, emptyInput, duel, GROUND, GOAL, WIDTH, CROSSBAR, POWER_RECHARGE} from '../app/soccer-engine.ts';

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
  const g=newMatch();g.pause=0;const start=g.players[1].x;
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
