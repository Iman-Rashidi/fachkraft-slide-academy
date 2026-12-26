(function(root,factory){if(typeof module==="object"&&module.exports)module.exports=factory();else root.MilitaryGarrison140=factory();})(typeof globalThis!=="undefined"?globalThis:this,function(){
"use strict";
const BUILDINGS=[
{id:"command",name:"Command Headquarters",rooms:["commander-office","briefing-room","administration","staff-planning"]},
{id:"guardhouse",name:"Main Gate and Guardhouse",rooms:["visitor-reception","identity-check","security-desk","waiting-room","inspection-records"]},
{id:"barracks",name:"Barracks",rooms:["sleeping-quarters","lockers","showers","common-room","dining-hall"]},
{id:"academy",name:"Training Centre",rooms:["classroom","exam-room","simulation-room","instructors-office"]},
{id:"logistics",name:"Logistics and Equipment",rooms:["uniform-store","equipment-issue","inventory-office","maintenance-workshop"]},
{id:"medical",name:"Medical Centre",rooms:["medical-reception","examination-room","first-aid","recovery-room"]},
{id:"tower",name:"Watchtower",rooms:["tower-observation","camera-control","guard-rest-room"]},
{id:"garage",name:"Vehicle Garage",rooms:["vehicle-bay","service-area","dispatch-lobby"]}
];
const ACCESS={
visitor:["visitor-reception","waiting-room"],
soldier:["common-room","dining-hall","lockers","sleeping-quarters","showers","classroom","medical-reception"],
guard:["visitor-reception","identity-check","security-desk","waiting-room","inspection-records","tower-observation","camera-control"],
commander:["commander-office","briefing-room","administration","staff-planning","tower-observation","camera-control"],
instructor:["classroom","exam-room","simulation-room","instructors-office"],
logistics:["uniform-store","equipment-issue","inventory-office","maintenance-workshop","vehicle-bay","service-area"],
medical:["medical-reception","examination-room","first-aid","recovery-room"],
vehicle:["vehicle-bay","service-area","dispatch-lobby"]
};
const ROOM_INDEX={};BUILDINGS.forEach(b=>b.rooms.forEach(r=>ROOM_INDEX[r]=b.id));
function canEnter(person,room){if(!person||!ROOM_INDEX[room])return false;if(person.role==="admin")return true;return(ACCESS[person.role]||[]).includes(room);}
function createRoster(){return{morning:[],evening:[],night:[]};}
function assignDuty(roster,person,shift,post){if(!roster||!person||!person.id||!["morning","evening","night"].includes(shift)||!["gate","barracks","tower","patrol","visitor-desk","training"].includes(post))return{ok:false,reason:"INVALID_DUTY"};if(Object.values(roster).some(list=>list.some(x=>x.personId===person.id)))return{ok:false,reason:"DUTY_ALREADY_ASSIGNED"};roster[shift].push({personId:person.id,name:person.name||"Soldier",post});return{ok:true,shift,post};}
function dutySnapshot(roster,shift){return{shift,assignments:(roster&&roster[shift]||[]).map(x=>({...x}))};}
function createVisitorDesk(){return{visitors:[],events:[]};}
function checkInVisitor(desk,visitor,host,approved){if(!desk||!visitor||!visitor.id||!visitor.name||!host||!approved)return{ok:false,reason:"VISIT_NOT_APPROVED"};if(desk.visitors.some(v=>v.visitorId===visitor.id&&!v.checkedOutAt))return{ok:false,reason:"ALREADY_CHECKED_IN"};const entry={visitorId:visitor.id,name:visitor.name,host,checkedInAt:Date.now(),checkedOutAt:null};desk.visitors.push(entry);desk.events.push({type:"CHECK_IN",visitorId:visitor.id});return{ok:true,entry};}
function checkOutVisitor(desk,visitorId){const entry=desk&&desk.visitors.slice().reverse().find(v=>v.visitorId===visitorId&&!v.checkedOutAt);if(!entry)return{ok:false,reason:"ACTIVE_VISIT_NOT_FOUND"};entry.checkedOutAt=Date.now();desk.events.push({type:"CHECK_OUT",visitorId});return{ok:true};}
function createInspectionLog(){return[];}
function recordInspection(log,subject,inspector,result,note){if(!Array.isArray(log)||!subject||!inspector||!["cleared","referred","denied"].includes(result))return{ok:false,reason:"INVALID_INSPECTION"};const record={subject,inspector,result,note:String(note||"").slice(0,240),at:Date.now()};log.push(record);return{ok:true,record};}
function createTowerState(){return{onDuty:null,active:false,observations:[],cameraStatus:"online"};}
function setTowerGuard(state,person){if(!state||!person||!person.id||!["guard","commander"].includes(person.role))return{ok:false,reason:"AUTHORIZED_GUARD_REQUIRED"};state.onDuty={id:person.id,name:person.name||"Guard"};state.active=true;return{ok:true};}
function addObservation(state(category,description){if(!state||!state.active||!state.onDuty)return{ok:false,reason:"TOWER_NOT_MANNED"};const item={category:["routine","visitor","vehicle","incident"].includes(category)?category:"routine",description:String(description||"").slice(0,180),at:Date.now(),guardId:state.onDuty.id};state.observations.push(item);return{ok:true,item};}
function createTourPlan(){return{stops:["visitor-reception","museum-gallery","training-exhibition","vehicle-display"],active:false,group:null,index:0};}
function startGuidedTour(plan,group,guideApproved){if(!plan||!Array.isArray(group)||!group.length||!guideApproved)return{ok:false,reason:"GUIDE_APPROVAL_REQUIRED"};plan.active=true;plan.group=group.map(x=>({id:x.id,name:x.name}));plan.index=0;return{ok:true,stop:plan.stops[0]};}
function nextTourStop(plan){if(!plan||!plan.active)return{ok:false,reason:"TOUR_NOT_ACTIVE"};plan.index++;if(plan.index>=plan.stops.length){plan.active=false;return{ok:true,finished:true};}return{ok:true,stop:plan.stops[plan.index]};}
function createLayout(){return{buildings:BUILDINGS.map(b=>({...b,rooms:b.rooms.slice()})),exterior:["perimeter-fence","main-gate","staff-gate","visitor-parking","military-parking","parade-ground","vehicle-garage","medical-access","visitor-centre","watchtower"],visitorFlow:["arrival","identity-check","host-approval","visitor-registration","guided-route","check-out"],watchtower:"360-degree-visual-observation-and-camera-dashboard"};}
return{BUILDINGS,ROOM_INDEX,ACCESS,createLayout,canEnter,createRoster,assignDuty,dutySnapshot,createVisitorDesk,checkInVisitor,checkOutVisitor,createInspectionLog,recordInspection,createTowerState,setTowerGuard,addObservation,createTourPlan,startGuidedTour,nextTourStop};
});