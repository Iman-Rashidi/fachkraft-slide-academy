"use strict";
/* Security Academy v30 — optimized cinematic 3D (CSS 3D + lightweight canvas), no external assets */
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
function aHead(t){return gameHead("🏛 Security Academy · "+t)+`<div class="academy-nav"><button onclick="missionHome()">⭐ Mission 01 Streifendienst</button><button onclick="krimHome()">🔎 Kriminalanalyse</button><button onclick="bizHome()">💼 Business Simulator</button><button onclick="catalogHome()">📖 Katalog & Preise</button><button onclick="technikHome()">🛠 Technik & Konzept</button><button onclick="wisoHome()">📚 WiSo Dual</button><button onclick="openAcademy()">Academy</button><button onclick="academyVocab()">Vocabulary</button><button onclick="academyLaw()">Law</button><button onclick="academyScenarios()">Missions</button><button onclick="academyExam(false)">Exam</button><button onclick="academyInstructor()">Instructor</button><button onclick="academyPerformance()">Performance</button></div>`;}
function academyCanvas(){const c=document.getElementById("a3d");if(!c)return;const x=c.getContext("2d");let t=0;const draw=()=>{if(!document.body.contains(c))return;t+=.012;const w=c.width=c.clientWidth*2,h=c.height=360;x.fillStyle="#050914";x.fillRect(0,0,w,h);const cx=w/2+Math.sin(t)*35,cy=h/2+Math.cos(t*.7)*12;for(let i=0;i<14;i++){const z=i/14,s=.12+z*.95;x.strokeStyle=`rgba(255,213,74,${.12+z*.65})`;x.lineWidth=2+z*3;x.strokeRect(cx-w*.46*s,cy-h*.42*s,w*.92*s,h*.84*s);}for(let i=-4;i<=4;i++){x.strokeStyle="rgba(90,180,255,.45)";x.beginPath();x.moveTo(cx+i*w*.035,cy);x.lineTo(cx+i*w*.16,h);x.stroke();x.beginPath();x.moveTo(cx+i*w*.035,cy);x.lineTo(cx+i*w*.16,0);x.stroke();}x.fillStyle="#ffd54a";x.font="700 28px monospace";x.fillText("RHEIN-TOWER · 3D LEITSTELLE",24,42);requestAnimationFrame(draw);};draw();}
function openAcademy(){const weak=aWeak()[0];document.getElementById("gameWrap").innerHTML=aHead("Cinematic 3D")+
`<section class="academy3d"><canvas id="a3d"></canvas><div class="academy-char left"><img class="academy-portrait officer" src="assets/customer-needs.webp" alt="Herr Schneider, Sicherheitsberater"><b>Herr Schneider</b><small>Instructor</small></div><div class="academy-char right"><img class="academy-portrait customer" src="assets/customer-greeting.webp" alt="Frau Weber, Recht"><b>Frau Weber</b><small>Recht</small></div><div class="academy-title"><b>SECURITY ACADEMY</b><span>Realistic Optimized 3D · IHK Schriftliche Prüfung</span><small>مأموریت آموزشی، نه تیراندازی: قانون، واژگان، تصمیم و نوشتن.</small></div></section>
<p class="gsub">ضعیف‌ترین موضوع فعلی: <b>${weak?weak[0]:"—"}</b> · سیستم تطبیقی تمرین بعدی را بر اساس پاسخ‌ها انتخاب می‌کند.</p>
<div class="academy-grid">
<button onclick="academyVocab()"><b>01 ACADEMY</b><span>Vocabulary · Fachbegriffe</span></button>
<button onclick="academyScenarios()"><b>02 MISSIONS</b><span>Shopping · Industrie · Bahnhof · Event</span></button>
<button onclick="academyLaw()"><b>03 LAW SIMULATOR</b><span>StGB · StPO · BGB · GewO · DSGVO</span></button>
<button onclick="academyExam(false)"><b>04 EXAM CENTER</b><span>Case Studies · Mock IHK</span></button>
<button onclick="academyInstructor()"><b>05 AI INSTRUCTOR</b><span>Deutsch sprechen · فارسی توضیح</span></button>
<button onclick="academyPerformance()"><b>06 PERFORMANCE</b><span>Weak Topics · Readiness</span></button></div>
<button class="gbtn" onclick="missionHome()">⭐ MISSION 01 · STREIFENDIENST · نوشتن آزاد و تصحیح هوشمند</button><button class="gbtn" onclick="krimHome()">🔎 KRIMINALANALYSE ACADEMY · ۳ مأموریت تحلیل جرم</button><button class="gbtn" onclick="bizHome()">💼 SECURITY BUSINESS SIMULATOR · Objektschutz · Veranstaltung · Verkauf · Angebot/Rechnung</button><button class="gbtn" onclick="catalogHome()">📖 EXAKTER KATALOG · چند نیرو؟ چند دوربین؟ تجهیزات و قیمت برای مشتری</button><button class="gbtn" onclick="technikHome()">🛠 TECHNIK & KONZEPT · Kamera · Schranke · ÜMA/EMA · Schlösser · Zaun · Zutritt · Personal</button><button class="gbtn" onclick="wisoHome()">📚 WiSo DUAL · ۲۱ موضوع · سؤال بسته + پاسخ باز آلمانی · آزمون ۶۰ دقیقه‌ای</button><button class="gbtn" onclick="academyExam(true)">🎯 تمرین تطبیقی موضوع ضعیف</button> <button class="gghost" onclick="renderGameHome()">برگشت به نقشه داستان</button>`;
academyCanvas();document.getElementById("gameOverlay").scrollTop=0;}
function academyVocab(){document.getElementById("gameWrap").innerHTML=aHead("Vocabulary")+AVOCAB.map((v,i)=>`<div class="academy-card"><b dir="ltr">${v[0]}</b><span>${v[1]} · ${v[3]}</span><p dir="ltr">${v[2]}</p><button class="gghost" onclick="speakText('${v[0]}. ${v[2]}')">🔊 Deutsch</button><button class="gbtn" onclick="astate.vocab[${i}]=true;asave();academyVocab()">${astate.vocab[i]?"✓ بلدم":"یاد گرفتم"}</button></div>`).join("");}
function academyLaw(){document.getElementById("gameWrap").innerHTML=aHead("Law Simulator")+ALAW.map(l=>`<div class="academy-card"><b dir="ltr">${l[0]}</b><span>${l[1]}</span><p dir="ltr">${l[2]}</p><button class="gghost" onclick="speakText('${l[0]}')">🔊</button></div>`).join("")+`<p class="gsub">آموزش ساده‌شده است؛ متن رسمی قانون ملاک نهایی است.</p>`;}
function academyScenarios(){document.getElementById("gameWrap").innerHTML=aHead("Realistic Missions")+`<p class="gsub">۱۵ مأموریت داستانی با عکس واقعی، تنش، اعتماد/ترس و نوشتن امتحان.</p>`+GLEVELS.map((l,i)=>`<button class="storynode" onclick="startLevel(${i})"><img src="${l.img}"><span class="storynum">${i+1}</span><span class="storytx"><b>${l.titleDe}</b><small>${l.titleFa}</small></span><span class="storybadge">▶ Mission</span></button>`).join("");}
function academyExam(adaptive){clearInterval(atimer);const weak=aWeak()[0]?.[0];aquiz={i:0,score:0,sec:600,qs:adaptive?AQUIZ.map((q,i)=>[q,i]).filter(x=>x[0].topic===weak).concat(AQUIZ.map((q,i)=>[q,i]).filter(x=>x[0].topic!==weak)).slice(0,10):AQUIZ.map((q,i)=>[q,i])};renderAQuiz();atimer=setInterval(()=>{aquiz.sec--;const e=document.getElementById("atime");if(e)e.textContent=Math.floor(aquiz.sec/60)+":"+String(aquiz.sec%60).padStart(2,"0");if(aquiz.sec<=0)finishAQuiz();},1000);}
function renderAQuiz(){const [q,idx]=aquiz.qs[aquiz.i];document.getElementById("gameWrap").innerHTML=aHead("Written Exam")+`<p class="gsub">سؤال ${aquiz.i+1}/${aquiz.qs.length} · ${q.topic} · ⏱ <b id="atime">10:00</b> · امتیاز ${aquiz.score}</p><div class="academy-card"><b dir="ltr">${q.q}</b>${q.o.map((o,i)=>`<button class="option-btn" dir="ltr" onclick="answerAQuiz(${idx},${i})">${o}</button>`).join("")}</div>`;}
function answerAQuiz(idx,choice){const q=AQUIZ[idx];astate.answers[idx]=choice;asave();if(choice===q.a)aquiz.score+=10;document.getElementById("gameWrap").innerHTML=aHead("Instructor Feedback")+`<div class="academy-card"><b>${choice===q.a?"✅ درست":"❌ غلط"}</b><p dir="ltr">${q.why}</p><button class="gbtn" onclick="nextAQuiz()">بعدی ▶</button></div>`;}
function nextAQuiz(){aquiz.i++;if(aquiz.i<aquiz.qs.length)renderAQuiz();else finishAQuiz();}
function finishAQuiz(){clearInterval(atimer);astate.exams.push({date:new Date().toISOString(),score:aquiz.score});asave();document.getElementById("gameWrap").innerHTML=aHead("Exam Result")+`<div class="academy-card"><b>Mock IHK: ${aquiz.score}/100</b><p>ضعیف‌ترین موضوع: ${aWeak()[0][0]}</p><button class="gbtn" onclick="academyExam(true)">تمرین تطبیقی</button><button class="gghost" onclick="academyPerformance()">Performance</button></div>`;}
function academyInstructor(){const weak=aWeak()[0];document.getElementById("gameWrap").innerHTML=aHead("AI Instructor")+`<section class="academy3d small"><canvas id="a3d"></canvas><div class="academy-char left"><img class="academy-portrait officer" src="assets/customer-needs.webp" alt="Herr Schneider"><b>Herr Schneider</b><small>Deutsch · فارسی</small></div></section><div class="academy-card"><b dir="ltr">Guten Tag. Heute trainieren wir ${weak?weak[0]:"Recht"}. Eigenschutz geht vor, dann Recht, Maßnahmen, Dokumentation und TOP.</b><p>امروز موضوع ضعیف تو را تمرین می‌کنیم: اول حفاظت خود، بعد قانون، اقدام، ثبت و پیشگیری.</p><button class="gbtn" onclick="speakText('Guten Tag. Heute trainieren wir ${weak?weak[0]:"Recht"}. Eigenschutz geht vor.')">🔊 صدای مربی آلمانی</button><button class="gghost" onclick="academyExam(true)">شروع تمرین تطبیقی</button></div>`;academyCanvas();}
function academyPerformance(){const rows=aWeak().map(([t,s])=>`<div class="skillrow"><span>${t}</span><div class="skillbar"><div style="width:${s.n?s.ok/s.n*100:0}%;background:#ffd54a"></div></div><b>${s.ok}/${s.n}</b></div>`).join("");const readiness=Math.round((Object.keys(astate.vocab).length/AVOCAB.length*30)+(astate.exams.at(-1)?.score||0)*.7);document.getElementById("gameWrap").innerHTML=aHead("Performance")+`<div class="academy-card"><b>Exam Readiness: ${readiness}%</b><p>واژگان ${Object.keys(astate.vocab).length}/${AVOCAB.length} · آزمون‌ها ${astate.exams.length}</p>${rows}<button class="gbtn" onclick="academyExam(true)">تمرین موضوع ضعیف</button></div>`;}
function speakText(t){try{const u=new SpeechSynthesisUtterance(t);u.lang="de-DE";u.rate=.92;speechSynthesis.cancel();speechSynthesis.speak(u);}catch(e){}}
window.openAcademy=openAcademy;window.academyVocab=academyVocab;window.academyLaw=academyLaw;window.academyScenarios=academyScenarios;window.academyExam=academyExam;window.answerAQuiz=answerAQuiz;window.nextAQuiz=nextAQuiz;window.academyInstructor=academyInstructor;window.academyPerformance=academyPerformance;window.speakText=speakText;window.astate=astate;window.asave=asave;

/* Mission 01 Streifendienst v23 — core scenario, free German writing, intelligent correction */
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
groups.forEach(g=>{const pts=window.SemanticScore?SemanticScore.groupScore(raw,g[2],g[1],2).points:Math.round(g[1]*Math.min(1,g[2].filter(k=>t.includes(k)).length/2));score+=pts;rows.push(`<div class="skillrow"><span>${g[0]}</span><div class="skillbar"><div style="width:${pts/g[1]*100}%;background:#ffd54a"></div></div><b>${pts}/${g[1]}</b></div>`);if(pts<g[1])missing.push(g[0]);});
const warnings=[];
if(/sofort festnehmen|sofort festhalten/.test(t)&&!/127|frischer tat|identität|flucht/.test(t))warnings.push("صرف اتهام Person A برای بازداشت کافی نیست؛ شرایط §127 StPO را بررسی کن.");
if(/durchsuch|tasche öffnen|handy wegnehmen|einsperren|schlagen|pfefferspray/.test(t))warnings.push("تفتیش، گرفتن گوشی، حبس یا خشونت بدون مبنای قانونی ممنوع/نامتناسب است؛ نگهبان Hoheitsrecht ندارد.");
if(!/[.!?]/.test(raw))warnings.push("گرامر/نگارش: جمله‌های کامل با نقطه بنویس.");
if(!/\bich\b/i.test(raw))warnings.push("در پاسخ امتحان از Ich-Form استفاده کن: Ich halte…, Ich höre…, Ich rufe…");
if(raw.trim().split(/\s+/).length<45)warnings.push("پاسخ کوتاه است؛ ترتیب اقدام‌ها را کامل‌تر بنویس.");
score=Math.max(0,Math.min(100,score-warnings.length*3));
const skills=[["Fachwissen",score],["Rechtssicherheit",Math.round(score*.95)],["Kommunikation",SemanticScore.anyMatch(raw,["ruhig","anhören","zuhören"])>=.55?Math.min(100,score+8):Math.max(0,score-12)],["Situationsbeurteilung",SemanticScore.anyMatch(raw,["zeugen","video","beweis"])>=.55?Math.min(100,score+5):Math.max(0,score-10)],["Entscheidungsfähigkeit",score]];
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

/* Kriminalanalyse Academy v23 — animated speaking characters, exam notes under dialogue, 100-point scoring */
astate.krim=astate.krim||{best:{},attempts:0};
const KRIM=[
{id:"laden",img:"assets/theft.webp",title:"MISSION 01 · LADENDIEBSTAHL",place:"Einkaufszentrum Düsseldorf · 18:35 Uhr",fa:"سرقت فروشگاهی: مشاهده را از حدس جدا کن، مدرک را حفظ کن و بدون تفتیش اقدام کن.",
lines:[
["Leitstelle","Achtung, Streifendienst: Verdächtiger Kunde im Elektronikmarkt. Warensicherung am Ausgang ausgelöst.","مرکز کنترل: مشتری مشکوک و هشدار ضدسرقت فعال شده است.","نکته امتحان: اول Sachverhalt؛ فقط واقعیت مشاهده‌شده، نه حدس.","Ich sichere zuerst die Lage und prüfe Beobachtungen, Zeugen und Video."],
["Verkäuferin","Er hat sich mehrmals umgesehen, ein Produkt genommen und ist in einen anderen Gang gegangen.","فروشنده: چند بار اطراف را نگاه کرد، کالا را برداشت و به راهروی دیگر رفت.","رفتار مشکوک به‌تنهایی Beweis نیست؛ Tatbestand و Wegnahme باید بررسی شود.","Verdächtiges Verhalten allein ist noch kein Beweis für Diebstahl."],
["Kunde","Ich habe das Produkt schon früher gekauft. Sie dürfen meine Tasche nicht durchsuchen!","مشتری: کالا را قبلاً خریده‌ام؛ حق تفتیش کیف مرا ندارید.","درست است: نگهبان بدون رضایت Durchsuchung ندارد؛ رسید، فیلم و پلیس.","Eine Durchsuchung ohne Einwilligung ist mir nicht erlaubt."],
["Frau Weber","Prüfen Sie §242 StGB, Hausrecht und §127 Abs. 1 StPO. Handeln Sie verhältnismäßig.","خانم وبر: سرقت، حق محل و بازداشت موقت را متناسب بررسی کن.","§127 فقط frische Tat + هویت نامعلوم یا خطر فرار؛ بعد فوراً پلیس 110.","Nur bei frischer Tat und unbekannter Identität greift §127 Abs. 1 StPO."]],
tasks:["Welche Straftat könnte vorliegen?","Welche Tatsachen wurden beobachtet, welche Informationen fehlen?","Welche Rechtsgrundlagen und Beweismittel sind relevant?","Wie handelst du verhältnismäßig als Sicherheitsmitarbeiter?"],
groups:[["Delikt erkennen",20,["242","diebstahl","wegnahme","fremde bewegliche sache"]],["Beweisanalyse",20,["beobachtung","vermutung","zeuge","video","kassenbon","warensicherung","beweismittel"]],["Rechtswissen",25,["127","hausrecht","855","859","keine durchsuchung","verhältnismäßig","polizei"]],["Entscheidung",20,["eigenschutz","abstand","ansprechen","sichern","110","einsatzleiter","dokument"]],["Deutsch",15,["ich ","zuerst","danach","weil","deshalb"]]],
model:"Ich halte Eigenschutz und Sicherheitsabstand ein und spreche den Kunden ruhig an. Beobachtungen trenne ich von Vermutungen: Warensicherung, Weg des Kunden und Zeugenaussage sind Tatsachen, Diebstahl ist zunächst ein Verdacht nach §242 StGB. Ich prüfe Kassenbon, Video und Beweismittel und durchsuche keine Tasche ohne Einwilligung. Das Hausrecht übe ich im Auftrag des Hausrechtsinhabers aus. Eine vorläufige Festnahme nach §127 Abs. 1 StPO kommt nur bei frischer Tat und unbekannter Identität oder Fluchtverdacht in Betracht. Ich informiere Einsatzleiter und Polizei (110), sichere Video und dokumentiere alles im Wachbuch."},
{id:"einbruch",img:"assets/forced-entry.webp",title:"MISSION 02 · EINBRUCH & TATORTANALYSE",place:"Industrieanlage · 03:15 Uhr",fa:"ورود اجباری و تحلیل صحنه: وارد صحنه نشو، آثار را خراب نکن، پلیس و سرپرست را خبر کن.",
lines:[
["Murat Yilmaz","Seiteneingang offen, Schloss beschädigt, Fußspuren am Boden und ein Fenster zerbrochen.","مراد: در جانبی باز، قفل خراب، رد پا و پنجره شکسته است.","نکته امتحان: Tatort sichern؛ رد پا و اثر انگشت Spur است، دست نزن.","Ich betrete den Tatort nicht und verändere keine Spuren."],
["Leitstelle","Eine Industriemaschine fehlt. Ist der Täter noch im Gebäude? Eigenschutz beachten!","مرکز کنترل: دستگاه صنعتی نیست؛ شاید سارق هنوز داخل باشد.","اول Eigenschutz و خطر فعلی؛ تنها وارد ساختمان تاریک نشو.","Eigenschutz geht vor; ich fordere Unterstützung und Polizei an."],
["Thomas Müller","Denken Sie an §243 und §303 StGB, Hausfriedensbruch §123 und Spurensicherung.","توماس: سرقت مشدد، تخریب، ورود غیرمجاز و حفظ آثار را بررسی کن.","تشخیص: Einbruchdiebstahl احتمالی، ولی نتیجه قطعی با پلیس است.","Es besteht Verdacht auf besonders schweren Diebstahl nach §243 StGB."],
["Frau Weber","Sperren Sie den Bereich ab, fotografieren Sie nur von außen und dokumentieren Sie lückenlos.","خانم وبر: محدوده را ببند، از بیرون ثبت کن و کامل گزارش بده.","Wachbuch: Wer, Was, Wann, Wo, Wie, Zeugen؛ ساعت دقیق مهم است.","Alle Feststellungen dokumentiere ich gerichtsfest im Wachbuch."]],
tasks:["Welche Straftatbestände kommen infrage?","Wie sicherst du Ereignisort und Spuren?","Wen informierst du und welche Aufgaben hat die Polizei?","Wo liegen die Grenzen deiner Befugnisse? Schreibe einen Ereignisbericht."],
groups:[["Delikt erkennen",20,["243","303","123","einbruch","diebstahl","sachbeschädigung","hausfriedensbruch"]],["Beweisanalyse",20,["spur","fußspur","schloss","fenster","nicht anfassen","tatort","foto","video"]],["Rechtswissen",25,["eigenschutz","kein hoheitsrecht","polizei","befugnis","verhältnismäßig","hausrecht"]],["Entscheidung",20,["absperren","110","leitstelle","einsatzleiter","nicht betreten","dokument","wachbuch"]],["Deutsch",15,["ich ","zuerst","danach","weil","deshalb"]]],
model:"Ich beachte Eigenschutz, betrete den Bereich nicht allein und sperre den Ereignisort ab. Offene Tür, beschädigtes Schloss, zerbrochenes Fenster, Fußspuren und fehlende Maschine begründen Verdacht auf Einbruchdiebstahl nach §243 StGB, Sachbeschädigung §303 StGB und Hausfriedensbruch §123 StGB. Ich verändere keine Spuren, fasse nichts an und sichere Video. Ich informiere Leitstelle, Einsatzleiter und Polizei (110). Die Polizei sichert Spuren und ermittelt; ich habe kein Hoheitsrecht. Alle Feststellungen mit Zeit, Ort, Zeugen und Maßnahmen dokumentiere ich lückenlos im Wachbuch."},
{id:"pattern",img:"assets/sophia-receipt.webp",title:"MISSION 03 · CRIME PATTERN ANALYSIS",place:"Einkaufszentrum · vier Wochen",fa:"تحلیل الگوی جرم: فرضیه مدرک نیست؛ داده ناقص و همبستگی را با علت اشتباه نگیر.",
lines:[
["Sara Lindner","Drei Diebstähle im gleichen Bereich, zwei zur Stoßzeit, mehrere Berichte sind unvollständig.","سارا: سه سرقت در یک محدوده، دو مورد ساعت شلوغ و گزارش‌ها ناقص‌اند.","نکته امتحان: Muster فقط Hinweis است، نه Schuldbeweis علیه یک شخص.","Ein Muster ist eine Hypothese und kein Beweis."],
["Herr Schneider","Welche Daten fehlen? Uhrzeit, Ware, Täterbeschreibung, Kamera und Fluchtweg.","آقای اشنایدر: ساعت، کالا، مشخصات، دوربین و مسیر فرار کم است.","اول Datenqualität؛ بدون داده کامل Statistik گمراه‌کننده است.","Zuerst prüfe ich fehlende Daten und die Qualität der Berichte."],
["Frau Weber","Korrelation ist nicht Kausalität. Niemand wird nur wegen eines Musters beschuldigt.","خانم وبر: همبستگی علت نیست؛ کسی فقط با الگو متهم نمی‌شود.","Datenschutz و Vorurteilsfreiheit؛ تحلیل روی مکان/زمان، نه قومیت یا ظاهر.","Ich analysiere Ort und Zeit vorurteilsfrei und beachte Datenschutz."],
["Murat Yilmaz","Prävention nach TOP: Kamera und Licht, Kontrollgänge zur Stoßzeit, Schulung des Personals.","مراد: پیشگیری TOP؛ دوربین و نور، گشت ساعت شلوغ، آموزش کارکنان.","پاسخ کامل: Technisch + Organisatorisch + Personenbezogen.","Ich plane Prävention technisch, organisatorisch und personenbezogen."]],
tasks:["Welche Gemeinsamkeiten und fehlenden Daten erkennst du?","Welche Hypothesen sind möglich?","Wie unterscheidest du Korrelation und Kausalität?","Welche Präventionsmaßnahmen nach TOP sind sinnvoll?"],
groups:[["Delikt erkennen",20,["diebstahl","242","muster","häufung","bereich","stoßzeit"]],["Beweisanalyse",20,["daten fehlen","unvollständig","video","uhrzeit","ware","fluchtweg","statistik","hypothese"]],["Rechtswissen",25,["kein beweis","datenschutz","vorurteilsfrei","korrelation","kausalität","nicht beschuldigen"]],["Entscheidung",20,["technisch","organisatorisch","personenbezogen","kamera","kontrollgang","schulung","dokument"]],["Deutsch",15,["ich ","zuerst","danach","weil","deshalb"]]],
model:"Ich erkenne eine Häufung von Diebstählen nach §242 StGB im gleichen Bereich und teilweise zur Stoßzeit. Das ist nur ein Muster und eine Hypothese, kein Beweis. Daten zu Uhrzeit, Ware, Täterbeschreibung, Video und Fluchtweg fehlen teilweise, deshalb prüfe ich zuerst die Datenqualität. Korrelation ist nicht Kausalität; niemand wird nur wegen eines Musters oder Aussehens beschuldigt. Ich beachte Datenschutz und arbeite vorurteilsfrei. Prävention plane ich nach TOP: technisch Kamera, Licht und Warensicherung, organisatorisch Kontrollgänge zur Stoßzeit und vollständige Berichte, personenbezogen Schulung und Sensibilisierung des Personals."}];
let krimIdx=0,krimLine=0;
function krimLevel(){const vals=Object.values(astate.krim.best);const avg=vals.length?vals.reduce((a,b)=>a+b,0)/vals.length:0;return avg>=80?"Senior Security Officer":avg>=55?"Security Analyst":"Junior Investigator";}
function krimHome(){document.getElementById("gameWrap").innerHTML=aHead("Kriminalanalyse Academy")+
`<section class="krim-hero"><div><span>🔎 KRIMINALITÄTSANALYSE · TATORT · PRÄVENTION</span><h2>KRIMINALANALYSE ACADEMY</h2><p>شخصیت‌ها حرف می‌زنند؛ زیر هر دیالوگ نکته مهم امتحان و جمله آماده نوشتن می‌آید.</p><b>سطح تو: ${krimLevel()} · تلاش ${astate.krim.attempts}</b></div></section>
<div class="academy-card"><b>سه سطح</b><p>Junior Investigator: جرم و قانون پایه · Security Analyst: شواهد و آمار · Senior Security Officer: تصمیم چندمرحله‌ای و گزارش</p><p>Kriminalistik · Kriminologie · Tatortanalyse · Spurensicherung · Beweismittel · Täterverhalten · Kriminalprävention · Datenschutz</p></div>`+
KRIM.map((m,i)=>`<button class="storynode" onclick="startKrim(${i})"><img src="${m.img}"><span class="storynum">${i+1}</span><span class="storytx"><b>${m.title}</b><small>${m.place}<br>${m.fa}</small></span><span class="storybadge">${astate.krim.best[m.id]?astate.krim.best[m.id]+"/100":"▶ شروع"}</span></button>`).join("")+
`<p class="gsub">محتوای جرم‌شناسی در چارچوب امتحان کتبی IHK است؛ جای مباحث اصلی آزمون را نمی‌گیرد.</p>`;}
function startKrim(i){krimIdx=i;krimLine=0;renderKrimLine();}
function renderKrimLine(){const m=KRIM[krimIdx],l=m.lines[krimLine];
document.getElementById("gameWrap").innerHTML=aHead(m.title)+
`<section class="krim-stage"><img src="${m.img}"><div class="krim-cctv">● REC · ${m.place}</div>
<div class="krim-actors"><div class="krim-actor active" id="krimSpeaker"><img class="krim-portrait witness" src="assets/customer-objection.webp" alt="Reale Person, skeptische Mimik"><span class="krim-sound"><i></i><i></i><i></i></span><b>${l[0]}</b></div>
<div class="krim-actor guard"><img class="krim-portrait officer" src="assets/customer-needs.webp" alt="Sicherheitsmitarbeiter in Uniform, aufmerksam"><b>Du · Sicherheitsmitarbeiter</b></div></div></section>
<div class="krim-dialogue"><span>دیالوگ ${krimLine+1}/${m.lines.length} · ${l[0]}</span><p dir="ltr">„${l[1]}“</p><small>${l[2]}</small></div>
<div class="krim-note"><b>⭐ نکته مهم امتحان</b><p>${l[3]}</p><b>جمله آماده نوشتن:</b><p dir="ltr">${l[4]}</p></div>
<button class="gbtn" onclick="speakKrim()">🔊 شخصیت حرف بزند</button>
<button class="gghost" onclick="nextKrimLine()">${krimLine<m.lines.length-1?"دیالوگ بعدی ▶":"شروع پاسخ کتبی ✍️"}</button>`;}
function speakKrim(){const l=KRIM[krimIdx].lines[krimLine],mouth=document.getElementById("krimSpeaker");if(mouth)mouth.classList.add("talking");
try{const u=new SpeechSynthesisUtterance(l[1]);u.lang="de-DE";u.rate=.92;u.onend=()=>mouth&&mouth.classList.remove("talking");u.onerror=()=>mouth&&mouth.classList.remove("talking");speechSynthesis.cancel();speechSynthesis.speak(u);}catch(e){setTimeout(()=>mouth&&mouth.classList.remove("talking"),2500);}}
function nextKrimLine(){try{speechSynthesis.cancel()}catch(e){}krimLine++;if(krimLine<KRIM[krimIdx].lines.length)renderKrimLine();else renderKrimWrite();}
function renderKrimWrite(){const m=KRIM[krimIdx];document.getElementById("gameWrap").innerHTML=aHead(m.title)+
`<section class="mission-hero small"><img src="${m.img}"><div><span>${m.place}</span><h2>${m.title}</h2><p>${m.fa}</p></div></section>
<div class="academy-card"><b>Prüfungsaufgaben</b><ol dir="ltr">${m.tasks.map(t=>`<li>${t}</li>`).join("")}</ol>
<p>نمره: جرم ۲۰ · شواهد ۲۰ · قانون ۲۵ · تصمیم ۲۰ · آلمانی ۱۵ = ۱۰۰</p>
<textarea id="krimText" dir="ltr" rows="10" placeholder="Ich analysiere zuerst den Sachverhalt und trenne Beobachtungen von Vermutungen..."></textarea>
<p id="krimCount">0 Wörter</p><button class="gbtn" onclick="evaluateKrim()">✅ ثبت و تصحیح هوشمند</button></div>`;
const ta=document.getElementById("krimText");ta.oninput=()=>document.getElementById("krimCount").textContent=(ta.value.trim()?ta.value.trim().split(/\s+/).length:0)+" Wörter";}
function evaluateKrim(){const m=KRIM[krimIdx],raw=document.getElementById("krimText").value,t=raw.toLowerCase();let score=0,rows=[],errors=[];
m.groups.forEach(g=>{const pts=window.SemanticScore?SemanticScore.groupScore(raw,g[2],g[1],Math.min(3,g[2].length)).points:Math.round(g[1]*Math.min(1,g[2].filter(k=>t.includes(k)).length/Math.min(4,g[2].length)));score+=pts;rows.push(`<div class="skillrow"><span>${g[0]}</span><div class="skillbar"><div style="width:${pts/g[1]*100}%;background:#ffd54a"></div></div><b>${pts}/${g[1]}</b></div>`);});
if(/durchsuch|tasche öffnen|handy wegnehmen|einsperren|schlagen|sofort festnehmen/.test(t)&&!/keine durchsuchung|nicht durchsuch|127/.test(t))errors.push(["Rechtsfehler","تفتیش/گرفتن مال/بازداشت بدون شرایط قانونی؛ نگهبان Hoheitsrecht ندارد."]);
if(/beweis.*muster|muster.*beweis|schuldig.*muster/.test(t))errors.push(["Beweisfehler","فرضیه و الگو مدرک جرم نیست."]);
if(/spuren anfassen|tatort betreten|aufräumen/.test(t)&&!/nicht/.test(t))errors.push(["Beweisfehler","آثار صحنه را دست نزن و وارد Tatort نشو."]);
if(!/beobacht|tatsach|zeuge|video|daten|spur/.test(t))errors.push(["Analysefehler","مشاهده، شاهد، فیلم/داده و شواهد را جدا تحلیل کن."]);
if(!/110|polizei|einsatzleiter|leitstelle|dokument|wachbuch/.test(t))errors.push(["Entscheidungsfehler","پلیس/سرپرست و مستندسازی در پاسخ کم است."]);
if(!/[.!?]/.test(raw)||raw.trim().split(/\s+/).length<35)errors.push(["Sprachfehler","جمله کامل و پاسخ مفصل‌تر بنویس؛ جمله لازم نیست عین مدل باشد."]);
score=Math.max(0,Math.min(100,score-errors.length*3));astate.krim.attempts++;astate.krim.best[m.id]=Math.max(astate.krim.best[m.id]||0,score);asave();
document.getElementById("gameWrap").innerHTML=aHead("Kriminalanalyse Result")+
`<div class="academy-card"><b>${m.title}: ${score}/100</b><p>سطح: ${krimLevel()} · بهترین این مأموریت ${astate.krim.best[m.id]}/100</p>${rows}
${errors.length?`<div class="mission-alert"><b>دسته‌بندی اشتباه‌ها</b>${errors.map(e=>`<p><b>${e[0]}:</b> ${e[1]}</p>`).join("")}</div>`:"<p>✅ خطای مهم حقوقی/تحلیلی دیده نشد.</p>"}
<details open><summary>پاسخ مدل IHK</summary><p dir="ltr">${m.model}</p></details>
<button class="gbtn" onclick="krimHome()">مأموریت‌های Kriminalanalyse</button><button class="gghost" onclick="startKrim(${krimIdx})">تکرار مأموریت</button></div>`;}
window.krimHome=krimHome;window.startKrim=startKrim;window.speakKrim=speakKrim;window.nextKrimLine=nextKrimLine;window.evaluateKrim=evaluateKrim;
