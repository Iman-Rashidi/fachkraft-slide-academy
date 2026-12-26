"use strict";
/* Mini-games v86: safe target range (targets only, no people) and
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
 ${window.Participants?window.Participants.coupleHtml("میدان تیر، ماشین و بازی‌ها","Schießstand, Auto & Spiele",true):""}
 ${wallet()?wallet().energyHtml():""}`;
}
function home(){
 stopDrive();
 $app().innerHTML=`${head("مینی‌گیم‌های امنیتی","Sicherheits-Mini-Spiele")}
 <div class="mini-grid" dir="rtl">
  <section class="card mini-card">
   <img src="assets/shooting-range.webp" alt="بازی هدف اختیاری با هدف‌ها">
   <h2>بازی هدف اختیاری · <span dir="ltr">Optionales Zielspiel</span></h2>
   <p>فقط به هدف‌های دایره‌ای شلیک کن؛ هیچ آدمی در بازی نیست. ۱۰ هدف، هزینه انرژی ۱۰.</p>
   <p dir="ltr">Nur auf runde Ziele schießen; keine Menschen. 10 Ziele, Energiekosten 10.</p>
   <button class="act" onclick="MiniGames.startShoot()">شروع بازی هدف اختیاری · Start</button>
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
 let xp=0,euro=score*100;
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
 if(!needEnergy(10,"بازی هدف اختیاری","optionales Zielspiel"))return;
 wallet().useEnergy(10);
 shoot={left:10,hits:0,shots:0,score:0,done:false,aimX:50,aimY:42,marker:null,recoil:false,
  tx:50,ty:38,flash:false,shell:false,lock:false};
 renderShoot("نشانه را روی هدف بکش؛ لمس یا کلیک = شلیک دقیق همان نقطه · Zielen ziehen, Tippen schießt genau dorthin");
}
function shootHandStyle(){
 /* hand + pistol at bottom-right rotate/lean toward the exact aim point */
 const dx=shoot.aimX-86,dy=shoot.aimY-88;
 const ang=Math.atan2(dy,dx)*180/Math.PI;
 return `transform:rotate(${ang.toFixed(1)}deg) translate(${((shoot.aimX-50)*.12).toFixed(1)}px,${((shoot.aimY-50)*.08).toFixed(1)}px)`;
}
function renderShoot(msg){
 const x=shoot.tx,y=shoot.ty;
 $app().innerHTML=`${head("بازی هدف اختیاری","Optionales Zielspiel")}
 <div class="mini-score" dir="rtl"><span>هدف باقی‌مانده ${shoot.left}</span>
 <span>اصابت ${shoot.hits}</span><span>شلیک ${shoot.shots}</span><span>امتیاز حلقه‌ها ${shoot.score}</span><span>انرژی ${energy()}/۱۰۰</span></div>
 <p dir="rtl">${esc(msg||"")} · فقط هدف‌ها، بدون آدم · Nur Ziele, keine Menschen</p>
 <div class="shoot-range ${shoot.recoil?"recoil":""}" dir="ltr"
  onpointerdown="MiniGames.shootAt(event,this)" onpointermove="MiniGames.aimMove(event,this)"
  role="application" aria-label="بازی هدف اختیاری، فقط هدف‌ها">
  <img class="shoot-bg" src="assets/shooting-range.webp" alt="" draggable="false">
  <span class="shoot-target" style="left:${x}%;top:${y}%" aria-hidden="true"><span></span></span>
  <span class="shoot-crosshair" style="left:${shoot.aimX}%;top:${shoot.aimY}%"></span>
  <span class="shoot-hand" style="${shootHandStyle()}" aria-hidden="true"><i class="shoot-pistol"></i>${shoot.flash?'<i class="shoot-flash"></i>':""}</span>
  ${shoot.shell?'<span class="shoot-shell" aria-hidden="true"></span>':""}
  ${window.CharacterActions?CharacterActions.shootingPoseHtml("shoot",shoot.recoil):""}
  ${shoot.marker?`<span class="hit-marker" style="left:${shoot.marker.x}%;top:${shoot.marker.y}%">+${shoot.marker.points}</span>`:""}
 </div>
 <button class="ghost" onclick="MiniGames.home()">پایان و بازگشت</button>`;
}
function shotSound(){
 try{
  const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
  if(window.ArcadeAudio&&window.ArcadeAudio.muted)return;
  const ctx=shotSound.ctx||(shotSound.ctx=new AC());
  if(ctx.state==="suspended")ctx.resume();
  if(!shotSound.master){
   const comp=ctx.createDynamicsCompressor();
   comp.threshold.value=-14;comp.ratio.value=12;comp.connect(ctx.destination);
   const verb=ctx.createConvolver(),len=Math.floor(ctx.sampleRate*.42);
   const ir=ctx.createBuffer(2,len,ctx.sampleRate);
   for(let ch=0;ch<2;ch++){const dd=ir.getChannelData(ch);
    for(let i=0;i<len;i++)dd[i]=(Math.random()*2-1)*Math.pow(1-i/len,2.6);}
   verb.buffer=ir;
   const vg=ctx.createGain();vg.gain.value=.38;verb.connect(vg);vg.connect(comp);
   shotSound.master={comp,verb};
  }
  const t=ctx.currentTime,master=shotSound.master.comp,verb=shotSound.master.verb;
  const noiseAt=(at,f0,f1,dur,vol,type,wet)=>{
   const buf=ctx.createBuffer(1,Math.max(1,Math.floor(ctx.sampleRate*dur)),ctx.sampleRate);
   const d=buf.getChannelData(0);
   for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/d.length,1.35);
   const src=ctx.createBufferSource();src.buffer=buf;
   const f=ctx.createBiquadFilter();f.type=type||"lowpass";
   f.frequency.setValueAtTime(f0,at);f.frequency.exponentialRampToValueAtTime(Math.max(40,f1),at+dur);
   const g=ctx.createGain();g.gain.setValueAtTime(vol,at);
   g.gain.exponentialRampToValueAtTime(.001,at+dur);
   src.connect(f);f.connect(g);g.connect(master);
   if(wet){const wg=ctx.createGain();wg.gain.value=wet;g.connect(wg);wg.connect(verb);}
   src.start(at);
  };
  const toneAt=(at,f0,f1,dur,vol,type)=>{
   const o=ctx.createOscillator(),g=ctx.createGain();o.type=type||"sine";
   o.frequency.setValueAtTime(f0,at);o.frequency.exponentialRampToValueAtTime(Math.max(30,f1),at+dur);
   g.gain.setValueAtTime(vol,at);g.gain.exponentialRampToValueAtTime(.001,at+dur);
   o.connect(g);g.connect(master);o.start(at);o.stop(at+dur+.02);
  };
  /* realistic pistol: crack + blast + thump + indoor reverb + slide + shell tink */
  noiseAt(t,9000,5000,.035,.85,"highpass",.25);
  noiseAt(t,4200,260,.20,.95,"lowpass",.55);
  toneAt(t,165,42,.22,.65);
  noiseAt(t+.012,1800,700,.09,.35,"bandpass",.4);
  noiseAt(t+.07,3100,1700,.045,.28,"bandpass",.15);
  noiseAt(t+.13,2600,1400,.045,.20,"bandpass",.15);
  toneAt(t+.42,5200+Math.random()*900,4300,.07,.10,"triangle");
  toneAt(t+.55,6100+Math.random()*700,5000,.05,.06,"triangle");
 }catch(e){}
}
function aimMove(ev,el){
 if(!shoot||shoot.done)return;
 const r=el.getBoundingClientRect();
 shoot.aimX=Math.max(0,Math.min(100,(ev.clientX-r.left)/r.width*100));
 shoot.aimY=Math.max(0,Math.min(100,(ev.clientY-r.top)/r.height*100));
 const c=el.querySelector(".shoot-crosshair");
 if(c){c.style.left=shoot.aimX+"%";c.style.top=shoot.aimY+"%";}
 const hand=el.querySelector(".shoot-hand");
 if(hand)hand.style.cssText=shootHandStyle(); /* hand + weapon follow the aim */
}
function ringPointsAt(px,py,el){
 const r=el.getBoundingClientRect();
 const tx=r.left+shoot.tx/100*r.width,ty=r.top+shoot.ty/100*r.height;
 const dist=Math.hypot(px-tx,py-ty)/43; /* target radius 43px */
 return dist<=.18?10:dist<=.38?8:dist<=.62?6:dist<=.85?4:dist<=1?2:0;
}
function shootAt(ev,el){
 /* v86: click/tap shoots exactly at the aim point under the finger/mouse */
 if(!shoot||shoot.done||shoot.lock)return;
 el=el||ev.currentTarget;
 aimMove(ev,el);
 const pts=ringPointsAt(ev.clientX,ev.clientY,el);
 shoot.shots++;shoot.left--;shoot.recoil=true;shoot.flash=true;shoot.shell=true;shoot.lock=true;
 if(pts){shoot.hits++;shoot.score+=pts;
  shoot.marker={x:shoot.aimX,y:shoot.aimY,points:pts};}
 else shoot.marker=null;
 shotSound();
 if(window.ArcadeAudio){if(pts)window.ArcadeAudio.ding();else window.ArcadeAudio.crowdOh();}
 renderShoot(pts?"اصابت! RICHTIG · Treffer! امتیاز حلقه +"+pts:"خطا رفت؛ هدف بعدی · Daneben, nächstes Ziel");
 setTimeout(()=>{
  if(!shoot||shoot.done)return;
  shoot.flash=false;shoot.shell=false;shoot.recoil=false;shoot.lock=false;shoot.marker=null;
  if(shoot.left<=0)return finishShoot();
  shoot.tx=14+Math.random()*66;shoot.ty=14+Math.random()*52;
  renderShoot("نشانه را روی هدف بکش؛ لمس = شلیک دقیق همان نقطه");
 },520);
}
function shootHit(ev){if(ev)ev.stopPropagation();const el=ev&&ev.target?ev.target.closest(".shoot-range"):null;if(el)shootAt(ev,el);}
function shootMiss(ev){const el=ev&&ev.currentTarget?ev.currentTarget:null;if(el)shootAt(ev,el);}
function finishShoot(){
 shoot.done=true;
 const r=reward("games",Math.round(shoot.score/10),10,"بازی هدف اختیاری","Optionales Zielspiel");
 $app().innerHTML=`${head("نتیجه بازی هدف اختیاری","Ergebnis optionales Zielspiel")}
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
  role="application" aria-label="بازی هدف اختیاریاندازی با کمان، فقط هدف">
  <img class="shoot-bg" src="assets/shooting-range.webp" alt="" draggable="false">
  <span class="archery-target"><span></span></span>
  <span class="shoot-crosshair" style="left:${archery.aimX}%;top:${archery.aimY}%"></span>
  ${archery.arrow?`<span class="archery-arrow" style="left:${archery.arrow.x}%;top:${archery.arrow.y}%"></span>`:""}
  ${archery.marker?`<span class="hit-marker" style="left:${archery.marker.x}%;top:${archery.marker.y}%">+${archery.marker.points}</span>`:""}
  <span class="archery-bow" style="transform:rotate(${(archery.aimX-50)*.18}deg)"></span>
  ${window.CharacterActions?CharacterActions.shootingPoseHtml("archery",archery.drawing):""}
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
 stopDrive();
 drive={car,lane:1,score:0,stars:0,hits:0,time:30,items:[],tick:0,done:false,timer:null,
  engineOn:false,started:false,speed:0,rpm:0,gas:false,brake:false,wheel:0,engine:null};
 renderDrive();
}
function speedAngle(){return -120+Math.min(200,drive?drive.speed:0)/200*240;}
function gear(){if(!drive||!drive.engineOn)return "P";return drive.speed<1?"N":drive.speed<40?"1":drive.speed<70?"2":drive.speed<105?"3":drive.speed<145?"4":"5";}
function cockpitHtml(){
 const officer=window.CharacterActions?CharacterActions.figureHtml("char-seated","نشسته داخل ماشین، دست روی فرمان","Sitzt im Auto, Hände am Lenkrad"):"";
 return `<div class="drive-cockpit" dir="rtl" aria-label="کابین ماشین و کاراکتر راننده">
  <div class="drive-driver">${officer}
   <span class="drive-wheel" id="driveWheel" style="transform:rotate(${drive.wheel}deg)" aria-hidden="true"></span></div>
  <div class="drive-dash">
   <div class="speedo" role="meter" aria-label="سرعت‌سنج" aria-valuemin="0" aria-valuemax="200" aria-valuenow="${Math.round(drive.speed)}">
    <svg viewBox="0 0 200 130" aria-hidden="true">
     <path d="M20 112 A86 86 0 0 1 180 112" fill="none" stroke="#d4af37" stroke-width="7" stroke-linecap="round"/>
     ${[0,40,80,120,160,200].map(v=>{const a=(-210+v/200*240)*Math.PI/180;
      const x=100+72*Math.cos(a),y=112+72*Math.sin(a);
      return `<text x="${x.toFixed(0)}" y="${y.toFixed(0)}" fill="#ffe9a8" font-size="13" font-weight="bold" text-anchor="middle">${v}</text>`;}).join("")}
     <line id="speedNeedle" x1="100" y1="112" x2="100" y2="42" stroke="#ff4d2e" stroke-width="5" stroke-linecap="round"
      transform="rotate(${speedAngle()} 100 112)"/>
     <circle cx="100" cy="112" r="9" fill="#ffd75e"/></svg>
    <b class="speedo-num"><span id="speedNum">${Math.round(drive.speed)}</span> <small>km/h · کیلومتر بر ساعت</small></b>
   </div>
   <div class="drive-gauges">
    <p>دور موتور · <span dir="ltr">Drehzahl</span><br><b id="rpmNum">${Math.round(drive.rpm)}</b> rpm</p>
    <div class="bar rpm-bar"><i id="rpmBar" style="width:${Math.min(100,drive.rpm/70)}%"></i></div>
    <p>دنده · <span dir="ltr">Gang</span> <b id="gearNum" dir="ltr">${gear()}</b></p>
    <p id="engineState">${drive.engineOn?"🟢 موتور روشن است · Motor läuft":"🔴 موتور خاموش است؛ دکمه START را بزن · Motor aus, START drücken"}</p>
   </div>
  </div></div>`;
}
function renderDrive(){
 if(!drive)return;
 const left=[18,50,82][drive.lane];
 $app().innerHTML=`${head("پیست رانندگی","Fahrstrecke")}
 <div class="mini-score" dir="rtl"><span>امتیاز <b id="driveScore">${drive.score}</b></span>
 <span>ستاره <b id="driveStars">${drive.stars}</b></span>
 <span>برخورد <b id="driveHits">${drive.hits}</b></span>
 <span>زمان <b id="driveTime">${drive.time}</b> ثانیه</span><span>انرژی ${energy()}/۱۰۰</span></div>
 <p dir="rtl">خودرو: <b dir="ltr">${esc(drive.car.de)}</b> · ${esc(drive.car.fa)} ·
 کاراکتر داخل ماشین نشسته است. اول <b>START</b>، بعد پدال <b>گاز</b> را نگه دار؛
 با دکمه‌ها یا سوایپ فرمان بده · <span dir="ltr">Erst START, dann Gas halten und lenken</span></p>
 <div class="drive-road" dir="ltr" id="driveRoad"
  onpointerdown="MiniGames.driveTouchStart(event)" onpointerup="MiniGames.driveTouchEnd(event)">
  <span class="drive-line" style="left:34%"></span><span class="drive-line" style="left:67%"></span>
  <span id="driveItems">${drive.items.map(it=>`<span class="drive-item ${it.type}" style="left:${[18,50,82][it.lane]}%;top:${it.y}%">${it.type==="star"?"★":"▲"}</span>`).join("")}</span>
  <span class="drive-car-wrap" id="driveCarWrap" style="left:${left}%">
   <img class="drive-car" src="${drive.car.img}" alt="${esc(drive.car.fa)}">
   ${window.CharacterActions?CharacterActions.shootingPoseHtml("driving",false):""}
  </span>
 </div>
 ${cockpitHtml()}
 <div class="drive-controls drive-pedals" dir="ltr">
  <button class="drive-start ${drive.engineOn?"on":""}" id="driveStartBtn" onclick="MiniGames.engineStart()"
   aria-label="استارت موتور">${drive.engineOn?"🟢 START · موتور روشن":"🔑 START · استارت بزن"}</button>
  <button class="drive-brake" aria-label="ترمز" onpointerdown="MiniGames.brakeDown(event)"
   onpointerup="MiniGames.brakeUp()" onpointerleave="MiniGames.brakeUp()">🛑 BRAKE · ترمز</button>
  <button class="drive-gas" aria-label="گاز" onpointerdown="MiniGames.gasDown(event)"
   onpointerup="MiniGames.gasUp()" onpointerleave="MiniGames.gasUp()">⛽ GAS · گاز را نگه دار</button>
 </div>
 <div class="drive-controls" dir="ltr">
  <button aria-label="چپ" onpointerdown="MiniGames.steer(-1)">◀ Links · چپ</button>
  <button aria-label="راست" onpointerdown="MiniGames.steer(1)">Rechts · راست ▶</button>
 </div>
 <button class="ghost" onclick="MiniGames.home()">پایان و بازگشت</button>`;
}
/* Realistic generated engine sound: firing pulses + sub + filtered
   noise, pitch follows RPM, revs up with the accelerator. */
function engineSoundStart(){
 try{
  if(window.ArcadeAudio&&window.ArcadeAudio.muted)return;
  const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
  const ctx=engineSoundStart.ctx||(engineSoundStart.ctx=new AC());
  if(ctx.state==="suspended")ctx.resume();
  engineSoundStop();
  const gain=ctx.createGain();gain.gain.value=0;
  const filter=ctx.createBiquadFilter();filter.type="lowpass";filter.frequency.value=520;filter.Q.value=2.2;
  const osc1=ctx.createOscillator();osc1.type="sawtooth";
  const osc2=ctx.createOscillator();osc2.type="square";
  const sub=ctx.createOscillator();sub.type="sine";
  const g2=ctx.createGain();g2.gain.value=.45;
  const gs=ctx.createGain();gs.gain.value=.8;
  const nbuf=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate);
  const nd=nbuf.getChannelData(0);
  for(let i=0;i<nd.length;i++)nd[i]=(Math.random()*2-1)*.5;
  const noise=ctx.createBufferSource();noise.buffer=nbuf;noise.loop=true;
  const bp=ctx.createBiquadFilter();bp.type="bandpass";bp.frequency.value=900;bp.Q.value=.7;
  const gn=ctx.createGain();gn.gain.value=.12;
  osc1.connect(filter);osc2.connect(g2);g2.connect(filter);sub.connect(gs);gs.connect(filter);
  noise.connect(bp);bp.connect(gn);gn.connect(filter);
  filter.connect(gain);gain.connect(ctx.destination);
  osc1.start();osc2.start();sub.start();noise.start();
  drive.engine={ctx,gain,filter,osc1,osc2,sub,bp};
  /* Crank then rev: RPM flare on start. */
  drive.rpm=2400;updateEngineSound(true);
  setTimeout(()=>{if(drive&&drive.engineOn&&!drive.gas)drive.rpm=900;},650);
 }catch(e){}
}
function updateEngineSound(force){
 if(!drive||!drive.engine)return;
 const e=drive.engine,t=e.ctx.currentTime;
 const fire=Math.max(24,drive.rpm/60*2); /* 4-stroke firing Hz */
 e.osc1.frequency.setTargetAtTime(fire,t,.06);
 e.osc2.frequency.setTargetAtTime(fire*1.5+3,t,.06);
 e.sub.frequency.setTargetAtTime(fire/2,t,.06);
 e.filter.frequency.setTargetAtTime(420+drive.rpm*.55,t,.08);
 e.bp.frequency.setTargetAtTime(650+drive.rpm*.45,t,.08);
 e.gain.gain.setTargetAtTime(drive.engineOn?.16+Math.min(.14,drive.rpm/7000*.14):0,t,.09);
}
function engineSoundStop(){
 if(drive&&drive.engine){
  const e=drive.engine;
  try{e.gain.gain.setTargetAtTime(0,e.ctx.currentTime,.05);
   setTimeout(()=>{try{e.osc1.stop();e.osc2.stop();e.sub.stop();}catch(x){}},220);}catch(x){}
  drive.engine=null;
 }
}
function engineStart(){
 if(!drive||drive.done||drive.engineOn)return false;
 if(!drive.started){
  if(!needEnergy(15,"پیست رانندگی","Fahrstrecke"))return false;
  wallet().useEnergy(15);drive.started=true;
 }
 drive.engineOn=true;drive.rpm=900;
 engineSoundStart();
 if(window.ArcadeAudio)ArcadeAudio.ding();
 renderDrive();
 if(!drive.timer)drive.timer=setInterval(driveTick,120);
 return true;
}
function gasDown(ev){if(ev)ev.preventDefault();if(!drive)return;
 if(!drive.engineOn){engineStart();}
 drive.gas=true;}
function gasUp(){if(drive)drive.gas=false;}
function brakeDown(ev){if(ev)ev.preventDefault();if(drive)drive.brake=true;}
function brakeUp(){if(drive)drive.brake=false;}
function steer(dir){
 if(!drive||drive.done)return;
 drive.lane=Math.max(0,Math.min(2,drive.lane+dir));
 drive.wheel=dir*55;
 updateDriveDom();
 setTimeout(()=>{if(drive){drive.wheel=0;updateDriveDom();}},420);
}
let touchX=null;
function driveTouchStart(ev){touchX=ev.clientX;}
function driveTouchEnd(ev){
 if(touchX==null)return;
 const dx=ev.clientX-touchX;touchX=null;
 if(Math.abs(dx)>24)steer(dx>0?1:-1);
}
function updateDriveDom(){
 if(!drive)return;
 const set=(id,txt)=>{const el=document.getElementById(id);if(el)el.textContent=txt;};
 set("driveScore",drive.score);set("driveStars",drive.stars);
 set("driveHits",drive.hits);set("driveTime",drive.time);
 set("speedNum",Math.round(drive.speed));set("rpmNum",Math.round(drive.rpm));
 set("gearNum",gear());
 const needle=document.getElementById("speedNeedle");
 if(needle)needle.setAttribute("transform",`rotate(${speedAngle()} 100 112)`);
 const bar=document.getElementById("rpmBar");
 if(bar)bar.style.width=Math.min(100,drive.rpm/70)+"%";
 const wrap=document.getElementById("driveCarWrap");
 if(wrap)wrap.style.left=[18,50,82][drive.lane]+"%";
 const wheel=document.getElementById("driveWheel");
 if(wheel)wheel.style.transform=`rotate(${drive.wheel}deg)`;
 const items=document.getElementById("driveItems");
 if(items)items.innerHTML=drive.items.map(it=>
  `<span class="drive-item ${it.type}" style="left:${[18,50,82][it.lane]}%;top:${it.y}%">${it.type==="star"?"★":"▲"}</span>`).join("");
 const road=document.getElementById("driveRoad");
 if(road)road.style.setProperty("--road-speed",(drive.speed/18)+"px");
}
function driveTick(){
 if(!drive||drive.done||!drive.engineOn)return;
 drive.tick++;
 /* Accelerator / brake / drag physics. */
 if(drive.gas)drive.speed+=drive.speed<60?7:drive.speed<120?5:3;
 else drive.speed-=2;
 if(drive.brake)drive.speed-=11;
 drive.speed=Math.max(0,Math.min(180,drive.speed));
 const targetRpm=drive.gas?Math.min(6800,2200+drive.speed*26)
  :Math.max(900,900+drive.speed*18);
 drive.rpm+=(targetRpm-drive.rpm)*.35;
 updateEngineSound();
 if(drive.tick%8===0)drive.time--;
 const move=drive.speed/16;
 if(move>0.4&&drive.tick%Math.max(3,Math.round(90/Math.max(20,drive.speed)))===0){
  drive.items.push({lane:Math.floor(Math.random()*3),y:-8,
   type:Math.random()<.35?"star":"cone"});
 }
 drive.items.forEach(it=>it.y+=move);
 drive.items=drive.items.filter(it=>{
  if(it.lane===drive.lane&&it.y>76&&it.y<96){
   if(it.type==="star"){drive.stars++;drive.score+=20;if(window.ArcadeAudio)window.ArcadeAudio.ding();}
   else{drive.hits++;drive.score=Math.max(0,drive.score-10);drive.speed=Math.max(0,drive.speed-35);
    if(window.ArcadeAudio)window.ArcadeAudio.crowdOh();}
   return false;
  }
  if(it.y>=104){if(it.type==="cone")drive.score+=5;return false;}
  return true;
 });
 if(drive.speed>10)drive.score+=1;
 if(drive.time<=0)return finishDrive();
 updateDriveDom();
}
function stopDrive(){
 if(drive&&drive.timer)clearInterval(drive.timer);
 if(drive){drive.timer=null;drive.gas=false;drive.brake=false;}
 engineSoundStop();
}
function finishDrive(){
 const finalSpeed=Math.round(drive.speed);
 stopDrive();drive.done=true;drive.engineOn=false;drive.speed=0;drive.rpm=0;
 const max=80,score=Math.min(max,drive.score);
 const r=reward("games",Math.round(score/max*10),10,"پیست رانندگی","Fahrstrecke");
 const euro=r.euro+drive.stars*5;
 if(wallet()&&drive.stars)wallet().earn(drive.stars*50,"ستاره‌های پیست رانندگی","Sterne der Fahrstrecke",true);
 $app().innerHTML=`${head("نتیجه رانندگی","Ergebnis Fahrstrecke")}
 <div class="card mini-result" dir="rtl">
 <img src="${drive.car.img}" alt="${esc(drive.car.fa)}" class="mini-result-car">
 <h2>${r.great?"Fantastisch!":r.good?"Super!":"تمرین کن، دوباره می‌شود"}</h2>
 <p>امتیاز ${drive.score} · ستاره ${drive.stars} · برخورد ${drive.hits} · سرعت پایانی ${finalSpeed} km/h ·
 جایزه XP +${r.xp} · پول بازی +${wallet().fmt(euro)}</p>
 <p dir="ltr">Punkte ${drive.score} · Sterne ${drive.stars} · Treffer ${drive.hits} · Endgeschwindigkeit ${finalSpeed} km/h ·
 XP +${r.xp} · Spielgeld +${wallet().fmt(euro)}</p>
 <button class="act" onclick="MiniGames.startDrive()">دوباره رانندگی · Nochmal</button>
 <button class="ghost" onclick="MiniGames.home()">مینی‌گیم‌ها</button></div>`;
}
window.MiniGames={home,startShoot,shootAt,shootHit,shootMiss,aimMove,shotSound,
 startArchery,archeryAim,archeryDraw,archeryRelease,ownedBow,startDrive,steer,
 driveTouchStart,driveTouchEnd,ownedCar,engineStart,gasDown,gasUp,brakeDown,brakeUp,updateDriveDom,state:()=>({shoot,drive,archery})};
window.openMiniGames=home;
document.addEventListener("keydown",ev=>{
 if(!drive||drive.done)return;
 if(ev.key==="ArrowLeft")steer(-1);
 if(ev.key==="ArrowRight")steer(1);
 if(ev.key==="ArrowUp"){ev.preventDefault();gasDown();}
 if(ev.key==="ArrowDown"){ev.preventDefault();brakeDown();}
 if(ev.key==="Enter"&&drive&&!drive.engineOn)engineStart();
});
document.addEventListener("keyup",ev=>{
 if(ev.key==="ArrowUp")gasUp();
 if(ev.key==="ArrowDown")brakeUp();
});
window.addEventListener("pointerup",()=>{gasUp();brakeUp();});
})();
