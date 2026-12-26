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
assert.ok(idx.includes('?v=124'));assert.ok(!idx.includes('?v=122'));
// save schema/validation/corrupt/export-import in fake storage
let store={'ihk-course-xp-v1':'{corrupt','ihk-unified-save-v114':JSON.stringify({version:'v114',at:1,entries:{'ihk-course-xp-v1':JSON.stringify({modules:{recht:135}}),'evil-key':'{}'}})};
global.window={localStorage:{getItem:k=>store[k]??null,setItem:(k,v)=>{store[k]=String(v);},removeItem:k=>{delete store[k];}},addEventListener(){}};
delete require.cache[require.resolve('../save.js')];
const save=require('../save.js');
assert.strictEqual(save.VERSION,'v124');assert.strictEqual(save.SCHEMA_VERSION,2);
assert.strictEqual(JSON.parse(store['ihk-course-xp-v1']).modules.recht,135,'corrupt entry restored');
assert.ok(!('evil-key' in JSON.parse(store['ihk-unified-save-v124']).entries),'unknown key filtered');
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
assert.ok(t3src.includes('var d0=5.9'),'v118 natural city camera for +17% characters');
assert.ok(t3src.includes('0x1246c8')&&t3src.includes('gold cap band'),'royal-blue police, gold cap band');
assert.ok(t3src.includes('startSiren')&&t3src.includes('payWantedFine'),'sirens + $50 fine');
console.log('audit tests PASS',F.length,'precache entries');

// v104 blue big-head security officer + partner, same scale (uploaded reference)
assert.strictEqual(t3.SECURITY103.scale,1.62); /* v118 +17% */
assert.strictEqual(t3.SECURITY103.headScale,1.12); /* v118 natural head */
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
assert.ok(idx.includes('apartment-v107.js?v=124')&&idx.includes('apartment-exit-v107.js?v=124')&&idx.includes('character-face-v107.js?v=124'),'modules loaded before three3d');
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
 'if(S.activeSceneId==="city"){updateWanted(dt);livingWorldTick(dt);',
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
 assert(t.includes('headScale:1.12'),'v118 natural head');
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
   'v116 responsive 2D scale','never pitch dark','زندان پلیس · Gefängnis'])
   assert.ok(t.includes(m),'missing 2d '+m);
 assert.ok(t.includes('Math.min(54,w/26,h/15.5)'),'2d readable scale');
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
 assert.ok(sw.includes('equipment-v112.js?v=124'),'precache equipment');
 assert.ok(save.includes('ihk-equipment-v112'),'unified save includes equipment');
 console.log('v112 equipment tests PASS');
})();
/* v113 Nintendo-inspired stylized reference characters + variety + poses */
(function(){
 const assert=require('assert'),fs=require('fs');
 const C=require('../characters-v113.js');
 assert.strictEqual(C.ART_STANDARD.id,'nintendo-inspired-stylized-3d-v1');
 assert.ok(C.ART_STANDARD.rules.includes('original-art-no-copied-assets'));
 // four reference characters + police, distinct silhouettes/equipment
 for(const id of ['officer-male','officer-female','citizen-male','citizen-female','police']){
   const p=C.profile(id);assert.strictEqual(p.id,id);assert.ok(p.fa&&p.de,id+' fa/de');}
 assert.strictEqual(C.profile('officer-female').hairStyle,'long');
 assert.strictEqual(C.profile('officer-female').skirt,true);
 assert.strictEqual(C.profile('officer-male').beard,true);
 for(const eq of ['radio','bodycam','vest','duty-belt','flashlight','handcuffs','first-aid'])
   assert.ok(C.profile('officer-male').equipment.includes(eq),'officer kit '+eq);
 // deterministic citizen variety: same seed same variant, roster all distinct
 const roster=['lena','jonas','mia','paul','sara','omar','emma','finn','nora',
  'leo','anna','max','lisa','tim','julia','ben','hanna','david','sofia',
  'noah','marie','elias'];
 const fem=new Set(['lena','mia','sara','emma','nora','anna','lisa','julia',
  'hanna','sofia','marie']);
 const keys=roster.map(id=>C.citizenVariant(id,fem.has(id)?'female':'male').key);
 assert.strictEqual(new Set(keys).size,roster.length,'no duplicated NPCs');
 assert.deepStrictEqual(C.citizenVariant('lena','female'),
   C.citizenVariant('lena','female'),'deterministic variant');
 const v=C.citizenVariant('mia','female');
 assert.ok(v.height>=0.92&&v.height<=1.08&&v.build>=0.88,'variant proportions');
 // pose clips: walk arms oppose legs, run bigger, punch/kick/guard/handcuff
 const walk=C.poseAt('walk',0.225);
 assert.ok(walk.legLX>0.3&&walk.armLX<-0.2,'walk counter-swing');
 const run=C.poseAt('run',0.1375);
 assert.ok(Math.abs(run.legLX)>Math.abs(walk.legLX),'run amplitude > walk');
 const punch=C.poseAt('punch',0.16);
 assert.ok(punch.armRX<-1.4&&punch.elbowRX>-0.2,'punch arm extended');
 assert.ok(C.poseAt('punch',0).armRX>-0.1,'punch starts neutral');
 const kick=C.poseAt('kick',0.24);
 assert.ok(kick.legRX<-1.2,'kick leg extended');
 const guard=C.poseAt('guard',0);
 assert.ok(guard.armLX<-0.7&&guard.elbowLX<-1.4,'guard forearms up');
 const cuff=C.poseAt('handcuff',1.2);
 assert.ok(cuff.armLX<-0.9&&cuff.armRX<-0.9&&cuff.headX>0.15,'handcuff both hands fwd');
 const talk=C.poseAt('talk',0.2);
 assert.ok(Math.abs(talk.headX)>0.01||Math.abs(talk.armRX+0.55)>0.05,'talk gesture');
 const sit=C.poseAt('sit',0);
 assert.strictEqual(sit.legLX,-1.42);assert.strictEqual(sit.kneeLX,1.38);
 for(const clip of Object.keys(C.CLIPS)){
   const p=C.poseAt(clip,0.3);
   for(const k of Object.keys(p))assert.ok(isFinite(p[k]),clip+' '+k+' finite');}
 // expressions + blink
 assert.ok(C.EXPRESSIONS.happy.mouthCurve>C.EXPRESSIONS.serious.mouthCurve);
 assert.strictEqual(C.blinkAt(0),0);assert.ok(C.blinkAt(3.575)>0.9,'blink peak');
 // builder with fake THREE: named stylized parts + skeleton indices
 class V{constructor(){this.x=0;this.y=0;this.z=0;}
   set(x,y,z){this.x=x;this.y=y;this.z=z;}}
 class Obj{constructor(){this.children=[];this.position=new V();
     this.rotation=new V();this.scale=new V();this.scale.set=(x,y,z)=>{
       this.scale.x=x;this.scale.y=y;this.scale.z=z;};
     this.scale.setScalar=s=>{this.scale.x=this.scale.y=this.scale.z=s;};
     this.userData={};this.name='';this.visible=true;}
   add(c){c.parent=this;this.children.push(c);return c;}
   traverse(fn){fn(this);this.children.forEach(c=>c.traverse&&c.traverse(fn));}}
 class Mesh extends Obj{constructor(geo,mat){super();this.isMesh=true;
   this.geometry=geo;this.material=mat;}}
 const FakeTHREE={Group:Obj,Mesh,
   SphereGeometry:class{},CylinderGeometry:class{},BoxGeometry:class{},
   TorusGeometry:class{},Color:class{constructor(c){this.c=c;}},
   PointLight:class extends Obj{},DoubleSide:2};
 const mat=c=>({color:c,emissive:null,transparent:false,opacity:1});
 function names(ch){const out=[];ch.g.traverse(o=>{if(o.name)out.push(o.name);});
   return out;}
 const om=C.buildCharacter113(FakeTHREE,mat,'officer-male');
 const omN=names(om);
 for(const m of ['v113-head','v113-eye-white-left','v113-iris-right',
   'v113-eye-highlight-left','v113-brow-left','v113-blush-left','v113-mouth',
   'v113-hair-pompadour','v113-beard','v113-cap','v113-radio','v113-bodycam',
   'v113-vest-front','v113-badge','v113-epaulette','v113-duty-belt',
   'v113-flashlight','v113-first-aid','v113-flag-de','v113-hand',
   'v113-thumb','v113-shoe','v113-shoe-sole'])
   assert.ok(omN.includes(m),'officer-male missing '+m);
 assert.strictEqual(om.elbowL,om.armL.children[3],'elbow index 3 preserved');
 assert.strictEqual(om.kneeL,om.legL.children[2],'knee index 2 preserved');
 assert.strictEqual(om.hips.position.y,0.96,'hips skeleton y');
 assert.strictEqual(om.ak.visible,false,'training weapon hidden by default');
 const of=C.buildCharacter113(FakeTHREE,mat,'officer-female');
 const ofN=names(of);
 for(const m of ['v113-hair-long-back','v113-lashes-left','v113-skirt',
   'v113-skirt-hem','v113-hair-clip','v113-female-chest'])
   assert.ok(ofN.includes(m),'officer-female missing '+m);
 assert.strictEqual(of.cuffs.name,'partner-handcuffs');
 const cm=C.buildCharacter113(FakeTHREE,mat,'citizen-male',
   {variant:C.citizenVariant('jonas','male')});
 assert.ok(names(cm).includes('v113-eye-white-right'),'citizen expressive eyes');
 assert.ok(!names(cm).includes('v113-radio'),'citizen has no officer kit');
 // applyPose + setExpression on built character
 C.applyPose(om,C.poseAt('guard',0),1);
 assert.ok(om.armL.rotation.x<-0.7&&om.elbowL.rotation.x<-1.4,'applyPose guard');
 C.setExpression(om,'happy');assert.strictEqual(om.expression,'happy');
 assert.ok(om.face.eyes[0].scale.y<om.face.eyes[0].userData.baseY,'happy eyes');
 // integration: load order, precache, delegates, standard doc
 const t=fs.readFileSync('three3d.js','utf8'),idx=fs.readFileSync('index.html','utf8'),
       sw=fs.readFileSync('sw.js','utf8');
 assert.ok(idx.indexOf('characters-v113.js')<idx.indexOf('three3d.js'),
   'characters load before three3d');
 assert.ok(sw.includes('characters-v113.js?v=124'),'precache characters');
 for(const m of ['v113 stylized reference officer (male)',
   'v113 stylized reference officer (female)','v113 stylized citizen',
   'v113 stylized police','v113 punch via animation manager',
   'v113 talk via manager + speech face','CharactersV113:CharactersV113'])
   assert.ok(t.includes(m),'missing integration '+m);
 assert.ok(fs.existsSync('CHARACTER_VISUAL_QUALITY_STANDARD.md'),'standard doc');
 console.log('v113 stylized characters tests PASS');
})();
/* v113 animation manager registry/blending + facial retarget + licenses */
(function(){
 const assert=require('assert'),fs=require('fs');
 const C=require('../characters-v113.js');
 // registry metadata complete
 const all=C.listAnimations();
 assert.strictEqual(all.length,Object.keys(C.CLIPS).length,'registry = clips');
 for(const a of all){assert.ok(a.fa&&a.de&&a.duration>0&&a.category,a.id+' meta');
   assert.strictEqual(a.license,'project-original',a.id+' license');
   assert.strictEqual(a.retarget,'skeleton-v113',a.id+' retarget');}
 assert.ok(C.listAnimations('locomotion').some(a=>a.id==='walk'));
 assert.ok(C.listAnimations('action').some(a=>a.id==='handcuff'));
 assert.strictEqual(C.animationById('nope'),null);
 assert.strictEqual(C.registerAnimation('bad',{}).ok,false,'reject no duration');
 assert.strictEqual(C.registerAnimation('bad2',{duration:1}).ok,false,
   'reject no pose fn');
 assert.strictEqual(C.registerAnimation('salute',{duration:1,loop:false,
   fa:'سلام نظامی',de:'Salut',pose:t=>C.poseAt('wave',t)}).ok,true,'register clip');
 // blending math
 const b=C.blendPoses({armRX:0,legLX:1},{armRX:-1,legLX:1},0.25);
 assert.strictEqual(b.armRX,-0.25);assert.strictEqual(b.legLX,1);
 assert.strictEqual(C.blendPoses({x:2},{x:4},5).x,4,'blend clamps weight');
 // manager: crossfade weights, one-shot returns to base
 const mgr=C.createAnimationManager(null);
 assert.strictEqual(mgr.current(),'idle');
 assert.strictEqual(mgr.play('nope').ok,false,'unknown clip rejected');
 mgr.setBase('idle');
 assert.ok(mgr.play('punch',{fade:0.1}).ok);
 let st=mgr.update(0.05);
 assert.strictEqual(st.clip,'punch');assert.ok(st.weight>0&&st.weight<1,
   'crossfade in progress');
 st=mgr.update(0.05);assert.strictEqual(st.weight,1,'crossfade complete');
 for(let i=0;i<10;i++)st=mgr.update(0.05);
 assert.strictEqual(mgr.current(),'idle','one-shot returns to base');
 assert.ok(isFinite(st.pose.armRX),'manager pose finite');
 // facial retarget channels + weights
 assert.ok(C.FACE_RIG.channels.includes('mouthOpen'));
 assert.ok(C.FACE_RIG.morphMap.mouthOpen==='jawOpen','morph map');
 const happy=C.expressionWeights('happy'),serious=C.expressionWeights('serious');
 assert.ok(happy.mouthSmile>serious.mouthSmile,'expression weights differ');
 assert.ok(serious.browAnger>happy.browAnger,'serious brow anger');
 assert.strictEqual(C.speechWeights(1,false).mouthOpen,0,'silent mouth closed');
 assert.ok(C.speechWeights(0.17,true).mouthOpen>0.2,'speech mouth opens');
 // retarget onto built character face
 class V{constructor(){this.x=0;this.y=0;this.z=0;}
   set(x,y,z){this.x=x;this.y=y;this.z=z;}}
 class Obj{constructor(){this.children=[];this.position=new V();
     this.rotation=new V();this.scale=new V();
     this.scale.set=(x,y,z)=>{this.scale.x=x;this.scale.y=y;this.scale.z=z;};
     this.scale.setScalar=s=>{this.scale.x=this.scale.y=this.scale.z=s;};
     this.userData={};this.name='';this.visible=true;}
   add(c){c.parent=this;this.children.push(c);return c;}
   traverse(fn){fn(this);this.children.forEach(c=>c.traverse&&c.traverse(fn));}}
 class Mesh extends Obj{constructor(g,m){super();this.isMesh=true;
   this.geometry=g;this.material=m;}}
 const FakeTHREE={Group:Obj,Mesh,SphereGeometry:class{},
   CylinderGeometry:class{},BoxGeometry:class{},TorusGeometry:class{},
   Color:class{constructor(c){this.c=c;}},PointLight:class extends Obj{},
   DoubleSide:2};
 const mat=c=>({color:c,transparent:false,opacity:1});
 const ch=C.buildCharacter113(FakeTHREE,mat,'officer-female');
 const r=C.retargetFace(ch,{eyeOpenL:0.1,eyeOpenR:0.1,mouthOpen:0.8,
   mouthSmile:0.9,cheekBlush:0.9});
 assert.ok(r.ok&&r.blink>0.8,'retarget blink weight');
 assert.ok(ch.face.eyes[0].scale.y<ch.face.eyes[0].userData.baseY*0.2,
   'eyes closed by retarget');
 assert.strictEqual(ch.faceWeights.mouthOpen,0.8,'weights stored');
 assert.strictEqual(C.retargetFace(null,{}).ok,false,'no face rejected');
 // license check
 assert.ok(C.validateAssetLicense({id:'officer.glb',source:'own Blender',
   license:'project-original'}).ok,'own asset ok');
 assert.ok(C.validateAssetLicense({id:'x',source:'polyhaven',
   license:'CC0'}).ok,'cc0 ok');
 assert.strictEqual(C.validateAssetLicense({id:'x',source:'s',
   license:'CC-BY'}).ok,false,'cc-by needs attribution');
 assert.ok(C.validateAssetLicense({id:'x',source:'s',license:'CC-BY',
   attribution:'Author'}).ok,'cc-by with attribution ok');
 assert.strictEqual(C.validateAssetLicense({id:'mario.glb',
   source:'nintendo rip',license:'MIT'}).ok,false,'franchise asset rejected');
 assert.strictEqual(C.validateAssetLicense({id:'x',source:'s'}).ok,false,
   'missing license rejected');
 assert.strictEqual(C.validateAssetLicense({id:'x',source:'s',
   license:'all-rights-reserved'}).ok,false,'arr rejected');
 const audit=C.auditAssetLicenses(C.BUILTIN_ASSETS);
 assert.ok(audit.ok&&audit.checked===C.BUILTIN_ASSETS.length,'builtins pass');
 // integration markers
 const t=fs.readFileSync('three3d.js','utf8');
 for(const m of ['createAnimationManager(S.char)','animMgr.play("punch"',
   'compAnimMgr.play("talk"','retargetFace(ch','speechWeights('])
   assert.ok(t.includes(m),'missing manager wiring '+m);
 const std=fs.readFileSync('CHARACTER_VISUAL_QUALITY_STANDARD.md','utf8');
 assert.ok(std.includes('Animation manager')&&std.includes('Facial retarget')
   &&std.includes('license check'),'standard doc sections');
 console.log('v113 animation manager/retarget/license tests PASS');
})();
/* v115 retained cloud fixes: 2D buildings/cars, wardrobe preview, auto-close
   dialog, prison labels/walk, single balance, panel scroll */
(function(){
 const assert=require('assert'),fs=require('fs');
 const t=fs.readFileSync('three3d.js','utf8'),css=fs.readFileSync('three3d.css','utf8');
 // 2D buildings: cull + sign pill on facade + sidewalk/awning/trees
 for(const m of ['v115 cull offscreen','v115 sign pill ON the building',
   'sidewalk in front of every building','street trees flanking'])
   assert.ok(t.includes(m),'2D building '+m);
 assert.ok(!t.includes('c.fillText(b.fa,ox+b.x*scale'),'loose building label removed');
 // 2D cars: heading front follows travel, kind details, cull
 assert.ok(t.includes('Math.PI/2-(car.heading||0)'),'car heading canvas angle');
 assert.ok(!t.includes('drawCar2D(car.x,car.z,(car.heading||0)-Math.PI/2'),
   'mirrored car heading removed');
 for(const m of ['"POLIZEI"','"TAXI"','kind==="ambulance"','kind==="fire"',
   'mirrors, door seams, plate','v115 offscreen cull'])
   assert.ok(t.includes(m),'2D car '+m);
 // wardrobe preview + scroll preserve + close
 for(const m of ['t3d-ward-preview','t3d-ward-icons','equippedNames',
   'p.scrollTop=scrollKeep','t3d-ward-close'])
   assert.ok(t.includes(m),'wardrobe '+m);
 assert.ok(css.includes('.t3d-ward-preview'),'wardrobe preview css');
 // dialog auto-close + close button + never covers panel
 for(const m of ['dialog auto-closes after 5s','t3d-bubble-close',
   'never covers panel/wardrobe'])
   assert.ok(t.includes(m),'dialog '+m);
 assert.ok(css.includes('.t3d-companion-bubble.show{pointer-events:auto}'),
   'invisible bubble must not block touches');
 // prison: non-modal walk, labels, bars over characters, balance+fine
 assert.ok(t.includes('prison panel is non-modal'),'prison walk uiOpen');
 for(const m of ['v115 cell first','bars OVER characters',
   '🛏️ تخت · Bett','🚽 توالت · WC','labelPill118("⛓️ زندان پلیس · Gefängnis"',
   'one balance snapshot'])
   assert.ok(t.includes(m),'prison '+m);
 const cellAt=t.indexOf('v115 cell first'),personAt=t.indexOf('drawPerson2D(p.x,p.z'),
       barsAt=t.indexOf('bars OVER characters');
 assert.ok(cellAt<personAt&&personAt<barsAt,'prison layer order cell<person<bars');
 // balances single source
 for(const m of ['function readBalance114()','function readEnergy114()',
   'function syncWallet114()','walletBalance(){return readBalance114();}'])
   assert.ok(t.includes(m),'balance '+m);
 // panel scroll opt-in (overlay touch-action:none must not block sheets)
 assert.ok(css.includes('touch-action:pan-y;overscroll-behavior:contain'),
   'panel touch scroll');
 console.log('v115 cloud fixes tests PASS');
})();
/* v115 building GLB registry/loader/manager/LOD/license/fallback */
(async function(){
 const assert=require('assert'),fs=require('fs');
 const B=require('../buildings-v115.js');
 const t3=require('../three3d.js');
 assert.strictEqual(B.VERSION,'v115');
 assert.strictEqual(Object.keys(B.REGISTRY).length,24,'24 building GLB entries');
 assert.deepStrictEqual(Object.keys(B.REGISTRY).sort(),
   t3.CITY_BUILDINGS.map(b=>b.id).sort(),'registry matches CITY_BUILDINGS');
 for(const b of t3.CITY_BUILDINGS){
   const e=B.buildingModel(b.id);
   assert.ok(e,b.id+' registry entry');
   assert.ok(B.CATEGORIES.includes(e.category),b.id+' category');
   assert.strictEqual(e.status,'planned',b.id+' planned');
   assert.strictEqual(e.enabled,false,b.id+' disabled until verified');
   assert.strictEqual(e.licenseStatus,'unverified',b.id+' license unverified');
   assert.strictEqual(e.fallback,'procedural-existing',b.id+' fallback');
   for(const lod of ['high','medium','low'])
     assert.ok(B.validModelPath(e.models[lod]),b.id+' '+lod+' path');
   const check=B.validateBuildingAsset(e);
   assert.ok(check.ok,b.id+' planned entry valid');
   assert.strictEqual(check.loadable,false,b.id+' planned not loadable');
 }
 const audit=B.auditBuildingLicenses();
 assert.ok(audit.ok,'planned registry audit has no enabled failures');
 assert.strictEqual(audit.checked,24);assert.strictEqual(audit.enabled,0);
 assert.strictEqual(audit.planned,24);assert.strictEqual(audit.loadable,0);
 assert.strictEqual(B.auditBuildingLicenses(null,{strict:true}).ok,false,
   'strict audit fails while licenses are unverified');
 assert.ok(audit.packs.every(p=>p.licenseStatus==='unverified'&&!p.ok),
   'candidate packs are unverified leads, not proof');
 assert.strictEqual(t3.BUILDING_GLB_AUDIT.planned,24);
 assert.ok(t3.CITY_MODULES.buildings.glbRegistry.mall);
 assert.ok(t3.CITY_MODULES.glb.buildingSystem===B);

 function readyEntry(id,overrides){
   const e=B.buildingModel(id||'mall');
   Object.assign(e,{status:'ready',enabled:true,license:'CC0',
     licenseStatus:'verified',attribution:'Verified test fixture',
     sha256:'a'.repeat(64),
     bytes:{high:1024*1024,medium:512*1024,low:128*1024},
     triangles:{high:20000,medium:10000,low:3000},
     modelSize:{x:2,y:2,z:2}},overrides||{});
   return e;
 }
 assert.ok(B.validateBuildingAsset(readyEntry()).loadable,'verified CC0 loadable');
 assert.strictEqual(B.validateBuildingAsset(
   readyEntry('mall',{licenseStatus:'unverified'})).loadable,false,
   'unverified license cannot load');
 assert.ok(B.validateBuildingAsset(readyEntry('mall',
   {license:'CC-BY',attribution:null})).reasons
   .includes('cc-by-needs-attribution'));
 assert.ok(B.validateBuildingAsset(readyEntry('mall',
   {bytes:{high:99*1024*1024,medium:1,low:1}})).reasons
   .includes('high-bytes-over-budget'));
 assert.ok(B.validateBuildingAsset(readyEntry('mall',
   {models:{high:'../mall.glb',medium:'assets/buildings/commercial/mall-lod1.glb',
     low:'assets/buildings/commercial/mall-lod2.glb'}})).reasons
   .includes('invalid-high-model-path'));
 assert.ok(B.validateBuildingAsset(readyEntry('mall',
   {source:'https://example.invalid/nintendo-mall'})).reasons
   .some(r=>r.startsWith('copied-franchise-asset')));
 const customRegistry={};
 assert.ok(B.registerBuildingModel(readyEntry('mall'),customRegistry).ok);
 assert.strictEqual(B.registerBuildingModel(readyEntry('mall'),
   customRegistry).ok,false,'duplicate registry id rejected');
 assert.ok(B.registerBuildingModel(readyEntry('mall'),
   customRegistry,{replace:true}).ok,'explicit replace allowed');

 assert.strictEqual(B.lodForDistance(10),'high');
 assert.strictEqual(B.lodForDistance(40),'medium');
 assert.strictEqual(B.lodForDistance(80),'low');
 assert.strictEqual(B.lodForDistance(120),'culled');
 assert.strictEqual(B.lodForDistance(120,{keepAlive:true}),'low',
   'mission/enterable keep-alive stays low LOD');
 assert.deepStrictEqual(B.normalizeThresholds({high:50,medium:20,low:30}),
   {high:50,medium:51,low:52},'thresholds normalized increasing');

 class V{constructor(){this.x=0;this.y=0;this.z=0;}
   set(x,y,z){this.x=x;this.y=y;this.z=z;}}
 class Obj{constructor(name){this.name=name||'';this.children=[];
   this.position=new V();this.rotation=new V();this.scale=new V();
   this.scale.set=(x,y,z)=>{this.scale.x=x;this.scale.y=y;this.scale.z=z;};
   this.userData={};this.visible=true;this.parent=null;}
   add(c){c.parent=this;this.children.push(c);return c;}
   remove(c){this.children=this.children.filter(x=>x!==c);c.parent=null;}
   clone(){const c=new Obj(this.name+'-clone');
     c.position.set(this.position.x,this.position.y,this.position.z);
     this.children.forEach(ch=>c.add(ch.clone()));return c;}}
 class Mesh extends Obj{constructor(name){super(name);this.isMesh=true;
   this.geometry={dispose(){this.disposed=(this.disposed||0)+1;}};
   this.material={map:{isTexture:true,dispose(){this.disposed=(this.disposed||0)+1;}},
     dispose(){this.disposed=(this.disposed||0)+1;}};}
   clone(){const c=new Mesh(this.name+'-clone');c.geometry=this.geometry;
     c.material=this.material;return c;}}
 function fakeScene(name){const g=new Obj(name);g.add(new Mesh(name+'-mesh'));return g;}

 let loaderCalls=0;
 const loader=B.createBuildingLoader({loaderFactory:()=>({
   load(path,ok){loaderCalls++;ok({scene:fakeScene(path)});}})});
 await assert.rejects(()=>loader.load(B.buildingModel('mall'),'high'),
   /not loadable/,'planned GLB never fetched');
 assert.strictEqual(loaderCalls,0,'planned entry made no loader call');
 const first=await loader.load(readyEntry(),'high');
 const second=await loader.load(readyEntry(),'high');
 assert.strictEqual(loaderCalls,1,'successful GLB template cached');
 assert.strictEqual(second.fromCache,true);
 assert.notStrictEqual(first.scene,second.scene,'cached scene cloned per use');
 assert.strictEqual(first.scene.children[0].castShadow,true,'high LOD shadows');
 await assert.rejects(()=>B.createBuildingLoader({})
   .load(readyEntry(),'high'),/GLTFLoader unavailable/);
 await assert.rejects(()=>B.createBuildingLoader({loaderFactory:()=>({
   load(path,ok,progress,err){err(new Error('404'));}})})
   .load(readyEntry(),'high'),/load failed/);
 await assert.rejects(()=>B.createBuildingLoader({timeoutMs:5,
   loaderFactory:()=>({load(){}})})
   .load(readyEntry(),'high'),/timeout/);

 const buildings=[
   {id:'mall',x:0,z:0,w:6,d:4,h:4,color:0xa85a32,accent:0xc9a227},
   {id:'shops',x:10,z:0,w:8,d:6,h:5,color:0xdcd6cc,accent:0x5a6b7d},
   {id:'warehouse',x:120,z:0,w:10,d:7,h:5,color:0xcac2b4,accent:0x6b7280}];
 const managerRegistry={
   mall:readyEntry('mall'),shops:readyEntry('shops'),
   warehouse:readyEntry('warehouse')};
 const scene=new Obj('CityScene');
 let managerLoaderCalls=0;
 const manager=B.createBuildingManager({scene,buildings,
   registry:managerRegistry,maxLoaded:1,maxConcurrent:1,
   loader:B.createBuildingLoader({loaderFactory:()=>({
     load(path,ok){managerLoaderCalls++;ok({scene:fakeScene(path)});}})}),
   fallbackFactory:b=>{const f=new Obj('fallback-'+b.id);
     f.position.set(b.x,0,b.z);return f;}});
 let stats=await manager.update({x:0,z:0});
 assert.strictEqual(stats.loaded,1,'nearest-first load budget = 1');
 assert.strictEqual(manager.state('mall').status,'loaded');
 assert.strictEqual(manager.state('mall').lod,'high');
 assert.strictEqual(manager.state('mall').fallbackVisible,false,
   'fallback hidden only after GLB success');
 assert.strictEqual(manager.state('shops').fallbackVisible,true,
   'over-budget building keeps fallback');
 assert.strictEqual(manager.state('warehouse').desiredLod,'culled');
 assert.strictEqual(managerLoaderCalls,1,'only budgeted model fetched');
 const mallObject=scene.children.find(o=>o.name==='v115-building-glb-mall');
 assert.ok(mallObject,'GLB attached to CityScene');
 assert.strictEqual(mallObject.scale.x,3,'fit width 6 / model 2');
 assert.strictEqual(mallObject.scale.y,2,'fit height 4 / model 2');
 stats=await manager.update({x:80,z:0});
 assert.strictEqual(manager.state('mall').hasObject,false,
   'far building unloaded');
 assert.strictEqual(manager.state('mall').fallbackVisible,true,
   'fallback restored after unload');
 assert.strictEqual(manager.state('warehouse').status,'loaded',
   'new nearest building loaded after moving');
 assert.ok(managerLoaderCalls>=2,'LOD manager loads on approach');
 manager.dispose();
 assert.strictEqual(manager.stats().loaded,0,'dispose unloads all');

 const plannedManager=B.createBuildingManager({scene:new Obj('CityScene'),
   buildings:[buildings[0]],registry:{mall:B.buildingModel('mall')},
   loader:B.createBuildingLoader({loaderFactory:()=>({
     load(){throw new Error('must not fetch planned');}})})});
 stats=await plannedManager.update({x:0,z:0});
 assert.strictEqual(stats.loaded,0);assert.strictEqual(stats.planned,1);
 assert.strictEqual(plannedManager.state('mall').status,'fallback');
 plannedManager.dispose();

 const errorManager=B.createBuildingManager({scene:new Obj('CityScene'),
   buildings:[buildings[0]],registry:{mall:readyEntry('mall')},
   loader:B.createBuildingLoader({loaderFactory:()=>({
     load(path,ok,progress,err){err(new Error('missing'));}})})});
 await errorManager.update({x:0,z:0});
 assert.strictEqual(errorManager.state('mall').status,'fallback',
   'load error returns to fallback');
 assert.ok(errorManager.state('mall').error.includes('load failed'));
 errorManager.dispose();

 class FakeGroup extends Obj{}
 class FakeMesh extends Mesh{constructor(g,m){super('mesh');
   this.geometry=g;this.material=m;}}
 const FakeTHREE={Group:FakeGroup,Mesh:FakeMesh,
   BoxGeometry:class{dispose(){}},MeshStandardMaterial:class{
     constructor(o){Object.assign(this,o);}dispose(){}}};
 const fallback=B.createProceduralFallback(FakeTHREE,buildings[0]);
 const fallbackNames=[];(function walk(o){fallbackNames.push(o.name);
   (o.children||[]).forEach(walk);})(fallback);
 for(const name of ['v115-procedural-fallback-mall','v115-fallback-body',
   'v115-fallback-roof','v115-fallback-door','v115-fallback-window'])
   assert.ok(fallbackNames.includes(name),'procedural fallback '+name);
 assert.ok(B.disposeObject(fallback)>0,'fallback dispose releases resources');

 const idx=fs.readFileSync('index.html','utf8'),
       sw=fs.readFileSync('sw.js','utf8'),
       t=fs.readFileSync('three3d.js','utf8'),
       readme=fs.readFileSync('assets/buildings/README.md','utf8');
 assert.ok(idx.indexOf('buildings-v115.js')<idx.indexOf('three3d.js'),
   'buildings module loads before three3d');
 assert.ok(sw.includes('buildings-v115.js?v=124'),'precache buildings module');
 for(const marker of ['BuildingsV115','BUILDING_GLB_REGISTRY',
   'BUILDING_GLB_AUDIT','createBuildingManager','createBuildingLoader',
   'building GLB LOD','Planned/unverified',
   'S.buildingGlb.dispose()'])
   assert.ok(t.includes(marker),'missing integration '+marker);
 assert.ok(readme.includes('No third-party building model has been downloaded'));
 assert.ok(readme.includes('license-verified'));
 console.log('v115 building GLB registry/loader/manager/LOD/license/fallback tests PASS');
})().catch(err=>{console.error(err);process.exitCode=1;});

/* v116 cloud flat/HUD fix: responsive 2D, detailed buildings/cars/people,
   wardrobe figures + auto-close, prison/HUD no-overlap */
(function(){
 const assert=require('assert'),fs=require('fs');
 const t=fs.readFileSync('three3d.js','utf8'),css=fs.readFileSync('three3d.css','utf8'),
       idx=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8');
 for(const m of ['v116 crisp cloud/phone canvas','v116 responsive 2D scale',
   'Math.min(54,w/26,h/15.5)','c.setTransform(dpr,0,0,dpr,0,0)',
   'v116 lane dashes','v116 crosswalks + traffic lights','v116 painter order',
   'v116 floor bands, side windows, storefront glass, entrance steps',
   'signY=b.open?bz+bd*0.72:bz+bd*0.24','v116 detailed figure','v116 readable face',
   'vest stripes, belt, radio, bodycam, handcuffs, shoes',
   'v116 citizen variety','v116 own patrol car visible in cloud too',
   'ماشین گشت · Streife','v116 prison interior','v116 academy interior',
   'v116 apartment interior','closePanelsForSceneChange',
   'wardrobe/tablet auto-close on transfer','t3d-ward-figures',
   't3d-ward-figure male','t3d-ward-figure female','wf-skirt','wf-cap',
   'classList.toggle("t3d-driving"'])
   assert.ok(t.includes(m),'v116 marker '+m);
 for(const m of ['v116 cloud visual + HUD final','.t3d-ward-figures',
   '.t3d-overlay.t3d-driving .t3d-radio-hud',
   '.t3d-overlay.t3d-in-prison .t3d-steal-btn',
   'bottom:calc(env(safe-area-inset-bottom,0px) + 236px)',
   'width:min(760px,calc(100vw - 16px))'])
   assert.ok(css.includes(m),'v116 css '+m);
 assert.ok(idx.includes('three3d.js?v=124')&&sw.includes('three3d.js?v=124'),
   'v124 cache bust');
 assert.ok(t.includes('Kleiderschrank v124')&&t.includes('SECURITY LIFE SIM · v124'),
   'v124 visible labels');
 console.log('v116 cloud buildings/cars/characters/wardrobe/prison/HUD tests PASS');
})();

/* v117 cloud fixes: buildings/cars/mirrored text/enter/characters/wardrobe/prison/HUD */
(function(){
 const assert=require('assert'),fs=require('fs');
 const t=fs.readFileSync('three3d.js','utf8'),css=fs.readFileSync('three3d.css','utf8'),
       idx=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8');
 for(const m of ['v117 mirrored text fix','bidiSafe117','c.direction="ltr"',
   'v117 sign text never mirrored','labelPill118(label,ox+b.x*scale,signY)',
   't3d-enter-btn','v117 enter button clickable','v117 enter button follows nearest interact',
   '🚪 ورود · Eintreten','🚪 خروج · Ausgang',
   'v117 full building footprint','signY=b.open?bz+bd*0.72:bz+bd*0.24',
   'v118 car reads as car','carTextAngle118(heading)','v118 text along body',
   'v117 characters always upright','v118 characters +17% in 2D too',
   'v117 heading arrow at feet','v117 interior zoom prison/apartment/academy'])
   assert.ok(t.includes(m),'v117 marker '+m);
 assert.ok(!t.includes('c.translate(ox+x*scale,oy+z*scale-bob);c.rotate(heading)'),
   'person figure must not rotate/flip with heading');
 for(const m of ['v117 cloud fixes','.t3d-enter-btn{','unicode-bidi:plaintext',
   '.t3d-overlay.t3d-in-prison .t3d-enter-btn',
   '.t3d-prison{top:calc(env(safe-area-inset-top,0px) + 92px)',
   '.t3d-ward-preview{position:sticky'])
   assert.ok(css.includes(m),'v117 css '+m);
 assert.ok(idx.includes('three3d.js?v=124')&&sw.includes('three3d.js?v=124'),'v124 cache');
 assert.ok(sw.includes('fachkraft-slides-v124'),'v124 sw cache name');
 console.log('v117 cloud buildings/cars/mirrored/enter/characters/wardrobe/prison/HUD tests PASS');
})();

/* v118: cloud fixes + Hbf/train + police/StGB/release + court/Geldstrafe/
   Einspruch/case profile + living districts + character scale/camera */
{
 const t=fs.readFileSync(path.join(root,'three3d.js'),'utf8');
 const css=fs.readFileSync(path.join(root,'three3d.css'),'utf8');
 const idx=fs.readFileSync(path.join(root,'index.html'),'utf8');
 const sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');
 // pure helpers
 assert.deepStrictEqual(t3.clampLabel118(-50,10,120,320,480),{x:64,y:14,w:120});
 assert.strictEqual(t3.clampLabel118(9999,9999,120,320,480).x,256);
 assert.ok(Math.abs(t3.carTextAngle118(0))<1e-9);
 assert.ok(Math.abs(Math.cos(t3.carTextAngle118(Math.PI)+Math.PI))>0.99,'car text readable');
 assert.strictEqual(t3.clampBalance118(-5),0);
 assert.strictEqual(t3.clampBalance118(99999999),10000000);
 assert.strictEqual(t3.CHAR118.factor,1.17);
 assert.ok(t3.CHAR118.factor>=1.15&&t3.CHAR118.factor<=1.20,'15-20% scale');
 assert.strictEqual(t3.CHAR118.collision,0.37);
 // Hbf schedule/passengers/missions
 assert.strictEqual(t3.HBF118.platforms.length,4);
 assert.strictEqual(t3.hbfSchedule118(600).length,8);
 assert.strictEqual(t3.nextDeparture118(600).train,'RE 7');
 assert.strictEqual(t3.nextDeparture118(600,2).gleis,2);
 assert.strictEqual(t3.HBF118.passengers.length,6);
 assert.strictEqual(t3.HBF118.missions.length,5);
 for(const m of t3.HBF118.missions){
   assert.ok(m.opts.some(o=>o[2]===1)&&m.whyFa&&m.whyDe,m.id);
   assert.ok(t3.zugMissionById118(m.id)===m);}
 // police detention/StGB/release
 assert.strictEqual(t3.POLICE118.cells.length,3);
 assert.strictEqual(t3.POLICE118.detentionSteps.length,4);
 assert.strictEqual(t3.POLICE118.stgb.length,6);
 for(const s of t3.POLICE118.stgb)assert.ok(s.para.includes('St'),s.id);
 const doc=t3.releaseDocument118({festnahme:'2026-12-26 10:00',entlassung:'2026-12-26 14:30'});
 assert.ok(doc.includes('SIMULATION')&&doc.includes('KEIN amtliches Dokument'));
 assert.ok(doc.includes('Art. 104 GG')&&doc.includes('14:30'));
 // court Geldstrafe/Einspruch/case profile
 assert.deepStrictEqual(
   (({tagessaetze,rate,total})=>({tagessaetze,rate,total}))(t3.geldstrafe118(30,1200)),
   {tagessaetze:30,rate:40,total:1200});
 assert.strictEqual(t3.einspruchFrist118('2026-12-26').end,'2027-01-09');
 assert.ok(t3.caseProfileText118().includes('Einspruch: 2 Wochen'));
 assert.strictEqual(t3.COURT118.decisions.length,3);
 // living districts
 assert.deepStrictEqual(t3.LIVING118.map(x=>x.id),
   ['hospital','rathaus','fire','cinema','disco','airport','harbor','refugee','stadthalle']);
 for(const d of t3.LIVING118){
   assert.ok(d.npcFa&&d.npcDe&&d.opts.some(o=>o[2]===1),d.id);}
 // zones/interacts/navigation
 for(const z of ['hbf','train','polizei','gericht']){
   assert.strictEqual(t3.SCENE_FOR_ZONE[z],'city',z);
   assert.ok(t3.BOUNDS[z]&&t3.SPAWN[z],z);}
 const ids=t3.INTERACTS.map(i=>i.id);
 for(const id of ['hbf-board','hbf-zugbegleiter','train-enter','train-exit',
   'polizei-desk','polizei-cells','polizei-stgb','polizei-release',
   'gericht-staatsanwalt','gericht-geldstrafe','gericht-einspruch','gericht-case',
   'living-hospital','living-rathaus','living-fire','living-cinema','living-disco',
   'living-airport','living-harbor','living-refugee','living-stadthalle'])
   assert.ok(ids.includes(id),'interact '+id);
 // markers: labels/buildings/HUD/car/head/wardrobe/prison/balances
 for(const m of ['labelPill118','clampLabel118','v118 shadow behind body',
   'smaller roof inset','corner pillars inside footprint','v118 car reads as car',
   'wheels at body edge','carTextAngle118(heading)','long hair BEHIND torso',
   'HEAD118.radius','freshest source, never stale','one balance snapshot',
   'balances never stale','Kleiderschrank v124','v118-platform-gleis-',
   'v118-departure-board','v118-train-exterior','v118-train-interior',
   'v118-police-station','v118-cell-','StGB-Akademie','Entlassungsprotokoll (Simulation)',
   'v118-court','Staatsanwaltschaft','Geldstrafe in Tagessätzen',
   'Einspruchsfrist','Fallprofil','LIVING118.forEach','characters +17%',
   'collision radius +17%','companion spacing for bigger characters',
   'openHbfSchedule','openZugMissions','openPoliceDesk','openStgbAcademy',
   'openReleaseDoc','openGeldstrafe','openEinspruch','openCaseProfile',
   'openLivingDistrict','state text removed from canvas top'])
   assert.ok(t.includes(m),'v118 marker '+m);
 for(const m of ['v118 cloud fixes','.t3d-in118','t3d-ward-figure{width:72px'])
   assert.ok(css.includes(m),'v118 css '+m);
 assert.ok(idx.includes('three3d.js?v=124')&&sw.includes('three3d.js?v=124'),'v124 cache');
 assert.ok(sw.includes('fachkraft-slides-v124'),'v124 sw cache name');
 console.log('v118 Hbf/train/police/StGB/court/living/scale/cloud tests PASS');
}

/* v119: cloud v118 fixes — Hbf pin/button/big map, einsteigen wording,
   unified labels, HUD/nav/mode, life-hero text, arrow keys, bidi position */
{
 const t=fs.readFileSync(path.join(root,'three3d.js'),'utf8');
 const css=fs.readFileSync(path.join(root,'three3d.css'),'utf8');
 const games=fs.readFileSync(path.join(root,'games.css'),'utf8');
 const idx=fs.readFileSync(path.join(root,'index.html'),'utf8');
 const sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');
 const crime=fs.readFileSync(path.join(root,'crime.js'),'utf8');
 const character=fs.readFileSync(path.join(root,'character.js'),'utf8');
 const life=fs.readFileSync(path.join(root,'life.js'),'utf8');
 const app=fs.readFileSync(path.join(root,'app.js'),'utf8');
 // Hbf pin data + edge marker
 assert.ok(t3.mapPin119('hbf')&&t3.mapPin119('hbf').de.includes('Hauptbahnhof'));
 assert.ok(t3.MAP_PINS119.some(p=>p.id==='polizei'));
 const inside=t3.edgeMarker119(130,130,260,260);
 assert.strictEqual(inside.edge,false);
 const far=t3.edgeMarker119(9999,130,260,260,30);
 assert.strictEqual(far.edge,true);
 assert.ok(Math.abs(Math.hypot(far.x-130,far.y-130)-100)<1e-9,'edge marker on circle');
 // keyboard vector
 assert.deepStrictEqual(t3.keyInput119({arrowup:true}),{x:0,z:-1,active:true});
 assert.deepStrictEqual(t3.keyInput119({arrowleft:true,arrowdown:true}).active,true);
 assert.ok(Math.abs(Math.hypot(t3.keyInput119({w:true,d:true}).x,
   t3.keyInput119({w:true,d:true}).z)-1)<1e-9,'diagonal normalized');
 assert.strictEqual(t3.keyInput119({}).active,false);
 // bidi-safe position + mode badge
 assert.ok(t3.positionLabel119(60,5).includes('x=60, z=5'));
 assert.ok(t3.positionLabel119(60,5).startsWith('\u2066'));
 assert.ok(t3.modeBadge119('2d').includes('kein WebGL'));
 assert.ok(t3.modeBadge119('3d').includes('WebGL'));
 // markers in code
 for(const m of ['MAP_PINS119','edgeMarker119','keyInput119','positionLabel119',
   'modeBadge119','t3d-hbf-btn','openBigMap119','setDest119("hbf")',
   'v119 labeled overview, not zoom-only','v119 Hbf one tap',
   'v119 Hbf + police stay findable','Einsteigen (unerlaubt, +2 Sterne)',
   'In blaues Polizeiauto mit Partnerin einsteigen','t3d-mode119',
   'arrows move, page must not scroll','x=/z= never flipped by RTL',
   'Hauptbahnhof Hbf · Gleise und Zug'])
   assert.ok(t.includes(m),'v119 marker '+m);
 assert.ok(!t.includes('Polizeiauto mit Partnerin stehlen'),'no stehlen button');
 assert.ok(!t.includes('stehlen und fliehen'),'no stehlen interact');
 // crime map + officer destinations carry Hbf
 assert.ok(crime.includes('Hauptbahnhof Hbf')&&crime.includes('v119 Hbf pin'));
 assert.ok(character.includes('hbf:{fa:')&&character.includes('polizei:{fa:'));
 assert.ok(character.includes('v119 Hbf/police in 3D city'));
 // unified visible labels
 assert.ok(!life.includes(' v112')&&!life.includes(' v116'),'life labels unified');
 assert.ok(life.includes('Virtuelles Leben v124'));
 assert.ok(app.includes('Virtuelles Leben v124')&&!app.includes(' v119'));
 assert.ok(crime.includes('امنیت v124')&&!crime.includes('امنیت v107'));
 // HUD css
 for(const m of ['v119 cloud fixes','.t3d-hbf-btn{','.t3d-nav-label{display:block!important',
   '.t3d-minimap{pointer-events:auto;cursor:pointer}','.t3d-mode119{'])
   assert.ok(css.includes(m),'v119 css '+m);
 assert.ok(games.includes('v119: virtual-life hero text never covered'));
 assert.ok(games.includes('padding-inline-start:262px'));
 // cache/version unified
 assert.ok(idx.includes('three3d.js?v=124')&&sw.includes('three3d.js?v=124'));
 assert.ok(!idx.includes('?v=119')&&!sw.includes('?v=119'));
 assert.ok(sw.includes('fachkraft-slides-v124'));
 console.log('v119 Hbf pin/labels/HUD/text/keys tests PASS');
}

/* v120: cloud map labels / route / reward dialog / dialog priority */
{
 const t=fs.readFileSync(path.join(root,'three3d.js'),'utf8');
 const css=fs.readFileSync(path.join(root,'three3d.css'),'utf8');
 const idx=fs.readFileSync(path.join(root,'index.html'),'utf8');
 const sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');
 // two-leg route agrees with steps + remaining
 const plan=t3.routePlan120({x:60,z:5},{x:92,z:17});
 assert.strictEqual(plan.points.length,3,'corner waypoint');
 assert.strictEqual(plan.total,44,'route metres 32+12');
 assert.ok(plan.steps[0].fa.includes('شرق')&&plan.steps[1].de.includes('Süden'));
 const nxt=t3.routeNext120({x:60,z:5},{x:92,z:17});
 assert.strictEqual(nxt.remaining,44);assert.strictEqual(nxt.arrived,false);
 assert.strictEqual(t3.routeNext120({x:91,z:16},{x:92,z:17}).arrived,true);
 assert.strictEqual(t3.routePlan120({x:0,z:0},{x:0,z:-10}).steps[0].de.includes('Norden'),true);
 // labels clamped + de-overlapped inside the map
 const laid=t3.mapLabelLayout120([
   {id:'a',text:'A',x:-50,y:130,w:90},{id:'b',text:'B',x:999,y:130,w:90},
   {id:'c',text:'C',x:130,y:130,w:90},{id:'d',text:'D',x:132,y:131,w:90}],260,260);
 for(const l of laid){
   assert.ok(l.x-l.w/2>=3&&l.x+l.w/2<=257,'label inside x '+l.id);
   assert.ok(l.y>=12&&l.y<=252,'label inside y '+l.id);}
 assert.ok(Math.abs(laid[2].y-laid[3].y)>=19,'overlapping labels separated');
 // reward dialog states + balances, never negative
 const given=t3.rewardDialog120({xp:10,euro:200,status:'given'},{xp:160,euro:9000});
 assert.ok(given.title.includes('Belohnung')&&given.bodyFa.includes('+10 XP'));
 assert.ok(given.bodyDe.includes('160 XP')&&given.bodyDe.includes('9000'));
 assert.strictEqual(t3.rewardDialog120({status:'already'},{}).status,'already');
 assert.strictEqual(t3.rewardDialog120({status:'capped'},{}).status,'capped');
 assert.ok(!t3.rewardDialog120({xp:-5,euro:-9},{xp:-1,euro:-2}).bodyFa.includes('-'));
 // one dialog at a time
 assert.strictEqual(t3.dialogPriority120({reward:1,panel:1,toast:1,companion:1}),'reward');
 assert.strictEqual(t3.dialogPriority120({panel:1,toast:1,companion:1}),'panel');
 assert.strictEqual(t3.dialogPriority120({toast:1,companion:1}),'toast');
 assert.strictEqual(t3.dialogPriority120({companion:1}),'companion');
 assert.strictEqual(t3.dialogPriority120({}),'none');
 // integration markers
 for(const m of ['routePlan120','routeNext120','mapLabelLayout120',
   'rewardDialog120','dialogPriority120','showReward120','t3d-reward120',
   't3d-route120','gold route line','labels laid out v121',
   'never burn the daily claim','one dialog at a time',
   'toast replaces companion','Kleiderschrank v124',
   'SECURITY LIFE SIM · v124'])
   assert.ok(t.includes(m),'v120 marker '+m);
 for(const m of ['v121 cloud fixes','.t3d-reward120{','.t3d-route120{',
   '.t3d-map-pin119{white-space:normal!important'])
   assert.ok(css.includes(m),'v120 css '+m);
 assert.ok(idx.includes('three3d.js?v=124')&&sw.includes('three3d.js?v=124'));
 assert.ok(!idx.includes('?v=122')&&!sw.includes('?v=122'));
 assert.ok(sw.includes('fachkraft-slides-v124'));
 console.log('v120 map labels/route/reward/dialog tests PASS');
}

/* v121: cloud stale balances / labels / route cards */
{
 const t=fs.readFileSync(path.join(root,'three3d.js'),'utf8');
 const css=fs.readFileSync(path.join(root,'three3d.css'),'utf8');
 const fb=fs.readFileSync(path.join(root,'feedback-all.js'),'utf8');
 const idx=fs.readFileSync(path.join(root,'index.html'),'utf8');
 const sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');
 const saveSrc=fs.readFileSync(path.join(root,'save.js'),'utf8');
 // freshest balance wins; stale in-memory copy cannot hide persisted
 assert.strictEqual(t3.freshBalance121([
   {balance:9000,energy:80,updatedAt:200,rank:0,source:'persisted'},
   {balance:5000,energy:50,updatedAt:100,rank:1,source:'memory'}]).balance,9000);
 assert.strictEqual(t3.freshBalance121([
   {balance:9000,updatedAt:100,rank:0},
   {balance:9500,updatedAt:300,rank:1}]).balance,9500,'newer memory wins');
 assert.strictEqual(t3.freshBalance121([
   {balance:9000,updatedAt:100,rank:1},
   {balance:9100,updatedAt:100,rank:0}]).balance,9100,'tie: persisted wins');
 assert.strictEqual(t3.freshBalance121([{balance:-5,updatedAt:1}]).balance,0);
 assert.strictEqual(t3.freshBalance121([]).balance,500,'default');
 assert.strictEqual(t3.freshBalance121([
   {balance:100,energy:250,updatedAt:1}]).energy,100,'energy clamped');
 // labels: priority placed, no overlap among visible, inside, overflow hidden
 const many=[];for(let i=0;i<14;i++)
   many.push({id:'l'+i,text:'Label '+i,x:130,y:130,w:110});
 many.push({id:'dest',text:'Dest',x:130,y:130,w:110,priority:10});
 const laid=t3.mapLabelLayout121(many,260,260);
 const vis=laid.filter(l=>!l.hidden);
 assert.ok(vis.some(l=>l.id==='dest'),'destination label always visible');
 assert.ok(laid.some(l=>l.hidden),'unplaceable labels hidden, not stacked');
 for(const l of vis){
   assert.ok(l.x-l.w/2>=3&&l.x+l.w/2<=257,'label inside x '+l.id);
   assert.ok(l.y>=12&&l.y<=252,'label inside y '+l.id);}
 for(let i=0;i<vis.length;i++)for(let j=i+1;j<vis.length;j++)
   assert.ok(Math.abs(vis[i].x-vis[j].x)>=(vis[i].w+vis[j].w)/2+2||
     Math.abs(vis[i].y-vis[j].y)>=20,
     'no label overlap '+vis[i].id+'/'+vis[j].id);
 // route card: remaining legs only, steps sum to remaining
 const card=t3.routeCard121({x:80,z:5},{x:92,z:17},
   {fa:'Hbf',de:'Hauptbahnhof'},'city');
 assert.strictEqual(card.remaining,24,'remaining 12+12, not full route');
 assert.strictEqual(card.steps.reduce((a,s)=>a+s.dist,0),card.remaining);
 assert.strictEqual(card.intermediate,null);
 const indoor=t3.routeCard121({x:0,z:0},{x:0,z:5.6,fa:'خروج',de:'Ausgang'},
   {fa:'Hbf',de:'Hauptbahnhof'},'apartment');
 assert.ok(indoor.intermediate&&indoor.indoor,'indoor exit named first');
 assert.strictEqual(t3.routeCard121({x:92,z:17},{x:92,z:17},
   {fa:'Hbf',de:'Hbf'},'city').arrived,true);
 // pin -> destination mapping (hospital card was dead in v120)
 assert.strictEqual(t3.pinDestId121('hospital'),'living-hospital');
 assert.strictEqual(t3.pinDestId121('hbf'),'hbf');
 // integration markers
 for(const m of ['freshBalance121','mapLabelLayout121','routeCard121',
   'pinDestId121','data-balance121','data-energy121',
   't3d-route-cards121','t3d-route-pin121','ihk-wallet-changed',
   'freshest source, never stale','destination label in the same layout'])
   assert.ok(t.includes(m),'v121 marker '+m);
 for(const m of ['function reload()','ihk-wallet-changed','w.updatedAt=Date.now()',
   'Dienstausweis v124','Tagesbonus v124'])
   assert.ok(fb.includes(m),'v121 wallet marker '+m);
 assert.ok(!fb.includes('Dienstausweis v107'),'no stale v107 label');
 for(const m of ['v121 cloud fixes','.t3d-route-cards121{',
   '.t3d-route-pin121{','-webkit-line-clamp:2'])
   assert.ok(css.includes(m),'v121 css '+m);
 assert.ok(idx.includes('three3d.js?v=124')&&sw.includes('three3d.js?v=124'));
 assert.ok(!idx.includes('?v=122')&&!sw.includes('?v=122'));
 assert.ok(sw.includes('fachkraft-slides-v124'));
 assert.ok(saveSrc.includes('ihk-unified-save-v124')&&
   saveSrc.includes('ihk-unified-save-v121')&&
   saveSrc.includes('ihk-unified-save-v120'),'save migrates v121/v120');
 console.log('v121 fresh balances/labels/route cards tests PASS');
}

/* v122: cloud labels / duplicate cards / RTL */
{
 const t=fs.readFileSync(path.join(root,'three3d.js'),'utf8');
 const css=fs.readFileSync(path.join(root,'three3d.css'),'utf8');
 const idx=fs.readFileSync(path.join(root,'index.html'),'utf8');
 const sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');
 const saveSrc=fs.readFileSync(path.join(root,'save.js'),'utf8');
 // duplicate helper block removed: exactly one v121 helper definition set
 assert.strictEqual((t.match(/function freshBalance121/g)||[]).length,1,'one freshBalance121');
 assert.strictEqual((t.match(/function mapLabelLayout121/g)||[]).length,1,'one mapLabelLayout121');
 assert.strictEqual((t.match(/function routeCard121/g)||[]).length,1,'one routeCard121');
 // label dedupe: emoji/priority, destination wins over building label
 assert.strictEqual(t3.normalizeLabel122('🧭  خانه ·'), 'خانه');
 const dl=t3.dedupeLabels122([
   {id:'home',text:'خانه',x:10,y:10},
   {id:'dest',text:'🧭 خانه',x:10,y:10,priority:10},
   {id:'hbf',text:'ایستگاه مرکزی Hbf',x:20,y:20},
   {id:'hbf2',text:'ایستگاه مرکزی Hbf',x:20,y:20}]);
 assert.deepStrictEqual(dl.map(l=>l.id),['dest','hbf'],'duplicate labels removed, dest kept');
 // card dedupe across pin/building/living registries + aliases
 assert.strictEqual(t3.destKey122('dest-academy'),'academy');
 assert.strictEqual(t3.destKey122('living-hospital'),'hospital');
 assert.strictEqual(t3.destKey122('dest-bus'),'hbf');
 assert.strictEqual(t3.destKey122('dest-police'),'polizei');
 const dc=t3.dedupeCards122([
   {id:'academy',fa:'آکادمی',de:'Akademie',x:51,z:-5},
   {id:'dest-academy',fa:'آکادمی',de:'Akademie',x:51,z:-5},
   {id:'living-hospital',fa:'بیمارستان',de:'Krankenhaus',x:52,z:-20},
   {id:'dest-hospital',fa:'بیمارستان',de:'Krankenhaus',x:52,z:-20},
   {id:'hbf',fa:'Hbf',de:'Hauptbahnhof',x:92,z:17},
   {id:'dest-bus',fa:'Hbf',de:'Hauptbahnhof',x:92,z:17},
   {id:'mall',fa:'مرکز خرید',de:'Einkaufszentrum',x:72,z:-5}]);
 assert.deepStrictEqual(dc.map(c=>c.id),
   ['academy','living-hospital','hbf','mall'],'duplicate cards removed');
 // bidi-safe mixed label isolates German/§ reference
 const bl=t3.bidiLabel122('خانه','Zuhause §127');
 assert.ok(bl.includes('\u2066Zuhause §127\u2069'),'German isolated LTR');
 assert.strictEqual(t3.bidiLabel122('','Hbf'),'\u2066Hbf\u2069');
 // integration markers
 for(const m of ['normalizeLabel122','dedupeLabels122','dedupeCards122',
   'bidiLabel122','destKey122','destIndex122',
   'dedupeCards122(MAP_PINS119.map','dedupeLabels122(mapLabels120)',
   'no duplicate destination/building label',
   'no fixed Hbf box duplicating','no fixed Gericht box duplicating',
   'canvas labels never mirrored by RTL page','Kleiderschrank v124',
   'SECURITY LIFE SIM · v124'])
   assert.ok(t.includes(m),'v122 marker '+m);
 for(const m of ['v122 cloud fixes: RTL panels/cards',
   '.t3d-panel,.t3d-route120,.t3d-route-cards121',
   'direction:rtl;text-align:start','unicode-bidi:isolate',
   '.t3d-route-cards121{direction:rtl}'])
   assert.ok(css.includes(m),'v122 css '+m);
 // stale visible labels unified (storage keys untouched)
 const app=fs.readFileSync(path.join(root,'app.js'),'utf8');
 const academy=fs.readFileSync(path.join(root,'academy.js'),'utf8');
 const fb=fs.readFileSync(path.join(root,'feedback-all.js'),'utf8');
 assert.ok(app.includes('MASTER BUSINESS v124')&&!app.includes(' v122'));
 assert.ok(academy.includes('MASTER BUSINESS v124')&&!academy.includes('MASTER BUSINESS v107'));
 assert.ok(!fb.includes('Einkommen v107')&&fb.includes('Einkommen v124'));
 assert.ok(saveSrc.includes('ihk-equipment-v112'),'storage key preserved');
 assert.ok(idx.includes('three3d.js?v=124')&&sw.includes('three3d.js?v=124'));
 assert.ok(!idx.includes('?v=122')&&!sw.includes('?v=122'));
 assert.ok(sw.includes('fachkraft-slides-v124'));
 assert.ok(saveSrc.includes('ihk-unified-save-v124')&&
   saveSrc.includes('ihk-unified-save-v122'),'save migrates v122');
 console.log('v122 cloud labels/duplicate cards/RTL tests PASS');
}


/* v124: cloud RTL bidi / ID card / backup import */
{
 const fb=fs.readFileSync(path.join(root,'feedback-all.js'),'utf8');
 const styles=fs.readFileSync(path.join(root,'styles.css'),'utf8');
 const gamesCss=fs.readFileSync(path.join(root,'games.css'),'utf8');
 const saveSrc=fs.readFileSync(path.join(root,'save.js'),'utf8');
 const idx2=fs.readFileSync(path.join(root,'index.html'),'utf8');
 const sw2=fs.readFileSync(path.join(root,'sw.js'),'utf8');
 // global bidi isolation + ID card
 for(const m of ['v124 cloud RTL/bidi','[dir="ltr"],[dir="rtl"]{unicode-bidi:isolate}','bdi{unicode-bidi:isolate}','.save-import'])
   assert.ok(styles.includes(m),'v124 styles '+m);
 for(const m of ['v124 ID card RTL/bidi','.officer-id-wrap{direction:rtl;text-align:start}',
   '.officer-id-wrap [dir="ltr"]{unicode-bidi:isolate}','.officer-id-back{overflow-y:auto',
   '.officer-id-scene:focus-visible'])
   assert.ok(gamesCss.includes(m),'v124 games css '+m);
 for(const m of ['faNum123','Dienstausweis v124','de124',
   '<span dir="ltr" lang="de">Vorname</span>','<bdi dir="ltr">250 XP</bdi>',
   '${faNum123(s.li+1)}/۱۴','${faNum123(s.g.points)}/۱۰۰۰','${faNum123(energy)}/۱۰۰',
   'tabindex="0"','ProfileAvatar.idKey(event,this)','function idKey(ev,scene)'])
   assert.ok(fb.includes(m),'v124 ID marker '+m);
 const idSlice=fb.slice(fb.indexOf('function idCardHtml'),fb.indexOf('function idSetAngle'));
 assert.ok(!idSlice.includes('${s.li+1}/۱۴')&&!idSlice.includes('${s.g.points}/۱۰۰۰'),
   'no mixed Latin/Persian digit fractions on ID card');
 // import: BOM tolerated, true replace, empty rejected, rollback
 let store2={'ihk-course-xp-v1':JSON.stringify({modules:{recht:10}}),
   'ihk-wallet-shop-v1':JSON.stringify({balance:999,energy:50})};
 global.window={localStorage:{getItem:k=>store2[k]??null,
   setItem:(k,v)=>{store2[k]=String(v);},removeItem:k=>{delete store2[k];}},
   addEventListener(){}};
 delete require.cache[require.resolve('../save.js')];
 const save123=require('../save.js');
 const api123=global.window.UnifiedSave;
 assert.strictEqual(save123.VERSION,'v124');
 assert.ok(api123.importFile,'importFile exported');
 const entries123={'ihk-course-xp-v1':JSON.stringify({modules:{recht:135}})};
 const backup123=JSON.stringify({app:'fachkraft-slide-academy',version:'v122',
   schemaVersion:2,checksum:save123.checksum(JSON.stringify(entries123)),entries:entries123});
 assert.strictEqual(api123.importBackup('\uFEFF  '+backup123+'  '),true,'BOM/whitespace backup imports');
 assert.strictEqual(JSON.parse(store2['ihk-course-xp-v1']).modules.recht,135,'imported XP applied');
 assert.ok(!('ihk-wallet-shop-v1' in store2),'absent known key removed: true replace, not silent merge');
 const empty123=JSON.stringify({app:'fachkraft-slide-academy',schemaVersion:2,
   checksum:save123.checksum('{}'),entries:{}});
 assert.strictEqual(api123.importBackup(empty123),false,'empty backup rejected');
 assert.strictEqual(JSON.parse(store2['ihk-course-xp-v1']).modules.recht,135,'empty import changed nothing');
 // rollback: storage throws while writing the wallet entry
 store2['ihk-wallet-shop-v1']=JSON.stringify({balance:777,energy:70});
 const entriesRb={'ihk-course-xp-v1':JSON.stringify({modules:{recht:200}}),
   'ihk-wallet-shop-v1':JSON.stringify({balance:1,energy:1})};
 const backupRb=JSON.stringify({app:'fachkraft-slide-academy',schemaVersion:2,
   checksum:save123.checksum(JSON.stringify(entriesRb)),entries:entriesRb});
 const origSet=global.window.localStorage.setItem;
 global.window.localStorage.setItem=(k,v)=>{if(k==='ihk-wallet-shop-v1'&&String(v).includes('"balance":1'))throw new Error('quota');store2[k]=String(v);};
 assert.strictEqual(api123.importBackup(backupRb),false,'failing import reports failure');
 global.window.localStorage.setItem=origSet;
 assert.strictEqual(JSON.parse(store2['ihk-course-xp-v1']).modules.recht,135,'rollback restored previous XP');
 assert.strictEqual(JSON.parse(store2['ihk-wallet-shop-v1']).balance,777,'rollback restored previous wallet');
 delete global.window;
 // import UI markers + version unification
 for(const m of ['function importFile(input)','accept=".json,application/json,text/plain"',
   'UnifiedSave.importFile(this)','FileReader','input.value=""',
   'ihk-unified-save-v124','ihk-unified-save-v123','fachkraft-save-v124.json'])
   assert.ok(saveSrc.includes(m),'v124 save marker '+m);
 assert.ok(idx2.includes('three3d.js?v=124')&&sw2.includes('three3d.js?v=124'));
 assert.ok(!idx2.includes('?v=123')&&!sw2.includes('?v=123'));
 assert.ok(sw2.includes('fachkraft-slides-v124'));
 // v124: import button / language / ID overlay
 const app124=fs.readFileSync(path.join(root,'app.js'),'utf8');
 for(const m of ['save-actions','save-export','save-card124','impLbl','expLbl','Backup importieren'])
   assert.ok(saveSrc.includes(m),'v124 import marker '+m);
 assert.ok(!saveSrc.includes('max-width:190px'),'native file input no longer visible-width');
 for(const m of ['.save-actions{display:flex','.save-actions .save-import input{position:absolute',
   'clip-path:inset(50%)','.save-actions .save-import:focus-within','@media(max-width:420px)'])
   assert.ok(styles.includes(m),'v124 import css '+m);
 for(const m of ['aria-pressed','state.lang===\"de\"','if(l!==\"fa\"&&l!==\"de\")return'])
   assert.ok(app124.includes(m),'v124 language '+m);
 assert.ok(idx2.includes('id="langFa" type="button" lang="fa" aria-pressed="true"'),'langFa pressed state');
 assert.ok(idx2.includes('id="langDe" type="button" lang="de" aria-pressed="false"'),'langDe pressed state');
 for(const m of ['.officer-id-scene .shop-360{position:static','.officer-id-back{min-height:100%}',
   '.officer-id-wrap[dir="ltr"]{direction:ltr'])
   assert.ok(gamesCss.includes(m),'v124 ID overlay css '+m);
 assert.ok(fb.includes('document.documentElement.lang==="de"'),'ID follows UI language');
 console.log('v124 cloud import button/language/ID overlay tests PASS');
}

\n// v131 AI traffic laws: speed caps, yellow dilemma, stop signs, emergency yielding.
assert.strictEqual(t3.TRAFFIC_LAWS130.citySpeedKmh,50);
assert.strictEqual(t3.TRAFFIC_LAWS130.schoolZoneKmh,30);
assert.strictEqual(t3.TRAFFIC_LAWS130.pedestrianZoneKmh,7);
const legalCity=t3.trafficLawDecision130({cruise:40,distractedT129:3},{});
assert.strictEqual(legalCity.speedLimitKmh,50);
assert.ok(legalCity.targetMps<=50/3.6+1e-9,'AI speed never exceeds 50 km/h');
const legalSchool=t3.trafficLawDecision130({cruise:40},{schoolZone:true});
assert.strictEqual(legalSchool.speedLimitKmh,30);
const schoolZone=t3.trafficLawDecision130({x:42.5,z:24.8,cruise:40},{});
assert.strictEqual(schoolZone.speedLimitKmh,30,'school street automatically becomes 30 km/h');
assert.ok(legalSchool.targetMps<=30/3.6+1e-9,'school-zone speed cap');
const legalPed=t3.trafficLawDecision130({cruise:40},{pedestrianZone:true});
assert.strictEqual(legalPed.speedLimitKmh,7);
assert.ok(t3.trafficStoppingDistance130(10,1)>t3.trafficStoppingDistance130(10,0.5),
  'wet/low-grip stopping distance is longer');
const emergencyCar={x:0,z:0,heading:Math.PI/2};
const emergencyVan={x:-6,z:0,blueBeaconOn130:true,sirenOn130:true};
assert.ok(t3.trafficEmergencyYield130(emergencyCar,[emergencyVan],1,0),
  'AI detects emergency vehicle approaching from behind');
const stopCar={x:0,z:0,speed:0,stopSignApproach130:null};
const stopCtx={roadSigns:[{id:'STOP-1',type:'stop',x:3,z:0}]};
let mustStop=true;
for(let i=0;i<30&&mustStop;i++)
  mustStop=t3.trafficStopSignDecision130(stopCar,stopCtx,1,0,0.05);
assert.strictEqual(mustStop,false,'AI completes full stop-sign dwell');
assert.strictEqual(stopCar.stopSignPassed130,'STOP-1');
let distractedRed={x:36,z:3.25,route:[[94,3.25]],wpi:0,speed:5,cruise:5,
  heading:Math.PI/2,distractedT129:2};
for(let i=0;i<100;i++)
  distractedRed=t3.trafficStep(distractedRed,0.05,{t:15,people:[]});
assert.ok(distractedRed.x<42&&distractedRed.speed<0.2,
  'distraction state cannot bypass a red light');
let fastAI={x:30,z:32,route:[[90,32]],wpi:0,speed:0,cruise:40,heading:Math.PI/2};
for(let i=0;i<200;i++)
  fastAI=t3.trafficStep(fastAI,0.05,{t:1,people:[],speedLimitKmh:30});
assert.ok(fastAI.speed<=30/3.6+0.05,'trafficStep enforces signed speed limit');
assert.ok(t3.routeLaneAudit130(t3.TRAFFIC_ROUTES).ok,'AI routes stay in right-hand lanes');
let stopDriving={x:0,z:0,route:[[20,0]],wpi:0,speed:5,cruise:5,heading:Math.PI/2};
for(let i=0;i<150;i++)
  stopDriving=t3.trafficStep(stopDriving,0.05,{t:1,people:[],
    roadSigns:[{id:'STOP-A',type:'stop',x:10,z:0}]});
assert.strictEqual(stopDriving.stopSignPassed130,'STOP-A',
  'AI stops at stop line, waits, then proceeds');
assert.ok(stopDriving.x<10,'AI does not cross the stop sign before stopping');
let rightPriority={x:0,z:0,route:[[20,0],[20,10],[0,10],[0,0]],wpi:0,
  speed:2,cruise:5,heading:Math.PI/2};
rightPriority=t3.trafficStep(rightPriority,0.05,{t:1,people:[],
  vehicles:[rightPriority,{x:4,z:2,speed:2,heading:0}],
  uncontrolledIntersections:[{x:4,z:0}]});
assert.strictEqual(rightPriority.rightOfWayYield130,true,
  'AI yields to traffic approaching from the right');
let pullRight={x:5,z:0,route:[[20,0],[20,10],[0,10],[0,0]],wpi:0,
  speed:2,cruise:5,heading:Math.PI/2};
pullRight=t3.trafficStep(pullRight,0.05,{t:1,people:[],
  vehicles:[pullRight,{x:0,z:0,blueBeaconOn130:true,sirenOn130:true}]});
assert.strictEqual(pullRight.emergencyYield130,true);
assert.ok(pullRight.z>0,'AI moves to the right to make room for a siren-active emergency vehicle');

console.log('v131 AI traffic law compliance tests PASS');
