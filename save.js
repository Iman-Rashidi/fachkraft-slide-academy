/* Unified save v91 — one current version, one automatic backup snapshot.
   Existing module storage keys are preserved (no progress is orphaned);
   this layer restores any missing key from the snapshot and re-snapshots
   stage/progress/XP/money/position/avatar on change, hide and close. */
(function(){
"use strict";
var VERSION="v91";
var SNAP_KEY="ihk-unified-save-v91";
var OLD_SNAP_KEY="ihk-unified-save-v90"; /* v91: migrate the v90 snapshot, never orphan progress */
var KEYS=[
 "fachkraft-slide-academy-v1",          /* lessons: position, max stage, done */
 "ihk-course-xp-v1",                    /* course XP by module */
 "ihk-wallet-shop-v1",                  /* game money, energy, owned/equipped */
 "ihk-avatar-v1",                       /* officer stage/uniform/hair/face/skin */
 "ihk-3d-avatar-v75",                   /* 3D avatar + slots (legacy key kept) */
 "ihk-3d-progress-v75",                 /* 3D position/zone/camera (legacy key kept) */
 "ihk-3d-rewards-v79",                  /* 3D world rewards (legacy key kept) */
 "ihk-3d-range-v79",                    /* range guns/best/local money (legacy key kept) */
 "ihk-companion-v91","ihk-citizen-missions-v91","ihk-incident-reports-v91","ihk-crime-observation-v91", /* companion, citizen missions, reports, crime observation */
 "ihk-companion-v90","ihk-citizen-missions-v90","ihk-incident-reports-v90", /* v91 migration backups */
 "ihk-life-sim-v73",                    /* life-sim stage/onboarding (legacy key kept) */
 "ihk-virtual-life-v1","ihk-house-v1","ihk-missions-v1","ihk-lifelines-v1",
 "ihk-domain-mastery-v1","ihk-game-feedback-v1","ihk-game-collections-v1",
 "ihk-arcade-audio-v1","fachkraft-hokm-v51","ihk-nard-v1",
 "umgang-game-v1","security-academy-v20","security-business-v25",
 "technik-konzept-v26","security-catalog-v28","wiso-dual-v29",
 "legal-academy-v32","dozenten-akademie-v38","ihk-form-v38",
 "musterfragen-v38","wichtige-woerter-v39","fachkraft-micro-v41",
 "fachkraft-micro-v58","fachkraft-games-v50","fachkraft-hokm-tutorial-seen",
 "full-exam-autosave"
];
var lastJson="",lastAt=0;
function storage(){try{return window.localStorage;}catch(e){return null;}}
function parse(v){try{return JSON.parse(v||"null");}catch(e){return null;}}
function readSnapshot(){
 var ls=storage();if(!ls)return null;
 var snap=parse(ls.getItem(SNAP_KEY))||parse(ls.getItem(OLD_SNAP_KEY));
 return snap&&snap.entries&&typeof snap.entries==="object"?snap:null;
}
function restoreMissing(){
 var ls=storage(),snap=readSnapshot(),restored=[];
 if(!ls||!snap)return restored;
 KEYS.forEach(function(k){
  if(ls.getItem(k)===null&&typeof snap.entries[k]==="string"){
   try{ls.setItem(k,snap.entries[k]);restored.push(k);}catch(e){}
  }
 });
 return restored;
}
function collect(){
 var ls=storage(),entries={};
 if(!ls)return entries;
 KEYS.forEach(function(k){
  var v=ls.getItem(k);
  if(typeof v==="string")entries[k]=v;
 });
 return entries;
}
function snapshot(force){
 var ls=storage();if(!ls)return false;
 var entries=collect(),json=JSON.stringify(entries);
 if(!force&&json===lastJson)return false;
 try{
  ls.setItem(SNAP_KEY,JSON.stringify({version:VERSION,at:Date.now(),entries:entries}));
  lastJson=json;lastAt=Date.now();return true;
 }catch(e){return false;}
}
function forget(key){
 /* Intentional reset (standalone restart): drop one entry so the backup
    does not resurrect it on next load. */
 var ls=storage(),snap=readSnapshot();if(!ls||!snap)return false;
 delete snap.entries[key];snap.at=Date.now();
 try{ls.setItem(SNAP_KEY,JSON.stringify(snap));lastJson=JSON.stringify(collect());return true;}
 catch(e){return false;}
}
function status(){
 var ls=storage();
 var course=ls?parse(ls.getItem("ihk-course-xp-v1")):null;
 var wallet=ls?parse(ls.getItem("ihk-wallet-shop-v1")):null;
 var avatar=ls?parse(ls.getItem("ihk-avatar-v1")):null;
 var app=ls?parse(ls.getItem("fachkraft-slide-academy-v1")):null;
 var pos=ls?parse(ls.getItem("ihk-3d-progress-v75")):null;
 var life=ls?parse(ls.getItem("ihk-life-sim-v73")):null;
 var comp=ls?parse(ls.getItem("ihk-companion-v91")||ls.getItem("ihk-companion-v90")):null;
 var xp=0;
 if(course&&course.modules)Object.keys(course.modules).forEach(function(k){xp+=Math.max(0,Math.round(course.modules[k]||0));});
 return{
  version:VERSION,
  xp:Math.min(1000,xp),
  money:wallet&&typeof wallet.balance==="number"?Math.round(wallet.balance):null,
  energy:wallet&&typeof wallet.energy==="number"?Math.round(wallet.energy):null,
  stage:avatar?(avatar.uniform==null?avatar.seenLevel||0:avatar.uniform):null,
  modulesDone:app&&Array.isArray(app.done)?app.done.length:0,
  zone:pos&&pos.zone?pos.zone:null,
  x:pos&&typeof pos.x==="number"?pos.x:null,
  z:pos&&typeof pos.z==="number"?pos.z:null,
  lifeStep:life&&life.onboard?life.onboard.step||0:null,
  companionZone:comp&&comp.zone?comp.zone:null,
  companionTalks:comp&&typeof comp.talks==="number"?comp.talks:0,
  companionSitting:!!(comp&&comp.sitting),
  savedAt:lastAt||(readSnapshot()||{}).at||null,
  keysSaved:Object.keys(collect()).length
 };
}
function html(){
 var s=status();
 var bits=["XP "+s.xp+"/1000"];
 if(s.money!==null)bits.push(s.money.toLocaleString("de-DE")+" €");
 if(s.energy!==null)bits.push("⚡"+s.energy+"%");
 if(s.zone)bits.push((s.zone==="city"?"شهر · Stadt":"آپارتمان · Wohnung"));
 return '<div class="card" dir="rtl" role="status" aria-label="ذخیره خودکار نسخه واحد">'
  +'<b>✅ نسخه واحد '+VERSION+' · ذخیره خودکار فعال</b>'
  +'<p class="sub">مرحله، پیشرفت، XP، پول، موقعیت و آواتار روی گوشی ذخیره و هنگام ورود بعدی بازیابی می‌شود.'
  +' · <span dir="ltr">Eine Version '+VERSION+': Stufe, Fortschritt, XP, Geld, Position und Avatar werden automatisch gespeichert.</span></p>'
  +'<p class="sub"><b dir="ltr">'+bits.join(" · ")+'</b></p></div>'
  +'<div class="couple-card" dir="rtl" role="status" aria-label="افسر و همراه همیشه کنار هم">'
  +'<img class="couple-poster" src="'+((typeof window!=="undefined"&&window.COUPLE_POSTER)||"assets/couple-poster.webp")+'" alt="افسر عضلانی با پیراهن مشکی و جلیقه و نشان، کنار همراه با موهای دم‌اسبی و یونیفرم مشکی حرفه‌ای">'
  +'<div><b>مرد و زن همیشه با هم · <span dir="ltr">Offizier &amp; Partnerin immer zusammen</span></b>'
  +'<p>در خانه، شهر، بازار، ماشین، میدان تیر، مأموریت، پروفایل و بازی‌ها کنار هم‌اند؛ راه می‌روند، می‌نشینند و صحبت می‌کنند.</p>'
  +'<p><span dir="ltr">Zusammen in Wohnung, Stadt, Markt, Auto, Waffenkammer und Schießraum im Haus, Missionen, Profil und Spielen.</span></p>'
  +'<small>'+(s.companionZone==="city"?"الان: خیابان شهر · Stadtstraße":"الان: آپارتمان · Wohnung")
  +(s.companionSitting?" · کنارت نشسته":" · کنارت ایستاده")
  +' · گفت‌وگوها: '+s.companionTalks+' · وضعیتش خودکار ذخیره می‌شود</small></div></div>';
}
restoreMissing();
snapshot(true);
if(typeof window!=="undefined"){
 window.APP_VERSION=VERSION;
 window.UnifiedSave={version:VERSION,keys:KEYS.slice(),snapshot:snapshot,
  restoreMissing:restoreMissing,forget:forget,status:status,html:html};
 window.addEventListener("pagehide",function(){snapshot(true);});
 window.addEventListener("beforeunload",function(){snapshot(true);});
 if(typeof document!=="undefined"){
  document.addEventListener("visibilitychange",function(){
   if(document.visibilityState==="hidden")snapshot(true);
  });
 }
 var saveTimer=setInterval(function(){snapshot(false);},2000);
 if(saveTimer&&saveTimer.unref)saveTimer.unref();
}
if(typeof module!=="undefined"&&module.exports){
 module.exports={VERSION:VERSION,KEYS:KEYS,SNAP_KEY:SNAP_KEY};
}
})();
