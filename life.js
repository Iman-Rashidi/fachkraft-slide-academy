"use strict";
/* v115 virtual life: a security trainee's daily life while preparing
   for the Fachkraft fuer Schutz und Sicherheit exam. Wake, study,
   shift missions per exam module, earn fictional game money, medals,
   equipment, compete with bots, rest at home. Original code/assets.
   Persian under every German question/option. Internal game ranks and
   fictional money only; not an official IHK exam or certificate. */
(function(){
const KEY="ihk-virtual-life-v1";
const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const fmt=n=>Math.round(n||0).toLocaleString("de-DE")+" €";
function berlinDay(){try{return new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Berlin",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());}catch(e){return new Date().toISOString().slice(0,10);}}
let st={day:"",steps:{},exam:{},botXp:{murat:0,sara:0,lena:0},log:[]};
try{Object.assign(st,JSON.parse(localStorage.getItem(KEY)||"{}"));}catch(e){}
st.steps=st.steps||{};st.exam=st.exam||{};st.botXp=st.botXp||{murat:0,sara:0,lena:0};st.log=st.log||[];
if(st.day!==berlinDay()){st.day=berlinDay();st.steps={};}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(st));}catch(e){}};
save();

const MODULES=[
 {id:"verhalten",mi:0,sym:"♥",color:"#0d7a38",de:"Situationsgerechtes Verhalten und Handeln",fa:"رفتار درست در موقعیت",cap:200,img:"assets/disco-door.webp",
  missionFa:"شیفت کنسرت: جمعیت و فرد مست",missionDe:"Schicht Konzert: Menge und Betrunkener"},
 {id:"recht",mi:1,sym:"♠",color:"#14264c",de:"Anwendung von Rechtsgrundlagen",fa:"کاربرد قوانین",cap:300,img:"assets/arrest-127.webp",
  missionFa:"شیفت فروشگاه: سرقت و §127",missionDe:"Schicht Supermarkt: Diebstahl und §127"},
 {id:"konzept",mi:2,sym:"★",color:"#5b2a86",de:"Konzepte für Schutz und Sicherheit",fa:"مفهوم‌های حفاظت و امنیت",cap:200,img:"assets/catalog-cameras.webp",
  missionFa:"مأموریت مفهوم امنیتی برای یک ساختمان",missionDe:"Sicherheitskonzept für ein Objekt"},
 {id:"wiso",mi:3,sym:"♣",color:"#b7791f",de:"Wirtschafts- und Sozialkunde",fa:"اقتصاد و اجتماع",cap:150,img:"assets/wiso-work.webp",
  missionFa:"روز کاری: قرارداد، بیمه و حقوق",missionDe:"Arbeitstag: Vertrag, Versicherung, Gehalt"},
 {id:"kunde",mi:4,sym:"★",color:"#5b2a86",de:"Sicherheitsorientiertes Kundengespräch",fa:"گفت‌وگوی امنیتی با مشتری",cap:150,img:"assets/customer-greeting.webp",
  missionFa:"جلسه با مشتری: نیاز و پیشنهاد",missionDe:"Kundengespräch: Bedarf und Angebot"}];
/* Exam missions: 3 questions per module, German + Persian underneath.
   Pass = at least 2 of 3. Educational practice, not official IHK. */
const Q={
verhalten:[
 {de:"Ein betrunkener Besucher schreit am Eingang. Was ist richtig?",fa:"یک بازدیدکننده مست در ورودی فریاد می‌زند. چه کار درست است؟",
  o:[["Abstand halten, ruhig ansprechen, Kollegen/Polizei rufen","فاصله بگیر، آرام صحبت کن، همکار/پلیس خبر کن"],["Sofort festhalten und wegziehen","فوری بگیر و بکش"],["Zurückschreien","با فریاد جواب بده"]],a:0,
  eFa:"اول امنیت و فاصله، بعد تنش‌زدایی و کمک.",eDe:"Erst Sicherheit und Abstand, dann Deeskalation und Hilfe."},
 {de:"Bei Panik in der Menge: Was zuerst?",fa:"هنگام وحشت جمعیت اول چه؟",
  o:[["Ausgänge öffnen, ruhig leiten, Hilfe rufen","خروجی‌ها را باز کن، آرام هدایت کن، کمک خبر کن"],["Gegen die Menge drücken","برخلاف جمعیت فشار بیاور"],["Nur filmen","فقط فیلم بگیر"]],a:0,
  eFa:"خروج امن و هدایت آرام جان نجات می‌دهد.",eDe:"Sichere Ausgänge und ruhige Leitung retten Leben."},
 {de:"Ein Kind ist verloren. Was tun?",fa:"کودکی گم شده است. چه کار می‌کنی؟",
  o:[["Kind beruhigen, Beschreibung notieren, Eltern/Polizei suchen","کودک را آرام کن، مشخصات بنویس، والدین/پلیس را پیدا کن"],["Kind allein lassen","کودک را تنها بگذار"],["Kind mit Fremden schicken","کودک را با غریبه بفرست"]],a:0,
  eFa:"کودک نزد تو می‌ماند و جست‌وجو سازمان‌یافته است.",eDe:"Das Kind bleibt bei dir, Suche organisiert."}],
recht:[
 {de:"§127 StPO vorläufige Festnahme braucht …",fa:"بازداشت موقت §127 به چه نیاز دارد؟",
  o:[["Frische Tat + Fluchtgefahr oder unbekannte Identität","جرم تازه + خطر فرار یا هویت نامعلوم"],["Nur Verdacht von gestern","فقط شک دیروز"],["Immer erlaubt","همیشه مجاز است"]],a:0,
  eFa:"تازگی جرم و یک دلیل بازداشت لازم است.",eDe:"Frische Tat plus Festnahmegrund nötig."},
 {de:"Darf die Sicherheitskraft Taschen zwangsweise durchsuchen?",fa:"آیا مأمور امنیت می‌تواند کیف را به‌زور بگردد؟",
  o:[["Nein, nur freiwillig mit Einwilligung oder Polizei","نه، فقط داوطلبانه با رضایت یا پلیس"],["Ja, immer","بله، همیشه"],["Ja, bei Jugendlichen","بله، برای نوجوانان"]],a:0,
  eFa:"جست‌وجوی اجباری کار پلیس است.",eDe:"Zwangsweise Durchsuchung ist Polizeisache."},
 {de:"Notwehr §32 StGB ist …",fa:"دفاع مشروع §32 چیست؟",
  o:[["Abwehr eines gegenwärtigen rechtswidrigen Angriffs, verhältnismäßig","دفع حمله فعلی غیرقانونی، متناسب"],["Rache nach der Tat","انتقام بعد از جرم"],["Strafe für den Täter","مجازات مرتکب"]],a:0,
  eFa:"فقط حمله فعلی و متناسب.",eDe:"Nur gegenwärtiger Angriff, verhältnismäßig."}],
konzept:[
 {de:"Erster Schritt eines Sicherheitskonzepts?",fa:"اولین قدم مفهوم امنیتی چیست؟",
  o:[["Informationssammlung und Risikoanalyse","جمع‌آوری اطلاعات و تحلیل خطر"],["Sofort Kameras kaufen","فوری دوربین بخر"],["Preis nennen","قیمت بگو"]],a:0,
  eFa:"اول شناخت ساختمان و خطرها.",eDe:"Erst Objekt und Risiken kennen."},
 {de:"Was gehört in die Risikoanalyse?",fa:"در تحلیل خطر چه می‌آید؟",
  o:[["Gefahren, Wahrscheinlichkeit, Schaden, Schutzziel","خطرها، احتمال، خسارت، هدف حفاظت"],["Nur der Preis","فقط قیمت"],["Nur Personalzahl","فقط تعداد نیرو"]],a:0,
  eFa:"خطر × احتمال × خسارت، بعد هدف حفاظت.",eDe:"Gefahr, Wahrscheinlichkeit, Schaden, Schutzziel."},
 {de:"Netto 1.000 €, MwSt. 19 %: Brutto?",fa:"خالص ۱۰۰۰ یورو، مالیات ۱۹٪: ناخالص؟",
  o:[["1.190 €","۱٬۱۹۰ یورو"],["1.019 €","۱٬۰۱۹ یورو"],["810 €","۸۱۰ یورو"]],a:0,
  eFa:"Brutto = Netto × 1,19.",eDe:"Brutto = Netto × 1,19."}],
wiso:[
 {de:"Wer zahlt die Unfallversicherung?",fa:"بیمه حوادث را چه کسی می‌پردازد؟",
  o:[["Der Arbeitgeber allein","فقط کارفرما"],["Der Arbeitnehmer allein","فقط کارمند"],["Beide zur Hälfte","هر دو نصف"]],a:0,
  eFa:"بیمه حوادث سهم کارفرماست.",eDe:"Unfallversicherung zahlt der Arbeitgeber."},
 {de:"Was ist ein Tarifvertrag?",fa:"قرارداد تعرفه‌ای چیست؟",
  o:[["Vertrag zwischen Gewerkschaft und Arbeitgeberverband","قرارداد بین اتحادیه کارگری و انجمن کارفرمایان"],["Einzelner Arbeitsvertrag","قرارداد کاری فردی"],["Mietvertrag","قرارداد اجاره"]],a:0,
  eFa:"بین اتحادیه و کارفرمایان برای دستمزد و شرایط.",eDe:"Zwischen Gewerkschaft und Arbeitgebern."},
 {de:"Brutto ist …",fa:"ناخالص یعنی…",
  o:[["Gehalt vor Abzügen","حقوق قبل از کسورات"],["Gehalt nach Abzügen","حقوق بعد از کسورات"],["Nur Überstunden","فقط اضافه‌کاری"]],a:0,
  eFa:"Brutto قبل از مالیات و بیمه؛ Netto بعد از آن.",eDe:"Brutto vor Abzügen, Netto danach."}],
kunde:[
 {de:"Beginn eines Kundengesprächs?",fa:"شروع گفت‌وگو با مشتری؟",
  o:[["Begrüßung und Bedarf erfragen","سلام و پرسیدن نیاز"],["Sofort Preis drücken","فوری قیمت را تحمیل کن"],["Über Kollegen schimpfen","از همکار بد بگو"]],a:0,
  eFa:"اول سلام و شناخت نیاز مشتری.",eDe:"Erst Begrüßung und Bedarf."},
 {de:"Kunde sagt: Zu teuer. Gute Antwort?",fa:"مشتری می‌گوید گران است. جواب خوب؟",
  o:[["Nutzen erklären und Alternative anbieten","فایده را توضیح بده و گزینه دیگر پیشنهاد بده"],["Dann gehen Sie","پس بروید"],["Preis heimlich erhöhen","قیمت را مخفیانه بالا ببر"]],a:0,
  eFa:"فایده و گزینه، بدون فشار.",eDe:"Nutzen und Alternative, ohne Druck."},
 {de:"Am Ende des Gesprächs …",fa:"در پایان گفت‌وگو…",
  o:[["Zusammenfassen und nächsten Schritt vereinbaren","جمع‌بندی کن و قدم بعدی را توافق کن"],["Ohne Ergebnis gehen","بدون نتیجه برو"],["Versprechen ohne Prüfung","بدون بررسی قول بده"]],a:0,
  eFa:"جمع‌بندی و قدم بعدی روشن.",eDe:"Zusammenfassung und klarer nächster Schritt."}]};
const DAY=[
 {id:"wake",time:"07:00",icon:"🌅",fa:"بیدار شو در خانه",de:"Aufwachen zu Hause",place:"house"},
 {id:"study",time:"09:00",icon:"📚",fa:"مطالعه فاخ‌کرفت و مأموریت امتحان",de:"Fachkraft lernen + Prüfungsmission",place:"exam"},
 {id:"shift",time:"13:00",icon:"🛡️",fa:"شیفت امنیت و رقابت با همکارها",de:"Sicherheitsschicht + Wettbewerb",place:"board"},
 {id:"market",time:"17:00",icon:"🛒",fa:"خرید تجهیزات از بازار",de:"Ausrüstung am Markt kaufen",place:"market"},
 {id:"rest",time:"21:00",icon:"🌙",fa:"استراحت و خواب در خانه",de:"Ruhe und Schlaf zu Hause",place:"house"}];
let examRun=null; /* {moduleId, idx, correct, answered} */

function profile(){return window.ProfileAvatar?ProfileAvatar.state():null;}
function wallet(){return window.GameWallet?GameWallet.state():{balance:0,earnedTotal:0,spentTotal:0,owned:[],equipped:{}};}
function course(){return window.CourseXP?CourseXP.state():{total:0,modules:{},medals:[],nextMedal:null};}
function officerImg(){return "assets/officer-couple-avatar.webp";}
function couple(contextFa,contextDe){return window.Participants?window.Participants.coupleHtml(contextFa,contextDe,true):`<img class="couple-poster" src="assets/couple-poster.webp" alt="افسر و همراه همیشه کنار هم">`;}
function passedCount(){return MODULES.filter(m=>st.exam[m.id]&&st.exam[m.id].passed).length;}
function dayPct(){return Math.round(DAY.filter(s=>st.steps[s.id]).length/DAY.length*100);}
function log(fa,de){st.log.unshift({fa,de,at:new Date().toISOString()});st.log=st.log.slice(0,20);save();}

function leaderboard(){
 const p=profile(),xp=p?p.g.points:0;
 const rows=[{id:"user",name:"تو · Iman Rashidi",img:officerImg(),xp,
   rank:p?p.level.name:"Praktikant",rankFa:p?p.level.fa:"کارآموز",you:true}];
 if(window.Participants)["murat","sara","lena"].forEach(id=>{
  const b=Participants.bot(id,{xp:st.botXp[id]||0});
  rows.push({id,name:b.name,img:b.img,xp:b.xp,rank:b.rank,rankFa:b.rankFa,medal:b.medal});});
 rows.sort((a,b)=>b.xp-a.xp);
 rows.forEach((r,i)=>r.place=i+1);
 return rows;
}
function boardHtml(){
 const rows=leaderboard();
 return `<section class="life-board" dir="rtl" aria-label="جدول رقابت">
 <h3>🏆 رقابت زندگی مجازی · <span dir="ltr">Wettbewerb / Rangliste</span></h3>
 <p>با یادگیری و قبولی در مأموریت‌های امتحان از Murat، Sara و Lena جلو بزن.
 هر مأموریت امتحان ربات‌ها هم کمی XP می‌گیرند.</p>
 ${rows.map(r=>`<div class="life-row ${r.you?"you":""}">
  <b class="life-place">${r.place===1?"👑":r.place}</b>
  <img src="${r.img}" alt="عکس ${esc(r.name)}" loading="lazy">
  <span><b>${esc(r.name)}${r.you?" (تو)":""}</b><small><span dir="ltr">${esc(r.rank)}</span> · ${esc(r.rankFa)}</small>
  <span class="bar"><i style="width:${Math.min(100,Math.round(r.xp/10))}%"></i></span></span>
  <b dir="ltr">${r.xp} XP</b></div>`).join("")}</section>`;
}
function incomeHtml(){
 const p=profile(),w=wallet(),c=course();
 const medal=c.nextMedal?`${c.nextMedal.fa} — ${c.nextMedal.need-c.total} XP دیگر`:"مدال اصلی و تاج 👑";
 return `<section class="life-income" dir="rtl" aria-label="پول و درآمد پروفایل">
 <h3>💶 پول و درآمد من · <span dir="ltr">Mein Geld &amp; Einkommen</span></h3>
 <div class="life-money">
  <span>موجودی<b dir="ltr">${fmt(w.balance)}</b><small dir="ltr">Kontostand</small></span>
  <span>درآمد کل<b dir="ltr">${fmt(w.earnedTotal)}</b><small dir="ltr">Einkommen gesamt</small></span>
  <span>خرج کل<b dir="ltr">${fmt(w.spentTotal)}</b><small dir="ltr">Ausgaben gesamt</small></span>
  <span>حقوق بازی ماهانه<b dir="ltr">${p?fmt(p.level.salary):"2.500 €"}</b><small dir="ltr">Spiel-Gehalt / Monat</small></span>
 </div>
 <p>درجه: <b><span dir="ltr">${p?p.level.name:"Praktikant"}</span> · ${p?p.level.fa:"کارآموز"}</b> ·
 XP دوره <b>${c.total}/۱۰۰۰</b> · مدال بعدی: <b>${medal}</b> ·
 مأموریت امتحان قبول‌شده: <b>${passedCount()}/۵ ماژول</b></p>
 <p>💶 نرخ درآمد v128: هر XP = ۲۰ € (جواب درست = ۲۰۰ €) · برد +۵۰۰ € · مأموریت روزانه +۱٫۰۰۰ € ·
 هفتگی +۳٫۰۰۰ € · قبولی مأموریت امتحان +۲٫۰۰۰ € · مدال‌ها +۲٫۵۰۰ تا +۱۵٫۰۰۰ € ·
 حقوق ماهانه کامل درجه پرداخت می‌شود.<br>
 <span dir="ltr">Einkommen v128: 1 XP = 20 € · Sieg +500 € · Tag +1.000 € · Woche +3.000 € ·
 Prüfungsmission +2.000 € · Medaillen +2.500 bis +15.000 € · volles Monatsgehalt.</span></p>
 <p><small>پول و حقوق فقط داخل بازی و خیالی است، نه پول واقعی. قیمت‌های بازار، خانه و ماشین با این درآمد قابل خریدند.</small></p>
 <div class="wallet-actions">
 <button class="gf-col-btn" onclick="GameWallet.open()">🛒 خرید تجهیزات · Ausrüstung kaufen</button>
 <button class="gf-col-btn" onclick="GameWallet.claimSalary()">💶 گرفتن حقوق ماهانه بازی</button>
 <button class="gf-col-btn" onclick="openHouse()">✨🏠 ویلای افسر · Officer Villa</button></div></section>`;
}
function dayHtml(){
 return `<section class="life-day" dir="rtl" aria-label="برنامه روز زندگی مجازی">
 <h3>🌅 یک روز زندگی مأمور امنیت در حال آموزش فاخ‌کرفت · <span dir="ltr">Ein Tag als Fachkraft-Azubi</span></h3>
 <div class="bar" role="progressbar" aria-valuenow="${dayPct()}" aria-valuemin="0" aria-valuemax="100"><i style="width:${dayPct()}%"></i></div>
 <p>پیشرفت امروز: <b>${dayPct()}٪</b> · ${st.day}</p>
 ${DAY.map(s=>`<div class="life-step ${st.steps[s.id]?"done":""}">
  <span class="life-time" dir="ltr">${s.time}</span><span class="life-icon">${s.icon}</span>
  <span class="life-step-tx"><b>${s.fa}</b><small dir="ltr">${s.de}</small></span>
  <button class="gf-col-btn" onclick="VirtualLife.doStep('${s.id}')">${st.steps[s.id]?"✅ انجام شد · دوباره":"انجام بده ▶"}</button></div>`).join("")}
 </section>`;
}
function examHtml(){
 return `<section class="life-exam" dir="rtl" aria-label="مأموریت‌های امتحان فاخ‌کرفت">
 <h3>🎓 مأموریت‌های امتحان فاخ‌کرفت · <span dir="ltr">Fachkraft-Prüfungsmissionen</span></h3>
 <p>هر ماژول یک مأموریت شیفت با ۳ سؤال امتحانی است. حداقل ۲ جواب درست = قبول ✅،
 XP و پول بازی می‌گیری و در جدول رقابت جلو می‌افتی. اشتباه XP کم نمی‌کند؛ دوباره تلاش کن.
 <br><small>تمرین آموزشی است، نه امتحان رسمی IHK.</small></p>
 ${MODULES.map(m=>{const e=st.exam[m.id]||{};const xp=course().modules[m.id]||0;
  return `<div class="life-module" style="border-inline-start:8px solid ${m.color}">
  <img src="${m.img}" alt="${esc(m.fa)}" loading="lazy">
  <span class="life-module-tx"><b>${m.sym} <span dir="ltr">${esc(m.de)}</span></b>
  <small>${m.fa} · XP ماژول ${xp}/${m.cap}</small>
  <small>🛡️ ${m.missionFa} · <span dir="ltr">${m.missionDe}</span></small>
  <small>${e.passed?`✅ قبول شدی · بهترین نمره ${e.best}/۳ · تلاش ${e.attempts}`:
    e.attempts?`تلاش ${e.attempts} · بهترین نمره ${e.best||0}/۳ · هنوز قبول نشده‌ای`:"هنوز شروع نشده"}</small>
  <span class="bar"><i style="width:${Math.round(xp/m.cap*100)}%;background:${m.color}"></i></span></span>
  <span class="life-module-actions">
  <button class="gf-col-btn" onclick="VirtualLife.startExam('${m.id}')">▶ مأموریت امتحان</button>
  <button class="gf-col-btn" onclick="VirtualLife.study(${m.mi})">📚 مطالعه ماژول</button></span></div>`;}).join("")}
 ${passedCount()===5?`<p class="life-win">👑 هر ۵ ماژول قبول شد! آماده امتحان فاخ‌کرفت هستی. Fantastisch!
 <br><span dir="ltr">Alle 5 Module bestanden — bereit für die Fachkraft-Prüfung!</span></p>`:""}
 </section>`;
}
function heroHtml(){
 const p=profile();
 return `<section class="life-hero" dir="rtl" aria-label="زندگی مجازی مأمور امنیت">
 <img class="life-hero-bg" src="assets/house-exterior.webp" alt="خانه مأمور امنیت">
 <figure class="life-hero-fig couple-hero-fig"><span class="couple-pair"><img src="${officerImg()}" alt="افسر عضلانی با پیراهن مشکی، جلیقه و نشان"><img src="assets/companion-avatar.webp" alt="همراه با موهای دم‌اسبی و یونیفرم مشکی حرفه‌ای"></span>
 <figcaption><b>Iman Rashidi و همراه · همیشه با هم</b><small><span dir="ltr">${p?p.level.name:"Praktikant"}</span> · ${p?p.level.fa:"کارآموز دانشگاه"}</small></figcaption></figure>
 <div class="life-hero-tx"><h2>🏙️ زندگی مجازی مأمور امنیت · <span dir="ltr">Virtuelles Leben v128</span></h2>
 <p>مثل زندگی واقعی: در خانه بیدار شو، راه برو، فاخ‌کرفت یاد بگیر، مأموریت امتحان انجام بده،
 قبول شو، پول دربیار، مدال بگیر، تجهیزات بخر و با همکارها رقابت کن تا موفق شوی.</p>
 <p dir="ltr">Wie im echten Leben: zu Hause aufwachen, gehen, Fachkraft lernen,
 Prüfungsmissionen bestehen, Geld verdienen, Medaillen und Ausrüstung holen,
 mit Kollegen konkurrieren — bis zum Erfolg.</p></div></section>`;
}
function html(){return `<div class="life-wrap" dir="rtl">${heroHtml()}${couple("خانه، شهر، بازار، ماشین، مأموریت و بازی‌ها","Wohnung, Stadt, Markt, Auto, Missionen & Spiele")}${dayHtml()}${examHtml()}${incomeHtml()}${boardHtml()}
 ${st.log.length?`<section class="life-log"><h3>📜 دفتر زندگی · Lebenstagebuch</h3>${st.log.slice(0,6).map(l=>
  `<p>• ${esc(l.fa)} <small dir="ltr">${esc(l.de)}</small></p>`).join("")}</section>`:""}</div>`;}
function homeHtml(){
 const p=profile(),w=wallet();
 return `<section class="life-home" dir="rtl" aria-label="زندگی مجازی">
 <img src="assets/couple-thumb.webp" alt="افسر و همراه همیشه کنار هم">
 <span><b>🏙️ زندگی مجازی v128 · مأمور امنیت در حال آموزش فاخ‌کرفت</b>
 <small>امروز ${dayPct()}٪ · قبول‌شده ${passedCount()}/۵ ماژول · موجودی ${fmt(w.balance)} ·
 درآمد کل ${fmt(w.earnedTotal)} · درجه ${p?p.level.fa:"کارآموز"}</small></span>
 <button class="act" onclick="VirtualLife.open()">▶ ادامه زندگی و مأموریت امتحان</button></section>`;
}
function open(){
 let el=document.getElementById("virtualLife");
 if(!el){el=document.createElement("div");el.id="virtualLife";document.body.appendChild(el);}
 el.innerHTML=`<div class="gf-col-backdrop" role="dialog" aria-modal="true" aria-label="زندگی مجازی مأمور امنیت">
 <div class="gf-col life-col" dir="rtl">
 <div class="gf-col-top"><b>🏙️ زندگی مجازی v128 · <span dir="ltr">Virtuelles Leben</span></b>
 <button class="gf-col-x" onclick="VirtualLife.close()" aria-label="بستن">✕</button></div>
 <div id="lifeBody">${html()}</div>
 <div class="gf-col-actions"><button onclick="VirtualLife.close()">بستن</button></div>
 </div></div>`;
}
function refresh(){const b=document.getElementById("lifeBody");if(b)b.innerHTML=html();}
function close(){const el=document.getElementById("virtualLife");if(el)el.innerHTML="";}
function markStep(id){st.steps[id]=true;save();}
function doStep(id){
 const s=DAY.find(x=>x.id===id);if(!s)return false;
 markStep(id);
 log(s.fa,s.de);
 if(window.CharacterActions&&["house","market"].includes(s.place)){
  close();CharacterActions.travel(s.place);return true;}
 if(s.place==="exam"){refresh();const e=document.querySelector(".life-exam");if(e)e.scrollIntoView({behavior:"smooth"});return true;}
 if(s.place==="board"){refresh();const e=document.querySelector(".life-board");if(e)e.scrollIntoView({behavior:"smooth"});return true;}
 refresh();return true;
}
function study(mi){close();if(window.openMenu)openMenu(mi);}
function startExam(moduleId){
 if(!Q[moduleId])return false;
 examRun={moduleId,idx:0,correct:0,answered:false,chosen:null};
 renderExam();return true;
}
function renderExam(){
 const m=MODULES.find(x=>x.id===examRun.moduleId),q=Q[examRun.moduleId][examRun.idx];
 let el=document.getElementById("virtualLife");
 if(!el){el=document.createElement("div");el.id="virtualLife";document.body.appendChild(el);}
 el.innerHTML=`<div class="gf-col-backdrop" role="dialog" aria-modal="true" aria-label="مأموریت امتحان ${esc(m.fa)}">
 <div class="gf-col life-col" dir="rtl">
 <div class="gf-col-top"><b>🎓 مأموریت امتحان · <span dir="ltr">${esc(m.de)}</span></b>
 <button class="gf-col-x" onclick="VirtualLife.close()" aria-label="بستن">✕</button></div>
 <section class="life-question">
 ${couple("مأموریت امتحان","Prüfungsmission")}
 <img class="life-q-img" src="${m.img}" alt="${esc(m.missionFa)}">
 <p><b>🛡️ ${m.missionFa}</b> · <span dir="ltr">${m.missionDe}</span><br>
 سؤال ${examRun.idx+1} از ۳ · درست تا الان: ${examRun.correct}</p>
 <h3 dir="ltr">${esc(q.de)}</h3><p class="life-q-fa">${esc(q.fa)}</p>
 <div class="life-options">${q.o.map((o,i)=>{
  let cls="";if(examRun.answered){if(i===q.a)cls="right";else if(i===examRun.chosen)cls="wrong";}
  return `<button class="life-option ${cls}" ${examRun.answered?"disabled":""}
   onclick="VirtualLife.answer(${i})"><span dir="ltr">${esc(o[0])}</span><small>${esc(o[1])}</small></button>`;}).join("")}</div>
 ${examRun.answered?`<p class="life-explain">${examRun.chosen===q.a?"✅ RICHTIG · درست! Super!":"❌ FALSCH · اشتباه؛ اشکالی ندارد، یاد بگیر"}
 <br>${esc(q.eFa)}<br><span dir="ltr">${esc(q.eDe)}</span></p>
 <button class="act" onclick="VirtualLife.next()">${examRun.idx<2?"سؤال بعدی ▶":"دیدن نتیجه مأموریت 🏆"}</button>`:""}
 </section></div></div>`;
}
function answer(i){
 if(!examRun||examRun.answered)return null;
 const q=Q[examRun.moduleId][examRun.idx];
 examRun.answered=true;examRun.chosen=i;
 const ok=i===q.a;if(ok)examRun.correct++;
 const m=MODULES.find(x=>x.id===examRun.moduleId);
 if(window.fbAll)fbAll("life-"+examRun.moduleId,ok,
  (ok?"جواب درست در مأموریت امتحان ":"جواب غلط در مأموریت امتحان ")+m.fa,
  {domainId:examRun.moduleId,de:q.de,term:m.de});
 renderExam();
 return{ok,correct:examRun.correct};
}
function next(){
 if(!examRun||!examRun.answered)return false;
 if(examRun.idx<2){examRun.idx++;examRun.answered=false;examRun.chosen=null;renderExam();return true;}
 return finishExam();
}
function finishExam(){
 const id=examRun.moduleId,score=examRun.correct,passed=score>=2;
 const prev=st.exam[id]||{attempts:0,best:0,passed:false};
 const firstPass=passed&&!prev.passed;
 st.exam[id]={attempts:(prev.attempts||0)+1,best:Math.max(prev.best||0,score),
  passed:prev.passed||passed,lastScore:score,at:new Date().toISOString()};
 /* Bots also progress a little: competition stays alive. */
 ["murat","sara","lena"].forEach(b=>{st.botXp[b]=Math.min(400,(st.botXp[b]||0)+10);});
 markStep("study");markStep("shift");
 let bonus=0;
 if(firstPass&&window.GameWallet)bonus=GameWallet.earn(GameWallet.ECONOMY?GameWallet.ECONOMY.examPass:2000,
  "پاداش قبولی مأموریت امتحان "+id,"Prüfungsmission bestanden: "+id);
 log(passed?`مأموریت امتحان ${id} قبول شد (${score}/۳)`:`مأموریت امتحان ${id}: ${score}/۳، دوباره تلاش کن`,
     passed?`Prüfungsmission ${id} bestanden (${score}/3)`:`Prüfungsmission ${id}: ${score}/3`);
 save();examRun=null;
 if(passed&&window.ArcadeAudio){ArcadeAudio.applauseCheer&&ArcadeAudio.applauseCheer();
  ArcadeAudio.speakPraise&&ArcadeAudio.speakPraise(score===3?"Fantastisch!":"Super!");}
 open();
 const b=document.getElementById("lifeBody");
 if(b)b.insertAdjacentHTML("afterbegin",
  `<p class="life-result ${passed?"pass":"retry"}">${passed?
   `🏆 قبول شدی! ${score}/۳ · Fantastisch! ${bonus?`پاداش قبولی +${fmt(bonus)} پول بازی.`:""}`:
   `💪 ${score}/۳ شد؛ برای قبولی حداقل ۲ درست لازم است. اشتباه XP کم نکرد؛ دوباره مأموریت را انجام بده.`}
   <br><span dir="ltr">${passed?"Bestanden!":"Noch nicht bestanden — noch einmal versuchen."}</span></p>`);
 return{passed,score,bonus,firstPass};
}
window.VirtualLife={open,close,html,homeHtml,doStep,study,startExam,answer,next,finishExam,
 leaderboard,incomeHtml,boardHtml,examHtml,dayHtml,passedCount,dayPct,MODULES,QUESTIONS:Q,DAY,
 state:()=>JSON.parse(JSON.stringify(st))};
window.openVirtualLife=open;
})();
