"use strict";
/* v115 IHK Security Life Sim: 3-click onboarding, interactive apartment,
   economy/energy, patrol car, IHK training centres (Notwehr §32,
   Gefahren, Deeskalation, Einsatzsimulation, Erste Hilfe) and daily
   random incident cards. Original code/assets only; no One State RP
   code/assets. Persian under German. Fictional game money, internal
   ranks and educational practice only; not an official IHK exam.
   Bow/shooting mini-games are optional fun, not core progression. */
(function(){
const KEY="ihk-life-sim-v73";
const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const fmt=n=>window.GameWallet?GameWallet.fmt(n):Math.round(n||0).toLocaleString("de-DE")+" €";
function berlinDay(){try{return new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Berlin",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());}catch(e){return new Date().toISOString().slice(0,10);}}
let st={onboard:{step:0,done:false,shiftPaid:0},
 apartment:{pos:"door",action:"stand"},
 training:{centers:{}},
 incidents:{day:"",done:{},picked:null,answered:{}},
 patrol:{trips:0,last:""},log:[]};
try{Object.assign(st,JSON.parse(localStorage.getItem(KEY)||"{}"));}catch(e){}
st.onboard=st.onboard||{step:0,done:false,shiftPaid:0};
st.apartment=st.apartment||{pos:"door",action:"stand"};
st.training=st.training||{centers:{}};st.training.centers=st.training.centers||{};
delete st.license;delete st.range;
st.incidents=st.incidents||{day:"",done:{},picked:null,answered:{}};
st.patrol=st.patrol||{trips:0,last:""};st.log=st.log||[];
if(st.incidents.day!==berlinDay())st.incidents={day:berlinDay(),done:{},picked:null,answered:{}};
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(st));}catch(e){}};
save();
function log(fa,de){st.log.unshift({fa,de,at:new Date().toISOString()});st.log=st.log.slice(0,20);save();}
function wallet(){return window.GameWallet||null;}
function balance(){return wallet()?wallet().balance():0;}
function energy(){return wallet()?wallet().energy().energy:0;}
function officer(){
 const p=window.ProfileAvatar?ProfileAvatar.state():null;
 const stage=window.ProfileAvatar?ProfileAvatar.stageFor(p?p.li:0):0;
 return{src:"assets/officer-couple-avatar.webp",companion:"assets/companion-avatar.webp",poster:"assets/couple-poster.webp",stage:stage,
  rank:p?p.level.name:"Praktikant",rankFa:p?p.level.fa:"کارآموز",
  outfit:p?p.level.outfitFa:"پیراهن معمولی و کوله‌پشتی"};
}
function item(id){return wallet()?(wallet().ITEMS.find(i=>i.id===id)||null):null;}
function owned(id){return !!(wallet()&&wallet().state().owned.includes(id));}

/* ---------- 3-click onboarding ---------- */
const ONBOARD=[
 {id:"wardrobe",icon:"👔",fa:"کلیک ۱: کمد لباس — پیراهن کار را بپوش",
  de:"Klick 1: Kleiderschrank — Diensthemd anziehen"},
 {id:"market",icon:"☕📻",fa:"کلیک ۲: فروشگاه — قهوه و بی‌سیم پایه بخر",
  de:"Klick 2: Markt — Kaffee und Betriebsfunkgerät kaufen"},
 {id:"door",icon:"🚪",fa:"کلیک ۳: در خروجی — اولین شیفت و دستمزد",
  de:"Klick 3: Ausgangstür — erste Schicht und Lohn"}];
function ensureStarterBalance(){
 /* Spec start: 500 € Startguthaben. Existing richer wallets keep
    their balance; poorer/new wallets are topped up to 500 €. */
 if(wallet()&&st.onboard.step===0&&!st.onboard.done&&balance()<500){
  wallet().earn(500-balance(),"موجودی شروع زندگی مجازی ۵۰۰ یورو",
   "Startguthaben 500 €",true);return true;}
 return false;
}
function clickWardrobe(){
 ensureStarterBalance();
 if(wallet()){
  if(!owned("clothes-shirt")&&wallet().grant)wallet().grant("clothes-shirt");
  else if(!owned("clothes-shirt"))wallet().buy("clothes-shirt");
  if(owned("clothes-shirt"))wallet().equip("clothes-shirt");
 }
 st.apartment={pos:"wardrobe",action:"dress"};
 if(st.onboard.step<1)st.onboard.step=1;
 log("پیراهن کار را از کمد پوشیدی","Diensthemd aus dem Kleiderschrank angezogen");
 save();refresh();return true;
}
function clickMarket(){
 ensureStarterBalance();
 if(wallet()){
  /* Coffee: buy normally; if energy is full, still pay for the coffee
     so the onboarding purchase is real, energy simply stays capped. */
  if(energy()>=100){
   if(balance()>=30)wallet().spend(30,"خرید قهوه شروع شیفت","Kaffee zum Schichtstart");
  }else wallet().buy("drink-coffee");
  if(!owned("gear-funk"))wallet().buy("gear-funk");
  if(owned("gear-funk"))wallet().equip("gear-funk");
 }
 st.apartment={pos:"fridge",action:"coffee"};
 if(st.onboard.step<2)st.onboard.step=2;
 log("قهوه و بی‌سیم پایه خریدی؛ انرژی و ارتباط آماده است",
  "Kaffee und Betriebsfunkgerät gekauft; Energie und Funk bereit");
 save();refresh();return true;
}
function clickDoor(){
 ensureStarterBalance();
 let paid=0;
 if(!st.onboard.done){
  const hourly=14.50,hours=8,wage=Math.round(hourly*hours),bonus=500-wage;
  if(wallet()){
   wallet().useEnergy(20);
   paid=wallet().earn(wage,"دستمزد اولین شیفت: ۸ ساعت × ۱۴٫۵۰ یورو",
    "Erste Schicht: 8 Std. × 14,50 €/Std.",true);
   paid+=wallet().earn(bonus,"پاداش شروع اولین شیفت","Bonus für die erste Schicht",true);
  }
  st.onboard.shiftPaid=paid;st.onboard.done=true;
 }
 st.onboard.step=3;st.apartment={pos:"door",action:"shift"};
 log("اولین شیفت را انجام دادی و دستمزد گرفتی",
  "Erste Schicht geschafft und Lohn erhalten");
 save();refresh();
 if(window.ArcadeAudio){ArcadeAudio.applauseCheer&&ArcadeAudio.applauseCheer();
  ArcadeAudio.speakPraise&&ArcadeAudio.speakPraise("Fantastisch!");}
 return paid;
}
function onboardHtml(){
 const step=st.onboard.step;
 return `<section class="ls-panel" dir="rtl" aria-label="شروع سه کلیکی زندگی مجازی">
 <h3>🎬 شروع ۳ کلیکی کارآموز امنیت · <span dir="ltr">3-Klick-Start · Praktikant</span></h3>
 <p>با <b>۵۰۰ € موجودی شروع</b> در آپارتمانت بیدار می‌شوی.
 <span dir="ltr">Du wachst mit 500 € Startguthaben in deiner Wohnung auf.</span><br>
 موجودی الان: <b dir="ltr">${fmt(balance())}</b> · انرژی <b>${energy()}/۱۰۰</b></p>
 <div class="ls-onboard">${ONBOARD.map((s,i)=>`
  <button class="ls-step ${step>i?"done":step===i?"now":""}"
   onclick="LifeSim.onboardClick('${s.id}')" ${step<i?"disabled":""}>
   <span>${step>i?"✅":s.icon}</span><b>${s.fa}</b><small dir="ltr">${s.de}</small>
  </button>`).join("")}</div>
 ${st.onboard.done?`<p class="ls-win">🏆 شروع کامل شد! دستمزد اولین شیفت: <b dir="ltr">${fmt(st.onboard.shiftPaid)}</b>
 (۸ ساعت × ۱۴٫۵۰ € + پاداش شروع). حالا در آپارتمان زندگی کن، مأموریت IHK انجام بده و پیشرفت کن.
 <br><span dir="ltr">Start geschafft! Jetzt wohnen, IHK-Missionen machen und aufsteigen.</span></p>`:""}
 </section>`;
}
function onboardClick(id){
 if(id==="wardrobe")return clickWardrobe();
 if(id==="market")return clickMarket();
 if(id==="door")return clickDoor();
 return false;
}

/* ---------- Interactive apartment ---------- */
const SPOTS={
 bed:{icon:"🛏️",fa:"تخت‌خواب",de:"Bett",x:12,y:62,
  actFa:"روی تخت دراز کشیدی و خوابیدی؛ انرژی ۱۰۰٪ شد",
  actDe:"Du liegst im Bett und schläfst; Energie 100 %"},
 desk:{icon:"💻",fa:"میز کامپیوتر",de:"Schreibtisch",x:38,y:58,
  actFa:"پشت کامپیوتر نشستی؛ درس IHK، حکم و نرد اینجاست",
  actDe:"Du sitzt am Computer; IHK lernen, Hokm und Nard hier"},
 wardrobe:{icon:"👔",fa:"کمد لباس",de:"Kleiderschrank",x:62,y:55,
  actFa:"کمد لباس: یونیفرم و تجهیزات خریده‌شده را عوض کن",
  actDe:"Kleiderschrank: Uniform und gekaufte Ausrüstung wechseln"},
 fridge:{icon:"🧊",fa:"یخچال و آشپزخانه",de:"Kühlschrank & Küche",x:82,y:60,
  actFa:"یخچال: غذا و نوشیدنی بخر و انرژی بگیر",
  actDe:"Kühlschrank: Essen und Getränke kaufen, Energie tanken"},
 door:{icon:"🚪",fa:"در خروجی",de:"Ausgangstür",x:50,y:78,
  actFa:"در خروجی: شیفت، گشت‌زنی و مأموریت بیرون از خانه",
  actDe:"Ausgangstür: Schicht, Streifenfahrt und Missionen draußen"}};
function apartmentAct(id){
 const s=SPOTS[id];if(!s)return false;
 st.apartment={pos:id,action:id};save();
 if(id==="bed"&&wallet())wallet().addEnergy(100,"خواب در خانه","Schlaf zu Hause",true);
 if(id==="wardrobe"&&st.onboard.step===0)return clickWardrobe();
 log(s.actFa,s.actDe);refresh();return true;
}
function wardrobeHtml(){
 const clothes=wallet()?wallet().ITEMS.filter(i=>
  (i.cat==="clothes"||i.cat==="equipment")&&owned(i.id)):[];
 return `<div class="ls-sub"><h4>👔 کمد لباس تو · <span dir="ltr">Dein Kleiderschrank</span></h4>
 ${clothes.length?`<div class="ls-chips">${clothes.map(i=>
  `<button onclick="GameWallet.equip('${i.id}');LifeSim.refresh()">
   <img src="${i.img}" alt="${esc(i.fa)}"><b dir="ltr">${esc(i.de)}</b><small>${esc(i.fa)}</small>
  </button>`).join("")}</div>`
 :`<p>هنوز لباس/تجهیزاتی نداری؛ از بازار بخر.</p>`}
 <button class="gf-col-btn" onclick="GameWallet.open('clothes')">🛒 خرید لباس و یونیفرم</button></div>`;
}
function fridgeHtml(){
 const foods=wallet()?wallet().ITEMS.filter(i=>
  ["food","drink"].includes(i.cat)).slice(0,6):[];
 return `<div class="ls-sub"><h4>🧊 یخچال و آشپزخانه · <span dir="ltr">Kühlschrank & Küche</span></h4>
 <div class="ls-chips">${foods.map(i=>
  `<button onclick="GameWallet.buy('${i.id}');LifeSim.refresh()">
   <img src="${i.img}" alt="${esc(i.fa)}"><b dir="ltr">${esc(i.de)}</b>
   <small>${esc(i.fa)} · انرژی +${i.energy||0} · ${fmt(i.price)}</small>
  </button>`).join("")}</div></div>`;
}
function deskHtml(){
 return `<div class="ls-sub"><h4>💻 میز کامپیوتر · <span dir="ltr">Schreibtisch</span></h4>
 <div class="wallet-actions">
 <button class="gf-col-btn" onclick="LifeSim.close();openVirtualLife()">🎓 مأموریت‌های امتحان IHK</button>
 <button class="gf-col-btn" onclick="LifeSim.close();openHokm()">🂡 IHK HOKM · حکم</button>
 <button class="gf-col-btn" onclick="LifeSim.close();openNard()">🎲 IHK NARD · نرد</button>
 <button class="gf-col-btn" onclick="LifeSim.close();openHouse()">🏠 خانه و مطالعه در اتاق‌ها</button>
 </div></div>`;
}
function apartmentHtml(){
 const o=officer(),pos=st.apartment.pos||"door",spot=SPOTS[pos]||SPOTS.door;
 return `<section class="ls-panel" dir="rtl" aria-label="آپارتمان قابل تعامل">
 <h3>🏠 آپارتمان من · <span dir="ltr">Meine Wohnung · Interactive Apartment</span></h3>
 <p>روی هر وسیله لمس کن؛ کاراکتر آنجا راه می‌رود و همان کار را انجام می‌دهد.
 <span dir="ltr">Tippe ein Möbelstück an; der Offizier geht hin und handelt.</span></p>
 <div class="ls-apt" role="group" aria-label="آپارتمان کارآموز امنیت">
  <img class="ls-apt-bg" src="assets/house-living-2.webp" alt="آپارتمان کارآموز امنیت" draggable="false">
  ${Object.entries(SPOTS).map(([id,s])=>`
   <button class="ls-spot ${pos===id?"on":""}" style="left:${s.x}%;top:${s.y}%"
    onclick="LifeSim.apartmentAct('${id}')" aria-label="${esc(s.fa)}">
    ${s.icon}<small>${s.fa}</small><small dir="ltr">${s.de}</small></button>`).join("")}
  <figure class="ls-char couple-ls-char ${pos==="bed"?"ls-sleep":""}" style="left:${spot.x}%;top:${spot.y}%">
   <span class="couple-pair"><img src="${o.src}" alt="افسر عضلانی با پیراهن مشکی، جلیقه و نشان" draggable="false"><img src="${o.companion}" alt="همراه با موهای دم‌اسبی و یونیفرم مشکی حرفه‌ای" draggable="false"></span>
   <figcaption><span dir="ltr">${esc(o.rank)}</span> · ${esc(o.rankFa)} · همیشه با هم
   <small>${esc(o.outfit)}</small></figcaption>
   ${pos==="bed"?`<span class="house-zzz" aria-hidden="true">Z z z</span>`:""}
  </figure>
  <div class="house-bubble ls-bubble" role="status">${esc(spot.actFa)}
   <small dir="ltr">${esc(spot.actDe)}</small></div>
 </div>
 ${wallet()?wallet().energyHtml():""}
 ${pos==="desk"?deskHtml():""}${pos==="wardrobe"?wardrobeHtml():""}
 ${pos==="fridge"?fridgeHtml():""}
 ${pos==="door"?`<div class="wallet-actions">
  <button class="gf-col-btn" onclick="LifeSim.startPatrol()">🚓 گشت‌زنی با ماشین · Streifenfahrt</button>
  <button class="gf-col-btn" onclick="LifeSim.close();openVirtualLife()">🛡️ شیفت و مأموریت IHK</button>
  <button class="gf-col-btn" onclick="CharacterActions.travel('market')">🚶🛒 راه برو به بازار</button>
  <button class="gf-col-btn" onclick="LifeSim.close();GameHouse.open();GameHouse.act('armory')">🎯 اتاق اسلحه داخل خانه</button>
  <button class="gf-col-btn" onclick="LifeSim.close();GameHouse.open();GameHouse.act('range')">🔫 اتاق تیراندازی داخل خانه</button></div>`:""}
 </section>`;
}

/* ---------- Economy / profile ---------- */
function economyHtml(){
 const w=wallet()?wallet().state():{balance:0,earnedTotal:0,spentTotal:0};
 const c=window.CourseXP?CourseXP.state():{total:0,nextMedal:null};
 const p=window.ProfileAvatar?ProfileAvatar.state():null;
 return `<section class="ls-panel" dir="rtl" aria-label="اقتصاد و انرژی زندگی مجازی">
 <h3>💶 اقتصاد، انرژی و پروفایل · <span dir="ltr">Wirtschaft, Energie & Profil</span></h3>
 <div class="life-money">
  <span>موجودی<b dir="ltr">${fmt(w.balance)}</b><small dir="ltr">Kontostand</small></span>
  <span>درآمد کل<b dir="ltr">${fmt(w.earnedTotal)}</b><small dir="ltr">Einkommen gesamt</small></span>
  <span>خرج کل<b dir="ltr">${fmt(w.spentTotal)}</b><small dir="ltr">Ausgaben gesamt</small></span>
  <span>انرژی<b dir="ltr">${energy()} / 100</b><small dir="ltr">Energie</small></span>
  <span>XP دوره<b dir="ltr">${c.total} / 1000</b><small dir="ltr">Kurs-XP</small></span>
  <span>درجه<b dir="ltr">${p?p.level.name:"Praktikant"}</b><small>${p?p.level.fa:"کارآموز"}</small></span>
 </div>
 <p>دستمزد شیفت نمونه: <b dir="ltr">14,50 €/Stunde</b> · مدال بعدی:
 <b>${c.nextMedal?esc(c.nextMedal.fa):"مدال اصلی و تاج 👑"}</b> ·
 مراکز آموزشی قبول‌شده: <b>${passedCenters()} از ${CENTERS.length}</b></p>
 <p><small>پول و حقوق فقط داخل بازی و خیالی‌اند؛ پول واقعی نیستند.
 <span dir="ltr">Nur fiktives Spielgeld, kein echtes Geld.</span></small></p>
 <div class="wallet-actions">
 <button class="gf-col-btn" onclick="GameWallet.open()">🛒 بازار تجهیزات · Security Shop</button>
 <button class="gf-col-btn" onclick="GameWallet.claimSalary()">💶 حقوق ماهانه بازی</button>
 <button class="gf-col-btn" onclick="LifeSim.close();ProfileAvatar.open()">👤 پروفایل و کارت شناسایی</button>
 </div></section>`;
}

/* ---------- Patrol ---------- */
function startPatrol(){
 st.patrol.trips++;st.patrol.last=new Date().toISOString();save();
 log("گشت‌زنی با ماشین گشت شروع شد","Streifenfahrt gestartet");
 close();
 if(window.MiniGames&&MiniGames.ownedCar&&MiniGames.ownedCar()){
  MiniGames.startDrive();return true;}
 if(wallet())wallet().open("cars");
 return false;
}
function patrolHtml(){
 const car=window.MiniGames&&MiniGames.ownedCar?MiniGames.ownedCar():null;
 return `<section class="ls-panel" dir="rtl" aria-label="گشت‌زنی با خودرو">
 <h3>🚓 گشت‌زنی · <span dir="ltr">Streifenfahrt · Patrol Car</span></h3>
 ${window.Participants?window.Participants.coupleHtml("ماشین و گشت شهر","Auto & Stadtstreife",true):""}
 <img class="ls-wide-img" src="${car?car.img:"assets/market-car-patrol.webp"}"
  alt="${car?esc(car.fa):"ماشین گشت امنیتی"}">
 <p>پشت فرمان ماشین گشت بنشین، <b>START</b> بزن و پدال <b>Gas</b> را نگه دار؛
 صدای موتور با دور موتور بالا می‌رود و تا محل مأموریت می‌رانی.
 <span dir="ltr">Ins Streifenauto setzen, Start drücken, Gas halten und zum Einsatz fahren.</span></p>
 <p>گشت‌های انجام‌شده: <b>${st.patrol.trips}</b> ·
 ${car?`خودروی فعال: <b dir="ltr">${esc(car.de)}</b> · ${esc(car.fa)}`
      :"هنوز ماشین گشت نداری؛ اول از بازار بخر."}</p>
 <button class="act" onclick="LifeSim.startPatrol()">
 ${car?"🚓 شروع گشت‌زنی · Streifenfahrt starten":"🛒 خرید ماشین گشت · Streifenauto kaufen"}</button>
 </section>`;
}

/* ---------- IHK training centres (core progression) ----------
   Notwehr-Akademie §32, Gefahrenzentrum, Deeskalationszentrum,
   Einsatzsimulation and Erste-Hilfe-Zentrum. Scenario decisions in
   German with Persian underneath, aligned to Fachkraft domains.
   Bow/shooting mini-games remain optional fun only and are not part
   of core progression, ranks, medals or unlocks. */
const CENTERS=[
 {id:"notwehr",icon:"⚖️",domain:"recht",color:"#14264c",
  de:"Notwehr-Akademie §32 StGB",fa:"آکادمی دفاع مشروع §32",
  img:"assets/notwehr.webp",
  descFa:"حمله فعلی، تناسب، فرار امن و مرز دفاع مشروع را تمرین کن.",
  descDe:"Gegenwärtiger Angriff, Verhältnismäßigkeit und Grenzen der Notwehr.",
  q:[
   {de:"Angreifer schlägt gerade auf einen Besucher ein. Was ist richtig?",
    fa:"مهاجم همین الان بازدیدکننده را می‌زند. چه کار درست است؟",
    o:[["Gefahr stoppen, Menschen schützen, Hilfe/Polizei rufen, verhältnismäßig handeln",
        "خطر را متوقف کن، از مردم محافظت کن، کمک/پلیس خبر کن، متناسب عمل کن"],
       ["Aus Rache weiter schlagen","از انتقام ادامه بده و بزن"],
       ["Nur filmen und gehen","فقط فیلم بگیر و برو"]],a:0,
    eFa:"دفاع مشروع فقط برابر حمله فعلی و متناسب است؛ نجات و کمک اولویت دارد.",
    eDe:"Notwehr nur gegen gegenwärtigen Angriff und verhältnismäßig."},
   {de:"Besucher beleidigt dich nur mit Worten. Gewalt erlaubt?",
    fa:"بازدیدکننده فقط توهین لفظی می‌کند. خشونت مجاز است؟",
    o:[["Nein. Abstand, deeskalieren, Hausrecht, ggf. Polizei",
        "نه. فاصله، تنش‌زدایی، حق خانه و در صورت نیاز پلیس"],
       ["Ja, als Strafe","بله، برای مجازات"],
       ["Ja, damit er Respekt lernt","بله تا احترام یاد بگیرد"]],a:0,
    eFa:"توهین لفظی حمله فعلی به بدن/جان نیست؛ خشونت نامتناسب است.",
    eDe:"Worte allein sind kein gegenwärtiger Angriff auf Leib/Leben."},
   {de:"Angriff ist vorbei, Täter läuft weg. Darfst du aus Rache zuschlagen?",
    fa:"حمله تمام شده و مرتکب فرار می‌کند. از انتقام می‌زنی؟",
    o:[["Nein. Sichern, beobachten, Polizei informieren, dokumentieren",
        "نه. امن کن، مشاهده کن، پلیس را خبر کن و گزارش بنویس"],
       ["Ja, Strafe muss sein","بله، باید مجازات شود"],
       ["Ja, wenn Kollegen zusehen","بله اگر همکارها نگاه می‌کنند"]],a:0,
    eFa:"بعد از پایان حمله دفاع مشروع تمام می‌شود؛ انتقام ممنوع است.",
    eDe:"Nach dem Angriff endet Notwehr; Rache ist verboten."}]},
 {id:"gefahren",icon:"⚠️",domain:"verhalten",color:"#b7791f",
  de:"Gefahrenzentrum",fa:"مرکز خطر و ایمنی",
  img:"assets/fire.webp",
  descFa:"آتش، مسیر فرار، جمعیت و خطرهای ساختمان را زود تشخیص بده.",
  descDe:"Feuer, Fluchtwege, Menge und Objektrisiken früh erkennen.",
  q:[
   {de:"Rauch im Treppenhaus und Feueralarm. Erste Maßnahmen?",
    fa:"دود در راه‌پله و آژیر آتش است. اقدام اول چیست؟",
    o:[["Menschen warnen/evakuieren, 112 rufen, Aufzug nicht benutzen, Sammelplatz",
        "مردم را هشدار بده/تخلیه کن، ۱۱۲ خبر کن، آسانسور نه، محل تجمع"],
       ["Mit Aufzug nach oben fahren","با آسانسور بالا برو"],
       ["Türen öffnen und Rauch verteilen","درها را باز کن تا دود پخش شود"]],a:0,
    eFa:"جان مردم، تخلیه، ۱۱۲ و محل تجمع؛ آسانسور در آتش ممنوع.",
    eDe:"Evakuieren, 112, kein Aufzug, Sammelplatz."},
   {de:"Notausgang ist mit Kartons blockiert. Was tust du?",
    fa:"خروجی اضطراری با کارتن بسته شده است. چه کار می‌کنی؟",
    o:[["Melden, sichern, Fluchtweg sofort freimachen lassen",
        "گزارش بده، امن کن و مسیر فرار را فوراً باز کن"],
       ["So lassen, ist nur Lager","بگذار بماند، فقط انبار است"],
       ["Schild abdecken","تابلو را بپوشان"]],a:0,
    eFa:"مسیر فرار باید همیشه آزاد و قابل استفاده باشد.",
    eDe:"Fluchtwege müssen immer frei und nutzbar sein."},
   {de:"Bei Panik drängt die Menge zum Ausgang. Was hilft?",
    fa:"در وحشت، جمعیت به سمت خروجی فشار می‌آورد. چه کمک می‌کند؟",
    o:[["Ausgänge öffnen, ruhig und klar leiten, Hilfe rufen",
        "خروجی‌ها را باز کن، آرام و روشن هدایت کن، کمک خبر کن"],
       ["Gegen die Menge drücken","برخلاف جمعیت فشار بیاور"],
       ["Ausgang schließen","خروجی را ببند"]],a:0,
    eFa:"خروج امن و هدایت آرام از ازدحام خطرناک جلوگیری می‌کند.",
    eDe:"Sichere Ausgänge und ruhige Leitung verhindern Gedränge."}]},
 {id:"deeskalation",icon:"🕊️",domain:"verhalten",color:"#0d7a38",
  de:"Deeskalationszentrum",fa:"مرکز تنش‌زدایی",
  img:"assets/accommodation-conflict.webp",
  descFa:"با فاصله، گوش‌دادن و گفت‌وگوی آرام درگیری را بدون خشونت حل کن.",
  descDe:"Mit Abstand, Zuhören und ruhigem Gespräch Konflikte lösen.",
  q:[
   {de:"Betrunkener Besucher schreit am Eingang. Beste Reaktion?",
    fa:"بازدیدکننده مست در ورودی فریاد می‌زند. بهترین واکنش؟",
    o:[["Abstand halten, ruhig ansprechen, Kollegen/Polizei rufen",
        "فاصله بگیر، آرام صحبت کن، همکار/پلیس خبر کن"],
       ["Zurückschreien","فریاد متقابل بزن"],
       ["Sofort festhalten und ziehen","فوری بگیر و بکش"]],a:0,
    eFa:"اول امنیت و فاصله، بعد گفت‌وگوی آرام و کمک.",
    eDe:"Erst Sicherheit und Abstand, dann ruhiges Gespräch und Hilfe."},
   {de:"Kunde ist wütend und beschwert sich laut. Was hilft?",
    fa:"مشتری عصبانی است و با صدای بلند شکایت می‌کند. چه کمک می‌کند؟",
    o:[["Ruhig zuhören, Verständnis zeigen, Lösung oder Vorgesetzten anbieten",
        "آرام گوش بده، همدلی نشان بده، راه‌حل یا سرپرست پیشنهاد بده"],
       ["Kunden auslachen","به مشتری بخند"],
       ["Kunden beleidigen","به مشتری توهین کن"]],a:0,
    eFa:"گوش‌دادن و راه‌حل تنش را کم می‌کند.",
    eDe:"Zuhören und Lösung senken die Spannung."},
   {de:"Zwei Gruppen streiten, noch keine Gewalt. Was tust du?",
    fa:"دو گروه دعوا می‌کنند ولی هنوز خشونت نیست. چه کار می‌کنی؟",
    o:[["Gruppen trennen, Abstand schaffen, ruhig sprechen, Hilfe holen",
        "گروه‌ها را جدا کن، فاصله بساز، آرام صحبت کن و کمک بیاور"],
       ["Mitstreiten","وارد دعوا شو"],
       ["Wegsehen","نادیده بگیر"]],a:0,
    eFa:"جداسازی و فاصله از خشونت جلوگیری می‌کند.",
    eDe:"Trennen und Abstand verhindern Gewalt."}]},
 {id:"einsatz",icon:"🛡️",domain:"recht",color:"#5b2a86",
  de:"Einsatzsimulation",fa:"شبیه‌سازی عملیات امنیتی",
  img:"assets/arrest-127.webp",
  descFa:"سرقت، حق خانه، §127 و گزارش دقیق را در سناریو تمرین کن.",
  descDe:"Diebstahl, Hausrecht, §127 und genauer Bericht im Szenario.",
  q:[
   {de:"Verdacht: Ware im Rucksack, Person bleibt friedlich. Tasche mit Gewalt durchsuchen?",
    fa:"ظن سرقت در کوله‌پشتی و شخص آرام است. کیف را با زور می‌گردی؟",
    o:[["Nein, nur freiwillig mit Einwilligung oder Polizei",
        "نه، فقط داوطلبانه با رضایت یا پلیس"],
       ["Ja, immer mit Gewalt","بله، همیشه با زور"],
       ["Ja, bei Jugendlichen","بله برای نوجوان"]],a:0,
    eFa:"جست‌وجوی اجباری حق پلیس است؛ فقط رضایت داوطلبانه.",
    eDe:"Zwangsdurchsuchung ist Polizeirecht; nur freiwillig."},
   {de:"§127 StPO vorläufige Festnahme braucht …",
    fa:"بازداشت موقت §127 به چه نیاز دارد؟",
    o:[["Frische Tat + Fluchtgefahr oder unbekannte Identität",
        "جرم تازه + خطر فرار یا هویت نامعلوم"],
       ["Nur Verdacht von gestern","فقط شک دیروز"],
       ["Immer erlaubt","همیشه مجاز است"]],a:0,
    eFa:"تازگی جرم و یک دلیل بازداشت لازم است.",
    eDe:"Frische Tat plus Festnahmegrund nötig."},
   {de:"Was gehört in den Wachbericht nach dem Einsatz?",
    fa:"بعد از عملیات چه چیزی در گزارش نگهبانی می‌آید؟",
    o:[["Zeit, Ort, Ereignis, Maßnahme und Zeugen",
        "زمان، مکان، رویداد، اقدام و شاهدها"],
       ["Nur Gefühle","فقط احساسات"],
       ["Gar nichts","هیچ چیز"]],a:0,
    eFa:"گزارش دقیق و واقعی، بدون حدس و توهین.",
    eDe:"Genauer, sachlicher Bericht ohne Vermutungen."}]},
 {id:"erstehilfe",icon:"⛑️",domain:"verhalten",color:"#b42318",
  de:"Erste-Hilfe-Zentrum",fa:"مرکز کمک‌های اولیه",
  img:"assets/market-first-aid.webp",
  descFa:"بیهوشی، خون‌ریزی و تماس اضطراری را درست و سریع انجام بده.",
  descDe:"Bewusstlosigkeit, Blutung und Notruf richtig und schnell.",
  q:[
   {de:"Person liegt bewusstlos, atmet aber. Was ist richtig?",
    fa:"شخص بیهوش است ولی نفس می‌کشد. چه کار درست است؟",
    o:[["112 rufen, stabile Seitenlage, Atmung kontrollieren, warm halten",
        "۱۱۲ خبر کن، وضعیت پهلو، تنفس را کنترل کن و گرم نگه دار"],
       ["Wasser in den Mund geben","در دهانش آب بریز"],
       ["Allein lassen","تنها بگذار"]],a:0,
    eFa:"راه هوایی آزاد، وضعیت پهلو و کنترل تنفس تا رسیدن امداد.",
    eDe:"Atemwege frei, Seitenlage, Atmung kontrollieren."},
   {de:"Starke Blutung am Arm. Erste Maßnahme?",
    fa:"خون‌ریزی شدید دست است. اقدام اول چیست؟",
    o:[["Druckverband anlegen, Arm hochhalten, 112 rufen",
        "باند فشاری ببند، دست را بالا نگه دار و ۱۱۲ خبر کن"],
       ["Nur zusehen","فقط نگاه کن"],
       ["Wunde mit Erde bedecken","زخم را با خاک بپوشان"]],a:0,
    eFa:"فشار مستقیم و بالا نگه‌داشتن خون‌ریزی را کم می‌کند.",
    eDe:"Direkter Druck und Hochhalten stoppen Blutung."},
   {de:"Welche Nummer für Feuerwehr und Rettungsdienst?",
    fa:"شماره آتش‌نشانی و امداد کدام است؟",
    o:[["112","۱۱۲"],["110 nur für alles","فقط ۱۱۰ برای همه"],["123","۱۲۳"]],a:0,
    eFa:"آتش‌نشانی و امداد ۱۱۲؛ پلیس ۱۱۰.",
    eDe:"Feuerwehr/Rettungsdienst 112; Polizei 110."}]}];
let centerRun=null;
function centerState(id){
 st.training=st.training||{centers:{}};
 st.training.centers=st.training.centers||{};
 return st.training.centers[id]||{best:0,passed:false,attempts:0};
}
function passedCenters(){return CENTERS.filter(c=>centerState(c.id).passed).length;}
function startCenter(id){
 const c=CENTERS.find(x=>x.id===id);if(!c)return false;
 if(wallet()&&energy()<10)return false;
 if(wallet())wallet().useEnergy(10);
 centerRun={id,idx:0,correct:0,answered:false,chosen:null,done:false};
 refresh();return true;
}
function answerCenter(i){
 if(!centerRun||centerRun.answered||centerRun.done)return null;
 const c=CENTERS.find(x=>x.id===centerRun.id),q=c.q[centerRun.idx],ok=i===q.a;
 centerRun.answered=true;centerRun.chosen=i;if(ok)centerRun.correct++;
 if(window.fbAll)fbAll("life-sim-"+c.id,ok,
  (ok?"جواب درست "+c.fa+": ":"جواب غلط "+c.fa+": ")+q.eFa,
  {domainId:c.domain,de:q.de,term:c.de});
 refresh();return{ok,correct:centerRun.correct};
}
function nextCenter(){
 if(!centerRun||!centerRun.answered)return false;
 const c=CENTERS.find(x=>x.id===centerRun.id);
 if(centerRun.idx<c.q.length-1){
  centerRun.idx++;centerRun.answered=false;centerRun.chosen=null;refresh();return true;}
 centerRun.done=true;
 const score=centerRun.correct,passed=score>=2;
 const prev=centerState(c.id),firstPass=passed&&!prev.passed;
 st.training.centers[c.id]={best:Math.max(prev.best||0,score),
  passed:prev.passed||passed,attempts:(prev.attempts||0)+1,at:new Date().toISOString()};
 let euro=score*100+(firstPass?500:0);
 if(wallet()&&euro)wallet().earn(euro,
  (firstPass?"پاداش قبولی ":"جایزه تمرین ")+c.fa,
  (firstPass?"Bestanden: ":"Training: ")+c.de,true);
 log(passed?c.fa+" قبول شدی ("+score+"/۳)":c.fa+": "+score+"/۳، دوباره تمرین کن",
  passed?c.de+" bestanden ("+score+"/3)":c.de+": "+score+"/3");
 save();refresh();
 if(passed&&window.ArcadeAudio){ArcadeAudio.applauseCheer&&ArcadeAudio.applauseCheer();
  ArcadeAudio.speakPraise&&ArcadeAudio.speakPraise(score===3?"Fantastisch!":"Super!");}
 return{passed,score,euro,firstPass};
}
function centerRunHtml(){
 if(!centerRun)return "";
 const c=CENTERS.find(x=>x.id===centerRun.id);
 if(centerRun.done)return `<div class="ls-sub"><h4>🏆 نتیجه ${esc(c.fa)} · <span dir="ltr">${esc(c.de)}</span></h4>
 <p>نمره: <b>${centerRun.correct} از ${c.q.length}</b> ·
 ${centerRun.correct>=2?"✅ قبول شدی! Fantastisch!":"💪 برای قبولی حداقل ۲ درست لازم است؛ دوباره تمرین کن."}</p>
 <p dir="ltr">Ergebnis: ${centerRun.correct}/${c.q.length} · ${centerRun.correct>=2?"Bestanden!":"Noch einmal üben."}</p>
 <button class="act" onclick="LifeSim.startCenter('${c.id}')">دوباره تمرین · Nochmal</button></div>`;
 const q=c.q[centerRun.idx];
 return `<div class="ls-sub" aria-label="سناریوی ${esc(c.fa)}">
 <h4>${c.icon} ${esc(c.fa)} · <span dir="ltr">${esc(c.de)}</span>
 <small>سناریو ${centerRun.idx+1} از ${c.q.length} · درست: ${centerRun.correct}</small></h4>
 <p dir="ltr"><b>${esc(q.de)}</b></p><p>${esc(q.fa)}</p>
 <div class="life-options">${q.o.map((o,i)=>{
  let cls="";if(centerRun.answered){if(i===q.a)cls="right";else if(i===centerRun.chosen)cls="wrong";}
  return `<button class="life-option ${cls}" ${centerRun.answered?"disabled":""}
   onclick="LifeSim.answerCenter(${i})"><span dir="ltr">${esc(o[0])}</span>
   <small>${esc(o[1])}</small></button>`;}).join("")}</div>
 ${centerRun.answered?`<p class="life-explain">${centerRun.chosen===q.a?
  "✅ RICHTIG · درست! Super!":"❌ FALSCH · اشتباه؛ در پرونده باز ذخیره شد و XP کم نشد"}
 <br>${esc(q.eFa)}<br><span dir="ltr">${esc(q.eDe)}</span></p>
 <button class="act" onclick="LifeSim.nextCenter()">
 ${centerRun.idx<c.q.length-1?"سناریوی بعدی ▶":"دیدن نتیجه 🏆"}</button>`:""}
 </div>`;
}
function centersHtml(){
 return `<section class="ls-panel" dir="rtl" aria-label="مراکز آموزشی IHK">
 <h3>🎓 مراکز آموزشی IHK · <span dir="ltr">IHK-Trainingszentren</span></h3>
 <p>پیشرفت اصلی زندگی مجازی از این پنج مرکز است: دفاع مشروع، خطر،
 تنش‌زدایی، عملیات و کمک‌های اولیه. هر مرکز ۳ سناریو دارد؛ حداقل ۲ درست = قبول.
 قبول‌شده: <b>${passedCenters()} از ${CENTERS.length}</b></p>
 <p dir="ltr">Kernfortschritt: Notwehr, Gefahren, Deeskalation, Einsatz und
 Erste Hilfe. Je Zentrum 3 Szenarien, bestanden ab 2 richtigen Entscheidungen.</p>
 <div class="ls-centers">${CENTERS.map(c=>{const s=centerState(c.id);return `
  <article class="ls-center" style="border-top:8px solid ${c.color}">
   <img src="${c.img}" alt="${esc(c.fa)} · ${esc(c.de)}" loading="lazy">
   <h4>${c.icon} <span dir="ltr">${esc(c.de)}</span></h4>
   <b>${esc(c.fa)}</b><p>${esc(c.descFa)}</p><p dir="ltr"><small>${esc(c.descDe)}</small></p>
   <p>${s.passed?`✅ قبول‌شده · بهترین ${s.best}/۳ · تلاش ${s.attempts}`:
     s.attempts?`بهترین ${s.best}/۳ · تلاش ${s.attempts} · هنوز قبول نشده‌ای`:"هنوز شروع نشده"}</p>
   <button class="act" onclick="LifeSim.startCenter('${c.id}')">
   ▶ شروع سناریوها · Energie 10</button>
  </article>`;}).join("")}</div>
 ${centerRunHtml()}
 <div class="ls-sub"><h4>🎯 سرگرمی اختیاری · <span dir="ltr">Optionaler Spaß</span></h4>
 <p>کمان و بازی هدف فقط سرگرمی اختیاری‌اند و در پیشرفت اصلی، درجه، مدال یا
 بازشدن مراحل حساب نمی‌شوند.</p>
 <p dir="ltr">Bogen und Zielspiel sind nur optionaler Spaß und kein Kernfortschritt.</p>
 <button class="gf-col-btn" onclick="LifeSim.close();openMiniGames()">🎲 مینی‌گیم اختیاری</button></div>
 </section>`;
}

/* ---------- Daily random incident cards ---------- */
const INCIDENTS=[
 {id:"exit",icon:"🚪",de:"Ein Auto blockiert den Notausgang",
  fa:"یک ماشین جلوی درِ اضطراری پارک کرده است",
  qDe:"Was ist richtig?",qFa:"چه کار درست است؟",
  o:[["Melden, Bereich sichern, Fahrer/Polizei, Fluchtweg freimachen lassen",
      "گزارش بده، محل را امن کن، راننده/پلیس، مسیر خروج را باز کن"],
     ["Auto selbst wegheben","ماشین را خودت بلند کن"],
     ["Ignorieren","نادیده بگیر"]],a:0,
  eFa:"مسیر فرار باید آزاد باشد؛ امن و گزارش کن، خودت خطر نکن.",
  eDe:"Fluchtweg frei halten; sichern und melden.",domain:"verhalten"},
 {id:"customer",icon:"😡",de:"Ein Kunde ist im Supermarkt wütend",
  fa:"مشتری در فروشگاه عصبانی است",
  qDe:"Beste Reaktion?",qFa:"بهترین واکنش چیست؟",
  o:[["Abstand, ruhig zuhören, Lösung oder Vorgesetzten anbieten",
      "فاصله، آرام گوش بده، راه‌حل یا سرپرست پیشنهاد بده"],
     ["Zurückschreien","فریاد متقابل بزن"],
     ["Kunden anfassen und ziehen","مشتری را بگیر و بکش"]],a:0,
  eFa:"تنش‌زدایی و گوش‌دادن آرام، بدون تماس فیزیکی.",
  eDe:"Deeskalieren und ruhig zuhören, ohne Körperkontakt.",domain:"kunde"},
 {id:"child",icon:"🧒",de:"Ein Kind ist im Einkaufszentrum verloren",
  fa:"کودکی در مرکز خرید گم شده است",
  qDe:"Was tust du?",qFa:"چه کار می‌کنی؟",
  o:[["Kind beruhigen, bei dir behalten, Beschreibung und Eltern/Polizei suchen",
      "کودک را آرام کن، پیش خودت نگه دار، مشخصات و والدین/پلیس را پیدا کن"],
     ["Kind allein weitergehen lassen","بگذار کودک تنها برود"],
     ["Kind einem Fremden geben","کودک را به غریبه بده"]],a:0,
  eFa:"کودک پیش تو می‌ماند و جست‌وجو سازمان‌یافته است.",
  eDe:"Kind bleibt bei dir, Suche organisiert.",domain:"verhalten"},
 {id:"thief",icon:"🎒",de:"Verdacht: Ware im Rucksack, Person bleibt friedlich",
  fa:"ظن سرقت: کالا در کوله‌پشتی، شخص آرام است",
  qDe:"Darfst du den Rucksack mit Gewalt durchsuchen?",
  qFa:"می‌توانی کوله را با زور بگردی؟",
  o:[["Nein, nur freiwillig mit Einwilligung oder Polizei; §127 nur bei frischer Tat + Grund",
      "نه، فقط داوطلبانه با رضایت یا پلیس؛ §127 فقط با جرم تازه و دلیل"],
     ["Ja, immer mit Gewalt","بله، همیشه با زور"],
     ["Person schlagen","شخص را بزن"]],a:0,
  eFa:"جست‌وجوی اجباری حق پلیس است؛ §127 شرط‌های خودش را دارد.",
  eDe:"Zwangsdurchsuchung ist Polizeirecht; §127 hat Bedingungen.",domain:"recht"},
 {id:"drunk",icon:"🍺",de:"Betrunkener schreit am Eingang, keine Waffe",
  fa:"فرد مست در ورودی فریاد می‌زند و سلاح ندارد",
  qDe:"Was ist richtig?",qFa:"چه کار درست است؟",
  o:[["Abstand, ruhig ansprechen, Kollegen/Polizei rufen, Hausrecht",
      "فاصله، آرام صحبت کن، همکار/پلیس خبر کن، حق خانه"],
     ["Sofort festhalten und ziehen","فوری بگیر و بکش"],
     ["Waffe zeigen","سلاح نشان بده"]],a:0,
  eFa:"امنیت، فاصله و تنش‌زدایی؛ خشونت و سلاح نه.",
  eDe:"Sicherheit, Abstand, Deeskalation; keine Gewalt/Waffe.",domain:"verhalten"},
 {id:"fire",icon:"🔥",de:"Feueralarm, Rauch im Treppenhaus",
  fa:"آژیر آتش و دود در راه‌پله است",
  qDe:"Erste Maßnahmen?",qFa:"اقدام‌های اول چیست؟",
  o:[["Menschen warnen/evakuieren, 112 rufen, Aufzug nicht benutzen, Sammelplatz",
      "مردم را هشدار بده/تخلیه کن، ۱۱۲ خبر کن، آسانسور نه، محل تجمع"],
     ["Mit Aufzug fahren","با آسانسور برو"],
     ["Nur filmen","فقط فیلم بگیر"]],a:0,
  eFa:"جان مردم، تخلیه، ۱۱۲ و محل تجمع؛ آسانسور در آتش ممنوع.",
  eDe:"Menschen evakuieren, 112, kein Aufzug, Sammelplatz.",domain:"verhalten"}];
function hashDay(day){let h=0;for(const c of day)h=(h*31+c.charCodeAt(0))>>>0;return h;}
function incidentsForDay(day){
 const arr=INCIDENTS.slice();let seed=hashDay(day||berlinDay());
 for(let i=arr.length-1;i>0;i--){seed=(seed*1103515245+12345)>>>0;
  const j=seed%(i+1);[arr[i],arr[j]]=[arr[j],arr[i]];}
 return arr.slice(0,3);
}
function pickIncident(id){
 st.incidents.picked=id;save();refresh();return true;}
function answerIncident(i){
 const inc=INCIDENTS.find(x=>x.id===st.incidents.picked);
 if(!inc||st.incidents.answered[inc.id]!=null)return null;
 const ok=i===inc.a;
 st.incidents.answered[inc.id]=i;
 if(ok){st.incidents.done[inc.id]=true;
  if(wallet())wallet().earn(300,"حل کارت اتفاق روزانه: "+inc.fa,
   "Tages-Ereigniskarte gelöst",true);}
 log((ok?"کارت اتفاق حل شد: ":"کارت اتفاق اشتباه شد: ")+inc.fa,
  (ok?"Ereigniskarte gelöst: ":"Ereigniskarte falsch: ")+inc.de);
 save();
 if(window.fbAll)fbAll("life-sim-incident",ok,
  (ok?"جواب درست کارت اتفاق روزانه: ":"جواب غلط کارت اتفاق روزانه: ")+inc.eFa,
  {domainId:inc.domain,de:inc.de+" "+inc.qDe,term:"Tages-Ereigniskarte"});
 refresh();return{ok};
}
function incidentsHtml(){
 const cards=incidentsForDay(st.incidents.day);
 const picked=INCIDENTS.find(x=>x.id===st.incidents.picked);
 const doneCount=cards.filter(c=>st.incidents.done[c.id]).length;
 return `<section class="ls-panel" dir="rtl" aria-label="کارت‌های اتفاق تصادفی روزانه">
 <h3>🎴 کارت‌های اتفاق روزانه · <span dir="ltr">Tägliche Zufallskarten</span></h3>
 <p>امروز ${st.incidents.day} · حل‌شده <b>${doneCount} از ${cards.length}</b>.
 روی کارت لمس کن، چالش IHK را حل کن و پول، XP و مدال بگیر.
 <span dir="ltr">Karte antippen, IHK-Challenge lösen, Geld/XP/Medaillen holen.</span></p>
 <div class="ls-incidents">${cards.map(c=>`
  <button class="ls-incident ${st.incidents.done[c.id]?"done":""} ${st.incidents.picked===c.id?"on":""}"
   onclick="LifeSim.pickIncident('${c.id}')">
   <span>${st.incidents.done[c.id]?"✅":c.icon}</span>
   <b dir="ltr">${esc(c.de)}</b><small>${esc(c.fa)}</small>
  </button>`).join("")}</div>
 ${picked?`<div class="ls-sub"><h4>${picked.icon} <span dir="ltr">${esc(picked.de)}</span></h4>
 <p>${esc(picked.fa)}</p><p dir="ltr"><b>${esc(picked.qDe)}</b></p><p>${esc(picked.qFa)}</p>
 <div class="life-options">${picked.o.map((o,i)=>{
  const ans=st.incidents.answered[picked.id];let cls="";
  if(ans!=null){if(i===picked.a)cls="right";else if(i===ans)cls="wrong";}
  return `<button class="life-option ${cls}" ${ans!=null?"disabled":""}
   onclick="LifeSim.answerIncident(${i})"><span dir="ltr">${esc(o[0])}</span>
   <small>${esc(o[1])}</small></button>`;}).join("")}</div>
 ${st.incidents.answered[picked.id]!=null?
  `<p class="life-explain">${st.incidents.answered[picked.id]===picked.a?
   "✅ RICHTIG · درست! Super! +۳۰۰ € پول بازی و XP":"❌ FALSCH · اشتباه؛ در پرونده باز ذخیره شد و XP کم نشد"}
   <br>${esc(picked.eFa)}<br><span dir="ltr">${esc(picked.eDe)}</span></p>`:""}
 </div>`:""}
 </section>`;
}

/* ---------- Hub ---------- */
function html(){
 return `<div class="ls-wrap" dir="rtl">${window.Participants?window.Participants.coupleHtml("خانه، شهر، بازار، ماشین، میدان تیر، مأموریت و بازی‌ها","Wohnung, Stadt, Markt, Auto, Schießstand, Missionen & Spiele"):""}${onboardHtml()}${apartmentHtml()}
 ${economyHtml()}${patrolHtml()}${centersHtml()}${incidentsHtml()}
 ${st.log.length?`<section class="ls-panel"><h3>📜 دفتر زندگی مجازی · Lebenstagebuch</h3>
 ${st.log.slice(0,6).map(l=>`<p>• ${esc(l.fa)} <small dir="ltr">${esc(l.de)}</small></p>`).join("")}
 </section>`:""}</div>`;
}
function homeHtml(){
 const o=officer();
 return `<section class="life-home ls-home" dir="rtl" aria-label="شبیه‌ساز زندگی مجازی امنیت">
 <img src="assets/couple-thumb.webp" alt="افسر و همراه همیشه کنار هم">
 <span><b>🏙️ IHK Security Life Sim v130 · زندگی مجازی کارآموز امنیت در آلمان</b>
 <small>شروع ۳ کلیکی ${st.onboard.done?"✅":"("+st.onboard.step+"/۳)"} ·
 آپارتمان تعاملی · موجودی ${fmt(balance())} · انرژی ${energy()}/۱۰۰ ·
 مراکز IHK ${passedCenters()}/${CENTERS.length} · کارت اتفاق امروز ${
  incidentsForDay(st.incidents.day).filter(c=>st.incidents.done[c.id]).length}/۳</small></span>
 <button class="act" onclick="LifeSim.open()">▶ ورود به زندگی مجازی</button></section>`;
}
function open(){
 ensureStarterBalance();
 let el=document.getElementById("lifeSim");
 if(!el){el=document.createElement("div");el.id="lifeSim";document.body.appendChild(el);}
 el.innerHTML=`<div class="gf-col-backdrop" role="dialog" aria-modal="true"
  aria-label="شبیه‌ساز زندگی مجازی کارآموز امنیت">
 <div class="gf-col life-col" dir="rtl">
 <div class="gf-col-top"><b>🏙️ IHK Security Life Sim v130</b>
 <button class="gf-col-x" onclick="LifeSim.close()" aria-label="بستن">✕</button></div>
 <div id="lifeSimBody">${html()}</div>
 <div class="gf-col-actions"><button onclick="LifeSim.close()">بستن</button></div>
 </div></div>`;
}
function refresh(){const b=document.getElementById("lifeSimBody");if(b)b.innerHTML=html();}
function close(){const el=document.getElementById("lifeSim");if(el)el.innerHTML="";}
window.LifeSim={open,close,refresh,html,homeHtml,onboardClick,clickWardrobe,
 clickMarket,clickDoor,ensureStarterBalance,apartmentAct,startPatrol,
 startCenter,answerCenter,nextCenter,passedCenters,
 pickIncident,answerIncident,incidentsForDay,ONBOARD,SPOTS,CENTERS,
 INCIDENTS,state:()=>JSON.parse(JSON.stringify(st))};
window.openLifeSim=open;
})();
