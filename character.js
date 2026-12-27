"use strict";
/* v115 character actions: the animated officer walks between house,
   market, shooting range and driving course, shops with a bag
   animation and takes a shooting pose at the range. Original code
   and generated assets only; Persian/German labels throughout. */
(function(){
const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const PLACES={
 house:{fa:"خانه",de:"Haus",icon:"🏠",img:"assets/house-exterior.webp",
  walkFa:"کاراکتر به سمت خانه راه می‌رود…",walkDe:"Der Offizier geht zum Haus…",
  arriveFa:"رسیدی خانه! روی تخت، مبل، کامپیوتر و غذا کلیک کن",arriveDe:"Zu Hause angekommen! Bett, Sofa, Computer und Essen antippen"},
 market:{fa:"بازار امنیتی",de:"Sicherheitsmarkt",icon:"🛒",img:"assets/market-vest.webp",
  walkFa:"کاراکتر به سمت بازار راه می‌رود تا خرید کند…",walkDe:"Der Offizier geht zum Markt, um einzukaufen…",
  arriveFa:"رسیدی بازار! خرید کن؛ کاراکتر کیسه خرید را برمی‌دارد",arriveDe:"Am Markt angekommen! Einkaufen; der Offizier nimmt die Einkaufstasche"},
 shooting:{fa:"اتاق اسلحه و تیراندازی خانه",de:"Waffenkammer & Schießraum im Haus",icon:"🎯",img:"assets/shooting-range.webp",
  walkFa:"مرد و زن با هم به اتاق اسلحه داخل خانه می‌روند…",walkDe:"Offizier und Partnerin gehen zusammen in die Waffenkammer im Haus…",
  arriveFa:"با هم رسیدید اتاق اسلحه خانه! اسلحه خریده‌شده را انتخاب کن و وارد اتاق تیراندازی شو",arriveDe:"Zusammen in der Waffenkammer! Gekaufte Waffe wählen und in den Schießraum gehen"},
 hbf:{fa:"ایستگاه مرکزی Hbf",de:"Hauptbahnhof Hbf",icon:"🚉",img:"assets/ticket-control.webp",
  walkFa:"مرد و زن با هم به ایستگاه مرکزی Hbf می‌روند…",walkDe:"Offizier und Partnerin gehen zusammen zum Hauptbahnhof Hbf…",
  arriveFa:"رسیدید Hbf! سکوهای ۱ تا ۴، تابلوی حرکت و قطار سکوی ۲",arriveDe:"Am Hbf angekommen! Gleis 1–4, Abfahrtstafel und Zug an Gleis 2"},
 polizei:{fa:"پاسگاه پلیس",de:"Polizeiwache",icon:"🚔",img:"assets/arrest-127.webp",
  walkFa:"مرد و زن با هم به پاسگاه پلیس می‌روند…",walkDe:"Offizier und Partnerin gehen zusammen zur Polizeiwache…",
  arriveFa:"رسیدید پاسگاه پلیس! بازداشتگاه، پرونده و آکادمی StGB",arriveDe:"An der Polizeiwache! Gewahrsam, Fallakte und StGB-Akademie"},
 driving:{fa:"پیست رانندگی",de:"Fahrstrecke",icon:"🚗",img:"assets/market-car-patrol.webp",
  walkFa:"کاراکتر به سمت گاراژ و پیست رانندگی راه می‌رود…",walkDe:"Der Offizier geht zur Garage und Fahrstrecke…",
  arriveFa:"رسیدی پیست! با ماشین خریده‌شده رانندگی کن",arriveDe:"An der Fahrstrecke! Mit dem gekauften Auto fahren"}};
let current="house",walking=false,lastBuy=null;
function officer(){
 const prof=window.ProfileAvatar?ProfileAvatar.state():null;
 const stage=window.ProfileAvatar?ProfileAvatar.stageFor(prof?prof.li:0):0;
 return {src:"assets/officer-couple-avatar.webp",companion:"assets/companion-avatar.webp",poster:"assets/couple-poster.webp",stage:stage,
  rank:prof?prof.level.name:"Praktikant",rankFa:prof?prof.level.fa:"کارآموز",
  outfit:prof?prof.level.outfitFa:""};
}
function figureHtml(cls,labelFa,labelDe){
 const o=officer();
 return `<figure class="char-figure couple-figure ${cls||""}" aria-label="افسر و همراه همیشه کنار هم · ${esc(o.rankFa)} · ${esc(o.rank)}">
 <span class="couple-pair"><img src="${o.src}" alt="افسر عضلانی با پیراهن مشکی چسبان، جلیقه و نشان" draggable="false"><img src="${o.companion}" alt="همراه با موهای دم‌اسبی و یونیفرم مشکی حرفه‌ای امنیت" draggable="false"></span>
 <figcaption><span dir="ltr">${esc(o.rank)}</span> · ${esc(o.rankFa)} · همیشه با هم
 <small>${esc(labelFa||o.outfit||"")}${labelDe?` · <span dir="ltr">${esc(labelDe)}</span>`:""}</small></figcaption></figure>`;
}
function hubHtml(){
 const o=officer();
 return `<section class="char-hub" dir="rtl" aria-label="حرکت کاراکتر افسر">
 <h3>🚶 کاراکتر افسر v137 · <span dir="ltr">Offizier in Bewegung</span></h3>
 <p>مرد و زن همیشه با هم راه می‌روند، خرید می‌کنند، رانندگی و تمرین می‌کنند. مقصد را انتخاب کن؛
 هر دو با یونیفرم مشکی حرفه‌ای (${esc(o.rankFa)} · <span dir="ltr">${esc(o.rank)}</span>) به آنجا می‌روند.</p>
 <p dir="ltr">Offizier und Partnerin gehen, kaufen, fahren und trainieren immer zusammen. Ziel wählen.</p>
 ${window.Participants?window.Participants.coupleHtml("خانه، شهر، بازار، ماشین و میدان تیر","Wohnung, Stadt, Markt, Auto & Schießstand",true):""}
 <div class="char-stage" id="charStage">
  <img class="char-stage-bg" src="${PLACES[current].img}" alt="${esc(PLACES[current].fa)} · ${esc(PLACES[current].de)}">
  ${figureHtml("char-idle","در "+PLACES[current].fa,"Im "+PLACES[current].de)}
  <div class="char-bubble" role="status">${PLACES[current].icon} الان در ${esc(PLACES[current].fa)} هستی
  <small dir="ltr">Du bist jetzt: ${esc(PLACES[current].de)}</small></div>
 </div>
 <div class="char-dests">${Object.keys(PLACES).map(id=>`
  <button class="char-dest ${id===current?"on":""}" onclick="CharacterActions.travel('${id}')"
   aria-label="رفتن به ${esc(PLACES[id].fa)}">
   <img src="${PLACES[id].img}" alt="" draggable="false">
   <b>${PLACES[id].icon} ${esc(PLACES[id].fa)}</b><small dir="ltr">${esc(PLACES[id].de)}</small>
  </button>`).join("")}</div>
 </section>`;
}
function openHub(){
 let el=document.getElementById("charHub");
 if(!el){el=document.createElement("div");el.id="charHub";document.body.appendChild(el);}
 el.innerHTML=`<div class="gf-col-backdrop" role="dialog" aria-modal="true" aria-label="حرکت کاراکتر افسر">
 <div class="gf-col wallet-col" dir="rtl">
 <div class="gf-col-top"><b>🚶 کاراکتر افسر v137 · <span dir="ltr">Offizier in Bewegung</span></b>
 <button class="gf-col-x" onclick="CharacterActions.closeHub()" aria-label="بستن">✕</button></div>
 ${hubHtml()}
 <div class="gf-col-actions"><button onclick="CharacterActions.closeHub()">بستن</button></div>
 </div></div>`;
}
function closeHub(){const el=document.getElementById("charHub");if(el)el.innerHTML="";}
function arrive(id){
 current=id;walking=false;
 const p=PLACES[id];
 if(window.ArcadeAudio)ArcadeAudio.ding();
 if(id==="house"&&window.openHouse){closeHub();openHouse();}
 else if(id==="market"&&window.GameWallet){closeHub();GameWallet.open();shoppingScene();}
 else if(id==="shooting"&&window.GameHouse){closeHub();GameHouse.open();GameHouse.act("armory");}
 else if((id==="hbf"||id==="polizei")&&window.openThree3D){closeHub();openThree3D();} /* v119 Hbf/police in 3D city */
 else if(id==="driving"&&window.MiniGames){closeHub();MiniGames.home();}
 showArrival(p);
 return id;
}
function showArrival(p){
 let el=document.getElementById("charArrival");
 if(!el){el=document.createElement("div");el.id="charArrival";document.body.appendChild(el);}
 el.innerHTML=`<div class="char-arrival" dir="rtl" role="status">
 ${figureHtml("char-arrive-fig",p.fa,p.de)}
 <div><b>${p.icon} ${esc(p.arriveFa)}</b><small dir="ltr">${esc(p.arriveDe)}</small></div></div>`;
 clearTimeout(el._t);el._t=setTimeout(()=>{el.innerHTML="";},4200);
}
function travel(id,delayMs){
 if(!PLACES[id]||walking)return false;
 walking=true;
 if(window.GameHouse)GameHouse.close();
 if(window.GameWallet)GameWallet.close();
 const p=PLACES[id];
 /* Walking scene: officer crosses the stage toward the destination. */
 let el=document.getElementById("charWalk");
 if(!el){el=document.createElement("div");el.id="charWalk";document.body.appendChild(el);}
 el.innerHTML=`<div class="char-walk-scene" dir="rtl" role="status" aria-label="${esc(p.walkFa)}">
 <img class="char-walk-bg" src="${p.img}" alt="${esc(p.fa)} · ${esc(p.de)}">
 <div class="char-walk-path" aria-hidden="true"></div>
 ${figureHtml("char-walking","در حال راه رفتن به "+p.fa,"Geht zu: "+p.de)}
 <div class="char-bubble char-walk-bubble">${p.icon} ${esc(p.walkFa)}
 <small dir="ltr">${esc(p.walkDe)}</small></div></div>`;
 const delay=typeof delayMs==="number"?delayMs:1700;
 return new Promise(resolve=>{
  setTimeout(()=>{el.innerHTML="";resolve(arrive(id));},delay);
 });
}
/* Shopping animation: officer at the counter, bag fills with the item. */
function shoppingScene(item){
 let el=document.getElementById("charShop");
 if(!el){el=document.createElement("div");el.id="charShop";document.body.appendChild(el);}
 const nameFa=item?item.fa:"خرید از بازار",nameDe=item?item.de:"Einkauf am Markt";
 el.innerHTML=`<div class="char-shop-scene" dir="rtl" role="status"
 aria-label="کاراکتر در حال خرید ${esc(nameFa)}">
 ${figureHtml("char-shopping","در حال خرید","Beim Einkaufen")}
 ${item&&item.img?`<img class="char-shop-item" src="${item.img}" alt="${esc(nameFa)} · ${esc(nameDe)}">`:""}
 <span class="char-shop-bag" aria-hidden="true">🛍️</span>
 <div class="char-shop-text"><b>🛒 خرید کردی: ${esc(nameFa)}</b>
 <small dir="ltr">Gekauft: ${esc(nameDe)} · کاراکتر آن را در کیسه گذاشت</small></div></div>`;
 clearTimeout(el._t);el._t=setTimeout(()=>{el.innerHTML="";},3600);
}
/* Wrap market purchases so the character visibly shops. */
function wrapBuy(){
 if(!window.GameWallet||window.GameWallet._charWrapped)return false;
 const orig=window.GameWallet.buy;
 window.GameWallet.buy=function(id){
  const item=(window.GameWallet.ITEMS||[]).find(i=>i.id===id)||null;
  const ok=orig(id);
  if(ok){lastBuy=item;current="market";shoppingScene(item);}
  return ok;
 };
 window.GameWallet._charWrapped=true;
 return true;
}
/* Shooting pose figure injected into the range / archery / driving. */
function shootingPoseHtml(mode,recoil){
 const label=mode==="archery"?["حالت کمان‌کشی","Bogenhaltung"]:
  mode==="driving"?["کنار ماشین، آماده رانندگی","Am Auto, bereit zum Fahren"]:
  ["حالت تیراندازی، نشانه روی هدف","Schießhaltung, Ziel im Visier"];
 return `<div class="char-pose char-pose-${mode||"shoot"} ${recoil?"char-recoil":""}"
 aria-hidden="true">${figureHtml("char-pose-fig",label[0],label[1])}
 ${mode==="shoot"?`<span class="char-pose-arm" aria-hidden="true"></span>`:""}
 ${mode==="archery"?`<span class="char-pose-bow" aria-hidden="true"></span>`:""}</div>`;
}
wrapBuy();
window.CharacterActions={travel,openHub,closeHub,hubHtml,figureHtml,shoppingScene,
 shootingPoseHtml,wrapBuy,PLACES,
 state:()=>({current,walking,lastBuy:lastBuy?lastBuy.id:null})};
window.openCharacter=openHub;
})();
