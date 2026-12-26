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
 <button class="gf-col-btn" onclick="ProfileAvatar.open()">👤 پروفایل</button>
 ${window.GameWallet?`<button class="gf-col-btn" onclick="GameWallet.open()">فروشگاه · ${GameWallet.fmt(GameWallet.balance())} · انرژی ${GameWallet.energy().energy}/۱۰۰</button>`:""}</div>`;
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

const POSITIONS=[
 {de:"Auszubildender Sicherheit",fa:"کارآموز امنیت"},
 {de:"Sicherheitsmitarbeiter",fa:"مأمور امنیت"},
 {de:"Schichtleiter Sicherheit",fa:"سرپرست شیفت امنیت"},
 {de:"Objektleiter Sicherheit",fa:"مدیر حفاظت ساختمان"},
 {de:"Einsatzleiter",fa:"فرمانده عملیات"},
 {de:"Sicherheitskoordinator",fa:"هماهنگ‌کننده امنیت"},
 {de:"Sicherheitsmanager",fa:"مدیر امنیت"},
 {de:"Leiter Objektschutz",fa:"رئیس حفاظت اماکن"},
 {de:"Leiter Einsatzplanung",fa:"رئیس برنامه‌ریزی عملیات"},
 {de:"Sicherheitsdirektor",fa:"مدیرکل امنیت"},
 {de:"Regionaler Sicherheitsdirektor",fa:"مدیرکل امنیت منطقه"},
 {de:"Direktor Konzern-Sicherheit",fa:"مدیر امنیت سازمان"},
 {de:"Stellvertretender Generaldirektor Sicherheit",fa:"معاون مدیرکل امنیت"},
 {de:"Generaldirektor Sicherheit",fa:"مدیرکل ارشد امنیت"}];
function idCardHtml(s){
 s=s||state();
 const stage=stageFor(prof.uniform==null?s.li:Math.min(prof.uniform,s.li));
 const pos=POSITIONS[s.li]||POSITIONS[0];
 const energy=window.GameWallet&&GameWallet.energy?GameWallet.energy().energy:80;
 const earned=s.medals.slice(0,4);
 const nextMedal=MEDALS.slice(0,4).find(m=>s.g.points<m.need);
 const qr=Array.from({length:81},(_,i)=>`<i class="${((i*17+s.li*13)%7)<3?"on":""}"></i>`).join("");
 const medalHtml=earned.length?earned.map(m=>`<span class="id-medal">${medalImg(m,38)}<small>${m.fa.split(" · ")[0]}</small></span>`).join("")
  :`<span class="id-medal locked-medal">${medalImg(MEDALS[0],38)}<small>مدال برنز با ۲۵۰ XP</small></span>`;
 return `<section class="officer-id-wrap" aria-label="کارت شناسایی افسر · Dienstausweis">
 <h3>🪪 کارت شناسایی افسر · <span dir="ltr">Dienstausweis v70</span></h3>
 <p class="id-hint">کارت را با دست بکش تا ۳۶۰ درجه بچرخد و پشت آن دیده شود · <span dir="ltr">Karte ziehen: 360° drehen</span></p>
 <div class="officer-id-scene" data-angle="0" role="img" aria-label="کارت شناسایی بازی Iman Rashidi، ${s.level.name}، ${s.g.points} XP"
  onpointerdown="ProfileAvatar.idRotateStart(event,this)" onpointermove="ProfileAvatar.idRotateMove(event,this)"
  onpointerup="ProfileAvatar.idRotateEnd(event,this)" onpointercancel="ProfileAvatar.idRotateEnd(event,this)">
  <div class="officer-id-card">
   <div class="officer-id-face officer-id-front">
    <div class="id-top"><span class="id-crest">♛</span><span><b dir="ltr">IDK ACADEMY</b><small>کارت شناسایی افسر · <span dir="ltr">OFFICER ID CARD</span></small></span><span class="id-chip" aria-hidden="true"></span></div>
    <div class="id-main">
     <figure class="id-photo"><img src="assets/officer-stage-${stage}.webp" alt="عکس Iman Rashidi با لباس ${s.level.fa}" loading="lazy"><figcaption dir="ltr">${s.level.name}</figcaption></figure>
     <div class="id-fields">
      <div><small>نام · Vorname</small><b dir="ltr">Iman</b></div>
      <div><small>نام خانوادگی · Nachname</small><b dir="ltr">Rashidi</b></div>
      <div><small>درجه · Rang</small><b><span dir="ltr">${s.level.name}</span> · ${s.level.fa}</b></div>
      <div><small>رسته · Fachbereich</small><b>حفاظت و امنیت · <span dir="ltr">Schutz &amp; Sicherheit</span></b></div>
      <div><small>سمت / پوزیشن · Position</small><b>${pos.fa} · <span dir="ltr">${pos.de}</span></b></div>
      <div class="id-stats"><span>لول <b>${s.li+1}/۱۴</b><small dir="ltr">Level ${s.li+1}/14</small></span><span>XP <b>${s.g.points}/۱۰۰۰</b><small dir="ltr">${s.g.points} / 1000 XP</small></span><span>انرژی <b>${energy}/۱۰۰</b><small dir="ltr">Energie ${energy}/100</small></span></div>
     </div>
    </div>
    <div class="id-medals" aria-label="مدال‌های گرفته‌شده">${medalHtml}<span class="id-salary">حقوق بازی<b>${s.level.salary.toLocaleString("de-DE")} €</b><small dir="ltr">Spiel-Gehalt / Monat</small></span></div>
    <div class="id-bottom"><span class="id-barcode" aria-hidden="true"></span><span dir="ltr">GAME-ID · IDK-${String(s.li+1).padStart(2,"0")}-${s.g.points}</span><span class="id-holo" aria-hidden="true">IDK</span></div>
   </div>
   <div class="officer-id-face officer-id-back">
    <div class="id-top"><span class="id-crest">♛</span><span><b dir="ltr">IDK ACADEMY</b><small>پشت کارت · <span dir="ltr">Kartenrückseite</span></small></span></div>
    <div class="id-back-grid"><div class="id-qr" aria-label="QR تزئینی بازی">${qr}</div>
     <div><b dir="ltr">Iman Rashidi</b><p>${s.level.fa} · <span dir="ltr">${s.level.name}</span><br>${pos.fa}<br><span dir="ltr">${pos.de}</span></p>
     <p>مدال بعدی: <b>${nextMedal?nextMedal.fa:"همه مدال‌ها گرفته شد"}</b><br>تاج ${s.g.crowns} · ستاره ${s.g.stars} · جواب درست ${s.g.correct}</p></div>
     ${medalImg(nextMedal||MEDALS[3],76)}</div>
    <p class="id-note">این کارت فقط کارت بازی و آموزشی است؛ سند رسمی، درجه نظامی یا مدرک IHK نیست و اطلاعات شخصی واقعی ندارد.<br><span dir="ltr">Nur Spiel- und Lernkarte, kein amtlicher Ausweis und keine IHK-Urkunde.</span></p>
    <div class="id-bottom"><span class="id-barcode" aria-hidden="true"></span><span dir="ltr">IDK ACADEMY · SCHUTZ &amp; SICHERHEIT</span></div>
   </div>
  </div><span class="shop-360" dir="ltr">360°</span>
 </div>
 <button class="act" type="button" onclick="ProfileAvatar.idFlip(this)">چرخاندن کارت · <span dir="ltr">Karte umdrehen</span></button>
 </section>`;
}
function idSetAngle(scene,angle){
 angle=((angle%360)+360)%360;scene.dataset.angle=angle;
 const card=scene.querySelector(".officer-id-card");
 if(card)card.style.transform=`rotateY(${angle}deg)`;
 scene.style.setProperty("--id-shine",`${15+angle/3.6}%`);
}
function idRotateStart(ev,scene){scene.dataset.drag="1";scene.dataset.x=ev.clientX;scene.setPointerCapture&&scene.setPointerCapture(ev.pointerId);}
function idRotateMove(ev,scene){if(scene.dataset.drag!=="1")return;const dx=ev.clientX-Number(scene.dataset.x||ev.clientX);scene.dataset.x=ev.clientX;idSetAngle(scene,Number(scene.dataset.angle||0)+dx*1.5);}
function idRotateEnd(ev,scene){scene.dataset.drag="0";}
function idFlip(btn){const wrap=btn.closest(".officer-id-wrap");const scene=wrap&&wrap.querySelector(".officer-id-scene");if(scene)idSetAngle(scene,Number(scene.dataset.angle||0)+180);}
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
 ${idCardHtml(s)}${motivationHtml(s)}${window.GameWallet?window.GameWallet.summaryHtml():""}<div class="medal-row">${s.medals.length?s.medals.map(m=>`<span class="medal-chip">${medalImg(m,46)}<small>${m.fa}</small></span>`).join(""):`<span class="medal-chip locked-medal">${medalImg(MEDALS[0],54)}<small>با ۲۵۰ XP مدال برنز بگیر</small></span>`}</div>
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
 ${idCardHtml(s)}${motivationHtml(s)}${window.GameWallet?window.GameWallet.summaryHtml():""}${ladderHtml(s)}
 ${window.VirtualLife?window.VirtualLife.incomeHtml()+window.VirtualLife.boardHtml():""}${window.Participants?window.Participants.profileHtml():""}${window.DomainMastery?window.DomainMastery.html():""}${window.Missions?window.Missions.html():""}<h3>${gearMedal(34)} مدال‌ها و نشان‌ها</h3><div class="medal-row">${MEDALS.map(m=>`<span class="medal-chip ${m.test(s.g)?"":"locked-medal"}">${medalImg(m,58)}<small>${m.fa}</small></span>`).join("")}</div>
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
window.ProfileAvatar={homeHtml,motivationHtml,idCardHtml,idRotateStart,idRotateMove,idRotateEnd,idFlip,open,close,choose,svg,photo:svg,stageFor,medalImg,state,checkUnlock,LEVELS,MEDALS,POSITIONS};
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
function garageHtml(){
 const cars=ITEMS.filter(i=>i.cat==="cars"&&isOwned(i.id));
 const active=itemById(w.equipped.car);
 return `<div class="garage-box" dir="rtl"><h4>گاراژ من · <span dir="ltr">Meine Garage</span></h4>
 ${cars.length?`<div class="garage-grid">${cars.map(c=>`
  <button class="garage-car ${active&&active.id===c.id?"active":""}" onclick="GameWallet.equip('${c.id}')">
   ${photoHtml(c,"garage-photo")}<b dir="ltr">${esc(c.de)}</b><span>${esc(c.fa)}</span>
   <small>${active&&active.id===c.id?"خودروی فعال":"برای فعال‌کردن لمس کن"}</small></button>`).join("")}</div>`
 :`<p>هنوز خودرویی نداری؛ در دسته خودروهای لوکس از بازار بخر.</p>`}</div>`;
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
window.Lifelines={defs:LIFELINES,tokens:()=>({...ll}),add(kind,n){ll[kind]=(ll[kind]||0)+(n||1);llSave();return ll[kind];},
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

/* ---- Game wallet & shop v65 ----
   Fictional in-game euro only. Earn from course XP, wins/milestones,
   missions, medal unlocks, rank promotions and a monthly game-salary
   claim. Spend on uniform pieces, vest/suit styles, medal display,
   extra lifelines, avatar accessories and table themes. Wrong answers
   never take money away. */
(function(){
const KEY="ihk-wallet-shop-v1";
const CATS=[
 {id:"equipment",fa:"تجهیزات امنیتی",de:"Sicherheitsausrüstung"},
 {id:"clothes",fa:"لباس و یونیفرم زیبا",de:"Kleidung & Uniformen"},
 {id:"food",fa:"غذا",de:"Essen"},
 {id:"drink",fa:"نوشیدنی",de:"Getränke"},
 {id:"energy",fa:"انرژی و استراحت",de:"Energie & Pause"},
 {id:"cars",fa:"خودروهای لوکس",de:"Luxusautos"},
 {id:"display",fa:"نمایش مدال‌ها",de:"Medaillen-Vitrine"},
 {id:"lifeline",fa:"خط نجات اضافه",de:"Extra-Lifelines"},
 {id:"accessory",fa:"اکسسوری آواتار",de:"Avatar-Accessoires"},
 {id:"table",fa:"تم میز بازی",de:"Tisch-Themes"}];
const ITEMS=[
 {id:"gear-id",cat:"equipment",slot:"gear",icon:"🪪",de:"Dienstausweis",fa:"کارت شناسایی خدمت",img:"assets/arnold-badge.webp",price:150},
 {id:"gear-lampe",cat:"equipment",slot:"gear",icon:"🔦",de:"Einsatzlampe",fa:"چراغ‌قوه تاکتیکی",img:"assets/market-flashlight.webp",price:300},
 {id:"gear-funk",cat:"equipment",slot:"gear",icon:"📻",de:"Funkgerät",fa:"بی‌سیم سازمانی",img:"assets/market-radio.webp",price:400},
 {id:"gear-headset",cat:"equipment",slot:"gear",icon:"🎧",de:"Funk-Headset",fa:"هدست بی‌سیم",img:"assets/market-headset.webp",price:600,need:225},
 {id:"gear-tablet",cat:"equipment",slot:"gear",icon:"📱",de:"Lage-Tablet",fa:"تبلت کنترل بحران",img:"assets/catalog-equipment.webp",price:1200,need:600},
 {id:"vest-basis",cat:"clothes",slot:"vest",icon:"🦺",de:"Basisweste",fa:"جلیقه پایه",img:"assets/market-vest.webp",price:0},
 {id:"vest-sturm",cat:"clothes",slot:"vest",icon:"🦺",de:"Sturmweste",fa:"جلیقه تهاجمی",img:"assets/market-vest.webp",price:500,need:50},
 {id:"vest-elite",cat:"clothes",slot:"vest",icon:"🛡️",de:"Eliteweste",fa:"جلیقه نخبه",img:"assets/market-vest.webp",price:900,need:225},
 {id:"vest-koenig",cat:"clothes",slot:"vest",icon:"👑",de:"Königsweste",fa:"جلیقه پادشاه",img:"assets/market-vest.webp",price:1600,need:500},
 {id:"suit-basis",cat:"clothes",slot:"suit",icon:"👔",de:"Basisanzug",fa:"کت‌وشلوار پایه",img:"assets/market-suit.webp",price:700,need:150},
 {id:"suit-agent",cat:"clothes",slot:"suit",icon:"🕴️",de:"Agentenanzug",fa:"کت‌وشلوار مأمور",img:"assets/market-suit.webp",price:1100,need:300},
 {id:"suit-elite",cat:"clothes",slot:"suit",icon:"✨",de:"Eliteanzug",fa:"کت‌وشلوار نخبه",img:"assets/market-suit.webp",price:1800,need:600},
 {id:"suit-general",cat:"clothes",slot:"suit",icon:"🎖️",de:"Generalsanzug",fa:"کت‌وشلوار ژنرال",img:"assets/market-suit.webp",price:3000,need:875},
 {id:"display-simple",cat:"display",icon:"🏅",de:"Einfache Ablage",fa:"نمایش ساده مدال",img:"assets/medal-star.webp",price:0},
 {id:"display-wood",cat:"display",icon:"🪵",de:"Holz-Vitrine",fa:"ویترین چوبی مدال",img:"assets/medal-bronze.webp",price:350},
 {id:"display-gold",cat:"display",icon:"🖼️",de:"Goldrahmen",fa:"قاب طلایی مدال‌ها",img:"assets/medal-gold.webp",price:800,need:250},
 {id:"display-wall",cat:"display",icon:"🏆",de:"Ehrenwand",fa:"دیوار افتخار مدال‌ها",img:"assets/medal-crown.webp",price:1500,need:500},
 {id:"life-fifty",cat:"lifeline",icon:"🎯",de:"Einsatzleiter 50:50 +1",fa:"خط نجات سرپرست عملیات +۱",img:"assets/market-headset.webp",price:200,consumable:"fifty"},
 {id:"life-law",cat:"lifeline",icon:"📖",de:"Gesetzbuch-Blick +1",fa:"خط نجات کتاب قانون +۱",img:"assets/market-first-aid.webp",price:200,consumable:"law"},
 {id:"acc-sunglasses",cat:"accessory",icon:"🕶️",de:"Sonnenbrille",fa:"عینک آفتابی",img:"assets/officer-stage-3.webp",price:250},
 {id:"acc-cap",cat:"accessory",icon:"🧢",de:"Dienstmütze",fa:"کلاه خدمت",img:"assets/officer-stage-2.webp",price:350,need:100},
 {id:"acc-nameplate",cat:"accessory",icon:"🏷️",de:"Goldenes Namensschild",fa:"نام‌نشان طلایی",img:"assets/arnold-badge.webp",price:450,need:225},
 {id:"acc-pin",cat:"accessory",icon:"📌",de:"Ehrennadel",fa:"سنجاق افتخار",img:"assets/medal-gold.webp",price:650,need:400},
 {id:"table-emerald",cat:"table",icon:"🟢",de:"Smaragd-Tisch",fa:"میز سبز زمردی",img:"assets/stadium-crowd.webp",price:0},
 {id:"table-navy",cat:"table",icon:"🔵",de:"Nachtblau-Tisch",fa:"میز آبی شب",img:"assets/catalog-cameras.webp",price:600},
 {id:"table-purple",cat:"table",icon:"🟣",de:"Royal-Purple-Tisch",fa:"میز بنفش سلطنتی",img:"assets/customer-agreement.webp",price:600,need:225},
 {id:"table-crimson",cat:"table",icon:"🔴",de:"Crimson-Casino-Tisch",fa:"میز قرمز کازینویی",img:"assets/disco-door.webp",price:800,need:400},
 {id:"table-blackgold",cat:"table",icon:"⚫",de:"Black-Gold-Tisch",fa:"میز مشکی‌طلایی",img:"assets/officer-ranks-poster.webp",price:1200,need:600},
 {id:"gear-baton",cat:"equipment",slot:"gear",img:"assets/catalog-equipment.webp",de:"Trainingsstock (Übungsgerät)",fa:"باتوم تمرینی آموزشی",price:350,need:100,detailFa:"فقط وسیله تمرین و آموزش؛ سلاح کشنده نیست و برای تمرین کنترل و فاصله است.",detailDe:"Nur Trainingsgerät, keine tödliche Waffe; für Distanz- und Kontrolltraining."},
 {id:"gear-first-aid",cat:"equipment",slot:"gear",img:"assets/market-first-aid.webp",de:"Erste-Hilfe-Set",fa:"کیف کمک‌های اولیه",price:450,detailFa:"باند، گاز استریل و وسایل کمک اولیه برای شیفت.",detailDe:"Verband und Erste-Hilfe-Material für die Schicht."},
 {id:"gear-bodycam",cat:"equipment",slot:"gear",img:"assets/catalog-cameras.webp",de:"Bodycam",fa:"دوربین روی لباس",price:900,need:300,detailFa:"ثبت شفاف حادثه و گزارش دقیق‌تر.",detailDe:"Transparente Dokumentation von Vorfällen."},
 {id:"gear-bow",cat:"equipment",slot:"gear",img:"assets/shooting-range.webp",de:"Sportbogen",fa:"کمان ورزشی تیراندازی",price:600,need:100,detailFa:"کمان ورزشی برای حالت تیراندازی با کمان؛ کشیدن، نشانه‌گیری و رها کردن تیر.",detailDe:"Sportbogen für den Bogenschieß-Modus; ziehen, zielen und Pfeil lösen."},
 {id:"gear-gloves",cat:"equipment",slot:"gear",img:"assets/catalog-personnel.webp",de:"Sicherheitshandschuhe",fa:"دستکش ایمنی",price:250,detailFa:"حفاظت دست در بازرسی و کمک‌رسانی.",detailDe:"Handschutz bei Kontrolle und Hilfeleistung."},
 {id:"clothes-shirt",cat:"clothes",slot:"clothes",img:"assets/officer-stage-0.webp",de:"Diensthemd",fa:"پیراهن خدمت شیک",price:300},
 {id:"clothes-jacket",cat:"clothes",slot:"clothes",img:"assets/officer-stage-3.webp",de:"Einsatzjacke",fa:"کاپشن عملیات",price:800,need:225},
 {id:"clothes-gala",cat:"clothes",slot:"clothes",img:"assets/officer-stage-5.webp",de:"Gala-Uniform",fa:"یونیفرم گالا طلایی",price:2200,need:750},
 {id:"clothes-boots",cat:"clothes",slot:"clothes",img:"assets/catalog-personnel.webp",de:"Einsatzstiefel",fa:"بوت عملیات",price:550,need:100},
 {id:"food-mre",cat:"food",img:"assets/market-food.webp",de:"Feldration MRE",fa:"جیره غذایی کامل",price:80,energy:40,detailFa:"غذای کامل شیفت؛ انرژی +۴۰.",detailDe:"Komplette Schichtmahlzeit; Energie +40."},
 {id:"food-bar",cat:"food",img:"assets/market-food.webp",de:"Proteinriegel",fa:"بار پروتئینی",price:40,energy:20,detailFa:"میان‌وعده سریع؛ انرژی +۲۰.",detailDe:"Schneller Snack; Energie +20."},
 {id:"food-nuts",cat:"food",img:"assets/market-food.webp",de:"Nussmischung",fa:"مخلوط آجیل",price:35,energy:15,detailFa:"آجیل انرژی‌زا؛ انرژی +۱۵.",detailDe:"Energiereiche Nüsse; Energie +15."},
 {id:"food-sandwich",cat:"food",img:"assets/market-food.webp",de:"Dienst-Sandwich",fa:"ساندویچ شیفت",price:50,energy:25,detailFa:"ساندویچ تازه؛ انرژی +۲۵.",detailDe:"Frisches Sandwich; Energie +25."},
 {id:"drink-water",cat:"drink",img:"assets/market-energy-drink.webp",de:"Mineralwasser",fa:"آب معدنی",price:20,energy:10,detailFa:"آب‌رسانی بدن؛ انرژی +۱۰.",detailDe:"Flüssigkeit für den Körper; Energie +10."},
 {id:"drink-coffee",cat:"drink",img:"assets/market-energy-drink.webp",de:"Kaffee",fa:"قهوه",price:30,energy:15,detailFa:"قهوه برای تمرکز شیفت؛ انرژی +۱۵.",detailDe:"Kaffee für Konzentration; Energie +15."},
 {id:"drink-tea",cat:"drink",img:"assets/market-energy-drink.webp",de:"Tee",fa:"چای",price:25,energy:12,detailFa:"چای گرم و آرامش؛ انرژی +۱۲.",detailDe:"Warmer Tee; Energie +12."},
 {id:"drink-energy",cat:"drink",img:"assets/market-energy-drink.webp",de:"Energy Drink VOLT",fa:"نوشابه انرژی‌زا",price:60,energy:35,detailFa:"انرژی سریع +۳۵؛ در مصرفش تعادل داشته باش.",detailDe:"Schnelle Energie +35; maßvoll trinken."},
 {id:"energy-bar-item",cat:"energy",img:"assets/market-food.webp",de:"Energieriegel",fa:"بار انرژی",price:50,energy:30,detailFa:"انرژی فوری +۳۰ برای بازی و مأموریت.",detailDe:"Sofort-Energie +30 für Spiel und Missionen."},
 {id:"energy-break",cat:"energy",img:"assets/customer-greeting.webp",de:"Ruhepause",fa:"استراحت کوتاه",price:100,energy:50,detailFa:"استراحت و نفس عمیق؛ انرژی +۵۰.",detailDe:"Pause und Durchatmen; Energie +50."},
 {id:"energy-nap",cat:"energy",img:"assets/officer-trainee-card.webp",de:"Power Nap",fa:"چرت کوتاه",price:180,energy:80,detailFa:"خواب کوتاه بازیابی؛ انرژی +۸۰.",detailDe:"Kurzer Erholungsschlaf; Energie +80."},
 {id:"energy-full",cat:"energy",img:"assets/market-energy-drink.webp",de:"Volle Aufladung",fa:"شارژ کامل انرژی",price:300,energy:100,detailFa:"انرژی را کامل پر می‌کند.",detailDe:"Füllt die Energie vollständig auf."},
 {id:"car-patrol",cat:"cars",slot:"car",img:"assets/market-car-patrol.webp",de:"Security Patrol Car",fa:"خودروی گشت امنیتی",price:8500,need:400,detailFa:"سدان مشکی گشت با چراغ هشدار و ارتباط امن؛ قیمت خیالی بازی.",detailDe:"Schwarze Streifenlimousine mit Warnlicht und sicherer Kommunikation; fiktiver Spielpreis."},
 {id:"car-suv",cat:"cars",slot:"car",img:"assets/market-car-suv.webp",de:"Armored Black SUV",fa:"شاسی‌بلند مشکی زرهی",price:15000,need:600,detailFa:"SUV اجرایی زرهی، چهارچرخ محرک و کابین تقویت‌شده؛ قیمت خیالی بازی.",detailDe:"Gepanzerter Executive-SUV, Allrad und verstärkte Kabine; fiktiver Spielpreis."},
 {id:"car-sport",cat:"cars",slot:"car",img:"assets/market-car-sport.webp",de:"High-Speed Escort Coupé",fa:"کوپه اسکورت پرسرعت",price:25000,need:750,detailFa:"کوپه اسکورت سریع با بدنه کربنی؛ قیمت خیالی بازی.",detailDe:"Schnelles Escort-Coupé mit Carbon-Karosserie; fiktiver Spielpreis."},
 {id:"car-limo",cat:"cars",slot:"car",img:"assets/market-car-limo.webp",de:"Armored Luxury Limousine",fa:"لیموزین لوکس زرهی",price:40000,need:1000,detailFa:"لیموزین VIP زرهی با حریم خصوصی کامل؛ قیمت خیالی بازی.",detailDe:"Gepanzerte VIP-Limousine mit voller Privatsphäre; fiktiver Spielpreis."}];
const MEDAL_BONUS={250:250,500:500,750:750,1000:1500};
const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const fmt=n=>Math.round(n||0).toLocaleString("de-DE")+" €";
let w=null;
try{w=JSON.parse(localStorage.getItem(KEY)||"null");}catch(e){}
function save(){try{localStorage.setItem(KEY,JSON.stringify(w));}catch(e){}}
function courseXp(){return window.CourseXP?window.CourseXP.state().total:0;}
function rankIdx(){return window.ProfileAvatar?window.ProfileAvatar.state().li:0;}
function init(){
 if(w&&w.version===1){
  w.balance=Math.max(0,Math.round(w.balance||0));
  w.earnedTotal=Math.max(0,Math.round(w.earnedTotal||0));
  w.spentTotal=Math.max(0,Math.round(w.spentTotal||0));
  w.owned=Array.isArray(w.owned)?w.owned:[];
  w.equipped=w.equipped||{};
  w.claimedMedals=Array.isArray(w.claimedMedals)?w.claimedMedals:[];
  w.transactions=Array.isArray(w.transactions)?w.transactions:[];
  w.energy=Math.max(0,Math.min(100,Math.round(w.energy==null?80:w.energy)));
  w.lastEnergyDay=w.lastEnergyDay||"";w.lastRestDay=w.lastRestDay||"";
 }else{
  const xp=courseXp();
  const medals=Object.keys(MEDAL_BONUS).map(Number).filter(n=>xp>=n);
  const seed=250+xp*2+medals.reduce((a,n)=>a+MEDAL_BONUS[n],0);
  w={version:1,balance:seed,earnedTotal:seed,spentTotal:0,
   owned:["vest-basis","display-simple","table-emerald"],
   equipped:{vest:"vest-basis",display:"display-simple",table:"table-emerald"},
   claimedMedals:medals,lastSalaryMonth:"",energy:80,lastEnergyDay:"",lastRestDay:"",
   transactions:[{amount:seed,fa:"موجودی شروع بازی + پاداش XP و مدال‌های قبلی",
    de:"Startguthaben + Bonus für bisherige XP/Medaillen",at:new Date().toISOString()}]};
 }
 ["vest-basis","display-simple","table-emerald"].forEach(id=>{
  if(!w.owned.includes(id))w.owned.push(id);});
 w.equipped.vest=w.equipped.vest||"vest-basis";
 w.equipped.display=w.equipped.display||"display-simple";
 w.equipped.table=w.equipped.table||"table-emerald";
 const today=berlinDay();
 if(w.lastEnergyDay!==today){w.energy=Math.max(w.energy==null?80:w.energy,70);w.lastEnergyDay=today;}
 save();applyTheme();
}
function applyTheme(){
 try{
  document.body.dataset.tableTheme=w.equipped.table||"table-emerald";
  document.body.dataset.medalDisplay=w.equipped.display||"display-simple";
 }catch(e){}
}
function toast(html){
 let el=document.getElementById("fbAllToast");
 if(!el){el=document.createElement("div");el.id="fbAllToast";document.body.appendChild(el);}
 el.innerHTML=html;clearTimeout(el._t);el._t=setTimeout(()=>{el.innerHTML="";},3400);
}
function addTx(amount,fa,de){
 w.transactions.unshift({amount,fa,de,at:new Date().toISOString()});
 w.transactions=w.transactions.slice(0,50);
}
function earn(amount,fa,de,quiet){
 amount=Math.max(0,Math.round(amount||0));if(!amount)return 0;
 w.balance+=amount;w.earnedTotal+=amount;addTx(amount,fa,de);save();
 if(!quiet)toast(`<div class="fb-toast ok" dir="rtl"><span class="fb-toast-icon">💶</span>
  <span dir="ltr">+${fmt(amount)}</span><b>${esc(fa)}</b>
  <small>موجودی کیف پول بازی: ${fmt(w.balance)} · پول خیالی داخل بازی</small></div>`);
 return amount;
}
function snapshot(){
 const ms=window.Missions?window.Missions.state():{claimedDaily:[],claimedWeekly:[]};
 return{xp:courseXp(),li:rankIdx(),
  daily:(ms.claimedDaily||[]).length,weekly:(ms.claimedWeekly||[]).length};
}
function settle(before,opts){
 opts=opts||{};const after=snapshot();let total=0;const parts=[];
 const xpGain=Math.max(0,after.xp-before.xp);
 if(xpGain){total+=earn(xpGain,"درآمد از XP","Einkommen aus XP",true);parts.push("XP +"+fmt(xpGain));}
 if(opts.win){total+=earn(50,"پاداش برد","Sieg-Bonus",true);parts.push("برد +"+fmt(50));}
 const daily=Math.max(0,after.daily-before.daily);
 if(daily){useEnergy(daily*10);total+=earn(daily*100,"پاداش مأموریت روزانه","Tagesmission-Bonus",true);parts.push("مأموریت روزانه +"+fmt(daily*100));}
 const weekly=Math.max(0,after.weekly-before.weekly);
 if(weekly){useEnergy(weekly*20);total+=earn(weekly*300,"پاداش مأموریت هفتگی","Wochenmission-Bonus",true);parts.push("مأموریت هفتگی +"+fmt(weekly*300));}
 Object.keys(MEDAL_BONUS).map(Number).forEach(need=>{
  if(after.xp>=need&&!w.claimedMedals.includes(need)){
   w.claimedMedals.push(need);save();
   total+=earn(MEDAL_BONUS[need],"پاداش مدال "+need+" XP","Medaillen-Bonus "+need+" XP",true);
   parts.push("مدال +"+fmt(MEDAL_BONUS[need]));
  }});
 if(window.ProfileAvatar&&after.li>before.li){
  for(let i=before.li+1;i<=after.li;i++){
   const cur=window.ProfileAvatar.LEVELS[i],prev=window.ProfileAvatar.LEVELS[i-1];
   const bonus=Math.max(0,Math.round((cur.salary-prev.salary)/10));
   total+=earn(bonus,"پاداش ارتقای درجه "+cur.name,"Beförderungs-Bonus "+cur.name,true);
   parts.push("ارتقا +"+fmt(bonus));
  }}
 if(total&&!opts.quiet)toast(`<div class="fb-toast ok" dir="rtl"><span class="fb-toast-icon">💶</span>
  <span dir="ltr">+${fmt(total)}</span><b>پول بازی گرفتی! ${esc(parts.join(" · "))}</b>
  <small>موجودی: ${fmt(w.balance)} · در فروشگاه خرجش کن · پول خیالی داخل بازی</small></div>`);
 return total;
}
function berlinDay(){
 try{return new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Berlin",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());}
 catch(e){return new Date().toISOString().slice(0,10);}
}
function energyState(){return{energy:w.energy,max:100,pct:w.energy};}
function energyHtml(){
 const pct=w.energy,low=pct<25;
 return `<div class="energy-box ${low?"low":""}" dir="rtl">
 <div class="energy-top"><b>انرژی · <span dir="ltr">Energie</span></b><b dir="ltr">${pct} / 100</b></div>
 <div class="bar energy-bar" role="progressbar" aria-label="انرژی" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><i style="width:${pct}%"></i></div>
 <small>${low?"انرژی کم است؛ غذا، نوشیدنی یا استراحت بخر. یادگیری قفل نمی‌شود.":
 "بازی و مأموریت انرژی مصرف می‌کند؛ با غذا، نوشیدنی، استراحت و خواب روزانه شارژ می‌شود."}</small></div>`;
}
function addEnergy(amount,fa,de,quiet){
 amount=Math.max(0,Math.round(amount||0));
 const before=w.energy;w.energy=Math.min(100,w.energy+amount);save();
 const given=w.energy-before;
 if(given&&!quiet)toast(`<div class="fb-toast ok" dir="rtl"><span class="fb-toast-icon">⚡</span>
  <span dir="ltr">+${given} Energie</span><b>${esc(fa||"انرژی گرفتی")}</b>
  <small>انرژی: ${w.energy}/۱۰۰</small></div>`);
 return given;
}
function useEnergy(amount,fa,de){
 amount=Math.max(0,Math.round(amount||0));
 const used=Math.min(w.energy,amount);w.energy-=used;save();
 return used;
}
function claimRest(dayKey){
 const day=dayKey||berlinDay();
 if(w.lastRestDay===day){
  toast(`<div class="fb-toast bad" dir="rtl"><span class="fb-toast-icon">⚡</span>
   <b>استراحت رایگان امروز را گرفته‌ای</b><small>انرژی ${w.energy}/۱۰۰؛ غذا یا نوشیدنی بخر</small></div>`);
  return 0;
 }
 w.lastRestDay=day;save();
 const given=addEnergy(50,"استراحت رایگان روزانه","Kostenlose Tagespause",true);
 toast(`<div class="fb-toast ok" dir="rtl"><span class="fb-toast-icon">⚡</span>
  <span dir="ltr">+${given} Energie</span><b>استراحت کردی و انرژی گرفتی</b>
  <small>انرژی: ${w.energy}/۱۰۰</small></div>`);
 if(document.getElementById("walletShop")&&document.getElementById("walletShop").innerHTML)open(activeCat);
 return given;
}
function berlinMonth(){
 try{return new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Berlin",year:"numeric",month:"2-digit"}).format(new Date());}
 catch(e){return new Date().toISOString().slice(0,7);}
}
function salaryAmount(){
 const s=window.ProfileAvatar?window.ProfileAvatar.state():null;
 return s?Math.round(s.level.salary/10):80;
}
function claimSalary(monthKey){
 const month=monthKey||berlinMonth();
 if(w.lastSalaryMonth===month){
  toast(`<div class="fb-toast bad" dir="rtl"><span class="fb-toast-icon">💶</span>
   <b>حقوق بازی این ماه را گرفته‌ای</b><small>ماه بعد دوباره · موجودی ${fmt(w.balance)}</small></div>`);
  return 0;
 }
 w.lastSalaryMonth=month;save();
 const amount=earn(salaryAmount(),"حقوق ماهانه بازی","Monatliches Spiel-Gehalt",true);
 toast(`<div class="fb-toast ok" dir="rtl"><span class="fb-toast-icon">💶</span>
  <span dir="ltr">+${fmt(amount)}</span><b>حقوق ماهانه بازی پرداخت شد!</b>
  <small>موجودی: ${fmt(w.balance)} · پول خیالی داخل بازی، نه پول واقعی</small></div>`);
 if(document.getElementById("walletShop")&&document.getElementById("walletShop").innerHTML)open(activeCat);
 return amount;
}
function spend(amount,fa,de){
 amount=Math.max(0,Math.round(amount||0));
 if(w.balance<amount)return false;
 w.balance-=amount;w.spentTotal+=amount;addTx(-amount,fa,de);save();return true;
}
function itemById(id){return ITEMS.find(i=>i.id===id)||null;}
function isOwned(id){return w.owned.includes(id);}
function slotOf(item){return item.slot||item.cat;}
function isEquipped(item){return !!item&&w.equipped[slotOf(item)]===item.id;}
function equip(id){
 const item=itemById(id);if(!item||item.consumable||!isOwned(id))return false;
 w.equipped[slotOf(item)]=id;save();applyTheme();
 toast(`<div class="fb-toast ok" dir="rtl"><span class="fb-toast-icon">${item.icon}</span>
  <span dir="ltr">${esc(item.de)}</span><b>پوشیده/فعال شد: ${esc(item.fa)}</b>
  <small>موجودی: ${fmt(w.balance)}</small></div>`);
 if(document.getElementById("walletShop")&&document.getElementById("walletShop").innerHTML)open(activeCat);
 return true;
}
function buy(id){
 const item=itemById(id);if(!item)return false;
 if(!item.consumable&&isOwned(id))return equip(id);
 const xp=courseXp();
 if(item.need&&xp<item.need){
  toast(`<div class="fb-toast bad" dir="rtl"><span class="fb-toast-icon">🔒</span>
   <span dir="ltr">${esc(item.de)}</span><b>هنوز قفل است: ${item.need} XP لازم است</b>
   <small>الان ${xp} XP داری · ${item.need-xp} XP دیگر</small></div>`);
  return false;
 }
 if(item.energy&&w.energy>=100){
  toast(`<div class="fb-toast bad" dir="rtl"><span class="fb-toast-icon">⚡</span>
   <b>انرژی کامل است</b><small>اول بازی یا مأموریت انجام بده، بعد غذا و نوشیدنی بخر</small></div>`);
  return false;
 }
 if(w.balance<item.price){
  toast(`<div class="fb-toast bad" dir="rtl"><span class="fb-toast-icon">💶</span>
   <span dir="ltr">${esc(item.de)} · ${fmt(item.price)}</span>
   <b>پول بازی کافی نیست</b>
   <small>موجودی ${fmt(w.balance)} · ${fmt(item.price-w.balance)} دیگر لازم است؛ بازی کن و مأموریت انجام بده</small></div>`);
  return false;
 }
 w.balance-=item.price;w.spentTotal+=item.price;
 addTx(-item.price,"خرید "+item.fa,"Kauf "+item.de);
 if(item.energy){
  addEnergy(item.energy,item.fa,item.de,true);
 }else if(item.consumable){
  if(window.Lifelines&&window.Lifelines.add)window.Lifelines.add(item.consumable,1);
  else if(window.Lifelines)window.Lifelines.earn(item.consumable,1);
 }else{
  w.owned.push(id);w.equipped[slotOf(item)]=id;
 }
 save();applyTheme();
 if(window.ArcadeAudio){window.ArcadeAudio.ding();window.ArcadeAudio.applauseCheer();}
 toast(`<div class="fb-toast ok" dir="rtl"><span class="fb-toast-icon">${item.icon}</span>
  <span dir="ltr">${esc(item.de)} · -${fmt(item.price)}</span>
  <b>${item.energy?"خریدی و مصرف کردی":"خریدی و فعال شد"}: ${esc(item.fa)}</b>
  <small>موجودی باقی‌مانده: ${fmt(w.balance)}${item.energy?" · انرژی "+w.energy+"/۱۰۰":""} · پول خیالی داخل بازی</small></div>`);
 if(document.getElementById("walletShop")&&document.getElementById("walletShop").innerHTML)open(activeCat);
 return true;
}
function equippedHtml(){
 const names=Object.values(w.equipped).map(id=>itemById(id)).filter(Boolean)
  .map(i=>i.icon+" "+i.fa).join(" · ");
 const gear=ITEMS.filter(i=>i.cat==="equipment"&&isOwned(i.id))
  .map(i=>i.icon+" "+i.fa).join(" · ");
 return `<p>🎒 تجهیزات فعال: ${esc(names||"—")}${gear?`<br>قطعه‌های یونیفرم تو: ${esc(gear)}`:""}</p>`;
}
function garageHtml(){
 const cars=ITEMS.filter(i=>i.cat==="cars"&&isOwned(i.id));
 const active=itemById(w.equipped.car);
 return `<div class="garage-box" dir="rtl"><h4>گاراژ من · <span dir="ltr">Meine Garage</span></h4>
 ${cars.length?`<div class="garage-grid">${cars.map(c=>`
  <button class="garage-car ${active&&active.id===c.id?"active":""}" onclick="GameWallet.equip('${c.id}')">
   ${photoHtml(c,"garage-photo")}<b dir="ltr">${esc(c.de)}</b><span>${esc(c.fa)}</span>
   <small>${active&&active.id===c.id?"خودروی فعال":"برای فعال‌کردن لمس کن"}</small></button>`).join("")}</div>`
 :`<p>هنوز خودرویی نداری؛ در دسته خودروهای لوکس از بازار بخر.</p>`}</div>`;
}
function summaryHtml(){
 const canSalary=w.lastSalaryMonth!==berlinMonth();
 return `<section class="wallet-panel" dir="rtl" aria-label="کیف پول و فروشگاه بازی">
 <h3>💶 کیف پول بازی · <span dir="ltr">Spiel-Geldbeutel &amp; Shop</span></h3>
 <p class="wallet-balance">موجودی: <b dir="ltr">${fmt(w.balance)}</b>
 <small>درآمد کل ${fmt(w.earnedTotal)} · خرج کل ${fmt(w.spentTotal)}</small></p>
 <p>از XP، برد، مأموریت، مدال و ارتقای درجه پول بازی بگیر و برای تجهیزات امنیتی، لباس و یونیفرم، غذا، نوشیدنی، انرژی، خودرو، نمایش مدال، خط نجات، اکسسوری و تم میز خرج کن.</p>
 ${energyHtml()}${equippedHtml()}${garageHtml()}
 <div class="wallet-actions">
 <button class="gf-col-btn" onclick="GameWallet.open()">فروشگاه بازی · Shop</button>
 <button class="gf-col-btn" onclick="window.GameHouse&&GameHouse.open()">خانه من v70 · Mein Haus</button>
 <button class="gf-col-btn" onclick="GameWallet.claimRest()">استراحت رایگان +۵۰ انرژی</button>
 <button class="gf-col-btn" onclick="GameWallet.claimSalary()" ${canSalary?"":"disabled"}>
 ${canSalary?"💶 حقوق ماهانه بازی +"+fmt(salaryAmount()):"✅ حقوق این ماه گرفته شد"}</button></div>
 <small>پول فقط داخل بازی و خیالی است؛ پول واقعی نیست و قابل برداشت یا خرید واقعی نیست. ·
 Nur fiktives Spielgeld, kein echtes Geld.</small></section>`;
}
let activeCat="equipment";let selectedId=null;
function detailOf(item){
 const fa=item.detailFa||(item.energy?("انرژی +"+item.energy+" می‌دهد و بلافاصله مصرف می‌شود."):
  item.cat==="cars"?"خودروی لوکس بازی؛ بعد از خرید در گاراژ پروفایل می‌نشیند و برای پیست رانندگی فعال می‌شود.":
  item.cat==="clothes"?"لباس و یونیفرم زیبا برای پروفایل افسر؛ بعد از خرید پوشیده می‌شود.":
  item.cat==="equipment"?"تجهیزات امنیتی غیرکشنده برای شیفت و مأموریت؛ بعد از خرید در تجهیزات پروفایل دیده می‌شود.":
  "آیتم بازار بازی؛ بعد از خرید در پروفایل فعال می‌شود.");
 const de=item.detailDe||(item.energy?("Gibt +"+item.energy+" Energie und wird sofort verbraucht."):
  item.cat==="cars"?"Luxus-Spielauto; nach dem Kauf in der Profil-Garage und für die Fahrstrecke aktiv.":
  item.cat==="clothes"?"Schöne Kleidung/Uniform für das Offizier-Profil; wird nach dem Kauf getragen.":
  item.cat==="equipment"?"Nicht-tödliche Sicherheitsausrüstung für Schicht und Missionen.":
  "Marktartikel; wird nach dem Kauf im Profil aktiv.");
 return{fa,de};
}
function photoHtml(item,cls){
 return `<span class="shop-photo ${cls||""}" role="img" aria-label="${esc(item.fa)} · ${esc(item.de)}"
  title="بکش یا سوایپ کن تا بچرخد · Ziehen zum Drehen"
  onpointerdown="GameWallet.rotateStart(event,this)" onpointermove="GameWallet.rotateMove(event,this)"
  onpointerup="GameWallet.rotateEnd(event,this)" onpointercancel="GameWallet.rotateEnd(event,this)">
  <img src="${item.img}" alt="${esc(item.fa)} · ${esc(item.de)}" draggable="false" loading="lazy">
  <span class="shop-shine" aria-hidden="true"></span>
  <span class="shop-360" dir="ltr">360°</span></span>`;
}
function rotateStart(ev,el){
 el.dataset.drag="1";el.dataset.startX=ev.clientX;el.dataset.angle=el.dataset.angle||"0";
 try{el.setPointerCapture(ev.pointerId);}catch(e){}
}
function rotateMove(ev,el){
 if(el.dataset.drag!=="1")return;
 const dx=ev.clientX-Number(el.dataset.startX||ev.clientX);
 const angle=(Number(el.dataset.angle||0)+dx*1.4)%360;
 el.dataset.liveAngle=angle;
 const img=el.querySelector("img"),shine=el.querySelector(".shop-shine");
 if(img)img.style.transform=`rotateY(${angle}deg) scale(${1-Math.abs(Math.sin(angle*Math.PI/180))*.08})`;
 if(shine)shine.style.transform=`translateX(${Math.sin(angle*Math.PI/180)*70}%) skewX(-18deg)`;
 el.dataset.deg=Math.round((angle+360)%360);
}
function rotateEnd(ev,el){
 if(el.dataset.drag!=="1")return;
 el.dataset.angle=el.dataset.liveAngle||el.dataset.angle||"0";el.dataset.drag="0";
}
function detail(id){selectedId=id;open(activeCat);}
function detailHtml(){
 const item=itemById(selectedId);if(!item)return"";
 const d=detailOf(item),owned=!item.consumable&&!item.energy&&isOwned(item.id);
 return `<section class="shop-detail" dir="rtl">
 ${photoHtml(item,"shop-detail-photo")}
 <div><small>جزئیات آیتم · Artikeldetails · برای چرخش ۳۶۰ درجه عکس را بکش</small>
 <h3 dir="ltr">${esc(item.de)}</h3><b>${esc(item.fa)}</b>
 <p>${esc(d.fa)}</p><p dir="ltr">${esc(d.de)}</p>
 <p>قیمت: <b dir="ltr">${item.price?fmt(item.price):"رایگان"}</b>
 ${item.need?" · نیاز: "+item.need+" XP":""}${item.energy?" · انرژی +"+item.energy:""}
 ${owned?" · در مالکیت تو":""}${isEquipped(item)?" · فعال":""}</p>
 <button class="gf-col-practice" onclick="GameWallet.buy('${item.id}')" ${isEquipped(item)?"disabled":""}>
 ${isEquipped(item)?"فعال است":owned?"بپوش / فعال کن":item.energy?"بخر و مصرف کن":"بخر و فعال کن"}</button>
 </div></section>`;
}
function itemHtml(item){
 const owned=!item.consumable&&!item.energy&&isOwned(item.id);
 const equipped=isEquipped(item);
 const locked=item.need&&courseXp()<item.need;
 const afford=w.balance>=item.price;
 const state=equipped?"فعال / پوشیده":owned?"داری":locked?item.need+" XP لازم است":
  afford?"قابل خرید":"پول کافی نیست";
 const btn=equipped?"فعال است":owned?"بپوش / فعال کن":
  item.energy?"بخر و مصرف کن":item.consumable?"بخر +۱":"بخر و فعال کن";
 const d=detailOf(item);
 return `<article class="shop-item ${equipped?"equipped":owned?"owned":""} ${locked?"locked":""}">
 ${photoHtml(item)}
 <b dir="ltr">${esc(item.de)}</b><span>${esc(item.fa)}</span>
 <small class="shop-detail-text">${esc(d.fa)}</small>
 <span class="shop-price" dir="ltr">${item.price?fmt(item.price):"رایگان"}</span>
 <small>${state}${item.energy?" · انرژی +"+item.energy:""}</small>
 <button onclick="GameWallet.detail('${item.id}')">جزئیات و چرخش ۳۶۰°</button>
 <button onclick="GameWallet.buy('${item.id}')" ${equipped?"disabled":""}>${btn}</button>
 </article>`;
}
function open(cat){
 if(cat&&CATS.some(c=>c.id===cat))activeCat=cat;
 let el=document.getElementById("walletShop");
 if(!el){el=document.createElement("div");el.id="walletShop";document.body.appendChild(el);}
 const canSalary=w.lastSalaryMonth!==berlinMonth();
 el.innerHTML=`<div class="gf-col-backdrop" role="dialog" aria-modal="true" aria-label="فروشگاه بازی">
 <div class="gf-col wallet-col" dir="rtl">
 <div class="gf-col-top"><b>فروشگاه بازی · Shop</b>
 <button class="gf-col-x" onclick="GameWallet.close()" aria-label="بستن">✕</button></div>
 <p class="wallet-balance">موجودی: <b dir="ltr">${fmt(w.balance)}</b>
 <small>درآمد کل ${fmt(w.earnedTotal)} · خرج کل ${fmt(w.spentTotal)} · XP تو ${courseXp()}/۱۰۰۰</small></p>
 <p>درآمد: هر XP = ۱ € بازی · برد +۵۰ € · مأموریت روزانه +۱۰۰ € · هفتگی +۳۰۰ € ·
 مدال برنز/نقره/طلا/اصلی +۲۵۰/+۵۰۰/+۷۵۰/+۱۵۰۰ € · ارتقای درجه پاداش دارد.
 جواب غلط پول کم نمی‌کند.</p>
 <button class="gf-col-practice" onclick="GameWallet.claimSalary()" ${canSalary?"":"disabled"}>
 ${canSalary?"گرفتن حقوق ماهانه بازی +"+fmt(salaryAmount()):"حقوق ماهانه بازی گرفته شد"}</button>
 <button class="gf-col-practice" onclick="GameWallet.claimRest()">استراحت رایگان روزانه +۵۰ انرژی · Kostenlose Tagespause</button>
 ${energyHtml()}${equippedHtml()}${garageHtml()}${detailHtml()}
 <div class="shop-cats">${CATS.map(c=>
  `<button class="${activeCat===c.id?"on":""}" onclick="GameWallet.open('${c.id}')">
   ${esc(c.fa)}<small dir="ltr">${esc(c.de)}</small></button>`).join("")}</div>
 <div class="shop-grid">${ITEMS.filter(i=>i.cat===activeCat).map(itemHtml).join("")}</div>
 <h3>🧾 آخرین تراکنش‌ها · Letzte Buchungen</h3>
 <div class="wallet-tx">${w.transactions.slice(0,8).map(tx=>
  `<p><b dir="ltr" class="${tx.amount>=0?"plus":"minus"}">${tx.amount>=0?"+":""}${fmt(tx.amount)}</b>
   ${esc(tx.fa)} · <span dir="ltr">${esc(tx.de)}</span></p>`).join("")||"<p>هنوز تراکنشی نیست.</p>"}</div>
 <div class="gf-col-actions"><button onclick="GameWallet.close()">بستن</button></div>
 <small>پول فقط داخل بازی و خیالی است؛ پول واقعی نیست. Nur fiktives Spielgeld, kein echtes Geld.</small>
 </div></div>`;
}
function close(){const el=document.getElementById("walletShop");if(el)el.innerHTML="";}
init();
window.GameWallet={open,close,buy,equip,earn,spend,claimSalary,claimRest,summaryHtml,equippedHtml,garageHtml,
 energyHtml,energy:energyState,addEnergy,useEnergy,detail,rotateStart,rotateMove,rotateEnd,
 balance:()=>w.balance,state:()=>JSON.parse(JSON.stringify(w)),ITEMS,CATS,
 salaryAmount,fmt};
/* Earn on every recorded answer/win/mission/medal/rank change. */
if(window.GameFeedback&&!window.GameFeedback._walletWrapped){
 const orig=window.GameFeedback.record;
 window.GameFeedback.record=function(scope,ok,fa,opts){
  const before=snapshot();
  const r=orig(scope,ok,fa,opts);
  if(r)useEnergy(opts&&opts.milestone?5:1);
  if(r&&ok){
   const earned=settle(before,{win:!!(opts&&opts.milestone)});
   r.walletEarned=earned;r.walletBalance=w.balance;
  }else if(r){r.walletEarned=0;r.walletBalance=w.balance;}
  return r;
 };
 const origMark=window.GameFeedback.practiceMark;
 window.GameFeedback.practiceMark=function(learned){
  const before=snapshot();origMark(learned);
  if(learned)settle(before,{});
 };
 window.GameFeedback._walletWrapped=true;
}
})();
