"use strict";
/* Learning Loop v89 (v2.3) — state machine per question:
   WHY -> SCENARIO -> VOCAB -> LAB -> ATTEMPT1 (hint only, no full answer)
   -> DIAGNOSTIC (user chooses root cause) -> REMEDIATION by cause
   -> GRADUAL REVEAL beginner/exam/pro (max 3 new terms, FA gloss)
   -> INDEPENDENT TRANSFER gate (new environment, same rubric).
   Max 2 retries. Adaptive scaffolding: 3 passes level up, 2 failures level down.
   Local mode until Supabase connected; mirrors schema_v2_3_delta.sql. */
(function(){
const KEY="fachkraft-micro-v41";
let S=JSON.parse(localStorage.getItem(KEY)||"{}");
S.level=S.level||1;S.loop=S.loop||{};S.scaffold=S.scaffold||{passes:0,failures:0};
const save=()=>localStorage.setItem(KEY,JSON.stringify(S));
const esc=s=>String(s==null?"":s).replace(/[&<>\"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const WHY={
"s2024-1a":{C1:"چرا مهم است؟ اگر خودت آسیب ببینی، دیگر نمی‌توانی از بقیه محافظت کنی؛ فاصله یعنی زمان واکنش.",C2:"چرا مهم است؟ صدای آرام تنش را کم می‌کند؛ فریاد، مهمان را به دشمن تبدیل می‌کند.",C3:"چرا مهم است؟ مصحح می‌خواهد خطر + درخواست روشن + تناسب را با هم ببیند؛ خشونت بی‌دلیل نمره را می‌کشد.",C4:"چرا مهم است؟ امنیت کار تیمی است و گزارش، مدرک قانونی توست."},
"s2024-1b":{C1:"چرا مهم است؟ ناکامی احساس است، نه جرم؛ اشتباه گرفتنش با رفتار یعنی از دست دادن نمره تعریف.",C2:"چرا مهم است؟ پرخاشگری رفتار قابل مشاهده است؛ همین تفکیک قلب سؤال است.",C3:"چرا مهم است؟ فعل Erläutern یعنی با مثال همین پرونده توضیح بده، نه فقط تعریف حفظی."},
"s2024-2b":{C1:"چرا؟ ازدحام فشار می‌سازد.",C2:"چرا؟ ندیدن، ترس را بزرگ می‌کند.",C3:"چرا؟ راه فرار بسته یعنی احساس دام.",C4:"چرا؟ بی‌خبری شایعه می‌سازد."},
"s2024-2a":{C1:"چرا مهم است؟ در هجوم وحشت خطر اصلی فشار جمعیت است؛ باید مسیر فرار را باز نگه داری.",C2:"چرا مهم است؟ آدم منجمد خودش حرکت نمی‌کند؛ باید مستقیم صدایش کنی و هدایتش کنی."}};
const TRANSFER={
"s2024-1a":{env:"Club / کلاب",de:"Sie arbeiten an der Tür eines Clubs. Zwei Gäste versuchen, an der Absperrung vorbei in den VIP-Bereich zu laufen. Beschreiben Sie Ihr fachgerechtes Verhalten.",fa:"درِ کلاب هستی. دو مهمان می‌خواهند از کنار نرده به بخش VIP بدوند. رفتار حرفه‌ای‌ات را توصیف کن."},
"s2024-1b":{env:"Krankenhaus / بیمارستان",de:"Im Krankenhaus darf ein Angehöriger nicht in den Behandlungsraum. Er wird wütend und beleidigt das Personal. Erläutern Sie Frustration und Aggression an diesem Beispiel.",fa:"در بیمارستان، همراه بیمار اجازه ورود به اتاق درمان ندارد. عصبانی می‌شود و به کارکنان توهین می‌کند. ناکامی و پرخاشگری را با این مثال توضیح بده."},
"s2024-2b":{env:"Stadion / ورزشگاه",de:"Im Stadion ist es eng und dunkel, ein Ausgang ist blockiert. Nennen und erklären Sie vier Bedingungen, die Panik verstärken.",fa:"ورزشگاه تنگ و تاریک است و یک خروجی مسدود است. چهار عامل تشدید وحشت را بگو."},
"s2024-2a":{env:"Einkaufszentrum / مرکز خرید",de:"Im Einkaufszentrum entsteht Rauch in einem Geschäft. Besucher geraten in Panik. Beschreiben Sie zwei typische Erscheinungsformen von Panik.",fa:"در مرکز خرید، در یک مغازه دود ایجاد می‌شود. بازدیدکنندگان وحشت می‌کنند. دو شکل رایج پانیک را توصیف کن."}};
const REVEAL_TERMS={
"s2024-1a":[{t:"Sicherheitsabstand",fa:"فاصله ایمنی"},{t:"deeskalierend",fa:"تنش‌زدا"},{t:"Verhältnismäßigkeit",fa:"تناسب اقدام"}],
"s2024-1b":[{t:"inneres Gefühl",fa:"احساس درونی"},{t:"nach außen gerichtet",fa:"رو به بیرون"},{t:"verbale Aggression",fa:"پرخاشگری کلامی"}],
"s2024-2b":[{t:"Gedränge",fa:"ازدحام"},{t:"Fluchtwege",fa:"مسیرهای فرار"},{t:"Durchsagen",fa:"اطلاع‌رسانی‌ها"}],
"s2024-2a":[{t:"Paniksturm",fa:"هجوم وحشت"},{t:"Panikstarre",fa:"انجماد وحشت"},{t:"Gedränge",fa:"ازدحام و فشار"}]};
const CAUSES=[["CONCEPT","مفهوم را نفهمیدم"],["VOCABULARY","کلمه آلمانی نداشتم"],["GRAMMAR","گرامر/جمله‌بندی"],["EXAM_TECHNIQUE","روش امتحان/فعل سؤال"]];
let V={qid:null,stage:"WHY",attempt:0,result:null,cause:null,reveal:0,transfer:null,retries:0};
const wrap=()=>document.getElementById("gameWrap");
const GF=()=>window.GameFeedback;
const fb=(ok,fa,milestone,item)=>{const g=GF();if(g)g.record("loop",ok,fa,{milestone:!!milestone,item});};
const fbHtml=()=>{const g=GF();return g?g.score("loop")+g.banner("loop"):"";};
const fbGrade=(total,max,fa,item)=>fb(total>=max*0.7,fa+" امتیاز: "+total+" از "+max+".",total>=max*0.9,item);

const q=()=>window.MICRO_QUESTIONS.find(x=>x.id===V.qid);
function head(){return `<div class="mc-wrap"><div class="mc-head"><h2>🔁 LEARNING LOOP v89 · Aufgabe ${q()?q().num:""}</h2>`+fbHtml()+`
<p><span class="mc-local">حالت محلی · Local — Supabase وصل نیست</span> سطح کمک: <b>L${S.level}</b> · قبولی پیاپی ${S.scaffold.passes}/3 · ناکامی پیاپی ${S.scaffold.failures}/2</p>
<p dir="ltr" style="font-size:.85rem">WHY → SCENARIO → VOCAB → LAB → ATTEMPT → DIAGNOSTIC → REMEDIATION → REVEAL → TRANSFER</p></div>`;}
function fa(t){return `<div class="mc-fa" dir="rtl"><b>ترجمه ساده:</b> ${esc(t)}</div>`;}
function de(t){return `<div class="mc-de" dir="ltr">${esc(t)}</div>`;}
function actions(back,next,label){return `<div class="mc-actions">${back?`<button class="mc-btn ghost" onclick="loopGo('${back}')">⬅ قبلی</button>`:`<button class="mc-btn ghost" onclick="loopHome()">فهرست</button>`}${next?`<button class="mc-btn" onclick="loopGo('${next}')">${label||"بعدی ➡"}</button>`:""}</div>`;}
window.loopGo=s=>{V.stage=s;render();window.scrollTo(0,0);};
function loopHome(){V.qid=null;wrap().innerHTML=`<div class="mc-wrap"><div class="mc-head"><h2>🔁 LEARNING LOOP v89</h2>`+fbHtml()+`
<p>اول «چرا»، بعد سناریو و کلمه در متن، تلاش اول فقط راهنما (بدون جواب کامل)، تشخیص ریشه خطا با انتخاب خودت، درمان همان علت، آشکارسازی تدریجی و در پایان انتقال مستقل به محیط جدید.</p>
<p><span class="mc-local">حالت محلی · حداکثر ۲ بار تلاش مجدد · ۳ قبولی = سطح کمک کمتر، ۲ ناکامی = کمک بیشتر</span></p></div>`+
window.MICRO_QUESTIONS.filter(x=>x.status==="COMPLETE").map(x=>`<button class="mc-q" onclick="loopOpen('${x.id}')"><b>Aufgabe ${x.num}</b> · ${esc(x.op)} · ${x.points} Punkte · انتقال: ${esc(TRANSFER[x.id].env)}<br><span dir="ltr">${esc(x.promptDe)}</span><small class="fa-under" dir="rtl" lang="fa">${esc(x.promptFa)}</small></button>`).join("")+"</div>";}
window.loopOpen=id=>{V={qid:id,stage:"WHY",attempt:0,result:null,cause:null,reveal:0,transfer:null,retries:0};render();};
function langErrors(text){const e=[];const t=text.trim();
 if(t&&!/^[A-ZÄÖÜ]/.test(t))e.push("جمله را با حرف بزرگ شروع کن.");
 if(t&&!/[.!?]$/.test(t))e.push("آخر جمله نقطه بگذار.");
 if(/\bich (halte|spreche|erkläre|informiere|dokumentiere) nicht\b/i.test(t))e.push("جای «nicht» را چک کن؛ معنی جمله عوض می‌شود.");
 if(t.split(/\s+/).length<8)e.push("جمله‌ها خیلی کوتاه‌اند؛ هر معیار دست‌کم یک جمله کامل.");
 return e.slice(0,3);}
function autoCause(c,r){if(c.status==="CONTRADICTED")return "CONCEPT";if(r.language<50)return "GRAMMAR";if(c.status==="PARTIAL")return "VOCABULARY";return "CONCEPT";}
function render(){const x=q();if(!x)return loopHome();let h=head();
 if(V.stage==="WHY"){h+=`<div class="mc-card"><div class="mc-step">مرحله ۱ · چرا این سؤال مهم است؟</div>${de(x.promptDe)}${fa(x.promptFa)}`+
  x.criteria.map(c=>`<div class="mc-crit"><b dir="ltr">${esc(c.de)}</b> (${c.max}P)${fa(WHY[x.id][c.code]||c.fa)}</div>`).join("")+`</div>`+actions(null,"SCENARIO");}
 else if(V.stage==="SCENARIO"){h+=`<div class="mc-card"><div class="mc-step">مرحله ۲ · سناریو</div>${de("Konzert vor der Bühne: Zwei Besucherinnen versuchen, über die Absperrung zur Bühne zu gelangen.")}${fa("کنسرت جلوی صحنه: دو تماشاگر می‌خواهند از نرده بالا بروند.")}${de(x.promptDe)}${fa(x.promptFa)}</div>`+actions("WHY","VOCAB");}
 else if(V.stage==="VOCAB"){h+=`<div class="mc-card"><div class="mc-step">مرحله ۳ · کلمات در متن سناریو (حداکثر ۵)</div>`+
  x.vocab.slice(0,5).map(v=>`<div class="mc-vocab"><b dir="ltr">${esc(v.term)}</b>${de(v.defDe+" — "+v.ex)}${fa(v.fa)}</div>`).join("")+`</div>`+actions("SCENARIO","LAB");}
 else if(V.stage==="LAB"){const b=x.lab.builder;h+=`<div class="mc-card"><div class="mc-step">مرحله ۴ · آزمایشگاه زبان</div><p>جمله درست را در ذهنت بساز، بعد بلند بگو:</p>${de(b.target)}${fa(window.MICRO_LAB_FA[x.id].builderFa)}${de(b.blocks.join(" · "))}${fa("بلوک‌های جمله بالا هستند؛ به ترتیب درست کنار هم بگذار.")}<button class="mc-btn ghost" onclick="this.nextElementSibling.style.display='block'">نشان بده</button><div style="display:none">${de(b.target)}</div></div>`+actions("VOCAB","ATTEMPT","تلاش اول ➡");}
 else if(V.stage==="ATTEMPT"){h+=`<div class="mc-card"><div class="mc-step">مرحله ۵ · تلاش ${V.attempt+1} — خودت بنویس (جواب کامل هنوز نشان داده نمی‌شود)</div>${de(x.promptDe)}${fa(x.promptFa)}
  <textarea class="mc-answer" id="loopAnswer" dir="ltr" lang="de" placeholder="Schreiben Sie auf Deutsch …"></textarea>
  <div class="mc-actions"><button class="mc-btn" onclick="loopSubmit()">تحویل ✅</button></div></div>`+actions("LAB",null);}
 else if(V.stage==="HINT"){const r=V.result;const missed=r.criteria.filter(c=>c.status!=="MET");
  h+=`<div class="mc-card"><div class="mc-step">راهنما — هنوز جواب کامل نیست</div>
  <div class="mc-score"><div>محتوا<b>${r.total} / ${x.points}</b></div><div>زبان<b>${r.language} / 100</b></div></div>
  ${missed.length?missed.map(c=>`<div class="mc-crit"><span class="mc-part">${c.status}</span> <b dir="ltr">${esc(c.de)}</b>${fa("راهنما: "+(WHY[x.id][c.code]||c.fa))}</div>`).join(""):"<p>✅ همه معیارها کامل شد.</p>"}
  ${langErrors(V.lastText).map(e=>`<p dir="rtl">✏️ ${esc(e)}</p>`).join("")}
  </div><div class="mc-actions"><button class="mc-btn ghost" onclick="loopGo('DIAGNOSTIC')">تشخیص ریشه خطا</button>
  ${V.retries<2?`<button class="mc-btn" onclick="loopRetry()">تلاش مجدد (${2-V.retries} مانده)</button>`:`<button class="mc-btn" onclick="loopGo('REVEAL')">آشکارسازی جواب</button>`}</div>`;}
 else if(V.stage==="DIAGNOSTIC"){h+=`<div class="mc-card"><div class="mc-step">مرحله ۶ · خودت انتخاب کن: ریشه خطا چه بود؟</div>`+
  CAUSES.map(c=>`<button class="mc-q" onclick="loopCause('${c[0]}')"><b>${c[0]}</b> · ${c[1]}</button>`).join("")+`</div>`+actions("HINT",null);}
 else if(V.stage==="REMEDIATION"){const c=V.cause;let body="";
  if(c==="CONCEPT")body=x.criteria.map(k=>`<div class="mc-crit"><b dir="ltr">${esc(k.de)}</b>${fa(WHY[x.id][k.code]||k.fa)}</div>`).join("");
  else if(c==="VOCABULARY")body=x.vocab.slice(0,5).map(v=>`<div class="mc-vocab"><b dir="ltr">${esc(v.term)}</b>${de(v.ex)}${fa(v.fa)}</div>`).join("");
  else if(c==="GRAMMAR")body=de("Satzrahmen: Ich halte Abstand. Ich spreche die Person ruhig an. Ich erkläre die Gefahr. Danach informiere ich den Einsatzleiter und dokumentiere den Vorfall.")+fa("قالب جمله: فاعل + فعل + بقیه. هر معیار = یک جمله کامل.")+langErrors(V.lastText||"").map(e=>`<p dir="rtl">✏️ ${esc(e)}</p>`).join("");
  else body=de("Operator: "+x.op+" — Nennen = nur aufzählen. Beschreiben = Ablauf schildern. Erläutern = erklären + Fallbeispiel.")+fa("فعل سؤال را اول بخوان؛ Erläutern بدون مثال پرونده نمره کامل نمی‌گیرد.");
  h+=`<div class="mc-card"><div class="mc-step">مرحله ۷ · درمان علت: ${esc(c)}</div>${body}</div>
  <div class="mc-actions"><button class="mc-btn ghost" onclick="loopGo('REVEAL')">آشکارسازی تدریجی</button>${V.retries<2?`<button class="mc-btn" onclick="loopRetry()">تلاش مجدد</button>`:""}</div>`;}
 else if(V.stage==="REVEAL"){const levels=[["ساده / Beginner",x.beginner],["امتحانی / Exam",x.exam],["حرفه‌ای / Pro",x.pro]];
  h+=`<div class="mc-card"><div class="mc-step">مرحله ۸ · آشکارسازی تدریجی</div>`+
  levels.slice(0,V.reveal+1).map(l=>{let txt=esc(l[1]);REVEAL_TERMS[x.id].forEach(t=>{txt=txt.replace(t.t,"<mark>"+t.t+"</mark>");});
   return `<h3>${l[0]}</h3><div class="mc-de" dir="ltr">${txt}<small class="fa-under" dir="rtl" lang="fa"><b>ترجمه ساده:</b> ${esc(x.promptFa)} این پاسخ مدل همان نکته‌ها را می‌گوید.</small></div>`;}).join("")+
  `<p dir="rtl">اصطلاح‌های جدید (حداکثر ۳): ${REVEAL_TERMS[x.id].map(t=>`<b dir="ltr">${esc(t.t)}</b> = ${esc(t.fa)}`).join(" · ")}</p></div>
  <div class="mc-actions">${V.reveal<2?`<button class="mc-btn" onclick="loopReveal()">سطح بعدی جواب</button>`:`<button class="mc-btn" onclick="loopGo('TRANSFER')">انتقال مستقل ➡</button>`}</div>`;}
 else if(V.stage==="TRANSFER"){const t=TRANSFER[x.id];
  h+=`<div class="mc-card"><div class="mc-step">مرحله ۹ · انتقال مستقل — محیط جدید: ${esc(t.env)}</div>${de(t.de)}${fa(t.fa)}
  <p dir="rtl">بدون دیدن مدل، با همان معیارها بنویس. قبولی انتقال: دست‌کم ۷۰٪ امتیاز.</p>
  <textarea class="mc-answer" id="loopTransfer" dir="ltr" lang="de" placeholder="Schreiben Sie auf Deutsch …"></textarea>
  <div class="mc-actions"><button class="mc-btn" onclick="loopTransferSubmit()">تحویل انتقال ✅</button></div>
  ${V.transfer?`<div class="mc-score"><div>انتقال<b>${V.transfer.total} / ${x.points}</b></div><div>زبان<b>${V.transfer.language} / 100</b></div></div>
  <p dir="rtl">${V.transfer.total>=x.points*0.7?"✅ انتقال قبول شد؛ مفهوم را در محیط جدید هم بلدی.":"هنوز قبول نیست؛ به درمان علت برگرد و دوباره تلاش کن."}</p>
  <div class="mc-actions"><button class="mc-btn ghost" onclick="loopGo('DIAGNOSTIC')">تشخیص دوباره</button><button class="mc-btn" onclick="loopHome()">فهرست</button></div>`:""}</div>`;}
 wrap().innerHTML=h+"</div>";}
window.loopSubmit=()=>{const x=q();const text=document.getElementById("loopAnswer").value.trim();if(text.length<3){alert("اول بنویس.");return;}
 V.lastText=text;V.result=window.microGrade(x,text);V.attempt++;
 V.result.criteria.forEach(c=>c.rootCause=autoCause(c,V.result));
 const pass=V.result.total>=x.points*0.7;
 if(pass){S.scaffold.passes++;S.scaffold.failures=0;if(S.scaffold.passes>=3){S.level=Math.min(3,S.level+1);S.scaffold.passes=0;}}
 else{S.scaffold.failures++;S.scaffold.passes=0;if(S.scaffold.failures>=2){S.level=Math.max(1,S.level-1);S.scaffold.failures=0;}}
 S.loop[x.id]={attempt:V.attempt,total:V.result.total,language:V.result.language,at:new Date().toISOString()};save();fbGrade(V.result.total,x.points,V.result.feedbackFa,{de:x.promptDe,fa:x.promptFa,correctDe:x.exam,explainFa:V.result.feedbackFa});
 V.stage="HINT";render();};
window.loopRetry=()=>{if(V.retries>=2)return;V.retries++;V.stage="ATTEMPT";render();};
window.loopCause=c=>{V.cause=c;V.stage="REMEDIATION";render();};
window.loopReveal=()=>{V.reveal=Math.min(2,V.reveal+1);render();};
window.loopTransferSubmit=()=>{const x=q();const text=document.getElementById("loopTransfer").value.trim();if(text.length<3){alert("اول بنویس.");return;}
 V.transfer=window.microGrade(x,text);fbGrade(V.transfer.total,x.points,V.transfer.total>=x.points*0.7?"انتقال به محیط جدید قبول شد.":"انتقال هنوز قبول نیست؛ به درمان علت برگرد.",{de:TRANSFER[x.id].de,fa:TRANSFER[x.id].fa,correctDe:x.exam});render();};
window.loopHome=loopHome;
window.openLoop=function(){if(typeof openGame==="function")openGame();loopHome();};
window.LOOP_TRANSFER=TRANSFER;window.LOOP_WHY=WHY;
})();
