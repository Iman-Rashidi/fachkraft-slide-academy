"use strict";
/* Mini-games v65: safe target range (targets only, no people) and
   driving course with the bought/equipped car. Touch controls, energy
   cost, XP + fictional euro rewards, Persian/German. */
(function(){
let shoot=null,drive=null,archery=null;
const $app=()=>document.getElementById("app");
const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
function wallet(){return window.GameWallet;}
function energy(){return wallet()?wallet().energy().energy:0;}
function head(titleFa,titleDe){
 return `<div class="mini-head" dir="rtl"><button class="ghost" onclick="MiniGames.home()">بازگشت · Zurück</button>
 <div><h1>${esc(titleFa)}</h1><p dir="ltr">${esc(titleDe)}</p></div>
 <div class="mini-wallet">موجودی ${wallet()?wallet().fmt(wallet().balance()):"۰ €"}<br>انرژی ${energy()}/۱۰۰</div></div>
 ${wallet()?wallet().energyHtml():""}`;
}
function home(){
 stopDrive();
 $app().innerHTML=`${head("مینی‌گیم‌های امنیتی","Sicherheits-Mini-Spiele")}
 <div class="mini-grid" dir="rtl">
  <section class="card mini-card">
   <img src="assets/shooting-range.webp" alt="میدان تیر امن با هدف‌ها">
   <h2>میدان تیر امن · <span dir="ltr">Sicherer Schießstand</span></h2>
   <p>فقط به هدف‌های دایره‌ای شلیک کن؛ هیچ آدمی در بازی نیست. ۱۰ هدف، هزینه انرژی ۱۰.</p>
   <p dir="ltr">Nur auf runde Ziele schießen; keine Menschen. 10 Ziele, Energiekosten 10.</p>
   <button class="act" onclick="MiniGames.startShoot()">شروع میدان تیر · Start</button>
  </section>
  <section class="card mini-card">
   <img src="assets/shooting-range.webp" alt="تیراندازی با کمان به هدف">
   <h2>تیراندازی با کمان · <span dir="ltr">Bogenschießen</span></h2>
   <p>کمان را بکش، نشانه را حرکت بده و تیر را رها کن؛ امتیاز حلقه‌های هدف. هزینه انرژی ۱۰.</p>
   <p dir="ltr">Bogen ziehen, zielen und Pfeil lösen; Punkte nach Zielringen. Energiekosten 10.</p>
   ${ownedBow()?`<button class="act" onclick="MiniGames.startArchery()">شروع کمان · Start</button>`
   :`<p>اول کمان ورزشی را از بازار بخر.</p>
   <button class="act" onclick="GameWallet.open('equipment')">خرید کمان از بازار · Bogen kaufen</button>`}
  </section>
  <section class="card mini-card">
   <img src="${carImg()}" alt="خودروی گاراژ تو">
   <h2>پیست رانندگی · <span dir="ltr">Fahrstrecke</span></h2>
   <p>با خودروی خریده‌شده از گاراژ رانندگی کن، از مخروط‌ها رد شو و ستاره جمع کن. هزینه انرژی ۱۵.</p>
   <p dir="ltr">Mit dem gekauften Auto aus der Garage fahren, Kegeln ausweichen und Sterne sammeln. Energiekosten 15.</p>
   ${ownedCar()?`<p>خودروی فعال: <b dir="ltr">${esc(ownedCar().de)}</b> · ${esc(ownedCar().fa)}</p>
   <button class="act" onclick="MiniGames.startDrive()">شروع رانندگی · Start</button>`
   :`<p>هنوز خودرو نداری؛ اول از بازار خودرو بخر.</p>
   <button class="act" onclick="GameWallet.open('cars')">خرید خودرو از بازار · Auto kaufen</button>`}
  </section>
 </div>
 <div class="card" dir="rtl"><b>شارژ انرژی · Energie aufladen</b>
 <p>غذا، نوشیدنی و استراحت در بازار انرژی را پر می‌کند.</p>
 <button class="gf-col-btn" onclick="GameWallet.open('food')">غذا و نوشیدنی</button>
 <button class="gf-col-btn" onclick="GameWallet.claimRest()">استراحت رایگان +۵۰</button>
 <button class="gf-col-btn" onclick="GameWallet.open('energy')">آیتم انرژی</button></div>`;
 try{window.scrollTo(0,0);}catch(e){}
}
function needEnergy(cost,fa,de){
 if(energy()>=cost)return true;
 $app().innerHTML=`${head("انرژی کافی نیست","Nicht genug Energie")}
 <div class="card" dir="rtl"><p>${esc(fa)} به ${cost} انرژی نیاز دارد؛ انرژی تو ${energy()}/۱۰۰ است.</p>
 <p dir="ltr">${esc(de)} braucht ${cost} Energie; du hast ${energy()}/100.</p>
 <button class="act" onclick="GameWallet.open('food')">خرید غذا و نوشیدنی</button>
 <button class="act" onclick="GameWallet.claimRest()">استراحت رایگان +۵۰ انرژی</button>
 <button class="ghost" onclick="MiniGames.home()">بازگشت</button></div>`;
 return false;
}
function reward(scope,score,max,fa,de){
 const good=score>=Math.ceil(max/2),great=score>=Math.ceil(max*.8);
 let xp=0,euro=score*10;
 if(window.GameFeedback){
  const r=window.GameFeedback.record(scope,good,
   fa+" امتیاز "+score+" از "+max+".",{milestone:great,
   item:{game:scope,de:de,fa:fa,correctDe:de,correctFa:fa}});
  xp=r&&r.courseXp?r.courseXp:0;
 }
 if(wallet()&&euro)wallet().earn(euro,"جایزه مینی‌گیم","Mini-Spiel-Belohnung",true);
 return{xp,euro,good,great};
}
/* ---- Safe target shooting range ---- */
function startShoot(){
 if(!needEnergy(10,"میدان تیر","Schießstand"))return;
 wallet().useEnergy(10);
 shoot={left:10,hits:0,shots:0,score:0,done:false,aimX:50,aimY:50,marker:null,recoil:false};
 renderShoot("هدف را لمس کن · Ziel antippen");
}
function renderShoot(msg){
 const x=8+Math.random()*76,y=8+Math.random()*68;
 $app().innerHTML=`${head("میدان تیر امن","Sicherer Schießstand")}
 <div class="mini-score" dir="rtl"><span>هدف باقی‌مانده ${shoot.left}</span>
 <span>اصابت ${shoot.hits}</span><span>شلیک ${shoot.shots}</span><span>امتیاز حلقه‌ها ${shoot.score}</span><span>انرژی ${energy()}/۱۰۰</span></div>
 <p dir="rtl">${esc(msg||"")} · فقط هدف‌ها، بدون آدم · Nur Ziele, keine Menschen</p>
 <div class="shoot-range ${shoot.recoil?"recoil":""}" dir="ltr"
  onclick="MiniGames.shootMiss(event)" onpointermove="MiniGames.aimMove(event,this)"
  role="application" aria-label="میدان تیر امن، فقط هدف‌ها">
  <img class="shoot-bg" src="assets/shooting-range.webp" alt="" draggable="false">
  <button class="shoot-target" style="left:${x}%;top:${y}%" aria-label="هدف"
   onclick="MiniGames.shootHit(event)"><span></span></button>
  <span class="shoot-crosshair" style="left:${shoot.aimX}%;top:${shoot.aimY}%"></span>
  ${shoot.marker?`<span class="hit-marker" style="left:${shoot.marker.x}%;top:${shoot.marker.y}%">+${shoot.marker.points}</span>`:""}
 </div>
 <button class="ghost" onclick="MiniGames.home()">پایان و بازگشت</button>`;
}
function shotSound(){
 try{
  const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
  if(window.ArcadeAudio&&window.ArcadeAudio.muted)return;
  const ctx=shotSound.ctx||(shotSound.ctx=new AC());
  const t=ctx.currentTime,dur=.22,buf=ctx.createBuffer(1,ctx.sampleRate*dur,ctx.sampleRate);
  const d=buf.getChannelData(0);
  for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/d.length,2.2);
  const src=ctx.createBufferSource();src.buffer=buf;
  const f=ctx.createBiquadFilter();f.type="lowpass";f.frequency.setValueAtTime(4200,t);
  f.frequency.exponentialRampToValueAtTime(420,t+dur);
  const g=ctx.createGain();g.gain.setValueAtTime(.5,t);
  g.gain.exponentialRampToValueAtTime(.001,t+dur);
  src.connect(f);f.connect(g);g.connect(ctx.destination);src.start(t);
 }catch(e){}
}
function aimMove(ev,el){
 if(!shoot||shoot.done)return;
 const r=el.getBoundingClientRect();
 shoot.aimX=Math.max(0,Math.min(100,(ev.clientX-r.left)/r.width*100));
 shoot.aimY=Math.max(0,Math.min(100,(ev.clientY-r.top)/r.height*100));
 const c=el.querySelector(".shoot-crosshair");
 if(c){c.style.left=shoot.aimX+"%";c.style.top=shoot.aimY+"%";}
}
function ringPoints(ev,btn){
 try{
  const r=btn.getBoundingClientRect();
  const dx=ev.clientX-(r.left+r.width/2),dy=ev.clientY-(r.top+r.height/2);
  const dist=Math.sqrt(dx*dx+dy*dy)/(r.width/2);
  return dist<=.18?10:dist<=.38?8:dist<=.62?6:dist<=.85?4:2;
 }catch(e){return 6;}
}
function shootHit(ev){
 if(ev)ev.stopPropagation();
 if(!shoot||shoot.done)return;
 const pts=ringPoints(ev,ev.currentTarget||ev.target);
 shoot.hits++;shoot.shots++;shoot.left--;shoot.score+=pts;shoot.recoil=true;
 shoot.marker={x:shoot.aimX,y:shoot.aimY,points:pts};
 shotSound();if(window.ArcadeAudio)window.ArcadeAudio.ding();
 if(shoot.left<=0)return finishShoot();
 renderShoot("اصابت! RICHTIG · Treffer! امتیاز حلقه +"+pts);
}
function shootMiss(ev){
 if(!shoot||shoot.done)return;
 if(ev&&ev.target&&ev.target.closest&&ev.target.closest(".shoot-target"))return;
 shoot.shots++;shoot.left--;shoot.recoil=true;shoot.marker=null;
 shotSound();if(window.ArcadeAudio)window.ArcadeAudio.crowdOh();
 if(shoot.left<=0)return finishShoot();
 renderShoot("خطا رفت؛ هدف بعدی · Daneben, nächstes Ziel");
}
function finishShoot(){
 shoot.done=true;
 const r=reward("games",Math.round(shoot.score/10),10,"میدان تیر امن","Sicherer Schießstand");
 $app().innerHTML=`${head("نتیجه میدان تیر","Ergebnis Schießstand")}
 <div class="card mini-result" dir="rtl">
 <h2>${r.great?"Fantastisch!":r.good?"Super!":"تمرین کن، دوباره می‌شود"}</h2>
 <p>اصابت ${shoot.hits} از ۱۰ · امتیاز حلقه‌ها ${shoot.score}/۱۰۰ · جایزه XP +${r.xp} · پول بازی +${wallet().fmt(r.euro)}</p>
 <p dir="ltr">Treffer ${shoot.hits}/10 · Ringpunkte ${shoot.score}/100 · XP +${r.xp} · Spielgeld +${wallet().fmt(r.euro)}</p>
 <button class="act" onclick="MiniGames.startShoot()">دوباره بازی · Nochmal</button>
 <button class="ghost" onclick="MiniGames.home()">مینی‌گیم‌ها</button></div>`;
}
/* ---- Bow archery: draw, aim, release, arrow flight, ring score ---- */
function ownedBow(){
 if(!wallet())return false;
 return wallet().state().owned.includes("gear-bow");
}
function startArchery(){
 if(!ownedBow()){home();return;}
 if(!needEnergy(10,"تیراندازی با کمان","Bogenschießen"))return;
 wallet().useEnergy(10);
 archery={left:10,shots:0,score:0,power:0,drawing:false,aimX:50,aimY:42,
  arrow:null,marker:null,done:false,timer:null};
 renderArchery("دکمه کشیدن کمان را نگه دار، نشانه را حرکت بده و رها کن");
}
function renderArchery(msg){
 if(!archery)return;
 $app().innerHTML=`${head("تیراندازی با کمان","Bogenschießen")}
 <div class="mini-score" dir="rtl"><span>تیر باقی‌مانده ${archery.left}</span>
 <span>امتیاز حلقه‌ها ${archery.score}</span><span>قدرت کشش ${Math.round(archery.power)}٪</span>
 <span>انرژی ${energy()}/۱۰۰</span></div>
 <p dir="rtl">${esc(msg||"")} · Bogen ziehen, zielen, loslassen</p>
 <div class="archery-range" dir="ltr" onpointermove="MiniGames.archeryAim(event,this)"
  role="application" aria-label="میدان تیراندازی با کمان، فقط هدف">
  <img class="shoot-bg" src="assets/shooting-range.webp" alt="" draggable="false">
  <span class="archery-target"><span></span></span>
  <span class="shoot-crosshair" style="left:${archery.aimX}%;top:${archery.aimY}%"></span>
  ${archery.arrow?`<span class="archery-arrow" style="left:${archery.arrow.x}%;top:${archery.arrow.y}%"></span>`:""}
  ${archery.marker?`<span class="hit-marker" style="left:${archery.marker.x}%;top:${archery.marker.y}%">+${archery.marker.points}</span>`:""}
  <span class="archery-bow" style="transform:rotate(${(archery.aimX-50)*.18}deg)"></span>
 </div>
 <div class="bar energy-bar" role="progressbar" aria-label="قدرت کشش کمان" aria-valuenow="${Math.round(archery.power)}" aria-valuemin="0" aria-valuemax="100">
 <i style="width:${archery.power}%"></i></div>
 <button class="act archery-draw" onpointerdown="MiniGames.archeryDraw(event)"
  onpointerup="MiniGames.archeryRelease(event)" onpointerleave="MiniGames.archeryRelease(event)">
  نگه دار: کشیدن کمان · رها کن: شلیک تیر<br><span dir="ltr">Halten: Bogen ziehen · Loslassen: Pfeil schießen</span></button>
 <button class="ghost" onclick="MiniGames.home()">پایان و بازگشت</button>`;
}
function archeryAim(ev,el){
 if(!archery||archery.done)return;
 const r=el.getBoundingClientRect();
 archery.aimX=Math.max(5,Math.min(95,(ev.clientX-r.left)/r.width*100));
 archery.aimY=Math.max(5,Math.min(90,(ev.clientY-r.top)/r.height*100));
 const c=el.querySelector(".shoot-crosshair");
 if(c){c.style.left=archery.aimX+"%";c.style.top=archery.aimY+"%";}
}
function archeryDraw(ev){
 if(ev)ev.preventDefault();
 if(!archery||archery.done||archery.drawing)return;
 archery.drawing=true;archery.power=0;
 archery.timer=setInterval(()=>{
  archery.power=Math.min(100,archery.power+4);
  const bar=document.querySelector(".archery-draw");
  renderArchery("در حال کشیدن کمان... قدرت "+Math.round(archery.power)+"٪");
 },60);
}
function archeryRelease(ev){
 if(!archery||!archery.drawing)return;
 archery.drawing=false;clearInterval(archery.timer);
 const power=archery.power;
 if(power<12){archery.power=0;renderArchery("کشش کم بود؛ بیشتر نگه دار");return;}
 archery.shots++;archery.left--;
 /* Arrow flight: from bow (bottom centre) to aim point, drop if weak. */
 const drop=(100-power)*.12;
 const hitX=archery.aimX,hitY=Math.min(96,archery.aimY+drop);
 archery.arrow={x:50,y:92};renderArchery("تیر در پرواز است...");
 let step=0;
 const flight=setInterval(()=>{
  step++;
  archery.arrow={x:50+(hitX-50)*step/8,y:92+(hitY-92)*step/8};
  renderArchery("تیر در پرواز است...");
  if(step>=8){
   clearInterval(flight);
   const dx=hitX-50,dy=hitY-42,dist=Math.sqrt(dx*dx+dy*dy);
   const pts=dist<=4?10:dist<=9?8:dist<=15?6:dist<=22?4:dist<=30?2:0;
   archery.score+=pts;archery.marker={x:hitX,y:hitY,points:pts};archery.power=0;
   if(window.ArcadeAudio){if(pts)window.ArcadeAudio.ding();else window.ArcadeAudio.crowdOh();}
   if(archery.left<=0)return finishArchery();
   renderArchery(pts?"اصابت به حلقه هدف! +"+pts:"تیر به هدف نخورد؛ نشانه و قدرت را تنظیم کن");
  }
 },55);
}
function finishArchery(){
 archery.done=true;
 const r=reward("games",Math.round(archery.score/10),10,"تیراندازی با کمان","Bogenschießen");
 $app().innerHTML=`${head("نتیجه تیراندازی با کمان","Ergebnis Bogenschießen")}
 <div class="card mini-result" dir="rtl">
 <h2>${r.great?"Fantastisch!":r.good?"Super!":"تمرین کن، دوباره می‌شود"}</h2>
 <p>امتیاز حلقه‌ها ${archery.score}/۱۰۰ · جایزه XP +${r.xp} · پول بازی +${wallet().fmt(r.euro)}</p>
 <p dir="ltr">Ringpunkte ${archery.score}/100 · XP +${r.xp} · Spielgeld +${wallet().fmt(r.euro)}</p>
 <button class="act" onclick="MiniGames.startArchery()">دوباره کمان · Nochmal</button>
 <button class="ghost" onclick="MiniGames.home()">مینی‌گیم‌ها</button></div>`;
}
/* ---- Driving course with bought car ---- */
function ownedCar(){
 if(!wallet())return null;
 const st=wallet().state();
 return wallet().ITEMS.find(i=>i.id===st.equipped.car&&st.owned.includes(i.id))||
  wallet().ITEMS.find(i=>i.cat==="cars"&&st.owned.includes(i.id))||null;
}
function carImg(){const c=ownedCar();return c?c.img:"assets/market-car-patrol.webp";}
function startDrive(){
 const car=ownedCar();
 if(!car){home();return;}
 if(!needEnergy(15,"پیست رانندگی","Fahrstrecke"))return;
 wallet().useEnergy(15);
 drive={car,lane:1,score:0,stars:0,hits:0,time:30,items:[],tick:0,done:false,timer:null};
 renderDrive();
 drive.timer=setInterval(driveTick,120);
}
function renderDrive(){
 if(!drive)return;
 const left=[18,50,82][drive.lane];
 $app().innerHTML=`${head("پیست رانندگی","Fahrstrecke")}
 <div class="mini-score" dir="rtl"><span>امتیاز ${drive.score}</span><span>ستاره ${drive.stars}</span>
 <span>برخورد ${drive.hits}</span><span>زمان ${drive.time} ثانیه</span><span>انرژی ${energy()}/۱۰۰</span></div>
 <p dir="rtl">خودرو: <b dir="ltr">${esc(drive.car.de)}</b> · ${esc(drive.car.fa)} ·
 با دکمه‌ها یا سوایپ چپ و راست برو · Mit Tasten oder Wischen lenken</p>
 <div class="drive-road" dir="ltr" id="driveRoad"
  onpointerdown="MiniGames.driveTouchStart(event)" onpointerup="MiniGames.driveTouchEnd(event)">
  <span class="drive-line" style="left:34%"></span><span class="drive-line" style="left:67%"></span>
  ${drive.items.map(it=>`<span class="drive-item ${it.type}" style="left:${[18,50,82][it.lane]}%;top:${it.y}%">${it.type==="star"?"★":"▲"}</span>`).join("")}
  <img class="drive-car" src="${drive.car.img}" alt="${esc(drive.car.fa)}" style="left:${left}%">
 </div>
 <div class="drive-controls" dir="ltr">
  <button aria-label="چپ" onpointerdown="MiniGames.steer(-1)">◀ Links · چپ</button>
  <button aria-label="راست" onpointerdown="MiniGames.steer(1)">Rechts · راست ▶</button>
 </div>
 <button class="ghost" onclick="MiniGames.home()">پایان و بازگشت</button>`;
}
function steer(dir){
 if(!drive||drive.done)return;
 drive.lane=Math.max(0,Math.min(2,drive.lane+dir));renderDrive();
}
let touchX=null;
function driveTouchStart(ev){touchX=ev.clientX;}
function driveTouchEnd(ev){
 if(touchX==null)return;
 const dx=ev.clientX-touchX;touchX=null;
 if(Math.abs(dx)>24)steer(dx>0?1:-1);
}
function driveTick(){
 if(!drive||drive.done)return;
 drive.tick++;
 if(drive.tick%8===0)drive.time--;
 if(drive.tick%7===0){
  drive.items.push({lane:Math.floor(Math.random()*3),y:-8,
   type:Math.random()<.35?"star":"cone"});
 }
 drive.items.forEach(it=>it.y+=7);
 drive.items=drive.items.filter(it=>{
  if(it.y>104)return false;
  if(it.lane===drive.lane&&it.y>76&&it.y<96){
   if(it.type==="star"){drive.stars++;drive.score+=20;if(window.ArcadeAudio)window.ArcadeAudio.ding();}
   else{drive.hits++;drive.score=Math.max(0,drive.score-10);if(window.ArcadeAudio)window.ArcadeAudio.crowdOh();}
   return false;
  }
  if(it.y>=104&&it.type==="cone")drive.score+=5;
  return true;
 });
 drive.score+=1;
 if(drive.time<=0)return finishDrive();
 renderDrive();
}
function stopDrive(){if(drive&&drive.timer)clearInterval(drive.timer);if(drive)drive.timer=null;}
function finishDrive(){
 stopDrive();drive.done=true;
 const max=80,score=Math.min(max,drive.score);
 const r=reward("games",Math.round(score/max*10),10,"پیست رانندگی","Fahrstrecke");
 const euro=r.euro+drive.stars*5;
 if(wallet()&&drive.stars)wallet().earn(drive.stars*5,"ستاره‌های پیست رانندگی","Sterne der Fahrstrecke",true);
 $app().innerHTML=`${head("نتیجه رانندگی","Ergebnis Fahrstrecke")}
 <div class="card mini-result" dir="rtl">
 <img src="${drive.car.img}" alt="${esc(drive.car.fa)}" class="mini-result-car">
 <h2>${r.great?"Fantastisch!":r.good?"Super!":"تمرین کن، دوباره می‌شود"}</h2>
 <p>امتیاز ${drive.score} · ستاره ${drive.stars} · برخورد ${drive.hits} ·
 جایزه XP +${r.xp} · پول بازی +${wallet().fmt(euro)}</p>
 <p dir="ltr">Punkte ${drive.score} · Sterne ${drive.stars} · Treffer ${drive.hits} ·
 XP +${r.xp} · Spielgeld +${wallet().fmt(euro)}</p>
 <button class="act" onclick="MiniGames.startDrive()">دوباره رانندگی · Nochmal</button>
 <button class="ghost" onclick="MiniGames.home()">مینی‌گیم‌ها</button></div>`;
}
window.MiniGames={home,startShoot,shootHit,shootMiss,aimMove,shotSound,
 startArchery,archeryAim,archeryDraw,archeryRelease,ownedBow,startDrive,steer,
 driveTouchStart,driveTouchEnd,ownedCar,state:()=>({shoot,drive,archery})};
window.openMiniGames=home;
document.addEventListener("keydown",ev=>{
 if(!drive||drive.done)return;
 if(ev.key==="ArrowLeft")steer(-1);
 if(ev.key==="ArrowRight")steer(1);
});
})();
