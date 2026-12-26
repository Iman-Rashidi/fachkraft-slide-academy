/* Goldstadt Vehicle Damage & Collision v134
 * Deterministic arcade game mechanics; not a real-world damage model.
 * Browser: window.VehicleDamage134 | Node: require('./vehicle-damage-v134.js')
 */
(function(root,factory){
  var api=factory();
  if(typeof module!=="undefined"&&module.exports)module.exports=api;
  if(root)root.VehicleDamage134=api;
})(typeof window!=="undefined"?window:globalThis,function(){
  "use strict";
  var TIRES=["front-left","front-right","rear-left","rear-right"];
  function clamp(n,min,max){return Math.max(min,Math.min(max,n));}
  function ensureState(v){
    if(!v)throw new Error("VEHICLE_REQUIRED");
    if(typeof v.health!=="number")v.health=100;
    if(typeof v.damage!=="number")v.damage=100-v.health;
    if(!v.tires)v.tires={};
    TIRES.forEach(function(k){if(typeof v.tires[k]!=="object")v.tires[k]={punctured:false,health:100};});
    if(typeof v.onFire!=="boolean")v.onFire=false;
    if(typeof v.exploded!=="boolean")v.exploded=false;
    if(typeof v.disabled!=="boolean")v.disabled=false;
    return v;
  }
  function snapshot(v){return JSON.parse(JSON.stringify(v));}
  function applyDamage(v,amount,source){
    ensureState(v);
    var n=clamp(Number(amount)||0,0,100);
    v.health=clamp(v.health-n,0,100);v.damage=100-v.health;
    if(v.health<=0){v.health=0;v.disabled=true;v.engineOn=false;v.occupiedBy=null;}
    return {ok:true,source:source||"unknown",health:v.health,disabled:v.disabled,vehicle:snapshot(v)};
  }
  function collision(v,impact){
    ensureState(v);impact=impact||{};
    var speed=clamp(Number(impact.speed)||0,0,100);
    var mass=clamp(Number(impact.mass)||1,0.5,3);
    var objectType=impact.objectType||"vehicle";
    var severity=clamp(speed*mass/3,0,100);
    var damage=clamp(severity*0.72,2,70);
    var result=applyDamage(v,damage,"collision:"+objectType);
    var fireChance=severity>=75?0.35:severity>=55?0.12:0;
    var fireRoll=clamp(Number(impact.fireRoll),0,1);
    if(!v.onFire&&!v.exploded&&fireChance>0&&fireRoll<fireChance)v.onFire=true;
    result.severity=severity;result.fireStarted=!impact.wasOnFire&&v.onFire;
    result.event={type:"vehicle-collision",objectType:objectType,severity:severity,vehicleId:v.id||null};
    result.vehicle=snapshot(v);return result;
  }
  function hitPedestrian(v,pedestrian,impact){
    if(!pedestrian)throw new Error("PEDESTRIAN_REQUIRED");
    var speed=clamp(Number(impact&&impact.speed)||0,0,100);
    var severity=clamp(speed*0.9,0,100);
    var injury=severity>=65?"critical":severity>=30?"injured":severity>=8?"minor":"none";
    var vehicleResult=collision(v,{speed:speed,mass:1,objectType:"pedestrian",fireRoll:1});
    pedestrian.injury=injury;
    pedestrian.needsMedicalHelp=injury==="critical"||injury==="injured";
    pedestrian.lastCollisionAt=Number(impact&&impact.time)||0;
    return {ok:true,injury:injury,needsMedicalHelp:pedestrian.needsMedicalHelp,
      dispatch:pedestrian.needsMedicalHelp?["police","ambulance"]:[],vehicle:vehicleResult.vehicle,
      event:{type:"vehicle-pedestrian-collision",pedestrianId:pedestrian.id||null,injury:injury}};
  }
  function punctureTire(v,tireId,source){
    ensureState(v);
    if(TIRES.indexOf(tireId)<0)return {ok:false,reason:"UNKNOWN_TIRE"};
    if(v.exploded)return {ok:false,reason:"VEHICLE_DESTROYED"};
    v.tires[tireId].punctured=true;v.tires[tireId].health=0;
    var punctured=TIRES.filter(function(k){return v.tires[k].punctured;}).length;
    if(punctured>=2)v.handling="severely-impaired";
    else v.handling="impaired";
    return {ok:true,reason:"TIRE_PUNCTURED",tire:tireId,source:source||"game-impact",
      handling:v.handling,vehicle:snapshot(v),event:{type:"tire-punctured",vehicleId:v.id||null,tire:tireId}};
  }
  function bulletHit(v,target){
    ensureState(v);target=target||{};
    if(target.kind==="tire")return punctureTire(v,target.tire,"projectile-hit");
    if(target.kind==="body"||target.kind==="window"){
      var result=applyDamage(v,target.kind==="window"?3:12,"projectile-hit");
      result.event={type:"vehicle-hit",vehicleId:v.id||null,area:target.kind};
      return result;
    }
    return {ok:false,reason:"INVALID_TARGET"};
  }
  function startFire(v,intensity){
    ensureState(v);if(v.exploded)return {ok:false,reason:"VEHICLE_DESTROYED"};
    v.onFire=true;v.fireIntensity=clamp(Number(intensity)||1,1,3);
    return {ok:true,reason:"FIRE_STARTED",vehicle:snapshot(v),event:{type:"vehicle-fire",vehicleId:v.id||null}};
  }
  function extinguish(v){
    ensureState(v);if(v.exploded)return {ok:false,reason:"VEHICLE_DESTROYED"};
    v.onFire=false;v.fireIntensity=0;
    return {ok:true,reason:"FIRE_EXTINGUISHED",vehicle:snapshot(v)};
  }
  function explode(v,conditions){
    ensureState(v);conditions=conditions||{};
    if(v.exploded)return {ok:false,reason:"ALREADY_EXPLODED"};
    if(!v.onFire||v.health>10||conditions.allowCriticalExplosion!==true)
      return {ok:false,reason:"CRITICAL_STATE_REQUIRED"};
    v.exploded=true;v.onFire=false;v.disabled=true;v.health=0;v.damage=100;
    v.engineOn=false;v.occupiedBy=null;v.explosionEffect="arcade-flash-and-smoke";
    return {ok:true,reason:"VEHICLE_DESTROYED",vehicle:snapshot(v),
      event:{type:"vehicle-explosion",vehicleId:v.id||null,dispatch:["fire","police","ambulance"]}};
  }
  function tickFire(v,steps){
    ensureState(v);var count=clamp(Math.floor(Number(steps)||1),1,10);
    if(!v.onFire||v.exploded)return {ok:true,vehicle:snapshot(v),damageApplied:0};
    var damage=count*(v.fireIntensity||1)*2;
    var result=applyDamage(v,damage,"fire-over-time");
    result.damageApplied=damage;result.vehicle=snapshot(v);return result;
  }
  function drivingPenalty(v){
    ensureState(v);
    var count=TIRES.filter(function(k){return v.tires[k].punctured;}).length;
    return {maxSpeedMultiplier:count>=2?0.35:count===1?0.65:1,
      steering:"normal",handling:count>=2?"severely-impaired":count===1?"impaired":"normal",
      canDrive:!v.disabled&&!v.exploded};
  }
  return {TIRES:TIRES,applyDamage:applyDamage,collision:collision,hitPedestrian:hitPedestrian,
    punctureTire:punctureTire,bulletHit:bulletHit,startFire:startFire,extinguish:extinguish,
    explode:explode,tickFire:tickFire,drivingPenalty:drivingPenalty};
});
