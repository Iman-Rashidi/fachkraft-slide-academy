"use strict";
/* Exact Security Catalog v84 — personnel, cameras, access/alarm, equipment.
   Real-photo cards, quantities, unit prices, customer presentation.
   All prices are hypothetical training prices, net plus 19% VAT. */
const CAT_KEY="security-catalog-v28";
let catState=JSON.parse(localStorage.getItem(CAT_KEY)||"{}");
catState.qty=catState.qty||{};catState.hours=catState.hours||{};catState.preset=catState.preset||"objekt";catState.cat=catState.cat||"alle";
const catSave=()=>localStorage.setItem(CAT_KEY,JSON.stringify(catState));
const CAT_CATS=[["alle","ALLE","همه"],["personal","PERSONAL","نیروی انسانی"],["kamera","KAMERAS","دوربین‌ها"],["zutritt","ZUTRITT & ALARM","ورود و آلارم"],["ausruestung","AUSRÜSTUNG","تجهیزات"]];
/* img quadrant: 0 top-left,1 top-right,2 bottom-left,3 bottom-right */
const CATALOG=[
{id:"objektkraft",cat:"personal",code:"PER-01",de:"Objektschutz-Kraft §34a GewO",fa:"نیروی حفاظت ساختمان/کارخانه",spec:"Uniform, Funk, Kontrollgänge, Wachbuch, Eigenschutz",img:"assets/catalog-personnel.webp",q:0,price:25,unit:"€ / Std.",bill:"personal",hours:300,note:"Zwei Kräfte gleichzeitig: Kontrollgang und Leitstelle bleiben besetzt."},
{id:"empfangskraft",cat:"personal",code:"PER-02",de:"Empfangs- & Zutrittskraft",fa:"نیروی پذیرش و کنترل ورود",spec:"Besucherliste, Ausweise, Telefon, Hausrecht, DSGVO",img:"assets/catalog-personnel.webp",q:1,price:24,unit:"€ / Std.",bill:"personal",hours:176,note:"Freundlicher Empfang plus konsequente Zutrittskontrolle."},
{id:"einsatzleiter",cat:"personal",code:"PER-03",de:"Einsatzleiter / Schichtführer",fa:"سرپرست شیفت و عملیات",spec:"Dienstplanung, Kontrolle, Bericht, Kundenkontakt",img:"assets/catalog-personnel.webp",q:2,price:32,unit:"€ / Std.",bill:"personal",hours:80,note:"Führt das Team, prüft Qualität und dokumentiert Vorfälle."},
{id:"eventkraft",cat:"personal",code:"PER-04",de:"Veranstaltungsschutz-Kraft",fa:"نیروی امنیت مراسم",spec:"Einlass, Crowd-Management, Deeskalation, Rettungswege",img:"assets/catalog-personnel.webp",q:3,price:28,unit:"€ / Std.",bill:"personal",hours:12,note:"Einlass, Notausgänge und VIP müssen gleichzeitig besetzt sein."},
{id:"dome",cat:"kamera",code:"CAM-01",de:"Dome-Kamera innen",fa:"دوربین دام داخلی",spec:"4 MP, Nachtsicht, Bewegungserkennung, Datenschutzhinweis",img:"assets/catalog-cameras.webp",q:0,price:349,unit:"€ / Stück einmalig",bill:"einmal",note:"Für Empfang, Lager und Flure; toter Winkel wird geprüft."},
{id:"ptz",cat:"kamera",code:"CAM-02",de:"PTZ-Kamera außen",fa:"دوربین چرخان PTZ بیرونی",spec:"Zoom, Schwenk/Neigung, Auto-Tracking, wetterfest",img:"assets/catalog-cameras.webp",q:1,price:899,unit:"€ / Stück einmalig",bill:"einmal",note:"Überwacht Hof, Tore und Parkplatz aus der Leitstelle."},
{id:"bullet",cat:"kamera",code:"CAM-03",de:"Bullet-Kamera Nachtsicht",fa:"دوربین بولت دید در شب",spec:"Infrarot, Kennzeichenbereich, Zaun- und Torlinie",img:"assets/catalog-cameras.webp",q:2,price:459,unit:"€ / Stück einmalig",bill:"einmal",note:"Erkennt Personen und Fahrzeuge auch bei Dunkelheit."},
{id:"nvr",cat:"kamera",code:"CAM-04",de:"Leitstelle + NVR-Aufzeichnung",fa:"مرکز کنترل و دستگاه ضبط",spec:"Monitorwand, 30 Tage Speicher, Export für Polizei",img:"assets/catalog-cameras.webp",q:3,price:1490,unit:"€ / System einmalig",bill:"einmal",note:"Technik erkennt, Personal reagiert und sichert Beweise."},
{id:"schranke",cat:"zutritt",code:"ACC-01",de:"Schranke & Zufahrtskontrolle",fa:"راه‌بند و کنترل ورود خودرو",spec:"Transponder, Kennzeichen, Notöffnung, Feuerwehrzufahrt",img:"assets/catalog-access-alarm.webp",q:0,price:3490,unit:"€ / Anlage einmalig",bill:"einmal",note:"Nur berechtigte Fahrzeuge; Rettungszufahrt bleibt frei."},
{id:"drehkreuz",cat:"zutritt",code:"ACC-02",de:"Drehkreuz + RFID-Zutritt",fa:"گیت چرخان و کارت RFID",spec:"Ausweis, Besucherkarte, Zutrittsprotokoll, DSGVO",img:"assets/catalog-access-alarm.webp",q:1,price:2890,unit:"€ / Anlage einmalig",bill:"einmal",note:"Jeder Zutritt ist berechtigt, gezählt und nachvollziehbar."},
{id:"ema",cat:"zutritt",code:"ALM-01",de:"Einbruchmeldeanlage EMA",fa:"دزدگیر و آلارم ورود غیرمجاز",spec:"Bewegungs-/Öffnungs-/Glasbruchmelder, NSL-Aufschaltung",img:"assets/catalog-access-alarm.webp",q:2,price:1890,unit:"€ / Anlage einmalig",bill:"einmal",note:"Alarm geht an die Notruf- und Serviceleitstelle."},
{id:"uema",cat:"zutritt",code:"ALM-02",de:"Überfallmeldeanlage ÜMA",fa:"آلارم سرقت/تهدید خاموش",spec:"Stiller Alarm, Überfalltaster, Eigenschutz, Polizei 110",img:"assets/catalog-access-alarm.webp",q:3,price:790,unit:"€ / Anlage einmalig",bill:"einmal",note:"Mitarbeiter alarmiert unauffällig, ohne den Täter zu reizen."},
{id:"funk",cat:"ausruestung",code:"EQ-01",de:"Funkgeräte-Set",fa:"ست بی‌سیم",spec:"Handfunkgerät, Headset, Ersatzakku, Ladestation",img:"assets/catalog-equipment.webp",q:0,price:39,unit:"€ / Set monatlich",bill:"monat",note:"Jede Kraft erreichbar; Notruf ohne Handy-Suche."},
{id:"patrol",cat:"ausruestung",code:"EQ-02",de:"Wächterkontrollsystem + Tablet",fa:"سیستم کنترل گشت و تبلت",spec:"NFC-Punkte, Zeitstempel, Wachbuch digital, Taschenlampe",img:"assets/catalog-equipment.webp",q:1,price:59,unit:"€ / Set monatlich",bill:"monat",note:"Kontrollgänge sind geplant, unregelmäßig und beweisbar."},
{id:"aed",cat:"ausruestung",code:"EQ-03",de:"AED + Erste-Hilfe-Ausstattung",fa:"دستگاه شوک AED و کمک اولیه",spec:"Wandkasten, Verbandmaterial, Prüfung und Unterweisung",img:"assets/catalog-equipment.webp",q:2,price:1190,unit:"€ / Stück einmalig",bill:"einmal",note:"Erste Hilfe bis zum Rettungsdienst 112."},
{id:"zaun",cat:"ausruestung",code:"EQ-04",de:"Zaun, Tor & Außenbeleuchtung",fa:"حصار، در و نور محوطه",spec:"Übersteigschutz, Sichtachse, LED-Flutlicht, Torsicherung",img:"assets/catalog-equipment.webp",q:3,price:145,unit:"€ / Meter einmalig",bill:"einmal",note:"Perimeter verzögert Täter und macht ihn sichtbar."}];

/* v84 simple Persian under German catalog specification and customer explanation. */
const CAT_FA={
objektkraft:{spec:"لباس فرم، بی‌سیم، گشت کنترل، دفتر نگهبانی و حفاظت از خود",note:"دو نیرو هم‌زمان: گشت و مرکز کنترل خالی نمی‌ماند."},
empfangskraft:{spec:"لیست مهمان، کارت شناسایی، تلفن، حق محل و حریم داده",note:"پذیرش دوستانه همراه کنترل جدی ورود."},
einsatzleiter:{spec:"برنامه شیفت، کنترل، گزارش و تماس با مشتری",note:"تیم را رهبری، کیفیت را بررسی و حادثه را ثبت می‌کند."},
eventkraft:{spec:"ورودی، مدیریت جمعیت، تنش‌زدایی و راه نجات",note:"ورودی، خروجی اضطراری و VIP باید هم‌زمان نیرو داشته باشند."},
dome:{spec:"۴ مگاپیکسل، دید در شب، تشخیص حرکت و تابلوی حریم داده",note:"برای پذیرش، انبار و راهرو؛ نقطه کور بررسی می‌شود."},
ptz:{spec:"زوم، چرخش و خم‌شدن، ردیابی خودکار و ضد آب‌وهوا",note:"حیاط، درها و پارکینگ را از مرکز کنترل می‌بیند."},
bullet:{spec:"مادون قرمز، محدوده پلاک، خط حصار و در",note:"افراد و خودروها را در تاریکی هم تشخیص می‌دهد."},
nvr:{spec:"دیوار مانیتور، ذخیره ۳۰ روز و خروجی برای پلیس",note:"تکنیک می‌بیند، نیرو واکنش نشان می‌دهد و مدرک حفظ می‌کند."},
schranke:{spec:"تگ، پلاک، بازکردن اضطراری و مسیر آتش‌نشانی",note:"فقط خودرو مجاز؛ مسیر نجات باز می‌ماند."},
drehkreuz:{spec:"کارت شناسایی، کارت مهمان، گزارش ورود و حریم داده",note:"هر ورود مجاز، شمرده و قابل پیگیری است."},
ema:{spec:"حسگر حرکت، بازشدن و شکستن شیشه، اتصال به مرکز آلارم",note:"آلارم به مرکز دریافت هشدار می‌رود."},
uema:{spec:"آلارم بی‌صدا، دکمه حمله، حفاظت از خود و پلیس ۱۱۰",note:"کارمند بی‌سر و صدا خبر می‌دهد و مهاجم را تحریک نمی‌کند."},
funk:{spec:"بی‌سیم دستی، هدست، باتری اضافه و شارژر",note:"هر نیرو در دسترس است؛ تماس اضطراری بدون جست‌وجوی گوشی."},
patrol:{spec:"نقطه NFC، زمان ثبت، دفتر دیجیتال و چراغ‌قوه",note:"گشت‌ها برنامه‌ریزی‌شده، نامنظم و قابل اثبات‌اند."},
aed:{spec:"جعبه دیواری، وسایل پانسمان، بررسی و آموزش",note:"کمک اولیه تا رسیدن اورژانس ۱۱۲."},
zaun:{spec:"ضد بالا رفتن، دید آزاد، نور LED و حفاظت در",note:"حصار مهاجم را کند و قابل دیدن می‌کند."}};
const CAT_SALES_FA="هر نیرو، هر دوربین و هر وسیله را با تعداد، قیمت واحد و قیمت کل به شما نشان می‌دهم.";
const CAT_PRESENT_FA="دقیق نشان می‌دهم چند نیرو، چند دوربین و چه تکنیکی می‌گیرید؛ همراه تعداد و قیمت.";
const CAT_MEASURE_FA="اقدام‌ها خطرهای شناخته‌شده را پوشش می‌دهند. تکنیک می‌بیند، نیرو واکنش نشان می‌دهد و همه‌چیز ثبت می‌شود.";

const CAT_PRESETS={
objekt:{label:"Objektschutz · Fabrik/Lager",customer:"Frau Lehmann",qty:{objektkraft:2,einsatzleiter:1,dome:6,ptz:2,bullet:4,nvr:1,schranke:1,drehkreuz:1,ema:1,uema:2,funk:4,patrol:2,aed:1,zaun:120},hours:{objektkraft:300,einsatzleiter:80}},
event:{label:"Veranstaltungsschutz · 3.000 Gäste",customer:"Herr Yilmaz",qty:{eventkraft:12,einsatzleiter:1,empfangskraft:2,dome:4,ptz:2,bullet:2,nvr:1,drehkreuz:4,uema:2,funk:15,patrol:2,aed:2},hours:{eventkraft:12,einsatzleiter:12,empfangskraft:12}},
verkauf:{label:"Verkauf · Büro/Unternehmen",customer:"Herr Berger",qty:{empfangskraft:1,objektkraft:1,einsatzleiter:1,dome:4,ptz:1,bullet:2,nvr:1,schranke:1,drehkreuz:1,ema:1,uema:1,funk:3,patrol:1,aed:1,zaun:60},hours:{empfangskraft:176,objektkraft:176,einsatzleiter:40}}};
function catQty(id){return Math.max(0,+catState.qty[id]||0);}
function catHours(it){return Math.max(0,+(catState.hours[it.id]??it.hours??0));}
function catLine(it){const q=catQty(it.id);return it.bill==="personal"?q*catHours(it)*it.price:q*it.price;}
function catTotals(){let personal=0,monat=0,einmal=0,persons=0,cameras=0,items=0;
CATALOG.forEach(it=>{const q=catQty(it.id),v=catLine(it);if(q>0)items++;
if(it.cat==="personal")persons+=q;if(it.cat==="kamera"&&it.id!=="nvr")cameras+=q;
if(it.bill==="personal")personal+=v;else if(it.bill==="monat")monat+=v;else einmal+=v;});
const recurring=personal+monat,firstNet=recurring+einmal;
return{personal,monat,einmal,recurring,firstNet,vatRec:recurring*.19,grossRec:recurring*1.19,vatFirst:firstNet*.19,grossFirst:firstNet*1.19,persons,cameras,items};}
function catApplyPreset(name){const p=CAT_PRESETS[name];if(!p)return;catState.preset=name;catState.qty={...p.qty};catState.hours={...p.hours};catSave();catalogHome();}
function openCatalog(){openGame();if(!Object.keys(catState.qty).length){const p=CAT_PRESETS[catState.preset];catState.qty={...p.qty};catState.hours={...p.hours};catSave();}catalogHome();}
function catSetQty(id,v){catState.qty[id]=Math.max(0,Math.min(9999,parseInt(v)||0));catState.preset="custom";catSave();catalogHome(true);}
function catStep(id,d){catSetQty(id,catQty(id)+d);}
function catSetHours(id,v){catState.hours[id]=Math.max(0,Math.min(10000,parseInt(v)||0));catState.preset="custom";catSave();catalogHome(true);}
function catFilter(c){catState.cat=c;catSave();catalogHome(true);}
function catImg(it){const pos=["0% 0%","100% 0%","0% 100%","100% 100%"][it.q];
return `<span class="cat-photo" style="background-image:url('${it.img}');background-position:${pos}" role="img" aria-label="${it.de}"><em>${it.code}</em></span>`;}
function catSummaryHTML(){const t=catTotals(),p=CAT_PRESETS[catState.preset];
return `<section class="cat-summary"><div><span>👥 Kräfte gleichzeitig</span><b>${t.persons}</b></div>
<div><span>📷 Kameras</span><b>${t.cameras}</b></div><div><span>📦 Positionen gewählt</span><b>${t.items}</b></div>
<div><span>Monatlich netto</span><b>${eur(t.recurring)}</b></div><div><span>Einmalig netto</span><b>${eur(t.einmal)}</b></div>
<div class="hot"><span>Erster Monat brutto inkl. 19% MwSt.</span><b>${eur(t.grossFirst)}</b></div></section>
<p class="cat-customer-line">Für <b>${p?p.customer:"den Kunden"}</b>: <span dir="ltr">„Sie erhalten ${t.persons} Kräfte und ${t.cameras} Kameras. Monatlich ${eur(t.grossRec)} brutto, einmalig ${eur(t.einmal*1.19)} brutto. Jede Position steht mit Menge und Preis im Angebot.“</span></p>`;}
function catalogHome(keepScroll){const y=document.getElementById("gameOverlay")?.scrollTop||0;
const list=CATALOG.filter(it=>catState.cat==="alle"||it.cat===catState.cat);
document.getElementById("gameWrap").innerHTML=bizHead()+`
<section class="biz-hero small"><img src="assets/customer-agreement.webp"><div class="biz-hero-in">
<span>📖 EXAKTER SICHERHEITSKATALOG · KUNDE SIEHT ALLES</span><h2>چند نیرو؟ چند دوربین؟ چه تجهیزاتی؟ دقیق با عکس و قیمت</h2>
<p>تعداد را کم‌وزیاد کن؛ جمع ماهانه، یک‌باره، مالیات و ماه اول همان لحظه حساب می‌شود. قیمت‌ها فرضی آموزشی و netto هستند.</p></div></section>
<div class="cat-presets">${Object.entries(CAT_PRESETS).map(([k,p])=>`<button class="${catState.preset===k?"on":""}" onclick="catApplyPreset('${k}')">${p.label}</button>`).join("")}
<button class="${catState.preset==="custom"?"on":""}" onclick="catFilter('alle')">Eigene Auswahl / انتخاب خودم</button></div>
${catSummaryHTML()}
<nav class="cat-tabs">${CAT_CATS.map(c=>`<button class="${catState.cat===c[0]?"on":""}" onclick="catFilter('${c[0]}')">${c[1]}<small>${c[2]}</small></button>`).join("")}</nav>
<div class="cat-grid">${list.map(it=>{const q=catQty(it.id),line=catLine(it);return `<article class="cat-card ${q?"selected":""}">
${catImg(it)}<div class="cat-body"><div class="cat-title"><b dir="ltr">${it.de}</b><span>${it.fa}</span></div>
<p dir="ltr">${it.spec}</p>${faUnder(CAT_FA[it.id].spec)}<div class="krim-note"><b>⭐ Dem Kunden erklären:</b>${faUnder("برای مشتری توضیح بده:")}<p dir="ltr">${it.note}</p>${faUnder(CAT_FA[it.id].note)}</div>
<div class="cat-price"><span>Einzelpreis netto</span><b>${eur(it.price)}</b><small dir="ltr">${it.unit}</small></div>
${it.bill==="personal"?`<label class="cat-hours">Einsatzstunden je Kraft / Monat<input type="number" min="0" value="${catHours(it)}" onchange="catSetHours('${it.id}',this.value)"></label>
<p class="cat-formula" dir="ltr">${q} Kräfte × ${catHours(it)} Std. × ${eur(it.price)} = <b>${eur(line)}</b></p>`:
`<p class="cat-formula" dir="ltr">${q} × ${eur(it.price)} = <b>${eur(line)}</b> ${it.bill==="monat"?"monatlich":"einmalig"}</p>`}
<div class="cat-qty"><button onclick="catStep('${it.id}',-1)" aria-label="weniger">−</button>
<input type="number" min="0" value="${q}" onchange="catSetQty('${it.id}',this.value)" aria-label="Menge ${it.de}">
<button onclick="catStep('${it.id}',1)" aria-label="mehr">+</button><span>Menge / تعداد</span></div>
</div></article>`;}).join("")}</div>
<div class="academy-card"><b>🧾 Kostenaufstellung für den Kunden</b>${catTableHTML()}
<div class="biz-nav"><button class="gbtn" onclick="catPresent()">🤝 کاتالوگ را به مشتری نشان بده</button>
<button class="gghost" onclick="bizHome()">Business Simulator</button></div>
<p>⭐ نکته امتحان: هر Maßnahme باید به Risiko وصل باشد؛ تعداد و قیمت بدون دلیل فنی در Konzept نمره کامل نمی‌گیرد.</p>
<p dir="ltr">„Ich zeige Ihnen jede Kraft, jede Kamera und jedes Gerät mit Menge, Einzelpreis und Gesamtpreis.“</p>${faUnder(CAT_SALES_FA)}</div>`;
document.getElementById("gameOverlay").scrollTop=keepScroll?y:0;}
function catTableHTML(){const t=catTotals();
const rows=CATALOG.filter(it=>catQty(it.id)>0).map(it=>`<tr><td dir="ltr"><b>${it.code}</b> ${it.de}</td>
<td>${catQty(it.id)}${it.bill==="personal"?" Kräfte · "+catHours(it)+" Std.":""}</td><td>${eur(it.price)}</td>
<td>${it.bill==="einmal"?"einmalig":"monatlich"}</td><td><b>${eur(catLine(it))}</b></td></tr>`).join("");
return `<div class="cat-tablewrap"><table class="biz-table cat-table"><tr><th>Position</th><th>Menge</th><th>Einzelpreis netto</th><th>Art</th><th>Gesamt netto</th></tr>
${rows||'<tr><td colspan="5">Noch nichts gewählt.</td></tr>'}
<tr><td colspan="4">Personal monatlich netto</td><td>${eur(t.personal)}</td></tr>
<tr><td colspan="4">Ausrüstung/Service monatlich netto</td><td>${eur(t.monat)}</td></tr>
<tr><td colspan="4"><b>Monatlich netto</b></td><td><b>${eur(t.recurring)}</b></td></tr>
<tr><td colspan="4">Umsatzsteuer 19% monatlich</td><td>${eur(t.vatRec)}</td></tr>
<tr><td colspan="4"><b>Monatlich brutto</b></td><td><b>${eur(t.grossRec)}</b></td></tr>
<tr><td colspan="4">Einmalig netto (Kameras/Technik/Installation)</td><td>${eur(t.einmal)}</td></tr>
<tr><td colspan="4"><b>Erster Monat brutto gesamt</b></td><td><b>${eur(t.grossFirst)}</b></td></tr></table></div>`;}
function catPresent(){const t=catTotals(),p=CAT_PRESETS[catState.preset];
const chosen=CATALOG.filter(it=>catQty(it.id)>0);
document.getElementById("gameWrap").innerHTML=bizHead()+`
<section class="cat-present"><img src="assets/customer-agreement.webp" alt="Sicherheitsberater zeigt dem Kunden den Katalog">
<div><span>🤝 KUNDENPRÄSENTATION · ${p?p.label:"Eigene Auswahl"}</span>
<h2 dir="ltr">Ihr Sicherheitskonzept auf einen Blick</h2>${faUnder("طرح حفاظتی شما در یک نگاه")}
<p dir="ltr">„${p?p.customer:"Sehr geehrte Damen und Herren"}, ich zeige Ihnen jetzt genau, wie viele Kräfte, wie viele Kameras und welche Technik Sie erhalten — mit Menge und Preis.“</p>${faUnder(CAT_PRESENT_FA)}
<button class="gghost" onclick="bizSpeak('Ich zeige Ihnen genau, wie viele Kräfte, wie viele Kameras und welche Technik Sie erhalten, mit Menge und Preis.')">🔊 Deutsch</button></div></section>
${catSummaryHTML()}
<div class="cat-present-grid">${chosen.map(it=>`<article>${catImg(it)}<b dir="ltr">${catQty(it.id)} × ${it.de}</b>
<small>${it.fa}${it.bill==="personal"?" · "+catHours(it)+" Std./Monat":""}</small><em>${eur(catLine(it))} netto ${it.bill==="einmal"?"einmalig":"monatlich"}</em></article>`).join("")}</div>
<div class="academy-card"><b>🧾 Angebot – Kostenaufstellung</b>${catTableHTML()}
<div class="krim-note"><b>⭐ جمله فروش و امتحان:</b><p dir="ltr">„Die Maßnahmen decken die erkannten Risiken ab. Technik erkennt, Personal reagiert, und alles wird dokumentiert.“</p>${faUnder(CAT_MEASURE_FA)}</div>
<p>اعتراض قیمت؟ اول Leistung و Risiko را نشان بده، بعد درباره Alternative امن صحبت کن؛ نه تخفیف کور.</p>
<div class="biz-nav"><button class="gbtn" onclick="catalogHome()">✏️ تعداد و قیمت را تغییر بده</button>
<button class="gghost" onclick="window.print()">🖨 چاپ کاتالوگ مشتری</button></div></div>`;
document.getElementById("gameOverlay").scrollTop=0;}
window.openCatalog=openCatalog;window.catalogHome=catalogHome;window.catApplyPreset=catApplyPreset;
window.catSetQty=catSetQty;window.catStep=catStep;window.catSetHours=catSetHours;window.catFilter=catFilter;window.catPresent=catPresent;
window.catTotals=catTotals;window.catTableHTML=catTableHTML;
