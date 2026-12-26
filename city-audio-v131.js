/* Goldstadt City Audio v131 — local, offline, CC0.
   Architecture after the FoleyKit/Kenney proposal: ambience by place,
   weather, vehicles, citizens, events and UI are separate buses; every
   file lives in assets/audio/ inside this repo and is precached by the
   service worker, so playback never needs the internet. No third-party
   recording was copied: all 30 sounds were synthesised in-project
   (FoleyKit-style procedural foley; Kenney-style UI blips) and are
   dedicated CC0-1.0 — see assets/audio/AUDIO_LICENSES.md. Sources with
   unclear or non-commercial terms (e.g. the Game of Crowns list) were
   used as a reference list only and nothing was taken from them.
   If a local file cannot be decoded (very first load, old browser),
   a small procedural synth fallback plays instead of silence. */
(function(){
"use strict";
var VERSION131="v131";
function E(id,cat,path,loop,gain,fa,de,style){
 return {id:id,category:cat,path:"assets/audio/"+path,loop:!!loop,gain:gain,
  fa:fa,de:de,style:style||"foleykit-style",license:"CC0-1.0",
  source:"original in-project synthesis, dedicated CC0-1.0"};
}
var AUDIO131=[
 E("city-day","ambience","ambience/city/city-day.ogg",1,.5,"صدای شهر","Stadtgeräusche"),
 E("residential","ambience","ambience/residential/residential.ogg",1,.45,"محله مسکونی و پرنده‌ها","Wohngebiet & Vögel"),
 E("harbor","ambience","ambience/harbor/harbor.ogg",1,.55,"دریا، موج و مرغ دریایی","Meer, Wellen & Möwen"),
 E("park","ambience","ambience/park/park.ogg",1,.5,"پارک و پرنده‌ها","Park & Vögel"),
 E("hospital","ambience","ambience/hospital/hospital.ogg",1,.4,"بیمارستان","Krankenhaus"),
 E("hbf","ambience","ambience/hbf/hbf.ogg",1,.5,"ایستگاه مرکزی Hbf","Hauptbahnhof Hbf"),
 E("rain","weather","weather/rain.ogg",1,.5,"باران","Regen"),
 E("wind","weather","weather/wind.ogg",1,.4,"باد","Wind"),
 E("storm","weather","weather/storm.ogg",1,.55,"طوفان","Sturm"),
 E("thunder","weather","weather/thunder.ogg",0,.8,"رعدوبرق","Donner"),
 E("engine","vehicles","vehicles/engine.ogg",1,.35,"موتور ماشین","Automotor"),
 E("honk","vehicles","vehicles/honk.ogg",0,.8,"بوق","Hupe"),
 E("siren","vehicles","vehicles/siren.ogg",1,.4,"آژیر پلیس/آمبولانس","Sirene"),
 E("brake","vehicles","vehicles/brake.ogg",0,.5,"ترمز","Bremsen"),
 E("car-door","vehicles","vehicles/car-door.ogg",0,.7,"در ماشین","Autotür"),
 E("crash","vehicles","vehicles/crash.ogg",0,.9,"تصادف","Unfall"),
 E("train","vehicles","vehicles/train.ogg",1,.45,"قطار","Zug"),
 E("footsteps","citizens","citizens/footsteps.ogg",0,.6,"قدم‌ها","Schritte"),
 E("chatter","citizens","citizens/chatter.ogg",1,.35,"هیاهوی مردم","Menschenmenge"),
 E("laugh","citizens","citizens/laugh.ogg",0,.6,"خنده","Lachen"),
 E("applause","citizens","citizens/applause.ogg",0,.7,"تشویق","Applaus"),
 E("cheer","citizens","citizens/cheer.ogg",0,.7,"شادی جمعیت","Jubel"),
 E("christmas-bells","events","events/christmas-bells.ogg",1,.35,"زنگ کریسمس","Weihnachtsglocken"),
 E("silvester-fireworks","events","events/silvester-fireworks.ogg",0,.85,"آتش‌بازی سیلوستر","Silvester-Feuerwerk"),
 E("ui-click","ui","ui/click.ogg",0,.6,"کلیک","Klick","kenney-style"),
 E("ui-confirm","ui","ui/confirm.ogg",0,.65,"تأیید","Bestätigen","kenney-style"),
 E("ui-back","ui","ui/back.ogg",0,.6,"برگشت","Zurück","kenney-style"),
 E("ui-notify","ui","ui/notify.ogg",0,.65,"اعلان","Benachrichtigung","kenney-style"),
 E("ui-error","ui","ui/error.ogg",0,.6,"خطا","Fehler","kenney-style"),
 E("ui-reward","ui","ui/reward.ogg",0,.7,"جایزه","Belohnung","kenney-style")];
var BY_ID131={};AUDIO131.forEach(function(a){BY_ID131[a.id]=a;});
var BUSES131=["master","ambience","weather","vehicles","citizens","events","ui"];
function clamp01(v,d){v=parseFloat(v);return isFinite(v)?Math.max(0,Math.min(1,v)):d;}
function sanitizePrefs131(p){p=p||{};
 return {muted:!!p.muted,master:clamp01(p.master,.8),ambience:clamp01(p.ambience,.8),
  weather:clamp01(p.weather,.8),vehicles:clamp01(p.vehicles,.9),
  citizens:clamp01(p.citizens,.8),events:clamp01(p.events,.9),ui:clamp01(p.ui,.8)};}
/* Which loop layers a place needs. Pure + deterministic for tests. */
function zoneAmbience131(zone,district,weather,event){
 var layers=[];
 function add(id,g){if(BY_ID131[id])layers.push({id:id,gain:g});}
 if(zone==="hbf")add("hbf",.9);
 else if(zone==="train"){add("hbf",.45);add("train",.8);}
 else if(zone==="hospital")add("hospital",.9);
 else if(zone==="harbor")add("harbor",.95);
 else if(zone==="academy"){add("residential",.35);add("chatter",.25);}
 else if(zone==="prison")add("wind",.3);
 else if(zone==="polizei"||zone==="gericht"||zone==="police")add("city-day",.35);
 else if(zone==="bank"||zone==="supermarket"){add("city-day",.3);add("chatter",.55);}
 else if(zone==="museum"){add("residential",.25);add("chatter",.2);}
 else if(zone==="rathaus")add("chatter",.4);
 else if(zone==="army")add("wind",.4);
 else if(zone==="apartment"||zone==="home")add("residential",.3);
 else{ /* city street by district */
  if(district==="park"){add("park",.9);add("chatter",.3);}
  else if(district==="residential")add("residential",.8);
  else if(district==="transport"){add("city-day",.6);add("train",.35);}
  else if(district==="industrial"){add("city-day",.55);add("engine",.3);}
  else{add("city-day",.85);add("chatter",.4);} }
 if(weather==="rain")add("rain",.8);
 else if(weather==="storm"){add("storm",.9);}
 else if(weather==="snow"||weather==="fog")add("wind",.45);
 else if(weather==="wind")add("wind",.7);
 if(event==="christmas")add("christmas-bells",.5);
 /* de-duplicate, strongest gain wins */
 var seen={},out=[];
 layers.forEach(function(l){if(!seen[l.id]||seen[l.id].gain<l.gain)seen[l.id]=l;});
 Object.keys(seen).forEach(function(k){out.push(seen[k]);});
 return out;
}
/* Bus mix: night + open panel duck ambience; mute wins over everything. */
function mix131(prefs,state){
 var p=sanitizePrefs131(prefs);state=state||{};
 var duck=state.panelOpen?.45:1, night=state.night?.65:1;
 var out={muted:p.muted};
 BUSES131.forEach(function(b){out[b]=p.muted?0:p[b];});
 out.ambience*=duck*night;out.weather*=duck;out.citizens*=duck*night;
 return out;
}
function distanceGain131(dist,maxDist){
 dist=Math.max(0,parseFloat(dist)||0);maxDist=maxDist||40;
 if(dist>=maxDist)return 0;
 return Math.pow(1-dist/maxDist,1.6);
}
function pan131(dx,dz,heading){
 var a=Math.atan2(dx||0,dz||0)-(heading||0);
 return Math.max(-1,Math.min(1,Math.sin(a)));
}
function licenceAudit131(){
 var cats={},ok=true;
 AUDIO131.forEach(function(a){cats[a.category]=(cats[a.category]||0)+1;
  if(a.license!=="CC0-1.0"||/^https?:/i.test(a.path)||a.path.indexOf("assets/audio/")!==0)ok=false;});
 return {ok:ok,total:AUDIO131.length,categories:cats,license:"CC0-1.0",
  localOnly:true,offline:true,doc:"assets/audio/AUDIO_LICENSES.md",
  rejected:["Game of Crowns audio (non-commercial repo: reference list only, nothing copied)",
   "any file with unclear licence"]};
}
/* ---------- runtime engine (browser only) ---------- */
var KEY131="ihk-city-audio-v131";
var prefs=sanitizePrefs131(null);
try{if(typeof localStorage!=="undefined")
 prefs=sanitizePrefs131(JSON.parse(localStorage.getItem(KEY131)||"{}"));}catch(e){}
var ctx=null,buses={},buffers={},loading={},loops={},unlocked=false,fallbackUsed=false;
function savePrefs(){try{localStorage.setItem(KEY131,JSON.stringify(prefs));}catch(e){}}
function ensureCtx(){
 if(ctx)return ctx;
 if(typeof window==="undefined")return null;
 var AC=window.AudioContext||window.webkitAudioContext;if(!AC)return null;
 ctx=new AC();
 BUSES131.forEach(function(b){buses[b]=ctx.createGain();
  buses[b].connect(b==="master"?ctx.destination:buses.master);});
 applyMix();return ctx;
}
function applyMix(state){
 if(!ctx)return;var m=mix131(prefs,state||{});
 var arcadeMuted=typeof window!=="undefined"&&window.ArcadeAudio&&window.ArcadeAudio.muted;
 BUSES131.forEach(function(b){if(buses[b])
  buses[b].gain.setTargetAtTime(arcadeMuted&&b==="master"?0:m[b],ctx.currentTime,.1);});
}
function unlock(){var c=ensureCtx();if(c&&c.state==="suspended")c.resume();
 unlocked=!!c;return c;}
function loadBuffer(id){
 if(buffers[id])return Promise.resolve(buffers[id]);
 if(loading[id])return loading[id];
 var a=BY_ID131[id];if(!a||typeof fetch==="undefined")return Promise.reject(new Error("no audio "+id));
 loading[id]=fetch(a.path).then(function(r){if(!r.ok)throw new Error(r.status);
  return r.arrayBuffer();}).then(function(buf){
  return new Promise(function(res,rej){
   ctx.decodeAudioData(buf,function(b){buffers[id]=b;res(b);},rej);});});
 return loading[id];
}
function synthFallback(id,opts){
 /* tiny original synth so a missing/undecodable file is never silence */
 fallbackUsed=true;var a=BY_ID131[id];if(!a||!ctx)return false;
 var t=ctx.currentTime,dur=a.loop?2:.35;
 var o=ctx.createOscillator(),g=ctx.createGain();
 o.type=a.category==="ui"?"triangle":"sine";
 o.frequency.value=a.category==="ui"?880:(a.id==="honk"?392:180);
 g.gain.setValueAtTime(.0001,t);
 g.gain.exponentialRampToValueAtTime(.12*(opts.gain||1),t+.05);
 g.gain.exponentialRampToValueAtTime(.0001,t+dur);
 o.connect(g);g.connect(buses[a.category]||buses.master);
 o.start(t);o.stop(t+dur+.05);return true;
}
function play131(id,opts){
 opts=opts||{};var a=BY_ID131[id];if(!a)return false;
 if(!unlock())return false;
 var distGain=opts.distance==null?1:distanceGain131(opts.distance,opts.maxDistance);
 if(distGain<=0)return false;
 loadBuffer(id).then(function(buf){
  var src=ctx.createBufferSource();src.buffer=buf;
  src.playbackRate.value=opts.rate||1;
  var g=ctx.createGain();g.gain.value=a.gain*(opts.gain==null?1:opts.gain)*distGain;
  var node=g;
  if(ctx.createStereoPanner&&opts.pan){var p=ctx.createStereoPanner();
   p.pan.value=Math.max(-1,Math.min(1,opts.pan));g.connect(p);node=p;}
  src.connect(g);node.connect(buses[a.category]||buses.master);src.start();
 }).catch(function(){synthFallback(id,{gain:distGain});});
 return true;
}
/* Crossfading ambience layers: setAmbience(zone,district,weather,event,state) */
function setAmbience131(zone,district,weather,event,state){
 if(!unlock())return [];
 var want={};zoneAmbience131(zone,district,weather,event)
  .forEach(function(l){want[l.id]=l.gain;});
 Object.keys(loops).forEach(function(id){
  if(!(id in want)){var L=loops[id];delete loops[id];
   try{L.gain.gain.setTargetAtTime(.0001,ctx.currentTime,.4);
    setTimeout(function(){try{L.src.stop();}catch(e){}},1600);}catch(e){}}});
 Object.keys(want).forEach(function(id){
  var a=BY_ID131[id],target=a.gain*want[id];
  if(loops[id]){loops[id].gain.gain.setTargetAtTime(target,ctx.currentTime,.6);return;}
  var entry={src:null,gain:ctx.createGain()};entry.gain.gain.value=.0001;
  entry.gain.connect(buses[a.category]||buses.master);loops[id]=entry;
  loadBuffer(id).then(function(buf){
   if(loops[id]!==entry)return;
   var src=ctx.createBufferSource();src.buffer=buf;src.loop=true;
   src.connect(entry.gain);src.start();entry.src=src;
   entry.gain.gain.setTargetAtTime(target,ctx.currentTime,.8);
  }).catch(function(){if(loops[id]===entry)delete loops[id];
   synthFallback(id,{gain:want[id]});});
 });
 applyMix(state);
 return Object.keys(want);
}
function stopAmbience131(){Object.keys(loops).forEach(function(id){
 try{loops[id].src&&loops[id].src.stop();}catch(e){}});loops={};}
function setPrefs131(p){prefs=sanitizePrefs131(Object.assign({},prefs,p||{}));
 savePrefs();applyMix();return prefs;}
function openAudio131(){
 if(typeof document==="undefined")return null;
 unlock();
 var old=document.getElementById("city-audio-131");if(old)old.remove();
 var ov=document.createElement("div");ov.id="city-audio-131";
 ov.setAttribute("dir","rtl");ov.setAttribute("lang","fa");
 ov.style.cssText="position:fixed;inset:auto 8px 8px 8px;max-width:520px;margin:auto;"+
  "z-index:9999;background:#111;color:#f5e9c8;border:2px solid #c9a227;border-radius:16px;"+
  "padding:14px;font-family:inherit;max-height:82vh;overflow:auto";
 function slider(b,fa,de){return "<label style='display:block;margin:8px 0'>"+fa+
  " · <span dir='ltr'>"+de+"</span> <input type='range' min='0' max='100' value='"+
  Math.round(prefs[b]*100)+"' data-bus='"+b+"' style='width:100%'></label>";}
 ov.innerHTML="<h3 style='margin:0 0 6px'>🔊 صدای شهر طلا v131 · "+
  "<span dir='ltr'>Goldstadt Audio</span></h3>"+
  "<p><small>همهٔ صداها محلی و آفلاین‌اند (CC0)؛ اینترنت لازم نیست. · "+
  "<span dir='ltr'>Alle Klänge lokal &amp; offline (CC0).</span></small></p>"+
  "<button type='button' data-act='mute'>"+(prefs.muted?"🔇 بی‌صدا · Stumm":"🔊 صدا روشن · Ton an")+"</button> "+
  slider("master","صدای کلی","Master")+slider("ambience","محیط شهر","Ambience")+
  slider("weather","هوا","Wetter")+slider("vehicles","ماشین‌ها","Fahrzeuge")+
  slider("citizens","شهروندان","Bürger")+slider("ui","دکمه‌ها","UI")+
  "<div>"+[["city-day","🏙️ شهر"],["harbor","🌊 بندر"],["rain","🌧️ باران"],
   ["honk","📯 بوق"],["siren","🚨 آژیر"],["christmas-bells","🎄 کریسمس"],
   ["silvester-fireworks","🎆 آتش‌بازی"],["ui-reward","🏆 جایزه"]]
   .map(function(x){return "<button type='button' data-test='"+x[0]+
    "' style='margin:3px'>"+x[1]+"</button>";}).join("")+"</div>"+
  "<p><small dir='ltr'>Licences: assets/audio/AUDIO_LICENSES.md · CC0-1.0</small></p>"+
  "<button type='button' data-act='close' style='width:100%'>بستن · Schließen</button>";
 document.body.appendChild(ov);
 ov.querySelectorAll("[data-bus]").forEach(function(inp){
  inp.addEventListener("input",function(){var p={};
   p[inp.dataset.bus]=inp.value/100;setPrefs131(p);});});
 ov.querySelectorAll("[data-test]").forEach(function(b){
  b.addEventListener("click",function(){play131(b.dataset.test);});});
 ov.querySelector("[data-act='mute']").addEventListener("click",function(){
  setPrefs131({muted:!prefs.muted});openAudio131();});
 ov.querySelector("[data-act='close']").addEventListener("click",function(){ov.remove();});
 return ov;
}
if(typeof document!=="undefined"){
 ["pointerdown","keydown"].forEach(function(ev){
  document.addEventListener(ev,function(){unlock();},{once:true,passive:true});});
}
var api={VERSION131:VERSION131,AUDIO131:AUDIO131,BUSES131:BUSES131,
 sanitizePrefs131:sanitizePrefs131,zoneAmbience131:zoneAmbience131,mix131:mix131,
 distanceGain131:distanceGain131,pan131:pan131,licenceAudit131:licenceAudit131,
 unlock:unlock,play:play131,setAmbience:setAmbience131,stopAmbience:stopAmbience131,
 setPrefs:setPrefs131,openAudio131:openAudio131,
 get prefs(){return prefs;},get fallbackUsed(){return fallbackUsed;}};
if(typeof window!=="undefined")window.CityAudio131=api;
if(typeof module!=="undefined"&&module.exports)module.exports=api;
})();
