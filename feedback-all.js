"use strict";
/* GameFeedback for ALL app sections v60 — same law as the games:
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

/* ---- Profile avatar progression v60 ----
   Simple officer → new uniform, rank insignia, hairstyle/face options,
   medals/badges. Levels are learning ranks only, not official titles.
   Points from GameFeedback totals: correct answers + crowns. */
(function(){
const KEY="ihk-avatar-v1";
const LEVELS=[
 {name:"Praktikant",fa:"کارآموز",need:0,uniform:"#3a4a5a",accent:"#9fb4c8",stripes:0},
 {name:"Sicherheitsmitarbeiter",fa:"نیروی امنیت",need:100,uniform:"#1d3a5f",accent:"#c9a227",stripes:1},
 {name:"Erfahrener Sicherheitsmitarbeiter",fa:"نیروی باتجربه",need:300,uniform:"#14351f",accent:"#ffd75e",stripes:2},
 {name:"Einsatzkoordinator",fa:"هماهنگ‌کننده عملیات",need:700,uniform:"#2a1a4a",accent:"#e8c766",stripes:3},
 {name:"Prüfungsbereit",fa:"آماده امتحان (فقط رتبه داخلی یادگیری، نه مدرک یا عنوان رسمی)",need:1200,uniform:"#0b0b0b",accent:"#ffd75e",stripes:4}];
const HAIRS=[{id:"short",fa:"کوتاه ساده",lvl:0},{id:"side",fa:"فرق کنار",lvl:1},
 {id:"fade",fa:"فید مدرن",lvl:2},{id:"slick",fa:"صاف رسمی",lvl:3},{id:"cap",fa:"کلاه رسمی",lvl:4}];
const FACES=[{id:"plain",fa:"صورت ساده",lvl:0},{id:"beard",fa:"ریش مرتب",lvl:1},
 {id:"glasses",fa:"عینک",lvl:2},{id:"beardglasses",fa:"ریش + عینک",lvl:3}];
const SKINS=["#f2c79b","#e0a878","#c68642","#8d5524"];
const MEDALS=[
 {id:"crown1",fa:"اولین تاج",test:g=>g.crowns>=1},{id:"crown5",fa:"۵ تاج",test:g=>g.crowns>=5},
 {id:"crown15",fa:"۱۵ تاج",test:g=>g.crowns>=15},{id:"star10",fa:"۱۰ ستاره",test:g=>g.stars>=10},
 {id:"star50",fa:"۵۰ ستاره",test:g=>g.stars>=50},{id:"star150",fa:"۱۵۰ ستاره",test:g=>g.stars>=150},
 {id:"ok25",fa:"۲۵ جواب درست",test:g=>g.correct>=25},{id:"ok100",fa:"۱۰۰ جواب درست",test:g=>g.correct>=100}];
let prof={uniform:0,hair:"short",face:"plain",skin:0,seenLevel:0};
try{Object.assign(prof,JSON.parse(localStorage.getItem(KEY)||"{}"));}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(prof));}catch(e){}};
function totals(){const g=window.GameFeedback?GameFeedback.global():{stars:0,crowns:0,minuses:0,correct:0,wrong:0};
 return {...g,points:(g.correct||0)*10+(g.crowns||0)*40+(window.Missions?Missions.bonus():0)};}
function levelIdx(points){let i=0;LEVELS.forEach((l,j)=>{if(points>=l.need)i=j;});return i;}
function state(){const g=totals(),li=levelIdx(g.points);
 return{g,li,level:LEVELS[li],next:LEVELS[li+1]||null,
  uniform:LEVELS[Math.min(prof.uniform||0,li)],hair:HAIRS.find(h=>h.id===prof.hair&&h.lvl<=li)||HAIRS[0],
  face:FACES.find(f=>f.id===prof.face&&f.lvl<=li)||FACES[0],skin:SKINS[prof.skin||0]||SKINS[0],
  medals:MEDALS.filter(m=>m.test(g))};}
function svg(size){
 const s=state(),u=s.uniform,skin=s.skin,stripes=s.level.stripes;
 const hairPath=s.hair.id==="cap"
  ?`<path d="M52 58 Q100 18 148 58 L148 66 L52 66 Z" fill="${u.uniform}"/><rect x="44" y="62" width="112" height="10" rx="5" fill="#111"/><circle cx="100" cy="46" r="8" fill="${u.accent}"/>`
  :s.hair.id==="slick"?`<path d="M54 74 Q56 34 104 32 Q148 36 146 74 Q128 52 96 54 Q66 56 54 74Z" fill="#241a12"/>`
  :s.hair.id==="fade"?`<path d="M56 72 Q60 38 100 36 Q140 38 144 72 Q132 54 100 54 Q68 54 56 72Z" fill="#17110c"/>`
  :s.hair.id==="side"?`<path d="M54 76 Q52 34 102 32 Q148 34 146 76 Q140 50 104 50 Q70 52 54 76Z" fill="#2e2015"/>`
  :`<path d="M55 74 Q58 36 100 34 Q142 36 145 74 Q130 54 100 54 Q70 54 55 74Z" fill="#241a12"/>`;
 const beard=(s.face.id.includes("beard"))
  ?`<path d="M66 104 Q70 142 100 144 Q130 142 134 104 Q124 128 100 128 Q76 128 66 104Z" fill="#241a12" opacity=".92"/>`:"";
 const glasses=(s.face.id.includes("glasses"))
  ?`<g stroke="#111" stroke-width="3" fill="rgba(255,255,255,.14)"><rect x="64" y="82" width="30" height="20" rx="6"/><rect x="106" y="82" width="30" height="20" rx="6"/><path d="M94 90 L106 90" fill="none"/></g>`:"";
 const stripeEls=Array.from({length:stripes},(_,i)=>
  `<path d="M${34+i*7} 196 l10 -7 l0 6 l-10 7Z" fill="${u.accent}"/><path d="M${166-i*7} 196 l-10 -7 l0 6 l10 7Z" fill="${u.accent}"/>`).join("");
 const medalEls=s.medals.slice(0,6).map((m,i)=>
  `<g><rect x="${62+i*14}" y="176" width="9" height="10" fill="${["#c0392b","#2471a3","#1e8449","#7d3c98","#b7950b","#117a65"][i]}"/><circle cx="${66.5+i*14}" cy="192" r="6" fill="${u.accent}" stroke="#8a6d1a"/></g>`).join("");
 return `<svg class="avatar-svg" width="${size||150}" height="${size||150}" viewBox="0 0 200 220" role="img" aria-label="آواتار افسر امنیت">
 <defs><linearGradient id="avBg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#12351f"/><stop offset="1" stop-color="#0b0b0b"/></linearGradient></defs>
 <rect width="200" height="220" rx="24" fill="url(#avBg)"/>
 <circle cx="100" cy="104" r="86" fill="none" stroke="${u.accent}" stroke-width="3"/>
 <path d="M28 220 Q34 162 78 152 L122 152 Q166 162 172 220Z" fill="${u.uniform}"/>
 <path d="M78 152 L100 190 L122 152 L112 146 L100 164 L88 146Z" fill="#f4f6f8"/>
 <path d="M96 164 L104 164 L102 196 L100 204 L98 196Z" fill="#8f1d2c"/>
 <path d="M78 152 L62 220 L86 220 L92 176Z" fill="rgba(0,0,0,.28)"/>
 <path d="M122 152 L138 220 L114 220 L108 176Z" fill="rgba(0,0,0,.28)"/>
 <rect x="24" y="186" width="34" height="16" rx="4" fill="#101418" stroke="${u.accent}"/>
 <rect x="142" y="186" width="34" height="16" rx="4" fill="#101418" stroke="${u.accent}"/>${stripeEls}
 <rect x="128" y="206" width="42" height="12" rx="3" fill="#f4f6f8"/><text x="149" y="215" text-anchor="middle" font-size="8" font-weight="bold" fill="#111">IMAN</text>
 ${medalEls}
 <rect x="86" y="128" width="28" height="28" rx="8" fill="${skin}"/>
 <ellipse cx="100" cy="92" rx="44" ry="50" fill="${skin}"/>
 <ellipse cx="56" cy="94" rx="7" ry="11" fill="${skin}"/><ellipse cx="144" cy="94" rx="7" ry="11" fill="${skin}"/>
 ${hairPath}${beard}
 <path d="M68 80 Q79 75 90 80 M110 80 Q121 75 132 80" stroke="#241a12" stroke-width="4" fill="none" stroke-linecap="round"/>
 <ellipse cx="79" cy="92" rx="5" ry="6" fill="#1a120b"/><ellipse cx="121" cy="92" rx="5" ry="6" fill="#1a120b"/>
 <path d="M100 94 L96 108 Q100 112 105 108" stroke="rgba(0,0,0,.35)" stroke-width="3" fill="none" stroke-linecap="round"/>
 <path d="M86 120 Q100 128 114 120" stroke="#7a3b2e" stroke-width="4" fill="none" stroke-linecap="round"/>
 ${glasses}</svg>`;
}
function homeHtml(){
 const s=state(),pct=s.next?Math.min(100,Math.round((s.g.points-s.level.need)/(s.next.need-s.level.need)*100)):100;
 const insignia=s.level.stripes?"▰".repeat(s.level.stripes):"○";
 return `<div class="card avatar-home" dir="rtl">${svg(168)}
 <div class="avatar-home-tx"><small>👤 پروفایل من · Mein Profil</small>
 <h2 style="margin:2px 0"><span dir="ltr">${s.level.name}</span></h2>
 <p><b>${s.level.fa}</b> · نشان درجه <span dir="ltr" style="color:#c9a227">${insignia}</span> · یونیفرم سطح ${s.li+1}</p>
 <p>امتیاز یادگیری ${s.g.points} · 👑 ${s.g.crowns} · ⭐ ${s.g.stars} · − ${s.g.minuses} · جواب درست ${s.g.correct}</p>
 <div class="bar" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><i style="width:${pct}%"></i></div>
 <p>${s.next?`🔓 بازشدن بعدی · Nächste Stufe: <b dir="ltr">${s.next.name}</b> (${s.next.fa}) — ${s.next.need-s.g.points} امتیاز دیگر · ${pct}٪ · یونیفرم و نشان جدید`:"👑 بالاترین رتبه یادگیری باز شد · Höchste Lernstufe erreicht"}</p>
 <p>${s.medals.length?"🏅 مدال‌ها: "+s.medals.map(m=>m.fa).join(" · "):"با تاج و ستاره مدال بگیر 🏅"}</p>
 <button class="act" onclick="ProfileAvatar.open()">👤 پروفایل و تغییر ظاهر · Profil</button>${window.Missions?Missions.summaryHtml():""}</div></div>`;
}
function optBtn(kind,val,label,unlocked,need){
 const on=(kind==="uniform"?(prof.uniform||0)===val:prof[kind]===val);
 return `<button class="avatar-opt ${on?"on":""}" ${unlocked?"":"disabled"} onclick="ProfileAvatar.choose('${kind}',${JSON.stringify(val)})">${unlocked?(on?"✅ ":""):"🔒 "}${label}${unlocked?"":` (رتبه ${LEVELS[need].name})`}</button>`;
}
function open(){
 const s=state();let el=document.getElementById("avatarProfile");
 if(!el){el=document.createElement("div");el.id="avatarProfile";document.body.appendChild(el);}
 el.innerHTML=`<div class="gf-col-backdrop" role="dialog" aria-modal="true" aria-label="پروفایل آواتار">
 <div class="gf-col avatar-col" dir="rtl"><div class="gf-col-top"><b>👤 پروفایل من</b>
 <button class="gf-col-x" onclick="ProfileAvatar.close()" aria-label="بستن">✕</button></div>
 <div class="avatar-center">${svg(190)}</div>
 <p style="text-align:center"><b dir="ltr">${s.level.name}</b> · ${s.level.fa}<br>
 امتیاز ${s.g.points} · 👑 تاج ${s.g.crowns} · ⭐ ستاره ${s.g.stars} · جواب درست ${s.g.correct} · − ${s.g.minuses}<br>
 <small>رتبه‌ها فقط رتبه داخلی یادگیری داخل اپ‌اند، نه مدرک یا عنوان رسمی. سرعت نمره دانش نیست؛ اشتباه XP کم نمی‌کند و جریمه ندارد.</small></p>
 <h3>یونیفرم و درجه</h3><div class="avatar-opts">${LEVELS.map((l,i)=>optBtn("uniform",i,l.name+" · "+l.fa,i<=s.li,i)).join("")}</div>
 <h3>مدل مو</h3><div class="avatar-opts">${HAIRS.map(h=>optBtn("hair",h.id,h.fa,h.lvl<=s.li,h.lvl)).join("")}</div>
 <h3>چهره</h3><div class="avatar-opts">${FACES.map(f=>optBtn("face",f.id,f.fa,f.lvl<=s.li,f.lvl)).join("")}</div>
 <h3>رنگ پوست</h3><div class="avatar-opts">${SKINS.map((c,i)=>`<button class="avatar-skin ${(prof.skin||0)===i?"on":""}" style="background:${c}" onclick="ProfileAvatar.choose('skin',${i})" aria-label="رنگ پوست ${i+1}"></button>`).join("")}</div>
 ${window.DomainMastery?DomainMastery.html():""}${window.Missions?Missions.html():""}<h3>🏅 مدال‌ها و نشان‌ها</h3><p>${MEDALS.map(m=>`${m.test(s.g)?"🏅":"🔒"} ${m.fa}`).join(" · ")}</p>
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
  if(window.ArcadeAudio){ArcadeAudio.applauseCheer();ArcadeAudio.speakPraise("Fantastisch!");}
  let el=document.getElementById("avatarUnlock");
  if(!el){el=document.createElement("div");el.id="avatarUnlock";document.body.appendChild(el);}
  el.innerHTML=`<div class="gf-col-backdrop" role="dialog" aria-modal="true"><div class="gf-col avatar-col" dir="rtl" style="text-align:center">
   <div style="font-size:3rem">👑</div><h2>رتبه جدید باز شد!</h2>${svg(180)}
   <p><b dir="ltr">${s.level.name}</b> · ${s.level.fa}<br>یونیفرم و نشان درجه جدید گرفتی. Fantastisch! 🎉</p>
   <div class="gf-col-actions"><button onclick="document.getElementById('avatarUnlock').innerHTML=''">ادامه ▶</button>
   <button onclick="document.getElementById('avatarUnlock').innerHTML='';ProfileAvatar.open()">تغییر ظاهر</button></div>
  </div></div>`;
 }
}
window.ProfileAvatar={homeHtml,open,close,choose,svg,state,checkUnlock,LEVELS};
const origRecord=window.fbAll;
window.fbAll=function(scope,ok,fa,item,milestone,label){
 const r=origRecord(scope,ok,fa,item,milestone,label);checkUnlock();return r;};
window.AppFeedback.record=window.fbAll;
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
 if(window.Lifelines)setTimeout(()=>Lifelines.earn("law"),1700);
 if(window.ArcadeAudio){ArcadeAudio.applauseCheer();ArcadeAudio.speakPraise("Fantastisch!");}
 let el=document.getElementById("missionDone");
 if(!el){el=document.createElement("div");el.id="missionDone";document.body.appendChild(el);}
 el.innerHTML=`<div class="fb-toast ok" role="status" dir="rtl" style="position:fixed;inset-inline:14px;top:90px;z-index:95;max-width:440px;margin:auto">
  <span class="fb-toast-icon">🎖️</span><span dir="ltr">MISSION ERFÜLLT!</span>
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
  if(!st.pieces.includes(m.piece))st.pieces.push(m.piece);
  save();celebrate(m,period);
  if(window.ProfileAvatar)ProfileAvatar.checkUnlock();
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
 <p>${m.fa} · ${cur}/${m.need} · +${m.xp} XP · 🎖️ ${m.piece}</p>
 <div class="bar" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><i style="width:${pct}%"></i></div></div>`;
}
function html(){
 roll();
 const story=["🌅 Schichtbeginn · شروع شیفت: یونیفرم، کارت شناسایی و تحویل پست",
  "🚶 Kontrollgang · گشت کنترل: درها، خروجی‌ها و نقاط کور",
  "⚠️ Vorfall · حادثه: آرام‌سازی، قانون و کمک",
  "📝 Bericht · گزارش: واقعیت‌ها در Wachbuch",
  "🏁 Schichtende · پایان شیفت: تحویل پست و مدال"][Math.min(4,st.claimedDaily.length)];
 const prof=window.ProfileAvatar?ProfileAvatar.state():null;
 return `<h3>🛡️ مأموریت‌های امنیتی · Sicherheitsmissionen</h3>
 <p><b>داستان شیفت امروز · Schichtgeschichte:</b> ${story}<br>
 ${prof?`رتبه تو: <b dir="ltr">${prof.level.name}</b> · ${prof.level.fa} · یونیفرم سطح ${prof.li+1}${prof.next?` · بازشدن بعدی: <b dir="ltr">${prof.next.name}</b>`:""}`:""}</p>
 <h4>روزانه · Täglich (${st.day})</h4>${DAILY.map(m=>row(m,"daily")).join("")}
 <h4>هفتگی · Wöchentlich (${st.week})</h4>${WEEKLY.map(m=>row(m,"weekly")).join("")}
 <p>🎖️ قطعه‌های یونیفرم/مدال بازشده: ${st.pieces.length?st.pieces.join(" · "):"هنوز هیچ؛ اولین مأموریت را کامل کن"}</p>
 <p><small>XP مأموریت‌ها: ${st.bonus||0} · ساعت برلین، روزانه/هفتگی از نو شروع می‌شود.</small></p>`;
}
function summaryHtml(){
 roll();const done=st.claimedDaily.length;
 return `<p>🛡️ مأموریت روزانه · Tagesmissionen: <b>${done}/${DAILY.length}</b> کامل · هفتگی: <b>${st.claimedWeekly.length}/${WEEKLY.length}</b>
 <button class="gf-col-btn" onclick="ProfileAvatar.open()">🎯 مأموریت‌ها</button></p>`;
}
roll();
window.Missions={html,summaryHtml,bonus:()=>st.bonus||0,state:()=>JSON.parse(JSON.stringify(st)),DAILY,WEEKLY,track,
 practiceError:()=>{bump("daily","errors");bump("weekly","errors5");}};
/* Track every GameFeedback.record (games + all sections) */
if(window.GameFeedback&&!GameFeedback._missionWrapped){
 const orig=GameFeedback.record;
 GameFeedback.record=function(scope,ok,fa,opts){const r=orig(scope,ok,fa,opts);track(scope,ok,opts);return r;};
 const origMark=GameFeedback.practiceMark;
 GameFeedback.practiceMark=function(learned){origMark(learned);if(learned)window.Missions.practiceError();};
 GameFeedback._missionWrapped=true;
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
  if(window.ArcadeAudio)ArcadeAudio.ding();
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
   + "Fantastisch!". Wraps every GameFeedback.record (all sections/games). */
let streak=0;
if(window.GameFeedback&&!GameFeedback._comboWrapped){
 const orig=GameFeedback.record;
 GameFeedback.record=function(scope,ok,fa,opts){
  opts=opts||{};
  const silent=!!opts.silent;
  const r=orig(scope,ok,fa,{...opts,silent:true});
  if(ok){streak++;
   if(!silent&&window.ArcadeAudio){
    if(opts.milestone||streak===3||streak>=5&&streak%5===0){
     ArcadeAudio.applauseCheer();ArcadeAudio.speakPraise("Fantastisch!");
    }else{ArcadeAudio.ding();ArcadeAudio.praise();}
   }
   if(r&&(streak===3||streak>=5&&streak%5===0)){
    r.praise="Fantastisch!";r.label=(r.label?r.label+" · ":"")+"🔥 کمبو "+streak+" جواب درست پشت سر هم!";
    if(streak>=5&&streak%5===0&&window.Lifelines)setTimeout(()=>Lifelines.earn("fifty"),1600);
    lifelineToast(`<div class="fb-toast ok" dir="rtl"><span class="fb-toast-icon">🔥</span>
     <span dir="ltr">COMBO ×${streak} · Fantastisch!</span>
     <b>${streak} جواب درست پشت سر هم!</b><small>تشویق حضار 👏 ادامه بده</small></div>`);
   }
  }else{streak=0;
   if(!silent&&window.ArcadeAudio){ArcadeAudio.crowdOh();ArcadeAudio.speakPraise("Oh!");}}
  return r;
 };
 GameFeedback._comboWrapped=true;
 GameFeedback.combo=()=>streak;
}
})();

/* ---- Five official IHK domains mastery dashboard v60 ----
   Independent of Hokm's four suit content categories (StGB/BGB/StPO/GewO):
   Verhalten ♥ emerald, Recht ♠ navy, WiSo ♣ amber, Konzept ★ purple,
   Kundengespräch ★ purple. Persisted correct/wrong per domain. */
(function(){
const KEY="ihk-domain-mastery-v1";
const DOMAINS=[
 {id:"verhalten",sym:"♥",de:"Situationsgerechtes Verhalten und Handeln",fa:"رفتار درست در موقعیت",color:"#0d7a38"},
 {id:"recht",sym:"♠",de:"Anwendung von Rechtsgrundlagen",fa:"کاربرد قوانین",color:"#14264c"},
 {id:"konzept",sym:"★",de:"Konzepte für Schutz und Sicherheit",fa:"مفهوم‌های حفاظت و امنیت",color:"#5b2a86"},
 {id:"wiso",sym:"♣",de:"Wirtschafts- und Sozialkunde",fa:"اقتصاد و اجتماع",color:"#b7791f"},
 {id:"kunde",sym:"★",de:"Sicherheitsorientiertes Kundengespräch",fa:"گفت‌وگوی امنیتی با مشتری",color:"#5b2a86"}];
let dm={};try{dm=JSON.parse(localStorage.getItem(KEY)||"{}");}catch(e){}
DOMAINS.forEach(d=>{dm[d.id]=dm[d.id]||{correct:0,wrong:0};});
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(dm));}catch(e){}};
function domainFor(scope,opts){
 const g=((opts&&opts.item&&opts.item.game)||"")+" "+scope;
 if(/kunde|kundengespr|negot|مذاکره|مشتری/i.test(g))return"kunde";
 if(/wiso|wirtschaft|sozial|netto|brutto/i.test(g))return"wiso";
 if(/konzept|business|technik|katalog/i.test(g))return"konzept";
 if(/legal|recht|stgb|bgb|stpo|gewo|hokm|kriminal|academy/i.test(g))return"recht";
 if(/verhalten|umgang|deeskal/i.test(g))return"verhalten";
 return null; /* general practice: vocab/micro/loop/atomic/trap/games/nard/modules/muster/dozenten */
}
function html(){
 return `<h3>📊 تسلط پنج حوزه رسمی IHK · Prüfungsbereiche</h3>
 <p><small>چهار خال حکم فقط دسته‌بندی محتوایی کارت‌هاست؛ این داشبورد پنج حوزه رسمی امتحان را جدا نشان می‌دهد. سرعت در نمره دانش حساب نمی‌شود و اشتباه XP کم نمی‌کند.</small></p>`+
 DOMAINS.map(d=>{const x=dm[d.id],n=x.correct+x.wrong,pct=n?Math.round(x.correct/n*100):0;
  return `<div class="mission-row"><b style="color:${d.color}">${d.sym} <span dir="ltr">${d.de}</span></b>
  <p>${d.fa} · تسلط ${pct}٪ · ✅ ${x.correct} · ❌ ${x.wrong}${n?"":" · هنوز تمرینی ثبت نشده"}</p>
  <div class="bar" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><i style="width:${pct}%;background:${d.color}"></i></div></div>`;}).join("");
}
window.DomainMastery={html,state:()=>JSON.parse(JSON.stringify(dm)),DOMAINS};
if(window.GameFeedback&&!GameFeedback._domainWrapped){
 const orig=GameFeedback.record;
 GameFeedback.record=function(scope,ok,fa,opts){
  const r=orig(scope,ok,fa,opts);
  const d=domainFor(scope,opts);
  if(d){dm[d][ok?"correct":"wrong"]++;save();}
  return r;
 };
 GameFeedback._domainWrapped=true;
}
})();
