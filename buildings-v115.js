/* Buildings v115 — GLB registry, loader, manager, LOD, license audit
   and procedural fallback for the city.

   Honest state: no third-party building GLB has been downloaded or
   license-verified yet. Every registry entry therefore starts as
   status:"planned", enabled:false, licenseStatus:"unverified". The
   manager never requests a planned/unverified file; the existing
   procedural city remains the visible fallback. A model may be enabled
   only after its exact source, license text, attribution (if any),
   checksum, size and triangle budget have been recorded and the audit
   below passes. Candidate packs are leads for review, not proof of a
   license and not copied Nintendo assets. */
(function(root,factory){var api=factory();
 if(typeof module!=="undefined"&&module.exports)module.exports=api;
 if(root)root.BuildingsV115=api;
})(typeof window!=="undefined"?window:null,function(){
"use strict";

var VERSION="v115";
var CATEGORIES=["residential","commercial","office","industrial",
 "public","parks","roads","transport","interiors"];
var ALLOWED_LICENSES=["project-original","CC0","MIT","Apache-2.0","CC-BY"];
var LOD_LEVELS={
 high:{id:"high",maxDistance:28,maxBytes:4*1024*1024,maxTriangles:60000,
  fa:"جزئیات کامل",de:"Hohe Details"},
 medium:{id:"medium",maxDistance:55,maxBytes:1536*1024,maxTriangles:25000,
  fa:"جزئیات متوسط",de:"Mittlere Details"},
 low:{id:"low",maxDistance:95,maxBytes:512*1024,maxTriangles:8000,
  fa:"مدل سبک دوردست",de:"Leichtes Fernmodell"},
 culled:{id:"culled",maxDistance:Infinity,maxBytes:0,maxTriangles:0,
  fa:"خارج از محدوده",de:"Außerhalb der Sichtweite"}};
var DEFAULT_THRESHOLDS={high:28,medium:55,low:95};

/* Candidate packs supplied for review. claimedLicense is deliberately
   not treated as verified evidence. */
var ASSET_PACKS={
 "low-poly-city-kit":{id:"low-poly-city-kit",
  name:"Low Poly City Kit",
  source:"https://github.com/kayquer/kit-cidade-lowpoly",
  download:"https://kkyqr.itch.io/low-poly-city-kit",
  claimedLicense:"CC0",licenseStatus:"unverified",
  categories:["residential","commercial","public","parks","roads","transport"]},
 "kenney-city-commercial":{id:"kenney-city-commercial",
  name:"Kenney City Kit Commercial",
  source:"https://kenney.nl/assets/city-kit-commercial",
  claimedLicense:"CC0",licenseStatus:"unverified",
  categories:["commercial","office"]},
 "retro-town-buildings":{id:"retro-town-buildings",
  name:"Retro Town Buildings",
  source:"https://kkyqr.itch.io/retro-town-buildings-low-poly-3d",
  claimedLicense:"CC0",licenseStatus:"unverified",
  categories:["residential","commercial","public"]},
 "fps-buildings-env-kit":{id:"fps-buildings-env-kit",
  name:"FPS Buildings Environment Kit",
  source:"https://github.com/petroulacl/fps-buildings-env-kit",
  claimedLicense:"CC0",licenseStatus:"unverified",
  categories:["residential","industrial","roads"]}};

var CATEGORY_PACK={
 residential:"low-poly-city-kit",commercial:"kenney-city-commercial",
 office:"kenney-city-commercial",industrial:"fps-buildings-env-kit",
 public:"low-poly-city-kit",parks:"low-poly-city-kit",
 roads:"low-poly-city-kit",transport:"low-poly-city-kit",
 interiors:"low-poly-city-kit"};

/* The 33 live CITY_BUILDINGS ids in three3d.js. Keeping the mapping in
   this module makes a missing/extra model entry testable without
   changing gameplay coordinates, colliders, doors or missions. */
var BUILDING_CATEGORY={
 academy:"public","security-hq":"office",supermarket:"commercial",
 mall:"commercial",weaponshop:"commercial",home:"residential",
 police:"public",fire:"public",hospital:"public",cafe:"commercial",
 restaurant:"commercial",shops:"commercial",warehouse:"industrial",
 logistics:"industrial",factory:"industrial",apartments:"residential",
 houses:"residential",park:"parks",plaza:"parks",parking:"transport",
 bus:"transport",gas:"transport",taxi:"transport",garage:"transport",
 bank:"commercial",school:"public",university:"public",army:"public",
 "refugee-home":"residential",stadium:"public",rathaus:"public",museum:"public",
 "golden-house":"commercial"};

function plannedEntry(id,category){
 var pack=ASSET_PACKS[CATEGORY_PACK[category]];
 var base="assets/buildings/"+category+"/"+id;
 return {
  id:id,category:category,status:"planned",enabled:false,
  source:pack.source,sourcePack:pack.id,
  claimedLicense:pack.claimedLicense,license:null,
  licenseStatus:"unverified",attribution:null,sha256:null,
  models:{high:base+".glb",medium:base+"-lod1.glb",low:base+"-lod2.glb"},
  bytes:{high:null,medium:null,low:null},
  triangles:{high:null,medium:null,low:null},
  origin:"feet",up:"+Y",front:"+Z",rotationY:0,scale:1,
  fitToBuilding:true,enterable:null,interior:null,entrance:null,
  fallback:"procedural-existing",
  fa:"مدل GLB برنامه‌ریزی‌شده؛ فعلاً ساختمان فعلی بازی نمایش داده می‌شود",
  de:"GLB geplant; aktuell bleibt das vorhandene prozedurale Gebäude sichtbar"};
}

var REGISTRY={};
Object.keys(BUILDING_CATEGORY).forEach(function(id){
 REGISTRY[id]=plannedEntry(id,BUILDING_CATEGORY[id]);
});

function cloneEntry(e){return JSON.parse(JSON.stringify(e));}
function registryList(registry){
 var r=registry||REGISTRY;
 return Object.keys(r).sort().map(function(id){return r[id];});
}
function buildingModel(id,registry){
 var r=registry||REGISTRY;
 return r[id]?cloneEntry(r[id]):null;
}
function finite(v){return typeof v==="number"&&isFinite(v);}
function positive(v){return finite(v)&&v>0;}

function validModelPath(path){
 if(typeof path!=="string")return false;
 if(!/^assets\/buildings\/[a-z0-9][a-z0-9/_-]*\.(glb|gltf)$/i.test(path))
  return false;
 return path.indexOf("..")<0&&path.indexOf("//")<0&&path.indexOf("\\")<0;
}
function franchiseWords(asset){
 var hay=String(((asset&&asset.id)||"")+" "+((asset&&asset.source)||"")+" "+
  ((asset&&asset.name)||"")+" "+((asset&&asset.sourcePack)||"")).toLowerCase();
 return ["nintendo","mario","zelda","splatoon","animal crossing",
  "pokemon","pikachu"].filter(function(w){return hay.indexOf(w)>=0;});
}

/* License + production audit for one building asset. Planned entries
   are valid as plans, but are not loadable. Enabled entries must meet
   every production rule; this is the gate used by loader and manager. */
function validateBuildingAsset(entry,opts){
 opts=opts||{};
 var reasons=[],warnings=[];
 if(!entry||typeof entry!=="object")
  return {ok:false,loadable:false,reasons:["missing-entry"],warnings:warnings};
 if(!entry.id||!/^[a-z0-9][a-z0-9-]*$/.test(entry.id))
  reasons.push("invalid-id");
 if(CATEGORIES.indexOf(entry.category)<0)
  reasons.push("invalid-category:"+entry.category);
 if(!entry.source)reasons.push("missing-source");
 if(entry.fallback!=="procedural-existing"&&entry.fallback!=="procedural")
  reasons.push("missing-procedural-fallback");
 if(entry.origin!=="feet")reasons.push("origin-must-be-feet");
 if(entry.up!=="+Y")reasons.push("up-must-be-+Y");
 if(entry.front!=="+Z")reasons.push("front-must-be-+Z");
 franchiseWords(entry).forEach(function(w){
  reasons.push("copied-franchise-asset:"+w);});

 var models=entry.models||{};
 ["high","medium","low"].forEach(function(lod){
  if(!validModelPath(models[lod]))
   reasons.push("invalid-"+lod+"-model-path");
 });

 if(!entry.enabled){
  if(entry.status!=="planned"&&entry.status!=="disabled")
   warnings.push("disabled-entry-status:"+entry.status);
  if(entry.licenseStatus!=="verified")
   warnings.push("license-unverified");
  return {ok:reasons.length===0,loadable:false,reasons:reasons,
   warnings:warnings};
 }

 if(entry.status!=="ready")reasons.push("enabled-entry-not-ready");
 if(ALLOWED_LICENSES.indexOf(entry.license)<0)
  reasons.push("license-not-allowed:"+entry.license);
 if(entry.licenseStatus!=="verified")
  reasons.push("license-not-verified");
 if(entry.license==="CC-BY"&&!entry.attribution)
  reasons.push("cc-by-needs-attribution");
 if(entry.license!=="project-original"&&
    !/^[a-f0-9]{64}$/i.test(String(entry.sha256||"")))
  reasons.push("missing-sha256");
 ["high","medium","low"].forEach(function(lod){
  var bytes=entry.bytes&&entry.bytes[lod];
  var tris=entry.triangles&&entry.triangles[lod];
  if(!positive(bytes))reasons.push("missing-"+lod+"-bytes");
  else if(bytes>LOD_LEVELS[lod].maxBytes)
   reasons.push(lod+"-bytes-over-budget");
  if(!positive(tris))reasons.push("missing-"+lod+"-triangles");
  else if(tris>LOD_LEVELS[lod].maxTriangles)
   reasons.push(lod+"-triangles-over-budget");
 });
 if(entry.modelSize!=null){
  ["x","y","z"].forEach(function(axis){
   if(!positive(entry.modelSize[axis]))
    reasons.push("invalid-model-size-"+axis);});
 }
 if(entry.entrance!=null&&
    (!finite(entry.entrance.x)||!finite(entry.entrance.z)))
  reasons.push("invalid-entrance");
 if(opts.requireInterior&&entry.enterable&&!entry.interior)
  reasons.push("enterable-needs-interior");

 return {ok:reasons.length===0,loadable:reasons.length===0,
  reasons:reasons,warnings:warnings};
}

function auditBuildingLicenses(registry,opts){
 opts=opts||{};
 var entries=registryList(registry);
 var results=entries.map(function(entry){
  var r=validateBuildingAsset(entry,opts);
  return {id:entry.id,category:entry.category,enabled:!!entry.enabled,
   status:entry.status,license:entry.license,
   licenseStatus:entry.licenseStatus,ok:r.ok,loadable:r.loadable,
   reasons:r.reasons,warnings:r.warnings};
 });
 var failures=results.filter(function(r){return !r.ok;});
 var enabled=results.filter(function(r){return r.enabled;});
 var planned=results.filter(function(r){return !r.enabled;});
 var packResults=Object.keys(ASSET_PACKS).sort().map(function(id){
  var p=ASSET_PACKS[id];
  return {id:p.id,source:p.source,claimedLicense:p.claimedLicense,
   licenseStatus:p.licenseStatus,
   ok:p.licenseStatus==="verified",
   reasons:p.licenseStatus==="verified"?[]:["license-unverified"]};
 });
 return {
  ok:failures.length===0&&(!opts.strict||planned.length===0),
  strict:!!opts.strict,checked:results.length,
  enabled:enabled.length,planned:planned.length,
  loadable:results.filter(function(r){return r.loadable;}).length,
  failures:failures,results:results,packs:packResults,
  note:"Planned/unverified GLBs are never loaded; procedural fallback stays visible."};
}

function registerBuildingModel(entry,registry,opts){
 opts=opts||{};
 var target=registry||REGISTRY;
 var check=validateBuildingAsset(entry,opts);
 if(!check.ok)return {ok:false,reasons:check.reasons,warnings:check.warnings};
 if(target[entry.id]&&!opts.replace)
  return {ok:false,reasons:["duplicate-building-id:"+entry.id],
   warnings:check.warnings};
 target[entry.id]=cloneEntry(entry);
 return {ok:true,id:entry.id,loadable:check.loadable,
  warnings:check.warnings};
}

function normalizeThresholds(t){
 t=t||{};
 var high=positive(t.high)?t.high:DEFAULT_THRESHOLDS.high;
 var medium=positive(t.medium)?t.medium:DEFAULT_THRESHOLDS.medium;
 var low=positive(t.low)?t.low:DEFAULT_THRESHOLDS.low;
 medium=Math.max(high+1,medium);
 low=Math.max(medium+1,low);
 return {high:high,medium:medium,low:low};
}
function lodForDistance(distance,opts){
 opts=opts||{};
 var d=finite(distance)?Math.max(0,distance):Infinity;
 var t=normalizeThresholds(opts.thresholds);
 var lod=d<=t.high?"high":(d<=t.medium?"medium":
  (d<=t.low?"low":"culled"));
 if(lod==="culled"&&opts.keepAlive)return "low";
 return lod;
}
function modelPathFor(entry,lod){
 if(!entry||!entry.models)return null;
 return entry.models[lod]||entry.models.high||null;
}

function disposeObject(root){
 if(!root)return 0;
 var disposed=0,seen=[];
 function once(obj,fn){
  if(obj&&seen.indexOf(obj)<0){seen.push(obj);fn();disposed++;}
 }
 function visit(obj){
  if(!obj)return;
  if(obj.geometry&&obj.geometry.dispose)
   once(obj.geometry,function(){obj.geometry.dispose();});
  var mats=Array.isArray(obj.material)?obj.material:
   (obj.material?[obj.material]:[]);
  mats.forEach(function(mat){
   Object.keys(mat).forEach(function(k){
    var v=mat[k];
    if(v&&v.isTexture&&v.dispose)once(v,function(){v.dispose();});
   });
   if(mat.dispose)once(mat,function(){mat.dispose();});
  });
  (obj.children||[]).slice().forEach(visit);
 }
 visit(root);
 if(root.parent&&root.parent.remove)root.parent.remove(root);
 return disposed;
}

function cloneScene(scene){
 if(scene&&typeof scene.clone==="function"){
  try{return scene.clone(true);}catch(e){return scene;}
 }
 return scene;
}
function prepareModel(scene,lod){
 if(!scene)return scene;
 function visit(obj){
  if(obj.isMesh){
   obj.castShadow=lod==="high"||lod==="medium";
   obj.receiveShadow=true;
   obj.frustumCulled=true;
  }
  (obj.children||[]).forEach(visit);
 }
 visit(scene);
 return scene;
}

/* Loader adapter. The game bundle currently has Three.js core but no
   GLTFLoader; inject THREE.GLTFLoader (or a factory) when available.
   Missing loader/file/license all reject cleanly so manager fallback
   remains visible. Successful templates are cached and cloned. */
function createBuildingLoader(opts){
 opts=opts||{};
 var cache={},pending={};
 var timeoutMs=positive(opts.timeoutMs)?opts.timeoutMs:15000;
 function makeLoader(){
  if(typeof opts.loaderFactory==="function")return opts.loaderFactory();
  var T=opts.THREE;
  if(T&&typeof T.GLTFLoader==="function")return new T.GLTFLoader();
  if(typeof opts.GLTFLoader==="function")return new opts.GLTFLoader();
  return null;
 }
 function load(entry,lod){
  lod=LOD_LEVELS[lod]&&lod!=="culled"?lod:"high";
  var check=validateBuildingAsset(entry,opts);
  if(!check.loadable){
   var err=new Error("building GLB not loadable: "+
    (check.reasons.join(",")||"planned/unverified"));
   err.code="BUILDING_NOT_LOADABLE";err.reasons=check.reasons;
   return Promise.reject(err);
  }
  var path=modelPathFor(entry,lod);
  if(cache[path]){
   return Promise.resolve({scene:prepareModel(cloneScene(cache[path]),lod),
    lod:lod,path:path,fromCache:true});
  }
  if(pending[path])return pending[path].then(function(result){
   return {scene:prepareModel(cloneScene(result.template),lod),
    lod:lod,path:path,fromCache:true};
  });
  var loader;
  try{loader=makeLoader();}catch(e){loader=null;}
  if(!loader||typeof loader.load!=="function"){
   var noLoader=new Error("GLTFLoader unavailable; procedural fallback");
   noLoader.code="GLTF_LOADER_UNAVAILABLE";
   return Promise.reject(noLoader);
  }
  pending[path]=new Promise(function(resolve,reject){
   var settled=false;
   var timer=setTimeout(function(){
    if(settled)return;settled=true;
    var e=new Error("building GLB load timeout: "+path);
    e.code="BUILDING_LOAD_TIMEOUT";reject(e);
   },timeoutMs);
   function done(fn,value){
    if(settled)return;settled=true;clearTimeout(timer);fn(value);
   }
   try{
    loader.load(path,function(gltf){
     var scene=gltf&&(gltf.scene||gltf);
     if(!scene){
      var e=new Error("building GLB has no scene: "+path);
      e.code="BUILDING_EMPTY_SCENE";done(reject,e);return;
     }
     cache[path]=scene;
     done(resolve,{template:scene,lod:lod,path:path,fromCache:false});
    },undefined,function(event){
     var e=new Error("building GLB load failed: "+path);
     e.code="BUILDING_LOAD_FAILED";e.event=event||null;done(reject,e);
    });
   }catch(e){done(reject,e);}
  }).then(function(result){
   delete pending[path];return result;
  },function(err){
   delete pending[path];throw err;
  });
  return pending[path].then(function(result){
   return {scene:prepareModel(cloneScene(result.template),lod),
    lod:lod,path:path,fromCache:result.fromCache};
  });
 }
 return {
  load:load,
  cachedPaths:function(){return Object.keys(cache).sort();},
  pendingPaths:function(){return Object.keys(pending).sort();},
  clearCache:function(){
   Object.keys(cache).forEach(function(path){disposeObject(cache[path]);});
   cache={};
  }};
}

/* Small original procedural fallback for standalone manager use. The
   main game passes no factory because its detailed procedural city is
   already built; manager state still reports fallback honestly. */
function createProceduralFallback(T,building,matFn){
 if(!T||!building)return null;
 function mat(color,rough){
  if(typeof matFn==="function")return matFn(color,rough);
  return new T.MeshStandardMaterial({color:color,
   roughness:rough==null?0.85:rough,metalness:0.04});
 }
 var g=new T.Group();
 g.name="v115-procedural-fallback-"+building.id;
 function box(x,y,z,w,h,d,color,name){
  var m=new T.Mesh(new T.BoxGeometry(w,h,d),mat(color,0.85));
  m.position.set(x,y,z);m.castShadow=h>0.3;m.receiveShadow=true;
  if(name)m.name=name;g.add(m);return m;
 }
 var w=building.w||6,d=building.d||6,h=Math.max(0.4,building.h||3.5);
 var body=building.color==null?0xd8cfc0:building.color;
 var accent=building.accent==null?0xc9a227:building.accent;
 box(0,h/2,0,w,h,d,body,"v115-fallback-body");
 box(0,h+0.16,0,w+0.5,0.32,d+0.5,0x3a3f47,"v115-fallback-roof");
 box(0,0.22,0,w+0.65,0.44,d+0.65,0x2e333b,"v115-fallback-plinth");
 box(0,1.05,d/2+0.05,1.6,2.1,0.08,0x7fc6e8,"v115-fallback-door");
 box(0,2.32,d/2+0.08,2.2,0.16,0.08,accent,"v115-fallback-entrance-light");
 var cols=Math.max(2,Math.floor(w/1.6));
 for(var y=2.8;y<h-0.45;y+=1.45){
  for(var i=0;i<cols;i++){
   var x=-w/2+0.85+i*(w-1.7)/Math.max(1,cols-1);
   box(x,y,d/2+0.04,0.92,1.02,0.06,0x232830,"v115-fallback-window-frame");
   box(x,y,d/2+0.08,0.78,0.88,0.05,0x9fd8f2,"v115-fallback-window");
  }
 }
 g.position.set(building.x||0,0,building.z||0);
 g.userData={buildingId:building.id,fallback:true,version:VERSION};
 return g;
}

function transformModel(scene,building,entry){
 if(!scene||!building)return scene;
 scene.name="v115-building-glb-"+building.id;
 scene.position.set(building.x||0,entry.y||0,building.z||0);
 if(scene.rotation)scene.rotation.y=entry.rotationY||0;
 var sx=entry.scale||1,sy=entry.scale||1,sz=entry.scale||1;
 if(entry.fitToBuilding&&entry.modelSize){
  sx=(building.w||entry.modelSize.x)/entry.modelSize.x;
  sy=(building.h||entry.modelSize.y)/entry.modelSize.y;
  sz=(building.d||entry.modelSize.z)/entry.modelSize.z;
  if(entry.uniformFit){
   var s=Math.min(sx,sy,sz);sx=sy=sz=s;
  }
 }
 if(scene.scale&&scene.scale.set)scene.scale.set(sx,sy,sz);
 scene.userData=scene.userData||{};
 scene.userData.buildingId=building.id;
 scene.userData.category=entry.category;
 scene.userData.version=VERSION;
 return scene;
}

/* Manager: distance LOD + nearest-first load budget + concurrency cap
   + far unload/dispose + fallback on every failure. It does not alter
   building coordinates/colliders/doors; those remain CITY_BUILDINGS. */
function createBuildingManager(opts){
 opts=opts||{};
 var buildings=(opts.buildings||[]).slice();
 var registry=opts.registry||REGISTRY;
 var loader=opts.loader||createBuildingLoader(opts);
 var thresholds=normalizeThresholds(opts.thresholds);
 var maxLoaded=Math.max(1,Math.round(opts.maxLoaded||8));
 var maxConcurrent=Math.max(1,Math.round(opts.maxConcurrent||2));
 var states={},queue=[],activeLoads=0,lastPlayer=null,lastOpts={};
 var disposed=false;

 buildings.forEach(function(b){
  states[b.id]={building:b,entry:registry[b.id]||null,
   status:"fallback",lod:null,desiredLod:"culled",distance:Infinity,
   object:null,fallbackObject:null,fallbackVisible:true,
   error:null,generation:0,lastUsed:0,loads:0,unloads:0};
 });

 function emit(type,state,extra){
  if(typeof opts.onEvent==="function"){
   try{opts.onEvent(Object.assign({type:type,id:state.building.id,
    status:state.status,lod:state.lod,distance:state.distance},extra||{}));}
   catch(e){}
  }
 }
 function ensureFallback(state){
  if(!state.fallbackObject&&typeof opts.fallbackFactory==="function"){
   try{state.fallbackObject=opts.fallbackFactory(state.building,state.entry);}
   catch(e){state.fallbackObject=null;}
   if(state.fallbackObject&&opts.scene&&opts.scene.add)
    opts.scene.add(state.fallbackObject);
  }
  if(state.fallbackObject)state.fallbackObject.visible=true;
  state.fallbackVisible=true;
  if(!state.object)state.status="fallback";
 }
 function hideFallback(state){
  if(state.fallbackObject)state.fallbackObject.visible=false;
  state.fallbackVisible=false;
 }
 function removeObject(state,reason){
  if(!state.object)return;
  disposeObject(state.object);
  state.object=null;state.lod=null;state.unloads++;
  emit("unload",state,{reason:reason||"distance"});
 }
 function unload(id,reason){
  var state=states[id];if(!state)return false;
  state.generation++;
  queue=queue.filter(function(job){return job.id!==id;});
  removeObject(state,reason||"manual");
  ensureFallback(state);
  return true;
 }
 function distanceTo(building,player){
  if(!player)return Infinity;
  return Math.hypot((building.x||0)-(player.x||0),
   (building.z||0)-(player.z||0));
 }
 function startLoad(state,lod){
  var generation=++state.generation;
  state.status=state.object?"loading-lod":"loading";
  state.error=null;activeLoads++;
  emit("load-start",state,{requestedLod:lod});
  return loader.load(state.entry,lod).then(function(result){
   activeLoads--;
   if(disposed||generation!==state.generation){
    disposeObject(result.scene);processQueue();return state;
   }
   var old=state.object;
   state.object=transformModel(result.scene,state.building,state.entry);
   state.lod=result.lod||lod;state.status="loaded";state.loads++;
   state.lastUsed=Date.now();
   if(opts.scene&&opts.scene.add)opts.scene.add(state.object);
   hideFallback(state);
   if(old&&old!==state.object)disposeObject(old);
   emit("load",state,{path:result.path,fromCache:!!result.fromCache});
   processQueue();
   return state;
  },function(err){
   activeLoads--;
   if(!disposed&&generation===state.generation){
    state.error=err&&err.message?err.message:String(err);
    if(state.object)state.status="loaded";
    else{ensureFallback(state);state.status="fallback";}
    emit("load-error",state,{error:state.error,
     code:err&&err.code?err.code:null});
   }
   processQueue();
   return state;
  });
 }
 function processQueue(){
  if(disposed)return;
  queue.sort(function(a,b){return a.distance-b.distance;});
  while(activeLoads<maxConcurrent&&queue.length){
   var job=queue.shift(),state=states[job.id];
   if(!state||state.desiredLod==="culled")continue;
   if(state.object&&state.lod===job.lod)continue;
   startLoad(state,job.lod);
  }
 }
 function queueLoad(state,lod){
  if(queue.some(function(job){return job.id===state.building.id;})){
   queue.forEach(function(job){
    if(job.id===state.building.id){job.lod=lod;job.distance=state.distance;}
   });
  }else{
   queue.push({id:state.building.id,lod:lod,distance:state.distance});
  }
  if(!state.object)state.status="queued";
  processQueue();
 }
 function update(player,updateOpts){
  if(disposed)return Promise.resolve(stats());
  lastPlayer=player||lastPlayer;lastOpts=updateOpts||{};
  var keep={};
  (lastOpts.keepAlive||[]).forEach(function(id){keep[id]=true;});
  if(lastOpts.missionBuilding)keep[lastOpts.missionBuilding]=true;

  var ranked=buildings.map(function(b){
   var state=states[b.id];
   state.distance=distanceTo(b,lastPlayer);
   state.desiredLod=lodForDistance(state.distance,{
    thresholds:thresholds,
    keepAlive:!!keep[b.id]||!!(b.enterable&&lastOpts.keepEnterable)});
   return state;
  }).sort(function(a,b){return a.distance-b.distance;});

  var loadableRanked=ranked.filter(function(state){
   return state.desiredLod!=="culled"&&state.entry&&
    validateBuildingAsset(state.entry).loadable;
  });
  var allowed={};
  loadableRanked.slice(0,maxLoaded).forEach(function(state){
   allowed[state.building.id]=true;
  });

  ranked.forEach(function(state){
   var check=state.entry?validateBuildingAsset(state.entry):
    {loadable:false,reasons:["missing-registry-entry"]};
   if(state.desiredLod==="culled"||!allowed[state.building.id]){
    if(state.object||state.status==="loading"||state.status==="queued")
     unload(state.building.id,
      state.desiredLod==="culled"?"culled":"load-budget");
    else ensureFallback(state);
    return;
   }
   if(!check.loadable){
    /* Planned/unverified: never fetch, never hide procedural city. */
    ensureFallback(state);
    state.error=null;
    return;
   }
   if(state.object&&state.lod===state.desiredLod){
    state.status="loaded";state.lastUsed=Date.now();hideFallback(state);
    return;
   }
   if(state.status==="loading"||state.status==="loading-lod")return;
   queueLoad(state,state.desiredLod);
  });
  processQueue();
  return whenIdle().then(function(){return stats();});
 }
 function whenIdle(){
  return new Promise(function(resolve){
   (function check(){
    if(disposed||(activeLoads===0&&queue.length===0))resolve(stats());
    else setTimeout(check,5);
   })();
  });
 }
 function stats(){
  var s={version:VERSION,total:buildings.length,loaded:0,loading:0,
   queued:queue.length,fallback:0,culled:0,planned:0,errors:0,
   maxLoaded:maxLoaded,maxConcurrent:maxConcurrent,
   thresholds:Object.assign({},thresholds),byLod:{high:0,medium:0,low:0}};
  buildings.forEach(function(b){
   var state=states[b.id];
   if(state.object){s.loaded++;if(s.byLod[state.lod]!=null)s.byLod[state.lod]++;}
   if(state.status==="loading"||state.status==="loading-lod")s.loading++;
   if(state.fallbackVisible)s.fallback++;
   if(state.desiredLod==="culled")s.culled++;
   if(!state.entry||!state.entry.enabled)s.planned++;
   if(state.error)s.errors++;
  });
  return s;
 }
 function state(id){
  var s=states[id];if(!s)return null;
  return {id:id,status:s.status,lod:s.lod,desiredLod:s.desiredLod,
   distance:s.distance,fallbackVisible:s.fallbackVisible,
   hasObject:!!s.object,error:s.error,loads:s.loads,unloads:s.unloads,
   entry:s.entry?cloneEntry(s.entry):null};
 }
 function dispose(){
  disposed=true;queue=[];
  buildings.forEach(function(b){
   var s=states[b.id];s.generation++;
   removeObject(s,"dispose");
   if(s.fallbackObject){disposeObject(s.fallbackObject);s.fallbackObject=null;}
  });
  if(loader.clearCache)loader.clearCache();
 }
 return {update:update,whenIdle:whenIdle,unload:unload,dispose:dispose,
  stats:stats,state:state,
  audit:function(auditOpts){return auditBuildingLicenses(registry,auditOpts);}};
}

return {
 VERSION:VERSION,CATEGORIES:CATEGORIES,ALLOWED_LICENSES:ALLOWED_LICENSES,
 LOD_LEVELS:LOD_LEVELS,DEFAULT_THRESHOLDS:DEFAULT_THRESHOLDS,
 ASSET_PACKS:ASSET_PACKS,CATEGORY_PACK:CATEGORY_PACK,
 BUILDING_CATEGORY:BUILDING_CATEGORY,REGISTRY:REGISTRY,
 registryList:registryList,buildingModel:buildingModel,
 validModelPath:validModelPath,
 validateBuildingAsset:validateBuildingAsset,
 auditBuildingLicenses:auditBuildingLicenses,
 registerBuildingModel:registerBuildingModel,
 normalizeThresholds:normalizeThresholds,lodForDistance:lodForDistance,
 modelPathFor:modelPathFor,disposeObject:disposeObject,
 createBuildingLoader:createBuildingLoader,
 createProceduralFallback:createProceduralFallback,
 transformModel:transformModel,createBuildingManager:createBuildingManager
};
});
