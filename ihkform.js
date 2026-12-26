"use strict";
/* IHK-Formular v39 — generic exam-form practice layout.
   Resembles the structure of the learner-supplied cover sheet;
   instructions are summarized in own words, not copied verbatim. */
(function(){
const KEY="ihk-form-v38";
const BEREICHE={
 verhalten:{nr:"1",title:"Situationsgerechtes Verhalten und Handeln",minutes:60},
 recht:{nr:"2",title:"Anwendung von Rechtsgrundlagen für Sicherheitsdienste",minutes:90}};
const HINWEISE=[
 ["Prüfen Sie zuerst, ob Ihr Aufgabensatz vollständig ist.","اول کامل بودن دفترچه سؤال را بررسی کن."],
 ["Füllen Sie die Kopfleiste mit Name und Prüfungsnummer aus.","سربرگ را با نام و شماره آزمون پر کن."],
 ["Lesen Sie jede Aufgabe vollständig, bevor Sie schreiben.","هر سؤال را قبل از نوشتن کامل بخوان."],
 ["Schreiben Sie nur so viele Punkte, wie die Aufgabe verlangt.","فقط به تعداد خواسته‌شده نکته بنویس؛ اضافه‌ها شمرده نمی‌شوند."],
 ["Antworten kommen in die vorgesehenen Zeilen und Felder.","پاسخ را در خط‌ها و خانه‌های مشخص‌شده بنویس."],
 ["Stichworte sind erlaubt, wenn keine ganzen Sätze verlangt sind.","اگر جمله کامل نخواسته‌اند، پاسخ نکته‌ای مجاز است."],
 ["Schreiben Sie lesbar; Unleserliches kann als falsch gelten.","خوانا بنویس؛ ناخوانا ممکن است غلط حساب شود."],
 ["Erlaubt ist ein einfacher Taschenrechner ohne Kommunikation.","ماشین‌حساب ساده بدون ارتباط مجاز است."]];
const blankTasks=()=>Array.from({length:5},(_,i)=>({label:String(i+1),points:10,task:"",answer:""}));
let fs;
try{fs=JSON.parse(localStorage.getItem(KEY)||"{}");}catch(e){fs={};}
fs.name=fs.name||"";fs.ihkNr=fs.ihkNr||"";fs.pruefNr=fs.pruefNr||"";
fs.termin=fs.termin||"";fs.pruefung=fs.pruefung||"Abschlussprüfung Sommer 2027";
fs.bereich=BEREICHE[fs.bereich]?fs.bereich:"verhalten";
fs.ortDatum=fs.ortDatum||"";fs.survey=fs.survey||"";
fs.score1=fs.score1??"";fs.score2=fs.score2??"";
if(!Array.isArray(fs.fall1)||!fs.fall1.length)fs.fall1=blankTasks();
if(!Array.isArray(fs.fall2)||!fs.fall2.length)fs.fall2=blankTasks();
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(fs));const el=document.getElementById("ihkSaved");if(el)el.textContent="✓ ذخیره شد روی گوشی · "+new Date().toLocaleTimeString("de-DE",{hour:"2-digit",minute:"2-digit"});}catch(e){}};
const esc=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const fa=t=>window.faUnder?faUnder(t):`<small class="fa-under" dir="rtl"><b>ترجمه ساده:</b> ${esc(t)}</small>`;
const boxes=(val,n)=>{const v=String(val||"").toUpperCase();return `<span class="ihk-boxes">${Array.from({length:n},(_,i)=>`<span>${esc(v[i]===" "?"":v[i]||"")}</span>`).join("")}</span>`;};
const wrap=h=>{document.getElementById("gameWrap").innerHTML=h;const o=document.getElementById("gameOverlay");if(o)o.scrollTop=0;};

function taskHtml(fall,t,i){
 const words=t.answer.trim()?t.answer.trim().split(/\s+/).length:0;
 return `<section class="ihk-answer">
 <div class="ihk-answer-head"><b>${fall}. Fall · Aufgabe</b>
 <input class="ihk-mini" value="${esc(t.label)}" oninput="ihkTask(${fall},${i},'label',this.value)" aria-label="Aufgabe">
 <span>(</span><input class="ihk-mini ihk-pts" type="number" min="0" max="100" value="${esc(t.points)}" oninput="ihkTask(${fall},${i},'points',this.value)" aria-label="Punkte"><span>Punkte)</span>
 <span class="ihk-korrektur">Korrekturrand</span></div>
 <input class="ihk-task" dir="ltr" lang="de" value="${esc(t.task)}" oninput="ihkTask(${fall},${i},'task',this.value)" placeholder="Aufgabentext hier eintragen … / متن سؤال را اینجا بنویس">
 <textarea class="ihk-lines" dir="ltr" lang="de" rows="9" oninput="ihkTask(${fall},${i},'answer',this.value)" placeholder="Ihre Antwort auf Deutsch …">${esc(t.answer)}</textarea>
 <div class="ihk-answer-foot"><span id="ihkWords-${fall}-${i}">${words} Wörter</span>
 <button type="button" class="ihk-del" onclick="ihkRemoveTask(${fall},${i})">✕ Aufgabe löschen</button></div>
 </section>`;
}
function paperHtml(){
 const b=BEREICHE[fs.bereich];
 const total=(parseFloat(fs.score1)||0)+(parseFloat(fs.score2)||0);
 const hasScore=fs.score1!==""||fs.score2!=="";
 return `<div class="ihk-paper" dir="ltr" lang="de">
 <div class="ihk-top">
  <div class="ihk-kopf">
   <b>Diese Kopfleiste bitte unbedingt ausfüllen!</b>
   <small>Familienname, Vorname (bitte durch eine Leerspalte trennen)</small>
   <div id="ihkNameBoxes">${boxes(fs.name,28)}</div>
   <div class="ihk-nums">
    <label>Bereich ${boxes("45",2)}</label>
    <label>Berufsnummer ${boxes("6556",4)}</label>
    <label>IHK-Nummer <span id="ihkNrBoxes">${boxes(fs.ihkNr,3)}</span></label>
    <label>Prüfungsnummer <span id="ihkPruefBoxes">${boxes(fs.pruefNr,5)}</span></label>
   </div>
  </div>
  <div class="ihk-logo">IHK</div>
 </div>
 <p class="ihk-termin">Termin: <b>${esc(fs.termin||"—")}</b></p>
 <h2 class="ihk-title">${esc(fs.pruefung)}</h2>
 <p class="ihk-berufnr">6556</p>
 <div class="ihk-bereich"><span class="ihk-bignr">${b.nr}</span>
  <div><h3>${esc(b.title)}</h3><h3>Fachkraft für Schutz und Sicherheit</h3></div></div>
 <div class="ihk-cols">
  <div><h4>Teil 1 der Abschlussprüfung</h4>
   <p>2 Fälle<br>${b.minutes} Minuten Prüfungszeit<br>100 Punkte</p></div>
  <div><h4>Bearbeitungshinweise <small>(Kurzfassung)</small></h4>
   <ol>${HINWEISE.map(h=>`<li>${esc(h[0])}${fa(h[1])}</li>`).join("")}</ol></div>
 </div>
 <div class="ihk-bewertung">
  <b>Bewertung</b> <small>Wird vom Korrektor ausgefüllt!</small>
  <div class="ihk-scores">
   <label>1. Fall <input type="number" min="0" max="50" value="${esc(fs.score1)}" oninput="ihkSet('score1',this.value)"> Punkte</label>
   <label>2. Fall <input type="number" min="0" max="50" value="${esc(fs.score2)}" oninput="ihkSet('score2',this.value)"> Punkte</label>
   <label>Gesamtpunktzahl <b id="ihkTotal">${hasScore?total:"—"}</b></label>
  </div>
  <div class="ihk-sign">
   <label>Prüfungsort, Datum <input value="${esc(fs.ortDatum)}" oninput="ihkSet('ortDatum',this.value)" placeholder="Essen, …"></label>
   <label>Unterschrift <span class="ihk-signline"></span></label>
  </div>
 </div>
 <div class="ihk-survey">
  <b>PRÜFUNGSZEIT – NICHT BESTANDTEIL DER PRÜFUNG!</b>
  <p>Wie beurteilen Sie die zur Verfügung stehende Prüfungszeit?</p>
  ${[["1","Sie hätte kürzer sein können."],["2","Sie war angemessen."],["3","Sie hätte länger sein müssen."]].map(o=>`<label><input type="radio" name="ihkSurvey" value="${o[0]}" ${fs.survey===o[0]?"checked":""} onchange="ihkSet('survey',this.value)"> ${o[0]} ${o[1]}</label>`).join("")}
  ${fa("این قسمت جزء امتحان نیست؛ فقط نظرت درباره کافی بودن زمان است: ۱ کوتاه‌تر می‌شد، ۲ مناسب بود، ۳ باید طولانی‌تر می‌شد.")}
 </div>
 <h3 class="ihk-falltitle">1. Fall (50 Punkte)</h3>
 ${fs.fall1.map((t,i)=>taskHtml(1,t,i)).join("")}
 <button type="button" class="ihk-add" onclick="ihkAddTask(1)">＋ Aufgabe zu Fall 1</button>
 <h3 class="ihk-falltitle">2. Fall (50 Punkte)</h3>
 ${fs.fall2.map((t,i)=>taskHtml(2,t,i)).join("")}
 <button type="button" class="ihk-add" onclick="ihkAddTask(2)">＋ Aufgabe zu Fall 2</button>
 <p class="ihk-foot">Übungsformular · IDK Academy · kein offizielles IHK-Dokument</p>
 </div>`;
}
function ihkHome(){
 wrap(gameHead("🧾 IHK-Formular / فرم دقیق IHK")+`
 <div class="mf-card"><h3>🧾 فرم تمرین دقیق IHK</h3>
 <p>مثل برگه واقعی: Kopfleiste، Bereich 45، Berufsnummer 6556، دو پرونده، ۱۰۰ امتیاز و خط‌های پاسخ. روی گوشی بنویس؛ خودکار ذخیره می‌شود. بعد چاپ/PDF بگیر یا فرم پرشده را دانلود کن.</p>
 <p id="ihkSaved">ذخیره خودکار روی همین گوشی</p>
 <button class="gbtn" onclick="ihkFilledHome()">📄 فرم پرشده با همه سؤال‌ها و جواب‌ها · ۱۰ پرونده · ۵۱ تکلیف</button></div>
 <div class="ihk-controls">
  <label>Familienname, Vorname / نام خانوادگی، نام
   <input value="${esc(fs.name)}" oninput="ihkSet('name',this.value)" placeholder="RASHIDI IMAN" dir="ltr"></label>
  <label>IHK-Nummer <input value="${esc(fs.ihkNr)}" oninput="ihkSet('ihkNr',this.value)" maxlength="3" dir="ltr"></label>
  <label>Prüfungsnummer / شماره آزمون <input value="${esc(fs.pruefNr)}" oninput="ihkSet('pruefNr',this.value)" maxlength="5" dir="ltr"></label>
  <label>Termin / تاریخ آزمون <input value="${esc(fs.termin)}" oninput="ihkSet('termin',this.value)" placeholder="Dienstag, 27. April 2027" dir="ltr"></label>
  <label>Abschlussprüfung <input value="${esc(fs.pruefung)}" oninput="ihkSet('pruefung',this.value)" dir="ltr"></label>
  <label>Bereich / بخش
   <select onchange="ihkSet('bereich',this.value);ihkHome()">
    <option value="verhalten" ${fs.bereich==="verhalten"?"selected":""}>1 · Verhalten · 60 Min.</option>
    <option value="recht" ${fs.bereich==="recht"?"selected":""}>2 · Rechtsgrundlagen · 90 Min.</option>
   </select></label>
 </div>
 <div class="ihk-actions">
  <button class="gbtn" onclick="ihkPrint()">🖨 چاپ / PDF فرم پرشده</button>
  <button class="gbtn" onclick="ihkDownload()">⬇ دانلود فرم پرشده</button>
  <button class="gghost" onclick="ihkReset()">فرم خالی جدید</button>
 </div>
 ${paperHtml()}`);
}
function openIHKForm(){openGame();ihkHome();}
function ihkSet(field,value){
 fs[field]=value;save();
 if(field==="name"){const el=document.getElementById("ihkNameBoxes");if(el)el.innerHTML=boxes(value,28);}
 if(field==="ihkNr"){const el=document.getElementById("ihkNrBoxes");if(el)el.innerHTML=boxes(value,3);}
 if(field==="pruefNr"){const el=document.getElementById("ihkPruefBoxes");if(el)el.innerHTML=boxes(value,5);}
 if(field==="score1"||field==="score2"){const el=document.getElementById("ihkTotal");if(el)el.textContent=(parseFloat(fs.score1)||0)+(parseFloat(fs.score2)||0);}
}
function ihkTask(fall,i,field,value){
 const list=fall===1?fs.fall1:fs.fall2;if(!list[i])return;
 list[i][field]=field==="points"?(parseFloat(value)||0):value;save();
 if(field==="answer"){const el=document.getElementById(`ihkWords-${fall}-${i}`);if(el)el.textContent=(value.trim()?value.trim().split(/\s+/).length:0)+" Wörter";}
}
function ihkAddTask(fall){const list=fall===1?fs.fall1:fs.fall2;list.push({label:String(list.length+1),points:10,task:"",answer:""});save();ihkHome();}
function ihkRemoveTask(fall,i){const list=fall===1?fs.fall1:fs.fall2;if(list.length<=1)return;list.splice(i,1);save();ihkHome();}
function ihkReset(){if(!confirm("فرم فعلی پاک شود و فرم خالی جدید ساخته شود؟"))return;
 fs={name:fs.name,ihkNr:fs.ihkNr,pruefNr:"",termin:fs.termin,pruefung:fs.pruefung,bereich:fs.bereich,ortDatum:"",survey:"",score1:"",score2:"",fall1:blankTasks(),fall2:blankTasks()};
 save();ihkHome();}
function standaloneHtml(){
 const b=BEREICHE[fs.bereich];
 const fall=(n,list)=>`<h3>${n}. Fall (50 Punkte)</h3>`+list.map(t=>`<section><b>${n}. Fall · Aufgabe ${esc(t.label)} (${esc(t.points)} Punkte)</b>${t.task?`<p>${esc(t.task)}</p>`:""}<div class="lines">${esc(t.answer).replace(/\n/g,"<br>")||"&nbsp;"}</div></section>`).join("");
 return `<!doctype html><html lang="de"><head><meta charset="utf-8"><title>IHK-Formular Übung</title>
 <style>body{font-family:Arial,sans-serif;color:#111;margin:18mm}h2{font-size:26px;margin:4px 0}.logo{float:right;background:#1b2a4a;color:#fff;font-weight:800;padding:14px 20px;font-size:26px}.boxes span{display:inline-block;border:1px solid #333;width:16px;height:20px;text-align:center;margin:1px;vertical-align:top}.lines{min-height:150px;border-top:1px solid #999;background:repeating-linear-gradient(#fff,#fff 27px,#bbb 28px);line-height:28px;white-space:pre-wrap;padding:0 4px}section{break-inside:avoid;margin:18px 0}.bew{border:1px solid #333;padding:10px;background:#eee}@media print{button{display:none}}</style></head>
 <body><div class="logo">IHK</div><b>Diese Kopfleiste bitte unbedingt ausfüllen!</b><br><small>Familienname, Vorname</small>
 <div class="boxes">${boxes(fs.name,28)}</div>
 <p>Bereich 45 · Berufsnummer 6556 · IHK-Nummer ${esc(fs.ihkNr||"—")} · Prüfungsnummer ${esc(fs.pruefNr||"—")}<br>Termin: ${esc(fs.termin||"—")}</p>
 <h2>${esc(fs.pruefung)}</h2><p>6556</p><h3>${b.nr} · ${esc(b.title)}<br>Fachkraft für Schutz und Sicherheit</h3>
 <p>Teil 1 der Abschlussprüfung · 2 Fälle · ${b.minutes} Minuten Prüfungszeit · 100 Punkte</p>
 <div class="bew"><b>Bewertung</b> · 1. Fall: ${esc(fs.score1||"—")} Punkte · 2. Fall: ${esc(fs.score2||"—")} Punkte · Gesamtpunktzahl: ${(parseFloat(fs.score1)||0)+(parseFloat(fs.score2)||0)}<br>Prüfungsort, Datum: ${esc(fs.ortDatum||"—")} · Unterschrift: __________________</div>
 <p><b>PRÜFUNGSZEIT – NICHT BESTANDTEIL DER PRÜFUNG!</b> Auswahl: ${esc(fs.survey||"—")} (1 kürzer · 2 angemessen · 3 länger)</p>
 ${fall(1,fs.fall1)}${fall(2,fs.fall2)}
 <p><small>Übungsformular · IDK Academy · kein offizielles IHK-Dokument</small></p>
 <button onclick="window.print()">Drucken / PDF</button></body></html>`;
}
function ihkDownload(){
 const blob=new Blob([standaloneHtml()],{type:"text/html;charset=utf-8"});
 const a=document.createElement("a");a.href=URL.createObjectURL(blob);
 a.download="ihk-formular-ausgefuellt.html";document.body.appendChild(a);a.click();
 setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},500);
}
function ihkPrint(){
 const w=window.open("","_blank");
 if(!w){ihkDownload();alert("پنجره چاپ باز نشد؛ فرم پرشده دانلود شد. آن را باز کن و چاپ/PDF بگیر.");return;}
 w.document.write(standaloneHtml());w.document.close();w.focus();
 setTimeout(()=>w.print(),350);
}

/* Filled IHK form: all supplied cases/tasks with model answers.
   Data comes from musterfragen.js (window.MUSTER_CASES, paraphrased). */
const FILLED_SETS=[
 {key:"s24v",exam:"Abschlussprüfung Sommer 2024",nr:"1",title:"Situationsgerechtes Verhalten und Handeln",minutes:60,cases:["s24konzert","s24shop"],note:"Vollständig: Fall 1 (50) + Fall 2 (50) = 100 Punkte.",noteFa:"کامل: پرونده ۱ (۵۰) + پرونده ۲ (۵۰) = ۱۰۰ امتیاز."},
 {key:"s25v",exam:"Abschlussprüfung Sommer 2025",nr:"1",title:"Situationsgerechtes Verhalten und Handeln",minutes:60,cases:["s25werk","s25festival"],note:"Gesendete Seiten: Werkschutz sichtbar 44 + Festival 50 = 94 Punkte. 6 Punkte sind nicht erkennbar und wurden nicht erfunden.",noteFa:"صفحه‌های ارسالی: کارخانه ۴۴ + جشنواره ۵۰ = ۹۴ امتیاز؛ شش امتیاز مشخص نیست و حدس زده نشده است."},
 {key:"s25r",exam:"Abschlussprüfung Sommer 2025",nr:"2",title:"Anwendung von Rechtsgrundlagen für Sicherheitsdienste",minutes:90,cases:["s25rechtbar","s25rechtpark"],note:"Vollständig: Fall 1 Bar (50) + Fall 2 Park (50) = 100 Punkte.",noteFa:"کامل: پرونده ۱ بار (۵۰) + پرونده ۲ پارک (۵۰) = ۱۰۰ امتیاز."},
 {key:"w2526v",exam:"Abschlussprüfung Winter 2025/26",nr:"1",title:"Situationsgerechtes Verhalten und Handeln",minutes:60,cases:["wverhaltenkonzert","clubdisco"],note:"Vollständig: Fall 1 Konzert (50) + Fall 2 Club/Disco (50) = 100 Punkte.",noteFa:"کامل: پرونده ۱ کنسرت (۵۰) + پرونده ۲ کلاب/دیسکو (۵۰) = ۱۰۰ امتیاز."},
 {key:"w2526r",exam:"Abschlussprüfung Winter 2025/26",nr:"2",title:"Anwendung von Rechtsgrundlagen für Sicherheitsdienste",minutes:90,cases:["wrechtpark"],note:"Unvollständig: nur Fall 1 Freizeitpark (50 Punkte). Fall 2 fehlt.",noteFa:"ناقص: فقط پرونده ۱ شهربازی (۵۰ امتیاز)؛ پرونده ۲ نیست."},
 {key:"hospital",exam:"Abschlussprüfung (Jahr nicht erkennbar)",nr:"2",title:"Anwendung von Rechtsgrundlagen für Sicherheitsdienste",minutes:90,cases:["hospital"],note:"Unvollständig: nur Fall 2 Krankenhaus (50 Punkte). Deckblatt und Fall 1 fehlen.",noteFa:"ناقص: فقط پرونده ۲ بیمارستان (۵۰ امتیاز)؛ جلد و پرونده ۱ نیست."}];
const filledCases=set=>(window.MUSTER_CASES||[]).filter(c=>set.cases.includes(c.id));
function filledMethod(t){
 const x=(t.td+" "+t.sd+" "+t.terms.join(" ")).toLowerCase();
 if(/übersetz|englisch|english/.test(x))return["Inhalt sichern → höflich ansprechen → kurze Sätze → Grund/Regel → Hilfe oder Wunsch","معنی اصلی را نگه دار، مودب شروع کن، جمله کوتاه بنویس، دلیل یا قانون را بگو و با کمک یا آرزوی خوب تمام کن."];
 if(/panik|räumung|notausgang|evakuierung|erste hilfe|zusammengebrochen/.test(x))return["Ruhe und Information → Wege frei halten → Menschen lenken → Schwache helfen → Sammelplatz und Kontrolle","آرامش و اطلاع روشن، باز نگه‌داشتن مسیر، هدایت جمعیت، کمک به ناتوان‌ها، محل تجمع و کنترل نهایی."];
 if(/§|stgb|bgb|stpo|straf|recht|hausrecht|festnahme|erpressung|diebstahl|beleidigung/.test(x))return["Sachverhalt → Tatbestand und Paragraph → Rechtswidrigkeit/Rechtfertigung → Schuld → Ergebnis","واقعه، عناصر جرم و پاراگراف، دلیل موجه، مسئولیت کیفری و نتیجه؛ فرمول TRS."];
 if(/modell|johari|distanz|frustration|aggression|motiv/.test(x))return["Begriff/Modell nennen → Teile erklären → Beispiel aus dem Fall → Wirkung → Maßnahme","نام مدل یا مفهوم، بخش‌ها، مثال از پرونده، اثر و اقدام عملی."];
 return["Gefahr erkennen → Eigenschutz und Abstand → ruhig ansprechen → Maßnahme/Hilfe → dokumentieren","خطر را بشناس، حفاظت خود و فاصله، صحبت آرام، اقدام یا کمک، و ثبت در پایان."];
}
function ihkFilledHome(){
 const all=window.MUSTER_CASES||[];
 const nt=all.reduce((n,c)=>n+c.tasks.length,0),pts=all.reduce((n,c)=>n+c.tasks.reduce((a,t)=>a+t.points,0),0);
 wrap(gameHead("🧾 IHK-Formular · فرم پرشده با سؤال و جواب")+`
 <div class="mf-card"><h3>📄 فرم پرشده IHK با همه سؤال‌ها و جواب‌ها</h3>
 <p>${all.length} پرونده · ${nt} تکلیف · ${pts} امتیاز تمرینی. هر مجموعه اول جلد فرم IHK دارد، بعد هر تکلیف با سؤال آلمانی، ترجمه فارسی، روش حل، پاسخ ساده داخل خط‌های پاسخ، پاسخ حرفه‌ای، توضیح فارسی و دام امتحان.</p>
 <p>Teil 2 (Konzept / WiSo / Kundengespräch) در صفحه‌های ارسالی نبود.</p></div>
 ${FILLED_SETS.map(set=>{const cs=filledCases(set),p=cs.reduce((n,c)=>n+c.tasks.reduce((a,t)=>a+t.points,0),0);
  return `<button class="storynode" onclick="ihkFilledSet('${set.key}')"><span class="storynum">${set.nr}</span><span class="storytx"><b dir="ltr">${esc(set.exam)} · Bereich ${set.nr}</b><small dir="ltr">${esc(set.title)} · ${set.minutes} Min. · ${p} Punkte</small><small>${cs.map(c=>esc(c.titleFa)).join(" + ")}</small></span><span class="storybadge">${p}</span></button>`;}).join("")}
 <button class="gghost" onclick="ihkHome()">برگشت به فرم خالی تمرینی</button>`);
}
function ihkFilledSet(key){
 const set=FILLED_SETS.find(x=>x.key===key);if(!set)return ihkFilledHome();
 const cs=filledCases(set),total=cs.reduce((n,c)=>n+c.tasks.reduce((a,t)=>a+t.points,0),0);
 const taskHtml=(c,t)=>{const m=filledMethod(t);return `<section class="ihk-filled-task">
  <h4 dir="ltr">${esc(c.title)} · Aufgabe ${esc(t.label)} (${t.points} Punkte) <span class="ihk-korrektur">Korrekturrand</span></h4>
  <p dir="ltr" lang="de"><b>Situation:</b> ${esc(t.sd)}</p>${fa(t.sf)}
  <p dir="ltr" lang="de"><b>Aufgabe:</b> ${esc(t.td)}</p>${fa(t.tf)}
  <div class="ihk-filled-method"><b>🧭 Methode / روش حل</b><p dir="ltr" lang="de">${esc(m[0])}</p>${fa(m[1])}</div>
  <p class="ihk-filled-label">✍ Einfache Prüfungsantwort / پاسخ ساده داخل خط‌های پاسخ</p>
  <div class="ihk-filled-lines" dir="ltr" lang="de">${esc(t.simple)}</div>
  <p class="ihk-filled-label">⭐ Professionelle Antwort / پاسخ حرفه‌ای</p>
  <p dir="ltr" lang="de">${esc(t.pro)}</p>${fa(t.mf)}
  <div class="ihk-filled-trap">⚠ <b>Prüfungsfalle / دام امتحان:</b><p dir="ltr" lang="de">${esc(t.trap)}</p></div>
  <p class="ihk-filled-terms" dir="ltr">${t.terms.map(x=>`<span>${esc(x)}</span>`).join("")}</p>
 </section>`;};
 wrap(gameHead("🧾 "+set.exam)+`
 <div class="ihk-paper" dir="ltr" lang="de">
  <div class="ihk-top"><div class="ihk-kopf"><b>Diese Kopfleiste bitte unbedingt ausfüllen!</b>
   <small>Familienname, Vorname (bitte durch eine Leerspalte trennen)</small>
   <div>${boxes(fs.name,28)}</div>
   <div class="ihk-nums"><label>Bereich ${boxes("45",2)}</label><label>Berufsnummer ${boxes("6556",4)}</label>
   <label>IHK-Nummer ${boxes(fs.ihkNr,3)}</label><label>Prüfungsnummer ${boxes(fs.pruefNr,5)}</label></div></div>
   <div class="ihk-logo">IHK</div></div>
  <p class="ihk-termin">Termin: <b>${esc(fs.termin||"—")}</b></p>
  <h2 class="ihk-title">${esc(set.exam)}</h2><p class="ihk-berufnr">6556</p>
  <div class="ihk-bereich"><span class="ihk-bignr">${set.nr}</span>
   <div><h3>${esc(set.title)}</h3><h3>Fachkraft für Schutz und Sicherheit</h3></div></div>
  <div class="ihk-cols"><div><h4>Teil 1 der Abschlussprüfung</h4>
   <p>${cs.length} Fall/Fälle in dieser Lernfassung<br>${set.minutes} Minuten Prüfungszeit<br>${total} Punkte in dieser Lernfassung</p></div>
   <div><h4>Bearbeitungshinweise <small>(Kurzfassung)</small></h4>
   <ol>${HINWEISE.map(h=>`<li>${esc(h[0])}${fa(h[1])}</li>`).join("")}</ol></div></div>
  <div class="ihk-bewertung"><b>Bewertung</b> <small>Modellpunkte dieser Lernfassung</small>
   <div class="ihk-scores">${cs.map(c=>`<span>${esc(c.title.split(":")[0])}: <b>${c.tasks.reduce((a,t)=>a+t.points,0)}</b> Punkte</span>`).join("")}
   <span>Gesamtpunktzahl: <b>${total}</b></span></div>
   <p>${esc(set.note)}</p>${fa(set.noteFa)}</div>
  <div class="ihk-survey"><b>PRÜFUNGSZEIT – NICHT BESTANDTEIL DER PRÜFUNG!</b>
   <p>☐ 1 Sie hätte kürzer sein können. ☐ 2 Sie war angemessen. ☐ 3 Sie hätte länger sein müssen.</p>
   ${fa("این قسمت جزء امتحان نیست؛ فقط نظرت درباره کافی بودن زمان است.")}</div>
  ${cs.map(c=>`<h3 class="ihk-falltitle">${esc(c.title)} (${c.tasks.reduce((a,t)=>a+t.points,0)} Punkte)</h3>${fa(c.titleFa)}${c.tasks.map(t=>taskHtml(c,t)).join("")}`).join("")}
  <p class="ihk-foot">Übungsformular mit Modellantworten · IDK Academy · kein offizielles IHK-Dokument</p>
 </div>
 <button class="gbtn" onclick="window.print()">🖨 چاپ / PDF این فرم پرشده</button>
 <button class="gghost" onclick="ihkFilledHome()">برگشت به همه مجموعه‌ها</button>`);
}
window.openIHKForm=openIHKForm;window.ihkHome=ihkHome;window.ihkSet=ihkSet;
window.ihkTask=ihkTask;window.ihkAddTask=ihkAddTask;window.ihkRemoveTask=ihkRemoveTask;
window.ihkReset=ihkReset;window.ihkFilledHome=ihkFilledHome;window.ihkFilledSet=ihkFilledSet;window.ihkPrint=ihkPrint;window.ihkDownload=ihkDownload;
window.IHK_FORM_STATE=()=>JSON.parse(JSON.stringify(fs));
})();
