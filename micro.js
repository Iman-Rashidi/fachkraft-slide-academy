"use strict";
/* Micro-Cards v88 — v2.2 learning flow, local mode until Supabase is connected.
   One task per screen: Scenario -> Vocabulary (max 5) -> Language Lab -> Answer -> Result.
   Scaffolding: L1 full Persian, L2 tap-word translation, L3 100% German.
   INCOMPLETE_SOURCE: visible in Learn marked "In Vorbereitung", excluded from Exam.
   Local semantic rubric grading: content points separate from language score 0-100.
   FSRS-like local scheduling for MISSED/PARTIAL criteria (labelled local). */
(function(){
const KEY="fachkraft-micro-v58";
let S=JSON.parse(localStorage.getItem(KEY)||"{}");
S.level=S.level||1; S.attempts=S.attempts||[]; S.fsrs=S.fsrs||{};
const save=()=>localStorage.setItem(KEY,JSON.stringify(S));
const esc=s=>String(s==null?"":s).replace(/[&<>\"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const norm=s=>String(s||"").toLowerCase().replace(/ß/g,"ss").replace(/ä/g,"ae").replace(/ö/g,"oe").replace(/ü/g,"ue").normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g," ").trim();

const SCENARIO={de:"Sie sind als Sicherheitsmitarbeiter bei einem gut besuchten Konzert im Bereich vor der Bühne eingesetzt. Der Bühnenbereich ist durch eine Absperrung gesichert. Zwei junge Besucherinnen versuchen, über die Absperrung zur Bühne zu gelangen.",
fa:"شما نیروی امنیت در کنسرت شلوغ، جلوی صحنه هستید. محوطه صحنه با نرده محافظ ایمن شده است. دو تماشاگر جوان می‌خواهند از نرده بالا بروند و به صحنه برسند."};
const DICT={sicherheitsmitarbeiter:"نیروی امنیت",konzert:"کنسرت",buehne:"صحنه",absperrung:"نرده/مانع محافظ",besucherinnen:"تماشاگران زن",gefaehrlich:"خطرناک",abstand:"فاصله",eigenschutz:"حفاظت از خود",ruhig:"آرام",deeskalation:"تنش‌زدایی",verhaeltnismaessigkeit:"تناسب اقدام",unterstuetzung:"کمک/پشتیبانی",einsatzleiter:"سرپرست عملیات",dokumentieren:"ثبت و گزارش کردن",frustration:"ناکامی",aggression:"پرخاشگری",beleidigung:"توهین",ziel:"هدف",gefuehl:"احساس",verhalten:"رفتار",panik:"وحشت",paniksturm:"هجوم وحشت",panikstarre:"انجماد وحشت",fliehen:"فرار کردن",gefahr:"خطر",rauch:"دود",menschenmenge:"جمعیت",aufforderung:"درخواست/دستور روشن",zurueck:"به عقب/بازگشت",hilfe:"کمک",bericht:"گزارش",wachbuch:"دفتر نگهبانی",funk:"بی‌سیم"};
const QUESTIONS=[
{id:"s2024-1a",num:"1a",status:"COMPLETE",points:10,sec:600,op:"Beschreiben",
 promptDe:"Beschreiben Sie, wie Sie sich in dieser Situation gegenüber den beiden Besucherinnen fachgerecht verhalten.",
 promptFa:"توصیف کنید در این موقعیت در برابر دو تماشاگر چگونه حرفه‌ای رفتار می‌کنید.",
 criteria:[
  {code:"C1",de:"Eigenschutz und Sicherheitsabstand",fa:"حفاظت از خود و فاصله ایمنی",max:2,mandatory:true,groups:[["eigenschutz","eigene sicherheit","selbst schuetzen"],["abstand","distanz","entfernung","nicht zu nah"]],bad:["ich gehe ganz nah","ich packe sie sofort"]},
  {code:"C2",de:"Ruhige Ansprache und Deeskalation",fa:"صحبت آرام و تنش‌زدایی",max:3,groups:[["ruhig","freundlich","sachlich","gelassen"],["ansprechen","sprechen","spreche","deeskalation","deeskalierend","beruhigen"]],bad:["ich schreie","ich beleidige","aggressiv ansprechen"]},
  {code:"C3",de:"Gefahrenhinweis, klare Aufforderung und Verhältnismäßigkeit",fa:"توضیح خطر، درخواست روشن و تناسب",max:3,mandatory:true,groups:[["gefahr","gefaehrlich","unfall"],["aufforderung","bitte","zurueck","verlassen","hinter die absperrung"],["verhaeltnismaessig","angemessen","mildeste","nur so viel wie noetig"]],bad:["ich schlage","ich ziehe sie gewaltsam","sofort gewalt"]},
  {code:"C4",de:"Unterstützung anfordern und Dokumentation",fa:"درخواست کمک و ثبت گزارش",max:2,groups:[["unterstuetzung","hilfe","kollegen","einsatzleiter","funk"],["dokumentieren","dokumentiere","bericht","wachbuch","notieren","protokollieren"]],bad:[]}],
 vocab:[
  {term:"der Eigenschutz",defDe:"Die eigene Sicherheit steht bei jedem Einsatz an erster Stelle.",fa:"حفاظت از خود؛ امنیت خودت اول است.",ex:"Aus Gründen des Eigenschutzes nähere ich mich vorsichtig."},
  {term:"die Deeskalation",defDe:"Eine gespannte Situation durch ruhiges Verhalten entschärfen.",fa:"تنش‌زدایی با رفتار آرام.",ex:"Durch eine ruhige Stimme erreiche ich Deeskalation."},
  {term:"die Verhältnismäßigkeit",defDe:"Eine Maßnahme darf nicht übertrieben oder zu hart sein.",fa:"تناسب اقدام؛ نه بیشتر از لازم.",ex:"Bei harmlosen Besuchern ist Gewalt nicht verhältnismäßig."},
  {term:"die Absperrung",defDe:"Eine Barriere, die einen Bereich sichert.",fa:"نرده یا مانع محافظ.",ex:"Die Besucher bleiben hinter der Absperrung."},
  {term:"der Einsatzleiter",defDe:"Die verantwortliche Führungskraft im Einsatz.",fa:"سرپرست عملیات.",ex:"Ich informiere den Einsatzleiter über Funk."}],
 lab:{builder:{target:"Ich halte aus Gründen des Eigenschutzes Sicherheitsabstand.",blocks:["Sicherheitsabstand.","Ich halte","des Eigenschutzes","aus Gründen"]},
      cloze:{text:"Ich spreche die Besucherinnen ___ an und erkläre die ___.",missing:["ruhig","Gefahr"],options:["ruhig","aggressiv","Gefahr","Musik"]}},
 beginner:"Ich achte auf meine Sicherheit und halte Abstand. Ich spreche die Frauen ruhig an und erkläre, dass das Klettern gefährlich ist. Ich bitte sie, zurückzugehen. Wenn nötig, rufe ich Hilfe und schreibe einen Bericht.",
 exam:"Unter Beachtung des Eigenschutzes halte ich ausreichend Sicherheitsabstand und spreche die Besucherinnen ruhig und deeskalierend an. Ich erkläre die Gefahr und fordere sie unter Wahrung der Verhältnismäßigkeit auf, die Absperrung zu verlassen. Bei Bedarf informiere ich den Einsatzleiter über Funk und dokumentiere den Vorfall.",
 pro:"Zur Wahrung des Eigenschutzes halte ich zunächst einen angemessenen Sicherheitsabstand. Anschließend nehme ich eine ruhige, deeskalierende Gesprächsführung auf, weise auf die Unfallgefahr im Bühnenbereich hin und erteile unter strikter Beachtung des Grundsatzes der Verhältnismäßigkeit die klare Aufforderung, hinter die Absperrung zurückzutreten. Bei fehlender Einsicht fordere ich per Betriebsfunk Unterstützung beim Einsatzleiter an und dokumentiere den Vorfall abschließend im Wachbuch."},
{id:"s2024-1b",num:"1b",status:"COMPLETE",points:8,sec:480,op:"Erläutern",
 promptDe:"Nachdem Sie die Besucherinnen zurückgewiesen haben, reagieren diese verärgert und beleidigen Sie. Erläutern Sie den Zusammenhang zwischen Frustration und Aggression anhand dieses Fallbeispiels.",
 promptFa:"بعد از برگرداندن تماشاگران، عصبانی می‌شوند و توهین می‌کنند. رابطه ناکامی و پرخاشگری را با همین مثال توضیح دهید.",
 criteria:[
  {code:"C1",de:"Frustration = Gefühl bei blockiertem Ziel",fa:"ناکامی احساسِ هدفِ مسدودشده است",max:2.5,groups:[["frustration"],["gefuehl","enttaeuschung","inneres"],["ziel","blockiert","nicht erreichen"]],bad:["frustration ist ein verhalten"]},
  {code:"C2",de:"Aggression = Verhalten nach außen",fa:"پرخاشگری رفتار بیرونی است",max:2.5,groups:[["aggression"],["verhalten","nach aussen","sichtbar"],["verbal","koerperlich","woerter"]],bad:["aggression ist ein gefuehl"]},
  {code:"C3",de:"Fallbezug: Bühne blockiert -> Beleidigung",fa:"مثال: صحنه مسدود شد، پس توهین کردند",max:3,mandatory:true,groups:[["buehne","besucherinnen","zurueckgewiesen","absperrung"],["beleidigung","beschimpfung","verbal"]],bad:[]}],
 vocab:[
  {term:"die Frustration",defDe:"Ein Gefühl der Enttäuschung, wenn ein Ziel blockiert wird.",fa:"ناکامی؛ احساس نرسیدن به هدف.",ex:"Die Zurückweisung erzeugt Frustration."},
  {term:"die Aggression",defDe:"Verhalten nach außen, verbal oder körperlich.",fa:"پرخاشگری؛ رفتار بیرونی.",ex:"Die Beleidigung ist verbale Aggression."},
  {term:"das Ziel",defDe:"Das, was eine Person erreichen will.",fa:"هدف.",ex:"Ihr Ziel war die Bühne."},
  {term:"die Beleidigung",defDe:"Verletzende Worte gegen eine Person.",fa:"توهین.",ex:"Ich bleibe trotz Beleidigung ruhig."}],
 lab:{builder:{target:"Frustration ist ein Gefühl, Aggression ist ein Verhalten.",blocks:["ein Verhalten.","Frustration ist","Aggression ist","ein Gefühl,"]},
      cloze:{text:"Das blockierte Ziel erzeugt ___, die Beleidigung ist ___.",missing:["Frustration","Aggression"],options:["Frustration","Aggression","Ruhe","Hilfe"]}},
 beginner:"Frustration ist ein Gefühl. Aggression ist ein Verhalten. Die Frauen wollten zur Bühne. Das ging nicht. Darum waren sie frustriert und haben beleidigt.",
 exam:"Frustration ist ein inneres Gefühl der Enttäuschung, wenn ein Ziel blockiert wird. Aggression ist dagegen ein nach außen gerichtetes Verhalten. Im Fallbeispiel wollten die Besucherinnen zur Bühne. Durch die Zurückweisung entstand Frustration, die sich in verbaler Aggression, also einer Beleidigung, äußerte.",
 pro:"Die Frustrations-Aggressions-Hypothese beschreibt: Wird ein angestrebtes Ziel blockiert, entsteht Frustration als innerer Spannungszustand. Diese kann sich in Aggression als beobachtbarem Verhalten entladen. Hier war das Ziel der Bühnenzutritt; die verhältnismäßige Zurückweisung blockierte es, worauf die Besucherinnen mit verbaler Aggression reagierten."},
{id:"s2024-2a",num:"2a",status:"COMPLETE",points:6,sec:360,op:"Beschreiben",
 promptDe:"Auf der Bühne entsteht plötzlich starker Rauch und unter den Besuchern bricht Panik aus. Beschreiben Sie zwei typische Erscheinungsformen von Panik.",
 promptFa:"روی صحنه دود غلیظ می‌شود و وحشت رخ می‌دهد. دو شکل رایج بروز پانیک را توصیف کنید.",
 criteria:[
  {code:"C1",de:"Paniksturm: unkontrollierte Flucht, Gedränge",fa:"هجوم وحشت: فرار کنترل‌نشده و ازدحام",max:3,groups:[["paniksturm"],["fliehen","flucht","rennen","stuerzen"],["unkontrolliert","kopflos","gedraenge","draengen"]],bad:[]},
  {code:"C2",de:"Panikstarre: bewegungslos, wie gelähmt",fa:"انجماد وحشت: بی‌حرکت مثل فلج",max:3,groups:[["panikstarre"],["bewegungslos","gelaehmt","erstarrt","nicht bewegen"],["gefahrenbereich","bleiben","verharren"]],bad:[]}],
 vocab:[
  {term:"der Paniksturm",defDe:"Menschen fliehen unkontrolliert und kopflos.",fa:"هجوم وحشت؛ فرار بی‌هدف.",ex:"Beim Paniksturm entsteht gefährliches Gedränge."},
  {term:"die Panikstarre",defDe:"Personen sind vor Schreck wie gelähmt.",fa:"انجماد وحشت؛ قفل‌شدن از ترس.",ex:"Bei Panikstarre spreche ich die Person direkt an."},
  {term:"der Rauch",defDe:"Gas und Teilchen aus einem Feuer.",fa:"دود.",ex:"Starker Rauch löst Panik aus."},
  {term:"das Gedränge",defDe:"Viele Menschen drücken eng gegeneinander.",fa:"ازدحام و فشار جمعیت.",ex:"Gedränge ist lebensgefährlich."}],
 lab:{builder:{target:"Beim Paniksturm fliehen Menschen unkontrolliert vor der Gefahr.",blocks:["vor der Gefahr.","Beim Paniksturm","unkontrolliert","fliehen Menschen"]},
      cloze:{text:"Paniksturm bedeutet Flucht, Panikstarre bedeutet ___.",missing:["Bewegungslosigkeit"],options:["Bewegungslosigkeit","Musik","Ruhe"]}},
 beginner:"Paniksturm: Die Menschen rennen weg und drängen. Panikstarre: Die Menschen können sich nicht bewegen.",
 exam:"1. Paniksturm: Menschen fliehen unkontrolliert und kopflos vor der Gefahr, wodurch Gedränge entsteht. 2. Panikstarre: Personen sind vor Schreck wie gelähmt, können sich nicht mehr bewegen und verharren im Gefahrenbereich.",
 pro:"Man unterscheidet den Paniksturm mit ungerichteter Fluchtbewegung, Verlust der Selbstkontrolle und lebensgefährlichem Gedränge von der Panikstarre, bei der Betroffene trotz erkannter Gefahr handlungsunfähig im Gefahrenbereich verharren und gezielt angesprochen und geführt werden müssen."},
{id:"s2024-2b",num:"2b",status:"COMPLETE",points:4,sec:300,op:"Nennen und erklären",
 promptDe:"Nennen und erklären Sie vier Bedingungen, die eine Panik in einer Menschenmenge verstärken können.",
 promptFa:"چهار عامل که وحشت در جمعیت را تشدید می‌کنند نام ببر و توضیح بده.",
 criteria:[
  {code:"C1",de:"Räumliche Enge und Gedränge",fa:"فضای تنگ و ازدحام",max:1,groups:[["enge","gedraenge","zu viele menschen","dicht"]],bad:[]},
  {code:"C2",de:"Dunkelheit, Rauch, schlechte Sicht",fa:"تاریکی، دود و دید کم",max:1,groups:[["dunkelheit","dunkel","rauch","schlechte sicht","nichts sehen"]],bad:[]},
  {code:"C3",de:"Unbekannte oder blockierte Fluchtwege",fa:"مسیر فرار ناشناخته یا مسدود",max:1,groups:[["fluchtwege","notausgang","ausgang"],["unbekannt","unbekannte","blockiert","blockierte","versperrt","nicht kennen"]],bad:[]},
  {code:"C4",de:"Fehlende Information und Durchsagen",fa:"نبود اطلاعات و اطلاع‌رسانی",max:1,groups:[["information","durchsage","ansage","keine information","geruechte"]],bad:[]}],
 vocab:[
  {term:"das Gedränge",defDe:"Viele Menschen drücken eng gegeneinander.",fa:"ازدحام و فشار جمعیت.",ex:"Enge und Gedränge verstärken Panik."},
  {term:"der Fluchtweg",defDe:"Weg, über den Menschen sicher fliehen können.",fa:"مسیر فرار.",ex:"Fluchtwege müssen frei und bekannt sein."},
  {term:"die Durchsage",defDe:"Eine Information über Lautsprecher.",fa:"اطلاع‌رسانی با بلندگو.",ex:"Ruhige Durchsagen verhindern Gerüchte."}],
 lab:{builder:{target:"Enge, Rauch, blockierte Fluchtwege und fehlende Information verstärken Panik.",blocks:["verstärken Panik.","Enge, Rauch,","blockierte Fluchtwege","und fehlende Information"]},
      cloze:{text:"Freie ___ und ruhige ___ senken Panik.",missing:["Fluchtwege","Durchsagen"],options:["Fluchtwege","Durchsagen","Musik","Alkohol"]}},
 beginner:"Enge macht Panik schlimmer. Rauch und Dunkelheit auch. Blockierte Ausgänge auch. Keine Information auch.",
 exam:"Panik wird verstärkt durch räumliche Enge und Gedränge, durch Dunkelheit und Rauch mit schlechter Sicht, durch unbekannte oder blockierte Fluchtwege sowie durch fehlende Information und Durchsagen, weil dann Gerüchte entstehen.",
 pro:"Verstärkend wirken hohe Personendichte mit Gedränge, eingeschränkte Sicht durch Dunkelheit oder Rauch, unbekannte beziehungsweise versperrte Flucht- und Rettungswege und ein Informationsdefizit ohne klare Durchsagen; hinzu kommen können Alkohol und Lärm. Gegenmaßnahmen sind freie Rettungswege, Beleuchtung, ruhige Durchsagen und geschultes Personal."}
];

const LAB_FA={"s2024-1a": {"builderFa": "از روی حفاظت از خود فاصله ایمنی نگه می‌دارم.", "clozeFa": "آرام با تماشاگران صحبت می‌کنم و خطر را توضیح می‌دهم.", "optFa": {"ruhig": "آرام", "aggressiv": "پرخاشگرانه", "Gefahr": "خطر", "Musik": "موسیقی"}}, "s2024-1b": {"builderFa": "ناکامی یک احساس است، پرخاشگری یک رفتار است.", "clozeFa": "هدف مسدودشده ناکامی می‌سازد، توهین پرخاشگری است.", "optFa": {"Frustration": "ناکامی", "Aggression": "پرخاشگری", "Ruhe": "آرامش", "Hilfe": "کمک"}}, "s2024-2a": {"builderFa": "در هجوم وحشت مردم بی‌کنترل از خطر فرار می‌کنند.", "clozeFa": "هجوم وحشت یعنی فرار، انجماد وحشت یعنی بی‌حرکتی.", "optFa": {"Bewegungslosigkeit": "بی‌حرکتی", "Musik": "موسیقی", "Ruhe": "آرامش"}}, "s2024-2b": {"builderFa": "تنگی، دود، مسیرهای فرار مسدود و نبود اطلاعات وحشت را بیشتر می‌کند.", "clozeFa": "مسیرهای فرار آزاد و اطلاع‌رسانی آرام وحشت را کم می‌کند.", "optFa": {"Fluchtwege": "مسیرهای فرار", "Durchsagen": "اطلاع‌رسانی‌ها", "Musik": "موسیقی", "Alkohol": "الکل"}}};
let V={mode:"LEARN",qid:null,step:0,built:[],cloze:[],timer:null,left:0,started:0,showFa:false,pop:"",result:null};
const wrap=()=>document.getElementById("gameWrap");
const GF=()=>window.GameFeedback;
const fb=(ok,fa,milestone,item)=>{const g=GF();if(g)g.record("micro",ok,fa,{milestone:!!milestone,item});};
const fbHtml=()=>{const g=GF();return g?g.score("micro")+g.banner("micro"):"";};
const fbGrade=(total,max,fa,item)=>fb(total>=max*0.7,fa+" امتیاز: "+total+" از "+max+".",total>=max*0.9,item);

const q=()=>QUESTIONS.find(x=>x.id===V.qid);
function head(title){return `<div class="mc-wrap"><div class="mc-head"><h2>🧩 MICRO-CARDS v88 · ${esc(title)}</h2>`+fbHtml()+`
<p><span class="mc-local">حالت محلی · Local Mode — Supabase هنوز وصل نیست</span></p>
<label>کمک فارسی / Scaffolding: <b id="mcLvl">L${S.level}</b></label>
<input class="mc-slider" type="range" min="1" max="3" step="1" value="${S.level}" oninput="microLevel(this.value)" aria-label="Scaffolding Level">
<div class="mc-levels"><span><b>L1</b> فارسی کامل</span><span><b>L2</b> ترجمه کلمه با لمس</span><span><b>L3</b> فقط آلمانی</span></div></div>`;}
window.microLevel=v=>{S.level=+v;save();const e=document.getElementById("mcLvl");if(e)e.textContent="L"+v;microRender();};
function deBlock(text){ // L2: tap words
 if(S.level!==2)return `<div class="mc-de" dir="ltr">${esc(text)}</div>`;
 const html=text.split(/(\s+)/).map(w=>{const k=norm(w);return DICT[k]?`<button type="button" class="mc-word" onclick="microWord('${k}')">${esc(w)}</button>`:esc(w);}).join("");
 return `<div class="mc-de" dir="ltr">${html}</div>${V.pop?`<div class="mc-pop" dir="rtl">${esc(V.pop)}</div>`:""}`;}
window.microWord=k=>{V.pop=k+" = "+(DICT[k]||"");microRender();};
function faBlock(text){return `<div class="mc-fa" dir="rtl"><b>ترجمه ساده:</b> ${esc(text)}</div>`;}
window.microToggleFa=()=>{V.showFa=!V.showFa;microRender();};
function speak(text){try{const u=new SpeechSynthesisUtterance(text);u.lang="de-DE";u.rate=.92;speechSynthesis.cancel();speechSynthesis.speak(u);}catch(e){}}
window.microSpeak=()=>{const x=q();speak(V.step===0?SCENARIO.de:x.promptDe);};

function microHome(){
 stopTimer();V.qid=null;
 const due=Object.values(S.fsrs).filter(c=>c.due<=Date.now()).length;
 wrap().innerHTML=head("Sommer 2024 · Verhalten")+
 `<div class="mc-card"><p>هر صفحه فقط یک کار: سناریو ← کلمات (حداکثر ۵) ← آزمایشگاه زبان ← پاسخ آلمانی ← نتیجه با معیارها.</p>
 <p>تلاش‌های ذخیره‌شده روی گوشی: <b>${S.attempts.length}</b> · مرور FSRS محلی سررسیدشده: <b>${due}</b></p>
 <div class="mc-actions"><button class="mc-btn ${V.mode==="LEARN"?"":"ghost"}" onclick="microMode('LEARN')">📖 یادگیری Learn</button>
 <button class="mc-btn ${V.mode==="EXAM"?"":"ghost"}" onclick="microMode('EXAM')">⏱ آزمون Exam</button></div></div>`+
 QUESTIONS.map(x=>{const inc=x.status==="INCOMPLETE_SOURCE";
  if(V.mode==="EXAM"&&inc)return `<div class="mc-q"><b>Aufgabe ${x.num}</b> · ${x.points} Punkte <span class="mc-badge warn">In Vorbereitung — در آزمون نیست</span></div>`;
  return `<button class="mc-q" onclick="microOpen('${x.id}')"><b>Aufgabe ${x.num}</b> · ${esc(x.op)} · ${x.points} Punkte ${inc?'<span class="mc-badge warn">In Vorbereitung · منبع ناقص</span>':'<span class="mc-badge">COMPLETE</span>'}<br><span dir="ltr">${esc(x.promptDe)}</span><br><small class="fa-under" dir="rtl" lang="fa">${esc(x.promptFa)}</small></button>`;}).join("")+
 `</div>`;
}
window.microMode=m=>{V.mode=m;microHome();};
window.microOpen=id=>{V={...V,qid:id,step:V.mode==="EXAM"?3:0,built:[],cloze:[],showFa:false,pop:"",result:null};if(V.mode==="EXAM")startTimer();microRender();};
function nav(back,next,nextLabel){return `<div class="mc-actions">${back?`<button class="mc-btn ghost" onclick="microStep(${back})">⬅ قبلی</button>`:`<button class="mc-btn ghost" onclick="microHome()">فهرست</button>`}${next!==null?`<button class="mc-btn" onclick="microStep(${next})">${nextLabel||"بعدی ➡"}</button>`:""}</div>`;}
window.microStep=n=>{V.step=n;V.pop="";if(n===3)startTimer();else stopTimer();microRender();window.scrollTo(0,0);};
function microRender(){if(!V.qid)return microHome();const x=q();const inc=x.status==="INCOMPLETE_SOURCE";
 let h=head("Aufgabe "+x.num+" · "+x.points+" Punkte");
 if(V.step===0){h+=`<div class="mc-card"><div class="mc-step">۱ از ۵ · سناریو / Szenario</div>${deBlock(SCENARIO.de)}${faBlock(SCENARIO.fa)}
  <button class="mc-btn ghost" onclick="microSpeak()">🔊 گوش دادن آلمانی</button>
  <div class="mc-step" style="margin-top:14px">سؤال / Aufgabe ${x.num} · ${esc(x.op)}</div>${deBlock(x.promptDe)}${faBlock(x.promptFa)}
  ${inc?`<p><span class="mc-badge warn">In Vorbereitung — منبع ناقص؛ فقط یادگیری، بدون آزمون و بدون نمره</span></p>`:""}</div>`+nav(null,inc?null:1);}
 else if(V.step===1){h+=`<div class="mc-card"><div class="mc-step">۲ از ۵ · کلمات کلیدی (حداکثر ۵)</div>`+
  x.vocab.slice(0,5).map(v=>`<div class="mc-vocab"><b dir="ltr">${esc(v.term)}</b><div class="mc-de" dir="ltr">${esc(v.defDe)}<br><i>${esc(v.ex)}</i></div><div class="mc-fa" dir="rtl">${esc(v.fa)}</div></div>`).join("")+`</div>`+nav(0,2);}
 else if(V.step===2){const b=x.lab.builder,c=x.lab.cloze;
  h+=`<div class="mc-card"><div class="mc-step">۳ از ۵ · آزمایشگاه زبان / Language Lab</div>
  <p>جمله را با لمس بلوک‌ها بساز:</p><div class="mc-de" dir="ltr">${esc(b.target)}<small class="fa-under" dir="rtl" lang="fa"><b>ترجمه ساده:</b> ${esc(LAB_FA[x.id].builderFa)}</small></div><div class="mc-built" dir="ltr">${esc(V.built.join(" "))||"…"}</div>
  <div class="mc-blocks">${b.blocks.map((bl,i)=>`<button class="mc-block ${V.built.includes(bl)?"used":""}" ${V.built.includes(bl)?"disabled":""} onclick="microBlock(${i})">${esc(bl)}</button>`).join("")}</div>
  <button class="mc-btn ghost" onclick="microBlockReset()">از اول</button>
  <p id="mcBuildMsg">${V.built.join(" ")===b.target?"✅ درست شد!":""}</p>
  <hr><p>جای خالی را پر کن:</p><div class="mc-de" dir="ltr">${esc(c.text)}<small class="fa-under" dir="rtl" lang="fa"><b>ترجمه ساده:</b> ${esc(LAB_FA[x.id].clozeFa)}</small></div>
  <div class="mc-blocks">${c.options.map(o=>`<button class="mc-block ${V.cloze.includes(o)?"used":""}" onclick="microCloze('${esc(o)}')"><span dir="ltr">${esc(o)}</span><small class="fa-under" dir="rtl" lang="fa">${esc(LAB_FA[x.id].optFa[o]||"")}</small></button>`).join("")}</div>
  <p>${V.cloze.length?esc(V.cloze.join(" / "))+(JSON.stringify(V.cloze)===JSON.stringify(c.missing)?" ✅":""):""}</p></div>`+nav(1,3,"نوشتن پاسخ ➡");}
 else if(V.step===3){h+=`<div class="mc-card"><div class="mc-step">۴ از ۵ · پاسخ تو به آلمانی</div>
  <div class="mc-de" dir="ltr">${esc(x.promptDe)}</div>${faBlock(x.promptFa)}
  <p>⏱ <span class="mc-timer" id="mcTimer">${fmt(V.left)}</span> · ${x.points} Punkte · اول خودت بنویس، مدل بعد از تحویل.</p>
  <textarea class="mc-answer" id="mcAnswer" dir="ltr" lang="de" placeholder="Schreiben Sie hier auf Deutsch …"></textarea>
  <div class="mc-actions"><button class="mc-btn ghost" onclick="microVoice()">🎤 گفتن آلمانی</button>
  <button class="mc-btn" onclick="microSubmit()">تحویل و تصحیح ✅</button></div></div>`+nav(2,null);}
 else if(V.step===4&&V.result){const r=V.result;
  h+=`<div class="mc-card"><div class="mc-step">۵ از ۵ · نتیجه / Ergebnis</div>
  <div class="mc-score"><div>محتوا / Inhalt<b>${r.total} / ${x.points}</b></div><div>زبان آلمانی / Sprache<b>${r.language} / 100</b></div></div>
  ${r.criteria.map(c=>`<div class="mc-crit"><span class="${c.status==="MET"?"mc-met":c.status==="PARTIAL"?"mc-part":c.status==="CONTRADICTED"?"mc-contra":"mc-miss"}">${c.status}</span> <b dir="ltr">${esc(c.de)}</b> — ${c.points}/${c.max}<br><span dir="rtl">${esc(c.fa)} · ${esc(c.reason)}</span></div>`).join("")}
  <p dir="rtl">${esc(r.feedbackFa)}</p>
  <h3>پاسخ ساده</h3><div class="mc-de" dir="ltr">${esc(x.beginner)}<small class="fa-under" dir="rtl" lang="fa"><b>ترجمه ساده:</b> ${esc(x.promptFa)} پاسخ مدل همین نکته‌ها را به آلمانی ساده می‌گوید.</small></div>
  <h3>پاسخ امتحانی</h3><div class="mc-de" dir="ltr">${esc(x.exam)}<small class="fa-under" dir="rtl" lang="fa"><b>ترجمه ساده:</b> همان پاسخ، کامل‌تر و با جمله‌های امتحانی؛ معیارهای فارسی بالا را با آن مقایسه کن.</small></div>
  <h3>پاسخ حرفه‌ای</h3><div class="mc-de" dir="ltr">${esc(x.pro)}<small class="fa-under" dir="rtl" lang="fa"><b>ترجمه ساده:</b> همان پاسخ در سطح حرفه‌ای؛ معنی‌اش همان معیارهای فارسی بالاست.</small></div>
  <p><span class="mc-local">معیارهای جاافتاده در مرور FSRS محلی ذخیره شدند</span></p></div>
  <div class="mc-actions"><button class="mc-btn ghost" onclick="microHome()">فهرست سؤال‌ها</button><button class="mc-btn" onclick="microOpen('${x.id}')">دوباره تمرین</button></div>`;}
 wrap().innerHTML=h+"</div>";
}
window.microBlock=i=>{const b=q().lab.builder;const word=b.blocks[i];
 const order=b.blocks.slice().sort((a,c)=>b.target.indexOf(a)-b.target.indexOf(c));
 const ok=word===order[V.built.length];
 if(ok)V.built.push(word);
 fb(ok,ok?"بلوک درست در جای درست نشست.":"این بلوک الان نمی‌آید؛ ترتیب جمله را چک کن.",
  ok&&V.built.join(" ")===b.target);microRender();};
window.microBlockReset=()=>{V.built=[];microRender();};
window.microCloze=o=>{const m=q().lab.cloze.missing;const ok=o===m[V.cloze.length];
 if(ok&&V.cloze.length<m.length)V.cloze.push(o);
 fb(ok,ok?"جای خالی درست پر شد.":"این کلمه اینجا نمی‌نشیند؛ دوباره تلاش کن.",
  ok&&V.cloze.length>=m.length);microRender();};
const fmt=s=>String(Math.floor(s/60)).padStart(2,"0")+":"+String(s%60).padStart(2,"0");
function startTimer(){stopTimer();V.left=q().sec;V.started=Date.now();V.timer=setInterval(()=>{V.left=Math.max(0,V.left-1);const e=document.getElementById("mcTimer");if(e)e.textContent=fmt(V.left);if(!V.left)stopTimer();},1000);}
function stopTimer(){if(V.timer)clearInterval(V.timer);V.timer=null;}
window.microVoice=()=>{const SR=window.SpeechRecognition||window.webkitSpeechRecognition;const ta=document.getElementById("mcAnswer");
 if(!SR){alert("مرورگر این گوشی تشخیص صدا ندارد؛ بنویس.");return;}
 const r=new SR();r.lang="de-DE";r.interimResults=false;r.onresult=e=>{ta.value+=(ta.value?" ":"")+e.results[0][0].transcript;};r.onerror=()=>alert("صدا گرفته نشد؛ دوباره تلاش کن یا بنویس.");r.start();};

/* Local semantic rubric grading: concept groups + synonyms, anti keyword-stuffing:
   a criterion needs its concept groups in connected text, not isolated word lists. */
function grade(x,text){
 const n=" "+norm(text)+" ";
 const words=n.trim().split(/\s+/).filter(Boolean);
 const sentences=text.split(/[.!?]+/).filter(s=>s.trim().length>2);
 let total=0;const out=[];
 for(const c of x.criteria){
  const contradicted=(c.bad||[]).some(b=>n.includes(" "+norm(b)));
  const hits=c.groups.map(g=>g.some(v=>n.includes(norm(v))));
  const ratio=hits.filter(Boolean).length/c.groups.length;
  let status,points,reason;
  if(contradicted){status="CONTRADICTED";points=0;reason="جمله خطرناک/متناقض با این معیار نوشتی.";}
  else if(ratio===1&&words.length>=12&&(sentences.length>=2||(text.match(/,/g)||[]).length>=3)){status="MET";points=c.max;reason="مفهوم کامل و در جمله توضیح داده شد.";}
  else if(ratio>=0.5){status="PARTIAL";points=Math.round(c.max*ratio*2)/2;if(points>=c.max)points=c.max-0.5;if(sentences.length<1||words.length<12)points=Math.min(points,Math.round(c.max*0.25*2)/2);reason="بخشی از مفهوم هست؛ کامل‌تر توضیح بده.";}
  else{status="MISSED";points=0;reason="این مفهوم در پاسخ نیست.";}
  total+=points;out.push({...c,status,points,reason});
 }
 total=Math.round(total*2)/2;
 // Language score separate from content
 let lang=0;const t=text.trim();
 if(words.length>=15)lang+=25;else if(words.length>=8)lang+=15;else if(words.length>=3)lang+=7;
 if(sentences.length>=3)lang+=25;else if(sentences.length>=2)lang+=17;else if(sentences.length>=1)lang+=8;
 if(/^[A-ZÄÖÜ]/.test(t))lang+=10;
 if(/[.!?]$/.test(t))lang+=10;
 const connectors=["zuerst","anschliessend","danach","deshalb","weil","wenn","bei bedarf","abschliessend","dagegen","wodurch"];
 lang+=Math.min(20,connectors.filter(c=>n.includes(c)).length*7);
 if(/\b(ich|sie|die|der|das|und|ist|sind)\b/.test(n))lang+=10;
 lang=Math.min(100,lang);
 const missed=out.filter(c=>c.status!=="MET").map(c=>c.fa);
 return{total,language:lang,criteria:out,feedbackFa:missed.length?("نکته‌های ناقص: "+missed.join("، ")+". جمله مدل را مقایسه کن و دوباره با جمله‌های خودت بنویس."):"همه معیارها کامل شد. آفرین؛ حالا با سطح کمک کمتر (L2 یا L3) دوباره تمرین کن."};
}
function scheduleFSRS(x,result){ // FSRS-like local: missed/partial due soon, met later
 const now=Date.now();
 result.criteria.forEach(c=>{const id=x.id+":"+c.code;const old=S.fsrs[id]||{reps:0,lapses:0,stability:0,difficulty:5,state:0};
  if(c.status==="MET"){old.reps++;old.state=2;old.stability=Math.min(90,(old.stability||1)*2.2);old.due=now+Math.round(old.stability)*864e5;}
  else{old.lapses++;old.state=3;old.stability=0.5;old.difficulty=Math.min(10,old.difficulty+0.5);old.due=now+(c.status==="PARTIAL"?864e5:36e5);}
  old.lastReview=now;S.fsrs[id]=old;});
}
window.microSubmit=()=>{const x=q();const ta=document.getElementById("mcAnswer");const text=(ta.value||"").trim();
 if(text.length<3){alert("اول پاسخ آلمانی را بنویس.");return;}
 stopTimer();const r=grade(x,text);V.result=r;
 S.attempts.push({qid:x.id,mode:V.mode,level:S.level,text,total:r.total,max:x.points,language:r.language,durationSec:Math.round((Date.now()-V.started)/1000),at:new Date().toISOString(),criteria:r.criteria.map(c=>({code:c.code,status:c.status,points:c.points,max:c.max}))});
 scheduleFSRS(x,r);save();fbGrade(r.total,x.points,r.feedbackFa,{de:x.promptDe,fa:x.promptFa,correctDe:x.exam,explainFa:r.feedbackFa});V.step=4;microRender();window.scrollTo(0,0);};
window.microHome=microHome;window.microRender=microRender;
window.openMicro=function(){if(typeof openGame==="function")openGame();microHome();};
window.MICRO_QUESTIONS=QUESTIONS;window.MICRO_LAB_FA=LAB_FA;window.MICRO_SCENARIO=SCENARIO;window.microGrade=grade;
})();
