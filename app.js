"use strict";
const $=s=>document.querySelector(s);
const KEY="fachkraft-slide-academy-v1";
let state=JSON.parse(localStorage.getItem(KEY)||"{}");
state.lang=(state.lang==="de"||state.lang==="fa")?state.lang:"fa"; /* v138: invalid saved language falls back to Persian */ state.done=state.done||[]; state.max=state.max||{}; state.pos=state.pos||{}; state.kc=state.kc||{}; state.final=state.final||{}; state.written=state.written||{}; state.revealed=state.revealed||{}; state.rubric=state.rubric||{}; state.timers=state.timers||{};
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
    s.push({type:"kc",chapter:ci,task:(EXAM[m.id]&&EXAM[m.id].chapters[ci])||null,q:c.kc});
  });
  s.push({type:"conclusion",chapter:99,titleFa:"جمع‌بندی ماژول",titleDe:"Module Conclusion"});
  ((EXAM[m.id]&&EXAM[m.id].final)||[]).forEach((task,i)=>s.push({type:"final",chapter:100,task,qi:i}));
  s.push({type:"thanks",chapter:101,titleFa:"پایان ماژول",titleDe:"Thank You"});
  return s;
}
let view={name:"modules"}; let answered=null, finalAnswers={}, installPrompt=null;
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();installPrompt=e;if(view.name==="modules")render();});
window.installApp=async()=>{if(installPrompt){installPrompt.prompt();await installPrompt.userChoice;installPrompt=null;render();}else alert(t("در کروم: ⋮ ← نصب برنامه / افزودن به صفحه اصلی. در آیفون Safari: اشتراک‌گذاری ← افزودن به صفحه اصلی.","In Chrome: ⋮ → App installieren. Auf iPhone Safari: Teilen → Zum Home-Bildschirm."));};

function setLang(l){if(l!=="fa"&&l!=="de")return;state.lang=l;save();render();} /* v126 */
$("#langFa").onclick=()=>setLang("fa"); $("#langDe").onclick=()=>setLang("de");

function moduleUnlocked(i){return true;} /* v112: all 5 modules open, no lock label */
function render(){
  document.documentElement.lang=fa()?"fa":"de"; document.documentElement.dir=fa()?"rtl":"ltr";
  $("#langFa").classList.toggle("on",fa()); $("#langDe").classList.toggle("on",!fa());
  $("#langFa").setAttribute("aria-pressed",String(fa())); $("#langDe").setAttribute("aria-pressed",String(!fa())); /* v138: language toggle state is announced, not colour-only */
  if(view.name==="modules")return renderModules();
  if(view.name==="menu")return renderMenu();
  return renderSlide();
}
function renderModules(){
  $("#app").innerHTML=`<h1>${t("آموزش اسلایدی فاخ‌کرفت","Fachkraft Slide Academy")}</h1>
  <p class="sub">${t("فقط آموزش: اسلاید، توضیح فارسی/آلمانی، صدا و سؤال. همه ۵ ماژول، فصل‌ها و امتحان‌های نهایی باز است؛ بدون قفل.","Nur Lernen: Folien, Erklärung Persisch/Deutsch, Stimme und Fragen. Alle 5 Module, Kapitel und Finalprüfungen sind offen; keine Sperre.")}</p>
  ${window.UnifiedSave?UnifiedSave.html():""}${window.GameWallet?GameWallet.starterHtml()+GameWallet.dailyHtml():""}${window.ProfileAvatar?ProfileAvatar.homeHtml():""}${window.LifeSim?LifeSim.homeHtml():""}${window.VirtualLife?VirtualLife.homeHtml():""}${window.fbAllHtml?fbAllHtml():""}${window.ModuleColors?ModuleColors.html():""}
  <div class="card game-card"><b>${t("🎮 بخش جدا · بازی داستانی فاخ‌کرفت","🎮 Umgang mit Menschen · Deeskalation-Spiel")}</b>
  <p>${t("همه ۱۵ مرحله برای کنترل و تست باز است؛ بدون قفل. ۱۵ مرحله امتحانی: Umgang mit Menschen و پرونده‌های مارکوس، کوین، تیمو، لنا، دکتر آرنولد، سوفیا، لوکاس، ویکتور، هانا و دنیس. نوار تنش را زیر ۲۰٪ بیاور؛ Herr Weber هر انتخاب را تحلیل می‌کند و در پایان نوشتن آلمانی با نمره و پاسخ مدل TOP می‌گیری.","Alle 15 Level sind für Kontrolle/Test freigeschaltet; keine Sperre. 15 Prüfungslevel: Umgang mit Menschen plus Marcus, Kevin, Timo, Lena, Dr. Arnold, Sophia, Lukas, Viktor, Hannah und Dennis. Spannung unter 20 % bringen; Herr Weber analysiert jede Entscheidung, danach deutsches Schreiben mit Punkten und TOP-Modellantwort.")}</p>
  <div class="home-game-actions"><button class="act home-game-main" onclick="openGame()">${t("🎮 GAME · ورود به بازی و همه سناریوها","🎮 GAME · Spiel und alle Szenarien öffnen")}</button>
  <button class="act home-mission-main" onclick="openMission()">${t("⭐ MISSION 01 · Streifendienst","⭐ MISSION 01 · Streifendienst")}</button>
  <button class="act home-mission-main" onclick="openTechnik()">${t("🛠 TECHNIK · Kamera / Schranke / Alarm / Konzept","🛠 TECHNIK · Kamera / Schranke / Alarm / Konzept")}</button>
  <button class="act home-mission-main" onclick="openCatalog()">${t("📖 KATALOG · نیرو / دوربین / تجهیزات / قیمت","📖 KATALOG · Personal / Kameras / Technik / Preise")}</button>
  <button class="act home-mission-main" onclick="openBiz()">${t("💼 MASTER BUSINESS v138 · Konzept / TOP / Kalkulation / 20 Fälle / Prüfung 90 Min.","💼 MASTER BUSINESS v138 · Konzept / TOP / Kalkulation / 20 Fälle / Prüfung 90 Min.")}</button>
  <button class="act home-mission-main" onclick="openLegal()">${t("⚖ LEGAL ACADEMY · StGB جدا · BGB جدا · Rechtfertigung · StPO","⚖ LEGAL ACADEMY · StGB · BGB · Rechtfertigung · StPO")}</button>
  <button class="act home-mission-main" onclick="openDozenten()">${t("🎓 DOZENTEN-AKADEMIE · استاد خصوصی · ۵ ماژول · مرور هوشمند · پاسخ‌نویس","🎓 DOZENTEN-AKADEMIE · Persönlicher IHK-Meisterlehrer · 5 Module")}</button>
  <button class="act home-mission-main" onclick="openMicro()">${t("🧩 MICRO-CARDS v138 · سناریو ← کلمات ← آزمایشگاه ← پاسخ ← معیارها · L1/L2/L3","🧩 MICRO-CARDS v138 · Szenario → Wörter → Lab → Antwort → Rubrik · L1/L2/L3")}</button>
  <button class="act home-mission-main" onclick="openLoop()">${t("🔁 LEARNING LOOP v138 · چرا ← تلاش ← تشخیص خطا ← درمان ← انتقال مستقل","🔁 LEARNING LOOP v138 · Warum → Versuch → Diagnose → Transfer")}</button>
  <button class="act home-mission-main" onclick="openAtomic()">${t("🧠 ATOMIC SKILLS v138 · مهارت اتمی · تضاد · تصمیم سریع · ۵ سؤال اضافه","🧠 ATOMIC SKILLS v138 · Kontrast · Rapid Decision · Zusatzfragen")}</button>
  <button class="act home-mission-main" onclick="openTraps()">${t("🪤 IHKTrapAnalyzer v138 · دام‌های امتحان · لمس عبارت · شرایط قانونی","🪤 IHKTrapAnalyzer v138 · Spans tippen · Rechtsbedingungen")}</button>
  <button class="act home-mission-main" onclick="openGames()">${t("🎲 IHKPuzzleArcade v138 · تطبیق · تصمیم حقوقی · جای خالی · ترتیب · XP","🎲 IHKPuzzleArcade v138 · Match · Legal Swipe · Cloze · Sequence · XP")}</button>
  <button class="act home-mission-main" onclick="openArcadeChoice()">${t("🎲 IHK ARCADE v138 · حکم یا نرد؟ · HOKM 🂡 / NARD 🎲 · صدا و موسیقی ایرانی","🎲 IHK ARCADE v138 · HOKM oder NARD? · Karten- oder Brettspiel")}</button>
  <button class="act home-mission-main" onclick="openHokm()">${t("🂡 IHK HOKM v138 · حکم ایرانی · سریع ۷ / کلاسیک ۱۳ · تو+هم‌تیمی در برابر دو رقیب","🂡 IHK HOKM v138 · Das Sicherheitskartenspiel · Fast 7 / Klassik 13")}</button>
  <button class="act home-mission-main" onclick="openNard()">${t("🎲 IHK NARD v138 · تخته‌نرد امنیتی · ۱۲ خانه · ۷ مهره سفید در برابر ۷ مهره سیاه · کاسه تاس","🎲 IHK NARD v138 · Das Einsatz-Brettspiel · 12 Punkte · 7 gegen 7")}</button>
  <button class="act home-mission-main" onclick="GameWallet.open()">${t("بازار امنیتی v138 · تجهیزات · لباس · غذا · نوشیدنی · انرژی · خودرو · کلکسیون اختیاری AK · کیف پول","Sicherheitsmarkt v138 · Ausrüstung · Kleidung · Essen · Getränke · Energie · Autos · optionale AK-Sammlung · Geldbeutel")}</button>
  <button class="act home-mission-main" onclick="openMiniGames()">${t("مینی‌گیم‌های اختیاری v138 · کمان/هدف و رانندگی · سرگرمی، نه پیشرفت اصلی","Optionale Mini-Spiele v138 · Bogen/Ziel und Fahren · Spaß, kein Kernfortschritt")}</button>
  <button class="act home-mission-main" onclick="openHouse()">${t("ویلای افسر v138 · Officer Villa · اتاق‌ها · خرید وسایل خانه با XP و پول بازی · ارتقا · استراحت و انرژی","Officer Villa v138 · Räume · Möbel kaufen · Upgrade · Ruhe und Energie")}</button>
  <button class="act home-mission-main" onclick="openVirtualLife()">${t("🏙️ زندگی مجازی v138 · زندگی مأمور امنیت · مأموریت امتحان فاخ‌کرفت · پول · مدال · رقابت","🏙️ Virtuelles Leben v138 · Fachkraft-Prüfungsmissionen · Geld · Medaillen · Wettbewerb")}</button>
  <button class="act home-mission-main" onclick="openCharacter()">${t("🚶 کاراکتر افسر v138 · راه برو · خرید کن · تمرین کن · خانه/بازار/مراکز IHK/رانندگی","🚶 Offizier v138 · Gehen · Einkaufen · Trainieren · Haus/Markt/IHK-Zentren/Fahren")}</button>
  <button class="act home-mission-main" onclick="openLifeSim()">${t("🏙️ IHK SECURITY LIFE SIM v138 · شهر طلا · شروع ۳ کلیکی · آپارتمان · گشت · مراکز IHK · کارت اتفاق","🏙️ IHK SECURITY LIFE SIM v138 · Goldstadt · 3-Klick-Start · Wohnung · Streife · IHK-Zentren · Ereigniskarten")}</button>
  <button class="act home-mission-main" onclick="openThree3D()">${t("🎮 دنیای سه‌بعدی v138 · شهر طلا · کاراکتر سوم‌شخص · آپارتمان و شهر · اتاق اسلحه تمرینی و میدان تیر اختیاری","🎮 3D-Welt v138 · Goldstadt · Third-Person · Wohnung und Stadt · Trainings-Waffenkammer und optionaler Schießstand")}</button>
  <button class="act home-mission-main" onclick="openMusterfragen()">${t("📝 MUSTERFRAGEN DER VORJAHRE / نمونه سؤالات سال‌های قبل · ✅ هر ۵۱ تکلیف · فهرست کامل + جست‌وجو + آزمون زمان‌دار","📝 MUSTERFRAGEN · Past papers · Timed exam")}</button>
  <button class="act home-mission-main" onclick="openCrimeObservation()">${t("👀 مشاهده جرم و اجرای امنیت v138 · دزدی · سرقت مسلحانه · حمله · نقشه کامل شهر طلا · §127 · دستبند · گزارش · پلیس · XP","👀 Tat beobachten & handeln v138 · Diebstahl · bewaffneter Raub · Angriff · Goldstadt-Karte · §127 · Handschellen · Bericht · Polizei · XP")}</button>
  <button class="act home-mission-main" onclick="openReport()">${t("🧾 ماکرونویسی و ثبت گزارش v138 · قالب‌ها · 5W · شرح واقعه · اقدامات · تحویل پلیس · XP","🧾 Makro-Schreiben & Ereignisbericht v138 · Vorlagen · 5W · Sachverhalt · Maßnahmen · Polizeiübergabe · XP")}</button>
  <button class="act home-mission-main" onclick="openVocab()">${t("🔤 WICHTIGE WÖRTER & SÄTZE / کلمات و جملات مهم · ۱۳۶ کلمه · فلش‌کارت SRS · تمرین نوشتن","🔤 WICHTIGE WÖRTER & SÄTZE · 136 Begriffe · SRS · Schreibtraining")}</button>
  <button class="act home-mission-main" onclick="openIHKForm()">${t("🧾 IHK-FORMULAR / فرم دقیق IHK · Kopfleiste · 2 Fälle · خط پاسخ · چاپ/PDF","🧾 IHK-FORMULAR · Kopfleiste · 2 Fälle · Antwortzeilen · Druck/PDF")}</button>
  <button class="act home-mission-main" onclick="openWiso()">${t("📚 WiSo DUAL · بسته + باز · آزمون ۶۰ دقیقه‌ای","📚 WiSo DUAL · Gebunden + Offen · 60-Minuten-Prüfung")}</button></div></div>
  <div class="card voice-test"><b>${t("تست صدا","Stimmtest")}</b>
  <div class="voice"><button type="button" class="ghost" onclick="testVoice('fa')">🔊 تست فارسی</button>
  <button type="button" class="ghost" onclick="testVoice('de')">🔊 Deutsch testen</button>
  <button type="button" class="ghost" onclick="stopVoice()">Stop</button>
  <div class="voice-status" role="status" aria-live="polite">${t("اول صدا را تست کن؛ اگر فارسی خوانده نشد، پیام راهنما اینجا می‌آید.","Zuerst Stimme testen; Hinweise erscheinen hier.")}</div></div></div>
  <div class="card install"><b>${t("اپ شماره ۲ · Fachkraft Slide Academy 2","App Nr. 2 · Fachkraft Slide Academy 2")}</b>
  <p>${window.matchMedia("(display-mode: standalone)").matches?t("اپ نصب شده است.","App ist installiert."):t("برای دانلود روی گوشی نصب کن؛ آیکون جدا با شماره ۲ دارد.","Auf dem Handy installieren; eigenes Icon mit Nummer 2.")}</p>
  <button class="act" onclick="installApp()">${t("نصب اپ شماره ۲","App Nr. 2 installieren")}</button>
  <p class="sub">${t("اگر دکمه نصب نیامد: کروم ⋮ ← نصب برنامه؛ آیفون Safari ← اشتراک‌گذاری ← افزودن به صفحه اصلی.","Falls kein Installationsdialog: Chrome ⋮ → App installieren; iPhone Safari → Teilen → Zum Home-Bildschirm.")}</p></div>
`+
  MODULES.map((m,i)=>{
    const done=state.done.includes(m.id), started=(state.max[m.id]||0)>0;
    const mc=window.ModuleColors?ModuleColors.forModule(m.id):null;
    return `<button class="mod" onclick="openMenu(${i})" ${mc?`style="border-inline-start:10px solid ${mc.color}"`:""}><span class="ic" ${mc?`style="background:${mc.color};color:#fff"`:""}>${mc?mc.sym:i+1}</span>
    <span class="tx"><b>${i+1}. ${esc(t(m.titleFa,m.titleDe))}</b><small>${esc(fa()?m.titleDe:m.titleFa)} · ${esc(t(m.metaFa,m.metaDe))}</small></span>
    <span class="badge ${done?"done":""}">${done?t("تمام شد ✓","Completed ✓"):started?t("باز · ادامه","Open · Continue"):t("باز · شروع","Open · Start")}</span></button>`;
  }).join("");
}
window.openMenu=i=>{view={name:"menu",mi:i};render();};
function chapterStarts(m){const s=buildSlides(m);const starts=[];m.chapters.forEach((c,ci)=>starts.push(s.findIndex(x=>x.chapter===ci)));return{slides:s,starts};}
function renderMenu(){
  const m=MODULES[view.mi],{slides,starts}=chapterStarts(m),max=state.max[m.id]||0;
  const item=(label,idx,icon)=>`<button class="chap" onclick="goSlide(${idx})"><span class="st">${idx<max?"✓":"▶"}</span><b>${esc(label)}</b><span>${icon||t("باز","Open")}</span></button>`; /* v112: every chapter/final open */
  let h=`<h1>${esc(t(m.titleFa,m.titleDe))}</h1><p class="sub">${esc(fa()?m.titleDe:m.titleFa)} · ${esc(t(m.metaFa,m.metaDe))}</p>
  <div class="bar"><i style="width:${Math.round(max/(slides.length-1)*100)}%"></i></div>`;
  h+=item(t("خوش آمدی · Welcome","Welcome · خوش آمدی"),0,"");
  h+=item(t("معرفی · Module Introduction","Module Introduction · معرفی"),1,"");
  m.chapters.forEach((c,ci)=>h+=item(`${t("فصل","Chapter")} ${ci+1}: ${t(c.titleFa,c.titleDe)}`,starts[ci],""));
  h+=item(t("جمع‌بندی · Module Conclusion","Module Conclusion · جمع‌بندی"),slides.findIndex(x=>x.type==="conclusion"),"");
  h+=item(t("امتحان نهایی · Final Exam","Final Exam · امتحان نهایی"),slides.findIndex(x=>x.type==="final"),"");
  h+=item(t("پایان · Thank You","Thank You · پایان"),slides.length-1,"");
  h+=`<div class="voice"><button class="act" onclick="goSlide(${state.pos[m.id]||0})">▶ ${t("ادامه از همان‌جا","Continue")}</button>
  <button class="ghost" onclick="view={name:'modules'};render()">${t("ذخیره و بستن","Save & Close")}</button></div>`;
  $("#app").innerHTML=h;
}
window.goSlide=idx=>{if(typeof synth!=="undefined"&&synth&&(synth.speaking||synth.pending))stopVoice();const m=MODULES[view.mi];state.pos[m.id]=idx;state.max[m.id]=Math.max(state.max[m.id]||0,idx);save();answered=null;if(typeof lifelineHidden!=="undefined"){lifelineHidden=[];lawHint=false;}view={name:"slide",mi:view.mi,idx};render();};

/* v112: every slide visual is a realistic photo/portrait with visible faces,
   clothing and emotion. No cartoon/stick figures anywhere. */
const PHOTO_ASSETS={
theft:{src:"assets/theft.webp",altFa:"دزد در فروشگاه گوشی را در جیب می‌گذارد و نگهبان از دور می‌بیند",altDe:"Dieb steckt im Supermarkt ein Handy in die Tasche, Sicherheit beobachtet aus der Distanz"},
forced:{src:"assets/forced-entry.webp",altFa:"مرد خشمگین به‌زور وارد دفتر می‌شود و نگهبان فاصله می‌گیرد و پلیس خبر می‌کند",altDe:"Wütender Mann dringt gewaltsam ins Büro ein, Sicherheit hält Abstand und ruft Polizei"},
fire:{src:"assets/fire.webp",altFa:"آتش کوچک در انبار، نگهبان مردم را تخلیه و امن خاموش می‌کند",altDe:"Kleines Feuer im Lager, Sicherheit evakuiert Personen und löscht sicher"},
arrest:{src:"assets/arrest-127.webp",altFa:"نگهبان دزد در حال فرار را در خروجی نگه می‌دارد و پلیس می‌رسد",altDe:"Sicherheit hält fliehenden Dieb am Ausgang fest, Polizei trifft ein"},
drunk:{src:"assets/drunk-schuld.webp",altFa:"مرد مست و پرخاشگر در راهرو و تیم امنیت با فاصله آرام‌سازی می‌کند",altDe:"Betrunkener aggressiver Mann im Flur, Sicherheitsteam deeskaliert mit Abstand"},
notwehr:{src:"assets/notwehr.webp",altFa:"مهاجم مشت می‌زند و نگهبان حمله فعلی را متناسب دفع می‌کند",altDe:"Angreifer schlägt zu, Sicherheitskraft wehrt den gegenwärtigen Angriff verhältnismäßig ab"},
nothilfe:{src:"assets/nothilfe.webp",altFa:"نگهبان با سپر زن را از سگ مهاجم حفظ می‌کند",altDe:"Sicherheitskraft schützt eine Frau mit Schild vor angreifendem Hund"},
notstand:{src:"assets/notstand-34.webp",altFa:"نگهبان در شیشه‌ای را برای نجات شخص بیهوش از اتاق پر دود و آتش می‌شکند",altDe:"Sicherheitskraft bricht Glastür auf, um bewusstlose Person aus Rauch und Feuer zu retten"},
ladder:{src:"assets/aggressiver-notstand-904.webp",altFa:"مرد نردبان همسایه را برای نجات کودک از بالکن خانه در آتش می‌آورد",altDe:"Mann bringt Leiter des Nachbarn, um Kind vom Balkon eines brennenden Hauses zu retten"},
train:{src:"assets/train-drunk.webp",altFa:"مست پرخاشگر در سکوی ایستگاه و نگهبان با فاصله آرام‌سازی می‌کند",altDe:"Aggressiver Betrunkener am Bahnsteig, Sicherheit deeskaliert mit Abstand"},
disco:{src:"assets/disco-door.webp",altFa:"در دیسکو، نگهبان ورود مهمان مست را آرام منع می‌کند و صف پشت مانع است",altDe:"Diskotür, Sicherheit verweigert betrunkenem Gast ruhig den Zutritt, Schlange hinter Absperrung"},
accommodation:{src:"assets/accommodation-conflict.webp",altFa:"درگیری در راهروی مرکز اقامت و تیم امنیت گروه‌ها را با فاصله جدا می‌کند",altDe:"Konflikt im Flur einer Unterkunft, Sicherheitsteam trennt Gruppen mit Abstand"},
lostchild:{src:"assets/lost-child.webp",altFa:"کودک گمشده در مرکز خرید و نگهبان هم‌سطح او آرامش می‌کند",altDe:"Verlorenes Kind im Einkaufszentrum, Sicherheitskraft beruhigt es auf Augenhöhe"},
colleague:{src:"assets/colleague-group.webp",altFa:"همکار بی‌تجربه کنار نگهبان باتجربه، گروه پرخاشگر و مست آشوبگر جلوی ورودی",altDe:"Unerfahrener Kollege neben erfahrener Sicherheit, aggressive Gruppe und betrunkener Agitator am Eingang"},
stadium:{src:"assets/stadium-crowd.webp",altFa:"فشار جمعیت در ورودی استادیوم و تیم امنیت در تخلیه را باز می‌کند",altDe:"Menschengedränge am Stadioneingang, Sicherheitsteam öffnet Entlastungstor"},
reception:{src:"assets/reception-forced.webp",altFa:"مراجعه‌کننده خشمگین به‌زور از پذیرش رد می‌شود و نگهبان با فاصله آرام‌سازی می‌کند",altDe:"Wütender Besucher drängt gewaltsam am Empfang vorbei, Sicherheit deeskaliert mit Abstand"},
ticket:{src:"assets/ticket-control.webp",altFa:"مسافر بدون بلیت پرخاشگر با کنترل‌کننده بلیت در قطار بحث می‌کند",altDe:"Aggressiver Schwarzfahrer streitet mit Ticketkontrolleur im Zug"},
customerGreeting:{src:"assets/customer-greeting.webp",altFa:"افسر فروش امنیت با لباس رسمی سرمه‌ای و نشان طلایی، مشتری کنجکاو و خوشحال را با لبخند و دست دادن خوشامد می‌گوید",altDe:"Sicherheitsberater in dunkelblauer Uniform begrüßt den neugierigen, freundlichen Kunden lächelnd mit Handschlag",roleFa:"افسر فروش امنیت ↔ مشتری",roleDe:"Sicherheitsberater ↔ Kunde",emotionFa:"خوشحال · کنجکاو · اعتماد",emotionDe:"freundlich · neugierig · Vertrauen"},
customerNeeds:{src:"assets/customer-needs.webp",altFa:"مشتری نگران مشکل انبار را توضیح می‌دهد و افسر امنیت با دقت گوش می‌دهد و یادداشت می‌کند",altDe:"Besorgter Kunde erklärt das Lagerproblem, Sicherheitsberater hört aufmerksam zu und notiert",roleFa:"مشتری نگران ↔ افسر امنیت",roleDe:"besorgter Kunde ↔ Sicherheitsberater",emotionFa:"نگران · نیازمند راه‌حل",emotionDe:"besorgt · sucht Lösung"},
customerObjection:{src:"assets/customer-objection.webp",altFa:"مشتری با دست‌های بسته و چهره شکاک درباره قیمت اعتراض می‌کند و افسر امنیت آرام و حرفه‌ای فایده را توضیح می‌دهد",altDe:"Skeptischer Kunde mit verschränkten Armen hinterfragt den Preis, Sicherheitsberater erklärt ruhig den Nutzen",roleFa:"مشتری شکاک ↔ افسر فروش",roleDe:"skeptischer Kunde ↔ Berater",emotionFa:"شکاک · اعتراض قیمت",emotionDe:"skeptisch · Preiseinwand"},
customerAgreement:{src:"assets/customer-agreement.webp",altFa:"مشتری راضی و خوشحال با افسر امنیت دست می‌دهد و توافق خدمات امنیتی بسته می‌شود",altDe:"Zufriedener Kunde schüttelt dem Sicherheitsberater die Hand, Einigung über die Sicherheitsdienstleistung",roleFa:"مشتری راضی ↔ افسر امنیت",roleDe:"zufriedener Kunde ↔ Berater",emotionFa:"راضی · خوشحال · توافق",emotionDe:"zufrieden · erleichtert · Einigung"}};
const PHOTO_RULES=[
[/Empfang|wütender Besucher/i,"reception"],
[/Unerfahrener Kollege|Gruppenangriff|Agitator/i,"colleague"],
[/Stadioneingang|Menschengedränge|Drehkreuz/i,"stadium"],
[/Ticketkontrolle|Zugbegleitung|Schwarzfahrer/i,"ticket"],
[/Bahnhof|Zug|Gleis/i,"train"],
[/Disko|Diskotür|Türsteher/i,"disco"],
[/Flüchtlingsunterkunft|Unterkunft/i,"accommodation"],
[/Verlorenes Kind|Kinderschutz/i,"lostchild"],
[/Aggressiver Notstand|904|Leiter|Kind.*Feuer/i,"ladder"],
[/Defensiver Notstand|228|Hund|Tier/i,"nothilfe"],
[/Nothilfe/i,"nothilfe"],
[/Notwehr|Körperverletzung|Angriff|Misshandlung|Schlägerei|231/i,"notwehr"],
[/Rechtfertigender Notstand|Entschuldigender Notstand|Notstand|Rettung|bewusstlos/i,"notstand"],
[/Feuer|Brand|Evakuierung|Aufzug|Sammelplatz|306/i,"fire"],
[/Alkohol|Drogen|Vollrausch|Schuldfähigkeit|Schuld|323a|Rausch|Trunkenheit|316/i,"drunk"],
[/Festnahme|127 StPO|Flucht|Freiheitsberaubung|239|Selbsthilfe|229 BGB|Polizei/i,"arrest"],
[/Hausfriedensbruch|Sachbeschädigung|Bedrohung|Nötigung|Landfriedensbruch|Hausrecht|Eindringen|Gefahr|Abstand|Ruhig sprechen|Deeskalation|Aggress/i,"forced"],
[/Diebstahl|Raub|Unterschlagung|Hehlerei|Besitzwehr|Taschenkontrolle|Wegnahme|Eigentum|Besitz|246|249|252|257|259|859/i,"theft"]];
function choosePhoto(m,sl){
  const text=((sl&&sl.hDe)||"")+" "+((sl&&sl.para)||"");
  if(m.id==="kunde"){
    if(/Einwand|teuer|Wachmann nötig|streiten|Preis/i.test(text)||sl.chapter===2)return PHOTO_ASSETS.customerObjection;
    if(/Abschluss|Zusammenfassen|Nächster Schritt|Bedanken|Angebot/i.test(text)||sl.chapter===3)return PHOTO_ASSETS.customerAgreement;
    if(/Bedarf|Zuhören|Konzept|Nutzen|Beispiel|erklären/i.test(text)||sl.chapter===1)return PHOTO_ASSETS.customerNeeds;
    return PHOTO_ASSETS.customerGreeting;
  }
  for(const[re,key]of PHOTO_RULES)if(re.test(text))return PHOTO_ASSETS[key];
  if(m.id==="konzept")return /Kosten|Personal|Angebot|Rechnung/i.test(text)?PHOTO_ASSETS.customerObjection:PHOTO_ASSETS.customerNeeds;
  if(m.id==="wiso")return PHOTO_ASSETS.customerGreeting;
  if(m.id==="recht")return PHOTO_ASSETS.arrest;
  if(m.id==="situation")return PHOTO_ASSETS.colleague;
  return PHOTO_ASSETS.customerGreeting;
}
function emotionFor(m,sl,photo){
  if(photo.emotionFa)return[photo.emotionFa,photo.emotionDe,photo.roleFa,photo.roleDe];
  const text=((sl&&sl.hDe)||"")+" "+m.id;
  if(/Feuer|Brand|Panik|Notstand|Rettung/i.test(text))return["ترس · فوریت · تمرکز","Angst · Eile · Fokus","نگهبان ↔ افراد در خطر","Sicherheitskraft ↔ Personen in Gefahr"];
  if(/Aggress|wütend|Bedrohung|Nötigung|Angriff|Notwehr|Körperverletzung/i.test(text))return["خشم · تنش · کنترل خود","Wut · Spannung · Selbstkontrolle","نگهبان آرام ↔ فرد پرخاشگر","ruhige Kraft ↔ aggressiver Mensch"];
  if(/Diebstahl|Raub|Festnahme|Flucht|Täter/i.test(text))return["هوشیاری · شک · خونسردی","wachsam · Verdacht · Ruhe","نگهبان ↔ متهم","Sicherheitskraft ↔ Verdächtiger"];
  if(/Kind|Hilfe|Verletz|Unfall/i.test(text))return["نگرانی · همدلی · آرامش","Sorge · Empathie · Ruhe","نگهبان ↔ فرد نیازمند کمک","Sicherheitskraft ↔ hilfsbedürftige Person"];
  return["تمرکز · حرفه‌ای · اعتماد","Fokus · professionell · Vertrauen","افسر امنیت ↔ مشتری/همکار","Sicherheitskraft ↔ Kunde/Kollege"];
}
function diagram(m,ci,scene,slideLabels,sl){
  const labels=slideLabels||CHAPTER_LABELS[m.id+"-"+ci]||LABELS[m.id]||[];
  const arrows=["↙","↓","↘","↖","↑"];
  const photo=choosePhoto(m,sl);
  const chips=labels.map((l,i)=>`<span class="chip p${i}"><b>${esc(l[0])}</b> → ${esc(l[1])}</span>`).join("");
  const em=emotionFor(m,sl,photo);
  const visual=`<figure class="photo-wrap real-people"><img src="${photo.src}" alt="${esc(t(photo.altFa,photo.altDe))}" loading="lazy">${chips}
      <div class="people-bar"><b>${esc(t(em[2],em[3]))}</b><span>${esc(t(em[0],em[1]))}</span></div>
      <figcaption>${t("عکس واقعی شخصیت‌ها","Reale Personen · Mimik & Kleidung")}${sl&&sl.para?` · <b>${esc(sl.para)}</b>`:""}</figcaption></figure>`;
  return `<div class="diagram">${visual}
  <div class="labels">${labels.map((l,i)=>`<span class="lab"><i>${arrows[i]}</i><b>${esc(l[0])}</b><small>${esc(l[1])}</small></span>`).join("")}</div></div>`;
}
/* ---- Robust voice (Android Chrome) ----
   Slide text is kept in a registry, never embedded in onclick attributes
   (quotes in the text broke the old inline handlers). */
let voiceTexts={fa:"",de:""}, voiceSeq=0, voiceResumeTimer=null;
const synth=("speechSynthesis" in window)?window.speechSynthesis:null;
function setVoiceStatus(msg,kind){
  document.querySelectorAll(".voice-status").forEach(el=>{el.textContent=msg;el.className="voice-status"+(kind?" "+kind:"");});
}
function voiceBar(faText,deText,auto){
  voiceTexts={fa:faText||"",de:deText||""};
  return `<div class="voice">
  <button type="button" class="ghost" onclick="speakCurrent('fa')">🔊 فارسی</button>
  <button type="button" class="ghost" onclick="speakCurrent('de')">🔊 Deutsch</button>
  ${auto?`<button type="button" class="act" onclick="autoplayCurrent()">▶ ${t("صحبت کن و جلو برو","Sprich und geh weiter")}</button>`:""}
  <button type="button" class="ghost" onclick="stopVoice()">Stop</button>
  <div class="voice-status" role="status" aria-live="polite">${t("صدا آماده است؛ دکمه فارسی یا Deutsch را بزن.","Stimme bereit; Persisch oder Deutsch tippen.")}</div></div>`;
}
function cleanSpeech(text,lang){
  return String(text||"")
    .replace(/§/g,lang==="fa"?" پاراگراف ":" Paragraph ")
    .replace(/[→·|/\\*_#<>{}[\]()]/g," ")
    .replace(/\s+/g," ").trim();
}
function chunkSpeech(text,lang){
  const clean=cleanSpeech(text,lang); if(!clean)return[];
  const parts=clean.match(/[^.!?؟۔؛;:،,]+[.!?؟۔؛;:،,]?/g)||[clean],out=[];let cur="";
  for(const part of parts){
    const p=part.trim(); if(!p)continue;
    if(p.length>170){ if(cur){out.push(cur);cur="";}
      for(let i=0;i<p.length;i+=150)out.push(p.slice(i,i+150));
    }else if((cur+" "+p).length>170){out.push(cur);cur=p;}
    else cur=cur?cur+" "+p:p;
  }
  if(cur)out.push(cur);
  return out;
}
function loadVoices(){
  return new Promise(resolve=>{
    if(!synth)return resolve([]);
    const now=synth.getVoices(); if(now.length)return resolve(now);
    let done=false;
    const finish=()=>{if(done)return;done=true;resolve(synth.getVoices());};
    synth.addEventListener("voiceschanged",finish,{once:true});
    setTimeout(finish,900); /* proceed with lang-only if list stays empty */
  });
}
if(synth)synth.addEventListener("voiceschanged",()=>{
  if(!synth.speaking&&!synth.pending)
    setVoiceStatus(t(`صداها آماده شد (${synth.getVoices().length} صدا).`,`Stimmen geladen (${synth.getVoices().length}).`),"ok");
});
function pickVoice(voices,lang){
  const norm=v=>(v.lang||"").toLowerCase().replace("_","-");
  if(lang==="fa")
    return voices.find(v=>norm(v)==="fa-ir")||voices.find(v=>norm(v).startsWith("fa"))
      ||voices.find(v=>norm(v).startsWith("ar"))||voices.find(v=>v.default)||voices[0]||null;
  return voices.find(v=>norm(v)==="de-de")||voices.find(v=>norm(v).startsWith("de"))
    ||voices.find(v=>v.default)||voices[0]||null;
}
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function speakText(text,lang,seq){
  if(!synth)throw new Error("unsupported");
  const chunks=chunkSpeech(text,lang);
  if(!chunks.length)throw new Error("empty");
  const voices=await loadVoices();
  if(seq!==voiceSeq)return;
  const voice=pickVoice(voices,lang);
  const fallback=lang==="fa"&&voice&&!(voice.lang||"").toLowerCase().startsWith("fa");
  setVoiceStatus(fallback
    ?t(`صدای فارسی نیست؛ با صدای جایگزین (${voice.lang}) می‌خوانم. برای فارسی: تنظیمات گوشی ← تبدیل متن به گفتار ← فارسی را نصب کن.`,
        `Keine persische Stimme; Ersatzstimme (${voice.lang}). Persisch in den Handy-TTS-Einstellungen installieren.`)
    :t(lang==="fa"?"در حال خواندن فارسی…":"در حال خواندن آلمانی…",
        lang==="fa"?"Persisch wird vorgelesen…":"Deutsch wird vorgelesen…"),"speaking");
  /* Android Chrome: cancel()+immediate speak() often swallows the first
     utterance, and long utterances stall paused — resume() fixes both. */
  clearInterval(voiceResumeTimer);
  voiceResumeTimer=setInterval(()=>{try{if(synth.speaking)synth.resume();}catch(e){}},4000);
  try{
    for(const chunk of chunks){
      if(seq!==voiceSeq)return;
      await new Promise((resolve,reject)=>{
        const u=new SpeechSynthesisUtterance(chunk);
        u.lang=lang==="fa"?"fa-IR":"de-DE"; u.rate=.85; u.pitch=1; u.volume=1;
        if(voice)u.voice=voice;
        let started=false,settled=false;
        const watchdog=setTimeout(()=>{
          if(!started&&!settled){try{synth.resume();}catch(e){}
            setVoiceStatus(t("صدا شروع نشد؛ صدای گوشی و موتور تبدیل متن به گفتار را بررسی کن، بعد دوباره بزن.",
              "Stimme startet nicht; Lautstärke und TTS-Engine prüfen, dann erneut tippen."),"error");}
        },4000);
        u.onstart=()=>{started=true;clearTimeout(watchdog);};
        u.onend=()=>{settled=true;clearTimeout(watchdog);resolve();};
        u.onerror=e=>{settled=true;clearTimeout(watchdog);
          if(seq!==voiceSeq||e.error==="interrupted"||e.error==="canceled")resolve();
          else reject(new Error(e.error||"speech-error"));};
        synth.speak(u);
        try{synth.resume();}catch(e){}
      });
    }
  }finally{clearInterval(voiceResumeTimer);voiceResumeTimer=null;}
}
async function runVoice(jobs){
  const seq=++voiceSeq;
  if(!synth){setVoiceStatus(t("این مرورگر صدا ندارد؛ با کروم اندروید باز کن.","Dieser Browser hat keine Sprachausgabe; Chrome auf Android nutzen."),"error");return false;}
  try{synth.cancel();synth.resume();}catch(e){}
  await sleep(150); /* let cancel() settle before speaking (Android bug) */
  try{
    for(const[text,lang]of jobs){await speakText(text,lang,seq);if(seq!==voiceSeq)return false;}
    setVoiceStatus(t("خواندن تمام شد ✓","Vorlesen fertig ✓"),"ok");
    return true;
  }catch(err){
    if(seq===voiceSeq)setVoiceStatus(t(`خطای صدا: ${err.message}. صدای گوشی را زیاد کن و دوباره بزن؛ اگر فارسی نیست، در تنظیمات تبدیل متن به گفتار فارسی نصب کن.`,
      `Stimmfehler: ${err.message}. Lautstärke erhöhen und erneut tippen.`),"error");
    return false;
  }
}
window.speakCurrent=lang=>runVoice([[voiceTexts[lang],lang]]);
window.testVoice=lang=>runVoice([[lang==="fa"
  ?"سلام ایمان. صدای فارسی کار می‌کند. حالا درس را شروع کن."
  :"Hallo Iman. Die deutsche Stimme funktioniert. Jetzt kannst du lernen.",lang]]);
window.stopVoice=()=>{voiceSeq++;clearInterval(voiceResumeTimer);
  if(synth)try{synth.cancel();}catch(e){}
  setVoiceStatus(t("صدا متوقف شد.","Stimme gestoppt."),"");};
window.autoplayCurrent=async()=>{
  const ok=await runVoice([[voiceTexts.fa,"fa"],[voiceTexts.de,"de"]]);
  if(!ok)return;
  const m=MODULES[view.mi],slides=buildSlides(m),sl=slides[view.idx],next=slides[view.idx+1];
  if(sl.type==="teach"&&sl.q){
    setVoiceStatus(t("به تمرین کتبی رسیدیم؛ صدا ایستاد. اول بنویس، بعد Next.","Schriftliche Übung erreicht; Stimme stoppt. Erst schreiben, dann Next."),"ok");
    return;
  }
  if(!next)return;
  nextSlide();
  if(next.type==="kc"||next.type==="final")
    setVoiceStatus(t("به امتحان رسیدیم؛ صدا و حرکت خودکار ایستاد.","Prüfung erreicht; Stimme und Autoplay stoppen."),"ok");
};

function taskKey(kind){const m=MODULES[view.mi];return m.id+":"+kind+":"+(kind==="final"?buildSlides(m)[view.idx].qi:buildSlides(m)[view.idx].chapter)+":"+view.idx;}
function taskScore(task,key){return (state.rubric[key]||[]).reduce((a,v,i)=>a+(v?task.rubric[i].points:0),0);}
function taskTotal(task){return task.parts.reduce((a,p)=>a+p.points,0);}
window.saveWritten=(key,i,val)=>{state.written[key]=state.written[key]||[];state.written[key][i]=val;save();const el=document.getElementById("wc-"+i);if(el)el.textContent=val.trim()?val.trim().split(/\s+/).length:0;};
window.revealTask=key=>{state.revealed[key]=true;save();render();};
window.toggleRubric=(key,i,val)=>{state.rubric[key]=state.rubric[key]||[];state.rubric[key][i]=val;save();render();};
window.startTimer=(key,minutes)=>{state.timers[key]=Date.now()+minutes*60000;save();render();};
function timerHTML(task,key){
 const end=state.timers[key];let label=t("تایمر شروع نشده","Timer nicht gestartet");
 if(end){const sec=Math.max(0,Math.ceil((end-Date.now())/1000));label=sec?`${String(Math.floor(sec/60)).padStart(2,"0")}:${String(sec%60).padStart(2,"0")}`:""+t("وقت تمام شد","Zeit um");}
 return `<div class="timer"><b id="examTimer">${label}</b><span>${task.minutes} ${t("دقیقه","Minuten")}</span><button class="ghost" onclick="startTimer('${key}',${task.minutes})">▶ ${t("شروع تایمر","Timer starten")}</button></div>`;
}
setInterval(()=>{const el=document.getElementById("examTimer");if(!el||view.name!=="slide")return;const m=MODULES[view.mi],sl=buildSlides(m)[view.idx];if(!sl.task)return;const key=taskKey(sl.type==="final"?"final":"kc"),end=state.timers[key];if(!end)return;const sec=Math.max(0,Math.ceil((end-Date.now())/1000));el.textContent=sec?`${String(Math.floor(sec/60)).padStart(2,"0")}:${String(sec%60).padStart(2,"0")}`:""+t("وقت تمام شد","Zeit um");},1000);
function examTaskHTML(task,key,isFinal){
 const total=taskTotal(task),score=taskScore(task,key),revealed=!!state.revealed[key];
 let h=`<div class="exam-head"><span>${t("سؤال کتبی سطح امتحان فاخ‌کرفت","Schriftliche Aufgabe auf Fachkraft-Prüfungsniveau")}</span><b>${total} ${t("نمره","Punkte")}</b></div>${timerHTML(task,key)}
 <div class="card scenario"><h2 dir="ltr">${esc(task.titleDe)}</h2>${faUnder(task.titleFa)}<p class="de"><b>Szenario:</b> ${esc(task.scenarioDe)}</p>${faUnder(task.scenarioFa)}</div>`;
 task.parts.forEach((part,i)=>{
  const val=(state.written[key]||[])[i]||"";
  h+=`<section class="card part"><h3 dir="ltr">${"abc"[i]}) ${esc(part.de)} <span class="points">${part.points} ${t("نمره","Punkte")}</span></h3>${faUnder(part.fa)}
  <label>${t("جواب آلمانی تو با جمله کامل","Ihre deutsche Antwort in ganzen Sätzen")}</label>
  <textarea dir="ltr" rows="5" placeholder="Ich … / Zuerst … / Deshalb …" oninput="saveWritten('${key}',${i},this.value)">${esc(val)}</textarea>
  <small>${t("کلمه","Wörter")}: <span id="wc-${i}">${val.trim()?val.trim().split(/\s+/).length:0}</span></small>`;
  if(revealed)h+=`<div class="model"><b>✓ ${t("جواب نمونه آلمانی","Musterantwort Deutsch")}</b><p class="de">${esc(part.modelDe)}</p>${faUnder(task.expFa)}</div>`;
  h+=`</section>`;
 });
 if(!revealed)h+=`<button class="act wide" onclick="revealTask('${key}')">${t("اول خودم نوشتم؛ جواب نمونه و نمره‌بندی را نشان بده","Ich habe geschrieben; Musterantwort und Bewertung zeigen")}</button>`;
 else{
  h+=`<div class="card explain"><h3>${t("توضیح فارسی","Erklärung Persisch")}</h3><p>${esc(task.expFa)}</p>
  <h3>${t("اشتباه‌های رایج","Häufige Fehler")}</h3><p class="de">${esc(task.mistakesDe)}</p>${faUnder(task.mistakesFa)}</div>
  <div class="card rubric"><h3>${t("نمره‌بندی خودت؛ صادقانه تیک بزن","Selbstbewertung; ehrlich ankreuzen")}</h3>`;
  task.rubric.forEach((r,i)=>{const on=!!(state.rubric[key]||[])[i];
   h+=`<label class="rub"><input type="checkbox" ${on?"checked":""} onchange="toggleRubric('${key}',${i},this.checked)"><span><span class="de" dir="ltr">${esc(r.de)}</span>${faUnder(r.fa)}</span><b>${r.points}</b></label>`;});
  h+=`<div class="score">${score}/${total}</div><button class="act wide" onclick="fbRubricDone('${key}')">${t("ثبت نتیجه و تشویق ⭐👑","Ergebnis eintragen ⭐👑")}</button>${window.fbAllHtml?fbAllHtml("modules"):""}<p style="text-align:center">${score>=total/2?"✓ "+t("حداقل نصف نمره؛ می‌توانی جلو بروی","Mindestens die Hälfte; weiter möglich"):"✗ "+t("کمتر از نصف؛ جواب نمونه را بخوان و دوباره بنویس","Weniger als die Hälfte; Muster lesen und neu schreiben")}</p></div>`;
 }
 return h;
}
function miniTaskFromSlide(sl){
 const correct=sl.q.options[sl.q.answer];
 return ET(sl.hFa,sl.hDe,12,sl.q.qFa,sl.q.qDe,[
 ["وضعیت را حقوقی/حرفه‌ای تحلیل کن و پاراگراف یا اصل درست را بنویس.","Analysieren Sie die Lage rechtlich/fachlich und nennen Sie Paragraph oder Grundsatz.",6,`${correct.de}. ${sl.q.expDe} ${sl.para?("Grundlage: "+sl.para+"."):""}`],
 ["رفتار درست نگهبان را قدم‌به‌قدم بنویس.","Beschreiben Sie das richtige Verhalten Schritt für Schritt.",6,sl.guardDe||"Ich halte Abstand, schütze Personen, alarmiere bei Gefahr die zuständigen Stellen und dokumentiere den Vorfall sachlich."],
 ["یک جمله کامل آلمانی برای امتحان بنویس.","Formulieren Sie einen vollständigen deutschen Prüfungssatz.",3,sl.formula||correct.de]],
 sl.q.expFa,sl.trickFa||"جواب کوتاه بدون دلیل و پاراگراف نمره کامل نمی‌گیرد.",sl.trickDe||"Kurze Antwort ohne Begründung und Paragraph gibt keine volle Punktzahl.");
}

let lifelineHidden=[],lawHint=false;
window.moduleLifelineFifty=()=>{
  const m=MODULES[view.mi],sl=buildSlides(m)[view.idx];
  if(!sl.q||lifelineHidden.length||answered!==null)return;
  if(window.Lifelines&&!Lifelines.spend("fifty"))return;
  const wrong=sl.q.options.map((o,i)=>i===sl.q.answer?-1:i).filter(i=>i>=0);
  lifelineHidden=wrong.slice(0,Math.ceil(wrong.length/2));render();
};
window.moduleLifelineLaw=()=>{
  if(lawHint||answered!==null)return;
  if(window.Lifelines&&!Lifelines.spend("law"))return;
  lawHint=true;render();
};
function questionHTML(q,isFinal){
  let h=`<div class="card"><p class="de" dir="ltr"><b>${esc(q.qDe)}</b></p>${faUnder(q.qFa)}</div>`;
  if(answered===null&&window.Lifelines)h+=Lifelines.barHtml("moduleLifeline");
  if(lawHint&&answered===null)h+=`<div class="card"><b>📖 Gesetzbuch-Blick · نکته طلایی:</b><p>${esc((q.expFa||"").split(/[.!؟]/)[0])}.</p></div>`;
  q.options.forEach((o,i)=>{
    let cls="opt";
    if(answered!==null){if(i===q.answer)cls+=" good";else if(i===answered)cls+=" bad";}
    if(answered===null&&lifelineHidden.includes(i)){h+=`<button class="opt" disabled><span dir="ltr">${"ABCDE"[i]}) — حذف شد · 50:50 —</span></button>`;return;}
    h+=`<button class="${cls}" ${answered!==null?"disabled":""} onclick="answerQ(${i},${isFinal?1:0})"><span dir="ltr">${"ABCDE"[i]}) ${esc(o.de)}</span>${faUnder(o.fa)}</button>`;
  });
  if(answered!==null){
    const ok=answered===q.answer;
    h+=`<div class="feedback ${ok?"ok":"no"}">${ok?"✓ "+t("درست است","Richtig"):"✗ "+t("غلط است؛ جواب درست سبز شد","Falsch; richtige Antwort ist grün")}<br><span class="de" dir="ltr">${esc(q.expDe)}</span>${faUnder(q.expFa)}</div>`;
    if(!ok&&!isFinal)h+=`<button class="act" onclick="answered=null;render()">${t("دوباره جواب بده","Nochmal antworten")}</button>`;
  }
  return h;
}
window.answerQ=(i,isFinal)=>{
  const m=MODULES[view.mi],slides=buildSlides(m),sl=slides[view.idx];
  answered=i;
  if(isFinal)finalAnswers[sl.qi]=i===sl.q.answer;
  if(window.fbAll&&sl.q)fbAll("modules",i===sl.q.answer,sl.q.expFa,{game:"ماژول‌ها · "+m.titleFa,de:sl.q.qDe,fa:sl.q.qFa,correctDe:sl.q.options[sl.q.answer].de,correctFa:sl.q.options[sl.q.answer].fa,explainFa:sl.q.expFa});
  render();
};
window.fbRubricDone=key=>{
  const m=MODULES[view.mi],slides=buildSlides(m),sl=slides[view.idx];
  const task=sl.task||(sl.q?miniTaskFromSlide(sl):null);if(!task)return;
  const score=taskScore(task,key),total=taskTotal(task);
  if(window.fbAllScore)fbAllScore("modules",total?score/total*100:0,task.expFa,{game:"تمرین کتبی ماژول · "+m.titleFa,de:task.titleDe,fa:task.titleFa,correctDe:task.parts.map(x=>x.modelDe).join(" "),explainFa:task.expFa});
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
  let h=`<div class="meta"><span>${esc(t(m.titleFa,m.titleDe))}</span><span>${view.idx+1}/${slides.length}</span></div>${window.fbAllHtml?fbAllHtml("modules"):""}
  <div class="bar"><i style="width:${pct}%"></i></div>`;
  let canNext=true;
  if(sl.type==="welcome"||sl.type==="intro"||sl.type==="conclusion"||sl.type==="thanks"){
    const texts={
      welcome:[`به ماژول ${m.titleFa} خوش آمدی. قدم‌به‌قدم یاد می‌گیریم: صحنه، توضیح، سؤال.`,`Willkommen zum Modul ${m.titleDe}. Schritt für Schritt: Szene, Erklärung, Frage.`],
      intro:[`در این ماژول ${m.chapters.length} فصل داریم: `+m.chapters.map(c=>c.titleFa).join("، ")+". آخرش امتحان نهایی است.",`Dieses Modul hat ${m.chapters.length} Kapitel: `+m.chapters.map(c=>c.titleDe).join(", ")+". Am Ende steht das Final Exam."],
      conclusion:[`جمع‌بندی: `+m.chapters.map(c=>c.titleFa).join("، ")+". حالا امتحان نهایی.",`Zusammenfassung: `+m.chapters.map(c=>c.titleDe).join(", ")+". Jetzt das Final Exam."],
      thanks:[state.done.includes(m.id)?"آفرین! این ماژول تمام شد و ماژول بعدی باز شد.":"ماژول تمام شد.",state.done.includes(m.id)?"Gut gemacht! Modul abgeschlossen, nächstes Modul ist offen.":"Modul beendet."]};
    const[ft,dt]=texts[sl.type];
    h+=`<div class="big">${sl.type==="thanks"?"":m.icon}</div><h1 style="text-align:center" dir="ltr">${esc(sl.titleDe)}</h1>${faUnder(sl.titleFa)}
    ${diagram(m,0,null,null,sl)}
    <div class="card"><p class="de" dir="ltr">${esc(dt)}</p>${faUnder(ft)}</div>${voiceBar(ft,dt,true)}`;
    if(sl.type==="thanks"&&view.mi<MODULES.length-1)
      h+=`<button class="act" onclick="openMenu(${view.mi+1})">▶ ${t("ماژول بعدی","Nächstes Modul")}</button>`;
  }else if(sl.type==="teach"){
    const c=m.chapters[sl.chapter];
    h+=`<p class="sub">${t("فصل","Chapter")} ${sl.chapter+1}: ${esc(t(c.titleFa,c.titleDe))}</p>
    <h1 dir="ltr">${esc(sl.hDe)} ${sl.para?`<span class="para">${esc(sl.para)}</span>`:""}</h1>${faUnder(sl.hFa)}${diagram(m,sl.chapter,sl.scene||c.scene,sl.labels,sl)}
    <div class="card"><p class="de" dir="ltr">${esc(sl.de)}</p>${faUnder(sl.fa)}</div>
    ${sl.guardFa?`<div class="card guard"><p><b>${t("رفتار درست نگهبان","Richtiges Verhalten der Sicherheitskraft")}</b></p><p class="de" dir="ltr">${esc(sl.guardDe)}</p>${faUnder(sl.guardFa)}</div>`:""}
    ${sl.trickFa?`<div class="card trick"><p><b>${t("نکته انحرافی امتحان","Prüfungsfalle")}</b></p><p class="de" dir="ltr">${esc(sl.trickDe)}</p>${faUnder(sl.trickFa)}</div>`:""}
    ${sl.memoryFa?`<div class="card memory"><p><b>${t("کلک یادگیری","Merkhilfe")}</b></p><p class="de" dir="ltr">${esc(sl.memoryDe)}</p>${faUnder(sl.memoryFa)}</div>`:""}
    <div class="formula" dir="ltr">${esc(sl.formula)}${faUnder(sl.memoryFa||sl.fa)}</div>${voiceBar(sl.fa+" "+(sl.guardFa||""),sl.de+" "+(sl.guardDe||""),true)}
    ${sl.q?`<h2>${t("تمرین کتبی این موضوع","Schriftliche Übung zu diesem Thema")}</h2>${examTaskHTML(miniTaskFromSlide(sl),taskKey("teach"),false)}`:""}`;
    if(sl.q){const mt=miniTaskFromSlide(sl);canNext=taskScore(mt,taskKey("teach"))>=taskTotal(mt)/2;}
  }else if(sl.type==="kc"){
    const c=m.chapters[sl.chapter];
    h+=`<p class="sub">${t("امتحان کتبی فصل","Schriftliche Kapitelprüfung")} ${sl.chapter+1}: ${esc(t(c.titleFa,c.titleDe))}</p>
    ${diagram(m,sl.chapter,null,null,{hDe:c.titleDe+" "+(sl.task?sl.task.titleDe:""),para:""})}${sl.task?examTaskHTML(sl.task,taskKey("kc"),false):questionHTML(sl.q,false)}`;
    canNext=sl.task?taskScore(sl.task,taskKey("kc"))>=taskTotal(sl.task)/2:answered===sl.q.answer;
  }else if(sl.type==="final"){
    const tasks=EXAM[m.id].final,totalAll=tasks.reduce((a,x)=>a+taskTotal(x),0);
    h+=`<p class="sub">${t("امتحان نهایی کتبی زمان‌دار","Zeitgebundene schriftliche Finalprüfung")} · ${t("تکلیف","Aufgabe")} ${sl.qi+1}/${tasks.length} · ${m.metaFa}</p>${diagram(m,0,null,null,{hDe:sl.task.titleDe,para:""})}${examTaskHTML(sl.task,taskKey("final"),true)}`;
    canNext=taskScore(sl.task,taskKey("final"))>=taskTotal(sl.task)/2;
    if(sl.qi===tasks.length-1){
      const scoreAll=tasks.reduce((a,x,i)=>a+taskScore(x,m.id+":final:"+i+":"+(slides.findIndex(y=>y.type==="final")+i)),0);
      const pass=scoreAll>=totalAll/2&&canNext;
      if(pass&&!state.done.includes(m.id)){state.done.push(m.id);save();}
      h+=`<div class="card"><div class="score">${scoreAll}/${totalAll}</div>
      <p style="text-align:center">${pass?"✓ "+t("قبول تمرینی؛ ماژول بعدی باز شد","Übungsprüfung bestanden; nächstes Modul offen"):"✗ "+t("هنوز قبول نیست؛ جواب‌ها را کامل و دوباره نمره‌بندی کن","Noch nicht bestanden; Antworten vervollständigen und neu bewerten")}</p></div>`;
      canNext=pass;
    }
  }
  canNext=true; /* v112: Next never locked; scoring/pass still calculated above */
  h+=`<nav class="nav"><div class="navin">
    <button class="back" onclick="prevSlide()" ${view.idx===0?"disabled":""}>◀ ${t("قبلی","Back")}</button>
    <button class="menu" onclick="stopVoice();view={name:'menu',mi:${view.mi}};render()">☰ ${t("فصل‌ها","Menu")}</button>
    <button class="next" onclick="stopVoice();nextSlide()" ${canNext?"":"disabled"}>${view.idx===slides.length-1?t("پایان","Ende"):t("بعدی","Next")} ▶</button>
  </div></nav>`;
  $("#app").innerHTML=h;
  window.scrollTo(0,0);
}
if("serviceWorker" in navigator)navigator.serviceWorker.register("sw.js?v=89",{updateViaCache:"none"}).catch(()=>{});
render();
