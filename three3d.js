/* IHK Security Life Sim v83 — Three.js third-person prototype.
   Playable officer, apartment + city street, PUBG-style touch controls.
   Three.js loads lazily from CDN; if offline / no WebGL, a playable 2D
   fallback with the same controls runs instead. Original code/assets only. */
(function(){
"use strict";
var AVATAR_KEY="ihk-3d-avatar-v75";var PROGRESS_KEY="ihk-3d-progress-v75";
var DEFAULT_AVATAR={hair:"short",hairColor:"#17120e",beard:true,beardColor:"#241a12",skin:"#c98e64",uniform:"#0b0d10",vest:"#11151a",height:1};
var HAIR_STYLES=["short","buzz","mohawk","bald"];
var SKINS=["#f2c9a4","#e0ac7e","#c98e64","#a06a42","#6f4527"];
var UNIFORMS=["#0b0d10","#11151a","#171c22","#1d232b","#08090b"];
var VESTS=["#11151a","#0b0d10","#1a2027","#232a32"];
var INTERACTS=[
 {id:"bed",fa:"تخت‌خواب · بخواب و انرژی بگیر",de:"Bett · Schlafen, Energie 100%",x:-4.6,z:-3.4,r:1.7,seat:[-4.6,0.62,-3.4],pose:"lie"},
 {id:"desk",fa:"میز کامپیوتر · مطالعه IHK",de:"Schreibtisch · IHK lernen",x:4.4,z:-3.6,r:1.6,seat:[4.4,0.55,-2.7],pose:"sit"},
 {id:"wardrobe",fa:"کمد لباس · تغییر ظاهر و یونیفرم",de:"Kleiderschrank · Aussehen ändern",x:-5.2,z:1.8,r:1.6},
 {id:"fridge",fa:"یخچال · غذا و نوشیدنی، انرژی",de:"Kühlschrank · Essen und Trinken",x:5.2,z:2.2,r:1.6},
 {id:"armory",fa:"اتاق اسلحه تمرینی · میدان تیر اختیاری",de:"Trainings-Waffenkammer · optionaler Schießstand",x:5.4,z:-0.8,r:1.8},
 {id:"sofa",fa:"مبل · بنشین و استراحت کن",de:"Sofa · Sitzen und ruhen",x:0.4,z:3.4,r:1.7,seat:[0.4,0.55,3.4],pose:"sit"},
 {id:"door",fa:"در خروجی · برو به خیابان شهر",de:"Tür · Auf die Straße gehen",x:0,z:5.6,r:1.7},
 {id:"car",fa:"ماشین گشت · بنشین و استارت بزن",de:"Streifenwagen · Sitzen und starten",x:64,z:2.6,r:2.2,seat:[64,0.72,2.6],pose:"sit"},
 {id:"office",fa:"دفتر امنیت · مأموریت بگیر",de:"Sicherheitsbüro · Mission holen",x:56,z:-4.6,r:2.0},
 {id:"mall",fa:"مرکز خرید · گشت‌زنی و حادثه",de:"Einkaufszentrum · Streife",x:72,z:-4.6,r:2.0},
 {id:"homedoor",fa:"در خانه · برگرد به آپارتمان",de:"Haustür · Zurück zur Wohnung",x:60,z:5.8,r:1.8}
];
var BOUNDS={apartment:{minX:-6.2,maxX:6.2,minZ:-4.6,maxZ:5.8},city:{minX:50,maxX:80,minZ:-5.4,maxZ:7.5}};
/* Pure movement physics (unit-testable without a browser). */
function stepPhysics(s,input,dt){
  var mag=Math.hypot(input.x||0,input.z||0);var sprint=input.run&&mag>0.92;var speed=input.crouch?1.6:(sprint?8.4:(input.run?6.2:3.2));s.sprint=sprint;
  var mx=input.x||0,mz=input.z||0,len=Math.hypot(mx,mz);
  if(len>1){mx/=len;mz/=len;len=1;}
  s.moving=len>0.08&&!s.sitting;
  if(s.moving){
    var sin=Math.sin(s.camYaw),cos=Math.cos(s.camYaw);
    var wx=-mx*cos-mz*sin, wz=mx*sin-mz*cos; /* v83: joystick right = screen/camera right */
    s.x+=wx*speed*len*dt; s.z+=wz*speed*len*dt;
    s.heading=Math.atan2(wx,wz); s.phase+=dt*speed*len*2.4;
  }
  if(input.jump&&s.grounded&&!s.sitting){s.vy=4.6;s.grounded=false;}
  if(!s.grounded){s.y+=s.vy*dt;s.vy-=11*dt;if(s.y<=0){s.y=0;s.vy=0;s.grounded=true;s.landT=0.28;}}if(s.landT>0)s.landT-=dt;
  var b=BOUNDS[s.zone]||BOUNDS.apartment;
  s.x=Math.max(b.minX,Math.min(b.maxX,s.x)); s.z=Math.max(b.minZ,Math.min(b.maxZ,s.z));
  return s;
}
/* Movement state machine: idle/walk/run/sprint/jump/fall/land/crouch/sit/stand/interact */
function nextState(s,input){
  if(s.interacting)return "interact";
  if(s.sitting)return "sit";
  if(!s.grounded)return s.vy>0.4?"jump":"fall";
  if(s.landT>0)return "land";
  if(input.crouch)return "crouch";
  if(s.moving)return s.sprint?"sprint":(input.run?"run":"walk");
  return s.state==="sit"?"stand":"idle";
}
var STATE_FA={idle:"ایستاده · Idle",walk:"راه رفتن · Gehen",run:"دویدن · Laufen",sprint:"سرعت بالا · Sprint",jump:"پرش · Springen",fall:"سقوط · Fallen",land:"فرود · Landen",crouch:"چمباتمه · Hocken",sit:"نشسته · Sitzen",stand:"بلند شدن · Aufstehen",interact:"تعامل · Interaktion"};
var RANGE_GUNS=[
 {id:"pistol",fa:"کلت تمرینی",de:"Trainingspistole",price:0,cap:7,rate:0.22,kick:28,zoom:1.4,auto:false},
 {id:"ak",fa:"کلاشینکف AK",de:"AK Kalaschnikow",price:12000,need:750,cap:30,rate:0.11,kick:14,zoom:1.6,auto:true,collection:true},
 {id:"scoped",fa:"تفنگ دوربین‌دار تمرینی",de:"Trainingsgewehr mit Zielfernrohr",price:7000,cap:5,rate:1.0,kick:55,zoom:3.2,auto:false}
];
function rangeHitPoints(dist){return dist<8?30:(dist<20?20:(dist<38?10:0));}
function rangeReward(score){return Math.min(1500,Math.max(0,Math.round(score||0))*5);}
function nearestInteract(x,z){
  var best=null,bd=1e9;
  INTERACTS.forEach(function(it){var d=Math.hypot(it.x-x,it.z-z);if(d<it.r&&d<bd){bd=d;best=it;}});
  return best;
}
if(typeof document==="undefined"){if(typeof module!=="undefined")module.exports={stepPhysics:stepPhysics,nextState:nextState,nearestInteract:nearestInteract,INTERACTS:INTERACTS,BOUNDS:BOUNDS,DEFAULT_AVATAR:DEFAULT_AVATAR,RANGE_GUNS:RANGE_GUNS,rangeHitPoints:rangeHitPoints,rangeReward:rangeReward};return;}

function sanitizeAvatar(av){av=Object.assign({},DEFAULT_AVATAR,av||{});
  /* v83: old blue/green childish colours and mohawk migrate to black tactical */
  if(UNIFORMS.indexOf(av.uniform)<0)av.uniform=DEFAULT_AVATAR.uniform;
  if(VESTS.indexOf(av.vest)<0)av.vest=DEFAULT_AVATAR.vest;
  if(av.hair==="mohawk")av.hair="short";
  return av;}
function loadAvatar(){try{var a=JSON.parse(localStorage.getItem(AVATAR_KEY)||"{}");return sanitizeAvatar(a.current||{});}catch(e){return Object.assign({},DEFAULT_AVATAR);}}
function saveAvatar(av,slot){try{var a=JSON.parse(localStorage.getItem(AVATAR_KEY)||"{}");a.current=av;if(slot){a.slots=a.slots||{};a.slots[slot]=av;}localStorage.setItem(AVATAR_KEY,JSON.stringify(a));}catch(e){}}
function loadSlot(slot){try{var a=JSON.parse(localStorage.getItem(AVATAR_KEY)||"{}");return a.slots&&a.slots[slot]?sanitizeAvatar(a.slots[slot]):null;}catch(e){return null;}}
function restoreProgress(){
  var d={x:0,y:0,z:1.5,vy:0,grounded:true,heading:Math.PI,camYaw:Math.PI,camPitch:0.42,phase:0,moving:false,sitting:false,pose:null,zone:"apartment",state:"idle",landT:0,interacting:false};
  try{var p=JSON.parse(localStorage.getItem(PROGRESS_KEY)||"null");
    if(p&&BOUNDS[p.zone]&&isFinite(p.x)&&isFinite(p.z)){
      var b=BOUNDS[p.zone];d.zone=p.zone;
      d.x=Math.max(b.minX,Math.min(b.maxX,p.x));d.z=Math.max(b.minZ,Math.min(b.maxZ,p.z));
      if(isFinite(p.heading))d.heading=p.heading;
      if(isFinite(p.camYaw))d.camYaw=p.camYaw;
      if(isFinite(p.camPitch))d.camPitch=Math.max(0.08,Math.min(1.15,p.camPitch));
    }}catch(e){}
  return d;
}
function saveProgress(){if(!S)return;try{localStorage.setItem(PROGRESS_KEY,JSON.stringify({x:S.p.x,z:S.p.z,zone:S.p.zone,heading:S.p.heading,camYaw:S.p.camYaw,camPitch:S.p.camPitch,state:S.p.state,at:Date.now()}));
  if(window.UnifiedSave)UnifiedSave.snapshot(false);}catch(e){}}
function saveOnHide(){saveProgress();if(window.UnifiedSave)UnifiedSave.snapshot(true);}
function hudStats(){
  var xp=0,euro="500 €",energy=100;
  try{var rs=loadRangeSave();euro=Math.round(rs.money).toLocaleString("de-DE")+" €";energy=rs.energy;xp=loadRewards().xpTotal||0;}catch(e){}
  try{if(window.CourseXP)xp=CourseXP.state().total||0;}catch(e){}
  try{if(window.GameWallet){euro=GameWallet.fmt(GameWallet.balance());energy=GameWallet.energy().energy;}}catch(e){}
  return {xp:xp,euro:euro,energy:energy};
}

var S=null; /* session state */
function el(html){var d=document.createElement("div");d.innerHTML=html;return d.firstElementChild;}
function toast(msg){if(!S)return;S.toastEl.textContent=msg;S.toastEl.classList.add("show");clearTimeout(S.toastT);S.toastT=setTimeout(function(){S.toastEl.classList.remove("show");},3400);}

/* ---------- v83 sounds: footsteps + door (WebAudio, original) ---------- */
function ensureAudio(){
  try{
    if(window.ArcadeAudio&&window.ArcadeAudio.muted)return null;
    var AC=window.AudioContext||window.webkitAudioContext;if(!AC)return null;
    var ctx=S.audioCtx||(S.audioCtx=new AC());
    if(ctx.resume&&ctx.state==="suspended")ctx.resume();
    return ctx;
  }catch(e){return null;}
}
function noiseBurst(ctx,freq,dur,vol,type){
  var buf=ctx.createBuffer(1,Math.max(1,ctx.sampleRate*dur),ctx.sampleRate),d=buf.getChannelData(0);
  for(var i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/d.length,1.7);
  var src=ctx.createBufferSource();src.buffer=buf;
  var f=ctx.createBiquadFilter();f.type=type||"lowpass";f.frequency.value=freq;
  var gn=ctx.createGain();gn.gain.setValueAtTime(vol,ctx.currentTime);
  gn.gain.exponentialRampToValueAtTime(0.001,ctx.currentTime+dur);
  src.connect(f);f.connect(gn);gn.connect(ctx.destination);src.start();
}
function footstepSound(run,left){
  var ctx=ensureAudio();if(!ctx)return;
  /* heel thump + sole scuff; run = louder/sharper, alternate feet slightly */
  noiseBurst(ctx,run?520:380,run?0.11:0.09,run?0.30:0.18);
  noiseBurst(ctx,left?2600:2200,0.045,run?0.10:0.06,"bandpass");
  try{var o=ctx.createOscillator(),g=ctx.createGain();
    o.frequency.setValueAtTime(run?82:68,ctx.currentTime);
    o.frequency.exponentialRampToValueAtTime(42,ctx.currentTime+0.09);
    g.gain.setValueAtTime(run?0.20:0.12,ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001,ctx.currentTime+0.10);
    o.connect(g);g.connect(ctx.destination);o.start();o.stop(ctx.currentTime+0.11);}catch(e){}
}
function doorSound(opening){
  var ctx=ensureAudio();if(!ctx)return;
  var t=ctx.currentTime;
  /* latch click */
  noiseBurst(ctx,3200,0.05,0.16,"bandpass");
  /* hinge creak: slow pitch sweep, opposite direction open vs close */
  try{var o=ctx.createOscillator(),g=ctx.createGain();o.type="sawtooth";
    o.frequency.setValueAtTime(opening?140:230,t+0.05);
    o.frequency.linearRampToValueAtTime(opening?235:135,t+0.55);
    var f=ctx.createBiquadFilter();f.type="bandpass";f.frequency.value=900;f.Q.value=7;
    g.gain.setValueAtTime(0.0001,t+0.05);
    g.gain.exponentialRampToValueAtTime(0.055,t+0.18);
    g.gain.exponentialRampToValueAtTime(0.001,t+0.60);
    o.connect(f);f.connect(g);g.connect(ctx.destination);o.start(t+0.05);o.stop(t+0.62);}catch(e){}
  /* closing thud + latch after swing */
  setTimeout(function(){var c2=ensureAudio();if(!c2)return;
    noiseBurst(c2,300,0.14,0.22);noiseBurst(c2,2800,0.04,0.12,"bandpass");},opening?420:560);
}
function open(){
  if(S)return;
  var av=loadAvatar(),st=hudStats();
  var ov=el('<div class="t3d-overlay" role="dialog" aria-label="IHK Security Life Sim 3D">'+
   '<div class="t3d-stage"></div>'+
   '<div class="t3d-hud"><b>🎮 IHK SECURITY LIFE SIM · v83</b><span class="t3d-stats">XP '+st.xp+'/1000 · '+st.euro+' · ⚡'+st.energy+'%</span>'+
   '<span class="t3d-zone">🏠 آپارتمان · Wohnung</span><span class="t3d-state">ایستاده · Idle</span></div>'+
   '<button type="button" class="t3d-close" aria-label="بستن · Schließen">✕ بستن · Zu</button>'+
   '<button type="button" class="t3d-custom-btn">👤 ظاهر · Aussehen</button>'+
   '<button type="button" class="t3d-face-btn">🙂 دیدن چهره · Gesicht</button>'+
   '<div class="t3d-prompt"></div><div class="t3d-toast" role="status"></div>'+
   '<div class="t3d-joy"><div class="t3d-joy-knob"></div></div>'+
   '<div class="t3d-btns">'+
   '<button type="button" data-btn="run">RUN<small>دویدن · Laufen</small></button>'+
   '<button type="button" data-btn="jump">JUMP<small>پرش · Springen</small></button>'+
   '<button type="button" data-btn="crouch">CROUCH<small>نشستن · Hocken</small></button>'+
   '<button type="button" data-btn="sit">SIT<small>نشستن · Sitzen</small></button>'+
   '<button type="button" data-btn="act" class="t3d-act">ACT<small>تعامل · Aktion</small></button></div>'+
   '<div class="t3d-help">جوی‌استیک یا لمس کف: حرکت · بکش: دوربین · Joystick/Tippen: Gehen · Wischen: Kamera · WASD/Shift/Space/C/E</div>'+
   '<div class="t3d-panel" hidden></div>'+
   '<div class="t3d-armory" hidden></div>'+
   '<div class="t3d-range" hidden><div class="t3d-range-info"></div><canvas></canvas>'+
   '<div class="t3d-range-btns"><button type="button" class="t3d-ads">هدف‌گیری<small>Zielen</small></button>'+
   '<button type="button" class="t3d-reload">تعویض خشاب<small>Nachladen</small></button>'+
   '<button type="button" class="t3d-fire">شلیک<small>Feuer</small></button></div>'+
   '<button type="button" class="t3d-range-quit">پایان تمرین · Training beenden</button></div></div>');
  document.body.appendChild(ov);document.body.style.overflow="hidden";
  S={ov:ov,stage:ov.querySelector(".t3d-stage"),toastEl:ov.querySelector(".t3d-toast"),promptEl:ov.querySelector(".t3d-prompt"),
     zoneEl:ov.querySelector(".t3d-zone"),stateEl:ov.querySelector(".t3d-state"),panel:ov.querySelector(".t3d-panel"),avatar:av,
     p:restoreProgress(),
     input:{x:0,z:0,run:false,crouch:false,jump:false},keys:{},raf:0,last:0,mode:"loading",engine:null,tapTarget:null,faceView:false,uiOpen:false,rangeSave:loadRangeSave(),range:null,audioCtx:null,rewards:loadRewards(),anim:{move:0,run:0,prevHeading:0,turn:0}};
  ov.querySelector(".t3d-close").addEventListener("click",close);
  ov.querySelector(".t3d-custom-btn").addEventListener("click",function(){togglePanel();});
  ov.querySelector(".t3d-face-btn").addEventListener("click",function(){
    S.faceView=!S.faceView;S.tapTarget=null;this.classList.toggle("on",S.faceView);
    this.textContent=S.faceView?"برگشت به بازی · Zurück":"🙂 دیدن چهره · Gesicht";});
  bindControls(ov);
  S.saveHide=function(){saveOnHide();};
  S.saveVis=function(){if(document.visibilityState==="hidden")saveOnHide();};
  window.addEventListener("pagehide",S.saveHide);
  document.addEventListener("visibilitychange",S.saveVis);
  toast("در حال بارگذاری دنیای سه‌بعدی… · 3D-Welt lädt…");
  loadThree(function(ok){
    if(!S)return;
    if(ok&&window.THREE){try{init3D();S.mode="3d";toast("با جوی‌استیک راه برو، دوربین را بکش · Gehe mit dem Joystick, wische für die Kamera");return;}catch(e){}}
    init2D();S.mode="2d";toast("حالت آفلاین دوبعدی · Offline-2D-Modus (Three.js nicht geladen)");
  });
  S.raf=requestAnimationFrame(loop);
}
function close(){
  if(!S)return;
  if(window.__IHK_STANDALONE__){ /* standalone file: close button restarts */
    if(S.range){cancelAnimationFrame(S.range.raf);S.range=null;S.ov.querySelector(".t3d-range").hidden=true;}
    S.ov.querySelector(".t3d-armory").hidden=true;S.uiOpen=false;
    try{localStorage.removeItem(PROGRESS_KEY);if(window.UnifiedSave)UnifiedSave.forget(PROGRESS_KEY);}catch(e){}
    S.p=restoreProgress();S.tapTarget=null;S.faceView=false;
    var fb=S.ov.querySelector(".t3d-face-btn");if(fb){fb.classList.remove("on");fb.textContent="🙂 دیدن چهره · Gesicht";}
    toast("از اول شروع شد · Neustart");return;
  }
  saveProgress();cancelAnimationFrame(S.raf);
  if(S.range){cancelAnimationFrame(S.range.raf);S.range=null;}
  if(S.renderer){try{S.renderer.dispose();}catch(e){}}
  if(S.engine){try{S.engine.stop();}catch(e){}}
  document.removeEventListener("keydown",S.keyDown);document.removeEventListener("keyup",S.keyUp);
  window.removeEventListener("pagehide",S.saveHide);
  document.removeEventListener("visibilitychange",S.saveVis);
  S.ov.remove();document.body.style.overflow="";S=null;
}
function loadThree(cb){
  if(window.THREE)return cb(true);
  var urls=["https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js","https://cdn.jsdelivr.net/npm/three@0.128.0/build/three.min.js"];
  var i=0,done=false;
  function attempt(){
    if(done)return;
    if(i>=urls.length){done=true;return cb(false);}
    var sc=document.createElement("script");sc.src=urls[i++];sc.async=true;
    var to=setTimeout(function(){sc.remove();attempt();},6000);
    sc.onload=function(){clearTimeout(to);if(!done){done=true;cb(!!window.THREE);}};
    sc.onerror=function(){clearTimeout(to);attempt();};
    document.head.appendChild(sc);
  }
  attempt();
}
/* ---------- controls ---------- */
function bindControls(ov){
  var joy=ov.querySelector(".t3d-joy"),knob=ov.querySelector(".t3d-joy-knob"),joyId=null;
  function joyMove(e){
    var r=joy.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;
    var dx=(e.clientX-cx)/(r.width/2),dy=(e.clientY-cy)/(r.height/2);
    var len=Math.hypot(dx,dy);if(len>1){dx/=len;dy/=len;}
    S.input.x=dx;S.input.z=dy;if(Math.hypot(dx,dy)>0.12)S.tapTarget=null;
    knob.style.transform="translate("+(dx*34)+"px,"+(dy*34)+"px)";
  }
  joy.addEventListener("pointerdown",function(e){ensureAudio();joyId=e.pointerId;joy.setPointerCapture(joyId);joyMove(e);e.preventDefault();});
  joy.addEventListener("pointermove",function(e){if(e.pointerId===joyId)joyMove(e);});
  function joyEnd(e){if(e.pointerId===joyId){joyId=null;S.input.x=0;S.input.z=0;knob.style.transform="";}}
  joy.addEventListener("pointerup",joyEnd);joy.addEventListener("pointercancel",joyEnd);
  /* camera swipe on stage */
  var camId=null,lx=0,ly=0,downX=0,downY=0,downT=0;
  S.stage.addEventListener("pointerdown",function(e){ensureAudio();camId=e.pointerId;lx=downX=e.clientX;ly=downY=e.clientY;downT=Date.now();});
  S.stage.addEventListener("pointermove",function(e){
    if(e.pointerId!==camId)return;
    S.p.camYaw-=(e.clientX-lx)*0.005;S.p.camPitch=Math.max(0.08,Math.min(1.15,S.p.camPitch+(e.clientY-ly)*0.004));
    lx=e.clientX;ly=e.clientY;
  });
  function camEnd(e){if(e.pointerId===camId)camId=null;}
  S.stage.addEventListener("pointerup",function(e){
    var wasCam=e.pointerId===camId;camEnd(e);
    if(wasCam&&Math.hypot(e.clientX-downX,e.clientY-downY)<9&&Date.now()-downT<350)tapFloor(e);
  });
  S.stage.addEventListener("pointercancel",camEnd);
  ov.querySelectorAll("[data-btn]").forEach(function(b){
    b.addEventListener("pointerdown",function(e){e.preventDefault();press(b.dataset.btn,b);});
  });
  S.keyDown=function(e){
    if(!S)return;var k=e.key.toLowerCase();S.keys[k]=true;
    if(k===" "){S.input.jump=true;e.preventDefault();}
    if(k==="c")press("crouch");if(k==="e")press("act");if(k==="x")press("sit");
    if(k==="escape"){if(S.range)endRange();else if(S.uiOpen)closeArmory();else close();}
  };
  S.keyUp=function(e){if(S)S.keys[e.key.toLowerCase()]=false;};
  document.addEventListener("keydown",S.keyDown);document.addEventListener("keyup",S.keyUp);
}
function press(btn,btnEl){
  if(!S)return;
  if(btn==="run"){S.input.run=!S.input.run;if(btnEl)btnEl.classList.toggle("on",S.input.run);}
  else if(btn==="jump"){S.input.jump=true;}
  else if(btn==="crouch"){S.input.crouch=!S.input.crouch;if(S.p.sitting)standUp();if(btnEl)btnEl.classList.toggle("on",S.input.crouch);}
  else if(btn==="sit"){if(S.p.sitting)standUp();else sitDown();}
  else if(btn==="act"){act();}
}
function standUp(){S.p.sitting=false;S.p.pose=null;if(S.engine){try{S.engine.stop();}catch(e){}S.engine=null;}toast("بلند شدی · Du stehst auf");}
function sitDown(){
  var it=nearestInteract(S.p.x,S.p.z);
  if(it&&it.seat){S.p.x=it.seat[0];S.p.z=it.seat[2];S.p.seatY=it.seat[1];S.p.pose=it.pose||"sit";}
  else{S.p.seatY=0.28;S.p.pose="sit";}
  S.p.sitting=true;toast(S.p.pose==="lie"?"دراز کشیدی، استراحت کن · Du liegst und ruhst dich aus":"نشستی · Du sitzt");
}
function teleport(zone,x,z){
  S.p.zone=zone;S.p.x=x;S.p.z=z;S.p.sitting=false;S.p.pose=null;
  S.zoneEl.textContent=zone==="city"?"🏙️ خیابان شهر · Stadtstraße":"🏠 آپارتمان · Wohnung";
}
function act(){
  S.p.interacting=true;setTimeout(function(){if(S)S.p.interacting=false;},650);
  var it=nearestInteract(S.p.x,S.p.z);
  if(!it){toast("نزدیک یک وسیله برو و ACT بزن · Gehe zu einem Objekt und drücke ACT");return;}
  if(it.id==="door"){doorSound(true);teleport("city",60,4.6);var rw=claimWorldReward("patrol-start",5,100,"verhalten","شروع گشت شهر","Stadtstreife begonnen");toast("در خیابان شهر هستی · Du bist auf der Straße"+rw.msg);return;}
  if(it.id==="homedoor"){doorSound(false);teleport("apartment",0,4.4);var rw2=claimWorldReward("patrol-return",5,100,"verhalten","پایان گشت و برگشت خانه","Streife beendet");toast("برگشتی خانه · Zurück zu Hause"+rw2.msg);return;}
  if(it.id==="wardrobe"){doorSound(true);var rw3=claimWorldReward("wardrobe",0,50,"kunde","یونیفرم مرتب و آماده خدمت","Uniform einsatzbereit");if(rw3.euro)toast("یونیفرم مرتب شد"+rw3.msg);togglePanel(true);return;}
  if(it.id==="armory"){doorSound(true);openArmory();return;}
  if(it.id==="bed"){sitDown();energyAdd(100);var rw4=claimWorldReward("sleep",0,100,"wiso","استراحت و خواب کافی","Ausreichend geschlafen");refreshHudStats();toast("خوابیدی، انرژی ۱۰۰٪ · Geschlafen, Energie 100%"+rw4.msg);return;}
  if(it.id==="desk"){sitDown();var rw5=claimWorldReward("desk-study",10,200,"recht","مطالعه IHK در خانه","IHK-Lernen zu Hause");toast("مطالعه IHK: §32 Notwehr = دفاع مشروع · Lernen: §32 Notwehr"+rw5.msg);return;}
  if(it.id==="fridge"){energyAdd(25);var rw6=claimWorldReward("fridge",0,50,"wiso","غذای سالم شیفت","Gesundes Schichtessen");refreshHudStats();toast("غذا و نوشیدنی خوردی، انرژی +۲۵ · Gegessen, Energie +25"+rw6.msg);return;}
  if(it.id==="sofa"){sitDown();var rw7=claimWorldReward("sofa-rest",0,50,"wiso","استراحت کوتاه روی مبل","Kurze Ruhepause");if(rw7.euro)toast("استراحت کردی"+rw7.msg);return;}
  if(it.id==="office"){
    if(S.rewards.claimed["mall-mission"]){toast("مأموریت امروز انجام شده؛ فردا مأموریت جدید · Mission heute erledigt");return;}
    S.rewards.missionActive=true;saveRewards();
    toast("مأموریت گرفتی: برو مرکز خرید، مشتری عصبانی را آرام کن و حادثه را گزارش بده · Mission: Einkaufszentrum, deeskalieren, melden");return;}
  if(it.id==="mall"){
    if(!S.rewards.missionActive){toast("اول از دفتر امنیت مأموریت بگیر · Hole zuerst die Mission im Sicherheitsbüro");return;}
    S.rewards.missionActive=false;saveRewards();
    var rw8=claimWorldReward("mall-mission",20,500,"verhalten","مأموریت مرکز خرید: تنش‌زدایی و گزارش","Mission Einkaufszentrum: Deeskalation und Meldung");
    toast("حادثه آرام شد و گزارش ثبت شد · Vorfall beruhigt und gemeldet"+rw8.msg);return;}
  if(it.id==="car"){
    if(S.p.sitting){standUp();return;}
    sitDown();startEngine();
    var rw9=claimWorldReward("car-patrol",5,100,"konzept","گشت با ماشین و بررسی خودرو","Fahrzeugkontrolle und Streife");
    toast("موتور روشن شد! گاز بده · Motor an! Gas geben"+rw9.msg);return;
  }
}
function startEngine(){
  try{
    var AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
    var ctx=new AC(),osc=ctx.createOscillator(),gain=ctx.createGain();
    osc.type="sawtooth";osc.frequency.setValueAtTime(55,ctx.currentTime);
    osc.frequency.linearRampToValueAtTime(140,ctx.currentTime+0.7);
    osc.frequency.linearRampToValueAtTime(85,ctx.currentTime+1.4);
    gain.gain.value=0.05;osc.connect(gain);gain.connect(ctx.destination);osc.start();
    S.engine={stop:function(){try{osc.stop();ctx.close();}catch(e){}}};
  }catch(e){}
}
/* tap floor to walk (uploaded prototype), joystick/keys override */
function tapFloor(e){
  if(!S||S.uiOpen||!S.panel.hidden)return;
  var tx,tz,b=BOUNDS[S.p.zone]||BOUNDS.apartment;
  if(S.mode==="3d"&&S.camera&&window.THREE){
    var T=window.THREE,r=S.stage.getBoundingClientRect();
    var ray=new T.Raycaster();
    ray.setFromCamera(new T.Vector2(((e.clientX-r.left)/r.width)*2-1,1-((e.clientY-r.top)/r.height)*2),S.camera);
    var q=ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),0),new T.Vector3());
    if(!q)return;tx=q.x;tz=q.z;
  }else{
    var w=S.stage.clientWidth||innerWidth,h=S.stage.clientHeight||innerHeight,scale=Math.min(w,h)/17;
    tx=S.p.x+(e.clientX-w/2)/scale;tz=S.p.z+(e.clientY-h/2)/scale;
  }
  if(S.p.sitting)standUp();
  S.faceView=false;var fb=S.ov.querySelector(".t3d-face-btn");
  if(fb){fb.classList.remove("on");fb.textContent="🙂 دیدن چهره · Gesicht";}
  S.tapTarget={x:Math.max(b.minX,Math.min(b.maxX,tx)),z:Math.max(b.minZ,Math.min(b.maxZ,tz))};
}
function applyTapTarget(){
  if(!S.tapTarget)return;
  var k=S.keys;
  if(k["w"]||k["a"]||k["s"]||k["d"]||k["arrowup"]||k["arrowdown"]||k["arrowleft"]||k["arrowright"]){S.tapTarget=null;return;}
  var dx=S.tapTarget.x-S.p.x,dz=S.tapTarget.z-S.p.z,d=Math.hypot(dx,dz);
  if(d<0.28){S.tapTarget=null;S.input.x=0;S.input.z=0;return;}
  var wx=dx/d,wz=dz/d,sin=Math.sin(S.p.camYaw),cos=Math.cos(S.p.camYaw),mag=Math.min(0.85,d);
  S.input.x=(-wx*cos+wz*sin)*mag;S.input.z=(-wx*sin-wz*cos)*mag; /* v83 inverse of corrected movement */
}
/* ---------- customization ---------- */
function togglePanel(force){
  var p=S.panel,show=force===true?true:p.hidden;
  p.hidden=!show;if(!show)return;
  var av=S.avatar;
  function swatches(list,key){return list.map(function(c){return '<button type="button" class="t3d-sw'+(av[key]===c?" on":"")+'" data-key="'+key+'" data-val="'+c+'" style="background:'+c+'" aria-label="'+c+'"></button>';}).join("");}
  p.innerHTML="<h3>👤 ساخت شخصیت · Charakter erstellen</h3>"+
   "<p>مدل مو · Frisur</p><div class='t3d-row'>"+HAIR_STYLES.map(function(h){return '<button type="button" class="t3d-chip'+(av.hair===h?" on":"")+'" data-key="hair" data-val="'+h+'">'+({short:"کوتاه · Kurz",buzz:"خیلی کوتاه · Buzz",mohawk:"موهاوک · Mohawk",bald:"بدون مو · Glatze"})[h]+"</button>";}).join("")+"</div>"+
   "<p>رنگ مو · Haarfarbe</p><div class='t3d-row'>"+swatches(["#14100c","#2b2118","#5a4028","#8a8a8a","#c9a227"],"hairColor")+"</div>"+
   "<p>ریش · Bart</p><div class='t3d-row'><button type='button' class='t3d-chip"+(av.beard?" on":"")+"' data-key='beard' data-val='1'>با ریش · Mit Bart</button><button type='button' class='t3d-chip"+(!av.beard?" on":"")+"' data-key='beard' data-val='0'>بدون ریش · Ohne Bart</button></div>"+
   "<p>رنگ پوست · Hautton</p><div class='t3d-row'>"+swatches(SKINS,"skin")+"</div>"+
   "<p>یونیفرم · Uniform</p><div class='t3d-row'>"+swatches(UNIFORMS,"uniform")+"</div>"+
   "<p>جلیقه · Weste</p><div class='t3d-row'>"+swatches(VESTS,"vest")+"</div>"+
   "<p>قد · Größe</p><div class='t3d-row'>"+[0.92,1,1.08].map(function(h){return '<button type="button" class="t3d-chip'+(av.height===h?" on":"")+'" data-key="height" data-val="'+h+'">'+h+"</button>";}).join("")+"</div>"+
   "<p>ذخیره ظاهر · Aussehen speichern</p><div class='t3d-row'>"+[1,2,3].map(function(n){return '<button type="button" class="t3d-chip" data-save="'+n+'">ذخیره '+n+" · Slot "+n+'</button><button type="button" class="t3d-chip" data-load="'+n+'">بارگذاری '+n+"</button>";}).join("")+"</div>"+
   "<button type='button' class='t3d-chip t3d-done'>تمام · Fertig</button>";
  p.querySelectorAll("[data-key]").forEach(function(b){b.addEventListener("click",function(){
    var k=b.dataset.key,v=b.dataset.val;
    if(k==="beard")v=v==="1";if(k==="height")v=parseFloat(v);
    S.avatar[k]=v;saveAvatar(S.avatar);applyAvatar();togglePanel(true);
  });});
  p.querySelectorAll("[data-save]").forEach(function(b){b.addEventListener("click",function(){saveAvatar(S.avatar,b.dataset.save);toast("ظاهر ذخیره شد · Aussehen gespeichert");});});
  p.querySelectorAll("[data-load]").forEach(function(b){b.addEventListener("click",function(){var a=loadSlot(b.dataset.load);if(a){S.avatar=a;saveAvatar(a);applyAvatar();togglePanel(true);}else toast("این خانه خالی است · Slot leer");});});
  p.querySelector(".t3d-done").addEventListener("click",function(){p.hidden=true;});
}
function applyAvatar(){if(S&&S.mode==="3d"&&S.rebuildChar)S.rebuildChar();}
/* ---------- main loop ---------- */
function loop(ts){
  if(!S)return;
  S.raf=requestAnimationFrame(loop);
  var dt=Math.min(0.05,(ts-(S.last||ts))/1000||0.016);S.last=ts;
  var k=S.keys;
  if(k["w"]||k["arrowup"])S.input.z=-1;else if(k["s"]||k["arrowdown"])S.input.z=1;else if(!k["a"]&&!k["d"]&&S.input.z&&Math.abs(S.input.x)<0.01&&document.activeElement===document.body){/* keep joystick */}
  if(k["a"]||k["arrowleft"])S.input.x=-1;else if(k["d"]||k["arrowright"])S.input.x=1;
  if(!k["w"]&&!k["s"]&&!k["arrowup"]&&!k["arrowdown"]&&!k["a"]&&!k["d"]&&!k["arrowleft"]&&!k["arrowright"]&&S.keyMoved){S.input.x=0;S.input.z=0;S.keyMoved=false;}
  if(k["w"]||k["a"]||k["s"]||k["d"]||k["arrowup"]||k["arrowdown"]||k["arrowleft"]||k["arrowright"])S.keyMoved=true;
  S.input.run=S.input.run||!!k["shift"];
  if(S.p.moving&&S.p.sitting)standUp();
  if(S.uiOpen){S.input.x=0;S.input.z=0;S.input.jump=false;}
  else applyTapTarget();
  stepPhysics(S.p,S.input,dt);
  /* v83 footsteps synced to gait: one step per half phase cycle */
  if(S.p.moving&&S.p.grounded&&!S.p.sitting&&!S.uiOpen){
    var stepIdx=Math.floor(S.p.phase/Math.PI);
    if(S.stepIdx==null)S.stepIdx=stepIdx;
    else if(stepIdx!==S.stepIdx){S.stepIdx=stepIdx;
      S.stepLeft=!S.stepLeft;
      footstepSound(!!(S.input.run||S.p.sprint),S.stepLeft);}
  }else S.stepIdx=null;
  S.p.state=nextState(S.p,S.input);if(S.stateEl)S.stateEl.textContent=STATE_FA[S.p.state]||S.p.state;if((S.saveTick=(S.saveTick||0)+dt)>1){S.saveTick=0;saveProgress();}
  if(S.mode==="3d")render3D(dt);else if(S.mode==="2d")render2D();
  S.input.jump=false;if(!k["shift"]&&S.input.run&&S.runKeyOnly)S.input.run=false;
  var it=nearestInteract(S.p.x,S.p.z);
  S.promptEl.textContent=(!S.uiOpen&&it)?("ACT · "+it.fa+" · "+it.de):"";
  S.promptEl.classList.toggle("show",!!it&&!S.uiOpen);
}
/* ---------- Three.js scene ---------- */
function init3D(){
  var T=window.THREE;
  var renderer=new T.WebGLRenderer({antialias:true,powerPreference:"high-performance"});
  var pr=Math.min(window.devicePixelRatio||1,1.75);
  renderer.setPixelRatio(pr);renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
  renderer.outputEncoding=T.sRGBEncoding;if(T.ACESFilmicToneMapping){renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;}
  S.stage.appendChild(renderer.domElement);S.renderer=renderer;
  var scene=new T.Scene();scene.background=new T.Color(0x1a2436);scene.fog=new T.Fog(0x1a2436,42,115);
  var camera=new T.PerspectiveCamera(58,1,0.1,200);
  scene.add(new T.HemisphereLight(0xffe9c4,0x1c1a24,0.62));
  var sun=new T.DirectionalLight(0xfff2dd,1.15);sun.position.set(18,26,12);sun.castShadow=true;
  sun.shadow.mapSize.set(1024,1024);sun.shadow.camera.left=-30;sun.shadow.camera.right=30;sun.shadow.camera.top=30;sun.shadow.camera.bottom=-30;
  scene.add(sun);S.sun=sun;
  var ceil=new T.PointLight(0xffd9a0,0.85,16,1.6);ceil.position.set(0,2.75,0.6);scene.add(ceil);
  var deskLamp=new T.PointLight(0xffe6b8,0.55,7,1.8);deskLamp.position.set(4.4,1.9,-3.2);scene.add(deskLamp);
  var winFill=new T.DirectionalLight(0xbcd8ff,0.35);winFill.position.set(-8,6,-14);scene.add(winFill);
  var colliders=[];
  function mat(c,r){return new T.MeshStandardMaterial({color:c,roughness:r==null?0.85:r,metalness:0.05});}
  function box(x,y,z,w,h,d,c,parent,collide){
    var m=new T.Mesh(new T.BoxGeometry(w,h,d),mat(c));m.position.set(x,y,z);
    m.castShadow=true;m.receiveShadow=true;(parent||scene).add(m);
    if(collide)colliders.push({minX:x-w/2,maxX:x+w/2,minZ:z-d/2,maxZ:z+d/2});
    return m;
  }
  function cyl(x,y,z,r,h,c,parent){var m=new T.Mesh(new T.CylinderGeometry(r,r,h,14),mat(c));m.position.set(x,y,z);m.castShadow=true;(parent||scene).add(m);return m;}
  function canvasTex(draw,rx,ry){
    try{var cv=document.createElement("canvas");cv.width=cv.height=256;draw(cv.getContext("2d"),256);
      var tx=new T.CanvasTexture(cv);tx.wrapS=tx.wrapT=T.RepeatWrapping;tx.repeat.set(rx||1,ry||1);
      tx.encoding=T.sRGBEncoding;tx.anisotropy=4;return tx;}catch(e){return null;}
  }
  function texBox(x,y,z,w,h,d,tex,rough){
    var m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshStandardMaterial({map:tex,roughness:rough==null?0.85:rough,metalness:0.02}));
    m.position.set(x,y,z);m.receiveShadow=true;m.castShadow=true;scene.add(m);return m;
  }
  var woodTex=canvasTex(function(c,n){c.fillStyle="#4a3421";c.fillRect(0,0,n,n);
    for(var r=0;r<4;r++){c.fillStyle=["#543b26","#402c1a","#4e3722","#46301e"][r];c.fillRect(0,r*64,n,62);
      c.strokeStyle="rgba(60,40,20,.55)";c.lineWidth=2;c.beginPath();c.moveTo(0,r*64);c.lineTo(n,r*64);c.stroke();
      c.strokeStyle="rgba(90,60,30,.35)";for(var i=0;i<7;i++){c.beginPath();var yy=r*64+8+i*8;c.moveTo(0,yy);
        c.bezierCurveTo(70,yy+3,170,yy-3,n,yy+2);c.stroke();}
      c.fillStyle="rgba(60,40,20,.6)";c.fillRect((r*97)%n,r*64,2,64);}},5,4);
  var wallTex=canvasTex(function(c,n){c.fillStyle="#2b2f38";c.fillRect(0,0,n,n);
    for(var i=0;i<2600;i++){c.fillStyle="rgba(201,162,39,"+(Math.random()*0.05)+")";
      c.fillRect(Math.random()*n,Math.random()*n,2,2);}
    c.fillStyle="rgba(255,255,255,.045)";for(var x=0;x<n;x+=64)c.fillRect(x,0,30,n);c.fillStyle="rgba(201,162,39,.5)";for(var gx=0;gx<=n;gx+=64)c.fillRect(gx,0,2,n);},4,1);
  var rugTex=canvasTex(function(c,n){c.fillStyle="#101014";c.fillRect(0,0,n,n);
    c.strokeStyle="#c9a227";c.lineWidth=6;c.strokeRect(14,14,n-28,n-28);
    c.strokeStyle="rgba(245,215,110,.5)";c.lineWidth=2;c.strokeRect(30,30,n-60,n-60);
    c.fillStyle="rgba(201,162,39,.55)";for(var i=0;i<5;i++)for(var j=0;j<5;j++){
      c.save();c.translate(48+i*40,48+j*40);c.rotate(Math.PI/4);c.fillRect(-7,-7,14,14);c.restore();}},1,1);
  /* apartment */
  texBox(0,-0.06,0.6,14,0.12,12,woodTex,0.7);                  /* wood floor */
  texBox(0,0.02,0.6,6,0.04,4,rugTex,0.98);                     /* patterned rug */
  texBox(0,1.5,-5.1,14,3,0.25,wallTex,0.95);texBox(-7,1.5,0.6,0.25,3,12,wallTex,0.95);texBox(7,1.5,0.6,0.25,3,12,wallTex,0.95);
  box(-3.4,1.5,6.6,7.2,3,0.25,0x2b2f38);box(3.4,1.5,6.6,7.2,3,0.25,0x2b2f38); /* front wall with door gap */
  box(-4.6,0.35,-3.4,2.2,0.5,3.4,0x1c1c22,null,true);box(-4.6,0.68,-4.6,2.0,0.22,1.0,0xf2ead8);box(-4.6,0.62,-2.6,2.1,0.14,2.2,0x3a2c14); /* bed */
  box(4.4,0.75,-3.9,2.4,0.1,1.1,0x4a3826,null,true);box(4.4,1.25,-4.25,1.5,0.85,0.08,0x101820);box(4.4,1.25,-4.2,1.35,0.72,0.03,0x2e7fb8); /* desk+monitor */
  box(4.4,0.45,-2.7,0.7,0.12,0.7,0x222222);box(4.4,0.95,-2.35,0.7,0.9,0.1,0x222222); /* chair */
  box(-5.6,1.15,1.8,1.4,2.3,2.6,0x5a4632,null,true);box(-4.88,1.15,1.8,0.06,2.0,0.08,0xc9a227); /* wardrobe */
  box(5.9,0.95,2.2,1.3,1.9,1.2,0xb9c4cc,null,true);box(5.22,1.3,2.2,0.05,0.7,0.08,0x666666); /* fridge */
  box(6.35,1.0,-0.8,0.9,2.0,1.5,0x3d4a55,null,true);box(5.88,1.35,-0.8,0.05,0.55,0.9,0xe8a317); /* training armory cabinet */
  cyl(5.86,1.35,-0.8,0.30,0.04,0xf4f1e8).rotation.z=Math.PI/2;cyl(5.84,1.35,-0.8,0.19,0.04,0x1d1d1d).rotation.z=Math.PI/2;cyl(5.82,1.35,-0.8,0.09,0.04,0xc0392b).rotation.z=Math.PI/2; /* target rings */
  box(0.4,0.45,3.7,3.2,0.7,1.2,0x191920,null,true);box(0.4,0.95,4.15,3.2,0.7,0.35,0x191920); /* sofa */
  box(0.4,0.35,2.2,1.8,0.08,0.9,0x4a3826);box(-2.8,1.7,-4.95,2.2,1.3,0.06,0x9fc6e8); /* table + window */
  cyl(-6,0.5,5.2,0.32,1.0,0x7a4a2a);var plant=new T.Mesh(new T.SphereGeometry(0.55,12,10),mat(0x2e7d46));plant.position.set(-6,1.45,5.2);plant.castShadow=true;scene.add(plant);
  cyl(0,2.92,0.6,0.34,0.10,0x2a2f36);var shade=new T.Mesh(new T.CylinderGeometry(0.20,0.42,0.34,20,1,true),
    new T.MeshStandardMaterial({color:0xf5d76e,emissive:0xffc46b,emissiveIntensity:0.55,side:T.DoubleSide,roughness:0.6}));
  shade.position.set(0,2.72,0.6);scene.add(shade);                 /* ceiling lamp */
  box(0,0.09,-4.94,13.8,0.18,0.06,0x6b5638);box(-6.84,0.09,0.6,0.06,0.18,11.8,0x6b5638);box(6.84,0.09,0.6,0.06,0.18,11.8,0x6b5638); /* skirting */
  box(2.6,1.85,-4.94,1.5,1.0,0.06,0x3a2c14);box(2.6,1.85,-4.90,1.32,0.84,0.03,0x274156); /* picture */
  box(-6.84,1.8,-1.6,0.06,1.1,1.6,0x3a2c14);box(-6.80,1.8,-1.6,0.03,0.94,1.44,0x0e3b2e);
  box(4.4,1.02,-4.55,0.5,0.06,0.35,0x22262c);cyl(4.4,1.45,-4.45,0.035,0.8,0x22262c); /* desk lamp stand */
  var dlShade=new T.Mesh(new T.CylinderGeometry(0.10,0.20,0.22,16,1,true),
    new T.MeshStandardMaterial({color:0xffe6b8,emissive:0xffd9a0,emissiveIntensity:0.7,side:T.DoubleSide,roughness:0.6}));
  dlShade.position.set(4.4,1.9,-4.35);scene.add(dlShade);
  /* city */
  box(65,-0.06,1,34,0.12,16,0x2e3440);box(65,0.0,4.2,34,0.05,4.6,0x2c2f33); /* ground+road */
  for(var i=0;i<9;i++)box(50+i*3.8,0.04,4.2,1.8,0.02,0.22,0xf5d76e);
  var bcols=[0x2c3242,0x3a2f33,0x27313d,0x3d3428,0x33291f,0x2a2c4a];
  for(i=0;i<6;i++){var bh=7+((i*37)%9);box(52+i*5.4,bh/2,-9.5,4.6,bh,4,bcols[i],null,true);
    for(var wy=1.6;wy<bh-0.8;wy+=1.7)for(var wx=-1.4;wx<=1.4;wx+=1.4)box(52+i*5.4+wx,wy,-7.45,0.8,1.0,0.06,0xffe9a8);}
  box(56,1.6,-6.2,5,3.2,0.3,0x14161e);box(72,1.6,-6.2,6,3.2,0.3,0x191920); /* office/mall fronts */
  for(i=0;i<5;i++){cyl(52+i*6.5,1.7,7.6,0.09,3.4,0x333333);var lamp=new T.Mesh(new T.SphereGeometry(0.22,10,8),mat(0xffedb0));lamp.position.set(52+i*6.5,3.5,7.6);scene.add(lamp);
    cyl(54+i*6.5,0.7,-2.5,0.16,1.4,0x5a4632);var tree=new T.Mesh(new T.SphereGeometry(0.95,12,10),mat(0x2e7d46));tree.position.set(54+i*6.5,2.1,-2.5);tree.castShadow=true;scene.add(tree);}

  /* ---- chic black-gold apartment detailing (v83) ---- */
  (function chic(){
    var gold=0xc9a227,black=0x141419,charcoal=0x23262e,cream=0xf2ead8;
    function emissiveBox(x,y,z,w,h,d,col,inten){
      var m=new T.Mesh(new T.BoxGeometry(w,h,d),
        new T.MeshStandardMaterial({color:col,emissive:col,emissiveIntensity:inten||0.7,roughness:0.5}));
      m.position.set(x,y,z);scene.add(m);return m;
    }
    /* gold wall trim lines + panel frames */
    [-4.2,0,4.2].forEach(function(x){box(x,1.55,-4.94,3.4,2.3,0.04,charcoal);
      box(x,2.72,-4.91,3.4,0.045,0.03,gold);box(x,0.38,-4.91,3.4,0.045,0.03,gold);});
    box(0,2.86,0.6,13.8,0.07,0.08,gold);box(0,2.86,-4.94,13.8,0.07,0.08,gold);
    /* ceiling gold ring light */
    var ring=new T.Mesh(new T.TorusGeometry(0.85,0.035,10,48),
      new T.MeshStandardMaterial({color:gold,emissive:0xffc46b,emissiveIntensity:0.9,roughness:0.35,metalness:0.6}));
    ring.rotation.x=Math.PI/2;ring.position.set(0,2.88,0.6);scene.add(ring);
    /* wall sconces with warm glow */
    [[-6.8,-1.6],[6.8,-1.6],[-6.8,4.4],[6.8,4.4]].forEach(function(w){
      box(w[0],2.05,w[1],0.10,0.34,0.16,gold);
      emissiveBox(w[0]>0?w[0]-0.09:w[0]+0.09,2.12,w[1],0.07,0.20,0.12,0xffd9a0,1.0);});
    /* window: night city glow, gold frame, curtains */
    emissiveBox(-2.8,1.7,-4.97,2.3,1.4,0.04,0x35507a,0.55);
    [[-3.95],[ -1.65]].forEach(function(x){box(x[0],1.7,-4.90,0.34,1.75,0.10,0x2a1f3d);});
    box(-2.8,2.48,-4.90,2.7,0.06,0.06,gold);
    for(var wi=0;wi<14;wi++)emissiveBox(-3.75+(wi%7)*0.32,1.25+Math.floor(wi/7)*0.55,-4.94,0.10,0.14,0.02,0xffe9a8,0.9);
    /* bed: headboard, gold trim, pillows, folded throw */
    box(-4.6,1.05,-5.0,2.3,1.5,0.16,black);box(-4.6,1.82,-4.95,2.3,0.06,0.06,gold);
    box(-5.15,0.78,-4.55,0.85,0.20,0.55,cream);box(-4.05,0.78,-4.55,0.85,0.20,0.55,cream);
    box(-4.6,0.72,-1.95,2.15,0.10,0.55,gold);
    /* sofa cushions + gold pillows, coffee table books/vase */
    [-0.75,0.4,1.55].forEach(function(x){box(x,0.86,4.02,1.0,0.55,0.22,0x22222b);});
    box(-0.55,0.82,3.85,0.42,0.42,0.16,gold);box(1.35,0.82,3.85,0.42,0.42,0.16,0x6b5510);
    box(0.05,0.43,2.2,0.5,0.07,0.36,0x7a2e35);box(0.08,0.50,2.2,0.44,0.06,0.32,0x274156);
    cyl(0.85,0.58,2.2,0.09,0.34,gold);
    /* desk: keyboard, gold lamp arm already, monitor glow strip */
    box(4.4,0.84,-3.55,1.1,0.035,0.38,black);emissiveBox(4.4,0.87,-3.55,1.02,0.012,0.30,0xc9a227,0.35);
    box(5.35,0.92,-3.9,0.34,0.24,0.05,black);
    /* wardrobe mirror with gold frame */
    box(-4.86,1.2,1.8,0.05,1.9,1.7,gold);emissiveBox(-4.83,1.2,1.8,0.03,1.78,1.58,0x8fa9bd,0.25);
    /* fridge steel + gold handle */
    box(5.22,1.3,2.2,0.05,0.7,0.08,gold);
    /* floor lamp arc by sofa */
    cyl(2.6,0.85,4.5,0.035,1.7,black);
    var fl=new T.Mesh(new T.CylinderGeometry(0.16,0.30,0.36,18,1,true),
      new T.MeshStandardMaterial({color:0xf5d76e,emissive:0xffc46b,emissiveIntensity:0.65,side:T.DoubleSide,roughness:0.6}));
    fl.position.set(2.6,1.82,4.5);scene.add(fl);
    /* entrance door: black with gold frame/handle (gap centre south) */
    box(-0.72,1.5,6.55,0.10,3.0,0.12,gold);box(0.72,1.5,6.55,0.10,3.0,0.12,gold);
    box(0,2.98,6.55,1.55,0.10,0.12,gold);
    /* city signs: gold SECURITY / MALL boards */
    function sign(x,y,z,text){
      try{var cv=document.createElement("canvas");cv.width=512;cv.height=96;
        var c=cv.getContext("2d");c.fillStyle="#101014";c.fillRect(0,0,512,96);
        c.strokeStyle="#c9a227";c.lineWidth=5;c.strokeRect(5,5,502,86);
        c.fillStyle="#f5d76e";c.font="bold 52px Arial";c.textAlign="center";c.textBaseline="middle";
        c.fillText(text,256,50);
        var tx=new T.CanvasTexture(cv);tx.encoding=T.sRGBEncoding;
        var m=new T.Mesh(new T.PlaneGeometry(4.4,0.82),
          new T.MeshStandardMaterial({map:tx,emissive:0xffffff,emissiveMap:tx,emissiveIntensity:0.55,roughness:0.6}));
        m.position.set(x,y,z);scene.add(m);}catch(e){}
    }
    sign(56,3.55,-6.0,"SECURITY");sign(72,3.55,-6.0,"MALL · مرکز خرید");
    /* sidewalk gold edge + planters */
    box(65,0.03,6.65,34,0.06,0.18,gold);
    for(var pi=0;pi<4;pi++){box(54+pi*7,0.32,6.9,1.1,0.55,0.7,charcoal);
      var bush=new T.Mesh(new T.SphereGeometry(0.48,12,10),mat(0x1e4d33));
      bush.position.set(54+pi*7,0.85,6.9);bush.castShadow=true;scene.add(bush);}
  })();
  /* patrol car */
  var car=new T.Group();car.position.set(64,0,2.6);scene.add(car);
  box(0,0.55,0,4.4,0.75,1.9,0x16283f,car);box(-0.2,1.15,0,2.3,0.65,1.7,0x9fc6e8,car);box(0,0.98,0,4.45,0.16,1.95,0xc9a227,car);
  [[-1.5,-0.95],[1.5,-0.95],[-1.5,0.95],[1.5,0.95]].forEach(function(w){var wh=cyl(w[0],0.36,w[1],0.36,0.24,0x111111,car);wh.rotation.x=Math.PI/2;});
  box(-0.2,1.58,0,0.9,0.16,0.4,0x2255cc,car);
  colliders.push({minX:61.7,maxX:66.3,minZ:1.6,maxZ:3.6});
  S.colliders=colliders;S.scene=scene;S.camera=camera;S.pr=pr;S.frameMs=16;
  S.rebuildChar=function(){if(S.char)scene.remove(S.char.g);S.char=buildCharacter(T,mat);scene.add(S.char.g);};
  S.rebuildChar();
  function resize(){var w=S.stage.clientWidth||innerWidth,h=S.stage.clientHeight||innerHeight;renderer.setSize(w,h);camera.aspect=w/h;camera.updateProjectionMatrix();}
  S.resize=resize;resize();addEventListener("resize",resize);
}
function buildCharacter(T,mat){
  var av=S.avatar,g=new T.Group();
  function M(c,r){return mat(c,r==null?0.8:r);}
  function sph(parent,x,y,z,rx,ry,rz,c,r){
    var m=new T.Mesh(new T.SphereGeometry(1,18,14) /* v83 lighter spheres for detailed character */,M(c,r));m.position.set(x,y,z);m.scale.set(rx,ry,rz);
    m.castShadow=true;parent.add(m);return m;
  }
  function cyl(parent,x,y,z,rt,rb,h,c,r,seg){
    var m=new T.Mesh(new T.CylinderGeometry(rt,rb,h,seg||18),M(c,r));m.position.set(x,y,z);
    m.castShadow=true;parent.add(m);return m;
  }
  function box(parent,x,y,z,w,h,d,c,r){
    var m=new T.Mesh(new T.BoxGeometry(w,h,d),M(c,r));m.position.set(x,y,z);m.castShadow=true;parent.add(m);return m;
  }
  function limbSeg(parent,x,y,z,len,r1,r2,c){
    var m=cyl(parent,x,y-len/2,z,r1,r2,len,c,0.82);sph(parent,x,y,z,r1,r1*0.9,r1,c,0.82);return m;
  }
  /* v83 detail helpers: seams, cuffs, straps, stitching */
  function ring(parent,x,y,z,r,tube,c){
    try{var m=new T.Mesh(new T.TorusGeometry(r,tube,8,28),M(c,0.85));
      m.position.set(x,y,z);m.rotation.x=Math.PI/2;m.castShadow=true;parent.add(m);return m;}catch(e){return null;}
  }
  function seam(parent,x,y,z,w,h,d){return box(parent,x,y,z,w,h,d,0x2b333d,0.95);}
  function stitch(parent,x,y,z,w,h,d){return box(parent,x,y,z,w,h,d,0x8a6d1f,0.9);}
  function strap(parent,x,y,z,w,h,d,c){var m=box(parent,x,y,z,w,h,d,c||0x05070a,0.95);return m;}
  function button(parent,x,y,z){return sph(parent,x,y,z,0.011,0.011,0.006,0xc9a227,0.35);}
  /* v83 human-like skin: subtle pore/noise canvas texture, warm subsurface
     tint, lower roughness on nose/ears; procedural PWA limit, not a GLB. */
  var skinMat=null;
  try{
    var skc=document.createElement("canvas");skc.width=256;skc.height=256;
    var skx=skc.getContext("2d");skx.fillStyle=av.skin;skx.fillRect(0,0,256,256);
    for(var ski=0;ski<2600;ski++){
      var skv=Math.random();
      skx.fillStyle=skv<0.5?"rgba(90,45,25,0.10)":(skv<0.85?"rgba(255,220,190,0.10)":"rgba(150,70,45,0.13)");
      skx.beginPath();skx.arc(Math.random()*256,Math.random()*256,0.5+Math.random()*1.4,0,7);skx.fill();}
    for(var skl=0;skl<26;skl++){skx.strokeStyle="rgba(100,55,35,0.07)";skx.lineWidth=1;
      skx.beginPath();var sky=Math.random()*256;skx.moveTo(0,sky);
      skx.bezierCurveTo(80,sky+8*(Math.random()-0.5),170,sky+8*(Math.random()-0.5),256,sky);skx.stroke();}
    var sktex=new T.CanvasTexture(skc);sktex.encoding=T.sRGBEncoding;
    sktex.wrapS=sktex.wrapT=T.RepeatWrapping;sktex.repeat.set(2,2);
    skinMat=new T.MeshPhysicalMaterial({map:sktex,color:0xffffff,roughness:0.58,metalness:0,
      clearcoat:0.08,clearcoatRoughness:0.7,sheen:0.25,
      emissive:new T.Color(av.skin),emissiveIntensity:0.045});
  }catch(e){skinMat=null;}
  function sphSkin(parent,x,y,z,rx,ry,rz){
    var m=sph(parent,x,y,z,rx,ry,rz,av.skin,0.58);
    if(skinMat)m.material=skinMat;return m;
  }
  function strand(parent,x,y,z,len,rad,c,tilt,roll){
    var m=cyl(parent,x,y,z,rad*0.55,rad,len,c,0.96,5);
    m.rotation.x=tilt||0;m.rotation.z=roll||0;return m;
  }
  /* natural proportions: total ~1.82 units, head ~1/7.5 of height */
  var hips=new T.Group();hips.position.y=0.96;g.add(hips);
  sph(hips,0,0.0,0,0.20,0.13,0.14,av.uniform,0.85);                 /* pelvis */
  sph(hips,-0.095,-0.015,-0.085,0.095,0.10,0.075,av.uniform,0.88);  /* glute L */
  sph(hips,0.095,-0.015,-0.085,0.095,0.10,0.075,av.uniform,0.88);   /* glute R */
  sph(hips,-0.10,0.045,0.105,0.085,0.075,0.055,av.uniform,0.88);    /* hip flexor L */
  sph(hips,0.10,0.045,0.105,0.085,0.075,0.055,av.uniform,0.88);     /* hip flexor R */
  seam(hips,0,0.02,0.148,0.012,0.13,0.008);                          /* trouser fly seam */
  stitch(hips,-0.035,0.02,0.148,0.006,0.12,0.006);stitch(hips,0.035,0.02,0.148,0.006,0.12,0.006);
  [-0.13,0.13].forEach(function(x){                                  /* front slash pockets */
    var pk=box(hips,x,0.055,0.125,0.11,0.025,0.02,0x171d24,0.9);pk.rotation.z=x<0?0.5:-0.5;
    stitch(hips,x,0.075,0.14,0.10,0.006,0.006);});
  var belt=cyl(hips,0,0.13,0,0.21,0.195,0.095,0x14171c,0.55,28);belt.scale.z=0.82; /* duty belt */
  ring(hips,0,0.178,0,0.205,0.008,0x2b333d);ring(hips,0,0.082,0,0.20,0.008,0x2b333d);
  [-0.16,-0.08,0.08,0.16].forEach(function(x){box(hips,x,0.13,0.155,0.028,0.11,0.018,0x05070a,0.9);}); /* belt loops */
  box(hips,0,0.13,0.175,0.105,0.065,0.022,0x2b333d,0.4);            /* buckle frame */
  box(hips,0,0.13,0.188,0.075,0.04,0.012,0xc9a227,0.3);             /* buckle plate */
  box(hips,0,0.13,0.196,0.03,0.018,0.008,0x14100c,0.4);
  [-1,1].forEach(function(sd){                                       /* belt pouches + flaps */
    box(hips,0.205*sd,0.06,0.03,0.075,0.15,0.10,0x171d24,0.9);
    box(hips,0.205*sd,0.135,0.03,0.08,0.035,0.105,0x05070a,0.95);
    button(hips,0.245*sd,0.12,0.03);
    seam(hips,0.245*sd,0.05,0.03,0.006,0.10,0.07);});
  box(hips,0.215,-0.03,0.06,0.06,0.17,0.09,0x0d1116,0.7);           /* training holster R */
  strap(hips,0.215,0.045,0.06,0.065,0.025,0.095);
  box(hips,-0.21,-0.02,-0.04,0.07,0.14,0.09,0x11151a,0.92);         /* dump pouch L */
  try{var cara=new T.Mesh(new T.TorusGeometry(0.032,0.007,8,22),M(0xc9a227,0.35));
    cara.position.set(-0.20,0.10,0.12);cara.castShadow=true;hips.add(cara);}catch(e){} /* carabiner */
  var torso=new T.Group();torso.position.y=0.16;hips.add(torso);
  var chest=cyl(torso,0,0.28,0,0.235,0.185,0.56,av.uniform,0.85,24);chest.scale.z=0.72; /* tapered torso */
  sph(torso,0,0.52,0,0.25,0.11,0.16,av.uniform,0.85);               /* shoulders/upper chest */
  sph(torso,-0.115,0.44,0.115,0.115,0.09,0.07,av.uniform,0.88);    /* pectoral L */
  sph(torso,0.115,0.44,0.115,0.115,0.09,0.07,av.uniform,0.88);     /* pectoral R */
  sph(torso,0,0.16,0.115,0.14,0.16,0.06,av.uniform,0.9);           /* abdomen */
  seam(torso,0,0.30,0.172,0.010,0.42,0.006);                        /* shirt centre seam */
  [-0.045,0.045].forEach(function(x){stitch(torso,x,0.30,0.172,0.005,0.40,0.005);});
  var vestF=box(torso,0,0.27,0.15,0.41,0.47,0.075,av.vest,0.94);vestF.rotation.x=0.04;
  var vestB=box(torso,0,0.27,-0.15,0.41,0.47,0.075,av.vest,0.94);
  [-1,1].forEach(function(sd){                                      /* vest side panels + cummerbund */
    box(torso,0.215*sd,0.24,0,0.045,0.38,0.24,av.vest,0.94);
    [0.36,0.28,0.20,0.12].forEach(function(y){strap(torso,0.242*sd,y,0,0.012,0.026,0.20);});
    var sh=box(torso,0.145*sd,0.545,0,0.13,0.045,0.30,av.vest,0.94);sh.rotation.z=sd*-0.10; /* shoulder strap */
    box(torso,0.145*sd,0.575,0.10,0.09,0.02,0.07,0x2b333d,0.6);    /* strap buckle */
    stitch(torso,0.145*sd,0.57,0,0.10,0.006,0.24);});
  /* v83 MOLLE grid: horizontal + vertical webbing, front and back */
  [0.46,0.38,0.30,0.22].forEach(function(y){
    strap(torso,0,y,0.192,0.37,0.026,0.014);strap(torso,0,y,-0.192,0.37,0.026,0.014);});
  [-0.16,-0.08,0,0.08,0.16].forEach(function(x){
    seam(torso,x,0.34,0.193,0.014,0.28,0.008);seam(torso,x,0.34,-0.193,0.014,0.28,0.008);});
  [-0.14,0,0.14].forEach(function(x){                               /* triple mag pouches */
    box(torso,x,0.125,0.20,0.11,0.17,0.055,0x171d24,0.94);
    box(torso,x,0.205,0.205,0.11,0.035,0.06,0x05070a,0.95);         /* flap */
    strap(torso,x,0.16,0.232,0.028,0.09,0.010);
    button(torso,x,0.19,0.238);
    stitch(torso,x-0.045,0.12,0.23,0.006,0.13,0.006);stitch(torso,x+0.045,0.12,0.23,0.006,0.13,0.006);});
  box(torso,0,0.545,0.185,0.20,0.055,0.03,0x171d24,0.94);          /* admin pouch */
  seam(torso,0,0.545,0.202,0.17,0.008,0.006);
  /* backpack: shell, pockets, zips, straps, drag handle, hydration tube */
  var pack=box(torso,0,0.29,-0.25,0.37,0.50,0.13,0x0d1116,0.94);
  box(torso,0,0.16,-0.325,0.28,0.20,0.035,0x141a21,0.94);          /* lower pocket */
  box(torso,0,0.43,-0.32,0.24,0.13,0.03,0x141a21,0.94);            /* upper pocket */
  seam(torso,0,0.255,-0.345,0.26,0.010,0.008);seam(torso,0,0.49,-0.338,0.22,0.010,0.008);
  [-0.10,0.10].forEach(function(x){strap(torso,x,0.29,-0.322,0.035,0.46,0.014);
    box(torso,x,0.29,-0.335,0.05,0.045,0.016,0x2b333d,0.55);});
  box(torso,0,0.42,-0.345,0.20,0.045,0.012,0xc9a227,0.45);         /* gold back emblem strip */
  try{var drag=new T.Mesh(new T.TorusGeometry(0.055,0.011,8,22,Math.PI),M(0x05070a,0.9));
    drag.position.set(0,0.545,-0.25);drag.castShadow=true;torso.add(drag);}catch(e){}
  var tube=cyl(torso,0.20,0.42,-0.10,0.012,0.012,0.34,0x2b333d,0.7,10);tube.rotation.x=0.5;tube.rotation.z=0.25;
  [-0.13,0.13].forEach(function(x){                                 /* chest pockets, flaps, buttons */
    box(torso,x,0.36,0.195,0.125,0.105,0.022,av.vest,0.94);
    box(torso,x,0.415,0.20,0.13,0.032,0.026,0x05070a,0.95);
    button(torso,x,0.40,0.216);
    stitch(torso,x-0.055,0.36,0.208,0.006,0.09,0.006);stitch(torso,x+0.055,0.36,0.208,0.006,0.09,0.006);});
  box(torso,0,0.30,0.196,0.020,0.44,0.010,0xc9a227,0.35);          /* gold zipper */
  for(var zi=0;zi<11;zi++)box(torso,0,0.11+zi*0.038,0.204,0.032,0.010,0.006,0x8a6d1f,0.5); /* zip teeth */
  [-0.24,0.24].forEach(function(x){var ep=box(torso,x,0.60,0,0.17,0.035,0.13,av.uniform,0.85);ep.rotation.z=x<0?0.16:-0.16;
    box(torso,x,0.625,0,0.10,0.012,0.05,0xc9a227,0.4);});          /* epaulettes */
  /* SECURITY patch (canvas texture, original) */
  try{
    var pc=document.createElement("canvas");pc.width=256;pc.height=64;var px=pc.getContext("2d");
    px.fillStyle="#10151d";px.fillRect(0,0,256,64);px.strokeStyle="#c9a227";px.lineWidth=5;px.strokeRect(4,4,248,56);
    px.fillStyle="#f5d76e";px.font="bold 34px Arial";px.textAlign="center";px.textBaseline="middle";px.fillText("SECURITY",128,34);
    var ptex=new T.CanvasTexture(pc);ptex.encoding=T.sRGBEncoding;
    var patch=new T.Mesh(new T.PlaneGeometry(0.24,0.06),new T.MeshStandardMaterial({map:ptex,roughness:0.8}));
    patch.position.set(0,0.475,0.188);torso.add(patch);
  }catch(e){}
  box(torso,0.15,0.42,0.19,0.10,0.035,0.015,0xd8d8d8,0.35);        /* name tag */
  box(torso,-0.27,0.40,0.10,0.075,0.20,0.06,0x111417,0.55);        /* radio */
  cyl(torso,-0.27,0.60,0.10,0.008,0.008,0.22,0x111417,0.5,8);      /* antenna */
  sph(torso,-0.27,0.515,0.135,0.018,0.018,0.012,0x2e7d46,0.4);     /* radio light */
  /* neck + head */
  var neck=cyl(torso,0,0.66,0,0.062,0.078,0.15,av.skin,0.6);if(skinMat)neck.material=skinMat;
  sphSkin(torso,0,0.625,0.055,0.028,0.035,0.028); /* Adam apple / throat */
  [-1,1].forEach(function(sd){var trap=sph(torso,0.105*sd,0.60,-0.02,0.085,0.045,0.075,av.uniform,0.88);trap.rotation.z=sd*-0.35;}); /* trapezius */
  var collar=cyl(torso,0,0.615,0,0.115,0.135,0.07,av.uniform,0.85,20);collar.scale.z=0.85;
  var headG=new T.Group();headG.position.y=0.70;torso.add(headG);
  sphSkin(headG,0,0.17,-0.004,0.112,0.142,0.118);                 /* skull, adult proportion */
  sphSkin(headG,0,0.055,0.016,0.092,0.084,0.098);                 /* jaw/cheeks */
  sphSkin(headG,-0.072,0.045,0.045,0.038,0.052,0.045);            /* jaw angle L */
  sphSkin(headG,0.072,0.045,0.045,0.038,0.052,0.045);             /* jaw angle R */
  sphSkin(headG,0,0.005,0.075,0.045,0.032,0.04);                  /* chin */
  sphSkin(headG,0,0.238,0.088,0.082,0.026,0.045);                 /* brow ridge */
  sphSkin(headG,-0.062,0.10,0.082,0.044,0.038,0.038);             /* cheekbones */
  sphSkin(headG,0.062,0.10,0.082,0.044,0.038,0.038);
  sphSkin(headG,-0.115,0.16,-0.002,0.020,0.042,0.030);            /* ears */
  sphSkin(headG,-0.128,0.16,0.004,0.008,0.024,0.016);
  sphSkin(headG,0.115,0.16,-0.002,0.020,0.042,0.030);
  sphSkin(headG,0.128,0.16,0.004,0.008,0.024,0.016);
  /* v83 range headset: ear cups + head band + mic boom */
  [-0.125,0.125].forEach(function(x){var cup=cyl(headG,x,0.165,0,0.052,0.052,0.035,0x0a0c0f,0.55,20);
    cup.rotation.z=Math.PI/2;sph(headG,x*1.04,0.165,0,0.012,0.032,0.032,0xc9a227,0.45);});
  try{var band=new T.Mesh(new T.TorusGeometry(0.128,0.016,10,28,Math.PI),M(0x0a0c0f,0.55));
    band.position.set(0,0.175,-0.005);band.castShadow=true;headG.add(band);}catch(e){}
  var mic=cyl(headG,-0.105,0.075,0.075,0.007,0.007,0.14,0x0a0c0f,0.5,8);mic.rotation.x=1.15;mic.rotation.z=0.35;

  /* Real face photo (window.FACE, 280x294) on a curved head shell.
     Source UV mapping preserved from uploaded prototype: centre (130,135),
     x scale 115, y scale 145 -> correct aspect, no stretched sticker.
     Canvas feathering blends edges into procedural skin; fallback = procedural face. */
  var procFace=new T.Group();headG.add(procFace);
  var nose=sphSkin(procFace,0,0.14,0.118,0.022,0.052,0.034);nose.rotation.x=0.22; /* nose bridge */
  sphSkin(procFace,0,0.098,0.126,0.032,0.020,0.022);                   /* nose tip/base */
  sphSkin(procFace,-0.026,0.092,0.116,0.016,0.013,0.014);              /* nostril wing L */
  sphSkin(procFace,0.026,0.092,0.116,0.016,0.013,0.014);               /* nostril wing R */
  sph(procFace,-0.013,0.084,0.132,0.007,0.005,0.004,0x4a2c20,0.8);
  sph(procFace,0.013,0.084,0.132,0.007,0.005,0.004,0x4a2c20,0.8);
  sphSkin(procFace,0,0.066,0.108,0.014,0.018,0.012);                   /* philtrum */
  var lips=sph(procFace,0,0.046,0.106,0.040,0.013,0.017,0x8f5048,0.52);
  sph(procFace,0,0.032,0.104,0.034,0.011,0.015,0xa36458,0.55);         /* lower lip */
  [-0.048,0.048].forEach(function(x){
    sph(procFace,x,0.205,0.108,0.030,0.020,0.016,0xf4f1ea,0.35);       /* eye white */
    sph(procFace,x,0.205,0.121,0.0145,0.0145,0.008,0x3a2415,0.3);      /* iris */
    sph(procFace,x,0.205,0.128,0.007,0.007,0.004,0x0a0a0a,0.25);       /* pupil */
    sph(procFace,x+0.005,0.212,0.131,0.0035,0.0035,0.002,0xffffff,0.2);/* highlight */
    var lid=sph(procFace,x,0.222,0.106,0.032,0.010,0.014,av.skin,0.65);/* upper lid */
    var brow=box(procFace,x,0.252,0.112,0.062,0.013,0.016,av.hairColor,0.9);brow.rotation.z=x<0?-0.10:0.10;
  });
  if(av.hair!=="bald"){
    var hair=sph(headG,0,0.235,-0.018,0.122,0.115,0.126,av.hairColor,0.92);
    hair.scale.y*=av.hair==="buzz"?0.72:0.92; /* v83 fix: was =1, unit-sphere cone head */
    sph(headG,0,0.20,-0.075,0.115,0.13,0.07,av.hairColor,0.92);     /* back hair */
    if(av.hair==="short"||av.hair==="mohawk"){
      sph(headG,-0.105,0.19,-0.01,0.035,0.085,0.09,av.hairColor,0.92); /* sides */
      sph(headG,0.105,0.19,-0.01,0.035,0.085,0.09,av.hairColor,0.92);
      sph(headG,0,0.30,0.035,0.095,0.035,0.07,av.hairColor,0.92);  /* fringe/top volume */
    }
    if(av.hair==="mohawk")box(headG,0,0.34,-0.01,0.045,0.07,0.20,av.hairColor,0.92);
  }
  if(av.beard){
    /* salt-and-pepper jaw beard: layered spheres along jaw, mouth left visible */
    sph(procFace,0,0.005,0.055,0.095,0.075,0.085,av.beardColor,0.97);
    sph(procFace,-0.075,0.055,0.045,0.045,0.075,0.06,av.beardColor,0.97);
    sph(procFace,0.075,0.055,0.045,0.045,0.075,0.06,av.beardColor,0.97);
    sph(procFace,0,-0.035,0.075,0.065,0.05,0.055,av.beardColor,0.97);  /* chin */
    sph(procFace,-0.035,0.075,0.105,0.045,0.016,0.025,av.beardColor,0.97); /* moustache */
    sph(procFace,0.035,0.075,0.105,0.045,0.016,0.025,av.beardColor,0.97);
    sph(procFace,-0.045,-0.01,0.105,0.04,0.045,0.03,0x8a8a8a,0.97);    /* grey patches */
    sph(procFace,0.05,0.0,0.10,0.035,0.04,0.028,0x9a9a9a,0.97);
    sph(procFace,0,-0.055,0.085,0.045,0.03,0.03,0x7d7d7d,0.97);
  }

  /* v83 human hair/beard strands: layered clumps, irregular hairline,
     sideburns and grey-mixed beard strands (not a smooth cartoon cap). */
  if(av.hair!=="bald"){
    var hairShades=[av.hairColor,0x241a12,0x2e2118,0x17120e,0x3a2a1c];
    for(var hi=0;hi<54;hi++){
      var ha=(hi/54)*Math.PI*2,hr=0.085+((hi*37)%10)/10*0.032;
      var hx=Math.sin(ha)*hr,hz=Math.cos(ha)*hr*0.92-0.018;
      var hy=0.285-Math.abs(Math.sin(ha))*0.055-((hi*13)%7)*0.006;
      if(hz>0.075&&Math.abs(hx)<0.055)continue; /* keep forehead/hairline open */
      strand(headG,hx,hy,hz,0.075+((hi*17)%6)*0.012,0.0075,
        hairShades[hi%hairShades.length],Math.cos(ha)*0.55,-Math.sin(ha)*0.55);
    }
    [-1,1].forEach(function(sd){ /* sideburns into beard */
      for(var si=0;si<7;si++)strand(headG,0.104*sd,0.145-si*0.012,0.035-si*0.004,
        0.045,0.006,hairShades[si%hairShades.length],0.08,sd*0.10);
    });
  }
  if(av.beard){
    var beardShades=[av.beardColor,0x2e2118,0x4a3a2c,0x8a8a8a,0x6f6f6f,0x9a9a9a];
    for(var bi2=0;bi2<64;bi2++){
      var ba=-1.15+(bi2/63)*2.3;
      var bx=Math.sin(ba)*0.088,bz=0.035+Math.cos(ba)*0.062;
      var by=0.035-Math.cos(ba)*0.045-((bi2*11)%5)*0.007;
      if(Math.abs(bx)<0.038&&by>0.015)continue; /* mouth stays visible */
      strand(procFace,bx,by,bz,0.052+((bi2*19)%6)*0.009,0.0058,
        beardShades[bi2%beardShades.length],0.18+Math.cos(ba)*0.12,-Math.sin(ba)*0.22);
    }
  }

  (function addPhotoFace(){
    if(typeof window==="undefined"||!window.FACE)return;
    try{
      var fg=new T.SphereGeometry(1,48,36,0.12,Math.PI-0.24,Math.PI*0.20,Math.PI*0.80);
      var P=fg.attributes.position,U=fg.attributes.uv;
      for(var i=0;i<P.count;i++)U.setXY(i,(130+P.getX(i)*115)/280,1-(135-P.getY(i)*145)/294);
      var cv=document.createElement("canvas");cv.width=560;cv.height=588;
      var tex=new T.CanvasTexture(cv);tex.encoding=T.sRGBEncoding;tex.anisotropy=8;
      var fm=new T.MeshStandardMaterial({map:tex,transparent:true,roughness:0.62,metalness:0,
        emissive:0x2a2a2a,emissiveMap:tex,polygonOffset:true,polygonOffsetFactor:-2,depthWrite:false});
      var shell=new T.Mesh(fg,fm);shell.position.set(0,0.17,0.0015);shell.scale.set(0.1165,0.1465,0.1235);
      shell.visible=false;shell.renderOrder=3;headG.add(shell);
      var img=new Image();
      img.onload=function(){
        var c=cv.getContext("2d");c.clearRect(0,0,560,588);
        try{c.filter="contrast(1.04) saturate(1.03) brightness(1.01)";}catch(e){}
        c.drawImage(img,0,0,560,588); /* full 280x294 frame, aspect preserved */
        try{c.filter="none";}catch(e){}
        /* feather elliptical edges into skin underneath (no hard sticker rim) */
        c.globalCompositeOperation="destination-in";
        var gr=c.createRadialGradient(280,286,120,280,294,292);
        gr.addColorStop(0,"rgba(0,0,0,1)");gr.addColorStop(0.72,"rgba(0,0,0,1)");
        gr.addColorStop(0.90,"rgba(0,0,0,0.55)");gr.addColorStop(1,"rgba(0,0,0,0)");
        c.fillStyle=gr;c.save();c.translate(280,294);c.scale(0.92,1);c.translate(-280,-294);
        c.fillRect(0,0,560,588);c.restore();
        c.globalCompositeOperation="source-over";
        tex.needsUpdate=true;shell.visible=true;procFace.visible=false;
        if(S)S.facePhotoReady=true;
      };
      img.onerror=function(){shell.visible=false;procFace.visible=true;};
      img.src=window.FACE;
    }catch(e){procFace.visible=true;}
  })();
  function arm(side){
    var pivot=new T.Group();pivot.position.set(0.27*side,0.54,0);torso.add(pivot);
    sph(pivot,0,0,0,0.088,0.092,0.088,av.uniform,0.85);             /* shoulder */
    limbSeg(pivot,0.015*side,0,0,0.30,0.068,0.055,av.uniform);      /* upper arm */
    var elbow=new T.Group();elbow.position.set(0.02*side,-0.30,0);elbow.rotation.x=-0.18;pivot.add(elbow);
    limbSeg(elbow,0,0,0,0.27,0.052,0.042,av.uniform);               /* forearm */
    /* v83 arm anatomy + sleeve detail (after elbow: animator index safe) */
    sph(pivot,0.03*side,-0.045,0,0.075,0.085,0.075,av.uniform,0.88);/* deltoid cap */
    sph(pivot,0.015*side,-0.14,0.035,0.058,0.095,0.05,av.uniform,0.88); /* bicep */
    sph(pivot,0.015*side,-0.16,-0.04,0.055,0.10,0.045,av.uniform,0.9);  /* tricep */
    ring(pivot,0.015*side,-0.055,0,0.070,0.007,0x2b333d);           /* sleeve seam */
    ring(pivot,0.018*side,-0.27,0,0.057,0.007,0x2b333d);            /* sleeve cuff seam */
    seam(pivot,0.082*side,-0.16,0,0.007,0.20,0.010);                /* outer sleeve seam */
    box(pivot,0.02*side,-0.235,0.052,0.085,0.07,0.018,0x171d24,0.92); /* sleeve pocket */
    stitch(pivot,0.02*side,-0.205,0.063,0.075,0.006,0.006);
    sph(elbow,0,-0.01,-0.045,0.045,0.055,0.03,0x0a0c0f,0.75);       /* elbow pad */
    strap(elbow,0,-0.055,0,0.105,0.022,0.105);
    sph(elbow,0,-0.10,0.025,0.05,0.085,0.045,av.uniform,0.88);      /* forearm flexors */
    sph(elbow,0,-0.13,-0.03,0.047,0.09,0.04,av.uniform,0.9);        /* forearm extensors */
    ring(elbow,0,-0.235,0,0.047,0.008,0x05070a);                    /* glove wrist strap */
    /* v83 tactical glove: palm, knuckle pad, fingers, thumb */
    sph(elbow,0,-0.295,0.012,0.047,0.062,0.038,0x0a0c0f,0.72);
    box(elbow,0,-0.265,0.045,0.075,0.035,0.018,0x171d24,0.65);      /* knuckle guard */
    [-0.033,-0.011,0.011,0.033].forEach(function(fx,fi){
      var fl=[0.062,0.075,0.072,0.055][fi];
      var fg=cyl(elbow,fx,-0.345-fl/2,0.018,0.0105,0.009,fl,0x0a0c0f,0.72,10);
      sph(elbow,fx,-0.345-fl,0.018,0.010,0.012,0.010,0x0a0c0f,0.72);});
    var th=cyl(elbow,-0.05*side,-0.325,0.03,0.012,0.010,0.065,0x0a0c0f,0.72,10);
    th.rotation.z=0.55*side;th.rotation.x=-0.3;
    if(side<0){var watch=cyl(elbow,0,-0.215,0,0.054,0.054,0.032,0x14181f,0.4);
      box(elbow,0,-0.215,0.052,0.045,0.045,0.014,0x0b0f14,0.3);     /* watch face */
      box(elbow,0,-0.215,0.061,0.034,0.034,0.004,0x9fd8e8,0.2);}
    /* German flag patch on the upper arm (v83, per reference image):
       curved black-red-gold sleeve patch with gold border, wrapped on the
       outer upper arm so it follows arm swing; added last so the elbow
       child index used by the animator stays unchanged. */
    try{
      var fc=document.createElement("canvas");fc.width=256;fc.height=144;
      var fx=fc.getContext("2d");
      fx.fillStyle="#0a0a0a";fx.fillRect(0,0,256,48);
      fx.fillStyle="#dd0000";fx.fillRect(0,48,256,48);
      fx.fillStyle="#ffcc00";fx.fillRect(0,96,256,48);
      /* Iran flag patch below German patch (v83, per reference) */
      var ic=document.createElement("canvas");ic.width=256;ic.height=144;
      var ix=ic.getContext("2d");
      ix.fillStyle="#239f40";ix.fillRect(0,0,256,48);
      ix.fillStyle="#ffffff";ix.fillRect(0,48,256,48);
      ix.fillStyle="#da0000";ix.fillRect(0,96,256,48);
      ix.fillStyle="#c9a227";ix.beginPath();ix.arc(128,72,13,0,7);ix.fill();
      ix.strokeStyle="#c9a227";ix.lineWidth=10;ix.strokeRect(5,5,246,134);
      var itex=new T.CanvasTexture(ic);itex.encoding=T.sRGBEncoding;itex.anisotropy=8;
      fx.fillStyle="rgba(0,0,0,0.16)";for(var fy=6;fy<144;fy+=10)fx.fillRect(0,fy,256,2); /* fabric weave */
      fx.strokeStyle="#c9a227";fx.lineWidth=10;fx.strokeRect(5,5,246,134);
      var ftex=new T.CanvasTexture(fc);ftex.encoding=T.sRGBEncoding;ftex.anisotropy=8;
      var thetaC=side>0?Math.PI/2:-Math.PI/2,thetaLen=1.6;
      var flag=new T.Mesh(
        new T.CylinderGeometry(0.068,0.066,0.062,24,1,true,thetaC-thetaLen/2,thetaLen),
        new T.MeshStandardMaterial({map:ftex,roughness:0.85,metalness:0,
          polygonOffset:true,polygonOffsetFactor:-2}));
      flag.position.set(0.015*side,-0.10,0);flag.castShadow=true;
      flag.name="german-flag-patch";pivot.add(flag);
      var iflag=new T.Mesh(
        new T.CylinderGeometry(0.064,0.062,0.056,24,1,true,thetaC-thetaLen/2,thetaLen),
        new T.MeshStandardMaterial({map:itex,roughness:0.85,metalness:0,
          polygonOffset:true,polygonOffsetFactor:-2}));
      iflag.position.set(0.015*side,-0.175,0);iflag.castShadow=true;
      iflag.name="iran-flag-patch";pivot.add(iflag);
    }catch(e){}
    return pivot;
  }
  function leg(side){
    var pivot=new T.Group();pivot.position.set(0.105*side,-0.06,0);hips.add(pivot);
    limbSeg(pivot,0,0,0,0.42,0.085,0.062,av.uniform);               /* thigh */
    var knee=new T.Group();knee.position.y=-0.42;pivot.add(knee);
    limbSeg(knee,0,0,0,0.40,0.058,0.042,av.uniform);                /* shin */
    /* v83 leg anatomy + cargo trousers (after knee: animator index safe) */
    sph(pivot,0,-0.16,0.045,0.078,0.16,0.06,av.uniform,0.88);       /* quadriceps */
    sph(pivot,0,-0.18,-0.05,0.075,0.15,0.055,av.uniform,0.9);       /* hamstrings */
    sph(pivot,-0.055*side,-0.14,0.01,0.045,0.13,0.06,av.uniform,0.9); /* adductors */
    seam(pivot,0.088*side,-0.20,0,0.007,0.34,0.010);                /* outer trouser seam */
    stitch(pivot,0.088*side,-0.20,0.012,0.005,0.32,0.005);
    box(pivot,0.085*side,-0.20,0.01,0.035,0.16,0.13,0x141a21,0.92); /* cargo pocket */
    box(pivot,0.10*side,-0.135,0.01,0.02,0.045,0.135,0x05070a,0.95);/* cargo flap */
    button(pivot,0.112*side,-0.15,0.01);
    stitch(pivot,0.104*side,-0.20,0.07,0.006,0.13,0.006);
    stitch(pivot,0.104*side,-0.20,-0.05,0.006,0.13,0.006);
    ring(pivot,0,-0.395,0,0.064,0.007,0x2b333d);                    /* above-knee seam */
    sph(knee,0,-0.14,-0.045,0.055,0.11,0.05,av.uniform,0.9);        /* calf */
    sph(knee,0,-0.16,0.04,0.045,0.12,0.04,av.uniform,0.9);          /* shin front */
    /* segmented knee pad + straps */
    box(knee,0,-0.015,0.062,0.115,0.07,0.04,0x0a0c0f,0.7);
    box(knee,0,-0.085,0.058,0.105,0.06,0.035,0x11151a,0.72);
    seam(knee,0,-0.05,0.085,0.10,0.008,0.006);
    [-0.02,-0.09].forEach(function(y){strap(knee,0,y,-0.01,0.125,0.024,0.11);});
    ring(knee,0,-0.335,0,0.052,0.009,0x05070a);                     /* bloused trouser cuff */
    /* v83 tactical boot: sole, tread, heel, toe cap, shaft, tongue, laces */
    box(knee,0,-0.472,0.055,0.115,0.032,0.30,0x0a0c0f,0.6);         /* outsole */
    for(var li=0;li<6;li++)box(knee,0,-0.49,-0.055+li*0.045,0.12,0.014,0.028,0x05070a,0.7); /* tread lugs */
    box(knee,0,-0.462,-0.065,0.11,0.055,0.07,0x111417,0.6);         /* heel block */
    sph(knee,0,-0.448,0.165,0.058,0.042,0.075,0x15181c,0.5);        /* toe cap */
    var vamp=box(knee,0,-0.435,0.10,0.105,0.045,0.16,0x111417,0.55);vamp.rotation.x=0.18;
    var shaft=cyl(knee,0,-0.375,0,0.064,0.058,0.17,0x111417,0.6,20);shaft.scale.z=1.18; /* ankle shaft */
    ring(knee,0,-0.295,0,0.066,0.010,0x1c2129);                     /* padded collar */
    box(knee,0,-0.375,0.068,0.062,0.15,0.018,0x1c2129,0.75);        /* tongue */
    for(var bi=0;bi<5;bi++){                                        /* criss-cross laces + eyelets */
      var by=-0.315-bi*0.032;
      [-1,1].forEach(function(sd){
        var lace=cyl(knee,0,by,0.082,0.0045,0.0045,0.085,0x05070a,0.85,6);
        lace.rotation.z=sd*0.72;
        sph(knee,0.036*sd,by+0.012,0.078,0.006,0.006,0.004,0xc9a227,0.35);});}
    stitch(knee,-0.052,-0.44,0.10,0.005,0.006,0.18);stitch(knee,0.052,-0.44,0.10,0.005,0.006,0.18);
    try{var pull=new T.Mesh(new T.TorusGeometry(0.022,0.006,8,18,Math.PI),M(0x05070a,0.85));
      pull.position.set(0,-0.29,-0.07);pull.castShadow=true;knee.add(pull);}catch(e){} /* pull loop */
    return pivot;
  }
  var armL=arm(-1),armR=arm(1),legL=leg(-1),legR=leg(1);
  /* v83 AK held in hands at the armory/range (low-poly, original) */
  var ak=new T.Group();ak.name="ak-in-hands";ak.visible=false;
  box(ak,0,0,0,0.62,0.075,0.055,0x15181c,0.5);                     /* receiver */
  box(ak,-0.42,0.01,0,0.24,0.09,0.05,0x3a2a1a,0.8);               /* stock */
  cyl(ak,0.48,0.015,0,0.016,0.016,0.34,0x22262c,0.45,10).rotation.z=Math.PI/2; /* barrel */
  box(ak,0.30,-0.01,0,0.20,0.065,0.06,0x4a3420,0.85);             /* handguard */
  var mag1=box(ak,0.08,-0.13,0,0.07,0.20,0.045,0x101216,0.55);mag1.rotation.z=0.28;
  var mag2=box(ak,0.15,-0.24,0,0.065,0.14,0.045,0x101216,0.55);mag2.rotation.z=0.5;
  var grip=box(ak,-0.14,-0.10,0,0.055,0.15,0.05,0x1c2129,0.7);grip.rotation.z=0.35;
  box(ak,0.60,0.06,0,0.025,0.07,0.02,0x0a0c0f,0.5);               /* front sight */
  box(ak,-0.05,0.065,0,0.09,0.035,0.03,0x0a0c0f,0.5);             /* rear sight */
  ak.position.set(0.02,0.30,0.30);ak.rotation.set(0.06,-0.12,-0.10);
  torso.add(ak);
  g.scale.setScalar(av.height||1);
  return {g:g,hips:hips,torso:torso,headG:headG,armL:armL,armR:armR,legL:legL,legR:legR,ak:ak,elbowL:armL.children[3],elbowR:armR.children[3],kneeL:legL.children[2],kneeR:legR.children[2]};
}
function render3D(dt){
  var p=S.p,T=window.THREE;
  /* collision push-out (skip while sitting on furniture) */
  if(!p.sitting&&S.colliders)S.colliders.forEach(function(c){
    if(p.x>c.minX-0.32&&p.x<c.maxX+0.32&&p.z>c.minZ-0.32&&p.z<c.maxZ+0.32){
      var dl=p.x-(c.minX-0.32),dr=(c.maxX+0.32)-p.x,dn=p.z-(c.minZ-0.32),df=(c.maxZ+0.32)-p.z;
      var m=Math.min(dl,dr,dn,df);
      if(m===dl)p.x=c.minX-0.32;else if(m===dr)p.x=c.maxX+0.32;else if(m===dn)p.z=c.minZ-0.32;else p.z=c.maxZ+0.32;
    }});
  var ch=S.char,crouch=S.input.crouch&&!p.sitting;
  var baseY=p.sitting?(p.seatY||0.55)-0.98*(S.avatar.height||1)+0.42:p.y;
  ch.g.position.set(p.x,Math.max(p.sitting?baseY:0,p.y)+(crouch?-0.34:0),p.z);
  ch.g.rotation.y=p.heading;
  ch.g.rotation.x=p.pose==="lie"&&p.sitting?-Math.PI/2.15:0;
  /* Mature realistic animation (v83): blended walk/run/sprint gait with
     knee lift in swing-through, elbow drive, hip roll/yaw, counter-rotating
     torso, head stabilisation, landing dip, jump/fall pose, idle weight
     shift and breathing. All joints damped — no snapping, not childish. */
  var A=S.anim||(S.anim={move:0,run:0,prevHeading:p.heading,turn:0});
  var damp=function(cur,target,rate){return cur+(target-cur)*(1-Math.exp(-dt*(rate||10)));};
  A.move=damp(A.move,p.moving&&!p.sitting?1:0,7);
  A.run=damp(A.run,(S.input.run||p.sprint)&&p.moving?1:0,5);
  var dHead=Math.atan2(Math.sin(p.heading-A.prevHeading),Math.cos(p.heading-A.prevHeading));
  A.turn=damp(A.turn,Math.max(-1,Math.min(1,dHead/Math.max(dt,0.001)*0.12)),6);A.prevHeading=p.heading;
  var ph=p.phase,gait=Math.sin(ph),gait2=Math.sin(ph+Math.PI);
  var amp=(0.42+0.32*A.run)*A.move;                 /* mature leg swing, not marching */
  var breathT=performance.now()/1650;
  var breathe=Math.sin(breathT)+0.32*Math.sin(breathT*2+0.6); /* uneven human breath */
  breathe/=1.32;
  var idleShift=Math.sin(performance.now()/4600)+0.4*Math.sin(performance.now()/1900);
  idleShift/=1.4;
  var bob=A.move*Math.abs(Math.cos(ph))*(0.018+0.026*A.run);
  var landDip=p.landT>0?Math.sin((p.landT/0.28)*Math.PI)*0.07:0;
  ch.hips.position.y=0.96+bob-landDip+(1-A.move)*breathe*0.005-(crouch?0.10:0);
  ch.hips.position.x=(1-A.move)*idleShift*0.018;
  ch.hips.rotation.z=damp(ch.hips.rotation.z,A.move*gait*0.055+(1-A.move)*idleShift*0.02-A.turn*0.06*A.move,10);
  ch.hips.rotation.y=damp(ch.hips.rotation.y,A.move*gait*0.07,10);
  ch.torso.rotation.y=damp(ch.torso.rotation.y,-A.move*gait*0.11+(1-A.move)*Math.sin(performance.now()/3400)*0.035,9);
  ch.torso.scale.set(1+breathe*0.010,1+breathe*0.010,1+breathe*0.016); /* chest expansion */
  ch.armL.position.y=0.54+breathe*0.006*(1-A.move*0.5); /* shoulders rise with breath */
  ch.armR.position.y=0.54+breathe*0.006*(1-A.move*0.5);
  ch.headG.position.y=0.70+breathe*0.0035*(1-A.move);
  var legLx,legRx,armLx,armRx,kneeLx,kneeRx,elbLx,elbRx,torsoX,armSpread=0.09;
  if(p.sitting&&p.pose!=="lie"){
    legLx=legRx=-1.42;kneeLx=kneeRx=1.38;armLx=armRx=-0.42+breathe*0.02;
    elbLx=elbRx=-0.55;torsoX=0.06+breathe*0.015;
  }else if(!p.grounded){
    var rising=p.vy>0.4;
    legLx=rising?-0.55:0.35;legRx=rising?0.30:-0.25;
    kneeLx=rising?0.85:0.35;kneeRx=rising?0.45:0.70;
    armLx=rising?-0.9:-0.35;armRx=rising?-0.7:-0.5;elbLx=elbRx=-0.5;
    torsoX=rising?0.10:0.20;armSpread=rising?0.28:0.42;
  }else if(crouch){
    legLx=-1.05+A.move*gait*0.35;legRx=0.45-A.move*gait*0.35;
    kneeLx=1.25;kneeRx=0.85;
    armLx=-0.35+A.move*gait2*0.3;armRx=-0.35+A.move*gait*0.3;
    elbLx=elbRx=-0.65;torsoX=0.38;
  }else{
    legLx=gait*amp;legRx=gait2*amp;
    /* knee bends mainly while the leg swings through, straight at stance */
    kneeLx=Math.max(0,Math.sin(ph-0.7))*(0.55+0.65*A.run)*A.move+landDip*4;
    kneeRx=Math.max(0,Math.sin(ph+Math.PI-0.7))*(0.55+0.65*A.run)*A.move+landDip*4;
    var armAmp=(0.34+0.30*A.run)*A.move;
    armLx=gait2*armAmp+breathe*0.018*(1-A.move);
    armRx=gait*armAmp-breathe*0.018*(1-A.move);
    elbLx=-(0.28+0.55*A.run)-Math.max(0,gait2)*0.18*A.move;
    elbRx=-(0.28+0.55*A.run)-Math.max(0,gait)*0.18*A.move;
    torsoX=0.028*(1-A.move)+A.move*(0.045+0.12*A.run)+landDip*1.4; /* natural slight forward posture */
  }
  var nearArmory=p.zone==="apartment"&&Math.hypot(p.x-5.4,p.z+0.8)<2.4;
  if(ch.ak)ch.ak.visible=nearArmory||!!S.range;
  if(ch.ak&&ch.ak.visible&&!p.moving&&!p.sitting){armLx=-0.95;armRx=-0.75;elbLx=-0.45;elbRx=-0.85;torsoX=0.08;}
  ch.legL.rotation.x=damp(ch.legL.rotation.x,legLx,14);
  ch.legR.rotation.x=damp(ch.legR.rotation.x,legRx,14);
  ch.armL.rotation.x=damp(ch.armL.rotation.x,armLx,12);
  ch.armR.rotation.x=damp(ch.armR.rotation.x,armRx,12);
  if(ch.kneeL)ch.kneeL.rotation.x=damp(ch.kneeL.rotation.x,kneeLx,14);
  if(ch.kneeR)ch.kneeR.rotation.x=damp(ch.kneeR.rotation.x,kneeRx,14);
  if(ch.elbowL)ch.elbowL.rotation.x=damp(ch.elbowL.rotation.x,elbLx,12);
  if(ch.elbowR)ch.elbowR.rotation.x=damp(ch.elbowR.rotation.x,elbRx,12);
  ch.torso.rotation.x=damp(ch.torso.rotation.x,torsoX,9);
  ch.armL.rotation.z=damp(ch.armL.rotation.z,armSpread+0.018,8); /* slight human asymmetry */
  ch.armR.rotation.z=damp(ch.armR.rotation.z,-(armSpread-0.012),8);
  ch.legL.rotation.z=damp(ch.legL.rotation.z,A.move*gait*0.025,10); /* pelvis/leg sway */
  ch.legR.rotation.z=damp(ch.legR.rotation.z,A.move*gait2*0.025,10);
  /* head stabilised against hip roll; slow look-around only at idle */
  ch.headG.rotation.z=damp(ch.headG.rotation.z,-ch.hips.rotation.z*0.7,8);
  ch.headG.rotation.y=damp(ch.headG.rotation.y,
    p.moving?A.turn*0.25:Math.sin(performance.now()/2600)*0.20,5);
  ch.headG.rotation.x=damp(ch.headG.rotation.x,0.035*(1-A.move)+A.move*(0.045+0.05*A.run)+breathe*0.008,8);
  /* third-person camera */
  var dist=p.zone==="city"?8.5:6.4;
  var cx=p.x-Math.sin(p.camYaw)*Math.cos(p.camPitch)*dist;
  var cz=p.z-Math.cos(p.camYaw)*Math.cos(p.camPitch)*dist;
  var cy=1.7+Math.sin(p.camPitch)*dist;
  if(S.faceView){
    S.camera.position.lerp(new T.Vector3(p.x+Math.sin(p.heading)*1.05,1.62,p.z+Math.cos(p.heading)*1.05),0.35);
    S.camera.lookAt(p.x,1.52,p.z);
  }else{
    S.camera.position.lerp(new T.Vector3(cx,cy,cz),0.16);
    S.camera.lookAt(p.x,1.45+(p.sitting?-0.4:0),p.z);
  }
  S.sun.position.set(p.x+18,26,p.z+12);S.sun.target.position.set(p.x,0,p.z);S.sun.target.updateMatrixWorld();
  var t0=performance.now();
  S.renderer.render(S.scene,S.camera);
  S.frameMs=S.frameMs*0.95+(performance.now()-t0)*0.05;
  if(S.frameMs>26&&S.pr>1){S.pr=Math.max(1,S.pr-0.25);S.renderer.setPixelRatio(S.pr);S.resize();S.frameMs=16;if(S.pr<=1.25&&S.sun)S.sun.castShadow=false;}
}
/* ---------- 2D offline fallback (same controls) ---------- */
function init2D(){
  var cv=document.createElement("canvas");cv.className="t3d-canvas2d";S.stage.appendChild(cv);S.cv=cv;
}
function render2D(){
  var cv=S.cv;if(!cv)return;
  var w=S.stage.clientWidth||innerWidth,h=S.stage.clientHeight||innerHeight;
  if(cv.width!==w){cv.width=w;cv.height=h;}
  var c=cv.getContext("2d"),p=S.p,scale=Math.min(w,h)/17;
  var ox=w/2-p.x*scale,oy=h/2-p.z*scale;
  c.fillStyle=p.zone==="city"?"#1a2436":"#101014";c.fillRect(0,0,w,h);
  function rect(x,z,rw,rd,col){c.fillStyle=col;c.fillRect(ox+(x-rw/2)*scale,oy+(z-rd/2)*scale,rw*scale,rd*scale);}
  if(p.zone==="apartment"){rect(0,0.6,14,12,"#4a3421");rect(0,0.6,6,4,"#101014");rect(-4.6,-3.4,2.2,3.4,"#33455e");rect(4.4,-3.9,2.4,1.1,"#4a3826");rect(-5.6,1.8,1.4,2.6,"#5a4632");rect(5.9,2.2,1.3,1.2,"#b9c4cc");rect(6.35,-0.8,0.9,1.5,"#3d4a55");rect(0.4,3.7,3.2,1.2,"#2e4a3a");rect(0,6.4,2.4,0.5,"#c9a227");}
  else{rect(65,1,34,16,"#5c6658");rect(65,4.2,34,4.6,"#2c2f33");rect(64,2.6,4.4,1.9,"#16283f");rect(56,-7,5,4,"#8d99ae");rect(72,-7,6,4,"#a26769");rect(60,6.2,2.4,0.5,"#c9a227");}
  INTERACTS.forEach(function(it){if((p.zone==="city")!==(it.x>40))return;
    c.strokeStyle="rgba(201,162,39,.8)";c.beginPath();c.arc(ox+it.x*scale,oy+it.z*scale,it.r*scale*0.55,0,7);c.stroke();});
  var bob=p.moving?Math.sin(p.phase*2)*3:0;
  c.save();c.translate(ox+p.x*scale,oy+p.z*scale-bob-p.y*scale*0.5);c.rotate(p.heading);
  c.fillStyle=S.avatar.uniform;c.beginPath();c.arc(0,0,scale*0.34,0,7);c.fill();
  c.fillStyle=S.avatar.skin;c.beginPath();c.arc(0,scale*0.1,scale*0.2,0,7);c.fill();
  c.fillStyle=S.avatar.hairColor;c.beginPath();c.arc(0,-scale*0.05,scale*0.2,Math.PI,0);c.fill();
  /* German flag sleeve patches (v83) on both upper arms, 2D fallback */
  [-1,1].forEach(function(sd){var px2=sd*scale*0.30,py2=-scale*0.10,pw=scale*0.13,ph=scale*0.045;
    c.fillStyle="#0a0a0a";c.fillRect(px2-pw/2,py2,pw,ph);
    c.fillStyle="#dd0000";c.fillRect(px2-pw/2,py2+ph,pw,ph);
    c.fillStyle="#ffcc00";c.fillRect(px2-pw/2,py2+ph*2,pw,ph);
    c.strokeStyle="#c9a227";c.lineWidth=1;c.strokeRect(px2-pw/2,py2,pw,ph*3);
    var iy2=py2+ph*3+2;
    c.fillStyle="#239f40";c.fillRect(px2-pw/2,iy2,pw,ph);
    c.fillStyle="#ffffff";c.fillRect(px2-pw/2,iy2+ph,pw,ph);
    c.fillStyle="#da0000";c.fillRect(px2-pw/2,iy2+ph*2,pw,ph);
    c.strokeRect(px2-pw/2,iy2,pw,ph*3);});
  c.restore();
  if(S.tapTarget){c.strokeStyle="#f5d76e";c.lineWidth=3;c.beginPath();
    c.arc(ox+S.tapTarget.x*scale,oy+S.tapTarget.z*scale,14,0,7);c.stroke();}
  if(S.faceView){var fx=w/2,fy=h*0.42,fr=Math.min(w,h)*0.22;
    c.fillStyle=S.avatar.skin;c.beginPath();c.arc(fx,fy,fr,0,7);c.fill();
    c.fillStyle=S.avatar.hairColor;c.beginPath();c.arc(fx,fy-fr*0.55,fr*0.85,Math.PI,0);c.fill();
    if(S.avatar.beard){c.beginPath();c.arc(fx,fy+fr*0.45,fr*0.72,0,Math.PI);c.fill();}
    c.fillStyle="#14100c";[-0.36,0.36].forEach(function(s2){c.beginPath();c.arc(fx+s2*fr,fy-fr*0.08,fr*0.07,0,7);c.fill();});
    c.fillStyle="#fff";c.font="bold 16px sans-serif";c.textAlign="center";
    c.fillText("دیدن چهره · Gesicht",fx,fy+fr+30);}
  c.fillStyle="#fff";c.font="bold 15px sans-serif";c.textAlign="center";
  c.fillText(p.sitting?"نشسته · Sitzen":(S.input.crouch?"چمباتمه · Hocken":S.input.run?"دویدن · Laufen":"راه رفتن · Gehen"),w/2,44);
}
/* ---------- world action rewards: XP + game money, anti-farming ----------
   Every meaningful in-world action/mission/interaction pays XP (CourseXP,
   module-capped) and fictional euros (GameWallet), HUD refreshes at once.
   Anti-farming: each action pays once per Berlin day, world XP capped at
   30/day and world euros at 1,500/day (range euros separately capped
   3,000/day); repeats give energy/info only, never duplicate rewards. */
var REWARD_KEY="ihk-3d-rewards-v79";
function berlinDay(){
  try{return new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Berlin",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());}
  catch(e){return new Date().toISOString().slice(0,10);}
}
function loadRewards(){
  var d={day:berlinDay(),claimed:{},xpToday:0,euroToday:0,rangeEuroToday:0,xpTotal:0,missionActive:false};
  try{var p=JSON.parse(localStorage.getItem(REWARD_KEY)||"null");
    if(p){d.xpTotal=p.xpTotal||0;
      if(p.day===d.day){d.claimed=p.claimed||{};d.xpToday=p.xpToday||0;d.euroToday=p.euroToday||0;
        d.rangeEuroToday=p.rangeEuroToday||0;d.missionActive=!!p.missionActive;}}}catch(e){}
  return d;
}
function saveRewards(){try{localStorage.setItem(REWARD_KEY,JSON.stringify(S.rewards));}catch(e){}}
function claimWorldReward(key,xp,euro,domain,fa,de){
  var r=S.rewards;
  if(r.claimed[key])return {xp:0,euro:0,msg:" · امروز قبلاً گرفتی، تکرار جایزه ندارد · Heute schon erhalten"};
  xp=Math.min(xp||0,Math.max(0,30-r.xpToday));
  euro=Math.min(euro||0,Math.max(0,1500-r.euroToday));
  if(!xp&&!euro)return {xp:0,euro:0,msg:" · سقف جایزه امروز پر شد · Tageslimit erreicht"};
  var givenXp=0;
  if(xp){
    try{if(window.CourseXP)givenXp=CourseXP.award(xp,domain);}catch(e){}
    if(!window.CourseXP){givenXp=xp;r.xpTotal+=xp;}
  }
  var givenEuro=euro?walletEarn(euro,fa,de):0;
  r.claimed[key]=1;r.xpToday+=givenXp;r.euroToday+=givenEuro;saveRewards();refreshHudStats();
  var parts=[];
  if(givenXp)parts.push("+"+givenXp+" XP");
  if(givenEuro)parts.push("+"+walletFmt(givenEuro));
  return {xp:givenXp,euro:givenEuro,msg:parts.length?(" · جایزه: "+parts.join(" · ")):""};
}
/* ---------- training armory + optional shooting range (v83) ----------
   Integrated from the uploaded house/range prototype: armory cabinet in the
   apartment, buy/select/sell training guns, 60s moving-target canvas range
   with ADS zoom, reload, spare mags, recoil/flash/shells and sounds.
   Optional fun only: no course XP, no rank/medal/IHK-core progression,
   targets only (no people), fictional game money only. The AK stays behind
   the existing market collection lock (750 XP / 12,000 €). */
var RANGE_KEY="ihk-3d-range-v79";
function loadRangeSave(){
  var d={own:[0],gun:0,best:0,money:500,energy:85};
  try{var p=JSON.parse(localStorage.getItem(RANGE_KEY)||"null");if(p){d.own=Array.isArray(p.own)?p.own:[0];d.gun=p.gun||0;d.best=p.best||0;
    if(typeof p.money==="number")d.money=p.money;if(typeof p.energy==="number")d.energy=p.energy;}}catch(e){}
  if(d.own.indexOf(0)<0)d.own.push(0);
  return d;
}
function saveRangeSave(){try{localStorage.setItem(RANGE_KEY,JSON.stringify(S.rangeSave));}catch(e){}}
function walletBalance(){try{if(window.GameWallet)return GameWallet.balance();}catch(e){}return S.rangeSave.money;}
function walletFmt(n){try{if(window.GameWallet)return GameWallet.fmt(n);}catch(e){}return Math.round(n).toLocaleString("de-DE")+" €";}
function walletSpend(amount,fa,de){
  try{if(window.GameWallet)return GameWallet.spend(amount,fa,de);}catch(e){}
  if(S.rangeSave.money<amount)return false;S.rangeSave.money-=amount;saveRangeSave();return true;
}
function walletEarn(amount,fa,de){
  try{if(window.GameWallet)return GameWallet.earn(amount,fa,de,true);}catch(e){}
  S.rangeSave.money+=amount;saveRangeSave();return amount;
}
function energyNow(){try{if(window.GameWallet)return GameWallet.energy().energy;}catch(e){}return S.rangeSave.energy;}
function energyUse(amount){
  try{if(window.GameWallet)return GameWallet.useEnergy(amount);}catch(e){}
  var used=Math.min(S.rangeSave.energy,amount);S.rangeSave.energy-=used;saveRangeSave();return used;
}
function energyAdd(amount){
  try{if(window.GameWallet)return GameWallet.addEnergy(amount,"استراحت و غذا","Ruhe und Essen",true);}catch(e){}
  var before=S.rangeSave.energy;S.rangeSave.energy=Math.min(100,S.rangeSave.energy+amount);saveRangeSave();
  return S.rangeSave.energy-before;
}
function ownsGun(i){
  if(i===0)return true;
  if(i===1){try{if(window.GameWallet&&GameWallet.state().owned.indexOf("collection-ak-kalashnikov")>=0)return true;}catch(e){}}
  return S.rangeSave.own.indexOf(i)>=0;
}
function refreshHudStats(){
  if(!S||!S.ov)return;var st=hudStats(),elx=S.ov.querySelector(".t3d-stats");
  if(elx)elx.textContent="XP "+st.xp+"/1000 · "+st.euro+" · ⚡"+st.energy+"%";
}
function openArmory(resultMsg){
  if(!S)return;S.uiOpen=true;S.input.x=0;S.input.z=0;S.tapTarget=null;
  var box=S.ov.querySelector(".t3d-armory");box.hidden=false;
  var xp=0;try{if(window.CourseXP)xp=CourseXP.state().total||0;}catch(e){}
  var rows=RANGE_GUNS.map(function(g,i){
    var has=ownsGun(i),sel=S.rangeSave.gun===i&&has,locked=g.need&&xp<g.need&&!has;
    var label,disabled="";
    if(sel)label=i===2?"فروش "+walletFmt(g.price/2)+" · Verkaufen":"انتخاب شده · Ausgewählt";
    else if(has)label="انتخاب · Auswählen";
    else if(i===1)label=locked?("قفل: "+g.need+" XP + بازار · Gesperrt"):("از بازار بخر "+walletFmt(g.price)+" · Im Markt kaufen");
    else label="خرید "+walletFmt(g.price)+" · Kaufen";
    if(sel&&i!==2)disabled=" disabled";
    return '<button type="button" class="t3d-gun'+(sel?" on":"")+'" data-gun="'+i+'"'+disabled+'>'+
      '<b>'+g.fa+' · <span dir="ltr">'+g.de+'</span></b>'+
      '<small>'+g.cap+' تیر · Schuss'+(g.auto?" · خودکار · Automatik":"")+(g.need?" · نیاز "+g.need+" XP":"")+'</small>'+
      '<span>'+label+'</span></button>';
  }).join("");
  box.innerHTML='<div class="t3d-armory-card" role="dialog" aria-label="اتاق اسلحه تمرینی">'+
   '<h3>🎯 اتاق اسلحه‌ی تمرینی · Trainings-Waffenkammer</h3>'+
   '<p>سرگرمی اختیاری داخل بازی؛ مجوز واقعی نیست و جای آموزش IHK را نمی‌گیرد. فقط هدف دایره‌ای، بدون آدم. پایان تمرین: پول بازی + ۵ XP روزی یک بار.<br>'+
   '<span dir="ltr">Optionaler Spielspaß; keine echte Erlaubnis, ersetzt kein IHK-Lernen. Nur runde Ziele, keine Menschen. Belohnung: Spielgeld + 5 XP einmal täglich.</span></p>'+
   (resultMsg?'<p class="t3d-range-result">'+resultMsg+'</p>':"")+
   '<p><b>موجودی: <span dir="ltr">'+walletFmt(walletBalance())+'</span> · انرژی '+energyNow()+'/۱۰۰ · بهترین امتیاز '+S.rangeSave.best+'</b></p>'+
   '<div class="t3d-gun-list">'+rows+'</div>'+
   '<button type="button" class="t3d-chip t3d-range-go">رفتن به میدان تیر (۶۰ ثانیه · انرژی ۱۰) · Zum Schießstand</button>'+
   '<button type="button" class="t3d-chip t3d-armory-out">برگشت به خانه · Zurück zur Wohnung</button></div>';
  box.querySelectorAll("[data-gun]").forEach(function(b){b.addEventListener("click",function(){armoryPick(parseInt(b.dataset.gun,10));});});
  box.querySelector(".t3d-range-go").addEventListener("click",startRange);
  box.querySelector(".t3d-armory-out").addEventListener("click",closeArmory);
}
function closeArmory(){
  if(!S)return;doorSound(false);S.ov.querySelector(".t3d-armory").hidden=true;S.uiOpen=false;refreshHudStats();
}
function armoryPick(i){
  var g=RANGE_GUNS[i],has=ownsGun(i);
  if(has){
    if(S.rangeSave.gun===i&&i===2){ /* sell scoped back at half price */
      S.rangeSave.own=S.rangeSave.own.filter(function(k){return k!==i;});S.rangeSave.gun=0;
      walletEarn(g.price/2,"فروش تفنگ تمرینی","Trainingsgewehr verkauft");saveRangeSave();
      toast("فروخته شد · Verkauft");openArmory();refreshHudStats();return;
    }
    S.rangeSave.gun=i;saveRangeSave();openArmory();return;
  }
  if(i===1){toast("AK در بازار است: ۷۵۰ XP و ۱۲٬۰۰۰ € کلکسیون اختیاری · AK im Markt: 750 XP, optionale Sammlung");return;}
  if(!walletSpend(g.price,"خرید "+g.fa,g.de+" gekauft")){toast("پول بازی کافی نیست · Nicht genug Spielgeld");return;}
  S.rangeSave.own.push(i);S.rangeSave.gun=i;saveRangeSave();openArmory();refreshHudStats();
  toast("خریده و انتخاب شد · Gekauft und ausgewählt");
}
/* ----- range session ----- */
function rangeSound(kind){
  try{
    if(window.ArcadeAudio&&window.ArcadeAudio.muted)return;
    var AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
    var ctx=S.audioCtx||(S.audioCtx=new AC());if(ctx.resume)ctx.resume();
    var t=ctx.currentTime;
    function noise(freq,dur,vol){
      var buf=ctx.createBuffer(1,Math.max(1,ctx.sampleRate*dur),ctx.sampleRate),d=buf.getChannelData(0);
      for(var i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/d.length,1.6);
      var src=ctx.createBufferSource();src.buffer=buf;
      var f=ctx.createBiquadFilter();f.type="lowpass";f.frequency.value=freq;
      var gn=ctx.createGain();gn.gain.setValueAtTime(vol,t);gn.gain.exponentialRampToValueAtTime(0.001,t+dur);
      src.connect(f);f.connect(gn);gn.connect(ctx.destination);src.start(t);
    }
    function tone(freq,dur,vol){
      var o=ctx.createOscillator(),gn=ctx.createGain();o.frequency.value=freq;
      gn.gain.setValueAtTime(vol,t);gn.gain.exponentialRampToValueAtTime(0.001,t+dur);
      o.connect(gn);gn.connect(ctx.destination);o.start(t);o.stop(t+dur);
    }
    if(kind==="shot"){noise(S.rangeSave.gun===2?900:1700,S.rangeSave.gun===2?0.45:0.22,0.55);noise(7000,0.06,0.35);}
    else if(kind==="hit")tone(2100,0.15,0.18);
    else if(kind==="empty")tone(900,0.05,0.12);
    else if(kind==="reload"){noise(600,0.1,0.3);setTimeout(function(){noise(1200,0.12,0.3);},700);}
  }catch(e){}
}
function newTarget(){return {x:0.2+Math.random()*0.6,y:0.2+Math.random()*0.25,
  v:(Math.random()<0.5?-1:1)*(0.06+Math.random()*0.1),holes:[]};}
function startRange(){
  if(!S||S.range)return;
  if(energyNow()<10){toast("انرژی کافی نیست؛ بخواب یا غذا بخور · Nicht genug Energie");return;}
  energyUse(10);
  S.ov.querySelector(".t3d-armory").hidden=true;
  var box=S.ov.querySelector(".t3d-range");box.hidden=false;S.uiOpen=true;
  var g=RANGE_GUNS[S.rangeSave.gun];
  S.range={time:60,ammo:g.cap,mags:3,score:0,hits:0,shots:0,q:newTarget(),fx:[],cool:0,flash:0,
    back:0,rel:0,ads:false,hold:false,ax:0,ay:0,w:0,H:0,last:0,pop:null,raf:0};
  bindRange(box);refreshHudStats();
  S.range.raf=requestAnimationFrame(drawRange);
}
function bindRange(box){
  if(box.dataset.bound)return;box.dataset.bound="1";
  var cv=box.querySelector("canvas"),drag=null,tap=null;
  cv.addEventListener("pointerdown",function(e){drag=[e.clientX,e.clientY];tap=[e.clientX,e.clientY,Date.now()];
    try{cv.setPointerCapture(e.pointerId);}catch(err){}});
  cv.addEventListener("pointermove",function(e){
    if(!S||!S.range||!drag)return;
    var k=S.range.ads?1.1/RANGE_GUNS[S.rangeSave.gun].zoom:1.3;
    S.range.ax+=(e.clientX-drag[0])*k;S.range.ay+=(e.clientY-drag[1])*k;drag=[e.clientX,e.clientY];
  });
  cv.addEventListener("pointercancel",function(){drag=null;});
  cv.addEventListener("pointerup",function(e){
    drag=null;if(!S||!S.range||!tap)return;
    if(Math.hypot(e.clientX-tap[0],e.clientY-tap[1])>10||Date.now()-tap[2]>350)return;
    var r=cv.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top,G=S.range;
    if(G.ads){var z=RANGE_GUNS[S.rangeSave.gun].zoom;G.ax+=(x-G.w/2)/z;G.ay+=(y-G.H*0.45)/z;}
    else{G.ax=x;G.ay=y;}
    rangeFire();
  });
  var fireBtn=box.querySelector(".t3d-fire");
  fireBtn.addEventListener("pointerdown",function(e){e.preventDefault();
    try{fireBtn.setPointerCapture(e.pointerId);}catch(err){}
    if(S&&S.range){S.range.hold=true;rangeFire();}});
  ["pointerup","pointercancel","pointerleave"].forEach(function(ev){
    fireBtn.addEventListener(ev,function(){if(S&&S.range)S.range.hold=false;});});
  box.querySelector(".t3d-ads").addEventListener("click",function(){
    if(S&&S.range&&S.range.rel<=0){S.range.ads=!S.range.ads;this.classList.toggle("on",S.range.ads);}});
  box.querySelector(".t3d-reload").addEventListener("click",rangeReload);
  box.querySelector(".t3d-range-quit").addEventListener("click",function(){endRange();});
}
function rangeFire(){
  var G=S&&S.range;if(!G||G.cool>0||G.rel>0)return;
  var g=RANGE_GUNS[S.rangeSave.gun];
  if(!G.ammo){rangeSound("empty");G.cool=0.3;return;}
  G.ammo--;G.shots++;G.cool=g.rate;G.flash=0.06;G.back=1;rangeSound("shot");
  var q=G.q,dx=G.ax-q.x*G.w,dy=G.ay-q.y*G.H,d=Math.hypot(dx,dy),pts=rangeHitPoints(d);
  if(pts){G.hits++;G.score+=pts;q.holes.push([dx,dy]);rangeSound("hit");
    G.pop={t:0.8,s:"+"+pts};
    for(var i=0;i<10;i++)G.fx.push({x:G.ax,y:G.ay,vx:(Math.random()-0.5)*320,vy:(Math.random()-0.7)*320,t:0.35,c:"#ffd34d",s:3});
    if(q.holes.length>2)G.q=newTarget();
  }else{
    for(var j=0;j<4;j++)G.fx.push({x:G.ax,y:G.ay,vx:(Math.random()-0.5)*200,vy:(Math.random()-0.7)*200,t:0.3,c:"#aab",s:3});
  }
  G.fx.push({x:G.w*0.62,y:G.H*0.8,vx:120+Math.random()*90,vy:-260,t:1.2,c:"#d9a441",s:9,shell:true});
  G.ay-=g.kick;G.ax+=(Math.random()-0.5)*g.kick*0.6;
}
function rangeReload(){
  var G=S&&S.range;if(!G||G.rel>0||!G.mags||G.ammo===RANGE_GUNS[S.rangeSave.gun].cap)return;
  G.rel=1.6;G.mags--;G.ads=false;G.hold=false;rangeSound("reload");
  G.fx.push({x:G.w*0.6,y:G.H*0.82,vx:-30,vy:0,t:1.1,c:"#22262c",s:20,mag:true});
  var adsBtn=S.ov.querySelector(".t3d-ads");if(adsBtn)adsBtn.classList.remove("on");
}
function drawRangeGun(c,G,w,H){
  var k=S.rangeSave.gun,drop=G.rel>0?Math.sin(Math.PI*(1-G.rel/1.6))*90:0,b=G.back*12;
  var bx=w*0.82+b,by=H-30+drop+b,mx=w*0.45+(G.ax-w/2)*0.4+b,my=H*0.76+drop+b;
  var L=Math.hypot(mx-bx,my-by),a=Math.atan2(my-by,mx-bx);
  c.save();c.translate(bx,by);c.rotate(a);if(Math.cos(a)<0)c.scale(1,-1);
  function rect(col,x,y,rw,rh){c.fillStyle=col;c.fillRect(x,y,rw,rh);}
  function poly(col,pts){c.fillStyle=col;c.beginPath();pts.forEach(function(p,i){c[i?"lineTo":"moveTo"](p[0],p[1]);});c.closePath();c.fill();}
  var dk="#22262c",st="#4a515a",wd="#8a5a30";
  if(k===0){rect(st,30,-22,L-30,20);rect(dk,30,-4,L-45,13);poly(dk,[[35,0],[78,0],[54,84],[12,84]]);
    rect("#111",L-14,-29,6,8);rect("#111",38,-29,12,8);}
  else{
    poly(k===1?wd:"#3b4a35",[[-86,0],[20,-15],[20,15],[-86,42]]);
    rect(dk,15,-19,L*0.45,28);rect(k===1?wd:"#3b4a35",L*0.5,-13,L*0.22,20);rect(st,L*0.72,-8,L*0.28,8);
    poly(dk,[[30,8],[54,8],[40,52],[18,52]]);
    if(G.rel<=0||G.rel<0.5){if(k===1)poly("#15181c",[[L*0.28,8],[L*0.4,8],[L*0.5,70],[L*0.4,76]]);
      else rect("#15181c",L*0.28,8,26,28);}
    if(k===1){rect("#111",L-14,-28,6,20);rect("#111",L*0.4,-26,14,9);}
    else{rect("#111",L*0.12,-43,L*0.38,17);rect("#111",L*0.1,-47,20,24);rect("#111",L*0.48,-49,22,28);rect(st,L*0.25,-28,13,11);}
  }
  c.fillStyle="#0a0c0f";c.beginPath();c.arc(k?38:30,30,17,0,7);c.fill(); /* black glove */
  if(k){c.beginPath();c.arc(L*0.6,13,15,0,7);c.fill();}
  c.restore();
  if(G.flash>0){c.fillStyle="#ffb31a";c.beginPath();c.arc(mx,my,17,0,7);c.fill();
    c.fillStyle="#fff6c0";c.beginPath();c.arc(mx,my,8,0,7);c.fill();}
}
function drawRangeOfficer(c,G,w,H){
  /* v83: officer at the range — black tactical uniform, headset, German+Iran
     sleeve patches, side profile facing the target (original canvas art) */
  var x=w*0.90,y=H*0.60,s=Math.min(w,H)/420;
  c.save();c.translate(x,y);c.scale(s,s);
  c.fillStyle="#0b0d10";c.beginPath(); /* torso/vest */
  c.moveTo(-52,190);c.lineTo(-58,40);c.quadraticCurveTo(-58,-6,-18,-18);
  c.lineTo(28,-14);c.quadraticCurveTo(52,0,48,60);c.lineTo(42,190);c.closePath();c.fill();
  c.fillStyle="#171d24";c.fillRect(-46,34,84,104);                 /* vest plate */
  c.fillStyle="#05070a";[52,76,100].forEach(function(yy){c.fillRect(-46,yy,84,7);}); /* MOLLE */
  c.fillStyle="#c9a227";c.fillRect(-46,30,84,3);
  c.fillStyle="#0d1116";c.beginPath();c.arc(-6,-62,34,0,7);c.fill(); /* hair/head back */
  c.fillStyle="#c98e64";c.beginPath();c.arc(8,-58,27,0,7);c.fill();  /* face profile */
  c.fillStyle="#17120e";c.beginPath();c.arc(2,-72,28,Math.PI*0.95,Math.PI*1.95);c.fill(); /* hair */
  c.fillStyle="#241a12";c.beginPath();c.arc(18,-38,17,0,Math.PI);c.fill(); /* beard */
  c.fillStyle="#0a0c0f";c.beginPath();c.arc(-8,-60,17,0,7);c.fill(); /* headset cup */
  c.strokeStyle="#0a0c0f";c.lineWidth=8;c.beginPath();c.arc(2,-62,34,Math.PI*1.05,Math.PI*1.9);c.stroke();
  c.fillStyle="#c9a227";c.beginPath();c.arc(-8,-60,5,0,7);c.fill();
  /* v83 legs, cargo trousers, knee pad, laced boot, belt, backpack */
  c.fillStyle="#0d1116";c.fillRect(-58,20,26,150);                 /* backpack */
  c.fillStyle="#171d24";c.fillRect(-58,80,26,52);
  c.strokeStyle="#c9a227";c.lineWidth=2;c.strokeRect(-58,80,26,52);
  c.fillStyle="#05070a";c.fillRect(-52,168,96,20);                 /* duty belt */
  c.fillStyle="#c9a227";c.fillRect(-8,172,18,12);                  /* buckle */
  c.fillStyle="#171d24";c.fillRect(-48,188,30,42);c.fillRect(16,188,28,42); /* belt pouches */
  c.fillStyle="#0b0d10";c.fillRect(-40,190,34,120);c.fillRect(6,190,34,120); /* trouser legs */
  c.fillStyle="#141a21";c.fillRect(-44,226,38,48);                 /* cargo pocket */
  c.strokeStyle="#8a6d1f";c.lineWidth=2;c.strokeRect(-44,226,38,48);
  c.fillStyle="#05070a";c.fillRect(-38,286,30,34);c.fillRect(8,286,30,34); /* knee pads */
  c.fillStyle="#111417";c.fillRect(-40,318,34,44);c.fillRect(6,318,34,44); /* boot shafts */
  c.fillStyle="#0a0c0f";c.fillRect(-42,360,58,16);c.fillRect(4,360,58,16); /* boot soles */
  c.strokeStyle="#05070a";c.lineWidth=3;
  for(var bl=0;bl<4;bl++){c.beginPath();c.moveTo(-34,326+bl*9);c.lineTo(-12,334+bl*9);c.stroke();
    c.beginPath();c.moveTo(-12,326+bl*9);c.lineTo(-34,334+bl*9);c.stroke();
    c.beginPath();c.moveTo(12,326+bl*9);c.lineTo(34,334+bl*9);c.stroke();
    c.beginPath();c.moveTo(34,326+bl*9);c.lineTo(12,334+bl*9);c.stroke();}
  c.fillStyle="#171d24";[58,92,126].forEach(function(yy){c.fillRect(-40,yy,26,28);}); /* mag pouches */
  /* upper arm toward gun + flag patches */
  c.save();c.translate(30,8);c.rotate(0.5);
  c.fillStyle="#0b0d10";c.fillRect(-16,0,32,86);
  [["#0a0a0a","#dd0000","#ffcc00",8],["#239f40","#ffffff","#da0000",34]].forEach(function(f){
    c.fillStyle=f[0];c.fillRect(-14,f[3],28,7);c.fillStyle=f[1];c.fillRect(-14,f[3]+7,28,7);
    c.fillStyle=f[2];c.fillRect(-14,f[3]+14,28,7);
    c.strokeStyle="#c9a227";c.lineWidth=2;c.strokeRect(-14,f[3],28,21);});
  c.restore();
  c.restore();
}
function drawRange(ts){
  if(!S||!S.range)return;
  var G=S.range,box=S.ov.querySelector(".t3d-range"),cv=box.querySelector("canvas"),c=cv.getContext("2d");
  var dt=G.last?Math.min(0.05,(ts-G.last)/1000):0.016;G.last=ts;
  G.time-=dt;G.cool-=dt;G.flash-=dt;G.back=Math.max(0,G.back-dt*7);
  if(G.rel>0){G.rel-=dt;if(G.rel<=0)G.ammo=RANGE_GUNS[S.rangeSave.gun].cap;}
  var w=cv.clientWidth||innerWidth,H=cv.clientHeight||innerHeight;
  if(cv.width!==w||cv.height!==H){cv.width=w;cv.height=H;
    if(!G.ax){G.ax=G.q.x*w;G.ay=G.q.y*H;}}
  G.w=w;G.H=H;
  var g=RANGE_GUNS[S.rangeSave.gun];
  if(G.hold&&g.auto)rangeFire();
  G.ax=Math.max(10,Math.min(w-10,G.ax+Math.sin(ts/430)*(G.ads?2:7)*dt*8));
  G.ay=Math.max(10,Math.min(H*0.72,G.ay+Math.cos(ts/610)*(G.ads?2:7)*dt*8));
  var q=G.q;q.x+=q.v*dt;
  if(q.x<0.15||q.x>0.85){q.v*=-1;q.x=Math.max(0.15,Math.min(0.85,q.x));}
  var z=G.ads?g.zoom:1,cx=w/2,cy=H*0.45;
  c.save();
  if(G.ads){c.translate(cx,cy);c.scale(z,z);c.translate(-G.ax,-G.ay);}
  var sky=c.createLinearGradient(0,-H,0,H*0.55);sky.addColorStop(0,"#0c0f14");sky.addColorStop(1,"#1a2027");
  c.fillStyle=sky;c.fillRect(-w,-H,w*3,H*1.55);                    /* v83 indoor black-gold range */
  c.fillStyle="rgba(201,162,39,.55)";for(var gi=0;gi<5;gi++)c.fillRect(-w,H*(0.08+gi*0.1),w*3,2);
  c.fillStyle="#14181e";for(var pi2=0;pi2<6;pi2++)c.fillRect(w*(pi2*0.2-0.05),-H*0.2,w*0.09,H*0.75);
  c.fillStyle="#232a32";c.fillRect(-w,H*0.55,w*3,H);
  c.fillStyle="#c9a227";for(var i=0;i<6;i++)c.fillRect(-w,H*0.58+i*i*13,w*3,2);
  c.strokeStyle="rgba(255,255,255,.35)";c.lineWidth=2;
  for(var lane=0;lane<5;lane++){c.beginPath();c.moveTo(w*(0.1+lane*0.2),H*0.55);c.lineTo(w*(0.02+lane*0.24),H);c.stroke();}
  var tx=q.x*w,ty=q.y*H;
  c.fillStyle="#4a3a2a";c.fillRect(tx-4,ty,8,H*0.62-ty);
  [["#f4f1e8",38],["#1d1d1d",29],["#f4f1e8",20],["#c0392b",8]].forEach(function(r){
    c.fillStyle=r[0];c.beginPath();c.arc(tx,ty,r[1],0,7);c.fill();});
  c.fillStyle="#000";q.holes.forEach(function(h){c.beginPath();c.arc(tx+h[0],ty+h[1],3,0,7);c.fill();});
  c.restore();
  var sx=G.ads?cx:G.ax,sy=G.ads?cy:G.ay;
  if(!G.ads){
    drawRangeOfficer(c,G,w,H);
    drawRangeGun(c,G,w,H);
    c.strokeStyle="#fff";c.lineWidth=2;c.beginPath();c.arc(sx,sy,9,0,7);
    c.moveTo(sx-18,sy);c.lineTo(sx-5,sy);c.moveTo(sx+5,sy);c.lineTo(sx+18,sy);c.stroke();
  }else if(S.rangeSave.gun===2){
    var r=w*0.44;c.fillStyle="#000";c.beginPath();c.rect(0,0,w,H);c.arc(cx,cy,r,0,7,true);c.fill();
    c.fillRect(cx-r,cy-1,r*2,2);c.fillRect(cx-1,cy-r,2,r*2);
    c.fillStyle="#e11";c.beginPath();c.arc(cx,cy,3,0,7);c.fill();
  }else{
    var yy=cy+G.back*12;c.fillStyle="#111";c.fillRect(cx-4,yy,8,44);
    c.fillStyle="#ff8a00";c.beginPath();c.arc(cx,yy+3,3,0,7);c.fill();
    c.fillStyle="#1b1e22";c.fillRect(cx-48,yy+38,37,25);c.fillRect(cx+11,yy+38,37,25);
    if(G.flash>0){c.fillStyle="rgba(255,211,77,.65)";c.beginPath();c.arc(cx,yy-6,28,0,7);c.fill();}
  }
  G.fx=G.fx.filter(function(p){return (p.t-=dt)>0;});
  G.fx.forEach(function(p){p.vy+=900*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;
    if(p.shell&&p.y>H-12&&p.vy>0){p.y=H-12;p.vy*=-0.4;p.vx*=0.6;}
    c.fillStyle=p.c;c.fillRect(p.x,p.y,p.mag?p.s:p.s,p.mag?44:p.shell?5:p.s);});
  if(G.pop&&(G.pop.t-=dt)>0){c.fillStyle="#fff";c.font="bold 19px Tahoma,sans-serif";c.textAlign="center";
    c.fillText(G.pop.s,sx,sy-42-(0.8-G.pop.t)*30);}
  for(var a=0;a<g.cap;a++){c.fillStyle=a<G.ammo?"#e8a317":"rgba(0,0,0,.4)";
    c.fillRect(10+(a%15)*9,10+Math.floor(a/15)*20,6,15);}
  box.querySelector(".t3d-range-info").textContent=
    "زمان "+Math.ceil(Math.max(0,G.time))+" · امتیاز "+G.score+" · اصابت "+G.hits+"/"+G.shots+
    " · خشاب یدک "+G.mags+(G.rel>0?" · تعویض خشاب…":"")+
    " · Zeit "+Math.ceil(Math.max(0,G.time))+" · Punkte "+G.score+" · Reserve "+G.mags;
  if(G.time<=0){endRange();return;}
  G.raf=requestAnimationFrame(drawRange);
}
function endRange(){
  if(!S||!S.range)return;
  var G=S.range;cancelAnimationFrame(G.raf);S.range=null;
  S.ov.querySelector(".t3d-range").hidden=true;
  var reward=Math.min(rangeReward(G.score),Math.max(0,3000-S.rewards.rangeEuroToday));
  S.rewards.rangeEuroToday+=reward;saveRewards();
  var rangeXp=claimWorldReward("range-training",5,0,"verhalten","تمرین میدان تیر اختیاری","Optionales Schießstand-Training");
  if(G.score>S.rangeSave.best)S.rangeSave.best=G.score;
  saveRangeSave();
  if(reward)walletEarn(reward,"جایزه میدان تیر اختیاری","Optionaler Schießstand-Bonus");
  refreshHudStats();
  openArmory("تمرین تمام شد · امتیاز "+G.score+" · اصابت "+G.hits+"/"+G.shots+
    " · جایزه پول بازی +"+walletFmt(reward)+(rangeXp.xp?" · +"+rangeXp.xp+" XP (روزی یک بار)":"")+
    "<br><span dir=\"ltr\">Training beendet · Punkte "+G.score+" · Treffer "+G.hits+"/"+G.shots+
    " · Spielgeld +"+walletFmt(reward)+(rangeXp.xp?" · +"+rangeXp.xp+" XP (1×/Tag)":"")+"</span>");
}
function homeHtml(){
  return '<button class="act home-mission-main" onclick="openThree3D()">🎮 دنیای سه‌بعدی v83 · کاراکتر قابل‌کنترل · آپارتمان و شهر · جوی‌استیک · 3D-Welt · Third-Person</button>';
}
window.Three3D={open:open,close:close,homeHtml:homeHtml,stepPhysics:stepPhysics,nearestInteract:nearestInteract,RANGE_GUNS:RANGE_GUNS,rangeHitPoints:rangeHitPoints,rangeReward:rangeReward,openArmory:openArmory};
window.openThree3D=open;
})();
