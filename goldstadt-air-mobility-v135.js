/* Goldstadt Air Mobility & Flight Academy v135
 * Game-only flight simulation. No real-world aviation procedures.
 * Browser: window.GoldstadtAir135 | Node: module.exports
 */
(function(root,factory){
  var api=factory();
  if(typeof module!=="undefined"&&module.exports) module.exports=api;
  if(root) root.GoldstadtAir135=api;
})(typeof window!=="undefined"?window:globalThis,function(){
  "use strict";
  var AIRCRAFT={
    police:{id:"police",kind:"helicopter",maxSpeed:34,climb:9,turnRate:1.15,role:"police",color:0x244b78},
    medical:{id:"medical",kind:"helicopter",maxSpeed:30,climb:8,turnRate:1.0,role:"ems",color:0xf2f2f2},
    rescue:{id:"rescue",kind:"helicopter",maxSpeed:32,climb:8,turnRate:1.0,role:"rescue",color:0xe4a52d},
    policeDrone:{id:"policeDrone",kind:"drone",maxSpeed:15,climb:5,turnRate:2.2,role:"police",color:0x263746}
  };
  var HELIPADS=[
    {id:"airport-main",x:86,z:22,y:0,kind:"airport",label:"Goldstadt Flughafen"},
    {id:"hospital-roof",x:52,z:-19.6,y:0,kind:"hospital",label:"Klinik-H helipad"},
    {id:"police-hq",x:185,z:5.2,y:0,kind:"police",label:"Polizei-Landeplatz"},
    {id:"fire-rescue",x:34,z:-1.8,y:0,kind:"rescue",label:"Rettungsstützpunkt"}
  ];
  var AIRSPACE={minAltitude:4,maxAltitude:90,cityCeiling:70,droneCeiling:35,world:{minX:-30,maxX:230,minZ:-55,maxZ:55}};
  function finite(n,d){return Number.isFinite(n)?n:d;}
  function clamp(n,a,b){return Math.max(a,Math.min(b,n));}
  function distance(a,b){var x=a.x-b.x,y=(a.y||0)-(b.y||0),z=a.z-b.z;return Math.sqrt(x*x+y*y+z*z);}
  function createAircraft(type,opts){
    var spec=AIRCRAFT[type]; if(!spec) throw new Error("UNKNOWN_AIRCRAFT");
    opts=opts||{};
    return {id:opts.id||type+"-"+Math.random().toString(36).slice(2,8),type:type,kind:spec.kind,
      role:spec.role,x:finite(opts.x,86),y:finite(opts.y,0),z:finite(opts.z,22),
      heading:finite(opts.heading,0),speed:0,verticalSpeed:0,health:100,
      rotor:0,engineOn:false,occupied:false,autopilot:false,landed:true,
      target:null,mission:null,damage:false,lights:true};
  }
  function accessDecision(aircraft,actor){
    if(!aircraft||!actor)return {allowed:false,reason:"missing-actor-or-aircraft"};
    if(aircraft.occupied)return {allowed:false,reason:"occupied"};
    if(aircraft.type==="police"||aircraft.type==="policeDrone"){
      if(actor.role!=="police"&&!actor.flightInstructor)return {allowed:false,reason:"police-role-required"};
    }
    if(aircraft.type==="medical"&&actor.role!=="ems"&&!actor.flightInstructor)return {allowed:false,reason:"ems-role-required"};
    if(aircraft.type==="rescue"&&actor.role!=="rescue"&&actor.role!=="fire"&&!actor.flightInstructor)return {allowed:false,reason:"rescue-role-required"};
    if(aircraft.kind==="helicopter"&&!actor.flightLicense&&!actor.flightInstructor)return {allowed:false,reason:"flight-license-required"};
    if(aircraft.kind==="drone"&&!actor.dronePermit&&!actor.flightInstructor)return {allowed:false,reason:"drone-permit-required"};
    return {allowed:true,reason:"authorized"};
  }
  function enterAircraft(aircraft,actor){
    var d=accessDecision(aircraft,actor); if(!d.allowed)return {ok:false,reason:d.reason};
    aircraft.occupied=true; aircraft.engineOn=true; return {ok:true,aircraft:aircraft};
  }
  function exitAircraft(aircraft){
    if(!aircraft||!aircraft.landed||aircraft.speed>0.5)return {ok:false,reason:"must-land-and-stop"};
    aircraft.occupied=false;aircraft.engineOn=false;return {ok:true};
  }
  function beginTraining(actor){
    if(!actor)return {ok:false,reason:"missing-actor"};
    return {ok:true,course:"fachkraft-flight-academy",stage:"ground-school",lessons:["aircraft-safety","controls","takeoff-landing","city-observation","emergency-response"],score:0,completed:[]};
  }
  function completeLesson(course,lesson,passed){
    if(!course||course.course!=="fachkraft-flight-academy")return {ok:false,reason:"invalid-course"};
    if(course.lessons.indexOf(lesson)<0)return {ok:false,reason:"unknown-lesson"};
    if(!passed)return {ok:false,reason:"lesson-not-passed"};
    if(course.completed.indexOf(lesson)<0)course.completed.push(lesson);
    course.score=course.completed.length/course.lessons.length*100;
    if(course.completed.length===course.lessons.length)course.licenseEligible=true;
    return {ok:true,score:course.score,licenseEligible:!!course.licenseEligible};
  }
  function takeoff(aircraft){
    if(!aircraft||!aircraft.occupied||!aircraft.engineOn||!aircraft.landed)return {ok:false,reason:"takeoff-preconditions"};
    aircraft.landed=false;aircraft.verticalSpeed=2;aircraft.speed=4;return {ok:true};
  }
  function land(aircraft,pad){
    if(!aircraft||!pad)return {ok:false,reason:"missing-aircraft-or-pad"};
    if(aircraft.y>5||aircraft.speed>8||distance(aircraft,pad)>12)return {ok:false,reason:"approach-not-stable"};
    aircraft.x=pad.x;aircraft.z=pad.z;aircraft.y=0;aircraft.speed=0;aircraft.verticalSpeed=0;aircraft.landed=true;aircraft.target=null;
    return {ok:true,padId:pad.id};
  }
  function setControls(aircraft,controls){
    controls=controls||{};
    aircraft.targetSpeed=clamp(finite(controls.throttle,0),-1,1);
    aircraft.turnInput=clamp(finite(controls.yaw,0),-1,1);
    aircraft.climbInput=clamp(finite(controls.climb,0),-1,1);
    return aircraft;
  }
  function stepAircraft(a,dt){
    if(!a||!Number.isFinite(dt)||dt<=0)return a;
    dt=Math.min(dt,0.1);
    if(!a.engineOn||a.landed){a.speed=Math.max(0,a.speed-dt*8);return a;}
    var s=AIRCRAFT[a.type],target=(a.targetSpeed||0)*s.maxSpeed;
    a.speed+=clamp(target-a.speed,-s.maxSpeed*dt,s.maxSpeed*dt);
    a.heading+= (a.turnInput||0)*s.turnRate*dt;
    a.verticalSpeed=(a.climbInput||0)*s.climb;
    a.y=clamp(a.y+a.verticalSpeed*dt,AIRSPACE.minAltitude,a.kind==="drone"?AIRSPACE.droneCeiling:AIRSPACE.cityCeiling);
    a.x=clamp(a.x+Math.sin(a.heading)*a.speed*dt,AIRSPACE.world.minX,AIRSPACE.world.maxX);
    a.z=clamp(a.z+Math.cos(a.heading)*a.speed*dt,AIRSPACE.world.minZ,AIRSPACE.world.maxZ);
    a.rotor=(a.rotor+dt*28)%(Math.PI*2);
    return a;
  }
  function createAirTraffic(){return {aircraft:[],separationAlerts:[],dispatches:[]};}
  function addTraffic(state,aircraft){state.aircraft.push(aircraft);return aircraft;}
  function detectSeparation(state,minGap){
    minGap=minGap||8;var alerts=[];
    for(var i=0;i<state.aircraft.length;i++)for(var j=i+1;j<state.aircraft.length;j++){
      var a=state.aircraft[i],b=state.aircraft[j];
      if(!a.landed&&!b.landed&&distance(a,b)<minGap)alerts.push({a:a.id,b:b.id,type:"airspace-separation"});
    }
    state.separationAlerts=alerts;return alerts;
  }
  function dispatchAircraft(state,type,mission,spawn){
    var a=createAircraft(type,spawn);a.mission=mission||"city-patrol";a.autopilot=true;
    state.dispatches.push({aircraftId:a.id,mission:a.mission,status:"dispatched"});
    addTraffic(state,a);return a;
  }
  function cameraPose(a,mode){
    mode=mode||"chase";
    if(mode==="topdown")return {x:a.x,y:a.y+48,z:a.z,lookX:a.x,lookY:0,lookZ:a.z};
    if(mode==="cockpit")return {x:a.x,y:a.y+1.2,z:a.z,lookX:a.x+Math.sin(a.heading)*18,lookY:a.y,lookZ:a.z+Math.cos(a.heading)*18};
    return {x:a.x-Math.sin(a.heading)*10,y:a.y+4,z:a.z-Math.cos(a.heading)*10,lookX:a.x,lookY:a.y,lookZ:a.z};
  }
  function buildHelicopterMesh(THREE,type){
    if(!THREE||!THREE.Group||!THREE.Mesh)return null;
    var spec=AIRCRAFT[type];if(!spec||spec.kind!=="helicopter")return null;
    var g=new THREE.Group(),mat=new THREE.MeshStandardMaterial({color:spec.color,roughness:.65});
    function part(geo,x,y,z,material){var m=new THREE.Mesh(geo,material||mat);m.position.set(x,y,z);g.add(m);return m;}
    part(new THREE.BoxGeometry(2.8,.85,4.2),0,0,0);
    part(new THREE.SphereGeometry(.72,12,8),0,.1,1.65);
    part(new THREE.CylinderGeometry(.08,.08,3.8,8),0,.65,-.3).rotation.z=Math.PI/2;
    var mast=part(new THREE.CylinderGeometry(.07,.07,1.2,8),0,.9,0);
    var rotor=new THREE.Group();rotor.position.set(0,1.55,0);g.add(rotor);
    var bladeMat=new THREE.MeshStandardMaterial({color:0x222222});
    for(var i=0;i<4;i++){var blade=new THREE.Mesh(new THREE.BoxGeometry(.16,.05,6.2),bladeMat);blade.rotation.y=i*Math.PI/2;rotor.add(blade);}
    g.userData.rotor=rotor;g.userData.aircraftType=type;return g;
  }
  function buildDroneMesh(THREE){
    if(!THREE||!THREE.Group||!THREE.Mesh)return null;
    var g=new THREE.Group(),body=new THREE.Mesh(new THREE.BoxGeometry(.8,.22,.8),new THREE.MeshStandardMaterial({color:AIRCRAFT.policeDrone.color}));
    g.add(body);for(var i=0;i<4;i++){var arm=new THREE.Mesh(new THREE.BoxGeometry(1.3,.07,.08),body.material);arm.rotation.y=i*Math.PI/2;g.add(arm);}
    return g;
  }
  return {AIRCRAFT:AIRCRAFT,HELIPADS:HELIPADS,AIRSPACE:AIRSPACE,createAircraft:createAircraft,
    accessDecision:accessDecision,enterAircraft:enterAircraft,exitAircraft:exitAircraft,
    beginTraining:beginTraining,completeLesson:completeLesson,takeoff:takeoff,land:land,
    setControls:setControls,stepAircraft:stepAircraft,createAirTraffic:createAirTraffic,
    addTraffic:addTraffic,detectSeparation:detectSeparation,dispatchAircraft:dispatchAircraft,
    cameraPose:cameraPose,buildHelicopterMesh:buildHelicopterMesh,buildDroneMesh:buildDroneMesh};
});
