/* Goldstadt Vehicle RP v133
 * Pure, deterministic vehicle-roleplay state machine.
 * Game simulation only: no real-world vehicle theft instructions.
 * Browser: window.VehicleRP133 | Node: require('./vehicle-rp-v133.js')
 */
(function(root,factory){
  var api=factory();
  if(typeof module!=="undefined"&&module.exports)module.exports=api;
  if(root)root.VehicleRP133=api;
})(typeof window!=="undefined"?window:globalThis,function(){
  "use strict";
  var VEHICLE_TYPES=[
    {id:"compact",labelFa:"خودروی شهری",labelDe:"Kleinwagen",price:8500,topSpeed:42,security:"standard"},
    {id:"sedan",labelFa:"سدان خانوادگی",labelDe:"Familienlimousine",price:14500,topSpeed:48,security:"standard"},
    {id:"suv",labelFa:"شاسی‌بلند",labelDe:"SUV",price:24000,topSpeed:52,security:"advanced"},
    {id:"sports",labelFa:"خودروی اسپرت",labelDe:"Sportwagen",price:52000,topSpeed:68,security:"advanced"},
    {id:"taxi",labelFa:"تاکسی",labelDe:"Taxi",price:18000,topSpeed:45,security:"standard",service:true},
    {id:"police",labelFa:"خودروی پلیس",labelDe:"Polizeiwagen",price:0,topSpeed:55,security:"restricted",emergency:true},
    {id:"ambulance",labelFa:"آمبولانس",labelDe:"Rettungswagen",price:0,topSpeed:50,security:"restricted",emergency:true},
    {id:"fire",labelFa:"ماشین آتش‌نشانی",labelDe:"Feuerwehrfahrzeug",price:0,topSpeed:45,security:"restricted",emergency:true}
  ];
  var WANTED={none:0,vehicle:2,emergency:3,violent:4};
  function clone(o){return JSON.parse(JSON.stringify(o));}
  function vehicleType(id){return VEHICLE_TYPES.find(function(v){return v.id===id;})||null;}
  function createVehicle(input){
    input=input||{};
    var type=vehicleType(input.type||"compact");
    if(!type)throw new Error("UNKNOWN_VEHICLE_TYPE");
    return {id:String(input.id||("car-"+Math.random().toString(36).slice(2,9))),
      type:type.id,ownerId:input.ownerId==null?null:String(input.ownerId),
      locked:input.locked!==false,engineOn:false,occupiedBy:null,
      stolen:false,reportedStolen:false,alarm:false,health:100,
      x:Number(input.x)||0,z:Number(input.z)||0,heading:Number(input.heading)||0,
      zone:input.zone||"city",impounded:false,damage:0};
  }
  function accessDecision(vehicle,actor){
    if(!vehicle||!actor)return {ok:false,reason:"INVALID"};
    if(vehicle.impounded)return {ok:false,reason:"IMPOUNDED"};
    if(vehicle.occupiedBy&&vehicle.occupiedBy!==actor.id)return {ok:false,reason:"OCCUPIED"};
    var type=vehicleType(vehicle.type);
    if(type&&type.emergency&&!actor.emergencyRole&&!actor.admin){
      return {ok:false,reason:"RESTRICTED_EMERGENCY_VEHICLE"};
    }
    if(vehicle.ownerId&&vehicle.ownerId===actor.id)return {ok:true,reason:"OWNER"};
    if(actor.keys&&actor.keys.indexOf(vehicle.id)>=0)return {ok:true,reason:"KEY"};
    if(!vehicle.locked)return {ok:true,reason:"UNLOCKED"};
    return {ok:false,reason:"LOCKED"};
  }
  function enterVehicle(vehicle,actor){
    var d=accessDecision(vehicle,actor);
    if(!d.ok)return {ok:false,reason:d.reason,vehicle:clone(vehicle)};
    vehicle.occupiedBy=actor.id;vehicle.engineOn=true;
    return {ok:true,reason:"ENTERED",vehicle:clone(vehicle),event:{type:"vehicle-enter",vehicleId:vehicle.id,actorId:actor.id}};
  }
  function exitVehicle(vehicle,actor){
    if(!vehicle||!actor||vehicle.occupiedBy!==actor.id)return {ok:false,reason:"NOT_DRIVER"};
    vehicle.occupiedBy=null;vehicle.engineOn=false;
    return {ok:true,reason:"EXITED",vehicle:clone(vehicle),event:{type:"vehicle-exit",vehicleId:vehicle.id,actorId:actor.id}};
  }
  function attemptTheft(vehicle,actor,skill){
    if(!vehicle||!actor)return {ok:false,reason:"INVALID"};
    if(vehicle.impounded)return {ok:false,reason:"IMPOUNDED"};
    if(vehicle.occupiedBy)return {ok:false,reason:"OCCUPIED"};
    var type=vehicleType(vehicle.type);
    if(type&&type.emergency&&!actor.emergencyRole&&!actor.admin){
      vehicle.alarm=true;
      return {ok:false,reason:"RESTRICTED_EMERGENCY_VEHICLE",wanted:WANTED.emergency,alarm:true,vehicle:clone(vehicle)};
    }
    if(vehicle.ownerId===actor.id||(actor.keys&&actor.keys.indexOf(vehicle.id)>=0)){
      return enterVehicle(vehicle,actor);
    }
    /* Arcade skill check only; deliberately abstracts real vehicle security. */
    var required=vehicle.locked?(type&&type.security==="advanced"?3:2):0;
    var score=Math.max(0,Math.min(5,Math.floor(Number(skill)||0)));
    if(required&&score<required){
      vehicle.alarm=true;
      return {ok:false,reason:"THEFT_FAILED",wanted:1,alarm:true,vehicle:clone(vehicle),
        event:{type:"vehicle-theft-failed",vehicleId:vehicle.id,actorId:actor.id}};
    }
    vehicle.locked=false;vehicle.stolen=true;vehicle.reportedStolen=false;
    vehicle.alarm=true;vehicle.occupiedBy=actor.id;vehicle.engineOn=true;
    return {ok:true,reason:"STOLEN",wanted:WANTED.vehicle,vehicle:clone(vehicle),
      event:{type:"vehicle-stolen",vehicleId:vehicle.id,actorId:actor.id,ownerId:vehicle.ownerId}};
  }
  function reportStolen(vehicle,reporterId){
    if(!vehicle||!vehicle.stolen)return {ok:false,reason:"NOT_STOLEN"};
    vehicle.reportedStolen=true;vehicle.alarm=true;
    return {ok:true,event:{type:"stolen-vehicle-reported",vehicleId:vehicle.id,reporterId:reporterId||vehicle.ownerId}};
  }
  function policeResponse(vehicle,visibleToPolice){
    if(!vehicle||!vehicle.stolen||!vehicle.reportedStolen)return {dispatch:false,reason:"NO_ACTIVE_REPORT"};
    if(!visibleToPolice)return {dispatch:false,reason:"NOT_SIGHTED"};
    return {dispatch:true,priority:"vehicle-theft",vehicleId:vehicle.id,
      action:"追گیری، توقف ایمن و شناسایی راننده · Verfolgung und sichere Kontrolle"};
  }
  function impoundVehicle(vehicle,reason){
    if(!vehicle)return {ok:false,reason:"INVALID"};
    vehicle.impounded=true;vehicle.occupiedBy=null;vehicle.engineOn=false;
    return {ok:true,reason:reason||"POLICE_HOLD",vehicle:clone(vehicle),
      event:{type:"vehicle-impounded",vehicleId:vehicle.id}};
  }
  function npcVehicleChoice(vehicles,npc){
    npc=npc||{};
    var candidates=(vehicles||[]).filter(function(v){
      return v.zone==="city"&&!v.impounded&&!v.occupiedBy&&
        (!vehicleType(v.type)||!vehicleType(v.type).emergency);
    });
    if(!candidates.length)return null;
    var owned=candidates.find(function(v){return v.ownerId===npc.id;});
    if(owned)return {vehicleId:owned.id,action:"use-owned"};
    if(npc.criminal&&npc.crimeIntent==="vehicle-theft"){
      var unlocked=candidates.find(function(v){return !v.locked;});
      return unlocked?{vehicleId:unlocked.id,action:"theft-event"}:null;
    }
    return null;
  }
  function applyDamage(vehicle,amount){
    if(!vehicle)return {ok:false,reason:"INVALID"};
    var damage=Math.max(0,Math.min(100,Number(amount)||0));
    vehicle.health=Math.max(0,vehicle.health-damage);
    vehicle.damage=Math.min(100,vehicle.damage+damage);
    if(vehicle.health===0){vehicle.engineOn=false;vehicle.occupiedBy=null;}
    return {ok:true,health:vehicle.health,disabled:vehicle.health===0,vehicle:clone(vehicle)};
  }
  return {VEHICLE_TYPES:VEHICLE_TYPES,WANTED:WANTED,vehicleType:vehicleType,
    createVehicle:createVehicle,accessDecision:accessDecision,enterVehicle:enterVehicle,
    exitVehicle:exitVehicle,attemptTheft:attemptTheft,reportStolen:reportStolen,
    policeResponse:policeResponse,impoundVehicle:impoundVehicle,
    npcVehicleChoice:npcVehicleChoice,applyDamage:applyDamage};
});
