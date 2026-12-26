"use strict";
/* Arcade audio v58 — all sound generated locally with WebAudio.
   No external files, no recordings: dice rattle in a bowl, card shuffle,
   santur/setar-like plucked strings + soft daf rhythm, win jingle.
   Starts only after a user tap. Shared mute/volume for Hokm + Nard. */
(function(){
const KEY="ihk-arcade-audio-v1";
let prefs={muted:false,volume:.7,music:true};
try{Object.assign(prefs,JSON.parse(localStorage.getItem(KEY)||"{}"));}catch(e){}
let ctx=null,master=null,musicGain=null,musicTimer=null,step=0;
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(prefs));}catch(e){}};
function ensure(){
 if(ctx)return ctx;
 const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return null;
 ctx=new AC();master=ctx.createGain();master.connect(ctx.destination);
 musicGain=ctx.createGain();musicGain.gain.value=.16;musicGain.connect(master);
 applyVol();return ctx;
}
function applyVol(){if(master)master.gain.value=prefs.muted?0:prefs.volume;}
function unlock(){const c=ensure();if(c&&c.state==="suspended")c.resume();return c;}
function noiseBuf(dur){const c=ensure();const b=c.createBuffer(1,Math.max(1,c.sampleRate*dur),c.sampleRate);
 const d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;return b;}
function click(t,freq,gain,dur,type){
 const c=ensure();if(!c)return;
 const src=c.createBufferSource();src.buffer=noiseBuf(dur||.05);
 const f=c.createBiquadFilter();f.type=type||"bandpass";f.frequency.value=freq;f.Q.value=6;
 const g=c.createGain();g.gain.setValueAtTime(gain,t);
 g.gain.exponentialRampToValueAtTime(.0001,t+(dur||.05));
 src.connect(f);f.connect(g);g.connect(master);src.start(t);src.stop(t+(dur||.05)+.02);
}
function thump(t,gain,freq){
 const c=ensure();if(!c)return;
 const o=c.createOscillator(),g=c.createGain();o.type="sine";
 o.frequency.setValueAtTime(freq||110,t);
 o.frequency.exponentialRampToValueAtTime(55,t+.16);
 g.gain.setValueAtTime(gain,t);g.gain.exponentialRampToValueAtTime(.0001,t+.2);
 o.connect(g);g.connect(master);o.start(t);o.stop(t+.22);
}
/* Dice rattling inside a bowl, then pouring out: dense ceramic clicks
   while shaking, a tilt whoosh, then a few board bounces that stop. */
function diceRattle(totalMs){
 const c=unlock();if(!c||prefs.muted)return;
 const t0=c.currentTime+.02,shake=(totalMs||1400)*.58/1000;
 for(let t=0;t<shake;t+=.045+Math.random()*.05)
  click(t0+t,1800+Math.random()*2600,.10+Math.random()*.12,.035);
 // bowl tilt / pour
 const src=c.createBufferSource();src.buffer=noiseBuf(.35);
 const f=c.createBiquadFilter();f.type="lowpass";
 f.frequency.setValueAtTime(900,t0+shake);
 f.frequency.exponentialRampToValueAtTime(2600,t0+shake+.3);
 const g=c.createGain();g.gain.setValueAtTime(.0001,t0+shake);
 g.gain.exponentialRampToValueAtTime(.12,t0+shake+.18);
 g.gain.exponentialRampToValueAtTime(.0001,t0+shake+.38);
 src.connect(f);f.connect(g);g.connect(master);src.start(t0+shake);
 // dice tumbling on the board, spacing out, then silence at settle
 let bt=t0+shake+.32,gap=.09;
 for(let i=0;i<7;i++){click(bt,900+Math.random()*900,.16-i*.018,.05,"highpass");
  thump(bt,.05,150);bt+=gap;gap*=1.45;}
}
function shuffle(){
 const c=unlock();if(!c||prefs.muted)return;const t0=c.currentTime+.02;
 for(let i=0;i<14;i++)click(t0+i*.055,2400+Math.random()*1800,.07,.09,"highpass");
 for(let i=0;i<4;i++)thump(t0+.85+i*.16,.06,190); // dealing taps
}
function pluck(t,freq,gain,dest){
 const c=ensure();if(!c)return;
 [1,2,3].forEach((h,i)=>{
  const o=c.createOscillator(),g=c.createGain();
  o.type=i?"sine":"triangle";o.frequency.value=freq*h;
  const a=gain/(i*2.2+1);
  g.gain.setValueAtTime(a,t);g.gain.exponentialRampToValueAtTime(.0001,t+1.1-i*.25);
  o.connect(g);g.connect(dest||musicGain);o.start(t);o.stop(t+1.2);});
 // santur hammer tick
 const src=c.createBufferSource();src.buffer=noiseBuf(.03);
 const f=c.createBiquadFilter();f.type="highpass";f.frequency.value=3200;
 const g=c.createGain();g.gain.setValueAtTime(gain*.5,t);
 g.gain.exponentialRampToValueAtTime(.0001,t+.04);
 src.connect(f);f.connect(g);g.connect(dest||musicGain);src.start(t);
}
function daf(t,strong){
 const c=ensure();if(!c)return;
 const o=c.createOscillator(),g=c.createGain();o.type="sine";
 o.frequency.setValueAtTime(strong?150:210,t);
 o.frequency.exponentialRampToValueAtTime(70,t+.14);
 g.gain.setValueAtTime(strong?.20:.09,t);
 g.gain.exponentialRampToValueAtTime(.0001,t+.18);
 o.connect(g);g.connect(musicGain);o.start(t);o.stop(t+.2);
 if(!strong)click(t,5200,.015,.03,"highpass"); // daf rings
}
/* Subtle loop in a Hijaz-flavoured scale (D Eb F# G A Bb C), santur plucks
   over a soft daf pattern. Quiet by design; stops when muted/music off. */
const SCALE=[293.66,311.13,369.99,392,440,466.16,523.25,587.33];
const MELODY=[0,2,4,3,2,1,2,0,4,5,4,2,3,2,1,0];
function musicStep(){
 if(!ctx||prefs.muted||!prefs.music)return;
 const t=ctx.currentTime+.05,s=step%16;
 if(s%4===0)daf(t,true);else if(s%2===0)daf(t,false);
 if(s%2===0)pluck(t,SCALE[MELODY[s]],.16);
 if(s===8)pluck(t,SCALE[0]/2,.10);
 step++;
}
function startMusic(){
 const c=unlock();if(!c||musicTimer||!prefs.music||prefs.muted)return;
 step=0;musicStep();musicTimer=setInterval(musicStep,430);
}
function stopMusic(){if(musicTimer){clearInterval(musicTimer);musicTimer=null;}}
function winJingle(){
 const c=unlock();if(!c||prefs.muted)return;const t0=c.currentTime+.03;
 [0,2,4,7,4,7].forEach((n,i)=>pluck(t0+i*.17,SCALE[n],.22,master));
 daf(t0,true);daf(t0+.34,false);daf(t0+.68,true);
}
/* Applause + crowd cheer for a won trick: many short claps + rising
   filtered-noise cheer. Generated only, respects shared mute/volume. */
function applauseCheer(){
 const c=unlock();if(!c||prefs.muted)return;const t0=c.currentTime+.02;
 for(let i=0;i<42;i++)click(t0+Math.random()*1.15,1500+Math.random()*2200,.05+Math.random()*.07,.045);
 const src=c.createBufferSource();src.buffer=noiseBuf(1.25);
 const f=c.createBiquadFilter();f.type="bandpass";f.Q.value=.8;
 f.frequency.setValueAtTime(650,t0);f.frequency.exponentialRampToValueAtTime(1250,t0+.55);
 f.frequency.exponentialRampToValueAtTime(800,t0+1.2);
 const g=c.createGain();g.gain.setValueAtTime(.0001,t0);
 g.gain.exponentialRampToValueAtTime(.16,t0+.28);
 g.gain.exponentialRampToValueAtTime(.0001,t0+1.25);
 src.connect(f);f.connect(g);g.connect(master);src.start(t0);
 [0,2,4].forEach((n,i)=>pluck(t0+.12+i*.16,SCALE[n],.14,master));
}
/* Gentle crowd "oh" surprise for a lost trick: soft falling voices,
   no harsh buzzer or penalty sound. */
function crowdOh(){
 const c=unlock();if(!c||prefs.muted)return;const t0=c.currentTime+.02;
 [392,370,349,330].forEach((fq,i)=>{
  const o=c.createOscillator(),g=c.createGain(),f=c.createBiquadFilter();
  o.type="sawtooth";o.frequency.setValueAtTime(fq*1.12,t0+i*.035);
  o.frequency.exponentialRampToValueAtTime(fq*.82,t0+.55);
  f.type="bandpass";f.frequency.value=720;f.Q.value=2.4;
  g.gain.setValueAtTime(.0001,t0+i*.035);
  g.gain.exponentialRampToValueAtTime(.045,t0+.14);
  g.gain.exponentialRampToValueAtTime(.0001,t0+.62);
  o.connect(f);f.connect(g);g.connect(master);o.start(t0+i*.035);o.stop(t0+.68);});
}
function setMuted(m){prefs.muted=!!m;save();applyVol();
 if(prefs.muted)stopMusic();else if(prefs.music)startMusic();}
function setMusic(m){prefs.music=!!m;save();
 if(prefs.music&&!prefs.muted)startMusic();else stopMusic();}
function setVolume(v){prefs.volume=Math.max(0,Math.min(1,v));save();applyVol();}
window.ArcadeAudio={unlock,diceRattle,shuffle,startMusic,stopMusic,winJingle,applauseCheer,crowdOh,
 setMuted,setMusic,setVolume,
 get muted(){return prefs.muted;},get music(){return prefs.music;},
 get volume(){return prefs.volume;}};
})();
