"use strict";
/* GameFeedback for ALL app sections v62 — same law as the games:
   RICHTIG/FALSCH banner + Persian, correct = star ⭐, milestone/high score
   = crown 👑, wrong = minus −, applause + rotating German praise voice
   (Super! Toll! Fantastisch! Krass! Weiter so!), correct/wrong collections.
   Timed exams: sections call this only AFTER submit/finish, never during. */
(function(){
const lastAt={};
function toast(ok,reward,praise){
 try{
  let el=document.getElementById("fbAllToast");
  if(!el){el=document.createElement("div");el.id="fbAllToast";document.body.appendChild(el);}
  const icon=reward==="crown"?"👑":reward==="star"?"⭐":"−";
  const reduced=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
  el.innerHTML=`<div class="fb-toast ${ok?"ok":"bad"}${reduced?" still":""}" role="status" dir="rtl">
   <span class="fb-toast-icon" aria-hidden="true">${icon}</span>
   <span dir="ltr">${ok?"RICHTIG ✅":"FALSCH ❌"}</span>
   <b>${ok?(praise||"Super!")+" درست!":"غلط؛ اشکالی ندارد"}</b>
   <small>${reward==="crown"?"+۱ تاج 👑":reward==="star"?"+۱ ستاره ⭐":"−۱ منفی · Oh!"}</small></div>`;
  clearTimeout(el._t);el._t=setTimeout(()=>{el.innerHTML="";},2800);
 }catch(e){}
}
let examLocked=false;
function record(scope,ok,fa,item,milestone,label){
 if(examLocked)return null; /* timed exam: no feedback before submit */
 const g=window.GameFeedback;if(!g)return null;
 const key=scope+"|"+((item&&item.de)||fa||"")+"|"+ok;
 const now=Date.now();
 if(lastAt[key]&&now-lastAt[key]<1200)return null; /* double-tap / re-render guard */
 lastAt[key]=now;
 const r=g.record(scope,!!ok,fa||"",{milestone:!!milestone,label:label||"",item:item||null});
 if(r)toast(r.ok,r.reward,r.praise);
 return r;
}
/* Written/open answers: >=85% crown, >=60% star, below minus. */
function score(scope,pct,fa,item,label){
 examLocked=false; /* score is only called on submit/finish */
 pct=Math.max(0,Math.min(100,Math.round(pct||0)));
 const faTxt=(fa?fa+" ":"")+"نمره: "+pct+" از ۱۰۰.";
 return (window.fbAll||record)(scope,pct>=60,faTxt,item,pct>=85,label||(pct>=85?"مرحله کامل شد!":""));
}
function html(scope){
 if(examLocked)return"";
 const g=window.GameFeedback;if(!g)return"";
 if(scope)return g.score(scope)+g.banner(scope);
 const t=g.global(),col=g.collections();
 return `<div class="gf-score" dir="rtl" aria-label="تاج ستاره منفی همه بخش‌ها">
 <span>👑 تاج <b>${t.crowns}</b></span><span>⭐ ستاره <b>${t.stars}</b></span><span>− منفی <b>${t.minuses}</b></span>
 <button class="gf-col-btn" onclick="GameFeedback.openCollections('correct')">✅ درست‌ها (${col.correct.length})</button>
 <button class="gf-col-btn" onclick="GameFeedback.openCollections('wrong')">❌ غلط‌ها (${col.wrong.length})</button>
 <button class="gf-col-btn" onclick="ProfileAvatar.open()">👤 پروفایل</button></div>`;
}
window.fbAll=record;
window.fbAllScore=score;
window.fbAllHtml=html;
window.fbExamLock=v=>{examLocked=!!v;};
window.AppFeedback={record,score,html,examLock:window.fbExamLock};
})();

/* ---- Profile avatar progression v62 ----
   Simple officer → new uniform, rank insignia, hairstyle/face options,
   medals/badges. Levels are learning ranks only, not official titles.
   Points from GameFeedback totals: correct answers + crowns. */
(function(){
const KEY="ihk-avatar-v1";
/* v62 rank ladder: simple officer -> Westentraeger (vest) -> Sergeant ->
   suit (Anzug) -> officer ranks -> General. INTERNAL GAME RANKS ONLY:
   not official military ranks, not IHK titles/certificates. */
const LEVELS=[
 {name:"Praktikant",fa:"کارآموز ساده دانشگاه",need:0,salary:800,outfit:"student",outfitFa:"پیراهن معمولی، کوله‌پشتی و کتاب",uniform:"#2e5f8a",accent:"#9fb4c8",stripes:0,stars:0,gear:"Rucksack + Bücher · کوله‌پشتی و کتاب"},
 {name:"Westenträger",fa:"جلیقه‌پوش (وستن‌تراگر)",need:50,salary:1800,outfit:"vest",outfitFa:"جلیقه تاکتیکی",uniform:"#1c1f24",accent:"#c9a227",stripes:0,stars:0,gear:"Einsatzweste + Funkgerät · جلیقه و بی‌سیم"},
 {name:"Sergeant",fa:"گروهبان",need:100,salary:2400,outfit:"vest",outfitFa:"جلیقه با نشان گروهبانی",uniform:"#232a30",accent:"#ffd75e",stripes:3,stars:0,gear:"Dienstabzeichen · نشان سینه"},
 {name:"Anzugträger",fa:"کت‌وشلوارپوش",need:150,salary:3000,outfit:"suit",outfitFa:"کت و شلوار رسمی",uniform:"#14181f",accent:"#c9a227",stripes:0,stars:0,gear:"Anzug + Krawatte · کت‌وشلوار و کراوات"},
 {name:"Leutnant",fa:"ستوان",need:225,salary:3600,outfit:"suit",outfitFa:"کت‌وشلوار با سردوشی",uniform:"#101623",accent:"#ffd75e",stripes:1,stars:1,gear:"Schulterklappe 1 Stern · سردوشی یک ستاره"},
 {name:"Oberleutnant",fa:"ستوان‌یکم",need:300,salary:4200,outfit:"suit",outfitFa:"کت‌وشلوار افسری",uniform:"#0e1a2e",accent:"#ffd75e",stripes:1,stars:2,gear:"Schulterklappe 2 Sterne · سردوشی دو ستاره"},
 {name:"Hauptmann",fa:"سروان",need:400,salary:5000,outfit:"suit",outfitFa:"یونیفرم افسری شیک",uniform:"#0c2418",accent:"#e8c766",stripes:2,stars:3,gear:"Headset + Abzeichen · هدست و نشان"},
 {name:"Major",fa:"سرگرد",need:500,salary:6000,outfit:"gala",outfitFa:"یونیفرم رسمی سرگردی",uniform:"#1a1030",accent:"#ffd75e",stripes:2,stars:1,gear:"Goldene Schulterklappe · سردوشی طلایی"},
 {name:"Oberstleutnant",fa:"سرهنگ دوم",need:600,salary:7000,outfit:"gala",outfitFa:"یونیفرم رسمی",uniform:"#101623",accent:"#ffd75e",stripes:3,stars:2,gear:"Lage-Tablet · تبلت کنترل"},
 {name:"Oberst",fa:"سرهنگ",need:700,salary:8000,outfit:"gala",outfitFa:"یونیفرم فرماندهی",uniform:"#0b0b0b",accent:"#ffd75e",stripes:3,stars:3,gear:"Kommando-Uniform · یونیفرم فرماندهی"},
 {name:"Brigadegeneral",fa:"سرتیپ",need:800,salary:9000,outfit:"gala",outfitFa:"یونیفرم ژنرالی",uniform:"#140b26",accent:"#ffe27a",stripes:4,stars:1,gear:"Generalsabzeichen · نشان ژنرالی"},
 {name:"Generalmajor",fa:"سرلشکر",need:875,salary:10000,outfit:"gala",outfitFa:"یونیفرم ژنرالی طلایی",uniform:"#0b1f14",accent:"#ffe27a",stripes:4,stars:2,gear:"Goldene Litzen · نوارهای طلایی"},
 {name:"Generalleutnant",fa:"سپهبد",need:950,salary:11000,outfit:"gala",outfitFa:"یونیفرم عالی ژنرالی",uniform:"#1c0f2e",accent:"#ffe27a",stripes:5,stars:3,gear:"Ehrenmedaille · مدال افتخار"},
 {name:"General",fa:"ژنرال تمام",need:1000,salary:12000,outfit:"gala",outfitFa:"یونیفرم ژنرال تمام با تاج",uniform:"#050505",accent:"#ffd700",stripes:5,stars:4,gear:"Krone + Pokal · تاج و جام قهرمانی"}];
const STAGE_BY_RANK=[0,2,3,5,4,4,4,4,5,5,5,5,5,5];
const HAIRS=[{id:"short",fa:"کوتاه ساده",lvl:0},{id:"side",fa:"فرق کنار",lvl:2},
 {id:"fade",fa:"فید مدرن",lvl:4},{id:"slick",fa:"صاف رسمی",lvl:7},{id:"cap",fa:"کلاه رسمی ژنرالی",lvl:10}];
const FACES=[{id:"plain",fa:"صورت ساده",lvl:0},{id:"beard",fa:"ریش مرتب",lvl:3},
 {id:"glasses",fa:"عینک",lvl:6},{id:"beardglasses",fa:"ریش + عینک",lvl:9}];
const SKINS=["#f2c79b","#e0a878","#c68642","#8d5524"];
const MEDALS=[
 {id:"bronze250",img:"assets/medal-bronze.webp",fa:"مدال برنز · ۲۵۰ XP",need:250,test:g=>g.points>=250},
 {id:"silver500",img:"assets/medal-silver.webp",fa:"مدال نقره · ۵۰۰ XP",need:500,test:g=>g.points>=500},
 {id:"gold750",img:"assets/medal-gold.webp",fa:"مدال طلا · ۷۵۰ XP",need:750,test:g=>g.points>=750},
 {id:"main1000",img:"assets/medal-crown.webp",fa:"مدال اصلی و تاج · ۱۰۰۰ XP",need:1000,test:g=>g.points>=1000},
 {id:"crown1",img:"assets/medal-crown.webp",fa:"اولین تاج",test:g=>g.crowns>=1},{id:"crown5",img:"assets/medal-crown.webp",fa:"۵ تاج",test:g=>g.crowns>=5},
 {id:"crown15",img:"assets/medal-crown.webp",fa:"۱۵ تاج",test:g=>g.crowns>=15},{id:"star10",img:"assets/medal-star.webp",fa:"۱۰ ستاره",test:g=>g.stars>=10},
 {id:"star50",img:"assets/medal-star.webp",fa:"۵۰ ستاره",test:g=>g.stars>=50},{id:"star150",img:"assets/medal-star.webp",fa:"۱۵۰ ستاره",test:g=>g.stars>=150},
 {id:"ok25",img:"assets/medal-bronze.webp",fa:"۲۵ جواب درست",test:g=>g.correct>=25},{id:"ok100",img:"assets/medal-gold.webp",fa:"۱۰۰ جواب درست",test:g=>g.correct>=100}];
let prof={uniform:null,hair:"short",face:"plain",skin:0,seenLevel:0};
try{Object.assign(prof,JSON.parse(localStorage.getItem(KEY)||"{}"));}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(prof));}catch(e){}};
function totals(){const g=window.GameFeedback?window.GameFeedback.global():{stars:0,crowns:0,minuses:0,correct:0,wrong:0};
 const course=window.CourseXP?CourseXP.state():{total:0,modules:{}};
 return {...g,points:Math.min(1000,course.total||0),course};}
function levelIdx(points){let i=0;LEVELS.forEach((l,j)=>{if(points>=l.need)i=j;});return i;}
function state(){const g=totals(),li=levelIdx(g.points);
 return{g,li,level:LEVELS[li],next:LEVELS[li+1]||null,
  uniform:LEVELS[prof.uniform==null?li:Math.min(prof.uniform,li)],hair:HAIRS.find(h=>h.id===prof.hair&&h.lvl<=li)||HAIRS[0],
  face:FACES.find(f=>f.id===prof.face&&f.lvl<=li)||FACES[0],skin:SKINS[prof.skin||0]||SKINS[0],
  medals:MEDALS.filter(m=>m.test(g))};}
function stageFor(levelIdx){return STAGE_BY_RANK[Math.max(0,Math.min(13,levelIdx||0))]??1;}
function medalImg(m,size){
 return m&&m.img?`<img class="medal-photo" src="${m.img}" alt="${m.fa}" style="--medal-size:${size||54}px" loading="lazy">`:"";
}
function gearMedal(size){return `<img class="medal-inline" src="assets/medal-gold.webp" alt="مدال واقعی" style="--medal-size:${size||28}px" loading="lazy">`;}
function svg(size){
 /* Realistic officer photo cropped from the generated rank poster.
    No cartoon SVG face. Stage follows the selected/current rank. */
 const s=state();
 const selectedIdx=prof.uniform==null?s.li:Math.min(prof.uniform,s.li);
 const stage=stageFor(selectedIdx);
 const w=size||150,h=Math.round(w*1.32);
 const topMedal=s.medals.find(m=>m.id==="main1000")||s.medals.find(m=>m.id==="gold750")||
  s.medals.find(m=>m.id==="silver500")||s.medals.find(m=>m.id==="bronze250");
 return `<span class="avatar-photo-wrap" style="width:${w}px;height:${h}px">
  <img class="avatar-photo" src="assets/officer-stage-${stage}.webp"
   alt="عکس واقعی افسر امنیت · ${s.level.name} · ${s.level.fa}" width="${w}" height="${h}" loading="lazy">
  <span class="avatar-photo-rank" dir="ltr">${s.level.name}</span>
  ${topMedal?`<img class="avatar-photo-medal" src="${topMedal.img}" alt="${topMedal.fa}" loading="lazy">`:""}
 </span>`;
}
function motivationHtml(s){
 s=s||state();const pts=s.g.points;
 const lvlPct=s.next?Math.min(100,Math.round((pts-s.level.need)/(s.next.need-s.level.need)*100)):100;
 const nm=MEDALS.slice(0,4).find(m=>pts<m.need)||null;
 const medalPct=nm?Math.min(100,Math.round(pts/nm.need*100)):100;
 const medalDe=nm?({bronze250:"Bronzemedaille",silver500:"Silbermedaille",gold750:"Goldmedaille",main1000:"Hauptmedaille + Krone"}[nm.id]||"Medaille"):"";
 return `<section class="motivation-panel" aria-label="انگیزه پیشرفت · Fortschritt und Motivation">
 <h3>🎯 انگیزه پیشرفت · <span dir="ltr">Fortschritt &amp; Motivation</span></h3>
 <div class="motivation-grid">
 <div class="motivation-box"><small>درجه و لول فعلی · Aktueller Rang / Level</small>
 <b><span dir="ltr">${s.level.name}</span> · ${s.level.fa}</b>
 <span>لول ${s.li+1} از ${LEVELS.length} · <span dir="ltr">Level ${s.li+1} / ${LEVELS.length}</span> · ${pts}/۱۰۰۰ XP</span><span>👔 ${s.level.outfitFa} · ${s.level.gear}</span><span>💶 حقوق بازی: <b>${s.level.salary.toLocaleString("de-DE")} €</b> در ماه · <span dir="ltr">Spiel-Gehalt: ${s.level.salary.toLocaleString("de-DE")} €/Monat</span></span><small>حقوق فقط داخل بازی و خیالی است، نه حقوق واقعی شغل · Nur Spiel-Gehalt, kein echtes Gehalt</small></div>
 <div class="motivation-box"><small>لول بعدی · Nächstes Level</small>
 ${s.next?`<b><span dir="ltr">${s.next.name}</span> · ${s.next.fa}</b>
 <span>فقط <b>${s.next.need-pts} XP</b> دیگر · <span dir="ltr">Noch ${s.next.need-pts} XP bis ${s.next.name}</span></span>
 <div class="bar" role="progressbar" aria-label="پیشرفت تا لول بعدی" aria-valuenow="${lvlPct}" aria-valuemin="0" aria-valuemax="100"><i style="width:${lvlPct}%"></i></div>
 <span>یونیفرم و ظاهر قوی‌تر: 👔 ${s.next.outfitFa} · ${s.next.gear}</span><span>💶 حقوق بازی لول بعدی: <b>${s.next.salary.toLocaleString("de-DE")} €</b> در ماه (+${(s.next.salary-s.level.salary).toLocaleString("de-DE")} €) · <span dir="ltr">Nächstes Spiel-Gehalt: ${s.next.salary.toLocaleString("de-DE")} €/Monat</span></span><small>${lvlPct}٪ راه این لول را رفته‌ای · Weiter so! حقوق بازی خیالی است، نه حقوق واقعی.</small>`
 :`<b>ژنرال تمام 👑 · <span dir="ltr">General erreicht</span></b><span>بالاترین لول بازی را گرفتی · Höchstes Level erreicht</span>`}
 </div>
 <div class="motivation-box motivation-medal">${nm?medalImg(nm,64):medalImg(MEDALS[3],64)}
 <div><small>مدال بعدی · Nächste Medaille</small>
 ${nm?`<b>${nm.fa.split(" · ")[0]} · <span dir="ltr">${medalDe}</span></b>
 <span>فقط <b>${nm.need-pts} XP</b> دیگر تا مدال · <span dir="ltr">Noch ${nm.need-pts} XP bis zur Medaille</span></span>
 <div class="bar" role="progressbar" aria-label="پیشرفت تا مدال بعدی" aria-valuenow="${medalPct}" aria-valuemin="0" aria-valuemax="100"><i style="width:${medalPct}%"></i></div>
 <small>${pts}/${nm.need} XP · ${medalPct}٪</small>`
 :`<b>مدال اصلی و تاج 👑 · <span dir="ltr">Hauptmedaille + Krone</span></b><span>همه مدال‌های دوره را گرفتی · Alle Medaillen erreicht</span>`}
 </div></div></div></section>`;
}
function homeHtml(){
 const s=state(),pct=s.next?Math.min(100,Math.round((s.g.points-s.level.need)/(s.next.need-s.level.need)*100)):100;
 const insignia=s.level.stripes?"▰".repeat(s.level.stripes):"○";
 return `<div class="card avatar-home" dir="rtl">${svg(168)}
 <div class="avatar-home-tx"><small>👤 پروفایل من · Mein Profil</small>
 <h2 style="margin:2px 0"><span dir="ltr">${s.level.name}</span></h2>
 <p><b>${s.level.fa}</b> · نشان درجه <span dir="ltr" style="color:#c9a227">${insignia}${"★".repeat(s.level.stars||0)}</span><br>👔 ${s.level.outfitFa} · ${gearMedal(30)} ${s.level.gear}</p>
 <p>XP کل دوره <b>${s.g.points}/۱۰۰۰</b> · 👑 ${s.g.crowns} · ⭐ ${s.g.stars} · − ${s.g.minuses} · جواب درست ${s.g.correct}</p>
 <div class="bar" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><i style="width:${pct}%"></i></div>
 <p>${s.next?`🔓 بازشدن بعدی · Nächste Stufe: <b dir="ltr">${s.next.name}</b> (${s.next.fa}) — ${s.next.need-s.g.points} XP دیگر · ${pct}٪ · یونیفرم قوی‌تر و حقوق بازی ${s.next.salary.toLocaleString("de-DE")} €`:"👑 ژنرال تمام شدی! بالاترین رتبه داخلی بازی · General erreicht"}</p>
 <p><small>درجه‌ها فقط رتبه داخلی بازی‌اند، نه درجه نظامی یا مدرک رسمی IHK.</small></p>
 ${motivationHtml(s)}<div class="medal-row">${s.medals.length?s.medals.map(m=>`<span class="medal-chip">${medalImg(m,46)}<small>${m.fa}</small></span>`).join(""):`<span class="medal-chip locked-medal">${medalImg(MEDALS[0],54)}<small>با ۲۵۰ XP مدال برنز بگیر</small></span>`}</div>
 <button class="act" onclick="ProfileAvatar.open()">👤 پروفایل و تغییر ظاهر · Profil</button>${window.Missions?window.Missions.summaryHtml():""}</div></div>`;
}
function optBtn(kind,val,label,unlocked,need){
 const on=(kind==="uniform"?(prof.uniform==null?state().li:prof.uniform)===val:prof[kind]===val);
 return `<button class="avatar-opt ${on?"on":""}" ${unlocked?"":"disabled"} onclick="ProfileAvatar.choose('${kind}',${JSON.stringify(val)})">${unlocked?(on?"✅ ":""):"🔒 "}${label}${unlocked?"":` (رتبه ${LEVELS[need].name})`}</button>`;
}
function ladderHtml(s){
 return `<h3>🪜 نردبان درجه‌ها · Rangliste (کارآموز دانشگاه تا ژنرال تمام)</h3>
 <div class="rank-ladder">${LEVELS.map((l,i)=>{
  const unlocked=i<=s.li,current=i===s.li;
  return `<button class="rank-step ${current?"current":unlocked?"unlocked":"locked"}" ${unlocked?"":"disabled"}
   onclick="ProfileAvatar.choose('uniform',${i})" aria-label="${l.name} ${l.fa}">
   <span class="rank-ico"><img class="rank-photo ${unlocked?"":"locked-img"}" src="assets/officer-stage-${stageFor(i)}.webp" alt="" loading="lazy">${current?"👑":unlocked?"✅":"🔒"}</span>
   <span class="rank-tx"><b dir="ltr">${l.name}</b> · ${l.fa}<br>
   <small>👔 ${l.outfitFa} · ${gearMedal(24)} ${l.gear}<br>💶 حقوق بازی ${l.salary.toLocaleString("de-DE")} €/ماه · Spiel-Gehalt (fiktiv)</small></span>
   <span class="rank-need">${unlocked?"باز شده":l.need+" امتیاز"}</span></button>`;}).join("")}</div>
 <details class="rank-poster"><summary>🖼️ پوستر مسیر حرفه‌ای افسر · Karriere-Poster</summary>
 <img src="assets/officer-ranks-poster.webp" alt="پوستر مسیر حرفه‌ای افسر امنیت" loading="lazy">
 <small>تصویر مرجع مسیر پیشرفت؛ درجه‌های بازی از کارآموز دانشگاه و جلیقه‌پوش تا ژنرال تمام‌اند؛ کت‌وشلوار فقط در درجه‌های بعدی است و رسمی نیستند.</small></details>`;
}
function open(){
 const s=state();let el=document.getElementById("avatarProfile");
 if(!el){el=document.createElement("div");el.id="avatarProfile";document.body.appendChild(el);}
 el.innerHTML=`<div class="gf-col-backdrop" role="dialog" aria-modal="true" aria-label="پروفایل آواتار">
 <div class="gf-col avatar-col" dir="rtl"><div class="gf-col-top"><b>👤 پروفایل من</b>
 <button class="gf-col-x" onclick="ProfileAvatar.close()" aria-label="بستن">✕</button></div>
 <div class="avatar-center">${svg(190)}</div>
 <p style="text-align:center"><b dir="ltr">${s.level.name}</b> · ${s.level.fa}<br>
 XP کل دوره <b>${s.g.points}/۱۰۰۰</b> · 💶 حقوق بازی ${s.level.salary.toLocaleString("de-DE")} €/ماه (خیالی) · 👑 تاج ${s.g.crowns} · ⭐ ستاره ${s.g.stars} · جواب درست ${s.g.correct} · − ${s.g.minuses}<br>
 <small>درجه‌ها (گروهبان تا ژنرال تمام) فقط رتبه داخلی بازی‌اند، نه درجه نظامی رسمی و نه مدرک یا عنوان IHK. با XP، ستاره، تاج و مأموریت باز می‌شوند. سرعت نمره دانش نیست؛ اشتباه XP کم نمی‌کند و جریمه ندارد.</small></p>
 ${motivationHtml(s)}${ladderHtml(s)}
 ${window.Participants?window.Participants.profileHtml():""}${window.DomainMastery?window.DomainMastery.html():""}${window.Missions?window.Missions.html():""}<h3>${gearMedal(34)} مدال‌ها و نشان‌ها</h3><div class="medal-row">${MEDALS.map(m=>`<span class="medal-chip ${m.test(s.g)?"":"locked-medal"}">${medalImg(m,58)}<small>${m.fa}</small></span>`).join("")}</div>
 <div class="gf-col-actions"><button onclick="ProfileAvatar.close()">بستن</button></div>
 </div></div>`;
}
function choose(kind,val){
 const s=state();
 if(kind==="uniform"&&val>s.li)return;
 if(kind==="hair"&&HAIRS.find(h=>h.id===val).lvl>s.li)return;
 if(kind==="face"&&FACES.find(f=>f.id===val).lvl>s.li)return;
 prof[kind]=val;save();open();
}
function close(){const el=document.getElementById("avatarProfile");if(el)el.innerHTML="";}
function checkUnlock(){
 const s=state();
 if(s.li>(prof.seenLevel||0)){
  prof.seenLevel=s.li;prof.uniform=s.li;save();
  if(window.ArcadeAudio){window.ArcadeAudio.applauseCheer();window.ArcadeAudio.speakPraise("Fantastisch!");}
  let el=document.getElementById("avatarUnlock");
  if(!el){el=document.createElement("div");el.id="avatarUnlock";document.body.appendChild(el);}
  el.innerHTML=`<div class="gf-col-backdrop" role="dialog" aria-modal="true"><div class="gf-col avatar-col" dir="rtl" style="text-align:center">
   <div class="celebration-medal"><img src="assets/medal-crown.webp" alt="تاج و مدال واقعی"></div><h2>رتبه جدید باز شد!</h2>${svg(180)}
   <p><b dir="ltr">${s.level.name}</b> · ${s.level.fa}<br>👔 ${s.level.outfitFa} · ${gearMedal(30)} ${s.level.gear}<br>یونیفرم، نشان و مدال جدید گرفتی. Fantastisch! 🎉<br><small>رتبه داخلی بازی است، نه درجه رسمی.</small></p>
   <div class="gf-col-actions"><button onclick="document.getElementById('avatarUnlock').innerHTML=''">ادامه ▶</button>
   <button onclick="document.getElementById('avatarUnlock').innerHTML='';ProfileAvatar.open()">تغییر ظاهر</button></div>
  </div></div>`;
 }
}
window.ProfileAvatar={homeHtml,motivationHtml,open,close,choose,svg,photo:svg,stageFor,medalImg,state,checkUnlock,LEVELS,MEDALS};
const origRecord=window.fbAll;
window.fbAll=function(scope,ok,fa,item,milestone,label){
 const r=origRecord(scope,ok,fa,item,milestone,label);checkUnlock();return r;};
window.AppFeedback.record=window.fbAll;
})();


/* ---- Participants: realistic avatar, rank, uniform stage, medals/XP ----
   User progression is live from CourseXP/ProfileAvatar. Bots have fixed
   base progression plus session XP/tricks shown in Hokm/Nard scoreboards. */
(function(){
const BOTS={
 murat:{id:"murat",name:"Murat",fa:"هم‌تیمی تو",img:"assets/participant-murat.webp",
  rank:"Sergeant",rankFa:"گروهبان",uniform:"جلیقه تاکتیکی + بی‌سیم",stage:3,baseXp:320},
 sara:{id:"sara",name:"Sara",fa:"رقیب",img:"assets/participant-sara.webp",
  rank:"Leutnant",rankFa:"ستوان",uniform:"جلیقه + هدست",stage:3,baseXp:460},
 lena:{id:"lena",name:"Lena",fa:"رقیب",img:"assets/participant-lena.webp",
  rank:"Hauptmann",rankFa:"سروان",uniform:"یونیفرم رسمی + نشان",stage:4,baseXp:620}};
function medalFor(xp){
 if(xp>=1000)return{fa:"مدال اصلی و تاج",img:"assets/medal-crown.webp",need:1000};
 if(xp>=750)return{fa:"مدال طلا",img:"assets/medal-gold.webp",need:750};
 if(xp>=500)return{fa:"مدال نقره",img:"assets/medal-silver.webp",need:500};
 if(xp>=250)return{fa:"مدال برنز",img:"assets/medal-bronze.webp",need:250};
 return{fa:"بدون مدال",img:"assets/medal-star.webp",need:250};
}
function user(session){
 const prof=window.ProfileAvatar?window.ProfileAvatar.state():null;
 const xp=prof?prof.g.points:0;
 const stage=window.ProfileAvatar?window.ProfileAvatar.stageFor(prof?prof.li:0):0;
 return{id:"user",name:"تو · Iman",fa:"شما",img:`assets/officer-stage-${stage}.webp`,
  rank:prof?prof.level.name:"Praktikant",rankFa:prof?prof.level.fa:"کارآموز دانشگاه",
  uniform:prof?prof.level.outfitFa:"پیراهن معمولی، کوله‌پشتی و کتاب",stage,
  xp,sessionXp:(session&&session.xp)||0,tricks:(session&&session.tricks)||0,
  medal:medalFor(xp),active:!!(session&&session.active)};
}
function bot(id,session){
 const b=BOTS[id];const xp=Math.min(1000,b.baseXp+((session&&session.xp)||0));
 return{...b,xp,sessionXp:(session&&session.xp)||0,tricks:(session&&session.tricks)||0,
  medal:medalFor(xp),active:!!(session&&session.active)};
}
function card(p){
 const pct=Math.min(100,Math.round(p.xp/10));
 return `<span class="participant-card ${p.active?"active":""}" dir="rtl">
  <img class="participant-photo" src="${p.img}" alt="عکس ${p.name}" loading="lazy">
  <span class="participant-tx"><b>${p.name}</b><small>${p.fa}</small>
  <small dir="ltr">${p.rank}</small><small>${p.rankFa} · مرحله یونیفرم ${p.stage}</small>
  <small>👔 ${p.uniform}</small>
  <small>⭐ ${p.xp}/۱۰۰۰ XP${p.sessionXp?` · این بازی +${p.sessionXp}`:""}${p.tricks?` · 🏆 ${p.tricks} دست`:""}</small>
  <span class="participant-bar"><i style="width:${pct}%"></i></span></span>
  <span class="participant-medal"><img src="${p.medal.img}" alt="${p.medal.fa}" loading="lazy"><small>${p.medal.fa}</small></span>
 </span>`;
}
function html(sessions){
 sessions=sessions||{};
 const list=[user(sessions.user),bot("sara",sessions.sara),
  bot("murat",sessions.murat),bot("lena",sessions.lena)];
 return `<div class="participants" dir="rtl" aria-label="بازیکنان، درجه، یونیفرم، مدال و XP">${list.map(card).join("")}</div>`;
}
function profileHtml(){
 return `<h3>👥 بازیکنان · Teilnehmer</h3>
 <p><small>تو، Murat، Sara و Lena هرکدام عکس واقعی، درجه، مرحله یونیفرم، مدال و پیشرفت XP دارند. درجه‌ها رتبه داخلی بازی‌اند.</small></p>${html()}`;
}
window.Participants={html,profileHtml,user,bot,medalFor,BOTS,
 imgFor:id=>id==="user"?user().img:(BOTS[id]||{}).img};
})();

/* ---- Security missions daily/weekly v60 ----
   Complete lesson, win Hokm, win Nard, practice errors, vocab.
   Each mission: XP bonus points + medal/uniform piece unlock.
   Progress in profile, Persian/German. Berlin day/week reset. */
(function(){
const KEY="ihk-missions-v1";
const LESSON_SCOPES=["modules","dozenten","legal","wiso","academy","technik","business","muster","umgang","micro","loop","atomic","trap","games"];
const DAILY=[
 {id:"lesson",de:"Lektion abschließen: 5 richtige Antworten",fa:"درس کامل کن: ۵ جواب درست",need:5,xp:30,piece:"Dienstausweis · کارت شناسایی خدمت"},
 {id:"hokm",de:"Hokm gewinnen: 1 Stich oder Runde",fa:"حکم ببر: ۱ دست یا دور",need:1,xp:30,piece:"Schulterklappe · سردوشی"},
 {id:"nard",de:"Nard gewinnen oder 3 richtige Antworten",fa:"نرد ببر یا ۳ جواب درست در نرد",need:3,xp:30,piece:"Funkgerät · بی‌سیم"},
 {id:"errors",de:"Fehler üben: 3 Fehler gelernt",fa:"تمرین غلط‌ها: ۳ غلط یاد بگیر",need:3,xp:30,piece:"Wachbuch · دفتر نگهبانی"},
 {id:"vocab",de:"Wortschatz: 5 Vokabeln richtig",fa:"واژگان: ۵ کلمه درست",need:5,xp:30,piece:"Taschenlampe · چراغ‌قوه"}];
const WEEKLY=[
 {id:"correct25",de:"25 richtige Antworten",fa:"۲۵ جواب درست",need:25,xp:100,piece:"Medaille Lernen · مدال یادگیری"},
 {id:"crowns5",de:"5 Kronen sammeln",fa:"۵ تاج جمع کن",need:5,xp:100,piece:"Goldene Schulterklappe · سردوشی طلایی"},
 {id:"vocab20",de:"20 Vokabeln richtig",fa:"۲۰ واژه درست",need:20,xp:100,piece:"Einsatzjacke · کاپشن عملیات"},
 {id:"errors5",de:"5 Fehler gelernt",fa:"۵ غلط یاد بگیر",need:5,xp:100,piece:"Medaille Fehlerprofi · مدال اصلاح خطا"},
 {id:"wins3",de:"3 Siege Hokm/Nard",fa:"۳ برد حکم/نرد",need:3,xp:100,piece:"Einsatzmütze · کلاه عملیات"}];
function berlinDay(){try{return new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Berlin",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());}
 catch(e){return new Date().toISOString().slice(0,10);}}
function weekKey(day){const d=new Date(day+"T12:00:00Z");const t=new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate()));
 const dn=(t.getUTCDay()+6)%7;t.setUTCDate(t.getUTCDate()-dn+3);
 const first=new Date(Date.UTC(t.getUTCFullYear(),0,4));
 const wk=1+Math.round(((t-first)/864e5-3+((first.getUTCDay()+6)%7))/7);
 return t.getUTCFullYear()+"-W"+String(wk).padStart(2,"0");}
let st={day:"",week:"",daily:{},weekly:{},claimedDaily:[],claimedWeekly:[],bonus:0,pieces:[]};
try{Object.assign(st,JSON.parse(localStorage.getItem(KEY)||"{}"));}catch(e){}
function roll(){
 const day=berlinDay(),week=weekKey(day);let changed=false;
 if(st.day!==day){st.day=day;st.daily={};st.claimedDaily=[];changed=true;}
 if(st.week!==week){st.week=week;st.weekly={};st.claimedWeekly=[];changed=true;}
 if(changed)save();
}
function save(){try{localStorage.setItem(KEY,JSON.stringify(st));}catch(e){}}
function celebrate(m,period){
 if(window.Lifelines)setTimeout(()=>window.Lifelines.earn("law"),1700);
 if(window.ArcadeAudio){window.ArcadeAudio.applauseCheer();window.ArcadeAudio.speakPraise("Fantastisch!");}
 let el=document.getElementById("missionDone");
 if(!el){el=document.createElement("div");el.id="missionDone";document.body.appendChild(el);}
 el.innerHTML=`<div class="fb-toast ok" role="status" dir="rtl" style="position:fixed;inset-inline:14px;top:90px;z-index:95;max-width:440px;margin:auto">
  <img class="medal-inline" src="assets/medal-gold.webp" alt="مدال واقعی" style="--medal-size:34px"><span dir="ltr">MISSION ERFÜLLT!</span>
  <b>${period==="daily"?"مأموریت روزانه":"مأموریت هفتگی"} کامل شد: ${m.fa}</b>
  <small>+${m.xp} XP · باز شد: ${m.piece}</small></div>`;
 clearTimeout(el._t);el._t=setTimeout(()=>{el.innerHTML="";},3600);
}
function bump(period,id,by){
 roll();const list=period==="daily"?DAILY:WEEKLY,m=list.find(x=>x.id===id);if(!m)return;
 const bag=period==="daily"?st.daily:st.weekly;
 const claimed=period==="daily"?st.claimedDaily:st.claimedWeekly;
 bag[id]=Math.min(m.need,(bag[id]||0)+(by||1));
 if(bag[id]>=m.need&&!claimed.includes(id)){
  claimed.push(id);st.bonus=(st.bonus||0)+m.xp;
  if(window.CourseXP)CourseXP.awardMission(m.xp);
  if(!st.pieces.includes(m.piece))st.pieces.push(m.piece);
  save();celebrate(m,period);
  if(window.ProfileAvatar)window.ProfileAvatar.checkUnlock();
 }else save();
}
function track(scope,ok,opts){
 if(!ok)return;opts=opts||{};
 if(LESSON_SCOPES.includes(scope)){bump("daily","lesson");bump("weekly","correct25");}
 if(scope==="vocab"){bump("daily","vocab");bump("daily","lesson");bump("weekly","vocab20");bump("weekly","correct25");}
 if(scope==="hokm"&&opts.milestone){bump("daily","hokm");bump("weekly","wins3");}
 if(scope==="nard"){bump("daily","nard",opts.milestone?3:1);if(opts.milestone)bump("weekly","wins3");}
}
function row(m,period){
 const bag=period==="daily"?st.daily:st.weekly;
 const claimed=period==="daily"?st.claimedDaily:st.claimedWeekly;
 const cur=Math.min(m.need,bag[m.id]||0),done=claimed.includes(m.id),pct=Math.round(cur/m.need*100);
 return `<div class="mission-row ${done?"done":""}"><b>${done?"✅":"🎯"} <span dir="ltr">${m.de}</span></b>
 <p>${m.fa} · ${cur}/${m.need} · +${m.xp} XP · <img class="medal-inline" src="assets/medal-gold.webp" alt="مدال واقعی" style="--medal-size:26px"> ${m.piece}</p>
 <div class="bar" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><i style="width:${pct}%"></i></div></div>`;
}
function html(){
 roll();
 const story=["🌅 Schichtbeginn · شروع شیفت: یونیفرم، کارت شناسایی و تحویل پست",
  "🚶 Kontrollgang · گشت کنترل: درها، خروجی‌ها و نقاط کور",
  "⚠️ Vorfall · حادثه: آرام‌سازی، قانون و کمک",
  "📝 Bericht · گزارش: واقعیت‌ها در Wachbuch",
  "🏁 Schichtende · پایان شیفت: تحویل پست و مدال"][Math.min(4,st.claimedDaily.length)];
 const prof=window.ProfileAvatar?window.ProfileAvatar.state():null;
 return `<h3>🛡️ مأموریت‌های امنیتی · Sicherheitsmissionen</h3>
 <p><b>داستان شیفت امروز · Schichtgeschichte:</b> ${story}<br>
 ${prof?`رتبه تو: <b dir="ltr">${prof.level.name}</b> · ${prof.level.fa} · ${prof.level.outfitFa}${prof.next?` · بازشدن بعدی: <b dir="ltr">${prof.next.name}</b>`:""}`:""}</p>
 <h4>روزانه · Täglich (${st.day})</h4>${DAILY.map(m=>row(m,"daily")).join("")}
 <h4>هفتگی · Wöchentlich (${st.week})</h4>${WEEKLY.map(m=>row(m,"weekly")).join("")}
 <p><img class="medal-inline" src="assets/medal-gold.webp" alt="مدال واقعی" style="--medal-size:28px"> قطعه‌های یونیفرم/مدال بازشده: ${st.pieces.length?st.pieces.join(" · "):"هنوز هیچ؛ اولین مأموریت را کامل کن"}</p>
 <p><small>XP مأموریت‌ها: ${st.bonus||0} (داخل سقف ۱۰۰۰ XP دوره حساب می‌شود) · ساعت برلین، روزانه/هفتگی از نو شروع می‌شود.</small></p>`;
}
function summaryHtml(){
 roll();const done=st.claimedDaily.length;
 return `<p>🛡️ مأموریت روزانه · Tagesmissionen: <b>${done}/${DAILY.length}</b> کامل · هفتگی: <b>${st.claimedWeekly.length}/${WEEKLY.length}</b>
 <button class="gf-col-btn" onclick="ProfileAvatar.open()">🎯 مأموریت‌ها</button></p>`;
}
roll();
window.Missions={html,summaryHtml,bonus:()=>st.bonus||0,state:()=>JSON.parse(JSON.stringify(st)),DAILY,WEEKLY,track,
 practiceError:()=>{bump("daily","errors");bump("weekly","errors5");}};
/* Track every window.GameFeedback.record (games + all sections) */
if(window.GameFeedback&&!window.GameFeedback._missionWrapped){
 const orig=window.GameFeedback.record;
 window.GameFeedback.record=function(scope,ok,fa,opts){const r=orig(scope,ok,fa,opts);track(scope,ok,opts);return r;};
 const origMark=window.GameFeedback.practiceMark;
 window.GameFeedback.practiceMark=function(learned){origMark(learned);if(learned)window.Missions.practiceError();};
 window.GameFeedback._missionWrapped=true;
}
})();

/* ---- Combo, lifelines, module colours v60 (design proposals) ---- */
(function(){
/* Locked module colours across the app */
const MODULE_COLORS=[
 {id:"stgb",sym:"♠",de:"StGB",fa:"قانون کیفری",color:"#14264c",name:"Navy"},
 {id:"bgb-stpo",sym:"♦",de:"BGB / StPO",fa:"مدنی و آیین دادرسی",color:"#a41623",name:"Crimson"},
 {id:"verhalten",sym:"♥",de:"Verhalten",fa:"رفتار در موقعیت",color:"#0d7a38",name:"Emerald"},
 {id:"wiso-gewo",sym:"♣",de:"WiSo / GewO",fa:"اقتصاد و مقررات نگهبانی",color:"#b7791f",name:"Amber"},
 {id:"konzept-kunde",sym:"★",de:"Konzept / Kunde",fa:"مفهوم امنیتی و مشتری",color:"#5b2a86",name:"Royal Purple"}];
window.ModuleColors={list:MODULE_COLORS,
 html:()=>`<div class="module-legend" dir="rtl" aria-label="رنگ ماژول‌ها">${MODULE_COLORS.map(m=>
  `<span class="module-chip" style="background:${m.color}">${m.sym} <span dir="ltr">${m.de}</span> · ${m.fa}</span>`).join("")}</div>`,
 forModule:id=>({situation:MODULE_COLORS[2],recht:MODULE_COLORS[0],konzept:MODULE_COLORS[4],
  wiso:MODULE_COLORS[3],kunde:MODULE_COLORS[4]}[id]||MODULE_COLORS[4])};
/* Lifelines EARNED by practice/missions (never bought, no XP deduction):
   start 1 each; combo x5 earns Einsatzleiter, mission completion and
   learned error earn Gesetzbuch-Blick. Wrong answers never deduct XP. */
const LL_KEY="ihk-lifelines-v1";
let ll={fifty:1,law:1};
try{Object.assign(ll,JSON.parse(localStorage.getItem(LL_KEY)||"{}"));}catch(e){}
const llSave=()=>{try{localStorage.setItem(LL_KEY,JSON.stringify(ll));}catch(e){}};
const LIFELINES={fifty:{de:"Einsatzleiter 50:50",fa:"سرپرست عملیات: حذف گزینه غلط"},
 law:{de:"Gesetzbuch-Blick",fa:"نگاه به کتاب قانون: نکته طلایی"}};
function lifelineToast(html){
 let el=document.getElementById("fbAllToast");
 if(!el){el=document.createElement("div");el.id="fbAllToast";document.body.appendChild(el);}
 el.innerHTML=html;clearTimeout(el._t);el._t=setTimeout(()=>{el.innerHTML="";},3400);
}
window.Lifelines={defs:LIFELINES,tokens:()=>({...ll}),
 earn(kind,n){ll[kind]=(ll[kind]||0)+(n||1);llSave();
  lifelineToast(`<div class="fb-toast ok" dir="rtl"><span class="fb-toast-icon">🛟</span>
   <span dir="ltr">${LIFELINES[kind].de} +1</span><b>خط نجات گرفتی!</b>
   <small>با تمرین و مأموریت به دست می‌آید، خریدنی نیست · داری ${ll[kind]}</small></div>`);},
 spend(kind){
  const l=LIFELINES[kind];if(!l)return false;
  if(!(ll[kind]>0)){
   lifelineToast(`<div class="fb-toast bad" dir="rtl"><span class="fb-toast-icon">🛟</span>
    <b>خط نجات نداری</b><small>${l.de} · ${l.fa} — با کمبو، مأموریت و تمرین غلط‌ها به دست می‌آید</small></div>`);
   return false;
  }
  ll[kind]--;llSave();
  if(window.ArcadeAudio)window.ArcadeAudio.ding();
  lifelineToast(`<div class="fb-toast ok" dir="rtl"><span class="fb-toast-icon">🛟</span>
   <span dir="ltr">${l.de}</span><b>${l.fa}</b><small>مانده ${ll[kind]} خط نجات</small></div>`);
  return true;
 },
 barHtml(prefix){
  return `<div class="lifeline-bar" dir="rtl"><span>🛟 خط نجات (با تمرین می‌گیری)</span>
   <button onclick="${prefix}Fifty()" ${ll.fifty?"":"disabled"}>🎯 Einsatzleiter 50:50 · داری ${ll.fifty}</button>
   <button onclick="${prefix}Law()" ${ll.law?"":"disabled"}>📖 Gesetzbuch-Blick · داری ${ll.law}</button></div>`;
 }};
/* Combo system: single ding + quick banner; 3/5 streak = big applause
   + "Fantastisch!". Wraps every window.GameFeedback.record (all sections/games). */
let streak=0;
if(window.GameFeedback&&!window.GameFeedback._comboWrapped){
 const orig=window.GameFeedback.record;
 window.GameFeedback.record=function(scope,ok,fa,opts){
  opts=opts||{};
  const silent=!!opts.silent;
  const r=orig(scope,ok,fa,{...opts,silent:true});
  if(ok){streak++;
   if(!silent&&window.ArcadeAudio){
    if(opts.milestone||streak===3||streak>=5&&streak%5===0){
     window.ArcadeAudio.applauseCheer();window.ArcadeAudio.speakPraise("Fantastisch!");
    }else{window.ArcadeAudio.ding();window.ArcadeAudio.praise();}
   }
   if(r&&(streak===3||streak>=5&&streak%5===0)){
    r.praise="Fantastisch!";r.label=(r.label?r.label+" · ":"")+"🔥 کمبو "+streak+" جواب درست پشت سر هم!";
    if(streak>=5&&streak%5===0&&window.Lifelines)setTimeout(()=>window.Lifelines.earn("fifty"),1600);
    lifelineToast(`<div class="fb-toast ok" dir="rtl"><span class="fb-toast-icon">🔥</span>
     <span dir="ltr">COMBO ×${streak} · Fantastisch!</span>
     <b>${streak} جواب درست پشت سر هم!</b><small>تشویق حضار 👏 ادامه بده</small></div>`);
   }
  }else{streak=0;
   if(!silent&&window.ArcadeAudio){window.ArcadeAudio.crowdOh();window.ArcadeAudio.speakPraise("Oh!");}}
  return r;
 };
 window.GameFeedback._comboWrapped=true;
 window.GameFeedback.combo=()=>streak;
}
})();

/* ---- Five official IHK domains mastery dashboard v62 ----
   Independent of Hokm's four suit content categories (StGB/BGB/StPO/GewO):
   Verhalten ♥ emerald, Recht ♠ navy, WiSo ♣ amber, Konzept ★ purple,
   Kundengespräch ★ purple. Persisted correct/wrong per domain. */
(function(){
const KEY="ihk-domain-mastery-v1";
const DOMAINS=[
 {id:"verhalten",sym:"♥",de:"Situationsgerechtes Verhalten und Handeln",fa:"رفتار درست در موقعیت",color:"#0d7a38",cap:200},
 {id:"recht",sym:"♠",de:"Anwendung von Rechtsgrundlagen",fa:"کاربرد قوانین",color:"#14264c",cap:300},
 {id:"konzept",sym:"★",de:"Konzepte für Schutz und Sicherheit",fa:"مفهوم‌های حفاظت و امنیت",color:"#5b2a86",cap:200},
 {id:"wiso",sym:"♣",de:"Wirtschafts- und Sozialkunde",fa:"اقتصاد و اجتماع",color:"#b7791f",cap:150},
 {id:"kunde",sym:"★",de:"Sicherheitsorientiertes Kundengespräch",fa:"گفت‌وگوی امنیتی با مشتری",color:"#5b2a86",cap:150}];
let dm={};try{dm=JSON.parse(localStorage.getItem(KEY)||"{}");}catch(e){}
DOMAINS.forEach(d=>{dm[d.id]=dm[d.id]||{correct:0,wrong:0};});
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(dm));}catch(e){}};
function domainFor(scope,opts){
 const item=(opts&&opts.item)||{};
 if(item.domainId&&DOMAINS.some(d=>d.id===item.domainId))return item.domainId;
 if(opts&&opts.domainId&&DOMAINS.some(d=>d.id===opts.domainId))return opts.domainId;
 const g=(item.game||"")+" "+scope+" "+(item.term||"");
 if(/kunde|kundengespr|negot|مذاکره|مشتری|گفت‌وگو با مشتری/i.test(g))return"kunde";
 if(/wiso|wirtschaft|sozial|netto|brutto|اقتصاد و اجتماع/i.test(g))return"wiso";
 if(/konzept|business|technik|katalog|catalog|مفهوم امنیتی/i.test(g))return"konzept";
 if(/legal|recht|stgb|bgb|stpo|gewo|hokm|kriminal|academy|trap|قوانین امنیتی/i.test(g))return"recht";
 if(/verhalten|umgang|deeskal|situation|رفتار درست/i.test(g))return"verhalten";
 return null; /* general practice is allocated to the least-filled module */
}
/* ---- Whole-course XP v62: exactly 1000 XP, split by module caps ----
   Verhalten 200 + Recht 300 + WiSo 150 + Konzept 200 + Kunde 150 = 1000.
   Correct +10, correct with hint +5, trick/milestone +20, daily mission
   +30, weekly mission +100. Wrong = 0 XP, never a deduction. Module XP
   never exceeds its cap and total XP never exceeds 1000. */
const COURSE_KEY="ihk-course-xp-v1";
const COURSE_MEDALS=[
 {id:"bronze",img:"assets/medal-bronze.webp",fa:"مدال برنز",de:"Bronzemedaille",need:250},
 {id:"silver",img:"assets/medal-silver.webp",fa:"مدال نقره",de:"Silbermedaille",need:500},
 {id:"gold",img:"assets/medal-gold.webp",fa:"مدال طلا",de:"Goldmedaille",need:750},
 {id:"main",img:"assets/medal-crown.webp",fa:"مدال اصلی و تاج",de:"Hauptmedaille + Krone",need:1000}];
let course=null;
try{course=JSON.parse(localStorage.getItem(COURSE_KEY)||"null");}catch(e){}
function courseSave(){try{localStorage.setItem(COURSE_KEY,JSON.stringify(course));}catch(e){}}
function courseInit(){
 if(course&&course.modules){DOMAINS.forEach(d=>{
   course.modules[d.id]=Math.max(0,Math.min(d.cap,Math.round(course.modules[d.id]||0)));});return;}
 course={modules:{}};
 /* Migrate existing progress into the new 1000-XP scale, capped. */
 const g=window.GameFeedback?window.GameFeedback.global():{correct:0,crowns:0};
 const bonus=window.Missions?window.Missions.bonus():0;
 let legacy=Math.min(1000,Math.max(0,(g.correct||0)-(g.crowns||0))*10+(g.crowns||0)*20+bonus);
 const weights=DOMAINS.map(d=>Math.max(0,dm[d.id].correct||0));
 const wsum=weights.reduce((a,b)=>a+b,0);
 DOMAINS.forEach((d,i)=>{
  const share=wsum?legacy*weights[i]/wsum:legacy*d.cap/1000;
  course.modules[d.id]=Math.min(d.cap,Math.floor(share));});
 let left=legacy-DOMAINS.reduce((a,d)=>a+course.modules[d.id],0);
 for(const d of DOMAINS){if(left<=0)break;const add=Math.min(left,d.cap-course.modules[d.id]);
  course.modules[d.id]+=add;left-=add;}
 courseSave();
}
courseInit();
function courseState(){
 const modules={};let total=0;
 DOMAINS.forEach(d=>{modules[d.id]=Math.max(0,Math.min(d.cap,course.modules[d.id]||0));total+=modules[d.id];});
 total=Math.min(1000,total);
 return{total,max:1000,modules,caps:Object.fromEntries(DOMAINS.map(d=>[d.id,d.cap])),
  medals:COURSE_MEDALS.map(m=>({...m,unlocked:total>=m.need})),
  nextMedal:COURSE_MEDALS.find(m=>total<m.need)||null};
}
function leastFilled(){
 return DOMAINS.slice().sort((a,b)=>
  (course.modules[a.id]/a.cap)-(course.modules[b.id]/b.cap))[0].id;
}
function award(amount,domainId){
 amount=Math.max(0,Math.round(amount||0));if(!amount)return 0;
 let id=domainId&&DOMAINS.some(d=>d.id===domainId)?domainId:leastFilled();
 const d=DOMAINS.find(x=>x.id===id);
 const add=Math.min(amount,d.cap-(course.modules[id]||0),
  1000-DOMAINS.reduce((a,x)=>a+(course.modules[x.id]||0),0));
 if(add>0){course.modules[id]+=add;courseSave();}
 return Math.max(0,add);
}
function awardMission(amount){
 /* Mission XP fills the least-filled modules first, respecting caps. */
 let left=Math.max(0,Math.round(amount||0)),given=0,guard=0;
 while(left>0&&guard++<10){
  const before=left;const add=award(left,leastFilled());
  given+=add;left-=add;if(left===before)break;
 }
 return given;
}
window.CourseXP={state:courseState,award,awardMission,MEDALS:COURSE_MEDALS,
 caps:Object.fromEntries(DOMAINS.map(d=>[d.id,d.cap])),totalMax:1000,
 rules:{correct:10,hint:5,trick:20,daily:30,weekly:100,wrong:0}};
function html(){
 const cs=courseState(),totalPct=Math.round(cs.total/10);
 return `<h3>📊 XP دوره و پنج حوزه رسمی IHK · Prüfungsbereiche</h3>
 <p><b>کل دوره: ${cs.total}/۱۰۰۰ XP · ${totalPct}٪</b><br>
 رفتار ۲۰۰ + حقوق ۳۰۰ + WiSo ۱۵۰ + مفهوم ۲۰۰ + مشتری ۱۵۰ = ۱۰۰۰ XP<br>
 جواب درست +۱۰ · با راهنما +۵ · برد دست/مرحله +۲۰ · مأموریت روزانه +۳۰ · هفتگی +۱۰۰ · اشتباه ۰، بدون کسر XP</p>
 <div class="bar" role="progressbar" aria-valuenow="${totalPct}" aria-valuemin="0" aria-valuemax="100"><i style="width:${totalPct}%"></i></div>
 <div class="medal-row">${cs.medals.map(m=>`<span class="medal-chip ${m.unlocked?"":"locked-medal"}"><img class="medal-photo" src="${m.img}" alt="${m.fa}" style="--medal-size:54px" loading="lazy"><small>${m.fa} (${m.need} XP)</small></span>`).join("")}</div>
 <p>${cs.nextMedal?`مدال بعدی: <b>${cs.nextMedal.fa}</b> — ${cs.nextMedal.need-cs.total} XP دیگر`:"مدال اصلی و تاج گرفته شد!"}</p>
 <p><small>چهار خال حکم فقط دسته‌بندی محتوایی کارت‌هاست؛ این داشبورد پنج حوزه رسمی امتحان را جدا نشان می‌دهد. سرعت در نمره دانش حساب نمی‌شود و اشتباه XP کم نمی‌کند.</small></p>`+
 DOMAINS.map(d=>{const x=dm[d.id],n=x.correct+x.wrong,pct=n?Math.round(x.correct/n*100):0;
  const xp=cs.modules[d.id],xpPct=Math.round(xp/d.cap*100);
  return `<div class="mission-row"><b style="color:${d.color}">${d.sym} <span dir="ltr">${d.de}</span></b>
  <p>${d.fa} · <b>XP ${xp}/${d.cap}</b> · پیشرفت ${xpPct}٪ · تسلط ${pct}٪ · ✅ ${x.correct} · ❌ ${x.wrong}${n?"":" · هنوز تمرینی ثبت نشده"}</p>
  <div class="bar" role="progressbar" aria-label="XP ${d.de}" aria-valuenow="${xpPct}" aria-valuemin="0" aria-valuemax="100"><i style="width:${xpPct}%;background:${d.color}"></i></div></div>`;}).join("");
}
window.DomainMastery={html,state:()=>JSON.parse(JSON.stringify(dm)),DOMAINS,domainFor};
if(window.GameFeedback&&!window.GameFeedback._domainWrapped){
 const orig=window.GameFeedback.record;
 window.GameFeedback.record=function(scope,ok,fa,opts){
  const r=orig(scope,ok,fa,opts);
  const d=domainFor(scope,opts);
  if(d){dm[d][ok?"correct":"wrong"]++;save();}
  if(ok&&!(opts&&opts.noXp)){
   const amount=opts&&opts.milestone?20:(opts&&opts.hint?5:10);
   const given=award(amount,d);
   if(r){r.courseXp=given;r.courseTotal=courseState().total;r.courseDomain=d||leastFilled();}
  }else if(r){r.courseXp=0;r.courseTotal=courseState().total;}
  return r;
 };
 window.GameFeedback._domainWrapped=true;
}
})();
