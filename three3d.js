/* IHK Security Life Sim v78 — Three.js third-person prototype.
   Playable officer, apartment + city street, PUBG-style touch controls.
   Three.js loads lazily from CDN; if offline / no WebGL, a playable 2D
   fallback with the same controls runs instead. Original code/assets only. */
(function(){
"use strict";
var AVATAR_KEY="ihk-3d-avatar-v75";var PROGRESS_KEY="ihk-3d-progress-v75";
var DEFAULT_AVATAR={hair:"short",hairColor:"#2b2118",beard:true,beardColor:"#3a2c20",skin:"#c98e64",uniform:"#16283f",vest:"#0e3b2e",height:1};
var HAIR_STYLES=["short","buzz","mohawk","bald"];
var SKINS=["#f2c9a4","#e0ac7e","#c98e64","#a06a42","#6f4527"];
var UNIFORMS=["#16283f","#101418","#1d3a2a","#3a2c14","#2a2140"];
var INTERACTS=[
 {id:"bed",fa:"تخت‌خواب · بخواب و انرژی بگیر",de:"Bett · Schlafen, Energie 100%",x:-4.6,z:-3.4,r:1.7,seat:[-4.6,0.62,-3.4],pose:"lie"},
 {id:"desk",fa:"میز کامپیوتر · مطالعه IHK",de:"Schreibtisch · IHK lernen",x:4.4,z:-3.6,r:1.6,seat:[4.4,0.55,-2.7],pose:"sit"},
 {id:"wardrobe",fa:"کمد لباس · تغییر ظاهر و یونیفرم",de:"Kleiderschrank · Aussehen ändern",x:-5.2,z:1.8,r:1.6},
 {id:"fridge",fa:"یخچال · غذا و نوشیدنی، انرژی",de:"Kühlschrank · Essen und Trinken",x:5.2,z:2.2,r:1.6},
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
    var wx=mx*cos-mz*sin, wz=-mx*sin-mz*cos;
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
function nearestInteract(x,z){
  var best=null,bd=1e9;
  INTERACTS.forEach(function(it){var d=Math.hypot(it.x-x,it.z-z);if(d<it.r&&d<bd){bd=d;best=it;}});
  return best;
}
if(typeof document==="undefined"){if(typeof module!=="undefined")module.exports={stepPhysics:stepPhysics,nextState:nextState,nearestInteract:nearestInteract,INTERACTS:INTERACTS,BOUNDS:BOUNDS,DEFAULT_AVATAR:DEFAULT_AVATAR};return;}

function loadAvatar(){try{var a=JSON.parse(localStorage.getItem(AVATAR_KEY)||"{}");return Object.assign({},DEFAULT_AVATAR,a.current||{});}catch(e){return Object.assign({},DEFAULT_AVATAR);}}
function saveAvatar(av,slot){try{var a=JSON.parse(localStorage.getItem(AVATAR_KEY)||"{}");a.current=av;if(slot){a.slots=a.slots||{};a.slots[slot]=av;}localStorage.setItem(AVATAR_KEY,JSON.stringify(a));}catch(e){}}
function loadSlot(slot){try{var a=JSON.parse(localStorage.getItem(AVATAR_KEY)||"{}");return a.slots&&a.slots[slot]?Object.assign({},DEFAULT_AVATAR,a.slots[slot]):null;}catch(e){return null;}}
function restoreProgress(){
  var d={x:0,y:0,z:1.5,vy:0,grounded:true,heading:Math.PI,camYaw:Math.PI,camPitch:0.42,phase:0,moving:false,sitting:false,pose:null,zone:"apartment",state:"idle",landT:0,interacting:false};
  try{var p=JSON.parse(localStorage.getItem(PROGRESS_KEY)||"null");if(p&&BOUNDS[p.zone]){d.x=p.x;d.z=p.z;d.zone=p.zone;d.heading=p.heading||Math.PI;d.camYaw=p.camYaw==null?Math.PI:p.camYaw;}}catch(e){}
  return d;
}
function saveProgress(){if(!S)return;try{localStorage.setItem(PROGRESS_KEY,JSON.stringify({x:S.p.x,z:S.p.z,zone:S.p.zone,heading:S.p.heading,camYaw:S.p.camYaw,at:Date.now()}));}catch(e){}}
function hudStats(){
  var xp=0,euro="500 €",energy=100;
  try{if(window.CourseXP)xp=CourseXP.state().total||0;}catch(e){}
  try{if(window.GameWallet){euro=GameWallet.fmt(GameWallet.balance());energy=GameWallet.energy().energy;}}catch(e){}
  return {xp:xp,euro:euro,energy:energy};
}

var S=null; /* session state */
function el(html){var d=document.createElement("div");d.innerHTML=html;return d.firstElementChild;}
function toast(msg){if(!S)return;S.toastEl.textContent=msg;S.toastEl.classList.add("show");clearTimeout(S.toastT);S.toastT=setTimeout(function(){S.toastEl.classList.remove("show");},3400);}

function open(){
  if(S)return;
  var av=loadAvatar(),st=hudStats();
  var ov=el('<div class="t3d-overlay" role="dialog" aria-label="IHK Security Life Sim 3D">'+
   '<div class="t3d-stage"></div>'+
   '<div class="t3d-hud"><b>🎮 IHK SECURITY LIFE SIM · v78</b><span class="t3d-stats">XP '+st.xp+'/1000 · '+st.euro+' · ⚡'+st.energy+'%</span>'+
   '<span class="t3d-zone">🏠 آپارتمان · Wohnung</span><span class="t3d-state">ایستاده · Idle</span></div>'+
   '<button type="button" class="t3d-close" aria-label="بستن · Schließen">✕ بستن · Zu</button>'+
   '<button type="button" class="t3d-custom-btn">👤 ظاهر · Aussehen</button>'+
   '<div class="t3d-prompt"></div><div class="t3d-toast" role="status"></div>'+
   '<div class="t3d-joy"><div class="t3d-joy-knob"></div></div>'+
   '<div class="t3d-btns">'+
   '<button type="button" data-btn="run">RUN<small>دویدن · Laufen</small></button>'+
   '<button type="button" data-btn="jump">JUMP<small>پرش · Springen</small></button>'+
   '<button type="button" data-btn="crouch">CROUCH<small>نشستن · Hocken</small></button>'+
   '<button type="button" data-btn="sit">SIT<small>نشستن · Sitzen</small></button>'+
   '<button type="button" data-btn="act" class="t3d-act">ACT<small>تعامل · Aktion</small></button></div>'+
   '<div class="t3d-help">جوی‌استیک: حرکت · بکش: دوربین · Joystick: Gehen · Wischen: Kamera · WASD/Shift/Space/C/E</div>'+
   '<div class="t3d-panel" hidden></div></div>');
  document.body.appendChild(ov);document.body.style.overflow="hidden";
  S={ov:ov,stage:ov.querySelector(".t3d-stage"),toastEl:ov.querySelector(".t3d-toast"),promptEl:ov.querySelector(".t3d-prompt"),
     zoneEl:ov.querySelector(".t3d-zone"),stateEl:ov.querySelector(".t3d-state"),panel:ov.querySelector(".t3d-panel"),avatar:av,
     p:restoreProgress(),
     input:{x:0,z:0,run:false,crouch:false,jump:false},keys:{},raf:0,last:0,mode:"loading",engine:null};
  ov.querySelector(".t3d-close").addEventListener("click",close);
  ov.querySelector(".t3d-custom-btn").addEventListener("click",function(){togglePanel();});
  bindControls(ov);
  toast("در حال بارگذاری دنیای سه‌بعدی… · 3D-Welt lädt…");
  loadThree(function(ok){
    if(!S)return;
    if(ok&&window.THREE){try{init3D();S.mode="3d";toast("با جوی‌استیک راه برو، دوربین را بکش · Gehe mit dem Joystick, wische für die Kamera");return;}catch(e){}}
    init2D();S.mode="2d";toast("حالت آفلاین دوبعدی · Offline-2D-Modus (Three.js nicht geladen)");
  });
  S.raf=requestAnimationFrame(loop);
}
function close(){
  if(!S)return;saveProgress();cancelAnimationFrame(S.raf);
  if(S.renderer){try{S.renderer.dispose();}catch(e){}}
  if(S.engine){try{S.engine.stop();}catch(e){}}
  document.removeEventListener("keydown",S.keyDown);document.removeEventListener("keyup",S.keyUp);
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
    S.input.x=dx;S.input.z=dy;
    knob.style.transform="translate("+(dx*34)+"px,"+(dy*34)+"px)";
  }
  joy.addEventListener("pointerdown",function(e){joyId=e.pointerId;joy.setPointerCapture(joyId);joyMove(e);e.preventDefault();});
  joy.addEventListener("pointermove",function(e){if(e.pointerId===joyId)joyMove(e);});
  function joyEnd(e){if(e.pointerId===joyId){joyId=null;S.input.x=0;S.input.z=0;knob.style.transform="";}}
  joy.addEventListener("pointerup",joyEnd);joy.addEventListener("pointercancel",joyEnd);
  /* camera swipe on stage */
  var camId=null,lx=0,ly=0;
  S.stage.addEventListener("pointerdown",function(e){camId=e.pointerId;lx=e.clientX;ly=e.clientY;});
  S.stage.addEventListener("pointermove",function(e){
    if(e.pointerId!==camId)return;
    S.p.camYaw-=(e.clientX-lx)*0.005;S.p.camPitch=Math.max(0.08,Math.min(1.15,S.p.camPitch+(e.clientY-ly)*0.004));
    lx=e.clientX;ly=e.clientY;
  });
  function camEnd(e){if(e.pointerId===camId)camId=null;}
  S.stage.addEventListener("pointerup",camEnd);S.stage.addEventListener("pointercancel",camEnd);
  ov.querySelectorAll("[data-btn]").forEach(function(b){
    b.addEventListener("pointerdown",function(e){e.preventDefault();press(b.dataset.btn,b);});
  });
  S.keyDown=function(e){
    if(!S)return;var k=e.key.toLowerCase();S.keys[k]=true;
    if(k===" "){S.input.jump=true;e.preventDefault();}
    if(k==="c")press("crouch");if(k==="e")press("act");if(k==="x")press("sit");
    if(k==="escape")close();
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
  if(it.id==="door"){teleport("city",60,4.6);toast("در خیابان شهر هستی · Du bist auf der Straße");return;}
  if(it.id==="homedoor"){teleport("apartment",0,4.4);toast("برگشتی خانه · Zurück zu Hause");return;}
  if(it.id==="wardrobe"){togglePanel(true);return;}
  if(it.id==="bed"){sitDown();toast("خوابیدی، انرژی ۱۰۰٪ · Geschlafen, Energie 100%");return;}
  if(it.id==="desk"){sitDown();toast("مطالعه IHK: §32 Notwehr = دفاع مشروع · Lernen: §32 Notwehr");return;}
  if(it.id==="fridge"){toast("غذا و نوشیدنی خوردی، انرژی بیشتر شد · Gegessen, mehr Energie");return;}
  if(it.id==="sofa"){sitDown();return;}
  if(it.id==="office"){toast("مأموریت: گشت در مرکز خرید و گزارش حادثه · Mission: Streife im Einkaufszentrum");return;}
  if(it.id==="mall"){toast("حادثه: مشتری عصبانی — آرام بمان و تنش‌زدایی کن · Vorfall: Ruhig bleiben, deeskalieren");return;}
  if(it.id==="car"){
    if(S.p.sitting){standUp();return;}
    sitDown();startEngine();
    toast("موتور روشن شد! گاز بده · Motor an! Gas geben");return;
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
   "<p>جلیقه · Weste</p><div class='t3d-row'>"+swatches(["#0e3b2e","#14181f","#6b5510","#40260f"],"vest")+"</div>"+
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
  stepPhysics(S.p,S.input,dt);S.p.state=nextState(S.p,S.input);if(S.stateEl)S.stateEl.textContent=STATE_FA[S.p.state]||S.p.state;if((S.saveTick=(S.saveTick||0)+dt)>3){S.saveTick=0;saveProgress();}
  if(S.mode==="3d")render3D(dt);else if(S.mode==="2d")render2D();
  S.input.jump=false;if(!k["shift"]&&S.input.run&&S.runKeyOnly)S.input.run=false;
  var it=nearestInteract(S.p.x,S.p.z);
  S.promptEl.textContent=it?("ACT · "+it.fa+" · "+it.de):"";
  S.promptEl.classList.toggle("show",!!it);
}
/* ---------- Three.js scene ---------- */
function init3D(){
  var T=window.THREE;
  var renderer=new T.WebGLRenderer({antialias:true,powerPreference:"high-performance"});
  var pr=Math.min(window.devicePixelRatio||1,1.75);
  renderer.setPixelRatio(pr);renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
  renderer.outputEncoding=T.sRGBEncoding;if(T.ACESFilmicToneMapping){renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;}
  S.stage.appendChild(renderer.domElement);S.renderer=renderer;
  var scene=new T.Scene();scene.background=new T.Color(0x87b5d6);scene.fog=new T.Fog(0x87b5d6,40,110);
  var camera=new T.PerspectiveCamera(58,1,0.1,200);
  scene.add(new T.HemisphereLight(0xfff4e0,0x3d4a3a,0.75));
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
  var woodTex=canvasTex(function(c,n){c.fillStyle="#8a6b4a";c.fillRect(0,0,n,n);
    for(var r=0;r<4;r++){c.fillStyle=["#93744f","#7f6242","#8f6f4b","#84663f"][r];c.fillRect(0,r*64,n,62);
      c.strokeStyle="rgba(60,40,20,.55)";c.lineWidth=2;c.beginPath();c.moveTo(0,r*64);c.lineTo(n,r*64);c.stroke();
      c.strokeStyle="rgba(90,60,30,.35)";for(var i=0;i<7;i++){c.beginPath();var yy=r*64+8+i*8;c.moveTo(0,yy);
        c.bezierCurveTo(70,yy+3,170,yy-3,n,yy+2);c.stroke();}
      c.fillStyle="rgba(60,40,20,.6)";c.fillRect((r*97)%n,r*64,2,64);}},5,4);
  var wallTex=canvasTex(function(c,n){c.fillStyle="#ddd3c2";c.fillRect(0,0,n,n);
    for(var i=0;i<2600;i++){c.fillStyle="rgba(120,105,80,"+(Math.random()*0.08)+")";
      c.fillRect(Math.random()*n,Math.random()*n,2,2);}
    c.fillStyle="rgba(255,255,255,.10)";for(var x=0;x<n;x+=64)c.fillRect(x,0,30,n);},4,1);
  var rugTex=canvasTex(function(c,n){c.fillStyle="#274156";c.fillRect(0,0,n,n);
    c.strokeStyle="#c9a227";c.lineWidth=6;c.strokeRect(14,14,n-28,n-28);
    c.strokeStyle="rgba(245,215,110,.5)";c.lineWidth=2;c.strokeRect(30,30,n-60,n-60);
    c.fillStyle="rgba(201,162,39,.55)";for(var i=0;i<5;i++)for(var j=0;j<5;j++){
      c.save();c.translate(48+i*40,48+j*40);c.rotate(Math.PI/4);c.fillRect(-7,-7,14,14);c.restore();}},1,1);
  /* apartment */
  texBox(0,-0.06,0.6,14,0.12,12,woodTex,0.7);                  /* wood floor */
  texBox(0,0.02,0.6,6,0.04,4,rugTex,0.98);                     /* patterned rug */
  texBox(0,1.5,-5.1,14,3,0.25,wallTex,0.95);texBox(-7,1.5,0.6,0.25,3,12,wallTex,0.95);texBox(7,1.5,0.6,0.25,3,12,wallTex,0.95);
  box(-3.4,1.5,6.6,7.2,3,0.25,0xd8cfc0);box(3.4,1.5,6.6,7.2,3,0.25,0xd8cfc0); /* front wall with door gap */
  box(-4.6,0.35,-3.4,2.2,0.5,3.4,0x33455e,null,true);box(-4.6,0.68,-4.6,2.0,0.22,1.0,0xf2ead8);box(-4.6,0.62,-2.6,2.1,0.14,2.2,0x7a2e35); /* bed */
  box(4.4,0.75,-3.9,2.4,0.1,1.1,0x4a3826,null,true);box(4.4,1.25,-4.25,1.5,0.85,0.08,0x101820);box(4.4,1.25,-4.2,1.35,0.72,0.03,0x2e7fb8); /* desk+monitor */
  box(4.4,0.45,-2.7,0.7,0.12,0.7,0x222222);box(4.4,0.95,-2.35,0.7,0.9,0.1,0x222222); /* chair */
  box(-5.6,1.15,1.8,1.4,2.3,2.6,0x5a4632,null,true);box(-4.88,1.15,1.8,0.06,2.0,0.08,0xc9a227); /* wardrobe */
  box(5.9,0.95,2.2,1.3,1.9,1.2,0xb9c4cc,null,true);box(5.22,1.3,2.2,0.05,0.7,0.08,0x666666); /* fridge */
  box(0.4,0.45,3.7,3.2,0.7,1.2,0x2e4a3a,null,true);box(0.4,0.95,4.15,3.2,0.7,0.35,0x2e4a3a); /* sofa */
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
  box(65,-0.06,1,34,0.12,16,0x5c6658);box(65,0.0,4.2,34,0.05,4.6,0x2c2f33); /* ground+road */
  for(var i=0;i<9;i++)box(50+i*3.8,0.04,4.2,1.8,0.02,0.22,0xf5d76e);
  var bcols=[0x8d99ae,0xa26769,0x6d8ea0,0xb08968,0x7f5539,0x5e60ce];
  for(i=0;i<6;i++){var bh=7+((i*37)%9);box(52+i*5.4,bh/2,-9.5,4.6,bh,4,bcols[i],null,true);
    for(var wy=1.6;wy<bh-0.8;wy+=1.7)for(var wx=-1.4;wx<=1.4;wx+=1.4)box(52+i*5.4+wx,wy,-7.45,0.8,1.0,0.06,0xffe9a8);}
  box(56,1.6,-6.2,5,3.2,0.3,0x16283f);box(72,1.6,-6.2,6,3.2,0.3,0x274156); /* office/mall fronts */
  for(i=0;i<5;i++){cyl(52+i*6.5,1.7,7.6,0.09,3.4,0x333333);var lamp=new T.Mesh(new T.SphereGeometry(0.22,10,8),mat(0xffedb0));lamp.position.set(52+i*6.5,3.5,7.6);scene.add(lamp);
    cyl(54+i*6.5,0.7,-2.5,0.16,1.4,0x5a4632);var tree=new T.Mesh(new T.SphereGeometry(0.95,12,10),mat(0x2e7d46));tree.position.set(54+i*6.5,2.1,-2.5);tree.castShadow=true;scene.add(tree);}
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
    var m=new T.Mesh(new T.SphereGeometry(1,24,18),M(c,r));m.position.set(x,y,z);m.scale.set(rx,ry,rz);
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
  /* natural proportions: total ~1.82 units, head ~1/7.5 of height */
  var hips=new T.Group();hips.position.y=0.96;g.add(hips);
  sph(hips,0,0.0,0,0.20,0.13,0.14,av.uniform,0.85);                 /* pelvis */
  cyl(hips,0,0.13,0,0.205,0.19,0.09,0x1a1a1a,0.6);                  /* belt */
  box(hips,0,0.13,0.185,0.09,0.055,0.02,0xc9a227,0.35);             /* buckle */
  box(hips,-0.19,0.08,0.05,0.07,0.13,0.09,0x22262c,0.8);            /* pouch */
  box(hips,0.19,0.08,0.05,0.07,0.13,0.09,0x22262c,0.8);
  var torso=new T.Group();torso.position.y=0.16;hips.add(torso);
  var chest=cyl(torso,0,0.28,0,0.235,0.185,0.56,av.uniform,0.85,24);chest.scale.z=0.72; /* tapered torso */
  sph(torso,0,0.52,0,0.25,0.11,0.16,av.uniform,0.85);               /* shoulders/upper chest */
  var vestF=box(torso,0,0.27,0.145,0.40,0.46,0.07,av.vest,0.92);vestF.rotation.x=0.04;
  var vestB=box(torso,0,0.27,-0.145,0.40,0.46,0.07,av.vest,0.92);
  box(torso,-0.13,0.34,0.19,0.13,0.11,0.025,av.vest,0.92);         /* chest pockets */
  box(torso,0.13,0.34,0.19,0.13,0.11,0.025,av.vest,0.92);
  box(torso,0,0.27,0.185,0.025,0.46,0.012,0x0c0e11,0.5);           /* zipper */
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
  cyl(torso,0,0.66,0,0.065,0.075,0.14,av.skin,0.65);
  var collar=cyl(torso,0,0.615,0,0.115,0.135,0.07,av.uniform,0.85,20);collar.scale.z=0.85;
  var headG=new T.Group();headG.position.y=0.70;torso.add(headG);
  sph(headG,0,0.17,0,0.115,0.145,0.12,av.skin,0.62);                /* skull */
  sph(headG,0,0.055,0.018,0.095,0.085,0.10,av.skin,0.62);           /* jaw/cheeks */
  sph(headG,-0.062,0.10,0.085,0.045,0.04,0.04,av.skin,0.62);        /* cheekbones */
  sph(headG,0.062,0.10,0.085,0.045,0.04,0.04,av.skin,0.62);
  sph(headG,-0.118,0.16,0,0.022,0.04,0.032,av.skin,0.65);           /* ears */
  sph(headG,0.118,0.16,0,0.022,0.04,0.032,av.skin,0.65);

  /* Real face photo (window.FACE, 280x294) on a curved head shell.
     Source UV mapping preserved from uploaded prototype: centre (130,135),
     x scale 115, y scale 145 -> correct aspect, no stretched sticker.
     Canvas feathering blends edges into procedural skin; fallback = procedural face. */
  var procFace=new T.Group();headG.add(procFace);
  var nose=sph(procFace,0,0.135,0.122,0.026,0.045,0.035,av.skin,0.6);nose.rotation.x=0.25;
  sph(procFace,0,0.095,0.128,0.034,0.018,0.02,av.skin,0.6);            /* nose base */
  var lips=sph(procFace,0,0.045,0.108,0.042,0.014,0.018,0x9a5a52,0.55);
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
    hair.scale.y=av.hair==="buzz"?0.78:1.0;
    sph(headG,0,0.20,-0.075,0.115,0.13,0.07,av.hairColor,0.92);     /* back hair */
    if(av.hair==="short"||av.hair==="mohawk"){
      sph(headG,-0.105,0.19,-0.01,0.035,0.085,0.09,av.hairColor,0.92); /* sides */
      sph(headG,0.105,0.19,-0.01,0.035,0.085,0.09,av.hairColor,0.92);
      sph(headG,0,0.315,0.045,0.10,0.045,0.075,av.hairColor,0.92);  /* fringe/top volume */
    }
    if(av.hair==="mohawk")box(headG,0,0.40,-0.01,0.055,0.17,0.24,av.hairColor,0.92);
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
    sph(pivot,0,0,0,0.085,0.09,0.085,av.uniform,0.85);              /* shoulder */
    limbSeg(pivot,0.015*side,0,0,0.30,0.068,0.055,av.uniform);      /* upper arm */
    var elbow=new T.Group();elbow.position.set(0.02*side,-0.30,0);elbow.rotation.x=-0.18;pivot.add(elbow);
    limbSeg(elbow,0,0,0,0.27,0.052,0.042,av.uniform);               /* forearm */
    sph(elbow,0,-0.30,0.01,0.045,0.065,0.035,av.skin,0.62);         /* hand */
    if(side<0){var watch=cyl(elbow,0,-0.245,0,0.055,0.055,0.035,0x14181f,0.4);watch.rotation.x=0;}
    return pivot;
  }
  function leg(side){
    var pivot=new T.Group();pivot.position.set(0.105*side,-0.06,0);hips.add(pivot);
    limbSeg(pivot,0,0,0,0.42,0.085,0.062,av.uniform);               /* thigh */
    var knee=new T.Group();knee.position.y=-0.42;pivot.add(knee);
    limbSeg(knee,0,0,0,0.40,0.058,0.042,av.uniform);                /* shin */
    box(knee,0,-0.455,0.055,0.105,0.075,0.27,0x111417,0.55);        /* boot */
    box(knee,0,-0.40,0,0.11,0.06,0.13,0x1c2129,0.7);                /* boot cuff */
    return pivot;
  }
  var armL=arm(-1),armR=arm(1),legL=leg(-1),legR=leg(1);
  g.scale.setScalar(av.height||1);
  return {g:g,hips:hips,torso:torso,headG:headG,armL:armL,armR:armR,legL:legL,legR:legR};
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
  /* mature gait: counter arm/leg swing, hip bob+roll, breathing at idle */
  var gait=p.moving?Math.sin(p.phase):0;
  var swing=gait*(S.input.run?0.78:0.52);
  var breathe=Math.sin(performance.now()/1400);
  var idle=breathe*0.025;
  ch.hips.position.y=0.96+(p.moving?Math.abs(Math.cos(p.phase))*(S.input.run?0.045:0.028):breathe*0.006);
  ch.hips.rotation.z=p.moving?gait*0.045:0;
  ch.torso.rotation.y=p.moving?-gait*0.10:Math.sin(performance.now()/3200)*0.03;
  ch.torso.scale.set(1+breathe*0.008,1+breathe*0.012,1+breathe*0.010);
  if(p.sitting&&p.pose!=="lie"){ch.legL.rotation.x=-1.45;ch.legR.rotation.x=-1.45;ch.armL.rotation.x=-0.5;ch.armR.rotation.x=-0.5;}
  else if(crouch){ch.legL.rotation.x=-0.9;ch.legR.rotation.x=0.55;ch.armL.rotation.x=swing*0.5-0.3;ch.armR.rotation.x=-swing*0.5-0.3;ch.torso.rotation.x=0.32;}
  else{ch.legL.rotation.x=swing;ch.legR.rotation.x=-swing;ch.armL.rotation.x=-swing*0.72+idle;ch.armR.rotation.x=swing*0.72-idle;ch.torso.rotation.x=p.moving&&S.input.run?0.16:0;}
  ch.armL.rotation.z=0.09;ch.armR.rotation.z=-0.09;
  ch.headG.rotation.y=p.moving?0:Math.sin(performance.now()/2400)*0.22;
  /* third-person camera */
  var dist=p.zone==="city"?8.5:6.4;
  var cx=p.x-Math.sin(p.camYaw)*Math.cos(p.camPitch)*dist;
  var cz=p.z-Math.cos(p.camYaw)*Math.cos(p.camPitch)*dist;
  var cy=1.7+Math.sin(p.camPitch)*dist;
  S.camera.position.lerp(new T.Vector3(cx,cy,cz),0.16);
  S.camera.lookAt(p.x,1.45+(p.sitting?-0.4:0),p.z);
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
  c.fillStyle=p.zone==="city"?"#87b5d6":"#241a10";c.fillRect(0,0,w,h);
  function rect(x,z,rw,rd,col){c.fillStyle=col;c.fillRect(ox+(x-rw/2)*scale,oy+(z-rd/2)*scale,rw*scale,rd*scale);}
  if(p.zone==="apartment"){rect(0,0.6,14,12,"#8a6b4a");rect(-4.6,-3.4,2.2,3.4,"#33455e");rect(4.4,-3.9,2.4,1.1,"#4a3826");rect(-5.6,1.8,1.4,2.6,"#5a4632");rect(5.9,2.2,1.3,1.2,"#b9c4cc");rect(0.4,3.7,3.2,1.2,"#2e4a3a");rect(0,6.4,2.4,0.5,"#c9a227");}
  else{rect(65,1,34,16,"#5c6658");rect(65,4.2,34,4.6,"#2c2f33");rect(64,2.6,4.4,1.9,"#16283f");rect(56,-7,5,4,"#8d99ae");rect(72,-7,6,4,"#a26769");rect(60,6.2,2.4,0.5,"#c9a227");}
  INTERACTS.forEach(function(it){if((p.zone==="city")!==(it.x>40))return;
    c.strokeStyle="rgba(201,162,39,.8)";c.beginPath();c.arc(ox+it.x*scale,oy+it.z*scale,it.r*scale*0.55,0,7);c.stroke();});
  var bob=p.moving?Math.sin(p.phase*2)*3:0;
  c.save();c.translate(ox+p.x*scale,oy+p.z*scale-bob-p.y*scale*0.5);c.rotate(p.heading);
  c.fillStyle=S.avatar.uniform;c.beginPath();c.arc(0,0,scale*0.34,0,7);c.fill();
  c.fillStyle=S.avatar.skin;c.beginPath();c.arc(0,scale*0.1,scale*0.2,0,7);c.fill();
  c.fillStyle=S.avatar.hairColor;c.beginPath();c.arc(0,-scale*0.05,scale*0.2,Math.PI,0);c.fill();
  c.restore();
  c.fillStyle="#fff";c.font="bold 15px sans-serif";c.textAlign="center";
  c.fillText(p.sitting?"نشسته · Sitzen":(S.input.crouch?"چمباتمه · Hocken":S.input.run?"دویدن · Laufen":"راه رفتن · Gehen"),w/2,44);
}
function homeHtml(){
  return '<button class="act home-mission-main" onclick="openThree3D()">🎮 دنیای سه‌بعدی v78 · کاراکتر قابل‌کنترل · آپارتمان و شهر · جوی‌استیک · 3D-Welt · Third-Person</button>';
}
window.Three3D={open:open,close:close,homeHtml:homeHtml,stepPhysics:stepPhysics,nearestInteract:nearestInteract};
window.openThree3D=open;
})();
