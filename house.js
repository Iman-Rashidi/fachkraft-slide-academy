"use strict";
/* v73 officer house: realistic rooms cropped from the generated luxury
   villa sheet, furniture/decorations bought with fictional game euro
   earned from XP/answers, room upgrades, placement and rest energy. */
(function(){
const KEY="ihk-house-v1";
const ROOMS=[
 {id:"living",fa:"اتاق نشیمن",de:"Wohnzimmer",descFa:"استراحت، تلویزیون و پذیرایی",descDe:"Ruhe, Fernsehen und Gäste"},
 {id:"bedroom",fa:"اتاق خواب",de:"Schlafzimmer",descFa:"خواب و شارژ انرژی روزانه",descDe:"Schlafen und tägliche Energie"},
 {id:"kitchen",fa:"آشپزخانه و غذاخوری",de:"Küche & Esszimmer",descFa:"غذا پختن و انرژی گرفتن",descDe:"Kochen und Energie tanken"},
 {id:"office",fa:"دفتر مطالعه",de:"Home-Office",descFa:"مطالعه IHK و تمرکز",descDe:"IHK lernen und konzentrieren"},
 {id:"garage",fa:"گاراژ",de:"Garage",descFa:"ماشین‌های خریده‌شده از بازار",descDe:"Gekaufte Autos aus dem Markt"}];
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
 {id:"bathtub",room:"bedroom",fa:"وان مرمر لوکس",de:"Luxus-Marmorbadewanne",img:"assets/house-furn-bathtub.webp",price:2200,need:500,comfort:8}];
const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
let h=null;try{h=JSON.parse(localStorage.getItem(KEY)||"null");}catch(e){}
if(!h||h.version!==1)h={version:1,levels:{living:1,bedroom:1,kitchen:1,office:1,garage:1},owned:[],placed:{},lastRestDay:"",selected:"living",action:"stand",qIndex:0,qDone:{},meals:0};
ROOMS.forEach(r=>{h.levels[r.id]=Math.max(1,Math.min(4,h.levels[r.id]||1));h.placed[r.id]=Array.isArray(h.placed[r.id])?h.placed[r.id]:[];});
h.owned=Array.isArray(h.owned)?h.owned:[];h.action=h.action||"stand";h.qIndex=h.qIndex||0;h.qDone=h.qDone||{};h.meals=h.meals||0;
function save(){try{localStorage.setItem(KEY,JSON.stringify(h));}catch(e){}}
save();
function xp(){return window.CourseXP?window.CourseXP.state().total:0;}
function balance(){return window.GameWallet?window.GameWallet.balance():0;}
function fmt(n){return window.GameWallet?window.GameWallet.fmt(n):n+" €";}
function room(id){return ROOMS.find(r=>r.id===id)||ROOMS[0];}
function furn(id){return FURN.find(f=>f.id===id)||null;}
function comfort(){return FURN.filter(f=>h.owned.includes(f.id)).reduce((a,f)=>a+f.comfort,0)+
 ROOMS.reduce((a,r)=>a+(h.levels[r.id]-1)*5,0);}
function houseLevel(){return Math.round(ROOMS.reduce((a,r)=>a+h.levels[r.id],0)/ROOMS.length*10)/10;}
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
 car:{fa:"کنار ماشینت در گاراژ هستی؛ برای رانندگی آماده‌ای",de:"Du bist bei deinem Auto in der Garage"}};
const STUDY_Q=[
 {de:"Was gilt bei §127 StPO (vorläufige Festnahme)?",fa:"در §127 StPO بازداشت موقت چه شرطی دارد؟",opts:[["Frische Tat + Fluchtgefahr oder Identität nicht feststellbar","جرم تازه + خطر فرار یا هویت نامشخص"],["Jeder Verdacht reicht immer","هر شکی همیشه کافی است"],["Nur mit Waffe erlaubt","فقط با اسلحه مجاز است"]],ok:0,whyFa:"§127: جرم تازه در حال انجام/بلافاصله بعد + خطر فرار یا هویت نامشخص.",whyDe:"Frische Tat plus Fluchtgefahr oder Identität unbekannt."},
 {de:"Was ist Notwehr (§32 StGB)?",fa:"دفاع مشروع §32 چیست؟",opts:[["Rache nach der Tat","انتقام بعد از حادثه"],["Abwehr eines gegenwärtigen rechtswidrigen Angriffs","دفع حمله فعلی و غیرقانونی"],["Jede Gewalt gegen Diebe","هر خشونتی علیه دزد"]],ok:0+1,whyFa:"دفاع فقط برابر حمله فعلی و غیرقانونی و متناسب.",whyDe:"Nur gegen gegenwärtigen rechtswidrigen Angriff, verhältnismäßig."},
 {de:"Erster Schritt bei Gefahr für Menschen?",fa:"اولین قدم هنگام خطر برای انسان‌ها؟",opts:[["Menschen schützen, Abstand, Hilfe rufen","حفاظت از مردم، فاصله، کمک خواستن"],["Zuerst filmen","اول فیلم گرفتن"],["Sofort zuschlagen","فوری زدن"]],ok:0,whyFa:"خطر ← مردم ← فاصله ← آرام‌سازی ← کمک ← گزارش.",whyDe:"Gefahr, Menschen, Abstand, deeskalieren, Hilfe, dokumentieren."},
 {de:"Darf ein Sicherheitsmitarbeiter Taschen mit Gewalt durchsuchen?",fa:"آیا مأمور امنیت می‌تواند کیف را با زور بگردد؟",opts:[["Ja, immer","بله همیشه"],["Nein, nur freiwillig oder Polizei","نه، فقط داوطلبانه یا پلیس"],["Ja, bei Jugendlichen","بله برای نوجوان"]],ok:1,whyFa:"جست‌وجوی اجباری حق پلیس است؛ فقط رضایت داوطلبانه.",whyDe:"Zwangsdurchsuchung ist Polizeirecht; nur freiwillig."},
 {de:"Was bedeutet Hausrecht?",fa:"Hausrecht یعنی چه؟",opts:[["Recht des Eigentümers, Zutritt zu regeln und Störer zu verweisen","حق مالک برای تنظیم ورود و بیرون‌کردن مزاحم"],["Recht auf Festnahme ohne Grund","بازداشت بدون دلیل"],["Recht auf Durchsuchung","حق جست‌وجو"]],ok:0,whyFa:"حق خانه: مالک/نماینده او ورود را تنظیم و مزاحم را اخراج می‌کند.",whyDe:"Eigentümer regelt Zutritt und verweist Störer."},
 {de:"Notrufnummer in Deutschland?",fa:"شماره اضطراری آلمان؟",opts:[["110 Polizei, 112 Feuerwehr/Rettung","۱۱۰ پلیس، ۱۱۲ آتش‌نشانی/امداد"],["999 für alles","۹۹۹ برای همه"],["Nur die Firma anrufen","فقط شرکت"]],ok:0,whyFa:"پلیس ۱۱۰، آتش‌نشانی و امداد ۱۱۲.",whyDe:"Polizei 110, Feuerwehr/Rettungsdienst 112."}];
function officerImg(){
 const prof=window.ProfileAvatar?ProfileAvatar.state():null;
 const stage=window.ProfileAvatar?ProfileAvatar.stageFor(prof?prof.li:0):0;
 return {src:`assets/officer-stage-${stage}.webp`,rank:prof?prof.level.name:"Praktikant",
  rankFa:prof?prof.level.fa:"کارآموز",outfit:prof?prof.level.outfitFa:""};
}
function actionText(){return ACTIONS[h.action]||ACTIONS.stand;}
function act(kind){
 const map={sleep:"bedroom",study:"office",sofa:"living",eat:"kitchen",car:"garage"};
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
 const q=STUDY_Q[h.qIndex%STUDY_Q.length],ok=i===q.ok;
 if(window.fbAll)fbAll("house-study-recht",ok,q.whyFa,{de:q.de,domainId:"recht"},false,"مطالعه در خانه");
 h.qDone[h.qIndex%STUDY_Q.length]=ok?"ok":"wrong";
 h.action="study";save();open();return ok;
}
function nextQuestion(){h.qIndex=(h.qIndex+1)%STUDY_Q.length;h.action="study";save();open();}
function sceneHtml(r,lvl){
 const o=officerImg(),a=h.action||"stand";
 const hotspots={
  living:[["sofa","🛋️ روی مبل بنشین","Aufs Sofa setzen","left:8%;bottom:16%"],["eat","🍽️ برو آشپزخانه غذا بخور","In die Küche essen","right:6%;top:12%"]],
  bedroom:[["sleep","🛏️ روی تخت دراز بکش و بخواب","Ins Bett legen und schlafen","left:10%;bottom:18%"]],
  kitchen:[["eat","🍽️ غذا بخور و نوشیدنی بنوش","Essen und trinken","left:12%;bottom:16%"]],
  office:[["study","💻 پشت کامپیوتر بنشین و درس بخوان","Am Computer lernen","left:10%;bottom:16%"]],
  garage:[["car","🚗 کنار ماشین بایست","Zum Auto gehen","left:10%;bottom:16%"]]}[r.id]||[];
 const car=window.GameWallet?GameWallet.state().equipped.car:null;
 const carItem=car&&window.GameWallet?GameWallet.ITEMS.find(i=>i.id===car):null;
 return `<div class="house-scene" role="group" aria-label="حضور در ${esc(r.fa)} · Anwesenheit im Raum">
 <img class="house-scene-bg" src="assets/house-${r.id}-${lvl}.webp" alt="${esc(r.fa)} · ${esc(r.de)}" draggable="false">
 ${r.id==="garage"&&carItem?`<img class="house-scene-car" src="${carItem.img}" alt="${esc(carItem.fa)}">`:""}
 <figure class="house-char act-${a}" aria-label="افسر ${esc(o.rankFa)} با لباس درجه فعلی">
  <img src="${o.src}" alt="چهره واضح افسر با لباس ${esc(o.rankFa)} · ${esc(o.rank)}" draggable="false">
  <figcaption><span dir="ltr">${esc(o.rank)}</span> · ${esc(o.rankFa)}<small>${esc(o.outfit)}</small></figcaption>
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
  <button class="gf-col-btn" onclick="CharacterActions.travel('market')">🚶🛒 راه برو به بازار · Zum Markt gehen</button>
  <button class="gf-col-btn" onclick="CharacterActions.travel('shooting')">🚶🎯 راه برو به بازی هدف اختیاری · Zum optionales Zielspiel gehen</button>
  <button class="gf-col-btn" onclick="CharacterActions.travel('driving')">🚶🚗 راه برو به رانندگی · Zum Fahren gehen</button>
 </div>
 ${a==="study"?studyHtml():""}
 ${a==="car"?`<div class="wallet-actions"><button class="gf-col-practice" onclick="GameHouse.close();openMiniGames()">🚗 رانندگی با ماشین · Fahren</button>
 <button class="gf-col-btn" onclick="GameHouse.close();GameWallet.open('cars')">خرید ماشین · Auto kaufen</button></div>`:""}`;
}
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
 <h3>خانه من · <span dir="ltr">Mein Haus v73</span></h3>
 ${photo("assets/house-exterior.webp","خانه لوکس افسر","Luxushaus","house-exterior")}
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
 <div class="gf-col-top"><b>خانه من v73 · <span dir="ltr">Mein Haus</span></b>
 <button class="gf-col-x" onclick="GameHouse.close()" aria-label="بستن">✕</button></div>
 ${photo("assets/house-exterior.webp","خانه لوکس افسر","Luxushaus","house-exterior")}
 <p class="wallet-balance">موجودی پول بازی: <b dir="ltr">${fmt(balance())}</b>
 <small>XP تو ${xp()}/۱۰۰۰ · سطح خانه ${houseLevel()}/۴ · آسایش ${comfort()} · هر جواب درست XP و پول بازی می‌دهد</small></p>
 ${window.GameWallet?GameWallet.energyHtml():""}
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
 ${photo(`assets/house-${r.id}-${next.n}.webp`,r.fa+" سطح "+next.n,r.de+" Stufe "+next.n,"house-next-photo")}`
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
  <span class="shop-price" dir="ltr">${fmt(f.price)}</span>
  <small>${owned?(isPlaced?"در اتاق گذاشته شده":"داری، در اتاق نیست"):locked?f.need+" XP لازم است":afford?"قابل خرید":"پول کافی نیست"}</small>
  <button onclick="GameHouse.buyFurn('${f.id}')">${owned?(isPlaced?"بردار از اتاق":"بگذار در اتاق"):"بخر و در خانه بگذار"}</button>
  </article>`;}).join("")}</div>
 <div class="gf-col-actions"><button onclick="GameHouse.close()">بستن</button></div>
 <small>پول فقط داخل بازی و خیالی است؛ پول واقعی نیست. Nur fiktives Spielgeld, kein echtes Geld.</small>
 </div></div>`;
}
function close(){const el=document.getElementById("houseGame");if(el)el.innerHTML="";}
window.GameHouse={open,close,select,upgrade,buyFurn,togglePlace,rest,summaryHtml,act,studyAnswer,nextQuestion,sceneHtml,studyHtml,ACTIONS,STUDY_Q,
 comfort,houseLevel,state:()=>JSON.parse(JSON.stringify(h)),ROOMS,LEVELS,FURN};
window.openHouse=open;
})();
