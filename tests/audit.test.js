const assert=require('assert'),fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..');
// SW precache: no duplicates, all paths exist
const sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');
const F=[...sw.match(/F=\[(.*?)\];/s)[1].matchAll(/"([^"]+)"/g)].map(m=>m[1]);
assert.strictEqual(new Set(F).size,F.length,'duplicate precache entries');
for(const u of F){ if(u==='./')continue; assert.ok(fs.existsSync(path.join(root,u.split('?')[0])),'missing precache '+u); }
assert.ok(sw.includes('Promise.allSettled'),'resilient precache');
// index refs exist + v105
const idx=fs.readFileSync(path.join(root,'index.html'),'utf8');
for(const m of idx.matchAll(/(?:src|href)="([^"]+)"/g)){const u=m[1].split('?')[0]; if(!u.startsWith('http'))assert.ok(fs.existsSync(path.join(root,u)),'missing index ref '+u);}
assert.ok(idx.includes('?v=112'));assert.ok(!idx.includes('?v=111'));
// save schema/validation/corrupt/export-import in fake storage
let store={'ihk-course-xp-v1':'{corrupt','ihk-unified-save-v111':JSON.stringify({version:'v111',at:1,entries:{'ihk-course-xp-v1':JSON.stringify({modules:{recht:135}}),'evil-key':'{}'}})};
global.window={localStorage:{getItem:k=>store[k]??null,setItem:(k,v)=>{store[k]=String(v);}},addEventListener(){}};
delete require.cache[require.resolve('../save.js')];
const save=require('../save.js');
assert.strictEqual(save.VERSION,'v112');assert.strictEqual(save.SCHEMA_VERSION,2);
assert.strictEqual(JSON.parse(store['ihk-course-xp-v1']).modules.recht,135,'corrupt entry restored');
assert.ok(!('evil-key' in JSON.parse(store['ihk-unified-save-v112']).entries),'unknown key filtered');
assert.strictEqual(save.validEntry('ihk-course-xp-v1','{bad'),false);
assert.strictEqual(save.validateSnapshot({schemaVersion:99,entries:{}}),false);
const api=global.window.UnifiedSave;assert.ok(api.exportBackup&&api.importBackup);
const backup=api.exportBackup();store['ihk-course-xp-v1']='{}';
assert.strictEqual(api.importBackup(backup),true);
assert.strictEqual(JSON.parse(store['ihk-course-xp-v1']).modules.recht,135,'import restores');
assert.strictEqual(api.importBackup('{"app":"x"}'),false);
assert.ok(api.status().lastError.includes('Import failed'),'visible save/import error');
assert.ok(save.XP_POLICY.fun.includes('never prove'));
assert.strictEqual(save.CONTENT_SOURCE_FLAGS.status,'NEEDS_LEGAL_REVIEW');
assert.strictEqual(save.CONTENT_SOURCE_FLAGS.officialIhk,false);
// syntax all root js
const {execFileSync}=require('child_process');
for(const f of fs.readdirSync(root).filter(f=>f.endsWith('.js')))execFileSync(process.execPath,['--check',path.join(root,f)]);
// v102 wanted RP pure model: stars, police escalation, escape, arrest, prison, fine
delete global.window;
const t3=require('../three3d.js');
assert.strictEqual(t3.WANTED_FINE,50);assert.strictEqual(t3.WANTED_PRISON_SECONDS,120);
assert.strictEqual(t3.wantedLevel(1).police,2);assert.strictEqual(t3.wantedLevel(2).police,4);
assert.strictEqual(t3.wantedLevel(3).armored,1);assert.strictEqual(t3.wantedLevel(3).autoWeapons,true);
assert.strictEqual(t3.wantedLevel(4).helicopter,true);assert.strictEqual(t3.wantedLevel(5).police,10);
let w=t3.createWantedState();
w=t3.wantedOffense(w,'punch').state;assert.strictEqual(w.stars,1,'punch = 1 star, 2 police');
w=t3.wantedOffense(w,'weapon').state;assert.strictEqual(w.stars,3,'weapon misuse +2 stars');
w=t3.wantedOffense(w,'police-fight').state;assert.strictEqual(w.stars,4,'fighting police +1 star');
// smart AI roles: lead intercepts ahead, blocker further ahead, flankers split sides
const lead=t3.policeTarget({x:65,z:2,heading:Math.PI/2},{x:4,z:0},0,2);
const block=t3.policeTarget({x:65,z:2,heading:Math.PI/2},{x:4,z:0},3,3);
const fl=t3.policeTarget({x:65,z:2,heading:Math.PI/2},{x:4,z:0},1,2);
const fr=t3.policeTarget({x:65,z:2,heading:Math.PI/2},{x:4,z:0},2,2);
assert.strictEqual(lead.role,'lead');assert.strictEqual(block.role,'block');
assert.ok(block.x>lead.x,'blocker runs ahead to cut off escape');
assert.ok(fl.z!==fr.z,'flankers split to both sides');
// escape: break line of sight long enough, stars decay to zero
let e=t3.wantedOffense(t3.createWantedState(),'punch').state,ev='';
for(let i=0;i<200&&e.stars;i++){const r=t3.wantedStep(e,0.25,{nearest:99,visible:false});e=r.state;ev=r.event;}
assert.strictEqual(e.stars,0);assert.strictEqual(ev,'escaped');assert.strictEqual(e.phase,'free');
// arrest: police close + player stationary fills catch meter -> prison 120s
let a=t3.wantedOffense(t3.createWantedState(),'weapon').state;
for(let i=0;i<80&&a.phase!=='prison';i++)a=t3.wantedStep(a,0.25,{nearest:1.2,visible:true,playerSpeed:0}).state;
assert.strictEqual(a.phase,'prison');assert.strictEqual(a.prisonLeft,120);assert.strictEqual(a.arrests,1);
// prison countdown releases; $50 fine release clears stars
let pr=a;for(let i=0;i<500&&pr.phase==='prison';i++)pr=t3.wantedStep(pr,0.25,{}).state;
assert.strictEqual(pr.phase,'released');
const paid=t3.wantedRelease(a,true);
assert.strictEqual(paid.stars,0);assert.strictEqual(paid.phase,'free');assert.strictEqual(paid.finesPaid,50);
// bigger characters + closer camera + reference-blue police in source
const t3src=fs.readFileSync(path.join(root,'three3d.js'),'utf8');
assert.ok(t3src.includes('safeHeight(av.height)*SECURITY103.scale'),'officer big v104 scale');
assert.ok(t3src.includes('setScalar(SECURITY103.scale)'),'partner same scale as officer');
assert.ok(t3src.includes('var d0=5.3'),'close city camera');
assert.ok(t3src.includes('0x1246c8')&&t3src.includes('gold cap band'),'royal-blue police, gold cap band');
assert.ok(t3src.includes('startSiren')&&t3src.includes('payWantedFine'),'sirens + $50 fine');
console.log('audit tests PASS',F.length,'precache entries');

// v104 blue big-head security officer + partner, same scale (uploaded reference)
assert.strictEqual(t3.SECURITY103.scale,1.38);
assert.strictEqual(t3.SECURITY103.headScale,1.18);
assert.strictEqual(t3.SECURITY103.blue,0x2f4d7d);
assert.strictEqual(t3.SECURITY103.partnerSameScale,true);
assert.strictEqual(t3.DEFAULT_AVATAR.uniform,'#2f4d7d','blue uniform default');
for(const marker of ['v107-head-band','v107-gold-epaulette','v107-gold-cuff','v107-big-pale-hand','v107-chest-pocket','v107-tie','v107-shin-guard','v107-big-rounded-shoe','applyChibi103','v107-female-long-hair-back','v107-female-long-hair-side','v107-female-uniform-skirt','v107-female-gold-waist'])
  assert.ok(t3src.includes(marker),'missing '+marker);
assert.ok((t3src.match(/applyChibi103\(T,mat,/g)||[]).length>=2,'officer and partner both restyled');
console.log('v107 character tests PASS');

// v104 blue police cars in street: gold badge/stripe, red+blue lights, parked cars
for(const marker of ['v107-police-car-blue-body','v107-police-car-gold-badge','v107-police-car-gold-stripe','v107-police-red-light','v107-police-blue-light','v107-police-front-strobe','v107-parked-police-car','W.parkedCars'])
  assert.ok(t3src.includes(marker),'missing '+marker);
assert.ok(t3src.includes('var bodyCol=armored?DARK:BLUE'),'blue police car body');
console.log('v107 police car tests PASS');

// v105 steal police car with partner + car controls
let st=t3.wantedOffense(t3.createWantedState(),'steal-police-car');
assert.strictEqual(st.state.stars,2,'stealing police car = +2 stars');
assert.strictEqual(st.state.lastOffense,'steal-police-car');
st=t3.wantedOffense(st.state,'crash-stolen-police-car');
assert.strictEqual(st.state.stars,3,'crash in stolen car +1 star');
assert.strictEqual(t3.PARKED_POLICE.length,2,'two stealable parked police cars');
for(const marker of ['stealPoliceCar','enterCarCommon','exitCarCommon','carButton','toggleCarSiren','t3d-steal-btn','t3d-car-controls','data-car="gas"','data-car="brake"','data-car="left"','data-car="right"','data-car="start"','data-car="stop"','data-car="siren"','data-car="exit"'])
  assert.ok(t3src.includes(marker),'missing '+marker);
console.log('v107 steal police car + controls tests PASS');

// v107 open-world RP city: districts, buildings, missions, map, weather
assert.strictEqual(t3.CITY_BUILDINGS.length,24,'24 registry buildings');
assert.strictEqual(t3.CITY_MISSIONS.length,10,'10 city missions');
assert.strictEqual(t3.districtAt(34,-24).id,'security');
assert.ok(t3.CITY_BOUNDS.maxX>t3.CITY_BOUNDS.minX);
const enterable=t3.CITY_BUILDINGS.filter(b=>b.enterable);
assert.ok(enterable.length>=7,'enterable buildings');
for(const b of t3.CITY_BUILDINGS){
  const d=t3.buildingDoor(b);
  assert.ok(d.x>=t3.CITY_BOUNDS.minX-6&&d.x<=t3.CITY_BOUNDS.maxX+6,b.id+' door in/near bounds');
}
const cols=t3.cityColliders();
assert.ok(cols.length>20,'city colliders from registry');
// door gap: point just inside an enterable door is not inside a collider
const pol=t3.buildingById('police'),pd=t3.buildingDoor(pol);
assert.ok(!cols.some(c=>pd.x>c.minX&&pd.x<c.maxX&&pd.z-1.2>c.minZ&&pd.z-1.2<c.maxZ),
  'police door gap is walkable');
for(const m of t3.CITY_MISSIONS){
  assert.strictEqual(m.opts.filter(o=>o[2]===1).length,1,m.id+' one correct option');
  assert.ok(m.legal&&m.sFa&&m.sDe,m.id+' legal basis + fa/de scenario');
}
const proj=t3.mapProject(63,1,{zoom:1,cx:63,cz:1},260,260);
assert.ok(Math.abs(proj.x-130)<2&&Math.abs(proj.y-130)<2,'map projection centre');
assert.strictEqual(t3.trafficLightState(1,0),'green');
assert.strictEqual(t3.trafficLightState(8,0),'red');
let car={x:36,z:3.25,route:[[94,3.25],[94,-15.05]],wpi:0,speed:5,cruise:5,heading:Math.PI/2};
for(let i=0;i<80;i++)car=t3.trafficStep(car,0.05,{t:8,people:[]});
assert.ok(car.speed<1&&car.x<42,'traffic stops before red light, x='+car.x);
let car2={x:60,z:3.25,route:[[94,3.25]],wpi:0,speed:5,cruise:5,heading:Math.PI/2};
for(let i=0;i<40;i++)car2=t3.trafficStep(car2,0.05,{t:1,people:[{x:63,z:3.25}]});
assert.strictEqual(car2.speed,0,'traffic stops for pedestrian ahead');
assert.ok(t3.envState(600,'clear').dayF>0.9,'daylight default');
assert.ok(t3.envState(60,'clear').ambient>=0.55,'faces readable at night');
assert.strictEqual(t3.envState(600,'rain').rain,true);
assert.strictEqual(t3.clockText(600),'10:00');
for(const k of ['map','buildings','npc','traffic','missions','navigation','weather','glb','radio','tablet','contracts','scoring'])
  assert.ok(t3.CITY_MODULES[k],'module '+k);
assert.ok(t3.GLB_MODELS.officer.endsWith('officer.glb'));
console.log('v107 open-world city tests PASS');

// v107 intelligent citizens: identity, routine, memory, dialogue, reactions, LOD
assert.strictEqual(t3.CITIZEN_ROSTER.length,22,'22 named citizens');
assert.strictEqual(new Set(t3.CITIZEN_ROSTER.map(c=>c.id)).size,22,'unique citizen ids');
const lena=t3.CITIZEN_ROSTER[0];
assert.strictEqual(t3.citizenRoutine(lena,600).place,'hospital','Lena at work 10:00');
let mem=t3.citizenRemember({},'lena','help','medical');
assert.strictEqual(t3.citizenMemory(mem,'lena').helped,1);
assert.ok(t3.citizenMemory(mem,'lena').attitude>0,'help builds trust');
mem=t3.citizenRemember(mem,'lena','hurt');
assert.ok(t3.citizenMemory(mem,'lena').attitude<12,'hurt destroys trust');
assert.ok(t3.citizenDialogue(lena,{memory:{},minutes:600}).greet.fa.length>3);
assert.ok(['flee','call-police'].includes(t3.citizenReact(lena,'weapon').action));
assert.strictEqual(t3.lodLevel(5).label,true);
assert.strictEqual(t3.lodLevel(60).anim,false);
let npc={x:50,z:-1.6,state:'walking',route:[[80,-1.6],[80,7.2]],wpi:0,speed:1.2,phase:0};
for(let i=0;i<30;i++)npc=t3.npcStep(npc,0.05,{others:[]});
assert.ok(npc.x>50,'citizen walks sidewalk route');
console.log('v107 intelligent citizens tests PASS');

// v107 living world: career, story, reputation, economy, events, radio
assert.strictEqual(t3.careerState(320,3).rank.id,'officer');
assert.ok(t3.storyState(0,0,[]).chapter,'first story chapter available');
assert.ok(t3.reputationStep({citizens:0,employer:0,police:0},'mission').citizens>0);
assert.ok(t3.reputationStep({citizens:0,employer:0,police:0},'punch').citizens<0);
assert.ok(t3.economyState(5000,4800).shiftPay>0);
assert.strictEqual(t3.RANDOM_EVENTS.length,6);
assert.ok(t3.randomEventFor(3).id);
assert.ok(t3.radioLine(0).fa&&t3.radioLine(0).de);
console.log('v107 living world tests PASS');

// v107 priority: radio teammate, tablet, contracts, server scoring idempotency
assert.strictEqual(t3.TEAMMATES.length,3);
assert.ok(t3.radioStatus({wanted:2}).channel.includes('CH-2'),'wanted switches radio channel');
assert.strictEqual(t3.SECURITY_CONTRACTS.length,5);
const cprog=t3.contractProgress(t3.contractById('retail-patrol'),{visits:{mall:true},done:{}});
assert.strictEqual(cprog.doneCount,1);assert.strictEqual(cprog.complete,false);
const id1=t3.makeAttemptId(()=>0.5);
assert.ok(/^[0-9a-f-]{36}$/.test(id1),'uuid idempotency key');
let enq=t3.enqueueSubmission([],{client_attempt_id:id1,kind:'mission',refId:'theft',day:'2026-12-26',xp:15,euro:300});
assert.strictEqual(enq.added,true);
let dup=t3.enqueueSubmission(enq.outbox,{client_attempt_id:t3.makeAttemptId(),kind:'mission',refId:'theft',day:'2026-12-26',xp:15,euro:300});
assert.strictEqual(dup.added,false,'same kind+ref+day never double-scored');
let dup2=t3.enqueueSubmission(enq.outbox,{client_attempt_id:id1,kind:'event',refId:'drunk',day:'2026-12-26'});
assert.strictEqual(dup2.added,false,'same idempotency key never re-added');
let acked=t3.applyServerAck(enq.outbox,id1,{ok:true,idempotent_replay:true,xp:15,euro:300});
assert.strictEqual(t3.outboxSummary(acked).replayed,1,'server replay accepted safely');
let failed=t3.applyServerAck(enq.outbox,id1,{ok:false,error:'offline',now:1000});
assert.strictEqual(failed[0].status,'pending');
assert.ok(failed[0].nextRetryAt>1000,'retry backoff scheduled, same key reused');
assert.ok(t3.retryDelayMs(20)<=300000,'backoff capped');
for(const marker of ['openTablet','t3d-tablet-btn','t3d-radio-hud','radioAction',
  'recordScored','syncScoringOutbox','Idempotency-Key','submit_city_mission_v1',
  'openWardrobeEquipment','t3d-wardrobe-btn','exitToCity','t3d-exit-city-btn',
  'خروج به شهر','کمد و تجهیزات','openWorldCity','applyEnv3D','loadGlbCharacters',
  'v107-female-long-hair-back','v107-female-uniform-skirt','feminine narrower'])
  assert.ok(t3src.includes(marker),'missing '+marker);
const css=fs.readFileSync(path.join(root,'three3d.css'),'utf8');
for(const marker of ['.t3d-quickbar','.t3d-radio-hud','.t3d-exit-city-btn','HUD no-overlap'])
  assert.ok(css.includes(marker),'missing css '+marker);
const sql=fs.readFileSync(path.join(root,'supabase-v2-2/schema_city_rp_v1.sql'),'utf8');
assert.ok(sql.includes('unique (user_id, client_attempt_id)'),'server idempotency unique key');
assert.ok(sql.includes('idempotent_replay'),'server replay response');
assert.ok(sql.includes('security definer'),'server scoring RPC definer');
assert.ok(save.KEYS.includes('ihk-city-rp-v107'),'city RP in unified save');
console.log('v107 priority radio/tablet/contracts/scoring tests PASS');

// v107 apartment/exit/face modules integrated, duplicates removed
const apt=require('../apartment-v107.js');
const exitMod=require('../apartment-exit-v107.js');
const faceMod=require('../character-face-v107.js');
assert.strictEqual(apt.validate().ok,true,apt.validate().errors.join(';'));
assert.strictEqual(new Set(apt.FIXTURES.map(f=>f.id)).size,apt.FIXTURES.length,'fixture ids unique');
for(const f of apt.FIXTURES)assert.ok(f.fa&&f.de&&f.label,f.id+' bilingual label');
assert.strictEqual(t3.APT107.exit.x,0);assert.strictEqual(t3.APT107.exit.z,6.6);
const doorIt=t3.INTERACTS.find(i=>i.id==='door');
assert.strictEqual(doorIt.x,apt.EXIT.interact.x,'interact x aligned with door');
assert.strictEqual(doorIt.z,apt.EXIT.interact.z,'interact z aligned with door');
assert.ok(t3.BOUNDS.apartment.maxZ>=apt.EXIT.thresholdZ,'bounds reach threshold');
const walls=apt.wallColliders();
assert.strictEqual(walls[0].maxX,-apt.EXIT.doorHalf);assert.strictEqual(walls[1].minX,apt.EXIT.doorHalf);
let ex=exitMod.createExitState(apt);
assert.strictEqual(ex.canPass({x:0,z:6.6}),false,'closed door blocks');
assert.strictEqual(ex.collider().enabled,true,'closed door collider on');
ex.openDoor();for(let i=0;i<30;i++)ex.update(0.05);
assert.ok(ex.angle<-1.4,'door animates open');
assert.strictEqual(ex.collider().enabled,false,'open door collider off');
assert.strictEqual(ex.crossed({x:0,z:apt.EXIT.thresholdZ}),true,'cross threshold when open');
assert.strictEqual(ex.crossed({x:2,z:apt.EXIT.thresholdZ}),false,'wall still blocks beside door');
ex.closeDoor();assert.strictEqual(ex.canPass({x:0,z:6.6}),false,'reclosed door blocks');
assert.strictEqual(faceMod.preset('female').longHair,true);
assert.strictEqual(faceMod.preset('female').lashes,true);
assert.strictEqual(faceMod.preset('male').beard,true);
class FakeGroup{constructor(){this.children=[];}add(c){this.children.push(c);c.parent=this;}}
class FakeMesh{constructor(g,m){this.geometry=g;this.material=m;this.position={set(x,y,z){this.x=x;this.y=y;this.z=z;}};this.scale={set(x,y,z){this.x=x;this.y=y;this.z=z;}};this.rotation={};}}
const FakeTHREE={Group:FakeGroup,Mesh:FakeMesh,
 SphereGeometry:class{},BoxGeometry:class{},MeshStandardMaterial:class{constructor(o){Object.assign(this,o);}}};
for(const g of ['male','female']){
 const head=new FakeGroup();const r=faceMod.enhanceFace(FakeTHREE,head,g);
 const names=r.group.children.map(c=>c.name);
 for(const n of ['v107-eye-white-left','v107-iris-right','v107-eyelid-left','v107-brow-right','v107-nose-bridge','v107-upper-lip','v107-ear-left'])
  assert.ok(names.includes(n),g+' face '+n);
}
const femHead=new FakeGroup();const fem=faceMod.enhanceFace(FakeTHREE,femHead,'female');
assert.ok(fem.group.children.some(c=>c.name==='v107-lashes-left'),'female lashes');
assert.ok(fem.group.children.some(c=>c.name==='v107-long-hair-back'),'female long hair');
for(const marker of ['apartmentV107','S.exit107','createApartmentExit','wallColliders',
  'enhanceFace(T,procFace,"male"','enhanceFace(T,procFace,"female"',
  'procFace.visible=true; /* v107 base face stays under photo */',
  'v107-fixture-label','exit107.crossed','exit107.update(dt)'])
 assert.ok(t3src.includes(marker),'missing '+marker);
assert.ok(!t3src.includes('var door=box(-0.88,1.42,6.18'),'duplicate static door panel removed');
assert.ok(!t3src.includes('box(-5.6,1.15,1.8,1.4,2.3,2.6'),'duplicate closed wardrobe removed');
assert.ok(idx.includes('apartment-v107.js?v=112')&&idx.includes('apartment-exit-v107.js?v=112')&&idx.includes('character-face-v107.js?v=112'),'modules loaded before three3d');
assert.ok(idx.indexOf('apartment-v107.js')<idx.indexOf('three3d.js'),'module order');
console.log('v107 apartment/exit/face tests PASS');

// v110 separate ApartmentScene / CityScene, one renderer, active only
assert.strictEqual(t3.sceneIdForZone('apartment'),'apartment');
assert.strictEqual(t3.sceneIdForZone('city'),'city');
assert.strictEqual(t3.sceneIdForZone('academy'),'city','academy in CityScene');
assert.strictEqual(t3.sceneIdForZone('prison'),'city','prison in CityScene');
const shared={player:{x:0,z:1.5,heading:3},companion:{talks:7},outfit:{uniform:'#2f4d7d'},
 mission:{active:'theft'},progress:{xp:150,money:26520}};
let ss=t3.createSceneState('apartment',shared);
t3.tickSceneState(ss,true);t3.tickSceneState(ss,true);
assert.strictEqual(ss.renders.apartment,2);assert.strictEqual(ss.renders.city,0,'inactive city never rendered');
ss=t3.transitionSceneState(ss,'city');
assert.strictEqual(ss.active,'city');assert.strictEqual(ss.switches,1);
assert.strictEqual(ss.player,shared.player,'player object preserved');
assert.strictEqual(ss.companion,shared.companion,'companion preserved');
assert.strictEqual(ss.outfit,shared.outfit,'outfit preserved');
assert.strictEqual(ss.mission,shared.mission,'mission preserved');
assert.strictEqual(ss.progress,shared.progress,'progress preserved');
t3.tickSceneState(ss,true);
assert.strictEqual(ss.renders.city,1);assert.strictEqual(ss.updates.apartment,2,'inactive apartment not updated');
ss=t3.transitionSceneState(ss,'academy');
assert.strictEqual(ss.switches,1,'academy stays in CityScene, no switch');
ss=t3.transitionSceneState(ss,'apartment');
assert.strictEqual(ss.active,'apartment');assert.strictEqual(ss.switches,2);
assert.strictEqual(ss.progress.xp,150,'XP untouched by transfers');
for(const marker of ['apartmentScene.name="ApartmentScene"','cityScene.name="CityScene"',
 'S.scenes={apartment:apartmentScene,city:cityScene}','function activateScene(zone)',
 'activateScene(zone); /* one renderer','S.collidersByScene',
 'if(S.activeSceneId==="city"){updateWanted(dt);livingWorldTick(dt);}',
 'animateCompanion(dt);if(S.activeSceneId==="city"){animateCityLife(dt);syncWanted3D(dt);}',
 'tickSceneState(S.sceneState,true);S.renderer.render(S.scene,S.camera)'])
  assert.ok(t3src.includes(marker),'missing scene marker '+marker);
assert.strictEqual((t3src.match(/new T\.WebGLRenderer/g)||[]).length,1,'exactly one renderer');
assert.strictEqual((t3src.match(/new T\.Scene\(\)/g)||[]).length,2,'exactly two scenes');
assert.strictEqual((t3src.match(/\.render\(S\.scene/g)||[]).length,1,'only active scene rendered');
console.log('v110 separate scenes / one renderer tests PASS');

/* v110 audit high-priority fixes */
(function(){
 const fs=require('fs'),assert=require('assert');
 const sw=fs.readFileSync('sw.js','utf8');
 assert(sw.includes('startsWith("fachkraft-slides-")'),'SW must only delete own caches');
 assert(!/filter\(x=>x!==C\)/.test(sw),'SW must not delete other apps caches');
 const t=fs.readFileSync('three3d.js','utf8');
 assert(t.includes('openMallMission'),'mall scenario exists');
 const mallBlock=t.slice(t.indexOf('if(it.id==="mall")'),t.indexOf('if(it.id==="mall")')+180);
 assert(!mallBlock.includes('claimWorldReward'),'arrival at mall must not pay instantly');
 assert(t.includes('mall-report'),'report step before reward');
 assert(fs.existsSync('.github/workflows/ci.yml'),'CI workflow present');
 assert(fs.readFileSync('.github/workflows/ci.yml','utf8').includes('npm test'),'CI runs tests');
 global.window=undefined;
 const save=require('../save.js');
 const xp=JSON.parse(save.clampEntry('ihk-course-xp-v1',JSON.stringify({modules:{recht:99999}})));
 assert.strictEqual(xp.modules.recht,300,'XP clamped');
 const w=JSON.parse(save.clampEntry('ihk-wallet-shop-v1',JSON.stringify({balance:1e12,energy:500})));
 assert.strictEqual(w.balance,10000000);assert.strictEqual(w.energy,100);
 console.log('v110 audit fixes tests PASS');
})();

/* v110 compact HUD + physical buildings + compact prison */
(function(){
 const fs=require('fs'),assert=require('assert');
 const css=fs.readFileSync('three3d.css','utf8'),t=fs.readFileSync('three3d.js','utf8');
 assert(css.includes('v112 compact HUD'),'compact HUD css');
 assert(css.includes('.t3d-overlay.t3d-in-prison .t3d-quickbar'),'prison hides quickbar');
 assert(css.includes('width:min(340px,78vw)'),'prison compact sheet');
 assert(t.includes('v112 compact: stars + police count'),'wanted one line');
 assert(!t.includes('lv.equipmentFa+"<br>'),'wanted essay removed');
 assert(t.includes('v112 physical buildings'),'physical buildings');
 assert(t.includes('/* plinth */')&&t.includes('/* canopy */')&&t.includes('/* glass door */'),'building details');
 assert(!t.includes('پشت میله‌ها هستید. دست‌ها بسته'),'prison long text removed');
 console.log('v110 compact HUD / physical buildings / prison tests PASS');
})();
/* v110 prison walk + cloud fixes */
(function(){
 const assert=require('assert'),fs=require('fs'),t3=require('../three3d.js');
 assert.ok(t3.BOUNDS.prison.maxZ<3.8,'behind bars');
 const p={x:120,z:1.2,heading:Math.PI,zone:'prison',moving:true};
 const c=t3.companionStep({x:120,z:1.2,zone:'prison',heading:0},p,0.05);
 assert.ok(c.x>=t3.BOUNDS.prison.minX&&c.x<=t3.BOUNDS.prison.maxX&&c.z<=t3.BOUNDS.prison.maxZ,'partner walks inside prison');
 const t=fs.readFileSync('three3d.js','utf8'),css=fs.readFileSync('three3d.css','utf8');
 assert(t.includes('v112 bright city')&&t.includes('v112 street life'),'bright living city');
 assert(t.includes('headScale:1.18'),'natural head');
 assert(css.includes('.t3d-steal-btn{left:auto;right:8px'),'steal no overlap');
 console.log('v110 prison walk / cloud fixes tests PASS');
})();
/* v111 buildings visible + realistic cars + cloud fixes */
(function(){
 const assert=require('assert'),fs=require('fs');
 const t=fs.readFileSync('three3d.js','utf8'),css=fs.readFileSync('three3d.css','utf8');
 // solid building bodies (mall/security-hq had no body), facades, windows
 for(const m of ['v112 solid building bodies','v112-solid-building-','FACADE111',
   'dark window frame','bright glass','mullion V','floor bands',
   'missing storefront','storefront mullions','dark roof slab','v112-prison-annex'])
   assert.ok(t.includes(m),'missing building '+m);
 // realistic cars everywhere
 for(const m of ['function realCar111','v112-car-glass-cabin','v112-car-windshield',
   'v112-car-wheel','v112-car-hubcap','v112-car-wheel-arch','v112-car-headlight',
   'v112-car-taillight','v112-car-mirror','v112-car-grille','v112-car-front-bumper',
   'v112-car-plate-front','v112-patrol-car-body'])
   assert.ok(t.includes(m),'missing car '+m);
 assert.ok((t.match(/realCar111\(/g)||[]).length>=5,'police+patrol+traffic+old cars use realCar111');
 assert.ok(!t.includes('box(-0.15,armored?1.48:1.12'),'old box cabin gone');
 // XP single source
 assert.ok(t.includes('courseXpTotal111')&&t.includes('courseXpAward111'),'xp single source');
 assert.ok(t.includes('ihk-course-xp-v1'),'course key shared');
 assert.ok(!t.includes('if(!window.CourseXP){givenXp=xp'),'no second xp counter');
 // 2D cloud: bright, pseudo-3D facades, car shape, small figures, prison
 for(const m of ['drawCar2D','drawPerson2D','pseudo-3D facades','v112 bright city',
   'no huge circles','never pitch dark','زندان پلیس · Gefängnis'])
   assert.ok(t.includes(m),'missing 2d '+m);
 assert.ok(t.includes('scale=Math.min(w,h)/9.5'),'2d readable scale');
 assert.ok(!t.includes('/5.2'),'old huge 2d scale gone');
 // prison findable: minimap mapping + marker
 assert.ok(t.includes('prison cell mapping')&&t.includes('prison marker at police'),'prison on minimap');
 // HUD no-overlap final cascade
 assert.ok(css.includes('v112 HUD no-overlap'),'hud css');
 assert.ok(css.includes('.t3d-nav-label{display:none!important}'),'nav label hidden');
 console.log('v111 buildings/cars/cloud tests PASS');
})();
/* v112 modular equipment registry/renderer/wardrobe/inventory/presets/save */
(function(){
 const assert=require('assert'),fs=require('fs');
 const eq=require('../equipment-v112.js');
 assert.ok(eq.REGISTRY.length>=24,'registry items');
 assert.strictEqual(eq.SLOTS.length,12,'12 slots');
 for(const it of eq.REGISTRY){
   assert.ok(eq.slotById(it.slot),it.id+' slot exists');
   assert.ok(eq.ATTACH_POINTS[eq.attachPoint(it)],it.id+' attach point');
   assert.ok(it.fa&&it.de&&it.kind,it.id+' fa/de/kind');
 }
 let st=eq.defaultState();
 assert.strictEqual(st.preset,'patrol');
 assert.strictEqual(st.equipped.head,'cap-blue');
 assert.ok(eq.equippedItems(st).length>=10,'default equipped set');
 // equip owned / locked / unknown, one per slot
 let r=eq.equip(st,'cap-black');assert.ok(r.ok&&r.state.equipped.head==='cap-black');
 assert.strictEqual(r.attach,'head');
 r=eq.equip(st,'cap-gold');assert.ok(!r.ok&&r.reason==='locked'&&r.needXp===500);
 r=eq.equip(st,'nope');assert.ok(!r.ok);
 r=eq.unequip(st,'head');assert.ok(!r.state.equipped.head);
 // XP unlock
 const un=eq.unlockState(st,600);
 assert.ok(un.gained.includes('cap-gold')&&un.gained.includes('uniform-gala'),'xp unlock');
 r=eq.equip(un.state,'cap-gold');assert.ok(r.ok);
 // presets: locked skipped, owned applied
 r=eq.applyPreset(st,'gala');
 assert.ok(r.ok&&r.skipped.includes('cap-gold'),'gala locked skipped');
 assert.strictEqual(r.state.equipped.feet,'boots');
 r=eq.applyPreset(un.state,'gala');
 assert.strictEqual(r.state.equipped.head,'cap-gold');
 assert.strictEqual(r.state.preset,'gala');
 // custom preset save/apply + sanitize junk
 r=eq.saveCustomPreset(eq.equip(st,'torch').state,2);
 const r2=eq.applyCustomPreset(r.state,2);
 assert.ok(r2.ok&&r2.state.equipped.beltL==='torch');
 assert.ok(!eq.applyCustomPreset(st,3).ok,'empty custom slot');
 const junk=eq.sanitize({owned:['cap-blue','evil'],equipped:{head:'evil',vest:'cap-blue',beltL:'radio'},preset:'nope',custom:{1:{head:'cap-black',x:'y'}}});
 assert.ok(!junk.equipped.head&&!junk.equipped.vest&&junk.equipped.beltL==='radio','sanitize');
 assert.strictEqual(junk.custom[1].head,'cap-black');
 // save/load roundtrip with fake storage
 const store={};const fake={getItem:k=>store[k]??null,setItem:(k,v)=>{store[k]=v;}};
 eq.save(eq.equip(st,'torch').state,fake);
 assert.strictEqual(eq.load(fake).equipped.beltL,'torch','save roundtrip');
 assert.ok(store[eq.SAVE_KEY],'save key written');
 // integration: renderer, wardrobe UI, load order, precache, save keys
 const t=fs.readFileSync('three3d.js','utf8'),idx=fs.readFileSync('index.html','utf8'),
       sw=fs.readFileSync('sw.js','utf8'),save=fs.readFileSync('save.js','utf8');
 for(const m of ['renderEquipment112','v112-equipment','openWardrobeEquipment',
   'data-preset','data-eq-save','data-eq-load','loadEquipment','saveEquipment',
   'equipmentEquipped("holster-training")'])
   assert.ok(t.includes(m),'missing '+m);
 assert.ok(idx.indexOf('equipment-v112.js')<idx.indexOf('three3d.js'),'equipment loads first');
 assert.ok(sw.includes('equipment-v112.js?v=112'),'precache equipment');
 assert.ok(save.includes('ihk-equipment-v112'),'unified save includes equipment');
 console.log('v112 equipment tests PASS');
})();
