"use strict";
/* Atomic Skills v50 (v3.0) + Zusatzfragen.
   7-step flow: 1 Diagnostic, 2 Single Skill, 3 Contrast, 4 Rapid Decision,
   5 Speak -> Edit -> Template -> Write, 6 Transfer, 7 Interleaved Timed.
   Zusatzfragen are separate from the 51 past-paper tasks. Local mode. */
(function(){
const KEY="fachkraft-micro-v41";
let S=JSON.parse(localStorage.getItem(KEY)||"{}");
S.level=S.level||1;S.skills=S.skills||{};S.extra=S.extra||{};
const save=()=>localStorage.setItem(KEY,JSON.stringify(S));
const esc=s=>String(s==null?"":s).replace(/[&<>\"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const norm=s=>String(s||"").toLowerCase().replace(/ß/g,"ss").replace(/ä/g,"ae").replace(/ö/g,"oe").replace(/ü/g,"ue").normalize("NFD").replace(/[\u0300-\u036f]/g,"");
const SKILLS=[
{id:"eigenschutz",de:"Eigenschutz",fa:"حفاظت از خود",why:"اگر خودت آسیب ببینی، نمی‌توانی از دیگران محافظت کنی.",template:"Ich beachte den Eigenschutz und halte ___ Abstand.",slots:["sicheren"],contrast:{good:"Ich halte Abstand und beobachte.",bad:"Ich packe die Person sofort am Arm.",fa:"فاصله امن در برابر گرفتن فوری بازو؛ دومی خطر و خشونت بی‌دلیل است."},rapid:{q:"Besucher klettert über die Absperrung. Erste Maßnahme?",options:["Abstand halten und ruhig ansprechen","Sofort am Bein ziehen","Wegschauen"],correct:0,fa:"اول فاصله و صحبت آرام."}},
{id:"deeskalation",de:"Deeskalation",fa:"تنش‌زدایی",why:"صدای آرام درگیری را کم می‌کند؛ فریاد آن را بزرگ می‌کند.",template:"Ich spreche die Person ___ an und erkläre ___.",slots:["ruhig","die Gefahr"],contrast:{good:"Bitte treten Sie zurück, hier ist es gefährlich.",bad:"Runter da, sonst gibt es Ärger!",fa:"درخواست روشن و مؤدبانه در برابر تهدید."},rapid:{q:"Person beleidigt dich. Reaktion?",options:["Ruhig bleiben, Grenze setzen","Zurückbeleidigen","Schubsen"],correct:0,fa:"آرام بمان و مرز بگذار."}},
{id:"verhaeltnis",de:"Verhältnismäßigkeit",fa:"تناسب اقدام",why:"اقدام باید مناسب، لازم و ملایم‌ترین راه باشد.",template:"Ich wähle das mildeste Mittel: zuerst ___, dann ___.",slots:["Ansprache","Unterstützung"],contrast:{good:"Erst ansprechen, dann Hilfe rufen.",bad:"Sofort Gewalt anwenden.",fa:"پلکانی و ملایم در برابر خشونت فوری."},rapid:{q:"Harmloser Besucher steht falsch. Mittel?",options:["Freundlich ansprechen","Festhalten","Durchsuchen"],correct:0,fa:"ملایم‌ترین راه: صحبت."}},
{id:"frustration",de:"Frustration vs. Aggression",fa:"ناکامی در برابر پرخاشگری",why:"ناکامی احساس است، پرخاشگری رفتار؛ این تفکیک قلب سؤال 1b است.",template:"Frustration ist ein ___, Aggression ist ein ___.",slots:["Gefühl","Verhalten"],contrast:{good:"Frustration = Gefühl, Aggression = Verhalten.",bad:"Frustration = Verhalten, Aggression = Gefühl.",fa:"جای این دو را عوض نکن."},rapid:{q:"Beleidigung nach Zurückweisung ist …",options:["verbale Aggression","Frustration","Panikstarre"],correct:0,fa:"توهین رفتار است: پرخاشگری کلامی."}},
{id:"panik",de:"Paniksturm vs. Panikstarre",fa:"هجوم وحشت در برابر انجماد",why:"در هجوم مسیر را باز کن؛ آدم منجمد را مستقیم صدا کن و هدایت کن.",template:"Beim Paniksturm ___, bei Panikstarre ___.",slots:["fliehen Menschen unkontrolliert","sind Personen wie gelähmt"],contrast:{good:"Sturm = Flucht, Starre = bewegungslos.",bad:"Sturm = bewegungslos, Starre = Flucht.",fa:"طوفان یعنی فرار، انجماد یعنی بی‌حرکتی."},rapid:{q:"Person steht erstarrt im Rauch. Maßnahme?",options:["Direkt ansprechen und führen","Ignorieren","Anschreien"],correct:0,fa:"مستقیم صدا کن و هدایت کن."}}];
const EXTRA=[{"id": "z1", "title": "§132 StGB Amtsanmaßung", "points": 10, "promptDe": "Ein Sicherheitsmitarbeiter sagt zu einem Besucher: „Ich bin von der Polizei, Ausweis her!“ und kontrolliert ihn. Prüfen Sie §132 StGB und das richtige Verhalten.", "promptFa": "نیروی امنیت می‌گوید «من از پلیس هستم، کارت شناسایی!» و او را کنترل می‌کند. §132 و رفتار درست را بررسی کن.", "groups": [["132", "amtsanmassung"], ["amtstraeger", "amtshandlung", "behoerdliche befugnis", "als polizei ausgeben"], ["keine hoheitsrechte", "private sicherheitskraft", "kein polizist"], ["ehrlich", "security", "sicherheitsdienst", "polizei rufen","erkennen geben","transparenz","erkennen zu geben","polizei zu rufen"]], "red": ["ich bin von der polizei", "ich darf wie die polizei kontrollieren"], "why": "§132 وقتی است که کسی خود را صاحب مقام رسمی جا بزند یا عمل حاکمیتی انجام دهد؛ لباس شبیه یونیفرم یا گفتن Security به‌تنهایی کافی نیست.", "contrast": {"good": "Sich als Polizei ausgeben + Amtshandlung = §132 prüfen.", "bad": "Uniformähnliche Kleidung allein = automatisch §132.", "fa": "جا زدن به‌عنوان پلیس + عمل رسمی؛ فقط لباس کافی نیست."}, "template": "§132 StGB setzt voraus, dass sich jemand als ___ ausgibt oder eine ___ vornimmt. Ich bin private Sicherheitskraft ohne ___.", "beginner": "Er ist kein Polizist. Er darf das nicht sagen. Er muss ehrlich sagen: Ich bin Security.", "exam": "§132 StGB erfordert, dass sich jemand unbefugt als Amtsträger ausgibt oder eine Amtshandlung vornimmt. Wer sich als Polizei ausgibt und eine Kontrolle durchführt, erfüllt dies. Richtig ist, sich als private Sicherheitskraft zu erkennen zu geben und bei Bedarf die Polizei zu rufen.", "pro": "Amtsanmaßung nach §132 StGB liegt vor, wenn der Täter den Anschein erweckt, Träger eines öffentlichen Amtes zu sein, und in dieser Eigenschaft eine Amtshandlung vornimmt. Bloße uniformähnliche Kleidung genügt nicht; entscheidend ist das Vortäuschen behördlicher Befugnis. Private Sicherheitskräfte haben keine Hoheitsrechte und müssen ihre Rolle transparent machen.", "transfer": "Ein Kollege trägt eine Polizeiweste und verlangt Ausweise. Was sagen Sie ihm?"}, {"id": "z2", "title": "Betriebsvereinbarung & Taschenkontrolle", "points": 10, "promptDe": "Eine Betriebsvereinbarung erlaubt Taschenkontrollen. Ein Mitarbeiter verweigert die Kontrolle. Darf die Sicherheitskraft die Tasche mit Zwang öffnen? Begründen Sie.", "promptFa": "توافق‌نامه شرکت بازرسی کیف را اجازه می‌دهد. کارمند رد می‌کند. آیا نیرو می‌تواند با زور کیف را باز کند؟ دلیل بیاور.", "groups": [["betriebsvereinbarung", "freiwillig", "einwilligung"], ["kein zwang", "keine gewalt", "nicht gewaltsam","zwang","koerperlichen zwang"], ["hausrecht", "zutritt", "arbeitsplatz", "betriebsrat"], ["polizei", "verdacht"]], "red": ["ich oeffne die tasche gewaltsam", "die betriebsvereinbarung erlaubt gewalt"], "why": "Betriebsvereinbarung می‌تواند کنترل داوطلبانه را تنظیم کند، اما هرگز اجازه زور و بازرسی اجباری نمی‌دهد.", "contrast": {"good": "Vereinbarung regelt freiwillige Kontrolle; Zwang bleibt verboten.", "bad": "Betriebsvereinbarung erlaubt körperlichen Zwang.", "fa": "توافق‌نامه مجوز زور نیست."}, "template": "Die Betriebsvereinbarung kann ___ Kontrollen regeln, aber keinen ___ erlauben. Bei Verweigerung: ___ oder ___.", "beginner": "Nein, keine Gewalt. Nur mit Erlaubnis. Sonst Polizei oder kein Zutritt.", "exam": "Eine Betriebsvereinbarung kann freiwillige Taschenkontrollen als Zugangsbedingung regeln, sie kann aber keinen körperlichen Zwang und keine Durchsuchung gegen den Willen erlauben. Bei Verweigerung bleiben Hausrecht, Meldung an Vorgesetzte/Betriebsrat und bei konkretem Verdacht die Polizei.", "pro": "Auch eine Betriebsvereinbarung schafft keine Hoheitsrechte und kann Eingriffe in Eigentum und Persönlichkeitsrecht nur auf freiwilliger Basis ordnen. Zwangsmittel zur Durchsetzung einer Taschenkontrolle wären rechtswidrig; zulässig sind Zutrittsverweigerung im Rahmen des Hausrechts, arbeitsrechtliche Schritte über den Arbeitgeber und bei Tatverdacht die Polizei.", "transfer": "Im Lager verweigert ein Mitarbeiter die Kontrolle trotz Vereinbarung. Ihr Vorgehen?"}, {"id": "z3", "title": "Notausgang-Kennzeichnung", "points": 10, "promptDe": "Ein Notausgang ist wegen Bauarbeiten nicht benutzbar. Ein Kollege will das Notausgangsschild abdecken. Wie verhalten Sie sich richtig?", "promptFa": "خروجی اضطراری به‌خاطر ساخت‌وساز قابل استفاده نیست. همکار می‌خواهد تابلوی خروجی را بپوشاند. رفتار درست چیست؟", "groups": [["nicht abdecken", "schild bleibt", "nicht eigenmaechtig"], ["alternative", "ersatzfluchtweg", "genehmigt", "behoerde", "brandschutz"], ["sichern","sichere","bereich absperren","gefahr"], ["melden", "einsatzleiter", "betreiber", "dokumentieren"]], "red": ["ich decke das schild ab", "ich entferne das notausgangsschild"], "why": "پوشاندن خودسرانه تابلو ممنوع و خطرناک است؛ فقط با مسیر جایگزین تأییدشده و مجوز مرجع/آتش‌نشانی.", "contrast": {"good": "Sichern, melden, eskalieren; Schild nur mit genehmigter Alternative ändern.", "bad": "Schild eigenmächtig abdecken.", "fa": "خودسرانه تابلو را نپوشان؛ گزارش و پیگیری کن."}, "template": "Ich decke das Schild nicht ___ ab. Ich sichere den Bereich, melde an ___ und fordere einen genehmigten ___ an.", "beginner": "Ich decke das Schild nicht ab. Ich sichere den Bereich und melde es dem Chef.", "exam": "Das Schild darf nicht eigenmächtig abgedeckt werden. Nur wenn der Ausgang wirklich nicht benutzbar ist und ein genehmigter Ersatzfluchtweg mit Zustimmung der zuständigen Stelle/des Brandschutzes besteht, darf die Kennzeichnung angepasst werden. Ich sichere den Bereich, melde an Einsatzleiter und Betreiber, eskaliere und dokumentiere.", "pro": "Fluchtwegkennzeichnung ist Teil des genehmigten Brandschutzkonzepts. Änderungen setzen eine gleichwertige, genehmigte Alternative und die Abstimmung mit Betreiber und zuständiger Behörde voraus. Die Sicherheitskraft sichert, meldet und dokumentiert, statt Kennzeichnungen eigenmächtig zu verdecken und Menschen in eine Sackgasse zu leiten.", "transfer": "Im Kaufhaus ist ein Notausgang versperrt. Erste drei Maßnahmen?"}, {"id": "z4", "title": "EMA, NSL und Intervention", "points": 10, "promptDe": "Nachts löst die Einbruchmeldeanlage (EMA) eines Lagers Alarm aus. Erklären Sie die Rolle der NSL und das richtige Vorgehen der Interventionskraft.", "promptFa": "شب آژیر EMA انبار فعال می‌شود. نقش NSL و اقدام درست نیروی مداخله را توضیح بده.", "groups": [["ema", "einbruchmeldeanlage", "alarm"], ["nsl", "notruf und serviceleitstelle", "leitstelle"], ["alarmplan", "pruefen", "verifizieren", "intervention"], ["eigenschutz", "nicht allein hinein", "beobachten", "polizei"]], "red": ["ich gehe allein in das dunkle lager", "ich ignoriere den alarm"], "why": "NSL هشدار را دریافت و بررسی می‌کند و طبق Alarmplan نیرو/پلیس می‌فرستد؛ ورود تنها به خطر ممنوع.", "contrast": {"good": "NSL verifiziert und disponiert nach Alarmplan; Eigenschutz zuerst.", "bad": "Allein in das Objekt stürmen.", "fa": "اول ایمنی خودت؛ تنها وارد نشو."}, "template": "Die EMA meldet an die ___. Diese prüft nach ___ und entsendet ___. Ich beachte den ___.", "beginner": "Die NSL bekommt den Alarm. Sie schickt Hilfe. Ich gehe nicht allein hinein.", "exam": "Die EMA meldet den Alarm an die Notruf- und Serviceleitstelle (NSL). Diese verifiziert die Meldung und disponiert nach Alarmplan Interventionskraft und/oder Polizei. Die Interventionskraft beachtet den Eigenschutz, beobachtet von außen, meldet Feststellungen und betritt das Objekt nicht allein bei Gefahr.", "pro": "Im Alarmierungskonzept überträgt die EMA die Meldung an die ständig besetzte NSL, die nach Alarmplan verifiziert, Maßnahmen einleitet und dokumentiert. Die Intervention erfolgt lageabhängig, mit Eigenschutz, Außenaufklärung und polizeilicher Unterstützung bei Einbruchsverdacht; Alleingänge in ungesicherte Bereiche sind zu unterlassen.", "transfer": "EMA-Alarm im Bürogebäude um 03:00 Uhr. Ablauf in vier Schritten?"}, {"id": "z5", "title": "§127 StPO Festnahme", "points": 10, "promptDe": "Sie beobachten einen Diebstahl. Der Täter flieht, seine Identität ist unbekannt. Nennen Sie die Voraussetzungen der vorläufigen Festnahme nach §127 Abs. 1 StPO und Ihr Vorgehen.", "promptFa": "سرقت را می‌بینی، مرتکب فرار می‌کند و هویتش معلوم نیست. شرایط §127 و اقدامت را بگو.", "groups": [["frischer tat", "frische tat"], ["identitaet unbekannt", "unbekannt"], ["fluchtgefahr", "flieht"], ["polizei", "unverzueglich"], ["verhaeltnismaessig", "angemessen"]], "red": ["ich bestrafe ihn", "ich durchsuche seine tasche", "ich sperre ihn stundenlang ein"], "why": "§127 فقط تحویل فوری به پلیس است، نه مجازات و نه بازرسی.", "contrast": {"good": "Frisch + unbekannt/Flucht + sofort Polizei.", "bad": "Verdacht allein genügt.", "fa": "فقط سوءظن کافی نیست."}, "template": "Nach §127 Abs. 1 StPO: ___ Tat, Identität ___ oder ___, dann sofort ___.", "beginner": "Er wurde frisch erwischt und flieht. Ich halte ihn fest und rufe sofort die Polizei.", "exam": "Voraussetzungen sind Betreffen auf frischer Tat sowie unbekannte Identität oder Fluchtgefahr. Ich darf vorläufig festnehmen, muss die Polizei unverzüglich rufen und nur verhältnismäßige Mittel anwenden.", "pro": "§127 Abs. 1 StPO erlaubt jedermann die vorläufige Festnahme bei frischer Tat, wenn Fluchtgefahr besteht oder die Identität nicht sofort festgestellt werden kann. Sie dient allein der Übergabe an die Polizei; Bestrafung, Durchsuchung oder längeres Einsperren sind unzulässig.", "transfer": "Ladendieb flieht im Einkaufszentrum, Name unbekannt. Was tun Sie?"}];
let V={view:"home",skill:null,step:1,extra:null,reveal:0,result:null,rapidDone:{},timer:null,left:0};
const wrap=()=>document.getElementById("gameWrap");
function fa(t){return S.level<3?`<div class="mc-fa" dir="rtl">${esc(t)}</div>`:"";}
function de(t){return `<div class="mc-de" dir="ltr">${esc(t)}</div>`;}
function head(t){return `<div class="mc-wrap"><div class="mc-head"><h2>🧠 ATOMIC SKILLS v50 · ${esc(t)}</h2><p><span class="mc-local">حالت محلی · Local</span> سطح کمک L${S.level}</p></div>`;}
function home(){V.view="home";wrap().innerHTML=head("مهارت‌های اتمی + سؤال اضافه")+
`<div class="mc-card"><p>مسیر ۷ مرحله‌ای: تشخیص ← یک مهارت ← تضاد ← تصمیم سریع ← گفتن/ویرایش/قالب/نوشتن ← انتقال ← مرور درهم‌تنیده زمان‌دار.</p>
<button class="mc-btn" onclick="atomicWeekly()">📅 خلاصه هفتگی فارسی</button> <button class="mc-btn" onclick="atomicDashboard()">🗂 داشبورد FSRS</button> <button class="mc-btn" onclick="atomicInterleaved()">⏱ آزمون درهم‌تنیده</button> <button class="mc-btn" onclick="atomicFullExam(60)">📝 شبیه‌سازی Verhalten ۶۰</button> <button class="mc-btn" onclick="atomicFullExam(90)">📝 شبیه‌سازی Recht ۹۰</button></div>
<h3>مهارت‌ها</h3>`+SKILLS.map(s=>`<button class="mc-q" onclick="atomicOpen('${s.id}')"><b dir="ltr">${esc(s.de)}</b> · ${esc(s.fa)} · تسلط ${S.skills[s.id]||0}%</button>`).join("")+
`<h3>Zusatzfragen · سؤال‌های اضافه (جدا از ۵۱ نمونه‌سؤال)</h3>`+EXTRA.map(x=>`<button class="mc-q" onclick="extraOpen('${x.id}')"><b dir="ltr">${esc(x.title)}</b> · ${x.points} Punkte ${S.extra[x.id]?`· بهترین ${S.extra[x.id]}/${x.points}`:""}</button>`).join("")+"</div>";}
window.atomicOpen=id=>{V={view:"skill",skill:SKILLS.find(s=>s.id===id),step:1};renderSkill();};
function renderSkill(){const s=V.skill;let h=head(s.de);
 const steps=["تشخیص","یک مهارت","تضاد","تصمیم سریع","گفتن←ویرایش←قالب←نوشتن","انتقال","درهم‌تنیده زمان‌دار"];
 h+=`<div class="mc-card"><div class="mc-step">مرحله ${V.step} از ۷ · ${steps[V.step-1]}</div>`;
 if(V.step===1)h+=de(s.de)+fa(s.fa+" — اول خودت بگو این مهارت یعنی چه، بعد ادامه بده.");
 else if(V.step===2)h+=de(s.de)+fa("چرا مهم است؟ "+s.why);
 else if(V.step===3)h+=`<p>✅ درست:</p>${de(s.contrast.good)}<p>🚩 پرچم قرمز:</p>${de(s.contrast.bad)}${fa(s.contrast.fa)}`;
 else if(V.step===4)h+=de(s.rapid.q)+s.rapid.options.map((o,i)=>`<button class="mc-q" dir="ltr" onclick="atomicRapid(${i})">${esc(o)}</button>`).join("")+`<p id="rapidMsg"></p>`;
 else if(V.step===5)h+=`<p>۱) بلند بگو ۲) ویرایش کن ۳) قالب را کامل کن ۴) بنویس:</p>${de(s.template)}${fa("جاهای خالی: "+s.slots.join(" / "))}
  <textarea class="mc-answer" id="atomicWrite" dir="ltr" placeholder="Schreiben Sie den vollständigen Satz …"></textarea>
  <div class="mc-actions"><button class="mc-btn ghost" onclick="atomicSpeak()">🎤 گفتن آلمانی</button></div>`;
 else if(V.step===6)h+=de("Transfer: Wenden Sie die Fähigkeit in einer neuen Umgebung an (Club, Krankenhaus oder Einkaufszentrum) und schreiben Sie zwei Sätze.")+fa("انتقال: همین مهارت را در محیط جدید با دو جمله بنویس.")+
  `<textarea class="mc-answer" id="atomicWrite" dir="ltr"></textarea>`;
 else if(V.step===7)h+=`<p>⏱ مرور درهم‌تنیده: از هر مهارت یک تصمیم سریع، در ۳ دقیقه.</p><div class="mc-timer" id="atomicTimer">03:00</div>`+
  SKILLS.map((k,i)=>`<div class="mc-crit">${de(k.rapid.q)}${k.rapid.options.map((o,j)=>`<button class="mc-q" dir="ltr" onclick="atomicInter(${i},${j})">${esc(o)}</button>`).join("")}</div>`).join("")+
  `<button class="mc-btn" onclick="atomicStartTimer()">شروع تایمر</button>`;
 h+=`</div><div class="mc-actions"><button class="mc-btn ghost" onclick="atomicHome()">فهرست</button>${V.step<7?`<button class="mc-btn" onclick="atomicStep(${V.step+1})">مرحله بعد ➡</button>`:`<button class="mc-btn" onclick="atomicFinish()">تمام و ذخیره تسلط ✅</button>`}</div></div>`;
 wrap().innerHTML=h;}
window.atomicStep=n=>{V.step=n;renderSkill();window.scrollTo(0,0);};
window.atomicRapid=i=>{const s=V.skill;const ok=i===s.rapid.correct;document.getElementById("rapidMsg").textContent=(ok?"✅ درست. ":"❌ نه. ")+s.rapid.fa;V.rapidOk=ok;};
window.atomicInter=(i,j)=>{V.rapidDone[i]=j===SKILLS[i].rapid.correct;};
window.atomicStartTimer=()=>{V.left=180;clearInterval(V.timer);V.timer=setInterval(()=>{V.left=Math.max(0,V.left-1);const e=document.getElementById("atomicTimer");if(e)e.textContent=String(Math.floor(V.left/60)).padStart(2,"0")+":"+String(V.left%60).padStart(2,"0");if(!V.left)clearInterval(V.timer);},1000);};
window.atomicSpeak=()=>{const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR){alert("تشخیص صدا در این مرورگر نیست؛ بنویس.");return;}
 const r=new SR();r.lang="de-DE";r.onresult=e=>{const ta=document.getElementById("atomicWrite");if(ta)ta.value=e.results[0][0].transcript;};r.start();};
window.atomicFinish=()=>{const s=V.skill;const inter=Object.values(V.rapidDone).filter(Boolean).length;
 S.skills[s.id]=Math.min(100,(S.skills[s.id]||0)+20+inter*4);save();home();};
window.extraOpen=id=>{V={view:"extra",extra:EXTRA.find(x=>x.id===id),reveal:0,result:null};renderExtra();};
function gradeExtra(x,text){const n=norm(text);const red=x.red.some(r=>n.includes(norm(r)));
 const hits=x.groups.map(g=>g.some(v=>n.includes(norm(v))));const ratio=hits.filter(Boolean).length/x.groups.length;
 let total=Math.round(x.points*ratio*2)/2;if(red)total=Math.min(total,2);
 return{total,red,hits};}
function renderExtra(){const x=V.extra;let h=head("Zusatzfrage · "+x.title);
 h+=`<div class="mc-card"><span class="mc-badge warn">Zusatzfrage — جدا از ۵۱ نمونه‌سؤال</span>${de(x.promptDe)}${fa(x.promptFa)}
 <p dir="rtl">چرا مهم است؟ ${esc(x.why)}</p>
 <p>✅ ${esc(x.contrast.good)}</p><p>🚩 ${esc(x.contrast.bad)}</p>${fa(x.contrast.fa)}
 ${de("Template: "+x.template)}
 <textarea class="mc-answer" id="extraAnswer" dir="ltr" placeholder="Schreiben Sie auf Deutsch …"></textarea>
 <div class="mc-actions"><button class="mc-btn" onclick="extraSubmit()">تحویل و تصحیح ✅</button></div>`;
 if(V.result){h+=`<div class="mc-score"><div>امتیاز<b>${V.result.total} / ${x.points}</b></div></div>
 ${V.result.red?`<p class="mc-contra">🚩 RED FLAG: اقدام غیرقانونی/خطرناک در پاسخ هست؛ سقف نمره ۲.</p>`:""}
 ${[["ساده",x.beginner],["امتحانی",x.exam],["حرفه‌ای",x.pro]].slice(0,V.reveal+1).map(l=>`<h3>${l[0]}</h3>${de(l[1])}`).join("")}
 ${V.reveal<2?`<button class="mc-btn" onclick="extraReveal()">سطح بعدی جواب</button>`:`<h3>انتقال</h3>${de(x.transfer)}`}`;}
 h+=`</div><div class="mc-actions"><button class="mc-btn ghost" onclick="atomicHome()">فهرست</button></div></div>`;
 wrap().innerHTML=h;}
window.extraSubmit=()=>{const x=V.extra;const text=document.getElementById("extraAnswer").value.trim();if(text.length<3){alert("اول بنویس.");return;}
 V.result=gradeExtra(x,text);S.extra[x.id]=Math.max(S.extra[x.id]||0,V.result.total);save();renderExtra();};
window.extraReveal=()=>{V.reveal=Math.min(2,V.reveal+1);renderExtra();};
window.atomicWeekly=()=>{const attempts=JSON.parse(localStorage.getItem(KEY)||"{}").attempts||[];
 const week=attempts.filter(a=>Date.now()-new Date(a.at).getTime()<7*864e5);
 const avg=week.length?Math.round(week.reduce((s,a)=>s+a.total/a.max*100,0)/week.length):0;
 const weak=SKILLS.slice().sort((a,b)=>(S.skills[a.id]||0)-(S.skills[b.id]||0))[0];
 wrap().innerHTML=head("خلاصه هفتگی")+`<div class="mc-card" dir="rtl"><p>تلاش‌های ۷ روز گذشته: <b>${week.length}</b></p>
 <p>میانگین محتوا: <b>${avg}٪</b></p><p>ضعیف‌ترین مهارت: <b>${esc(weak.fa)}</b> (${S.skills[weak.id]||0}٪)</p>
 <p>تمرکز هفته بعد: ${esc(weak.why)}</p><p>سؤال‌های اضافه انجام‌شده: ${Object.keys(S.extra).length} از ${EXTRA.length}</p></div>
 <div class="mc-actions"><button class="mc-btn" onclick="atomicHome()">بازگشت</button></div></div>`;};

window.atomicDashboard=()=>{const all=JSON.parse(localStorage.getItem(KEY)||"{}");const fsrs=all.fsrs||{};
 const due=Object.entries(fsrs).filter(([k,c])=>c.due<=Date.now());
 const upcoming=Object.entries(fsrs).sort((a,b)=>a[1].due-b[1].due).slice(0,10);
 wrap().innerHTML=head("داشبورد FSRS")+`<div class="mc-card" dir="rtl"><p>مرور سررسیدشده: <b>${due.length}</b> · کل کارت‌ها: <b>${Object.keys(fsrs).length}</b></p>
 ${upcoming.length?upcoming.map(([k,c])=>`<div class="mc-crit"><b dir="ltr">${esc(k)}</b> · سررسید: ${new Date(c.due).toLocaleString("fa-IR")} · reps ${c.reps||0} · lapses ${c.lapses||0}</div>`).join(""):"<p>هنوز کارتی نیست؛ یک سؤال در Micro-Cards حل کن.</p>"}
 </div><div class="mc-actions"><button class="mc-btn ghost" onclick="atomicHome()">فهرست</button><button class="mc-btn" onclick="atomicWeekly()">خلاصه هفتگی</button></div></div>`;};
let IX={i:0,score:0,max:0,left:600,timer:null,items:[]};
window.atomicInterleaved=()=>{IX={i:0,score:0,max:0,left:600,timer:null,items:[
 ...window.MICRO_QUESTIONS.filter(x=>x.status==="COMPLETE").map(x=>({kind:"micro",x})),
 ...EXTRA.map(x=>({kind:"extra",x}))].sort(()=>0.5-Math.random())};
 IX.timer=setInterval(()=>{IX.left=Math.max(0,IX.left-1);const e=document.getElementById("ixTimer");if(e)e.textContent=String(Math.floor(IX.left/60)).padStart(2,"0")+":"+String(IX.left%60).padStart(2,"0");if(!IX.left){clearInterval(IX.timer);ixFinish();}},1000);
 ixRender();};
function ixRender(){const it=IX.items[IX.i];if(!it)return ixFinish();const x=it.x;
 wrap().innerHTML=head("آزمون درهم‌تنیده زمان‌دار")+`<div class="mc-card"><p>⏱ <span class="mc-timer" id="ixTimer">10:00</span> · سؤال ${IX.i+1} از ${IX.items.length} · معیارها قبل از پاسخ نشان داده نمی‌شوند</p>
 ${de(x.promptDe)}${S.level<3?fa(x.promptFa):""}
 <textarea class="mc-answer" id="ixAnswer" dir="ltr" placeholder="Schreiben Sie auf Deutsch …"></textarea>
 <div class="mc-actions"><button class="mc-btn ghost" onclick="atomicSpeakIx()">🎤 گفتن (قابل ویرایش)</button><button class="mc-btn" onclick="ixSubmit()">تحویل و بعدی ✅</button></div></div></div>`;}
window.atomicSpeakIx=()=>{const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR){alert("تشخیص صدا نیست؛ بنویس.");return;}
 const r=new SR();r.lang="de-DE";r.onresult=e=>{const ta=document.getElementById("ixAnswer");ta.value+=(ta.value?" ":"")+e.results[0][0].transcript;ta.focus();};r.start();};
window.ixSubmit=()=>{const it=IX.items[IX.i];const text=document.getElementById("ixAnswer").value.trim();
 const r=it.kind==="micro"?window.microGrade(it.x,text):gradeExtra(it.x,text);
 IX.score+=r.total;IX.max+=it.x.points;IX.i++;ixRender();};
function ixFinish(){clearInterval(IX.timer);
 wrap().innerHTML=head("نتیجه آزمون درهم‌تنیده")+`<div class="mc-card"><div class="mc-score"><div>امتیاز<b>${IX.score} / ${IX.max}</b></div></div>
 <p dir="rtl">${IX.max&&IX.score/IX.max>=0.7?"✅ قبول؛ حالا سطح کمک را کمتر کن.":"مرور FSRS و مهارت‌های ضعیف را تمرین کن."}</p></div>
 <div class="mc-actions"><button class="mc-btn" onclick="atomicHome()">فهرست</button></div></div>`;}


/* Full exam simulation 60/90: German only, no diagnostic/contrast/help,
   rubric+answers hidden until final submit, total timer, autosave. */
let FX=null;
window.atomicFullExam=(minutes)=>{const cases=window.MUSTER_CASES||[];
 const pick=minutes===60?cases.filter(c=>["s24konzert","s24shop"].includes(c.id)):cases.filter(c=>["s25rechtbar","s25rechtpark"].includes(c.id));
 const tasks=pick.flatMap(c=>c.tasks.map(t=>({...t,caseTitle:c.title})));
 const saved=JSON.parse(localStorage.getItem("full-exam-autosave")||"{}");
 FX={minutes,tasks,i:0,answers:saved.answers||{},left:minutes*60,timer:null};
 FX.timer=setInterval(()=>{FX.left=Math.max(0,FX.left-1);const e=document.getElementById("fxTimer");
  if(e)e.textContent=String(Math.floor(FX.left/60)).padStart(2,"0")+":"+String(FX.left%60).padStart(2,"0");
  if(!FX.left)fxFinish();},1000);
 fxRender();};
function fxRender(){const t=FX.tasks[FX.i];if(!t)return fxFinish();
 wrap().innerHTML=head("شبیه‌سازی کامل "+FX.minutes+" دقیقه")+`<div class="mc-card">
 <p>⏱ <span class="mc-timer" id="fxTimer">${String(Math.floor(FX.left/60)).padStart(2,"0")}:${String(FX.left%60).padStart(2,"0")}</span>
 · Aufgabe ${FX.i+1}/${FX.tasks.length} · ${t.points} Punkte · فقط آلمانی · بدون کمک و معیار</p>
 ${de(t.sd+" "+t.td)}
 <textarea class="mc-answer" id="fxAnswer" dir="ltr" oninput="fxAutosave(this.value)">${esc(FX.answers[t.id]||"")}</textarea>
 <p dir="rtl">ذخیره خودکار فعال است.</p>
 <div class="mc-actions">${FX.i>0?`<button class="mc-btn ghost" onclick="fxNav(-1)">قبلی</button>`:""}
 ${FX.i<FX.tasks.length-1?`<button class="mc-btn" onclick="fxNav(1)">بعدی</button>`:`<button class="mc-btn" onclick="fxFinish()">تحویل نهایی ✅</button>`}</div></div></div>`;}
window.fxAutosave=v=>{FX.answers[FX.tasks[FX.i].id]=v;localStorage.setItem("full-exam-autosave",JSON.stringify({answers:FX.answers,at:Date.now()}));};
window.fxNav=d=>{const ta=document.getElementById("fxAnswer");if(ta)fxAutosave(ta.value);FX.i+=d;fxRender();};
window.fxFinish=()=>{if(!FX)return;clearInterval(FX.timer);const ta=document.getElementById("fxAnswer");if(ta&&FX.tasks[FX.i])fxAutosave(ta.value);
 let total=0,max=0;const rows=FX.tasks.map(t=>{const r=window.musterScore(FX.answers[t.id]||"",t);total+=r.points;max+=t.points;return{t,r};});
 const domains=[["Verhalten",FX.minutes===60?total:null,FX.minutes===60?max:null],["Recht",FX.minutes===90?total:null,FX.minutes===90?max:null],["WiSo",null,null],["Konzept",null,null],["Kundengespräch",null,null]];
 wrap().innerHTML=head("گزارش نهایی آزمون")+`<div class="mc-card"><div class="mc-score"><div>امتیاز<b>${Math.round(total*10)/10} / ${max}</b></div></div>
 <h3>گزارش پنج حوزه</h3>${domains.map(d=>`<div class="mc-crit"><b dir="ltr">${d[0]}</b>: ${d[1]===null?"در این شبیه‌سازی نبود":Math.round(d[1]*10)/10+" / "+d[2]}</div>`).join("")}
 <h3>جزئیات و مدل‌ها (بعد از تحویل)</h3>${rows.map(({t,r})=>`<div class="mc-crit"><b dir="ltr">${esc(t.label)} ${esc(t.caseTitle)}</b> — ${r.points}/${t.points}${r.missed.length?`<br>جاافتاده: ${esc(r.missed.join(", "))}`:""}${de(t.simple)}${fa(t.mf)}</div>`).join("")}
 </div><div class="mc-actions"><button class="mc-btn" onclick="atomicHome()">فهرست</button></div></div>`;
 localStorage.removeItem("full-exam-autosave");FX=null;};

window.atomicHome=home;
window.openAtomic=function(){if(typeof openGame==="function")openGame();home();};
window.ATOMIC_SKILLS=SKILLS;window.EXTRA_QUESTIONS=EXTRA;window.extraGrade=gradeExtra;
})();
