import type { MatchEvent } from './soccer-engine';

type Sound = MatchEvent | 'enabled';
type Note = { at: number; from: number; to?: number; length: number; volume: number; wave?: OscillatorType };
const sounds: Record<Sound, Note[]> = {
  enabled: [{at:0,from:523,length:.10,volume:.16},{at:.10,from:784,length:.17,volume:.13}],
  kickoff: [{at:0,from:1200,to:1480,length:.18,volume:.12,wave:'sine'}],
  jump: [{at:0,from:320,to:650,length:.10,volume:.09,wave:'sine'}],
  slide: [{at:0,from:190,to:65,length:.14,volume:.10,wave:'sawtooth'}],
  kick: [{at:0,from:210,to:55,length:.14,volume:.24,wave:'triangle'},{at:0,from:650,to:135,length:.055,volume:.07}],
  power: [{at:0,from:160,to:600,length:.14,volume:.18,wave:'sawtooth'},{at:.08,from:770,to:70,length:.27,volume:.22,wave:'triangle'}],
  goal: [523,659,784,1047].map((from,i)=>({at:i*.10,from,length:i===3?.32:.15,volume:.14,wave:'triangle'})),
  fulltime: [{at:0,from:1050,length:.13,volume:.11},{at:.19,from:1050,to:1450,length:.23,volume:.11}],
};

export function createGameAudio(): AudioContext {
  // Older Safari exposes the prefixed constructor.
  const AudioConstructor = window.AudioContext ?? (window as Window & {webkitAudioContext?: typeof AudioContext}).webkitAudioContext;
  if (!AudioConstructor) throw new Error('Web Audio is unavailable');
  return new AudioConstructor();
}

export function playGameSound(ctx: AudioContext, sound: Sound) {
  if (ctx.state !== 'running') return;
  const now = ctx.currentTime;
  for (const note of sounds[sound]) {
    const start = now + note.at;
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();
    oscillator.type = note.wave ?? 'triangle';
    oscillator.frequency.setValueAtTime(note.from,start);
    if (note.to) oscillator.frequency.exponentialRampToValueAtTime(note.to,start+note.length);
    gain.gain.setValueAtTime(.001,start);
    gain.gain.linearRampToValueAtTime(note.volume,start+.006);
    gain.gain.exponentialRampToValueAtTime(.001,start+note.length);
    oscillator.connect(gain);
    gain.connect(ctx.destination);
    oscillator.onended = () => { oscillator.disconnect(); gain.disconnect(); };
    oscillator.start(start);
    oscillator.stop(start+note.length+.015);
  }
}
