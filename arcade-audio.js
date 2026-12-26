"use strict";
/* Arcade audio v88 — all sound generated locally with WebAudio.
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
/* German voice praise via device TTS; shared mute/volume respected.
   No recording: the phone voice says e.g. "Krass! Super!" or "Oh!". */
function ding(){
 const c=unlock();if(!c||prefs.muted)return;const t0=c.currentTime+.02;
 [1318.5,1975.5].forEach((fq,i)=>{const o=c.createOscillator(),g=c.createGain();
  o.type="sine";o.frequency.value=fq;
  g.gain.setValueAtTime(.12/(i+1),t0);g.gain.exponentialRampToValueAtTime(.0001,t0+.55);
  o.connect(g);g.connect(master);o.start(t0);o.stop(t0+.6);});
}
/* Adaptive music ducking: Iranian music drops to 20% under German TTS/question. */
let duckTimer=null;
function duckMusic(on){
 const c=ensure();if(!c||!musicGain)return;
 const target=on?.032:.16; /* 20% of .16 */
 try{musicGain.gain.cancelScheduledValues(c.currentTime);
  musicGain.gain.linearRampToValueAtTime(target,c.currentTime+.25);}catch(e){musicGain.gain.value=target;}
 clearTimeout(duckTimer);
 if(on)duckTimer=setTimeout(()=>duckMusic(false),4000);
}
function speakPraise(text){
 if(prefs.muted||!("speechSynthesis" in window))return;
 duckMusic(true);
 try{
  const u=new SpeechSynthesisUtterance(text);
  u.lang="de-DE";u.rate=.95;u.pitch=1.15;u.volume=Math.max(0,Math.min(1,prefs.volume));
  const v=speechSynthesis.getVoices().find(x=>(x.lang||"").toLowerCase().startsWith("de"));
  if(v)u.voice=v;
  u.onend=()=>duckMusic(false);u.onerror=()=>duckMusic(false);
  speechSynthesis.speak(u);
  setTimeout(()=>duckMusic(false),2200);
 }catch(e){}
}
/* Rotating German praise voice: each star/crown says the next phrase. */
const PRAISES=["Super!","Toll!","Fantastisch!","Krass!","Weiter so!"];
let praiseIdx=0;
function praise(){
 const phrase=PRAISES[praiseIdx%PRAISES.length];praiseIdx++;
 speakPraise(phrase);return phrase;
}
function setMuted(m){prefs.muted=!!m;save();applyVol();
 if(prefs.muted){stopMusic();try{if("speechSynthesis" in window)speechSynthesis.cancel();}catch(e){}}else if(prefs.music)startMusic();}
function setMusic(m){prefs.music=!!m;save();
 if(prefs.music&&!prefs.muted)startMusic();else stopMusic();}
function setVolume(v){prefs.volume=Math.max(0,Math.min(1,v));save();applyVol();}

/* Shared feedback law for ALL games (Hokm has its own local banner/counts):
   RICHTIG/FALSCH big banner + Persian, correct = star flying to scoreboard,
   win/milestone = crown + applause + German TTS "Krass! Super!",
   wrong = minus + gentle crowd "Oh!". Mute/volume + reduced-motion respected.
   Session totals per game + persisted global totals. */
const GF_KEY="ihk-game-feedback-v1";
let gfGlobal={stars:0,crowns:0,minuses:0,correct:0,wrong:0};
try{Object.assign(gfGlobal,JSON.parse(localStorage.getItem(GF_KEY)||"{}"));}catch(e){}
const gfSession={},gfLast={};
const GF_COL_KEY="ihk-game-collections-v1";
let gfCol={correct:[],wrong:[]};
try{const c=JSON.parse(localStorage.getItem(GF_COL_KEY)||"{}");
 gfCol.correct=Array.isArray(c.correct)?c.correct:[];gfCol.wrong=Array.isArray(c.wrong)?c.wrong:[];}catch(e){}
function gfColSave(){try{localStorage.setItem(GF_COL_KEY,JSON.stringify(gfCol));}catch(e){}}
function gfColAdd(scope,ok,item){
 if(!item||!(item.de||item.term))return;
 const entry={game:item.game||scope,term:item.term||"",de:item.de||item.term||"",
  fa:item.fa||"",correctDe:item.correctDe||"",correctFa:item.correctFa||"",
  explainFa:item.explainFa||"",at:new Date().toISOString()};
 const key=e=>e.game+"|"+e.de+"|"+e.correctDe;
 const k=key(entry);
 gfCol.correct=gfCol.correct.filter(e=>key(e)!==k);
 gfCol.wrong=gfCol.wrong.filter(e=>key(e)!==k);
 gfCol[ok?"correct":"wrong"].unshift(entry);
 gfCol.correct=gfCol.correct.slice(0,200);gfCol.wrong=gfCol.wrong.slice(0,200);
 gfColSave();
}
let gfColTab="wrong",gfPractice=null;
function gfColHtml(){
 const list=gfCol[gfColTab];
 const itemHtml=e=>`<div class="gf-col-item ${gfColTab==="wrong"?"gf-akte":""}">${e.erledigt?'<span class="gf-stamp">ERLEDIGT ✓</span>':""}
  <small>${gfEsc(e.game)}${e.term?" · "+gfEsc(e.term):""}</small>
  <p dir="ltr"><b>${gfEsc(e.de)}</b></p>${e.fa?`<p>${gfEsc(e.fa)}</p>`:""}
  ${e.correctDe?`<p>✅ جواب درست: <span dir="ltr">${gfEsc(e.correctDe)}</span></p>`:""}
  ${e.correctFa?`<p>${gfEsc(e.correctFa)}</p>`:""}
  ${e.explainFa?`<p>📖 ${gfEsc(e.explainFa)}</p>`:""}</div>`;
 let body;
 if(gfPractice){
  const e=gfCol.wrong[gfPractice.i];
  body=e?`<div class="gf-col-item"><small>🎯 تمرین غلط ${gfPractice.i+1} از ${gfCol.wrong.length} · ${gfEsc(e.game)} · تسلط ${e.reviews||0}/۳ مرور درست جدا</small>
   <p dir="ltr"><b>${gfEsc(e.de)}</b></p>${e.fa?`<p>${gfEsc(e.fa)}</p>`:""}
   ${gfPractice.show?`${e.correctDe?`<p>✅ <span dir="ltr">${gfEsc(e.correctDe)}</span></p>`:""}
    ${e.correctFa?`<p>${gfEsc(e.correctFa)}</p>`:""}${e.explainFa?`<p>📖 ${gfEsc(e.explainFa)}</p>`:""}
    <div class="gf-col-actions">
     <button onclick="GameFeedback.practiceMark(true)">✅ این بار درست یاد گرفتم (${e.reviews||0}/۳)</button>
     <button onclick="GameFeedback.practiceMark(false)">➡ هنوز نه، بعدی</button></div>`
   :`<div class="gf-col-actions"><button onclick="GameFeedback.practiceShow()">👀 جواب را نشان بده</button></div>`}
   </div>`
  :`<p>🎉 غلطی برای تمرین نمانده است.</p>`;
 }else{
  body=list.length?list.map(itemHtml).join("")
   :`<p>${gfColTab==="wrong"?"هنوز غلطی ذخیره نشده؛ آفرین! 🎉":"هنوز پاسخ درستی ذخیره نشده؛ بازی کن و ستاره بگیر ⭐"}</p>`;
 }
 return `<div class="gf-col-backdrop" role="dialog" aria-modal="true" aria-label="مجموعه درست‌ها و غلط‌ها">
 <div class="gf-col" dir="rtl">
  <div class="gf-col-top"><b>${gfColTab==="wrong"?"📁 Offene Akten · پرونده‌های باز":"🗂 مجموعه‌های من"}</b>
   <button class="gf-col-x" onclick="GameFeedback.closeCollections()" aria-label="بستن">✕</button></div>
  <div class="gf-col-tabs">
   <button class="${gfColTab==="correct"?"on":""}" onclick="GameFeedback.openCollections('correct')">✅ درست‌ها (${gfCol.correct.length})</button>
   <button class="${gfColTab==="wrong"?"on":""}" onclick="GameFeedback.openCollections('wrong')">📁 Offene Akten · غلط‌ها (${gfCol.wrong.length})</button>
  </div>
  ${gfColTab==="wrong"&&gfCol.wrong.length&&!gfPractice?`<button class="gf-col-practice" onclick="GameFeedback.practiceWrong()">🎯 تمرین غلط‌ها (${gfCol.wrong.length})</button>`:""}
  <div class="gf-col-list">${body}</div>
  <div class="gf-col-actions">
   <button onclick="GameFeedback.clearCollections('${gfColTab}')">🗑 پاک‌کردن این مجموعه</button>
   <button onclick="GameFeedback.closeCollections()">بستن</button>
  </div>
  <small>روی همین گوشی ذخیره می‌شود (localStorage)؛ حداکثر ۲۰۰ مورد در هر مجموعه.</small>
 </div></div>`;
}
function gfColRender(){
 let el=document.getElementById("gfCollections");
 if(!el){el=document.createElement("div");el.id="gfCollections";document.body.appendChild(el);}
 el.innerHTML=gfColHtml();
}
function gfOpenCollections(tab){gfColTab=tab==="correct"?"correct":"wrong";gfPractice=null;gfColRender();}
function gfCloseCollections(){gfPractice=null;const el=document.getElementById("gfCollections");if(el)el.innerHTML="";}
function gfClearCollections(tab){
 const name=tab==="correct"?"درست‌ها":"غلط‌ها";
 if(typeof confirm==="function"&&!confirm("مجموعه «"+name+"» پاک شود؟ این کار برگشت ندارد."))return;
 gfCol[tab]=[];gfColSave();gfPractice=null;gfColRender();
}
function gfPracticeWrong(){gfColTab="wrong";gfPractice={i:0,show:false};gfColRender();}
function gfPracticeShow(){if(gfPractice)gfPractice.show=true;gfColRender();}
function gfPracticeMark(learned){
 if(!gfPractice)return;
 if(learned){const e=gfCol.wrong[gfPractice.i];
  if(e&&!e.erledigt){
   /* Mastery needs 3 correct reviews on separate days before ERLEDIGT. */
   let today;try{today=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Berlin"}).format(new Date());}
   catch(err){today=new Date().toISOString().slice(0,10);}
   if(e.lastReviewDay!==today){e.reviews=(e.reviews||0)+1;e.lastReviewDay=today;}
   gfColSave();
   if(e.reviews>=3){e.erledigt=true;gfColSave();gfColRender();
    setTimeout(()=>{const j=gfCol.wrong.indexOf(e);
     if(j>=0){gfCol.wrong.splice(j,1);delete e.erledigt;delete e.reviews;delete e.lastReviewDay;
      gfCol.correct.unshift(e);gfColSave();}
     if(gfPractice&&gfPractice.i>=gfCol.wrong.length)gfPractice=null;
     const el=document.getElementById("gfCollections");
     if(el&&el.innerHTML)gfColRender();},900);
   }else{
    gfPractice.i++;gfPractice.show=false;
    if(gfPractice.i>=gfCol.wrong.length)gfPractice=null;
    gfColRender();
   }
   return;}
 }else gfPractice.i++;
 gfPractice.show=false;
 if(gfPractice.i>=gfCol.wrong.length)gfPractice=null;
 gfColRender();
}
const gfEsc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
function gfSave(){try{localStorage.setItem(GF_KEY,JSON.stringify(gfGlobal));}catch(e){}}
function gfCounts(scope){return gfSession[scope]||(gfSession[scope]={stars:0,crowns:0,minuses:0,correct:0,wrong:0});}
function gfRecord(scope,ok,fa,opts){
 opts=opts||{};const c=gfCounts(scope);
 let reward;
 if(ok){c.correct++;gfGlobal.correct++;
  if(opts.milestone){c.crowns++;gfGlobal.crowns++;reward="crown";}
  else{c.stars++;gfGlobal.stars++;reward="star";}}
 else{c.wrong++;c.minuses++;gfGlobal.wrong++;gfGlobal.minuses++;reward="minus";}
 gfSave();gfColAdd(scope,ok,opts.item);
 gfLast[scope]={ok,fa:fa||"",reward,milestone:!!opts.milestone,praise:"",
  label:opts.label||(opts.milestone?"برد / مرحله کامل شد!":"")};
 if(!opts.silent){
  if(ok){applauseCheer();gfLast[scope].praise=praise();}
  else{crowdOh();speakPraise("Oh!");}
 }
 return gfLast[scope];
}
function gfBanner(scope){
 const a=gfLast[scope];if(!a)return"";
 const icon=a.reward==="crown"?"👑":a.reward==="star"?"⭐":"−";
 const rewardFa=a.reward==="crown"?"+۱ تاج 👑 · "+(a.praise||"Super!")
  :a.reward==="star"?"+۱ ستاره ⭐ · "+(a.praise||"Super!"):"−۱ منفی · Oh! جریمه نیست";
 const scopeColor={legal:"#14264c",modules:"#0d7a38",wiso:"#b7791f",business:"#5b2a86",muster:"#5b2a86",dozenten:"#0d7a38",vocab:"#b7791f",technik:"#5b2a86",academy:"#14264c",umgang:"#0d7a38"}[scope]||"#c9a227";
 return `<div class="gf-banner ${a.ok?"ok":"bad"}" role="status" dir="rtl" style="border-top:8px solid ${scopeColor}">
 <span class="gf-reward" aria-hidden="true">${icon}</span>
 <span dir="ltr">${a.ok?"RICHTIG ✅":"FALSCH ❌"}</span><b>${a.ok?"درست!":"غلط؛ اشکالی ندارد"}</b>
 ${a.label?`<p><b>${gfEsc(a.label)}</b></p>`:""}
 ${a.fa?`<p>${gfEsc(a.fa)}</p>`:""}
 <p class="gf-rewardline">${rewardFa}</p></div>`;
}
function gfScore(scope){
 const c=gfCounts(scope);
 return `<div class="gf-score" dir="rtl" aria-label="تاج ستاره منفی">
 <span>👑 تاج <b>${c.crowns}</b></span><span>⭐ ستاره <b>${c.stars}</b></span><span>− منفی <b>${c.minuses}</b></span>
 <small>مجموع همه بازی‌ها: 👑 ${gfGlobal.crowns} · ⭐ ${gfGlobal.stars} · − ${gfGlobal.minuses}</small>
 <button class="gf-col-btn" onclick="GameFeedback.openCollections('correct')">✅ درست‌ها (${gfCol.correct.length})</button>
 <button class="gf-col-btn" onclick="GameFeedback.openCollections('wrong')">❌ غلط‌ها (${gfCol.wrong.length})</button></div>`;
}
function gfClear(scope){delete gfLast[scope];}
function gfResetSession(scope){gfSession[scope]={stars:0,crowns:0,minuses:0,correct:0,wrong:0};delete gfLast[scope];}
window.GameFeedback={record:gfRecord,banner:gfBanner,score:gfScore,clear:gfClear,
 resetSession:gfResetSession,counts:gfCounts,global:()=>({...gfGlobal}),
 openCollections:gfOpenCollections,closeCollections:gfCloseCollections,
 clearCollections:gfClearCollections,practiceWrong:gfPracticeWrong,
 practiceShow:gfPracticeShow,practiceMark:gfPracticeMark,
 collections:()=>JSON.parse(JSON.stringify(gfCol))};
window.ArcadeAudio={unlock,diceRattle,shuffle,startMusic,stopMusic,winJingle,applauseCheer,crowdOh,speakPraise,praise,PRAISES,ding,duckMusic,
 setMuted,setMusic,setVolume,
 get muted(){return prefs.muted;},get music(){return prefs.music;},
 get volume(){return prefs.volume;}};
})();
