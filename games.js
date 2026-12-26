"use strict";
/* Mini-Games v50 — gamification, local XP anti-repeat, in-game ranks only.
   4 games: Term Match, Legal Swipe (with DEPENDS), Case Cloze, Sequence.
   Daily 7-minute mission, streak + freeze, thumb-zone bottom actions. */
(function(){
const KEY="fachkraft-games-v50";
let S=JSON.parse(localStorage.getItem(KEY)||"{}");
S.xp=S.xp||0;S.done=S.done||{};S.streak=S.streak||0;S.freezes=S.freezes==null?1:S.freezes;S.lastDay=S.lastDay||"";
const save=()=>localStorage.setItem(KEY,JSON.stringify(S));
const esc=s=>String(s==null?"":s).replace(/[&<>\"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const RANKS=[[0,"Praktikant"],[100,"Sicherheitsmitarbeiter"],[250,"Erfahrener"],[500,"Einsatzkoordinator"],[900,"Prüfungsbereit"]];
const rank=()=>{let r=RANKS[0][1];RANKS.forEach(([x,n])=>{if(S.xp>=x)r=n;});return r;};
function touchStreak(){const today=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Berlin"}).format(new Date());if(S.lastDay===today)return;
 const y=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Berlin"}).format(new Date(Date.now()-864e5));
 if(S.lastDay===y)S.streak++;
 else if(S.lastDay&&S.freezes>0){S.freezes--;/* freeze saves streak */}
 else S.streak=1;
 S.lastDay=today;save();}
function award(id,xp){touchStreak();if(S.done[id])return 0;S.done[id]=true;S.xp+=xp;save();return xp;}
const MATCH=[["Eigenschutz","حفاظت از خود"],["Deeskalation","تنش‌زدایی"],["Hausrecht","حق صاحب مکان"],["Panikstarre","انجماد وحشت"],["Betriebsrat","شورای کارکنان"],["Risikoanalyse","تحلیل ریسک"]];
const SWIPE=[
{id:"sw1",q:"Tasche mit Gewalt öffnen, wenn Kontrolle verweigert wird?",a:"UNZULÄSSIG",fa:"نه؛ فقط رضایت داوطلبانه یا پلیس. Hausrecht یعنی منع ورود."},
{id:"sw2",q:"Beleidigung allein erlaubt einen Schlag als Notwehr?",a:"UNZULÄSSIG",fa:"نه؛ §32 حمله فعلی می‌خواهد، توهین به‌تنهایی نه."},
{id:"sw3",q:"Dieb flieht, Identität unbekannt: vorläufig festnehmen?",a:"ZULÄSSIG",fa:"بله، §127 با شرایط و پلیس فوری."},
{id:"sw4",q:"Ausweis gezeigt: §127 immer ausgeschlossen?",a:"SACHVERHALT_UNKLAR",fa:"بستگی دارد؛ کارت فقط دلیل هویت را حذف می‌کند، خطر فرار باقی می‌ماند."},
{id:"sw5",q:"Notausgangsschild abdecken, wenn Ausgang blockiert ist?",a:"SACHVERHALT_UNKLAR",fa:"فقط با مسیر جایگزین تأییدشده و مجوز؛ خودسرانه هرگز."},
{id:"sw6",q:"EMA-Alarm: allein in das dunkle Lager gehen?",a:"UNZULÄSSIG",fa:"نه؛ NSL، Alarmplan و Eigenschutz."}];
const CLOZE={text:"Ich halte ___, spreche ___ an, erkläre die ___ und dokumentiere den ___.",
 options:["Abstand","ruhig","Gefahr","Vorfall","Musik","Gewalt"],missing:["Abstand","ruhig","Gefahr","Vorfall"]};
const SEQ={title:"Reihenfolge Konzert-Vorfall",steps:["Eigenschutz und Abstand","Ruhig ansprechen","Gefahr erklären und Aufforderung","Unterstützung anfordern","Dokumentieren"]};
let V={view:"home",matchSel:null,matchDone:new Set(),swipe:0,cloze:[],seq:[],dailyEnd:0};
const wrap=()=>document.getElementById("gameWrap");
function head(t){return `<div class="mc-wrap"><div class="mc-head"><h2>🎲 IHKPuzzleArcade v50 · ${esc(t)}</h2>
<p>⭐ XP ${S.xp} · رتبه درون‌بازی: <b dir="ltr">${esc(rank())}</b> (رسمی نیست) · 🔥 زنجیره ${S.streak} روز · 🧊 انجماد ${S.freezes}</p></div>`;}
function home(){V.view="home";wrap().innerHTML=head("بازی‌های کوچک")+
`<div class="mc-card"><button class="mc-btn" onclick="gameDaily()">⏱ مأموریت روزانه ۷ دقیقه‌ای</button> <button class="mc-btn" onclick="gameModes()">🂡 حالت‌ها: حکم/تخته/مدرک</button> <button class="mc-btn" onclick="gameSimple()">🧩 ۱۰ پازل ساده کنسرت/آتش/ایمنی کار</button>
<p dir="rtl">تمرین نامحدود؛ اشتباه جریمه ندارد؛ سرعت یعنی تسلط نیست. XP کامل بار اول، بعد از راهنما کمتر، تکرار بدون XP تکراری. Phase 1/2: طراحی‌شده، تا تست نهایی «اجرا/تأییدشده» نیست.</p></div>`+
[["match","🔤 تطبیق اصطلاح Term Match"],["swipe","⚖️ تصمیم حقوقی Legal Swipe"],["cloze","✏️ جای خالی پرونده Case Cloze"],["seq","🔢 ترتیب اقدام Sequence"]]
.map(g=>`<button class="mc-q" onclick="gameOpen('${g[0]}')"><b>${g[1]}</b></button>`).join("")+"</div>";}
window.gameOpen=v=>{V.view=v;V.matchSel=null;V.matchDone=new Set();V.swipe=0;V.cloze=[];V.seq=[];render();};
window.gameDaily=()=>{V.dailyEnd=Date.now()+7*60000;gameOpen("match");};
function render(){let h=head(V.view);
 if(V.view==="match"){h+=`<div class="mc-card"><p dir="rtl">اصطلاح آلمانی را بزن، بعد معنی فارسی را:</p>
  <div class="mc-blocks">${MATCH.map((m,i)=>`<button class="mc-block ${V.matchDone.has(i)?"used":""}" onclick="matchDe(${i})">${i+1}. ${esc(m[0])}</button>`).join("")}</div>
  <div class="mc-blocks">${MATCH.map((m,i)=>`<button class="mc-block ${V.matchDone.has(i)?"used":""}" onclick="matchFa(${i})">${esc(m[1])}</button>`).join("")}</div>
  <p>${V.matchDone.size}/${MATCH.length} ${V.matchDone.size===MATCH.length?"✅ +"+award("match1",30)+" XP":""}</p></div>`;}
 else if(V.view==="swipe"){const s=SWIPE[V.swipe];
  if(!s)h+=`<div class="mc-card">✅ تمام شد +${award("swipe1",40)} XP</div>`;
  else h+=`<div class="arcade-table"><div class="arcade-top"><span>⭐ ${S.xp} XP</span><span>🏆 ${esc(rank())}</span><span>🔥 ${S.streak} Tage</span></div>
   <div class="arcade-felt"><span class="arcade-deck">IHK ✓</span>
   <div class="arcade-scenario" dir="ltr"><span class="tag">IHK Prüfungsfallen</span>${esc(s.q)}</div>
   <p class="arcade-fa" dir="rtl">کدام کارت درست است؟ فارسی همیشه اینجاست.</p>
   <div class="arcade-cards">
   <button class="arcade-card ok" onclick="swipeAns('ZULÄSSIG')">✅ Zulässig<small>مجاز</small></button>
   <button class="arcade-card no" onclick="swipeAns('UNZULÄSSIG')">⛔ Unzulässig<small>غیرمجاز</small></button>
   <button class="arcade-card unk" onclick="swipeAns('SACHVERHALT_UNKLAR')">❓ Unklar<small>نامشخص</small></button></div>
   <p id="swipeMsg" class="arcade-fa"></p>
   <div class="arcade-thumb"><button class="arcade-hint" onclick="swipeHint()">💡 Tipp</button>
   <button class="arcade-vocab" onclick="swipeVocab()">📖 Wörter 🔊</button>
   <button class="arcade-next" onclick="swipeNext()">Weiter ➡</button></div>
   </div></div>`;}
 else if(V.view==="cloze"){const i=V.cloze.length;const done=i>=CLOZE.missing.length;
  const opts=done?[]:[CLOZE.missing[i],"Musik","Gewalt"].sort();
  h+=`<div class="mc-card"><p dir="rtl">مثال روزمره: نگهبان آرام صحبت می‌کند و فاصله می‌گیرد. حالا یک جای خالی، فقط ۳ گزینه:</p>
  <div class="mc-de" dir="ltr">${esc(CLOZE.text)}</div>
  <p dir="ltr">${esc(V.cloze.join(" / "))}</p>
  <div class="mc-blocks">${opts.map(o=>`<button class="mc-block" onclick="clozePick('${o}')">${esc(o)}</button>`).join("")}</div>
  <p>${done?"✅ +"+award("cloze1",25)+" XP":"اشتباه جریمه ندارد؛ دوباره تلاش کن."}</p></div>`;}
 else if(V.view==="seq"){const shuffled=[SEQ.steps[2],SEQ.steps[0],SEQ.steps[4],SEQ.steps[1],SEQ.steps[3]];
  h+=`<div class="mc-card"><p dir="rtl">به ترتیب درست بزن:</p>
  ${shuffled.map(s=>`<button class="mc-q" dir="ltr" ${V.seq.includes(s)?"disabled":""} onclick="seqPick('${esc(s)}')">${esc(s)}</button>`).join("")}
  <p dir="ltr">${V.seq.map((s,i)=>(i+1)+". "+esc(s)).join("<br>")}</p>
  <p>${JSON.stringify(V.seq)===JSON.stringify(SEQ.steps)?"✅ +"+award("seq1",25)+" XP":""}</p></div>`;}
 h+=`<div class="mc-actions"><button class="mc-btn ghost" onclick="gamesHome()">🎲 بازی‌ها</button></div></div>`;
 wrap().innerHTML=h;}
window.matchDe=i=>{V.matchSel=i;};
window.matchFa=i=>{if(V.matchSel===i)V.matchDone.add(i);V.matchSel=null;render();};
window.swipeAns=a=>{const s=SWIPE[V.swipe];const ok=a===s.a;
 document.getElementById("swipeMsg").innerHTML=(ok?"✅ ":"❌ پاسخ: "+s.a+" — ")+esc(s.fa)+
 ` <button class="mc-btn" onclick="swipeNext()">بعدی</button>`;};
window.swipeNext=()=>{V.swipe++;render();};
window.clozePick=o=>{if(o===CLOZE.missing[V.cloze.length])V.cloze.push(o);render();};
window.seqPick=s=>{if(!V.seq.includes(s))V.seq.push(s);render();};

const SIMPLE=[
{id:"p1",env:"Konzert",q:"Besucher klettert über die Absperrung. Was zuerst?",o:["Abstand und ruhig ansprechen","Am Bein ziehen","Wegschauen"],a:0,fa:"اول فاصله و صحبت آرام."},
{id:"p2",env:"Konzert",q:"Rauch auf der Bühne. Was machst du?",o:["Ruhe bewahren, Durchsage, Ausgänge frei","Alle durch eine Tür drängen","Musik lauter"],a:0,fa:"آرامش، اطلاع‌رسانی، خروجی آزاد."},
{id:"p3",env:"Feuer",q:"Kleines Feuer im Papierkorb, Rauch steigt. Zuerst?",o:["Personen warnen, 112, nur sicher löschen","Wasser auf Elektrogerät","Tür offen lassen und gehen"],a:0,fa:"هشدار، ۱۱۲، فقط اگر امن است خاموش کن."},
{id:"p4",env:"Feuer",q:"Notausgang ist blockiert. Richtig?",o:["Freimachen, melden, dokumentieren","Schild abdecken","Ignorieren"],a:0,fa:"آزاد کن، گزارش بده، ثبت کن؛ تابلو را نپوشان."},
{id:"p5",env:"Arbeitssicherheit",q:"Kollege ohne Helm auf der Baustelle?",o:["Freundlich stoppen und Helm geben","Foto machen und lachen","Nichts sagen"],a:0,fa:"مؤدبانه متوقف کن و کلاه بده."},
{id:"p6",env:"Arbeitssicherheit",q:"Öl auf dem Boden, Rutschgefahr?",o:["Bereich sichern, melden, reinigen lassen","Darüber laufen","Verstecken"],a:0,fa:"محل را امن کن و گزارش بده."},
{id:"p7",env:"Supermarkt",q:"Unbekannte Person am Regal. Sicher ein Dieb?",o:["Nein, beobachten, nichts annehmen","Ja, festhalten","Ja, Tasche durchsuchen"],a:0,fa:"نه؛ مشاهده کن، فرض نکن."},
{id:"p8",env:"Supermarkt",q:"Dieb flieht, Identität unbekannt?",o:["§127 prüfen, Polizei rufen","Stundenlang einsperren","Bestrafen"],a:0,fa:"شرایط §127 و پلیس فوری."},
{id:"p9",env:"Konzert",q:"Person ist bewusstlos. Erste Schritte?",o:["Eigenschutz, ansprechen, 112, Atmung prüfen","Wasser ins Gesicht","Allein lassen"],a:0,fa:"حفاظت خود، صدا کردن، ۱۱۲، تنفس."},
{id:"p10",env:"Feuer",q:"Brandmelder ohne Feuer gedrückt?",o:["Ernst nehmen, prüfen, melden","Alarm ignorieren","Melder zerstören"],a:0,fa:"جدی بگیر، بررسی و گزارش کن."}];
let SP={i:0};
window.gameSimple=()=>{SP.i=0;simpleRender();};
function simpleRender(){const x=SIMPLE[SP.i];
 if(!x){wrap().innerHTML=head("پازل‌های ساده")+`<div class="mc-card">✅ هر ۱۰ پازل تمام شد +${award("simple10",50)} XP</div><div class="mc-actions"><button class="mc-btn" onclick="gamesHome()">بازی‌ها</button></div></div>`;return;}
 wrap().innerHTML=head("پازل ساده "+(SP.i+1)+"/10 · "+x.env)+`<div class="mc-card">
 <p dir="rtl">مثال روزمره، آلمانی کوتاه، فارسی همیشه هست. اشتباه جریمه ندارد.</p>
 <div class="mc-de" dir="ltr">${esc(x.q)}</div>
 ${x.o.map((o,i)=>`<button class="mc-q" dir="ltr" onclick="simpleAns(${i})">${i+1}. ${esc(o)}</button>`).join("")}
 <p id="simpleMsg"></p></div>
 <div class="mc-actions"><button class="mc-btn ghost" onclick="gamesHome()">بازی‌ها</button></div></div>`;}
window.simpleAns=i=>{const x=SIMPLE[SP.i];const ok=i===x.a;
 document.getElementById("simpleMsg").innerHTML=(ok?"✅ ":"دوباره تلاش کن. ")+esc(x.fa)+(ok?` <button class="mc-btn" onclick="simpleNext()">بعدی</button>`:"");};
window.simpleNext=()=>{SP.i++;simpleRender();};


window.swipeHint=()=>{document.getElementById("swipeMsg").textContent="راهنما: اول شرایط را چک کن؛ اشتباه جریمه ندارد و XP بعد از راهنما کمتر است.";};
window.swipeVocab=()=>{const t="die Tasche, die Flucht, die Festnahme";
 document.getElementById("swipeMsg").innerHTML="die Tasche = کیف · die Flucht = فرار · die Festnahme = بازداشت";
 try{const u=new SpeechSynthesisUtterance(t);u.lang="de-DE";speechSynthesis.speak(u);}catch(e){}};
window.gameModes=()=>{wrap().innerHTML=head("حالت‌های بازی")+`<div class="arcade-table"><div class="arcade-felt">
 <p class="arcade-fa" dir="rtl">حکم: کارت برنده اصطلاح درست است. تخته‌نرد: پیشرفت XP روی مسیر. کارت مدرک: مدرک درست را انتخاب کن.</p>
 <div class="arcade-cards">
 <button class="arcade-card ok" onclick="gameOpen('match')">🂡 Hokm<small>حکم اصطلاح</small></button>
 <button class="arcade-card unk" onclick="gameProgress()">🎲 Backgammon<small>مسیر پیشرفت</small></button>
 <button class="arcade-card no" onclick="gameEvidence()">🗂 Evidence<small>کارت مدرک</small></button></div>
 </div></div><div class="mc-actions"><button class="mc-btn ghost" onclick="gamesHome()">بازی‌ها</button></div></div>`;};
window.gameProgress=()=>{const pct=Math.min(100,Math.round(S.xp/900*100));
 wrap().innerHTML=head("مسیر تخته‌نرد")+`<div class="mc-card"><p dir="rtl">پیشرفت تا Prüfungsbereit (درون‌بازی): ${S.xp} XP · ${pct}٪</p>
 <div style="background:#123a6b;border-radius:999px;height:26px"><div style="background:#ffd75e;height:26px;border-radius:999px;width:${pct}%"></div></div>
 <p dir="rtl">رتبه فعلی: ${esc(rank())} — مدرک رسمی نیست.</p></div>
 <div class="mc-actions"><button class="mc-btn" onclick="gamesHome()">بازی‌ها</button></div></div>`;};
window.gameEvidence=()=>{wrap().innerHTML=head("کارت مدرک")+`<div class="arcade-table"><div class="arcade-felt">
 <div class="arcade-scenario" dir="ltr"><span class="tag">Evidence</span>Nach einem Diebstahl: Welche Karte sichert Beweise richtig?</div>
 <div class="arcade-cards">
 <button class="arcade-card ok" onclick="evidenceAns(true)">🎥 Video sichern<small>ویدیو را حفظ کن</small></button>
 <button class="arcade-card no" onclick="evidenceAns(false)">🧹 Spuren wegwischen<small>ردها را پاک کن</small></button>
 <button class="arcade-card unk" onclick="evidenceAns(false)">📱 Alles posten<small>همه را منتشر کن</small></button></div>
 <p id="evMsg" class="arcade-fa"></p></div></div>
 <div class="mc-actions"><button class="mc-btn ghost" onclick="gamesHome()">بازی‌ها</button></div></div>`;};
window.evidenceAns=ok=>{document.getElementById("evMsg").textContent=ok?"✅ درست؛ ویدیو و ردها را حفظ کن و گزارش بده.":"نه؛ مدرک را نابود یا منتشر نکن.";if(ok)award("evidence1",20);};

window.gamesHome=home;
window.openGames=function(){if(typeof openGame==="function")openGame();home();};
window.GAME_RANK=rank;window.GAME_STATE=()=>S;
})();
