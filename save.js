/* Unified save v141 — one current version, one automatic backup snapshot.
   Existing module storage keys are preserved (no progress is orphaned);
   this layer restores any missing key from the snapshot and re-snapshots
   stage/progress/XP/money/position/avatar on change, hide and close. */
(function(){
"use strict";
var VERSION="v141";
var SCHEMA_VERSION=2;
var XP_POLICY={learning:"Course/mastery XP only from assessed learning, exam-style decisions and reviewed reports.",fun:"Fun/game rewards are separate fictional money/energy and never prove IHK mastery or exam readiness."};
var CONTENT_SOURCE_FLAGS={status:"NEEDS_LEGAL_REVIEW",officialIhk:false,note:"Educational paraphrase; verify StGB/BGB/StPO/GewO/BewachV against current official sources before relying on an answer."};
var SNAP_KEY="ihk-unified-save-v141";
var OLD_SNAP_KEY="ihk-unified-save-v140"; /* v141: migrate v140 snapshot, never orphan progress */
var KEYS=[
 "fachkraft-slide-academy-v1",          /* lessons: position, max stage, done */
 "ihk-course-xp-v1",                    /* course XP by module */
 "ihk-wallet-shop-v1",                  /* game money, energy, owned/equipped */
 "ihk-avatar-v1",                       /* officer stage/uniform/hair/face/skin */
 "ihk-equipment-v112",                   /* modular equipment inventory/presets */
 "ihk-3d-avatar-v75",                   /* 3D avatar + slots (legacy key kept) */
 "ihk-3d-progress-v75",                 /* 3D position/zone/camera (legacy key kept) */
 "ihk-3d-rewards-v79",                  /* 3D world rewards (legacy key kept) */
 "ihk-3d-range-v79",                    /* range guns/best/local money (legacy key kept) */
 "ihk-city-rp-v107","ihk-companion-v107","ihk-citizen-missions-v107","ihk-incident-reports-v107","ihk-crime-observation-v107","ihk-wanted-rp-v107", /* companion, citizen missions, reports, crime observation, wanted RP */
 "ihk-companion-v106","ihk-citizen-missions-v106","ihk-incident-reports-v106","ihk-crime-observation-v106","ihk-wanted-rp-v106", /* v102 migration backups */
 "ihk-companion-v96","ihk-citizen-missions-v96","ihk-incident-reports-v96","ihk-crime-observation-v96", /* v94 migration backups */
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
var lastJson="",lastAt=0,lastError="";
function storage(){try{return window.localStorage;}catch(e){return null;}}
function parse(v){try{return JSON.parse(v||"null");}catch(e){return null;}}
function checksum(str){var h=2166136261;for(var i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,16777619);}return ("0000000"+(h>>>0).toString(16)).slice(-8);}
function validEntry(k,v){
 if(KEYS.indexOf(k)<0||typeof v!=="string"||v.length>2000000)return false;
 var t=v.trim(); if(!t)return false;
 if(t[0]==="{"||t[0]==="["){try{JSON.parse(t);}catch(e){return false;}}
 return true;
}
function validateSnapshot(snap){
 if(!snap||typeof snap!=="object"||!snap.entries||typeof snap.entries!=="object"||Array.isArray(snap.entries))return false;
 if(snap.schemaVersion!=null&&snap.schemaVersion>SCHEMA_VERSION)return false;
 var clean={};Object.keys(snap.entries).forEach(function(k){if(validEntry(k,snap.entries[k]))clean[k]=snap.entries[k];});
 if(snap.checksum&&snap.checksum!==checksum(JSON.stringify(snap.entries)))return false;
 snap.entries=clean;snap.schemaVersion=snap.schemaVersion||1;return true;
}
function readSnapshot(){
 var ls=storage();if(!ls)return null;
 var snap=parse(ls.getItem(SNAP_KEY))||parse(ls.getItem(OLD_SNAP_KEY))||parse(ls.getItem("ihk-unified-save-v139"))||parse(ls.getItem("ihk-unified-save-v138"))||parse(ls.getItem("ihk-unified-save-v137"))||parse(ls.getItem("ihk-unified-save-v136"))||parse(ls.getItem("ihk-unified-save-v135"))||parse(ls.getItem("ihk-unified-save-v134"))||parse(ls.getItem("ihk-unified-save-v133"))||parse(ls.getItem("ihk-unified-save-v132"))||parse(ls.getItem("ihk-unified-save-v131"))||parse(ls.getItem("ihk-unified-save-v130"))||parse(ls.getItem("ihk-unified-save-v129"))||parse(ls.getItem("ihk-unified-save-v127"))||parse(ls.getItem("ihk-unified-save-v126"))||parse(ls.getItem("ihk-unified-save-v125"))||parse(ls.getItem("ihk-unified-save-v124"))||parse(ls.getItem("ihk-unified-save-v122"))||parse(ls.getItem("ihk-unified-save-v121"))||parse(ls.getItem("ihk-unified-save-v120"))||parse(ls.getItem("ihk-unified-save-v119"))||parse(ls.getItem("ihk-unified-save-v118"))||parse(ls.getItem("ihk-unified-save-v117"))||parse(ls.getItem("ihk-unified-save-v116"))||parse(ls.getItem("ihk-unified-save-v115"))||parse(ls.getItem("ihk-unified-save-v114")); /* v117 also migrates skipped v115/v114 */
 return validateSnapshot(snap)?snap:null;
}
function restoreMissing(){
 var ls=storage(),snap=readSnapshot(),restored=[];
 if(!ls||!snap)return restored;
 KEYS.forEach(function(k){
  var cur=ls.getItem(k);
  if((cur===null||!validEntry(k,cur))&&validEntry(k,snap.entries[k])){
   try{ls.setItem(k,clampEntry(k,snap.entries[k]));restored.push(k);}catch(e){lastError="Restore failed: "+(e&&e.message||e);}
  }
 });
 return restored;
}

/* v112 audit: bound-clamp known numeric progress so edited localStorage
   cannot inject absurd XP/money/energy. Local data can still be edited;
   authoritative scoring is the server outbox (submit_city_mission_v1). */
function clampEntry(k,v){
 try{
  var o=JSON.parse(v);if(!o||typeof o!=="object")return v;
  function cl(n,lo,hi){return typeof n==="number"&&isFinite(n)?Math.max(lo,Math.min(hi,n)):n;}
  if(k==="ihk-course-xp-v1"&&o.modules){Object.keys(o.modules).forEach(function(m){o.modules[m]=cl(o.modules[m],0,300);});}
  if(k==="ihk-wallet-shop-v1"){o.balance=cl(o.balance,0,10000000);o.energy=cl(o.energy,0,100);}
  if(k==="ihk-3d-rewards-v79"){o.xpToday=cl(o.xpToday,0,30);o.euroToday=cl(o.euroToday,0,1500);o.xpTotal=cl(o.xpTotal,0,1000);}
  return JSON.stringify(o);
 }catch(e){return v;}
}
function collect(){
 var ls=storage(),entries={};
 if(!ls)return entries;
 KEYS.forEach(function(k){
  var v=ls.getItem(k);
  if(validEntry(k,v))entries[k]=clampEntry(k,v);
 });
 return entries;
}
function snapshot(force){
 var ls=storage();if(!ls)return false;
 var entries=collect(),json=JSON.stringify(entries);
 if(!force&&json===lastJson)return false;
 try{
  ls.setItem(SNAP_KEY,JSON.stringify({version:VERSION,schemaVersion:SCHEMA_VERSION,at:Date.now(),checksum:checksum(json),entries:entries}));
  lastJson=json;lastAt=Date.now();lastError="";return true;
 }catch(e){lastError="Save failed (storage full/blocked): "+(e&&e.message||e);return false;}
}
function forget(key){
 /* Intentional reset (standalone restart): drop one entry so the backup
    does not resurrect it on next load. */
 var ls=storage(),snap=readSnapshot();if(!ls||!snap)return false;
 delete snap.entries[key];snap.at=Date.now();snap.schemaVersion=SCHEMA_VERSION;snap.checksum=checksum(JSON.stringify(snap.entries));
 try{ls.setItem(SNAP_KEY,JSON.stringify(snap));lastJson=JSON.stringify(collect());return true;}
 catch(e){lastError="Save failed: "+(e&&e.message||e);return false;}
}
function status(){
 var ls=storage();
 var course=ls?parse(ls.getItem("ihk-course-xp-v1")):null;
 var wallet=ls?parse(ls.getItem("ihk-wallet-shop-v1")):null;
 var avatar=ls?parse(ls.getItem("ihk-avatar-v1")):null;
 var app=ls?parse(ls.getItem("fachkraft-slide-academy-v1")):null;
 var pos=ls?parse(ls.getItem("ihk-3d-progress-v75")):null;
 var life=ls?parse(ls.getItem("ihk-life-sim-v73")):null;
 var comp=ls?parse(ls.getItem("ihk-companion-v107")||ls.getItem("ihk-companion-v106")):null;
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
  keysSaved:Object.keys(collect()).length,
  schemaVersion:SCHEMA_VERSION,lastError:lastError,xpPolicy:XP_POLICY,contentSourceFlags:CONTENT_SOURCE_FLAGS
 };
}
function exportBackup(){
 snapshot(true);
 var entries=collect(); /* v135: checksum over exactly the exported entries */
 return JSON.stringify({app:"fachkraft-slide-academy",version:VERSION,schemaVersion:SCHEMA_VERSION,exportedAt:new Date().toISOString(),checksum:checksum(JSON.stringify(entries)),entries:entries},null,2);
}
function importBackup(text){
 /* v126 cloud import fix: tolerate a UTF-8 BOM / surrounding whitespace
    (files saved or shared from some phones/cloud drives carry one, and
    JSON.parse then failed although the backup itself was fine), reject
    empty backups, and restore as a true replace — known keys absent
    from the backup are removed instead of silently keeping newer
    progress, which made a successful import look ignored. The current
    entries are kept in memory so a storage failure mid-import rolls
    back instead of leaving a half-restored save. */
 var raw=typeof text==="string"?text.replace(/^\uFEFF/,"").trim():"";
 var data=parse(raw);
 if(!data||data.app!=="fachkraft-slide-academy"||!validateSnapshot(data)){lastError="Import failed: invalid backup file.";return false;}
 if(!data.checksum){lastError="Import failed: checksum missing.";return false;}
 if(!Object.keys(data.entries).length){lastError="Import failed: backup contains no saved progress.";return false;}
 var ls=storage();if(!ls){lastError="Import failed: storage unavailable.";return false;}
 var before=collect();
 try{
  KEYS.forEach(function(k){
   if(Object.prototype.hasOwnProperty.call(data.entries,k))ls.setItem(k,clampEntry(k,data.entries[k]));
   else if(ls.removeItem)ls.removeItem(k);
  });
  lastError="";snapshot(true);return true;
 }catch(e){
  try{KEYS.forEach(function(k){
   if(Object.prototype.hasOwnProperty.call(before,k))ls.setItem(k,before[k]);
   else if(ls.removeItem)ls.removeItem(k);
  });snapshot(true);}catch(ignore){}
  lastError="Import failed: "+(e&&e.message||e);return false;
 }
}
function importFile(input){
 /* v135: one import path for every browser/cloud file picker —
    accept .json by extension as well as MIME type, read via
    FileReader when File.text() is missing (older WebViews), reset the
    input so picking the same file again after a failure still fires,
    and confirm before replacing current progress. */
 var f=input&&input.files&&input.files[0];
 if(input)input.value="";
 if(!f)return false;
 if(f.size&&f.size>5000000){alert("فایل پشتیبان خیلی بزرگ است. · Backup-Datei ist zu groß.");return false;}
 if(typeof confirm==="function"&&!confirm("پیشرفت فعلی با این پشتیبان جایگزین شود؟\nAktuellen Fortschritt durch dieses Backup ersetzen?"))return false;
 function done(t){
  if(importBackup(t))location.reload();
  else alert("بازیابی نشد: "+status().lastError+"\nImport fehlgeschlagen: "+status().lastError);
 }
 if(f.text)f.text().then(done,function(){alert("فایل خوانده نشد. · Datei konnte nicht gelesen werden.");});
 else if(typeof FileReader!=="undefined"){
  var r=new FileReader();
  r.onload=function(){done(String(r.result||""));};
  r.onerror=function(){alert("فایل خوانده نشد. · Datei konnte nicht gelesen werden.");};
  r.readAsText(f);
 }else alert("این مرورگر خواندن فایل را پشتیبانی نمی‌کند. · Dieser Browser kann keine Dateien lesen.");
 return true;
}
function downloadBackup(){
 if(typeof document==="undefined")return false;
 var blob=new Blob([exportBackup()],{type:"application/json"}),a=document.createElement("a");
 a.href=URL.createObjectURL(blob);a.download="fachkraft-save-v141.json";a.click();setTimeout(function(){URL.revokeObjectURL(a.href);},1000);return true;
}
function html(){
 var s=status();
 var bits=["XP "+s.xp+"/1000"];
 if(s.money!==null)bits.push(s.money.toLocaleString("de-DE")+" €");
 if(s.energy!==null)bits.push("⚡"+s.energy+"%");
 if(s.zone)bits.push(s.zone==="city"?"Goldstadt":"Wohnung") /* v135: bits line is one LTR isolate, Persian zone word would flip */;
 /* v135: save card follows the chosen UI language (German-first in
    Deutsch mode, Persian-first otherwise); both languages stay visible. */
 var de=false;try{var ui=parse(storage()&&storage().getItem("fachkraft-slide-academy-v1"));de=!!(ui&&ui.lang==="de");}catch(e){}
 var expLbl=de?'⬇ <span dir="ltr" lang="de">Backup exportieren</span> · پشتیبان‌گیری':'⬇ پشتیبان‌گیری · <span dir="ltr" lang="de">Backup exportieren</span>';
 var impLbl=de?'⬆ <span dir="ltr" lang="de">Backup importieren</span> · بازیابی پشتیبان':'⬆ بازیابی پشتیبان · <span dir="ltr" lang="de">Backup importieren</span>';
 return '<div class="card save-card124" dir="'+(de?"ltr":"rtl")+'" lang="'+(de?"de":"fa")+'" role="status" aria-label="ذخیره خودکار نسخه واحد · Automatische Speicherung">'
  +'<b>✅ نسخه واحد '+VERSION+' · ذخیره خودکار فعال</b>'
  +'<p class="sub">مرحله، پیشرفت، XP، پول، موقعیت و آواتار روی گوشی ذخیره و هنگام ورود بعدی بازیابی می‌شود.'
  +' · <span dir="ltr">Eine Version '+VERSION+': Stufe, Fortschritt, XP, Geld, Position und Avatar werden automatisch gespeichert.</span></p>'
  +'<p class="sub"><bdi dir="ltr">'+bits.join(" · ")+'</bdi></p>'
  +(s.lastError?'<p class="sub" role="alert" style="color:#ffb3b3"><b>⚠ خطای ذخیره · <span dir="ltr" lang="de">Save error</span>:</b> <bdi dir="ltr">'+s.lastError+'</bdi></p>':'')
  +'<p class="sub">XP یادگیری از سرگرمی جداست؛ رتبه بازی قبولی IHK نیست. · <span dir="ltr">Learning XP is separate from fun rewards; game rank is not IHK exam readiness. Content: NEEDS_LEGAL_REVIEW, not official IHK.</span></p>'
  /* v135: import is a real button-looking label; the native file input
     (English "Choose file / No file chosen") is visually hidden so it
     can no longer stretch, wrap over, or cover the export button. */
  +'<p class="save-actions"><button type="button" class="save-export" onclick="UnifiedSave.downloadBackup()">'+expLbl+'</button>'
  +'<label class="save-import" aria-label="بازیابی پشتیبان · Backup importieren"><span>'+impLbl+'</span><input type="file" accept=".json,application/json,text/plain" aria-label="بازیابی پشتیبان · Backup importieren" onchange="UnifiedSave.importFile(this)"></label></p></div>'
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
  restoreMissing:restoreMissing,forget:forget,status:status,html:html,exportBackup:exportBackup,importBackup:importBackup,importFile:importFile,downloadBackup:downloadBackup,schemaVersion:SCHEMA_VERSION,xpPolicy:XP_POLICY,contentSourceFlags:CONTENT_SOURCE_FLAGS};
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
 module.exports={VERSION:VERSION,KEYS:KEYS,SNAP_KEY:SNAP_KEY,SCHEMA_VERSION:SCHEMA_VERSION,validEntry:validEntry,validateSnapshot:validateSnapshot,clampEntry:clampEntry,checksum:checksum,XP_POLICY:XP_POLICY,CONTENT_SOURCE_FLAGS:CONTENT_SOURCE_FLAGS};
}
})();
