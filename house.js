"use strict";
/* v115 officer house: realistic rooms cropped from the generated luxury
   villa sheet, furniture/decorations bought with fictional game euro
   earned from XP/answers, room upgrades, placement and rest energy. */
(function(){
const KEY="ihk-house-v1";
const ROOMS=[
 {id:"living",fa:"اتاق نشیمن",de:"Wohnzimmer",descFa:"استراحت، تلویزیون و پذیرایی",descDe:"Ruhe, Fernsehen und Gäste"},
 {id:"bedroom",fa:"اتاق خواب",de:"Schlafzimmer",descFa:"خواب و شارژ انرژی روزانه",descDe:"Schlafen und tägliche Energie"},
 {id:"kitchen",fa:"آشپزخانه و غذاخوری",de:"Küche & Esszimmer",descFa:"غذا پختن و انرژی گرفتن",descDe:"Kochen und Energie tanken"},
 {id:"office",fa:"دفتر مطالعه",de:"Home-Office",descFa:"مطالعه IHK و تمرکز",descDe:"IHK lernen und konzentrieren"},
 {id:"garage",fa:"گاراژ",de:"Garage",descFa:"ماشین‌های خریده‌شده از بازار",descDe:"Gekaufte Autos aus dem Markt"},
 {id:"armory",fa:"اتاق اسلحه داخل خانه",de:"Waffenkammer im Haus",img:"assets/shooting-range.webp",descFa:"با همراه وارد شو و اسلحه خریده‌شده را از کمد تمرینی بردار",descDe:"Zusammen eintreten und gekaufte Trainingswaffe auswählen"},
 {id:"range",fa:"اتاق تیراندازی داخل خانه",de:"Schießraum im Haus",img:"assets/shooting-range.webp",descFa:"بعد از انتخاب اسلحه، با همراه وارد شو و فقط به هدف شلیک کن",descDe:"Nach der Waffenauswahl zusammen eintreten und nur auf Ziele schießen"}];
const LEVELS=[
 {n:1,fa:"ساده",de:"Basic",price:0,need:0},
 {n:2,fa:"راحت",de:"Comfort",price:1200,need:100},
 {n:3,fa:"لوکس",de:"Luxury",price:4500,need:400},
 {n:4,fa:"سلطنتی مشکی‌طلایی",de:"Royal Black Gold",price:12000,need:750}];
const FURN=[
 {id:"sofa",room:"living",fa:"مبل چرمی لوکس",de:"Luxus-Ledersofa",img:"assets/house-furn-sofa.webp",price:900,need:50,comfort:5},
 {id:"tv",room:"living",fa:"تلویزیون بزرگ سینمایی",de:"Großer Kino-Fernseher",img:"assets/house-furn-tv.webp",price:1400,need:150,comfort:4},
 {id:"chandelier",room:"living",fa:"لوستر کریستالی طلایی",de:"Goldener Kristall-Kronleuchter",img:"assets/house-furn-chandelier.webp",price:1800,need:300,comfort:6},
 {id:"bed",room:"bedroom",fa:"تخت بزرگ راحت",de:"Großes Komfortbett",img:"assets/house-furn-bed.webp",price:1100,need:100,comfort:10},
 {id:"plant",room:"bedroom",fa:"گلدان و گیاه تزئینی",de:"Dekopflanze im Topf",img:"assets/house-furn-plant.webp",price:250,need:0,comfort:2},
 {id:"dining",room:"kitchen",fa:"میز غذاخوری مرمر",de:"Marmor-Esstisch",img:"assets/house-furn-dining.webp",price:1300,need:150,comfort:5},
 {id:"chair",room:"office",fa:"صندلی مطالعه چرمی",de:"Leder-Bürostuhl",img:"assets/house-furn-chair.webp",price:650,need:50,comfort:4},
 {id:"bookshelf",room:"office",fa:"کتابخانه نورپردازی‌شده",de:"Beleuchtetes Bücherregal",img:"assets/house-furn-bookshelf.webp",price:1000,need:225,comfort:5},
 {id:"bathtub",room:"bedroom",fa:"وان مرمر لوکس",de:"Luxus-Marmorbadewanne",img:"assets/house-furn-bathtub.webp",price:2200,need:500,comfort:8},
 /* v115 visible luxury tiers: lighting, decor and equipment per room.
    Placed items appear inside the room scene; lighting items brighten it. */
 {id:"led-strip",room:"living",cat:"lighting",tier:2,fa:"نورپردازی LED طلایی",de:"Goldene LED-Beleuchtung",img:"assets/house-furn-chandelier.webp",price:700,need:100,comfort:4,pos:[38,74,24]},
 {id:"fireplace",room:"living",cat:"decor",tier:3,fa:"شومینه مرمر مشکی‌طلایی",de:"Schwarz-goldener Marmorkamin",img:"assets/house-living-3.webp",price:2600,need:400,comfort:8,pos:[6,10,26]},
 {id:"aquarium",room:"living",cat:"decor",tier:4,fa:"آکواریوم دیواری سلطنتی",de:"Königliches Wallaquarium",img:"assets/house-living-4.webp",price:5200,need:750,comfort:12,pos:[66,34,28]},
 {id:"projector",room:"living",cat:"equipment",tier:4,fa:"سینمای خانگی و پروژکتور",de:"Heimkino mit Projektor",img:"assets/house-furn-tv.webp",price:4800,need:700,comfort:10,pos:[40,58,24]},
 {id:"gold-mirror",room:"bedroom",cat:"decor",tier:2,fa:"آینه قدی قاب‌طلایی",de:"Goldgerahmter Standspiegel",img:"assets/house-bedroom-2.webp",price:600,need:100,comfort:3,pos:[74,16,18]},
 {id:"smart-light",room:"bedroom",cat:"lighting",tier:3,fa:"نور هوشمند خواب",de:"Smartes Schlaflicht",img:"assets/house-bedroom-3.webp",price:1500,need:300,comfort:6,pos:[8,66,22]},
 {id:"sauna",room:"bedroom",cat:"equipment",tier:4,fa:"سونا و اسپای خصوصی",de:"Private Sauna & Spa",img:"assets/house-furn-bathtub.webp",price:6000,need:750,comfort:14,pos:[62,8,30]},
 {id:"coffee",room:"kitchen",cat:"equipment",tier:2,fa:"دستگاه قهوه حرفه‌ای",de:"Profi-Kaffeemaschine",img:"assets/house-kitchen-2.webp",price:800,need:100,comfort:4,pos:[70,44,20]},
 {id:"smart-kitchen",room:"kitchen",cat:"equipment",tier:3,fa:"آشپزخانه هوشمند مرمر",de:"Smarte Marmorküche",img:"assets/house-kitchen-3.webp",price:2800,need:400,comfort:9,pos:[8,12,28]},
 {id:"pantry",room:"kitchen",cat:"decor",tier:4,fa:"انبار و ویترین سلطنتی",de:"Königliche Speisekammer-Vitrine",img:"assets/house-kitchen-4.webp",price:4500,need:650,comfort:10,pos:[64,10,28]},
 {id:"gaming-desk",room:"office",cat:"equipment",tier:2,fa:"میز مطالعه و مانیتور بزرگ",de:"Schreibtisch mit Großmonitor",img:"assets/house-office-2.webp",price:1200,need:150,comfort:5,pos:[58,30,28]},
 {id:"library-light",room:"office",cat:"lighting",tier:3,fa:"نور کتابخانه طلایی",de:"Goldenes Bibliothekslicht",img:"assets/house-furn-bookshelf.webp",price:1900,need:300,comfort:7,pos:[6,48,24]},
 {id:"focus-pod",room:"office",cat:"equipment",tier:4,fa:"کابین تمرکز و مطالعه سلطنتی",de:"Königliche Fokus-Kabine",img:"assets/house-office-4.webp",price:5000,need:700,comfort:12,pos:[62,8,30]},
 {id:"toolwall",room:"garage",cat:"equipment",tier:2,fa:"دیوار ابزار حرفه‌ای",de:"Profi-Werkzeugwand",img:"assets/house-garage-2.webp",price:900,need:100,comfort:4,pos:[6,52,24]},
 {id:"car-lift",room:"garage",cat:"equipment",tier:3,fa:"بالابر و نور گاراژ لوکس",de:"Hebebühne & Luxus-Garagenlicht",img:"assets/house-garage-3.webp",price:3400,need:450,comfort:9,pos:[60,12,30]},
 {id:"ev-charger",room:"garage",cat:"equipment",tier:4,fa:"شارژر سریع و گاراژ سلطنتی",de:"Schnelllader & Königsgarage",img:"assets/house-garage-4.webp",price:4800,need:700,comfort:11,pos:[8,10,26]},
 {id:"weapon-cabinet",room:"armory",cat:"equipment",tier:2,fa:"کمد امن اسلحه تمرینی مشکی‌طلایی",de:"Schwarz-goldener Trainingswaffenschrank",img:"assets/market-ak-kalashnikov.webp",price:900,need:100,comfort:4,pos:[64,34,28]},
 {id:"armory-light",room:"armory",cat:"lighting",tier:3,fa:"نور امنیتی اتاق اسلحه",de:"Sicherheitslicht der Waffenkammer",img:"assets/house-furn-chandelier.webp",price:1300,need:300,comfort:5,pos:[8,66,22]},
 {id:"range-targets",room:"range",cat:"equipment",tier:2,fa:"هدف‌های متحرک اتاق تیراندازی",de:"Bewegliche Ziele im Schießraum",img:"assets/shooting-range.webp",price:1100,need:150,comfort:5,pos:[62,42,30]},
 {id:"range-acoustic",room:"range",cat:"decor",tier:4,fa:"دیوار آکوستیک سلطنتی اتاق تیراندازی",de:"Königliche Akustikwand des Schießraums",img:"assets/house-living-4.webp",price:3600,need:650,comfort:9,pos:[6,12,26]}];
const CATS={furniture:{fa:"مبلمان",de:"Möbel"},lighting:{fa:"نورپردازی",de:"Beleuchtung"},
 decor:{fa:"دکور",de:"Deko"},equipment:{fa:"تجهیزات",de:"Ausstattung"}};
function furnTier(f){return f.tier||(f.need>=500?4:f.need>=225?3:f.need>=50?2:1);}
function furnCat(f){return CATS[f.cat]||CATS.furniture;}
const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
let h=null;try{h=JSON.parse(localStorage.getItem(KEY)||"null");}catch(e){}
if(!h||h.version!==1)h={version:1,levels:{living:1,bedroom:1,kitchen:1,office:1,garage:1},owned:[],placed:{},lastRestDay:"",selected:"living",action:"stand",qIndex:0,qDone:{},meals:0};
ROOMS.forEach(r=>{h.levels[r.id]=Math.max(1,Math.min(4,h.levels[r.id]||1));h.placed[r.id]=Array.isArray(h.placed[r.id])?h.placed[r.id]:[];});
h.owned=Array.isArray(h.owned)?h.owned:[];h.action=h.action||"stand";h.qIndex=h.qIndex||0;h.qDone=h.qDone||{};h.meals=h.meals||0;
h.weapon=typeof h.weapon==="number"?h.weapon:0;h.range=h.range&&typeof h.range==="object"?h.range:{score:0,hits:0,shots:0,best:0,rewardDay:""};
h.rangeSession=null;
function save(){try{localStorage.setItem(KEY,JSON.stringify(h));}catch(e){}
 try{if(window.UnifiedSave)UnifiedSave.snapshot(false);}catch(e){}}
save();
function xp(){return window.CourseXP?window.CourseXP.state().total:0;}
function balance(){return window.GameWallet?window.GameWallet.balance():0;}
function fmt(n){return window.GameWallet?window.GameWallet.fmt(n):n+" €";}
function room(id){return ROOMS.find(r=>r.id===id)||ROOMS[0];}
function furn(id){return FURN.find(f=>f.id===id)||null;}
function comfort(){return FURN.filter(f=>h.owned.includes(f.id)).reduce((a,f)=>a+f.comfort,0)+
 ROOMS.reduce((a,r)=>a+(h.levels[r.id]-1)*5,0);}
function houseLevel(){return Math.round(ROOMS.reduce((a,r)=>a+h.levels[r.id],0)/ROOMS.length*10)/10;}
/* v115 luxury score: room tiers + placed/owned equipment + comfort.
   Answering questions earns XP/money, which unlocks and buys the tiers. */
function luxuryScore(){return ROOMS.reduce((a,r)=>a+(h.levels[r.id]-1)*25,0)+comfort()*2+h.owned.length*6;}
const LUX_TIERS=[{n:1,fa:"ساده",de:"Basic",at:0},{n:2,fa:"راحت",de:"Comfort",at:60},
 {n:3,fa:"لوکس",de:"Luxury",at:160},{n:4,fa:"سلطنتی مشکی‌طلایی",de:"Royal Black Gold",at:300}];
function luxuryTier(){const s=luxuryScore();let cur=LUX_TIERS[0];
 LUX_TIERS.forEach(t=>{if(s>=t.at)cur=t;});
 const next=LUX_TIERS.find(t=>t.at>s)||null;
 return{score:s,cur,next,pct:next?Math.min(100,Math.round((s-cur.at)/(next.at-cur.at)*100)):100};}
function luxuryHtml(){
 const l=luxuryTier();
 return `<section class="house-luxury" dir="rtl" aria-label="سطح لوکس خانه">
 <b>🏰 سطح لوکس خانه: ${l.cur.fa} · <span dir="ltr">${l.cur.de}</span></b>
 <span>امتیاز لوکس ${l.score} · آسایش ${comfort()} · وسایل ${h.owned.length}/${FURN.length}</span>
 <div class="bar" role="progressbar" aria-valuenow="${l.pct}" aria-valuemin="0" aria-valuemax="100"><i style="width:${l.pct}%"></i></div>
 <small>${l.next?`تا سطح ${l.next.fa} (${l.next.de})، ${l.next.at-l.score} امتیاز دیگر: سؤال جواب بده، XP و پول بگیر، وسیله بخر و اتاق ارتقا بده.`
 :"خانه سلطنتی کامل است! Fantastisch! 👑"}</small></section>`;
}
function toast(fa,de,ok){
 let el=document.getElementById("fbAllToast");
 if(!el){el=document.createElement("div");el.id="fbAllToast";document.body.appendChild(el);}
 el.innerHTML=`<div class="fb-toast ${ok?"ok":"bad"}" dir="rtl"><span class="fb-toast-icon">🏠</span>
 <span dir="ltr">${esc(de||"")}</span><b>${esc(fa)}</b>
 <small>موجودی پول بازی: ${fmt(balance())} · پول خیالی داخل بازی</small></div>`;
 clearTimeout(el._t);el._t=setTimeout(()=>{el.innerHTML="";},3400);
}
function photo(img,fa,de,cls){
 return `<span class="shop-photo house-photo ${cls||""}" role="img" aria-label="${esc(fa)} · ${esc(de)}"
 title="بکش یا سوایپ کن تا بچرخد · Ziehen zum Drehen"
 onpointerdown="GameWallet.rotateStart(event,this)" onpointermove="GameWallet.rotateMove(event,this)"
 onpointerup="GameWallet.rotateEnd(event,this)" onpointercancel="GameWallet.rotateEnd(event,this)">
 <img src="${img}" alt="${esc(fa)} · ${esc(de)}" draggable="false" loading="lazy">
 <span class="shop-shine" aria-hidden="true"></span><span class="shop-360" dir="ltr">360°</span></span>`;
}
function select(id){h.selected=room(id).id;h.action="walk";save();open();setTimeout(()=>{if(h.action==="walk"){h.action="stand";save();const c=document.querySelector(".house-char");if(c){c.className=c.className.replace("act-walk","act-stand");const b=document.querySelector(".house-bubble");if(b)b.innerHTML=actionText().fa+"<small dir=\"ltr\">"+actionText().de+"</small>";}}},1600);}
function upgrade(id){
 const r=room(id),cur=h.levels[r.id];
 if(cur>=4){toast("این اتاق در بالاترین سطح است","Maximalstufe",false);return false;}
 const next=LEVELS[cur];
 if(xp()<next.need){toast(`برای سطح ${next.n}، ${next.need} XP لازم است؛ الان ${xp()} XP داری`,`${next.need} XP nötig`,false);return false;}
 if(!window.GameWallet||!GameWallet.spend(next.price,`ارتقای ${r.fa} به سطح ${next.n}`,`${r.de} Stufe ${next.n}`)){
  toast(`پول بازی کافی نیست؛ ${fmt(next.price)} لازم است، موجودی ${fmt(balance())}. سؤال جواب بده و XP بگیر.`,"Nicht genug Spielgeld",false);return false;}
 h.levels[r.id]=next.n;save();
 if(window.ArcadeAudio){ArcadeAudio.ding();ArcadeAudio.applauseCheer();}
 toast(`${r.fa} به سطح ${next.n} ${next.fa} ارتقا یافت!`,`${r.de} Stufe ${next.n} ${next.de}`,true);
 open();return true;
}
function buyFurn(id){
 const f=furn(id);if(!f)return false;
 if(h.owned.includes(id))return togglePlace(id);
 if(xp()<f.need){toast(`برای ${f.fa}، ${f.need} XP لازم است؛ الان ${xp()} XP داری`,`${f.need} XP nötig`,false);return false;}
 if(!window.GameWallet||!GameWallet.spend(f.price,`خرید ${f.fa} برای خانه`,`Kauf ${f.de}`)){
  toast(`پول بازی کافی نیست؛ ${fmt(f.price)} لازم است، موجودی ${fmt(balance())}. با جواب درست و XP پول بگیر.`,"Nicht genug Spielgeld",false);return false;}
 h.owned.push(id);
 if(!h.placed[f.room].includes(id))h.placed[f.room].push(id);
 h.selected=f.room;save();
 if(window.ArcadeAudio){ArcadeAudio.ding();ArcadeAudio.applauseCheer();}
 toast(`${f.fa} خریده و در ${room(f.room).fa} گذاشته شد! آسایش +${f.comfort}`,`${f.de} gekauft`,true);
 open();return true;
}
function togglePlace(id){
 const f=furn(id);if(!f||!h.owned.includes(id))return false;
 const list=h.placed[f.room],i=list.indexOf(id);
 if(i>=0)list.splice(i,1);else list.push(id);
 h.selected=f.room;save();open();return true;
}
function berlinDay(){
 try{return new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Berlin",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());}
 catch(e){return new Date().toISOString().slice(0,10);}
}
function rest(dayKey){
 const day=dayKey||berlinDay();
 if(h.lastRestDay===day){toast("استراحت خانه امروز را گرفته‌ای؛ فردا دوباره","Heute schon zu Hause geruht",false);return 0;}
 h.lastRestDay=day;save();
 const amount=Math.min(100,40+h.levels.bedroom*10+comfort());
 const given=window.GameWallet?GameWallet.addEnergy(amount,"استراحت در خانه","Ruhe zu Hause",true):0;
 toast(`در خانه استراحت کردی؛ انرژی +${given} (آسایش خانه ${comfort()})`,`Energie +${given}`,true);
 open();return given;
}

const ACTIONS={
 stand:{fa:"در خانه ایستاده‌ای و آماده‌ای",de:"Du stehst zu Hause bereit"},
 walk:{fa:"داری در خانه راه می‌روی…",de:"Du gehst durchs Haus…"},
 sleep:{fa:"روی تخت دراز کشیدی و می‌خوابی؛ انرژی شارژ می‌شود",de:"Du liegst im Bett und schläfst; Energie lädt"},
 study:{fa:"پشت میز کامپیوتر نشستی و برای IHK درس می‌خوانی",de:"Du sitzt am Computer und lernst für die IHK"},
 sofa:{fa:"روی مبل نشستی و استراحت می‌کنی",de:"Du sitzt auf dem Sofa und ruhst dich aus"},
 eat:{fa:"سر میز غذا می‌خوری و نوشیدنی می‌نوشی؛ انرژی می‌گیری",de:"Du isst und trinkst am Tisch; Energie steigt"},
 car:{fa:"کنار ماشینت در گاراژ هستی؛ برای رانندگی آماده‌ای",de:"Du bist bei deinem Auto in der Garage"},
 armory:{fa:"با همراه وارد اتاق اسلحه داخل خانه شدی؛ اسلحه خریده‌شده را انتخاب کن",de:"Zusammen in der Waffenkammer im Haus; gekaufte Waffe auswählen"},
 range:{fa:"با همراه وارد اتاق تیراندازی داخل خانه شدی؛ فقط به هدف شلیک کن",de:"Zusammen im Schießraum im Haus; nur auf das Ziel schießen"}};
const STUDY_Q=[
 {de:"Was gilt bei §127 StPO (vorläufige Festnahme)?",fa:"در §127 StPO بازداشت موقت چه شرطی دارد؟",opts:[["Frische Tat + Fluchtgefahr oder Identität nicht feststellbar","جرم تازه + خطر فرار یا هویت نامشخص"],["Jeder Verdacht reicht immer","هر شکی همیشه کافی است"],["Nur mit Waffe erlaubt","فقط با اسلحه مجاز است"]],ok:0,whyFa:"§127: جرم تازه در حال انجام/بلافاصله بعد + خطر فرار یا هویت نامشخص.",whyDe:"Frische Tat plus Fluchtgefahr oder Identität unbekannt."},
 {de:"Was ist Notwehr (§32 StGB)?",fa:"دفاع مشروع §32 چیست؟",opts:[["Rache nach der Tat","انتقام بعد از حادثه"],["Abwehr eines gegenwärtigen rechtswidrigen Angriffs","دفع حمله فعلی و غیرقانونی"],["Jede Gewalt gegen Diebe","هر خشونتی علیه دزد"]],ok:0+1,whyFa:"دفاع فقط برابر حمله فعلی و غیرقانونی و متناسب.",whyDe:"Nur gegen gegenwärtigen rechtswidrigen Angriff, verhältnismäßig."},
 {de:"Erster Schritt bei Gefahr für Menschen?",fa:"اولین قدم هنگام خطر برای انسان‌ها؟",opts:[["Menschen schützen, Abstand, Hilfe rufen","حفاظت از مردم، فاصله، کمک خواستن"],["Zuerst filmen","اول فیلم گرفتن"],["Sofort zuschlagen","فوری زدن"]],ok:0,whyFa:"خطر ← مردم ← فاصله ← آرام‌سازی ← کمک ← گزارش.",whyDe:"Gefahr, Menschen, Abstand, deeskalieren, Hilfe, dokumentieren."},
 {de:"Darf ein Sicherheitsmitarbeiter Taschen mit Gewalt durchsuchen?",fa:"آیا مأمور امنیت می‌تواند کیف را با زور بگردد؟",opts:[["Ja, immer","بله همیشه"],["Nein, nur freiwillig oder Polizei","نه، فقط داوطلبانه یا پلیس"],["Ja, bei Jugendlichen","بله برای نوجوان"]],ok:1,whyFa:"جست‌وجوی اجباری حق پلیس است؛ فقط رضایت داوطلبانه.",whyDe:"Zwangsdurchsuchung ist Polizeirecht; nur freiwillig."},
 {de:"Was bedeutet Hausrecht?",fa:"Hausrecht یعنی چه؟",opts:[["Recht des Eigentümers, Zutritt zu regeln und Störer zu verweisen","حق مالک برای تنظیم ورود و بیرون‌کردن مزاحم"],["Recht auf Festnahme ohne Grund","بازداشت بدون دلیل"],["Recht auf Durchsuchung","حق جست‌وجو"]],ok:0,whyFa:"حق خانه: مالک/نماینده او ورود را تنظیم و مزاحم را اخراج می‌کند.",whyDe:"Eigentümer regelt Zutritt und verweist Störer."},
 {de:"Notrufnummer in Deutschland?",fa:"شماره اضطراری آلمان؟",opts:[["110 Polizei, 112 Feuerwehr/Rettung","۱۱۰ پلیس، ۱۱۲ آتش‌نشانی/امداد"],["999 für alles","۹۹۹ برای همه"],["Nur die Firma anrufen","فقط شرکت"]],ok:0,whyFa:"پلیس ۱۱۰، آتش‌نشانی و امداد ۱۱۲.",whyDe:"Polizei 110, Feuerwehr/Rettungsdienst 112."},
 {de:"Ein Gast ist aggressiv. Beste erste Reaktion?",fa:"مهمان پرخاشگر است؛ بهترین واکنش اول؟",opts:[["Ruhig Abstand halten, deeskalieren, Hilfe holen","آرام فاصله بگیر، تنش‌زدایی کن، کمک بخواه"],["Laut zurückschreien","بلندتر داد بزن"],["Sofort festhalten","فوری نگهش دار"]],ok:0,whyFa:"رفتار حرفه‌ای: فاصله، آرامش، تنش‌زدایی، کمک و گزارش.",whyDe:"Abstand, Ruhe, Deeskalation, Hilfe, Bericht."},
 {de:"Was gehört in einen Sicherheitsbericht?",fa:"در گزارش امنیتی چه باید باشد؟",opts:[["Wer, was, wann, wo, Maßnahmen","چه کسی، چه، کی، کجا، اقدام‌ها"],["Nur Meinungen","فقط نظر شخصی"],["Gar nichts Schriftliches","هیچ چیز کتبی"]],ok:0,whyFa:"گزارش: چه کسی/چه/کی/کجا/اقدام و نتیجه.",whyDe:"Wer, was, wann, wo, Maßnahmen, Ergebnis."},
 {de:"Brutto 119 €, MwSt 19%. Netto?",fa:"برتو ۱۱۹ یورو، مالیات ۱۹٪؛ نتو چقدر؟",opts:[["100 €","۱۰۰ یورو"],["119 €","۱۱۹ یورو"],["90 €","۹۰ یورو"]],ok:0,whyFa:"Netto = Brutto ÷ 1,19 = 100 €.",whyDe:"Netto = Brutto / 1,19 = 100 €."},
 {de:"Fluchtweg ist blockiert. Was tun?",fa:"راه فرار بسته شده؛ چه کار می‌کنی؟",opts:[["Freimachen/eskalieren, sichern, dokumentieren","باز کن/ارجاع بده، امن کن، ثبت کن"],["Ignorieren","نادیده بگیر"],["Nur ein Foto machen","فقط عکس بگیر"]],ok:0,whyFa:"راه فرار باید آزاد باشد: باز کردن، ارجاع، تأمین مسیر جایگزین و ثبت.",whyDe:"Fluchtweg freimachen, eskalieren, sichern, dokumentieren."},
 {de:"Kunde beschwert sich laut. Professionell ist:",fa:"مشتری بلند شکایت می‌کند؛ رفتار حرفه‌ای؟",opts:[["Zuhören, Verständnis zeigen, Lösung anbieten","گوش بده، همدلی کن، راه‌حل بده"],["Kollegen sofort verurteilen","همکار را فوری محکوم کن"],["Weggehen ohne Wort","بدون حرف برو"]],ok:0,whyFa:"گفت‌وگوی مشتری: گوش دادن، همدلی بدون پذیرش تقصیر، راه‌حل.",whyDe:"Zuhören, Empathie ohne Schuldanerkenntnis, Lösung."},
 {de:"EMA plus Interventionsdienst bedeutet:",fa:"EMA به‌همراه خدمت مداخله یعنی؟",opts:[["Alarm melden und vor Ort eingreifen","اعلام هشدار و مداخله در محل"],["Nur Kamera ohne Reaktion","فقط دوربین بدون واکنش"],["Nur ein Schild","فقط یک تابلو"]],ok:0,whyFa:"ترکیب مکانیک + EMA + مداخله، حفاظت کامل‌تر می‌دهد.",whyDe:"Mechanik + EMA + Intervention = besserer Schutz."}];
function officerImg(){
 const prof=window.ProfileAvatar?ProfileAvatar.state():null;
 const stage=window.ProfileAvatar?ProfileAvatar.stageFor(prof?prof.li:0):0;
 return {src:"assets/officer-couple-avatar.webp",companion:"assets/companion-avatar.webp",rank:prof?prof.level.name:"Praktikant",
  rankFa:prof?prof.level.fa:"کارآموز",outfit:prof?prof.level.outfitFa:""};
}
function actionText(){return ACTIONS[h.action]||ACTIONS.stand;}
function act(kind){
 const map={sleep:"bedroom",study:"office",sofa:"living",eat:"kitchen",car:"garage",armory:"armory",range:"range"};
 if(map[kind])h.selected=map[kind];
 h.action=kind;save();
 let extra="";
 if(kind==="sleep"){const g=rest();extra=g?` انرژی +${g}`:" (استراحت امروز گرفته شده)";}
 if(kind==="eat"){
  const today=berlinDay();h.meals=(h.meals||0)+1;save();
  const g=window.GameWallet?GameWallet.addEnergy(25,"غذا و نوشیدنی در خانه","Essen zu Hause",true):0;
  extra=` انرژی +${g}`;}
 if(window.ArcadeAudio)ArcadeAudio.ding();
 open();
 const b=document.querySelector(".house-bubble");
 if(b&&extra)b.innerHTML=esc(actionText().fa+extra)+`<small dir="ltr">${esc(actionText().de)}</small>`;
 return kind;
}
function studyAnswer(i){
 const idx=h.qIndex%STUDY_Q.length,q=STUDY_Q[idx],ok=i===q.ok;
 h.qRewarded=h.qRewarded||{};
 if(ok&&h.qRewarded[idx]){h.action="study";save();open();
  toast("جایزه این سؤال را قبلاً گرفتی؛ سؤال بعدی را جواب بده","Belohnung schon erhalten",false);return true;}
 const r=window.fbAll?fbAll("house-study",ok,q.whyFa,{de:q.de},false,"مطالعه در خانه"):null;
 if(ok)h.qRewarded[idx]=1;
 h.qDone[idx]=ok?"ok":"wrong";h.action="study";save();open();
 if(ok)toast(`جواب درست! +${r&&r.courseXp?r.courseXp:10} XP و پول بازی گرفتی؛ برای خانه لوکس خرج کن`,
  "Richtig! XP und Spielgeld erhalten",true);
 return ok;
}
function nextQuestion(){h.qIndex=(h.qIndex+1)%STUDY_Q.length;h.action="study";save();open();}
function sceneHtml(r,lvl){
 const o=officerImg(),a=h.action||"stand";
 const hotspots={
  living:[["sofa","🛋️ روی مبل بنشین","Aufs Sofa setzen","left:8%;bottom:16%"],["eat","🍽️ برو آشپزخانه غذا بخور","In die Küche essen","right:6%;top:12%"]],
  bedroom:[["sleep","🛏️ روی تخت دراز بکش و بخواب","Ins Bett legen und schlafen","left:10%;bottom:18%"]],
  kitchen:[["eat","🍽️ غذا بخور و نوشیدنی بنوش","Essen und trinken","left:12%;bottom:16%"]],
  office:[["study","💻 پشت کامپیوتر بنشین و درس بخوان","Am Computer lernen","left:10%;bottom:16%"]],
  garage:[["car","🚗 کنار ماشین بایست","Zum Auto gehen","left:10%;bottom:16%"]],
  armory:[["armory","🎯 اسلحه خریده‌شده را انتخاب کن","Gekaufte Waffe auswählen","left:8%;bottom:16%"],["range","🚪 ورود به اتاق تیراندازی","In den Schießraum","right:6%;top:12%"]],
  range:[["armory","🔙 برگشت به اتاق اسلحه","Zurück zur Waffenkammer","right:6%;top:12%"]]}[r.id]||[];
 const car=window.GameWallet?GameWallet.state().equipped.car:null;
 const carItem=car&&window.GameWallet?GameWallet.ITEMS.find(i=>i.id===car):null;
 const placedHere=FURN.filter(f=>h.placed[r.id].includes(f.id));
 const lightCount=placedHere.filter(f=>f.cat==="lighting").length;
 const glow=Math.min(0.55,0.12+(lvl-1)*0.10+lightCount*0.16);
 return `<div class="house-scene tier-${lvl}" role="group" aria-label="حضور در ${esc(r.fa)} · Anwesenheit im Raum">
 <span class="house-glow" style="opacity:${glow.toFixed(2)}" aria-hidden="true"></span>
 ${placedHere.map((f,i)=>{const slots=[[2,64],[72,64],[2,34],[72,34],[2,6],[72,6],[37,72],[37,6]];const pos=slots[i%slots.length];
  return `<figure class="house-decor tier-${furnTier(f)}" style="left:${pos[0]}%;bottom:${pos[1]}%;width:26%">
  <img src="${f.img}" alt="${esc(f.fa)} · ${esc(f.de)}" draggable="false">
  <button type="button" class="house-decor-remove" onclick="GameHouse.togglePlace('${f.id}')" aria-label="برداشتن ${esc(f.fa)} · Entfernen">✕ بردار</button>
  <figcaption>${esc(f.fa)}<small dir="ltr">${esc(f.de)} · Stufe ${furnTier(f)}</small></figcaption></figure>`;}).join("")}
 <span class="house-tier-badge">${LEVELS[lvl-1].fa} · <span dir="ltr">${LEVELS[lvl-1].de} · Stufe ${lvl}</span></span>
 <img class="house-scene-bg" src="${r.img||`assets/house-${r.id}-${lvl}.webp`}" alt="${esc(r.fa)} · ${esc(r.de)}" draggable="false">
 ${r.id==="garage"&&carItem?`<img class="house-scene-car" src="${carItem.img}" alt="${esc(carItem.fa)}">`:""}
 <figure class="house-char couple-house-char act-${a}" aria-label="افسر و همراه همیشه کنار هم در خانه · ${esc(o.rankFa)}">
  <span class="couple-pair"><img src="${o.src}" alt="افسر عضلانی با پیراهن مشکی، جلیقه و نشان" draggable="false"><img src="${o.companion}" alt="همراه با موهای دم‌اسبی و یونیفرم مشکی حرفه‌ای" draggable="false"></span>
  <figcaption><span dir="ltr">${esc(o.rank)}</span> · ${esc(o.rankFa)} · همیشه با هم<small>${esc(o.outfit)}</small></figcaption>
  ${a==="sleep"?`<span class="house-zzz" aria-hidden="true">Z z z</span>`:""}
  ${a==="study"?`<span class="house-screen" aria-hidden="true">IHK 💻</span>`:""}
  ${a==="eat"?`<span class="house-food" aria-hidden="true">🍽️🥤</span>`:""}
 </figure>
 <div class="house-bubble" role="status">${esc(actionText().fa)}<small dir="ltr">${esc(actionText().de)}</small></div>
 ${hotspots.map(x=>`<button class="house-hotspot" style="${x[3]}" onclick="GameHouse.act('${x[0]}')">${x[1]}<small dir="ltr">${x[2]}</small></button>`).join("")}
 </div>
 <div class="wallet-actions house-act-row">
  <button class="gf-col-btn" onclick="GameHouse.act('sleep')">🛏️ خواب · Schlafen</button>
  <button class="gf-col-btn" onclick="GameHouse.act('study')">💻 مطالعه · Lernen</button>
  <button class="gf-col-btn" onclick="GameHouse.act('sofa')">🛋️ مبل · Sofa</button>
  <button class="gf-col-btn" onclick="GameHouse.act('eat')">🍽️ غذا · Essen</button>
  <button class="gf-col-btn" onclick="GameHouse.act('car')">🚗 گاراژ · Garage</button>
  <button class="gf-col-btn" onclick="GameHouse.act('armory')">🎯 اتاق اسلحه خانه · Waffenkammer</button>
  <button class="gf-col-btn" onclick="GameHouse.act('range')">🔫 اتاق تیراندازی خانه · Schießraum</button>
  <button class="gf-col-btn" onclick="CharacterActions.travel('market')">🚶🛒 راه برو به بازار · Zum Markt gehen</button>
  <button class="gf-col-btn" onclick="CharacterActions.travel('shooting')">🚶🎯 راه برو به بازی هدف اختیاری · Zum optionales Zielspiel gehen</button>
  <button class="gf-col-btn" onclick="CharacterActions.travel('driving')">🚶🚗 راه برو به رانندگی · Zum Fahren gehen</button>
 </div>
 ${a==="study"?studyHtml():""}
 ${r.id==="armory"?armoryHtml():""}
 ${r.id==="range"?rangeHtml():""}
 ${a==="car"?`<div class="wallet-actions"><button class="gf-col-practice" onclick="GameHouse.close();openMiniGames()">🚗 رانندگی با ماشین · Fahren</button>
 <button class="gf-col-btn" onclick="GameHouse.close();GameWallet.open('cars')">خرید ماشین · Auto kaufen</button></div>`:""}`;
}

/* v115 in-house weapon room + shooting room. Shared ownership with the
   3D armory (ihk-3d-range-v79) and market AK collection. Optional fun,
   targets only, fictional money, no real licence / IHK core progression. */
const WEAPONS=[
 {id:"pistol",fa:"کلت تمرینی",de:"Trainingspistole",img:"assets/shooting-range.webp",price:0,cap:7,auto:false},
 {id:"ak",fa:"کلاشینکف AK کلکسیونی",de:"AK Kalaschnikow Sammlung",img:"assets/market-ak-kalashnikov.webp",price:12000,need:750,cap:30,auto:true},
 {id:"scoped",fa:"تفنگ دوربین‌دار تمرینی",de:"Trainingsgewehr mit Zielfernrohr",img:"assets/shooting-range.webp",price:7000,cap:5,auto:false}];
function rangeSave(){let d={own:[0],gun:0,best:0,money:500,energy:85};
 try{const p=JSON.parse(localStorage.getItem("ihk-3d-range-v79")||"null");
  if(p){d.own=Array.isArray(p.own)?p.own:[0];d.gun=p.gun||0;d.best=p.best||0;
   if(typeof p.money==="number")d.money=p.money;if(typeof p.energy==="number")d.energy=p.energy;}}catch(e){}
 if(!d.own.includes(0))d.own.push(0);return d;}
function saveRangeSave(d){try{localStorage.setItem("ihk-3d-range-v79",JSON.stringify(d));}catch(e){}
 try{if(window.UnifiedSave)UnifiedSave.snapshot(false);}catch(e){}}
function ownsWeapon(i){if(i===0)return true;
 if(i===1&&window.GameWallet&&GameWallet.state().owned.includes("collection-ak-kalashnikov"))return true;
 return rangeSave().own.includes(i);}
function selectedWeapon(){const d=rangeSave();let i=typeof h.weapon==="number"?h.weapon:d.gun;
 if(!ownsWeapon(i))i=ownsWeapon(d.gun)?d.gun:0;h.weapon=i;return i;}
function selectWeapon(i){
 if(!WEAPONS[i])return false;
 if(!ownsWeapon(i)){toast("این اسلحه را هنوز نخریده‌ای؛ اول از بازار/اتاق اسلحه بخر","Waffe noch nicht gekauft",false);return false;}
 h.weapon=i;h.selected="armory";h.action="armory";
 const d=rangeSave();d.gun=i;saveRangeSave(d);save();
 if(window.ArcadeAudio)ArcadeAudio.ding();
 toast(`با همراه ${WEAPONS[i].fa} را برداشتی؛ حالا وارد اتاق تیراندازی شو`,`${WEAPONS[i].de} ausgewählt`,true);
 open();return true;}
function buyWeapon(i){
 const w=WEAPONS[i];if(!w||ownsWeapon(i))return selectWeapon(i);
 if(i===1){toast("AK کلکسیونی در بازار است: ۷۵۰ XP و ۱۲٬۰۰۰ €","AK im Markt: 750 XP, 12.000 €",false);
  if(window.GameWallet)GameWallet.open("collection");return false;}
 if(!window.GameWallet||!GameWallet.spend(w.price,"خرید "+w.fa+" برای اتاق اسلحه خانه",w.de+" gekauft")){
  toast(`پول بازی کافی نیست؛ ${fmt(w.price)} لازم است`,"Nicht genug Spielgeld",false);return false;}
 const d=rangeSave();if(!d.own.includes(i))d.own.push(i);d.gun=i;saveRangeSave(d);
 return selectWeapon(i);}
function enterRange(){
 const i=selectedWeapon();h.selected="range";h.action="range";
 h.rangeSession={weapon:i,ammo:WEAPONS[i].cap,mags:3,score:0,hits:0,shots:0,
  tx:20+Math.random()*60,ty:22+Math.random()*36,flash:false,shell:false,marker:null,done:false};
 save();open();
 toast("با همراه وارد اتاق تیراندازی داخل خانه شدی؛ نشانه را روی هدف بکش و کلیک کن","Zusammen im Schießraum im Haus; zielen und klicken",true);
 return true;}
function armoryHtml(){
 const sel=selectedWeapon();
 return `<section class="house-armory" dir="rtl" aria-label="اتاق اسلحه داخل خانه">
 ${window.Participants?window.Participants.coupleHtml("اتاق اسلحه داخل خانه","Waffenkammer im Haus",true):""}
 <h4>🎯 اتاق اسلحه داخل خانه · <span dir="ltr">Waffenkammer im Haus</span></h4>
 <p>مرد و زن با هم وارد شدید. اسلحه‌ای را که خریده‌ای از کمد تمرینی بردار؛ بعد دکمه ورود به اتاق تیراندازی را بزن. فقط سرگرمی اختیاری و هدف دایره‌ای؛ مجوز واقعی نیست.</p>
 <p dir="ltr">Zusammen eingetreten. Gekaufte Trainingswaffe auswählen, dann in den Schießraum im Haus gehen. Nur optionale Ziele, keine echte Erlaubnis.</p>
 <div class="house-weapon-grid">${WEAPONS.map((w,i)=>{const own=ownsWeapon(i),on=sel===i;
  return `<article class="house-weapon ${on?"on":""} ${own?"owned":"locked"}">
   ${photo(w.img,w.fa,w.de,"house-weapon-photo")}
   <b>${esc(w.fa)}</b><span dir="ltr">${esc(w.de)}</span>
   <small>${w.cap} تیر · Schuss${w.auto?" · خودکار · Automatik":""}${w.need?" · نیاز "+w.need+" XP":""}</small>
   <small>${own?(on?"✅ در دست تو و همراهت آماده است":"خریده‌شده · در کمد خانه است"):"هنوز نخریده‌ای · "+fmt(w.price)}</small>
   <button onclick="GameHouse.${own?"selectWeapon":"buyWeapon"}(${i})" ${on?"disabled":""}>${on?"انتخاب شده":own?"بردار و انتخاب کن":i===1?"خرید از بازار کلکسیون":"بخر و در کمد خانه بگذار"}</button>
  </article>`;}).join("")}</div>
 <button class="gf-col-practice house-enter-range" onclick="GameHouse.enterRange()">🚪 با همراه وارد اتاق تیراندازی داخل خانه شو · <span dir="ltr">Zusammen in den Schießraum</span></button>
 </section>`;}
function rangeHtml(){
 const i=selectedWeapon(),w=WEAPONS[i],s=h.rangeSession;
 if(!s||s.weapon!==i)return `<section class="house-range" dir="rtl" aria-label="اتاق تیراندازی داخل خانه">
  ${window.Participants?window.Participants.coupleHtml("اتاق تیراندازی داخل خانه","Schießraum im Haus",true):""}
  <h4>🔫 اتاق تیراندازی داخل خانه · <span dir="ltr">Schießraum im Haus</span></h4>
  <p>اسلحه انتخاب‌شده: <b>${esc(w.fa)}</b> · <span dir="ltr">${esc(w.de)}</span>. با همراه وارد شو و شلیک را شروع کن.</p>
  <button class="gf-col-practice" onclick="GameHouse.enterRange()">▶ شروع تیراندازی با هم · Zusammen schießen</button>
  <button class="gf-col-btn" onclick="GameHouse.act('armory')">🔙 برگشت به اتاق اسلحه · Waffenkammer</button></section>`;
 return `<section class="house-range" dir="rtl" aria-label="اتاق تیراندازی داخل خانه">
 ${window.Participants?window.Participants.coupleHtml("اتاق تیراندازی داخل خانه","Schießraum im Haus",true):""}
 <h4>🔫 اتاق تیراندازی داخل خانه · <span dir="ltr">Schießraum im Haus</span></h4>
 <p><b>${esc(w.fa)}</b> · <span dir="ltr">${esc(w.de)}</span> · تیر ${s.ammo}/${w.cap} · خشاب یدک ${s.mags} ·
 اصابت ${s.hits}/${s.shots} · امتیاز ${s.score} · بهترین خانه ${h.range.best||0}</p>
 <p>نشانه را روی هدف بکش؛ کلیک/لمس دقیقاً همان نقطه شلیک می‌کند. همراه کنارت ایستاده و تشویق می‌کند. فقط هدف، بدون آدم.</p>
 <p dir="ltr">Zielen ziehen; Klicken/Tippen schießt genau dorthin. Partnerin steht neben dir. Nur Ziele, keine Menschen.</p>
 <div class="house-range-stage ${s.flash?"flash":""}" dir="ltr" role="application" aria-label="هدف اتاق تیراندازی خانه"
  onpointerdown="GameHouse.rangeAim(event,this)" onpointermove="GameHouse.rangeAim(event,this)" onpointerup="GameHouse.rangeShoot(event,this)">
  <img src="assets/shooting-range.webp" alt="" draggable="false">
  <span class="house-range-target" style="left:${s.tx}%;top:${s.ty}%"><i></i></span>
  <span class="house-range-cross" style="left:${s.ax==null?50:s.ax}%;top:${s.ay==null?42:s.ay}%"></span>
  <span class="house-range-weapon weapon-${w.id}" aria-hidden="true"><i></i>${s.flash?'<b class="house-range-flash"></b>':""}</span>
  ${s.shell?'<span class="house-range-shell" aria-hidden="true"></span>':""}
  ${s.marker?`<span class="house-range-marker" style="left:${s.marker.x}%;top:${s.marker.y}%">+${s.marker.points}</span>`:""}
  <span class="house-range-couple"><img src="assets/officer-couple-avatar.webp" alt="افسر"><img src="assets/companion-avatar.webp" alt="همراه"></span>
 </div>
 <div class="wallet-actions">
  <button class="gf-col-practice" onclick="GameHouse.rangeReload()">🔄 تعویض خشاب · Nachladen</button>
  <button class="gf-col-btn" onclick="GameHouse.finishRange()">🏁 پایان و جایزه · Beenden</button>
  <button class="gf-col-btn" onclick="GameHouse.act('armory')">🔙 اتاق اسلحه · Waffenkammer</button>
 </div></section>`;}
function rangeAim(ev,el){
 const s=h.rangeSession;if(!s||s.done)return;
 const r=el.getBoundingClientRect();
 s.ax=Math.max(0,Math.min(100,(ev.clientX-r.left)/r.width*100));
 s.ay=Math.max(0,Math.min(100,(ev.clientY-r.top)/r.height*100));
 const c=el.querySelector(".house-range-cross");
 if(c){c.style.left=s.ax+"%";c.style.top=s.ay+"%";}
 const gun=el.querySelector(".house-range-weapon");
 if(gun)gun.style.transform=`rotate(${((s.ay-82)*0.35).toFixed(1)}deg) translate(${((s.ax-50)*0.35).toFixed(1)}px,${((s.ay-50)*0.18).toFixed(1)}px)`;
}
let houseAudio=null;
function rangeSound(kind){
 try{
  if(window.ArcadeAudio&&window.ArcadeAudio.muted)return;
  const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
  houseAudio=houseAudio||new AC();if(houseAudio.state==="suspended")houseAudio.resume();
  const ctx=houseAudio,t=ctx.currentTime;
  const noise=(at,f0,f1,dur,vol,type)=>{const b=ctx.createBuffer(1,Math.max(1,ctx.sampleRate*dur),ctx.sampleRate),d=b.getChannelData(0);
   for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/d.length,1.35);
   const src=ctx.createBufferSource();src.buffer=b;const f=ctx.createBiquadFilter();f.type=type||"lowpass";
   f.frequency.setValueAtTime(f0,at);f.frequency.exponentialRampToValueAtTime(Math.max(40,f1),at+dur);
   const g=ctx.createGain();g.gain.setValueAtTime(vol,at);g.gain.exponentialRampToValueAtTime(.001,at+dur);
   src.connect(f);f.connect(g);g.connect(ctx.destination);src.start(at);};
  const tone=(at,f0,f1,dur,vol,type)=>{const o=ctx.createOscillator(),g=ctx.createGain();o.type=type||"sine";
   o.frequency.setValueAtTime(f0,at);o.frequency.exponentialRampToValueAtTime(Math.max(30,f1),at+dur);
   g.gain.setValueAtTime(vol,at);g.gain.exponentialRampToValueAtTime(.001,at+dur);
   o.connect(g);g.connect(ctx.destination);o.start(at);o.stop(at+dur+.02);};
  if(kind==="shot"){noise(t,9000,5000,.035,.8,"highpass");noise(t,4200,260,.22,.95);tone(t,165,42,.22,.6);
   noise(t+.07,3100,1700,.045,.28,"bandpass");tone(t+.42,5400,4300,.07,.09,"triangle");}
  else if(kind==="reload"){noise(t,1700,900,.05,.35,"bandpass");noise(t+.35,650,220,.1,.5);noise(t+.7,2600,1200,.08,.4,"bandpass");}
  else if(kind==="empty"){noise(t,2200,1200,.05,.3,"bandpass");}
 }catch(e){}}
function rangeShoot(ev,el){
 const s=h.rangeSession;if(!s||s.done)return false;
 rangeAim(ev,el);
 if(s.ammo<=0){rangeSound("empty");toast("خشاب خالی است؛ تعویض خشاب بزن","Magazin leer; nachladen",false);return false;}
 const w=WEAPONS[s.weapon],r=el.getBoundingClientRect();
 const dist=Math.hypot((s.ax-s.tx)/100*r.width,(s.ay-s.ty)/100*r.height)/46;
 const pts=dist<=.18?30:dist<=.42?20:dist<=.75?10:dist<=1?5:0;
 s.ammo--;s.shots++;if(pts)s.hits++;s.score+=pts;
 s.flash=true;s.shell=s.weapon!==2;s.marker=pts?{x:s.ax,y:s.ay,points:pts}:null;
 rangeSound("shot");
 if(window.ArcadeAudio){if(pts)ArcadeAudio.ding();else ArcadeAudio.crowdOh();}
 h.range.score=(h.range.score||0)+pts;h.range.hits=(h.range.hits||0)+(pts?1:0);h.range.shots=(h.range.shots||0)+1;
 save();open();
 setTimeout(()=>{if(!h.rangeSession)return;h.rangeSession.flash=false;h.rangeSession.shell=false;h.rangeSession.marker=null;
  h.rangeSession.tx=16+Math.random()*68;h.rangeSession.ty=18+Math.random()*44;
  if(h.rangeSession.ammo<=0&&h.rangeSession.mags>0)rangeReload();else open();},520);
 return{points:pts,score:s.score,ammo:s.ammo};}
function rangeReload(){
 const s=h.rangeSession;if(!s||s.done)return false;
 const w=WEAPONS[s.weapon];
 if(s.ammo>=w.cap){toast("خشاب پر است","Magazin voll",true);return false;}
 if(s.mags<=0){toast("خشاب یدک تمام شد؛ پایان تمرین را بزن","Keine Reservemagazine",false);return false;}
 s.mags--;s.ammo=w.cap;rangeSound("reload");save();open();
 toast("خشاب عوض شد؛ همراه کنارت آماده است","Nachgeladen; Partnerin neben dir",true);return true;}
function finishRange(){
 const s=h.rangeSession;if(!s)return false;
 s.done=true;h.range.best=Math.max(h.range.best||0,s.score);
 const today=berlinDay();let euro=Math.min(1500,s.score*5),xpGiven=0;
 if(h.range.rewardDay===today)euro=Math.min(euro,300);
 else{h.range.rewardDay=today;
  if(s.hits>0&&window.fbAll){const r=fbAll("house-range",true,"تمرین اتاق تیراندازی داخل خانه با همراه",{domainId:"verhalten",de:"Schießraum im Haus",term:"Haus-Schießraum"},false,"اتاق تیراندازی خانه");
   xpGiven=r&&r.courseXp?r.courseXp:0;}}
 if(euro&&window.GameWallet)GameWallet.earn(euro,"جایزه اتاق تیراندازی داخل خانه","Bonus Schießraum im Haus",true);
 const msg=`تمرین خانه تمام شد: امتیاز ${s.score} · اصابت ${s.hits}/${s.shots} · جایزه +${fmt(euro)}${xpGiven?" · +"+xpGiven+" XP":""}`;
 h.rangeSession=null;h.selected="armory";h.action="armory";save();open();
 if(window.ArcadeAudio&&s.hits){ArcadeAudio.applauseCheer();ArcadeAudio.speakPraise(s.score>=150?"Fantastisch!":"Super!");}
 toast(msg,"Training im Haus beendet",s.hits>0);
 return{score:s.score,hits:s.hits,shots:s.shots,euro,xp:xpGiven};}
function studyHtml(){
 const q=STUDY_Q[h.qIndex%STUDY_Q.length],done=h.qDone[h.qIndex%STUDY_Q.length];
 return `<section class="house-study" dir="rtl" aria-label="مطالعه IHK در خانه">
 <h4>💻 مطالعه IHK پشت کامپیوتر · <span dir="ltr">IHK lernen am Computer</span>
 <small>سؤال ${(h.qIndex%STUDY_Q.length)+1} از ${STUDY_Q.length} · جواب درست +۱۰ XP و پول بازی</small></h4>
 <p dir="ltr"><b>${esc(q.de)}</b></p><p>${esc(q.fa)}</p>
 ${q.opts.map((o,i)=>`<button class="house-opt ${done&&(i===q.ok?"right":done==="wrong"?"":"")}" onclick="GameHouse.studyAnswer(${i})">
 <span dir="ltr">${esc(o[0])}</span><small>${esc(o[1])}</small></button>`).join("")}
 ${done?`<p class="${done==="ok"?"house-ok":"house-bad"}">${done==="ok"?"✅ RICHTIG! Super!":"❌ FALSCH؛ اشکالی ندارد، یاد بگیر"}<br>${esc(q.whyFa)}<br><span dir="ltr">${esc(q.whyDe)}</span></p>
 <button class="gf-col-practice" onclick="GameHouse.nextQuestion()">سؤال بعدی · Nächste Frage</button>`:""}
 </section>`;
}
function summaryHtml(){
 return `<section class="wallet-panel house-panel" dir="rtl" aria-label="خانه افسر">
 <h3>✨ ویلای افسر · <span dir="ltr">Officer Villa v139</span></h3>
 ${window.Participants?window.Participants.coupleHtml("خانه، اتاق اسلحه و اتاق تیراندازی","Haus, Waffenkammer & Schießraum",true):""}
 ${photo("assets/house-exterior.webp","خانه لوکس افسر","Luxushaus","house-exterior")}
 ${luxuryHtml()}
 <p>سطح خانه: <b>${houseLevel()} از ۴</b> · آسایش: <b>${comfort()}</b> ·
 وسایل خریده‌شده: <b>${h.owned.length} از ${FURN.length}</b></p>
 <p>با جواب درست، XP و پول بازی بگیر؛ وسایل جدید خانه بخر، اتاق‌ها را ارتقا بده و در خانه انرژی شارژ کن.</p>
 <div class="wallet-actions"><button class="gf-col-btn" onclick="GameHouse.open()">ورود به خانه · Haus öffnen</button>
 <button class="gf-col-btn" onclick="GameHouse.rest()">استراحت در خانه · Energie</button></div></section>`;
}
function open(){
 let el=document.getElementById("houseGame");
 if(!el){el=document.createElement("div");el.id="houseGame";document.body.appendChild(el);}
 const r=room(h.selected),lvl=h.levels[r.id],next=lvl<4?LEVELS[lvl]:null;
 const placed=FURN.filter(f=>h.placed[r.id].includes(f.id));
 el.innerHTML=`<div class="gf-col-backdrop" role="dialog" aria-modal="true" aria-label="خانه افسر">
 <div class="gf-col wallet-col" dir="rtl">
 <div class="gf-col-top"><b>ویلای افسر v139 · <span dir="ltr">Officer Villa</span></b>
 <button class="gf-col-x" onclick="GameHouse.close()" aria-label="بستن">✕</button></div>
 ${photo("assets/house-exterior.webp","خانه لوکس افسر","Luxushaus","house-exterior")}
 <p class="wallet-balance">موجودی پول بازی: <b dir="ltr">${fmt(balance())}</b>
 <small>XP تو ${xp()}/۱۰۰۰ · سطح خانه ${houseLevel()}/۴ · آسایش ${comfort()} · هر جواب درست XP و پول بازی می‌دهد</small></p>
 ${window.GameWallet?GameWallet.energyHtml():""}
 ${luxuryHtml()}
 <div class="wallet-actions">
 <button class="gf-col-btn" onclick="GameHouse.rest()">استراحت در خانه · انرژی بگیر</button>
 <button class="gf-col-btn" onclick="GameHouse.close();GameWallet.open()">بازار امنیتی</button></div>
 <div class="shop-cats">${ROOMS.map(x=>`<button class="${x.id===r.id?"on":""}" onclick="GameHouse.select('${x.id}')">
 ${esc(x.fa)} · سطح ${h.levels[x.id]}<small dir="ltr">${esc(x.de)} · Stufe ${h.levels[x.id]}</small></button>`).join("")}</div>
 <section class="house-room">
 <h3>${esc(r.fa)} · <span dir="ltr">${esc(r.de)}</span> · سطح ${lvl} ${LEVELS[lvl-1].fa}
 <small dir="ltr">Stufe ${lvl} ${LEVELS[lvl-1].de}</small></h3>
 <p>${esc(r.descFa)} · <span dir="ltr">${esc(r.descDe)}</span></p>
 ${sceneHtml(r,lvl)}
 ${placed.length?`<div class="house-placed"><b>وسایل گذاشته‌شده در این اتاق:</b>
 ${placed.map(f=>`<button onclick="GameHouse.togglePlace('${f.id}')" title="برداشتن از اتاق">
 <img src="${f.img}" alt="${esc(f.fa)}"><span>${esc(f.fa)}</span></button>`).join("")}</div>`
 :`<p>هنوز وسیله‌ای در این اتاق نگذاشته‌ای؛ از فروشگاه خانه پایین بخر.</p>`}
 ${next?`<button class="gf-col-practice" onclick="GameHouse.upgrade('${r.id}')">
 ارتقا به سطح ${next.n} ${next.fa} · <span dir="ltr">${fmt(next.price)} · ${next.need} XP</span></button>
 ${photo(r.img||`assets/house-${r.id}-${next.n}.webp`,r.fa+" سطح "+next.n,r.de+" Stufe "+next.n,"house-next-photo")}`
 :`<p><b>این اتاق سلطنتی و کامل است.</b></p>`}
 </section>
 <h3>فروشگاه وسایل خانه · <span dir="ltr">Möbel &amp; Deko</span></h3>
 <p>عکس هر وسیله طبیعی است؛ بکش تا ۳۶۰ درجه بچرخد. خرید با پول بازیِ گرفته‌شده از XP و جواب سؤال‌ها.</p>
 <div class="shop-grid">${FURN.map(f=>{
  const owned=h.owned.includes(f.id),isPlaced=h.placed[f.room].includes(f.id);
  const locked=xp()<f.need,afford=balance()>=f.price;
  return `<article class="shop-item ${owned?"owned":""} ${locked?"locked":""}">
  ${photo(f.img,f.fa,f.de)}
  <b dir="ltr">${esc(f.de)}</b><span>${esc(f.fa)}</span>
  <small>اتاق: ${esc(room(f.room).fa)} · <span dir="ltr">${esc(room(f.room).de)}</span> · آسایش +${f.comfort}</small>
  <small class="house-tier-chip">سطح ${furnTier(f)} · ${furnCat(f).fa} · <span dir="ltr">Stufe ${furnTier(f)} · ${furnCat(f).de}</span></small>
  <span class="shop-price" dir="ltr">${fmt(f.price)}</span>
  <small>${owned?(isPlaced?"در اتاق گذاشته شده":"داری، در اتاق نیست"):locked?f.need+" XP لازم است":afford?"قابل خرید":"پول کافی نیست"}</small>
  <button onclick="GameHouse.buyFurn('${f.id}')">${owned?(isPlaced?"بردار از اتاق":"بگذار در اتاق"):"بخر و در خانه بگذار"}</button>
  </article>`;}).join("")}</div>
 <div class="gf-col-actions"><button onclick="GameHouse.close()">بستن</button></div>
 <small>پول فقط داخل بازی و خیالی است؛ پول واقعی نیست. Nur fiktives Spielgeld, kein echtes Geld.</small>
 </div></div>`;
}
function close(){const el=document.getElementById("houseGame");if(el)el.innerHTML="";}
window.GameHouse={open,close,select,upgrade,buyFurn,togglePlace,rest,summaryHtml,act,studyAnswer,nextQuestion,sceneHtml,studyHtml,armoryHtml,rangeHtml,selectWeapon,buyWeapon,enterRange,rangeAim,rangeShoot,rangeReload,finishRange,ownsWeapon,selectedWeapon,WEAPONS,ACTIONS,STUDY_Q,
 comfort,houseLevel,luxuryScore,luxuryTier,luxuryHtml,furnTier,furnCat,CATS,state:()=>JSON.parse(JSON.stringify(h)),ROOMS,LEVELS,FURN};
window.openHouse=open;
})();
