"use strict";
/* Security Academy v21 — optimized cinematic 3D (CSS 3D + lightweight canvas), no external assets */
const AKEY="security-academy-v20";
let astate=JSON.parse(localStorage.getItem(AKEY)||"{}");
astate.answers=astate.answers||{}; astate.vocab=astate.vocab||{}; astate.exams=astate.exams||[];
const asave=()=>localStorage.setItem(AKEY,JSON.stringify(astate));
const AVOCAB=[
["die Zutrittskontrolle","کنترل ورود","Ich prüfe Ausweis und Zutrittsberechtigung.","Recht/Kommunikation"],
["das Hausrecht","حق صاحب محل","Der Hausrechtsinhaber kann ein Hausverbot aussprechen.","Recht"],
["die Deeskalation","تنش‌زدایی","Ruhige Stimme und Abstand senken die Eskalation.","Umgang"],
["die Gefahrenabwehr","دفع خطر","Eigenschutz und Hilfe alarmieren gehören zur Gefahrenabwehr.","Sicherheit"],
["die Unfallverhütung","پیشگیری از حادثه","Freie Rettungswege dienen der Unfallverhütung.","Arbeitsschutz"],
["der Datenschutz","حفاظت داده","Personendaten nur zweckgebunden verarbeiten.","DSGVO"],
["die Einsatzplanung","برنامه‌ریزی عملیات","Dienstplan, Funk und Kontrollgänge werden geplant.","Management"],
["die Beweissicherung","حفظ مدرک","Video und Spuren für die Polizei sichern.","Recht"],
["die Verhältnismäßigkeit","تناسب اقدام","Die Maßnahme muss geeignet und erforderlich sein.","Recht"],
["der Sicherheitsabstand","فاصله ایمن","Ich halte 1,5 bis 2 Meter Abstand.","Umgang"]];
const ALAW=[
["§34a GewO","مجوز و وظایف نگهبانی","Bewachung fremden Lebens/Eigentums; Zuverlässigkeit, Sachkunde/Unterrichtung je nach Tätigkeit. Kein Hoheitsrecht."],
["BewachV","آیین‌نامه نگهبانی","Dienstausweis, Dienstanweisung, Aufzeichnungen und Pflichten des Bewachungsgewerbes."],
["BGB §§855/859/227-229","تصرف و دفاع مدنی","Besitzdiener, Besitzwehr, Notwehr, defensiver/aggressiver Notstand und Selbsthilfe nur in engen Grenzen."],
["StGB §§32/34","دفاع و اضطرار","Notwehr gegen gegenwärtigen rechtswidrigen Angriff; rechtfertigender Notstand bei Abwägung."],
["StGB Delikte","جرم‌ها","Diebstahl §242, Unterschlagung §246, Betrug §263, Hausfriedensbruch §123, Sachbeschädigung §303, Nötigung §240."],
["StPO §127","بازداشت موقت","Nur auf frischer Tat, Identität unbekannt oder Fluchtverdacht; unverzüglich Polizei."],
["DSGVO","داده شخصی","Rechtsgrundlage, Zweckbindung, Datensparsamkeit, Video nur mit Hinweisen und Löschfristen."],
["Arbeitsschutz/Brandschutz","ایمنی و آتش","Rettungswege frei, Erste Hilfe 112, Unfallanzeige §193 SGB VII bei über 3 Tagen, TOP-Prävention."]];
const AQUIZ=[
{topic:"Recht",q:"Ein Dieb wird auf frischer Tat ertappt, Identität unbekannt. Was gilt?",o:["§127 Abs.1 StPO, Polizei rufen","Tasche durchsuchen","Geld als Pfand behalten"],a:0,why:"Vorläufige Festnahme nur unter §127 StPO; keine Durchsuchung ohne Einwilligung."},
{topic:"Umgang",q:"Beste erste Reaktion bei aggressivem Besucher?",o:["Nah herantreten und befehlen","Abstand, offene Haltung, Ich-Botschaft","Sofort anfassen"],a:1,why:"Deeskalation: Abstand, ruhige Stimme, aktives Zuhören."},
{topic:"Arbeitsschutz",q:"Arbeitsunfall, 6 Tage arbeitsunfähig. Pflicht?",o:["Verschweigen","Unfallanzeige §193 SGB VII + Verbandbuch","Nur mündlich"],a:1,why:"Über 3 Kalendertage: Unfallanzeige an Berufsgenossenschaft."},
{topic:"DSGVO",q:"Besucherliste mit Ausweisdaten darf…",o:["öffentlich ausgehängt werden","nur zweckgebunden und geschützt genutzt werden","an alle gesendet werden"],a:1,why:"Zweckbindung und Datensparsamkeit."},
{topic:"Recht",q:"Geliehenes Laptop wird behalten und verkauft. Delikt?",o:["Diebstahl §242","Unterschlagung §246","Raub §249"],a:1,why:"Sache war bereits anvertraut/im Gewahrsam: Unterschlagung."},
{topic:"Brandschutz",q:"Feueralarm, Rauch im Flur. Zuerst?",o:["Aufzug nehmen","Personen warnen, 112, Rettungswege nutzen","Video löschen"],a:1,why:"Leben schützen, alarmieren, keine Aufzüge."},
{topic:"Umgang",q:"4-Ohren-Modell: „Sie sind zu langsam!“ kann sein…",o:["nur Sachinhalt","Selbstoffenbarung: Angst vor Termin","keine Botschaft"],a:1,why:"Gefühl/Bedarf hinter dem Vorwurf hören."},
{topic:"Recht",q:"Notwehr §32 setzt voraus…",o:["vergangenen Angriff rächen","gegenwärtigen rechtswidrigen Angriff","Beleidigung allein immer"],a:1,why:"Gegenwärtig, rechtswidrig, erforderlich."},
{topic:"Vocabulary",q:"„Beweissicherung“ bedeutet…",o:["Spuren/Video sichern","Bericht löschen","Zeugen weg schicken"],a:0,why:"Beweise unverändert für Polizei sichern."},
{topic:"Management",q:"TOP-Prävention P bedeutet…",o:["Personenbezogen: Schulung/PSA","Polizei ersetzen","Papier vernichten"],a:0,why:"Technisch, Organisatorisch, Personenbezogen."}];
let aquiz=null,atimer=null;
function aWeak(){const s={};AQUIZ.forEach((q,i)=>{s[q.topic]=s[q.topic]||{ok:0,n:0};if(astate.answers[i]!=null){s[q.topic].n++;if(astate.answers[i]===q.a)s[q.topic].ok++;}});return Object.entries(s).sort((x,y)=>((x[1].n?x[1].ok/x[1].n:0)-(y[1].n?y[1].ok/y[1].n:0)));}
function aHead(t){return gameHead("🏛 Security Academy · "+t)+`<div class="academy-nav"><button onclick="missionHome()">⭐ Mission 01 Streifendienst</button><button onclick="openAcademy()">Academy</button><button onclick="academyVocab()">Vocabulary</button><button onclick="academyLaw()">Law</button><button onclick="academyScenarios()">Missions</button><button onclick="academyExam(false)">Exam</button><button onclick="academyInstructor()">Instructor</button><button onclick="academyPerformance()">Performance</button></div>`;}
function academyCanvas(){const c=document.getElementById("a3d");if(!c)return;const x=c.getContext("2d");let t=0;const draw=()=>{if(!document.body.contains(c))return;t+=.012;const w=c.width=c.clientWidth*2,h=c.height=360;x.fillStyle="#050914";x.fillRect(0,0,w,h);const cx=w/2+Math.sin(t)*35,cy=h/2+Math.cos(t*.7)*12;for(let i=0;i<14;i++){const z=i/14,s=.12+z*.95;x.strokeStyle=`rgba(255,213,74,${.12+z*.65})`;x.lineWidth=2+z*3;x.strokeRect(cx-w*.46*s,cy-h*.42*s,w*.92*s,h*.84*s);}for(let i=-4;i<=4;i++){x.strokeStyle="rgba(90,180,255,.45)";x.beginPath();x.moveTo(cx+i*w*.035,cy);x.lineTo(cx+i*w*.16,h);x.stroke();x.beginPath();x.moveTo(cx+i*w*.035,cy);x.lineTo(cx+i*w*.16,0);x.stroke();}x.fillStyle="#ffd54a";x.font="700 28px monospace";x.fillText("RHEIN-TOWER · 3D LEITSTELLE",24,42);requestAnimationFrame(draw);};draw();}
function openAcademy(){const weak=aWeak()[0];document.getElementById("gameWrap").innerHTML=aHead("Cinematic 3D")+
`<section class="academy3d"><canvas id="a3d"></canvas><div class="academy-char left">🦺<b>Herr Schneider</b><small>Instructor</small></div><div class="academy-char right">⚖️<b>Frau Weber</b><small>Recht</small></div><div class="academy-title"><b>SECURITY ACADEMY</b><span>Realistic Optimized 3D · IHK Schriftliche Prüfung</span><small>مأموریت آموزشی، نه تیراندازی: قانون، واژگان، تصمیم و نوشتن.</small></div></section>
<p class="gsub">ضعیف‌ترین موضوع فعلی: <b>${weak?weak[0]:"—"}</b> · سیستم تطبیقی تمرین بعدی را بر اساس پاسخ‌ها انتخاب می‌کند.</p>
<div class="academy-grid">
<button onclick="academyVocab()"><b>01 ACADEMY</b><span>Vocabulary · Fachbegriffe</span></button>
<button onclick="academyScenarios()"><b>02 MISSIONS</b><span>Shopping · Industrie · Bahnhof · Event</span></button>
<button onclick="academyLaw()"><b>03 LAW SIMULATOR</b><span>StGB · StPO · BGB · GewO · DSGVO</span></button>
<button onclick="academyExam(false)"><b>04 EXAM CENTER</b><span>Case Studies · Mock IHK</span></button>
<button onclick="academyInstructor()"><b>05 AI INSTRUCTOR</b><span>Deutsch sprechen · فارسی توضیح</span></button>
<button onclick="academyPerformance()"><b>06 PERFORMANCE</b><span>Weak Topics · Readiness</span></button></div>
<button class="gbtn" onclick="missionHome()">⭐ MISSION 01 · STREIFENDIENST · نوشتن آزاد و تصحیح هوشمند</button><button class="gbtn" onclick="academyExam(true)">🎯 تمرین تطبیقی موضوع ضعیف</button> <button class="gghost" onclick="renderGameHome()">برگشت به نقشه داستان</button>`;
academyCanvas();document.getElementById("gameOverlay").scrollTop=0;}
function academyVocab(){document.getElementById("gameWrap").innerHTML=aHead("Vocabulary")+AVOCAB.map((v,i)=>`<div class="academy-card"><b dir="ltr">${v[0]}</b><span>${v[1]} · ${v[3]}</span><p dir="ltr">${v[2]}</p><button class="gghost" onclick="speakText('${v[0]}. ${v[2]}')">🔊 Deutsch</button><button class="gbtn" onclick="astate.vocab[${i}]=true;asave();academyVocab()">${astate.vocab[i]?"✓ بلدم":"یاد گرفتم"}</button></div>`).join("");}
function academyLaw(){document.getElementById("gameWrap").innerHTML=aHead("Law Simulator")+ALAW.map(l=>`<div class="academy-card"><b dir="ltr">${l[0]}</b><span>${l[1]}</span><p dir="ltr">${l[2]}</p><button class="gghost" onclick="speakText('${l[0]}')">🔊</button></div>`).join("")+`<p class="gsub">آموزش ساده‌شده است؛ متن رسمی قانون ملاک نهایی است.</p>`;}
function academyScenarios(){document.getElementById("gameWrap").innerHTML=aHead("Realistic Missions")+`<p class="gsub">۱۵ مأموریت داستانی با عکس واقعی، تنش، اعتماد/ترس و نوشتن امتحان.</p>`+GLEVELS.map((l,i)=>`<button class="storynode" onclick="startLevel(${i})"><img src="${l.img}"><span class="storynum">${i+1}</span><span class="storytx"><b>${l.titleDe}</b><small>${l.titleFa}</small></span><span class="storybadge">▶ Mission</span></button>`).join("");}
function academyExam(adaptive){clearInterval(atimer);const weak=aWeak()[0]?.[0];aquiz={i:0,score:0,sec:600,qs:adaptive?AQUIZ.map((q,i)=>[q,i]).filter(x=>x[0].topic===weak).concat(AQUIZ.map((q,i)=>[q,i]).filter(x=>x[0].topic!==weak)).slice(0,10):AQUIZ.map((q,i)=>[q,i])};renderAQuiz();atimer=setInterval(()=>{aquiz.sec--;const e=document.getElementById("atime");if(e)e.textContent=Math.floor(aquiz.sec/60)+":"+String(aquiz.sec%60).padStart(2,"0");if(aquiz.sec<=0)finishAQuiz();},1000);}
function renderAQuiz(){const [q,idx]=aquiz.qs[aquiz.i];document.getElementById("gameWrap").innerHTML=aHead("Written Exam")+`<p class="gsub">سؤال ${aquiz.i+1}/${aquiz.qs.length} · ${q.topic} · ⏱ <b id="atime">10:00</b> · امتیاز ${aquiz.score}</p><div class="academy-card"><b dir="ltr">${q.q}</b>${q.o.map((o,i)=>`<button class="option-btn" dir="ltr" onclick="answerAQuiz(${idx},${i})">${o}</button>`).join("")}</div>`;}
function answerAQuiz(idx,choice){const q=AQUIZ[idx];astate.answers[idx]=choice;asave();if(choice===q.a)aquiz.score+=10;document.getElementById("gameWrap").innerHTML=aHead("Instructor Feedback")+`<div class="academy-card"><b>${choice===q.a?"✅ درست":"❌ غلط"}</b><p dir="ltr">${q.why}</p><button class="gbtn" onclick="nextAQuiz()">بعدی ▶</button></div>`;}
function nextAQuiz(){aquiz.i++;if(aquiz.i<aquiz.qs.length)renderAQuiz();else finishAQuiz();}
function finishAQuiz(){clearInterval(atimer);astate.exams.push({date:new Date().toISOString(),score:aquiz.score});asave();document.getElementById("gameWrap").innerHTML=aHead("Exam Result")+`<div class="academy-card"><b>Mock IHK: ${aquiz.score}/100</b><p>ضعیف‌ترین موضوع: ${aWeak()[0][0]}</p><button class="gbtn" onclick="academyExam(true)">تمرین تطبیقی</button><button class="gghost" onclick="academyPerformance()">Performance</button></div>`;}
function academyInstructor(){const weak=aWeak()[0];document.getElementById("gameWrap").innerHTML=aHead("AI Instructor")+`<section class="academy3d small"><canvas id="a3d"></canvas><div class="academy-char left">🦺<b>Herr Schneider</b><small>Deutsch · فارسی</small></div></section><div class="academy-card"><b dir="ltr">Guten Tag. Heute trainieren wir ${weak?weak[0]:"Recht"}. Eigenschutz geht vor, dann Recht, Maßnahmen, Dokumentation und TOP.</b><p>امروز موضوع ضعیف تو را تمرین می‌کنیم: اول حفاظت خود، بعد قانون، اقدام، ثبت و پیشگیری.</p><button class="gbtn" onclick="speakText('Guten Tag. Heute trainieren wir ${weak?weak[0]:"Recht"}. Eigenschutz geht vor.')">🔊 صدای مربی آلمانی</button><button class="gghost" onclick="academyExam(true)">شروع تمرین تطبیقی</button></div>`;academyCanvas();}
function academyPerformance(){const rows=aWeak().map(([t,s])=>`<div class="skillrow"><span>${t}</span><div class="skillbar"><div style="width:${s.n?s.ok/s.n*100:0}%;background:#ffd54a"></div></div><b>${s.ok}/${s.n}</b></div>`).join("");const readiness=Math.round((Object.keys(astate.vocab).length/AVOCAB.length*30)+(astate.exams.at(-1)?.score||0)*.7);document.getElementById("gameWrap").innerHTML=aHead("Performance")+`<div class="academy-card"><b>Exam Readiness: ${readiness}%</b><p>واژگان ${Object.keys(astate.vocab).length}/${AVOCAB.length} · آزمون‌ها ${astate.exams.length}</p>${rows}<button class="gbtn" onclick="academyExam(true)">تمرین موضوع ضعیف</button></div>`;}
function speakText(t){try{const u=new SpeechSynthesisUtterance(t);u.lang="de-DE";u.rate=.92;speechSynthesis.cancel();speechSynthesis.speak(u);}catch(e){}}
window.openAcademy=openAcademy;window.academyVocab=academyVocab;window.academyLaw=academyLaw;window.academyScenarios=academyScenarios;window.academyExam=academyExam;window.answerAQuiz=answerAQuiz;window.nextAQuiz=nextAQuiz;window.academyInstructor=academyInstructor;window.academyPerformance=academyPerformance;window.speakText=speakText;window.astate=astate;window.asave=asave;

/* Mission 01 Streifendienst v21 — core scenario, free German writing, intelligent correction */
astate.mission=astate.mission||{xp:0,best:0,attempts:0,medals:{}};
const MRANKS=[[0,"Sicherheitsanwärter"],[80,"Sicherheitsmitarbeiter"],[160,"Senior Sicherheitsmitarbeiter"],[260,"Einsatzleiter"],[380,"Sicherheitsinspektor"],[520,"Chief Security Officer"]];
const MDIFF=["1 واژگان و قانون","2 انتخاب پاسخ","3 مکالمه","4 نوشتن آزاد آلمانی","5 چند مشکل هم‌زمان","6 آزمون زمان‌دار IHK"];
let mdiff=4,mtimer=null,msec=0;
function mRank(){let r=MRANKS[0][1];MRANKS.forEach(x=>{if(astate.mission.xp>=x[0])r=x[1]});return r;}
function missionHome(){clearInterval(mtimer);document.getElementById("gameWrap").innerHTML=aHead("Mission 01 · Streifendienst")+
`<section class="mission-hero"><img src="assets/theft.webp" alt="Streifendienst"><div><span>● CORE MISSION · 21:40 · Einkaufszentrum</span><h2>MISSION 01 – STREIFENDIENST</h2><p>تو افسر امنیتی گشت هستی؛ اتهام دزدی گوشی، انکار متهم و خطر درگیری.</p><b>درجه: ${mRank()} · XP ${astate.mission.xp} · بهترین ${astate.mission.best}/100</b></div></section>
<div class="academy-card"><b>سطح سختی را انتخاب کن</b><div class="diffgrid">${MDIFF.map((d,i)=>`<button class="${mdiff===i+1?'active':''}" onclick="mdiff=${i+1};missionHome()">${d}</button>`).join("")}</div>
<p>درجه و مدال فقط داخل بازی‌اند، نه مدرک رسمی IHK.</p><button class="gbtn" onclick="startMission()">▶ شروع مأموریت</button></div>
<div class="academy-card"><b>مدال‌ها</b><p>${["Rechtsexperte","Kommunikation","Gefahrenerkennung","Einsatzmanagement","Prüfungsspezialist"].map(m=>`${astate.mission.medals[m]?"🏅":"○"} ${m}`).join(" · ")}</p></div>`;}
function startMission(){msec=mdiff===6?600:0;clearInterval(mtimer);if(msec)mtimer=setInterval(()=>{msec--;const e=document.getElementById("mtime");if(e)e.textContent=Math.floor(msec/60)+":"+String(msec%60).padStart(2,"0");if(msec<=0)evaluateMission();},1000);
const hints=mdiff<=3?`<div class="mission-hints"><b>کلیدواژه‌ها:</b> Eigenschutz · Sicherheitsabstand · beide anhören · Zeugen · §242 StGB · §127 Abs. 1 StPO nur bei frischer Tat + Identität unbekannt/Flucht · keine Durchsuchung · Polizei 110 · Wachbuch</div>`:"";
const extra=mdiff>=5?`<p class="mission-alert">⚠ هم‌زمان: جمعیت جمع شده، Person B می‌خواهد فرار کند و دوربین ورودی قطع است.</p>`:"";
document.getElementById("gameWrap").innerHTML=aHead("Mission 01 · Streifendienst")+
`<section class="mission-hero small"><img src="assets/theft.webp"><div><span>STREIFENDIENST · 21:40</span><h2>„Er hat mein Handy gestohlen!“</h2><p>Person B: „Das stimmt überhaupt nicht! Ich habe nichts gestohlen!“</p>${msec?`<b>⏱ <span id="mtime">10:00</span></b>`:""}</div></section>
<div class="academy-card"><b>Deine Aufgabe</b><p>شرایط را ارزیابی کن، با هر دو صحبت کن، خطر و قانون را تشخیص بده و تصمیم حرفه‌ای بگیر. پاسخ را آزادانه به آلمانی بنویس.</p>
<button class="gghost" onclick="speakText('Dieser Mann hat mein Handy gestohlen. Halten Sie ihn sofort fest. Das stimmt überhaupt nicht. Ich habe nichts gestohlen.')">🔊 شنیدن دیالوگ آلمانی</button>${extra}${hints}
<textarea id="missionText" dir="ltr" rows="9" placeholder="Ich halte Sicherheitsabstand, höre beide Personen getrennt an und prüfe Zeugen und Video..."></textarea>
<p id="missionCount">0 Wörter</p><button class="gbtn" onclick="evaluateMission()">✅ ثبت و تصحیح هوشمند</button></div>`;
const ta=document.getElementById("missionText");ta.oninput=()=>document.getElementById("missionCount").textContent=(ta.value.trim()?ta.value.trim().split(/\s+/).length:0)+" Wörter";}
function evaluateMission(){clearInterval(mtimer);const ta=document.getElementById("missionText");if(!ta)return;const raw=ta.value,t=raw.toLowerCase();
const groups=[
["Rechtsgrundlage",18,["242","diebstahl","stgb","verdacht"]],
["Hausrecht",12,["hausrecht","hausverbot","besitzdiener","855"]],
["Jedermann-Festnahme §127 StPO",20,["127","frischer tat","identität","flucht","polizei"]],
["Verhältnismäßigkeit",15,["verhältnismäßig","eigenschutz","abstand","keine durchsuchung","nicht durchsuch"]],
["Kommunikation",15,["beide","anhören","ruhig","ich-botschaft","deeskal"]],
["Gefahreneinschätzung",10,["gefahr","zeugen","video","beweise","sichern"]],
["Dokumentation",10,["wachbuch","dokument","bericht","110"]]];
let score=0,rows=[],missing=[];
groups.forEach(g=>{const hit=g[2].filter(k=>t.includes(k)).length;const pts=Math.round(g[1]*Math.min(1,hit/2));score+=pts;rows.push(`<div class="skillrow"><span>${g[0]}</span><div class="skillbar"><div style="width:${pts/g[1]*100}%;background:#ffd54a"></div></div><b>${pts}/${g[1]}</b></div>`);if(pts<g[1])missing.push(g[0]);});
const warnings=[];
if(/sofort festnehmen|sofort festhalten/.test(t)&&!/127|frischer tat|identität|flucht/.test(t))warnings.push("صرف اتهام Person A برای بازداشت کافی نیست؛ شرایط §127 StPO را بررسی کن.");
if(/durchsuch|tasche öffnen|handy wegnehmen|einsperren|schlagen|pfefferspray/.test(t))warnings.push("تفتیش، گرفتن گوشی، حبس یا خشونت بدون مبنای قانونی ممنوع/نامتناسب است؛ نگهبان Hoheitsrecht ندارد.");
if(!/[.!?]/.test(raw))warnings.push("گرامر/نگارش: جمله‌های کامل با نقطه بنویس.");
if(!/\bich\b/i.test(raw))warnings.push("در پاسخ امتحان از Ich-Form استفاده کن: Ich halte…, Ich höre…, Ich rufe…");
if(raw.trim().split(/\s+/).length<45)warnings.push("پاسخ کوتاه است؛ ترتیب اقدام‌ها را کامل‌تر بنویس.");
score=Math.max(0,Math.min(100,score-warnings.length*3));
const skills=[["Fachwissen",score],["Rechtssicherheit",Math.round(score*.95)],["Kommunikation",t.includes("ruhig")||t.includes("anhören")?Math.min(100,score+8):Math.max(0,score-12)],["Situationsbeurteilung",t.includes("zeugen")||t.includes("video")?Math.min(100,score+5):Math.max(0,score-10)],["Entscheidungsfähigkeit",score]];
astate.mission.attempts++;astate.mission.best=Math.max(astate.mission.best,score);astate.mission.xp+=score;
if(score>=75)astate.mission.medals["Rechtsexperte"]=true;if(skills[2][1]>=75)astate.mission.medals["Kommunikation"]=true;if(skills[3][1]>=75)astate.mission.medals["Gefahrenerkennung"]=true;if(score>=85)astate.mission.medals["Einsatzmanagement"]=true;if(score>=92)astate.mission.medals["Prüfungsspezialist"]=true;asave();
document.getElementById("gameWrap").innerHTML=aHead("Mission Result")+
`<div class="academy-card"><b>Mission 01: ${score}/100 · ${mRank()}</b><p>XP جدید: ${astate.mission.xp} · تلاش ${astate.mission.attempts}</p>${rows}
<h3>مهارت‌ها</h3>${skills.map(s=>`<div class="skillrow"><span>${s[0]}</span><div class="skillbar"><div style="width:${s[1]}%;background:#35d07f"></div></div><b>${s[1]}</b></div>`).join("")}
${warnings.length?`<div class="mission-alert"><b>تصحیح مربی:</b><br>${warnings.join("<br>")}</div>`:"<p>✅ خطای خطرناک حقوقی دیده نشد.</p>"}
<p><b>جاافتاده:</b> ${missing.join(" · ")||"هیچ‌کدام"}</p>
<details open><summary>پاسخ مدل IHK</summary><p dir="ltr">Ich halte Eigenschutz und Sicherheitsabstand ein, trenne die Personen räumlich und höre beide ruhig und getrennt an. Ich prüfe Zeugen, Video und Beweise. Es besteht nur ein Verdacht auf Diebstahl nach §242 StGB. Eine vorläufige Festnahme nach §127 Abs. 1 StPO ist nur bei frischer Tat und unbekannter Identität oder Fluchtverdacht zulässig. Ich durchsuche niemanden, rufe bei Bedarf die Polizei (110), informiere den Einsatzleiter und dokumentiere alles im Wachbuch. Das Hausrecht übe ich nur im Auftrag des Hausrechtsinhabers verhältnismäßig aus.</p></details>
<button class="gbtn" onclick="missionHome()">مأموریت و درجه‌ها</button><button class="gghost" onclick="startMission()">تکرار مأموریت</button></div>`;}
function openMission(){openGame();missionHome();}
window.openMission=openMission;window.missionHome=missionHome;window.startMission=startMission;window.evaluateMission=evaluateMission;
