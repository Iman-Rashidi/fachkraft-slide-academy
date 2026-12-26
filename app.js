"use strict";
const $=s=>document.querySelector(s);
const KEY="fachkraft-slide-academy-v1";
let state=JSON.parse(localStorage.getItem(KEY)||"{}");
state.lang=state.lang||"fa"; state.done=state.done||[]; state.max=state.max||{}; state.pos=state.pos||{}; state.kc=state.kc||{}; state.final=state.final||{};
const save=()=>localStorage.setItem(KEY,JSON.stringify(state));
const fa=()=>state.lang==="fa";
const t=(a,b)=>fa()?a:b;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));

/* Labelled diagram parts per chapter: [German, Persian] */
const LABELS={
situation:[["Gefahr","خطر"],["Personen","افراد"],["Abstand","فاصله"],["Deeskalation","آرام‌سازی"],["Dokumentation","گزارش"]],
recht:[["Täter","مرتکب"],["Handlung","عمل"],["fremde Sache","مال دیگری"],["Wegnahme","برداشتن"],["Vorsatz","عمد"]],
konzept:[["Objekt","ساختمان"],["Gefährdung","خطر"],["Schutzziel","هدف حفاظت"],["Maßnahme","اقدام"],["Kontrolle","کنترل"]],
wiso:[["Arbeitgeber","کارفرما"],["Arbeitnehmer","کارگر"],["Vertrag","قرارداد"],["Pause","استراحت"],["Versicherung","بیمه"]],
kunde:[["Kunde","مشتری"],["Bedarf","نیاز"],["Konzept","مفهوم"],["Nutzen","فایده"],["Abschluss","توافق"]]};
const CHAPTER_LABELS={
"situation-2":[["Gefahr","خطر"],["Personen","افراد"],["Alarm 112","هشدار"],["Löschmittel","وسیله خاموش‌کردن"],["Dokumentation","گزارش"]],
"recht-1":[["Täter","مرتکب"],["Handlung","عمل"],["fremde Sache","مال دیگری"],["Gewalt","خشونت"],["Vorsatz","عمد"]],
"recht-2":[["Angriff","حمله"],["Notwehr §32","دفاع مشروع"],["frische Tat","جرم تازه"],["Festnahme §127","بازداشت موقت"],["Polizei","پلیس"]],
"konzept-1":[["Wahrscheinlichkeit","احتمال"],["Schaden","خسارت"],["Risikowert","عدد ریسک"],["Maßnahme","اقدام"],["Restrisiko","ریسک باقی‌مانده"]],
"konzept-3":[["Stunden 168","۱۶۸ ساعت"],["Personal 5","۵ نفر"],["Kosten netto","هزینه خالص"],["MwSt. 19 %","مالیات"],["Angebot","پیشنهاد"]]};

function buildSlides(m){
  const s=[];
  s.push({type:"welcome",chapter:-1,titleFa:"خوش آمدی",titleDe:"Welcome"});
  s.push({type:"intro",chapter:-1,titleFa:"معرفی ماژول",titleDe:"Module Introduction"});
  m.chapters.forEach((c,ci)=>{
    c.slides.forEach(sl=>s.push({type:"teach",chapter:ci,...sl}));
    s.push({type:"kc",chapter:ci,q:c.kc});
  });
  s.push({type:"conclusion",chapter:99,titleFa:"جمع‌بندی ماژول",titleDe:"Module Conclusion"});
  m.final.forEach((q,i)=>s.push({type:"final",chapter:100,q,qi:i}));
  s.push({type:"thanks",chapter:101,titleFa:"پایان ماژول",titleDe:"Thank You"});
  return s;
}
let view={name:"modules"}; let answered=null, finalAnswers={};

function setLang(l){state.lang=l;save();render();}
$("#langFa").onclick=()=>setLang("fa"); $("#langDe").onclick=()=>setLang("de");

function moduleUnlocked(i){return i===0||state.done.includes(MODULES[i-1].id);}
function render(){
  document.documentElement.lang=fa()?"fa":"de"; document.documentElement.dir=fa()?"rtl":"ltr";
  $("#langFa").classList.toggle("on",fa()); $("#langDe").classList.toggle("on",!fa());
  if(view.name==="modules")return renderModules();
  if(view.name==="menu")return renderMenu();
  return renderSlide();
}
function renderModules(){
  $("#app").innerHTML=`<h1>${t("آموزش اسلایدی فاخ‌کرفت","Fachkraft Slide Academy")}</h1>
  <p class="sub">${t("فقط آموزش: اسلاید، توضیح فارسی/آلمانی، صدا و سؤال. ماژول‌ها به ترتیب باز می‌شوند.","Nur Lernen: Folien, Erklärung Persisch/Deutsch, Stimme und Fragen. Module öffnen sich der Reihe nach.")}</p>`+
  MODULES.map((m,i)=>{
    const done=state.done.includes(m.id), un=moduleUnlocked(i), started=(state.max[m.id]||0)>0;
    return `<button class="mod" ${un?"":"disabled"} onclick="openMenu(${i})"><span class="ic">${m.icon}</span>
    <span class="tx"><b>${i+1}. ${esc(t(m.titleFa,m.titleDe))}</b><small>${esc(fa()?m.titleDe:m.titleFa)} · ${esc(t(m.metaFa,m.metaDe))}</small></span>
    <span class="badge ${done?"done":""}">${done?t("تمام شد ✓","Completed ✓"):!un?"🔒 "+t("قفل","Locked"):started?t("ادامه","Continue"):t("شروع","Start")}</span></button>`;
  }).join("");
}
window.openMenu=i=>{view={name:"menu",mi:i};render();};
function chapterStarts(m){const s=buildSlides(m);const starts=[];m.chapters.forEach((c,ci)=>starts.push(s.findIndex(x=>x.chapter===ci)));return{slides:s,starts};}
function renderMenu(){
  const m=MODULES[view.mi],{slides,starts}=chapterStarts(m),max=state.max[m.id]||0;
  const item=(label,idx,icon)=>`<button class="chap" ${idx<=max?"":"disabled"} onclick="goSlide(${idx})"><span class="st">${idx<max?"✅":idx===max?"▶️":"🔒"}</span><b>${esc(label)}</b><span>${icon}</span></button>`;
  let h=`<h1>${m.icon} ${esc(t(m.titleFa,m.titleDe))}</h1><p class="sub">${esc(fa()?m.titleDe:m.titleFa)} · ${esc(t(m.metaFa,m.metaDe))}</p>
  <div class="bar"><i style="width:${Math.round(max/(slides.length-1)*100)}%"></i></div>`;
  h+=item(t("خوش آمدی · Welcome","Welcome · خوش آمدی"),0,"👋");
  h+=item(t("معرفی · Module Introduction","Module Introduction · معرفی"),1,"📖");
  m.chapters.forEach((c,ci)=>h+=item(`${t("فصل","Chapter")} ${ci+1}: ${t(c.titleFa,c.titleDe)}`,starts[ci],"🎬"));
  h+=item(t("جمع‌بندی · Module Conclusion","Module Conclusion · جمع‌بندی"),slides.findIndex(x=>x.type==="conclusion"),"📌");
  h+=item(t("امتحان نهایی · Final Exam","Final Exam · امتحان نهایی"),slides.findIndex(x=>x.type==="final"),"✅");
  h+=item(t("پایان · Thank You","Thank You · پایان"),slides.length-1,"🎉");
  h+=`<div class="voice"><button class="act" onclick="goSlide(${state.pos[m.id]||0})">▶ ${t("ادامه از همان‌جا","Continue")}</button>
  <button class="ghost" onclick="view={name:'modules'};render()">💾 ${t("ذخیره و بستن","Save & Close")}</button></div>`;
  $("#app").innerHTML=h;
}
window.goSlide=idx=>{const m=MODULES[view.mi];state.pos[m.id]=idx;state.max[m.id]=Math.max(state.max[m.id]||0,idx);save();answered=null;view={name:"slide",mi:view.mi,idx};render();};

/* Real scenario photos (beautiful, realistic) with labelled overlay chips German→Persian.
   Selbsthilfe has no photo yet: clearly captioned labelled scene diagram. */
const PHOTOS={
"Diebstahl":{src:"assets/theft.webp",altFa:"دزد در فروشگاه گوشی را در جیب می‌گذارد و نگهبان از دور می‌بیند",altDe:"Dieb steckt im Supermarkt ein Handy in die Tasche, Sicherheit beobachtet aus der Distanz"},
"Hausfriedensbruch":{src:"assets/forced-entry.webp",altFa:"مرد خشمگین به‌زور وارد دفتر می‌شود و نگهبان فاصله می‌گیرد و پلیس خبر می‌کند",altDe:"Wütender Mann dringt gewaltsam ins Büro ein, Sicherheit hält Abstand und ruft Polizei"},
"Ablauf bei Feuer":{src:"assets/fire.webp",altFa:"آتش کوچک در انبار، نگهبان مردم را تخلیه و امن خاموش می‌کند",altDe:"Kleines Feuer im Lager, Sicherheit evakuiert Personen und löscht sicher"},
"Vorläufige Festnahme":{src:"assets/arrest-127.webp",altFa:"نگهبان دزد در حال فرار را در خروجی نگه می‌دارد و پلیس می‌رسد",altDe:"Sicherheit hält fliehenden Dieb am Ausgang fest, Polizei trifft ein"},
"Alkohol und Drogen":{src:"assets/drunk-schuld.webp",altFa:"مرد مست و پرخاشگر در راهرو و تیم امنیت با فاصله آرام‌سازی می‌کند",altDe:"Betrunkener aggressiver Mann im Flur, Sicherheitsteam deeskaliert mit Abstand"},
"Vollrausch":{src:"assets/drunk-schuld.webp",altFa:"مرد مست و پرخاشگر در راهرو و تیم امنیت با فاصله آرام‌سازی می‌کند",altDe:"Betrunkener aggressiver Mann im Flur, Sicherheitsteam deeskaliert mit Abstand"},
"Notwehr":{src:"assets/notwehr.webp",altFa:"مهاجم مشت می‌زند و نگهبان حمله فعلی را متناسب دفع می‌کند",altDe:"Angreifer schlägt zu, Sicherheitskraft wehrt den gegenwärtigen Angriff verhältnismäßig ab"},
"Nothilfe":{src:"assets/nothilfe.webp",altFa:"نگهبان با سپر زن را از سگ مهاجم حفظ می‌کند",altDe:"Sicherheitskraft schützt eine Frau mit Schild vor angreifendem Hund"},
"Rechtfertigender Notstand":{src:"assets/notstand-34.webp",altFa:"نگهبان در شیشه‌ای را برای نجات شخص بیهوش از اتاق پر دود و آتش می‌شکند",altDe:"Sicherheitskraft bricht Glastür auf, um bewusstlose Person aus Rauch und Feuer zu retten"},
"Aggressiver Notstand":{src:"assets/aggressiver-notstand-904.webp",altFa:"مرد نردبان همسایه را برای نجات کودک از بالکن خانه در آتش می‌آورد",altDe:"Mann bringt Leiter des Nachbarn, um Kind vom Balkon eines brennenden Hauses zu retten"},
"Defensiver Notstand":{src:"assets/nothilfe.webp",altFa:"سگ مهاجم به سپر نگهبان حمله می‌کند و زن روی زمین در خطر است",altDe:"Angreifender Hund springt gegen Schild der Sicherheitskraft, Frau am Boden ist in Gefahr"}};
function isDiagramOnly(sl){return !!sl&&(/Selbsthilfe|Notwehrexzess|Entschuldigender Notstand|Notwehr im BGB/.test(sl.hDe||"")||["§ 33 StGB","§ 35 StGB","§ 227 BGB","§ 229 BGB"].includes(sl.para));}
function diagram(m,ci,scene,slideLabels,sl){
  const labels=slideLabels||CHAPTER_LABELS[m.id+"-"+ci]||LABELS[m.id]||[];
  const arrows=["↙","↓","↘","↖","↑"];
  const photo=sl&&PHOTOS[sl.hDe];
  const chips=labels.map((l,i)=>`<span class="chip p${i}"><b>${esc(l[0])}</b> → ${esc(l[1])}</span>`).join("");
  const visual=photo
    ?`<figure class="photo-wrap"><img src="${photo.src}" alt="${esc(t(photo.altFa,photo.altDe))}" loading="lazy">${chips}
      <figcaption>📷 ${t("عکس واقعی سناریو","Reales Szenariofoto")}${sl.para?` · <b>${esc(sl.para)}</b>`:""}</figcaption></figure>`
    :`<div class="scene">${esc(scene||m.icon)}</div>${isDiagramOnly(sl)?`<p class="diagram-note">🧩 ${t("نمودار صحنه با برچسب اجزا — هنوز عکس واقعی ندارد","Beschriftetes Szenendiagramm — noch kein reales Foto")}${sl.para?` · <b>${esc(sl.para)}</b>`:""}</p>`:""}`;
  return `<div class="diagram">${visual}
  <div class="labels">${labels.map((l,i)=>`<span class="lab"><i>${arrows[i]}</i><b>${esc(l[0])}</b><small>${esc(l[1])}</small></span>`).join("")}</div></div>`;
}
function voiceBar(faText,deText,auto){
  return `<div class="voice"><button class="ghost" onclick="speak(${JSON.stringify(faText)},"fa")">🔊 فارسی</button>
  <button class="ghost" onclick="speak(${JSON.stringify(deText)},"de")">🔊 Deutsch</button>
  ${auto?`<button class="act" onclick="autoplay(${JSON.stringify(faText)},${JSON.stringify(deText)})">▶ ${t("صحبت کن و جلو برو","Sprich und geh weiter")}</button>`:""}
  <button class="ghost" onclick="speechSynthesis.cancel()">⏹</button></div>`;
}
window.speak=(text,lang)=>{
  speechSynthesis.cancel();
  const u=new SpeechSynthesisUtterance(text.replace(/[§→·]/g," "));
  u.lang=lang==="fa"?"fa-IR":"de-DE"; u.rate=.85;
  const v=speechSynthesis.getVoices().find(v=>v.lang&&v.lang.toLowerCase().startsWith(lang));
  if(v)u.voice=v; else if(lang==="fa"){alert(t("صدای فارسی در این گوشی نیست؛ متن را بخوان و آلمانی را گوش کن.","Keine persische Stimme auf diesem Gerät."));return;}
  speechSynthesis.speak(u);
};
window.autoplay=(faText,deText)=>{
  speechSynthesis.cancel();
  const mk=(text,lang)=>{const u=new SpeechSynthesisUtterance(text.replace(/[§→·]/g," "));u.lang=lang==="fa"?"fa-IR":"de-DE";u.rate=.85;const v=speechSynthesis.getVoices().find(v=>v.lang&&v.lang.toLowerCase().startsWith(lang));if(v)u.voice=v;return u;};
  const a=mk(faText,"fa"),b=mk(deText,"de");
  b.onend=()=>nextSlide();
  if(speechSynthesis.getVoices().some(v=>v.lang&&v.lang.toLowerCase().startsWith("fa"))){a.onend=()=>speechSynthesis.speak(b);speechSynthesis.speak(a);}
  else speechSynthesis.speak(b);
};

function questionHTML(q,isFinal){
  let h=`<div class="card"><p><b>${esc(t(q.qFa,q.qDe))}</b></p><p class="de">${esc(fa()?q.qDe:q.qFa)}</p></div>`;
  q.options.forEach((o,i)=>{
    let cls="opt";
    if(answered!==null){if(i===q.answer)cls+=" good";else if(i===answered)cls+=" bad";}
    h+=`<button class="${cls}" ${answered!==null?"disabled":""} onclick="answerQ(${i},${isFinal?1:0})">${"ABCDE"[i]}) ${esc(t(o.fa,o.de))}<small>${esc(fa()?o.de:o.fa)}</small></button>`;
  });
  if(answered!==null){
    const ok=answered===q.answer;
    h+=`<div class="feedback ${ok?"ok":"no"}">${ok?"✅ "+t("درست است","Richtig"):"❌ "+t("غلط است؛ جواب درست سبز شد","Falsch; richtige Antwort ist grün")}<br>${esc(t(q.expFa,q.expDe))}<br><span class="de">${esc(fa()?q.expDe:q.expFa)}</span></div>`;
    if(!ok&&!isFinal)h+=`<button class="act" onclick="answered=null;render()">↻ ${t("دوباره جواب بده","Nochmal antworten")}</button>`;
  }
  return h;
}
window.answerQ=(i,isFinal)=>{
  const m=MODULES[view.mi],slides=buildSlides(m),sl=slides[view.idx];
  answered=i;
  if(isFinal)finalAnswers[sl.qi]=i===sl.q.answer;
  render();
};
window.nextSlide=()=>{
  const m=MODULES[view.mi],slides=buildSlides(m);
  if(view.idx>=slides.length-1){view={name:"modules"};render();return;}
  goSlide(view.idx+1);
};
window.prevSlide=()=>{if(view.idx>0)goSlide(view.idx-1);};

function renderSlide(){
  const m=MODULES[view.mi],slides=buildSlides(m),sl=slides[view.idx];
  const pct=Math.round((view.idx+1)/slides.length*100);
  let h=`<div class="meta"><span>${m.icon} ${esc(t(m.titleFa,m.titleDe))}</span><span>${view.idx+1}/${slides.length}</span></div>
  <div class="bar"><i style="width:${pct}%"></i></div>`;
  let canNext=true;
  if(sl.type==="welcome"||sl.type==="intro"||sl.type==="conclusion"||sl.type==="thanks"){
    const texts={
      welcome:[`به ماژول ${m.titleFa} خوش آمدی. قدم‌به‌قدم یاد می‌گیریم: صحنه، توضیح، سؤال.`,`Willkommen zum Modul ${m.titleDe}. Schritt für Schritt: Szene, Erklärung, Frage.`],
      intro:[`در این ماژول ${m.chapters.length} فصل داریم: `+m.chapters.map(c=>c.titleFa).join("، ")+". آخرش امتحان نهایی است.",`Dieses Modul hat ${m.chapters.length} Kapitel: `+m.chapters.map(c=>c.titleDe).join(", ")+". Am Ende steht das Final Exam."],
      conclusion:[`جمع‌بندی: `+m.chapters.map(c=>c.titleFa).join("، ")+". حالا امتحان نهایی.",`Zusammenfassung: `+m.chapters.map(c=>c.titleDe).join(", ")+". Jetzt das Final Exam."],
      thanks:[state.done.includes(m.id)?"آفرین! این ماژول تمام شد و ماژول بعدی باز شد.":"ماژول تمام شد.",state.done.includes(m.id)?"Gut gemacht! Modul abgeschlossen, nächstes Modul ist offen.":"Modul beendet."]};
    const[ft,dt]=texts[sl.type];
    h+=`<div class="big">${sl.type==="thanks"?"🎉":m.icon}</div><h1 style="text-align:center">${esc(t(sl.titleFa,sl.titleDe))}</h1>
    ${diagram(m,0,m.chapters[0].scene)}
    <div class="card"><p>${esc(ft)}</p><p class="de">${esc(dt)}</p></div>${voiceBar(ft,dt,true)}`;
    if(sl.type==="thanks"&&state.done.includes(m.id)&&view.mi<MODULES.length-1)
      h+=`<button class="act" onclick="openMenu(${view.mi+1})">▶ ${t("ماژول بعدی","Nächstes Modul")}</button>`;
  }else if(sl.type==="teach"){
    const c=m.chapters[sl.chapter];
    h+=`<p class="sub">${t("فصل","Chapter")} ${sl.chapter+1}: ${esc(t(c.titleFa,c.titleDe))}</p>
    <h1>${esc(t(sl.hFa,sl.hDe))} ${sl.para?`<span class="para">${esc(sl.para)}</span>`:""}</h1>${diagram(m,sl.chapter,sl.scene||c.scene,sl.labels,sl)}
    <div class="card"><p>${esc(sl.fa)}</p><p class="de">${esc(sl.de)}</p></div>
    ${sl.guardFa?`<div class="card guard"><p>🛡️ <b>${t("رفتار درست نگهبان","Richtiges Verhalten der Sicherheitskraft")}</b></p><p>${esc(sl.guardFa)}</p><p class="de">${esc(sl.guardDe)}</p></div>`:""}
    ${sl.trickFa?`<div class="card trick"><p>⚠️ <b>${t("نکته انحرافی امتحان","Prüfungsfalle")}</b></p><p>${esc(sl.trickFa)}</p><p class="de">${esc(sl.trickDe)}</p></div>`:""}
    ${sl.memoryFa?`<div class="card memory"><p>💡 <b>${t("کلک یادگیری","Merkhilfe")}</b></p><p>${esc(sl.memoryFa)}</p><p class="de">${esc(sl.memoryDe)}</p></div>`:""}
    <div class="formula">${esc(sl.formula)}</div>${voiceBar(sl.fa+" "+(sl.guardFa||""),sl.de+" "+(sl.guardDe||""),true)}
    ${sl.q?`<h2>❓ ${t("سؤال این جرم/موضوع","Frage zu diesem Thema")}</h2>${questionHTML(sl.q,false)}`:""}`;
    if(sl.q)canNext=answered===sl.q.answer;
  }else if(sl.type==="kc"){
    const c=m.chapters[sl.chapter];
    h+=`<p class="sub">✅ ${t("سؤال فصل","Knowledge Check")} ${sl.chapter+1}: ${esc(t(c.titleFa,c.titleDe))}</p>
    ${diagram(m,sl.chapter,c.scene)}${questionHTML(sl.q,false)}`;
    canNext=answered===sl.q.answer;
  }else if(sl.type==="final"){
    h+=`<p class="sub">🏁 ${t("امتحان نهایی","Final Exam")} · ${t("سؤال","Frage")} ${sl.qi+1}/${m.final.length}</p>${questionHTML(sl.q,true)}`;
    canNext=answered!==null;
    if(sl.qi===m.final.length-1&&answered!==null){
      const score=Object.values(finalAnswers).filter(Boolean).length,pass=score>=Math.ceil(m.final.length*.7);
      if(pass&&!state.done.includes(m.id)){state.done.push(m.id);save();}
      h+=`<div class="card"><div class="score">${score}/${m.final.length}</div>
      <p style="text-align:center">${pass?"✅ "+t("قبول شدی؛ ماژول بعدی باز شد","Bestanden; nächstes Modul offen"):"❌ "+t("قبول نشدی؛ دوباره امتحان بده","Nicht bestanden; bitte wiederholen")}</p>
      ${pass?"":`<button class="act" onclick="finalAnswers={};goSlide(${slides.findIndex(x=>x.type==='final')})">↻ ${t("امتحان دوباره","Final Exam wiederholen")}</button>`}</div>`;
      canNext=pass;
    }
  }
  h+=`<nav class="nav"><div class="navin">
    <button class="back" onclick="prevSlide()" ${view.idx===0?"disabled":""}>◀ ${t("قبلی","Back")}</button>
    <button class="menu" onclick="speechSynthesis.cancel();view={name:'menu',mi:${view.mi}};render()">☰ ${t("فصل‌ها","Menu")}</button>
    <button class="next" onclick="speechSynthesis.cancel();nextSlide()" ${canNext?"":"disabled"}>${view.idx===slides.length-1?t("پایان","Ende"):t("بعدی","Next")} ▶</button>
  </div></nav>`;
  $("#app").innerHTML=h;
  window.scrollTo(0,0);
}
if("serviceWorker" in navigator)navigator.serviceWorker.register("sw.js").catch(()=>{});
render();
