import test from 'node:test';
import assert from 'node:assert/strict';
import { playGameSound } from '../app/soccer-audio.ts';

const mockAudio = (state='running') => {
  const tones = [];
  const param = {setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){}};
  const context = {
    state,currentTime:1,destination:{},
    createOscillator(){return {
      frequency:param,connect(){},disconnect(){},start(at){tones.push(at);},stop(){}
    };},
    createGain(){return {gain:param,connect(){},disconnect(){}};},
  };
  return {context,tones};
};
test('sound toggle confirmation and every game event create an audible oscillator',()=>{
  for(const sound of ['enabled','kickoff','jump','slide','kick','power','goal','fulltime']){
    const {context,tones}=mockAudio();
    playGameSound(context,sound);
    assert.ok(tones.length>0,sound);
  }
});
test('suspended audio never schedules notes',()=>{
  const {context,tones}=mockAudio('suspended');
  playGameSound(context,'enabled');
  assert.equal(tones.length,0);
});
