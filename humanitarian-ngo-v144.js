(function (root) {
"use strict";
const ORGANIZATIONS = Object.freeze([
{id:"drk",name:"Rotes Kreuz Goldstadt",inspiration:"DRK",focus:["first-aid","emergency-shelter","blood-donation","volunteers"],building:"ngo-red-cross"},
{id:"malteser",name:"Malteser Hilfsdienst Goldstadt",inspiration:"Malteser",focus:["medical-transport","elder-support","first-aid-training"],building:"ngo-malteser"},
{id:"johanniter",name:"Johanniter Hilfsdienst Goldstadt",inspiration:"Johanniter",focus:["rescue-support","first-aid-training","care-visits"],building:"ngo-johanniter"},
{id:"caritas",name:"Caritas Sozialzentrum Goldstadt",inspiration:"Caritas",focus:["family-support","social-counselling","debt-guidance","translation"],building:"ngo-caritas"},
{id:"diakonie",name:"Diakonie Beratungsstelle Goldstadt",inspiration:"Diakonie",focus:["housing-advice","family-support","crisis-counselling"],building:"ngo-diakonie"},
{id:"msf",name:"Medizinische Nothilfe Goldstadt",inspiration:"MSF",focus:["medical-outreach","mobile-clinic","humanitarian-missions"],building:"ngo-medical-aid"},
{id:"refugee-aid",name:"Flüchtlingshilfe Goldstadt",inspiration:"independent",focus:["language-support","integration","legal-information","family-support"],building:"ngo-refugee-aid"},
{id:"tafel",name:"Goldstädter Tafel",inspiration:"Tafel",focus:["food-parcels","food-rescue","community-kitchen"],building:"ngo-food-bank"},
{id:"child-help",name:"Kinder- und Familienhilfe Goldstadt",inspiration:"independent",focus:["child-welfare","family-activities","school-support"],building:"ngo-child-help"},
{id:"volunteer-hub",name:"Freiwilligenagentur Goldstadt",inspiration:"independent",focus:["volunteer-registration","training","community-projects"],building:"ngo-volunteer-hub"}
]);
const BUILDINGS = Object.freeze([
{id:"ngo-campus",label:"Humanitarian Campus",x:118,z:46,footprint:[34,24],access:"public"},
{id:"ngo-red-cross",label:"Rotes Kreuz",x:105,z:40,footprint:[12,9],access:"public"},
{id:"ngo-malteser",label:"Malteser",x:119,z:40,footprint:[10,9],access:"public"},
{id:"ngo-johanniter",label:"Johanniter",x:132,z:40,footprint:[10,9],access:"public"},
{id:"ngo-caritas",label:"Caritas Sozialzentrum",x:105,z:53,footprint:[12,10],access:"public"},
{id:"ngo-diakonie",label:"Diakonie Beratungsstelle",x:119,z:53,footprint:[10,10],access:"public"},
{id:"ngo-medical-aid",label:"Medizinische Nothilfe",x:132,z:53,footprint:[10,10],access:"staff"},
{id:"ngo-refugee-aid",label:"Flüchtlingshilfe",x:105,z:67,footprint:[12,9],access:"public"},
{id:"ngo-food-bank",label:"Goldstädter Tafel",x:119,z:67,footprint:[10,9],access:"public"},
{id:"ngo-child-help",label:"Kinder- und Familienhilfe",x:132,z:67,footprint:[10,9],access:"public"},
{id:"ngo-volunteer-hub",label:"Freiwilligenagentur",x:118,z:80,footprint:[14,8],access:"public"}
]);
const ROOMS = Object.freeze({
reception:["visitor","staff","coordinator"],counselling:["visitor","staff","counsellor"],medical:["visitor","medical","staff"],
food_hall:["visitor","staff","volunteer"],food_storage:["staff","volunteer","coordinator"],
volunteer_training:["volunteer","staff","coordinator"],child_room:["child","guardian","staff","educator"],
private_casework:["assigned_caseworker","supervisor"],dispatch:["dispatcher","coordinator","medical"]
});
const MISSIONS = Object.freeze([
{id:"food-parcel-run",organization:"tafel",title:"Food parcel delivery",steps:["accept-request","collect-parcels","deliver-with-consent","confirm-delivery"],reward:90},
{id:"first-aid-event",organization:"drk",title:"Community first-aid stand",steps:["check-kit","open-stand","assist-visitors","close-and-report"],reward:110},
{id:"language-appointment",organization:"refugee-aid",title:"Interpreter support appointment",steps:["confirm-booking","meet-with-consent","support-appointment","record-minimal-outcome"],reward:100},
{id:"family-support",organization:"caritas",title:"Family support referral",steps:["receive-referral","obtain-consent","connect-service","confirm-follow-up"],reward:100},
{id:"shelter-setup",organization:"drk",title:"Prepare emergency shelter",steps:["receive-city-request","prepare-safe-space","register-volunteers","confirm-capacity"],reward:140},
{id:"mobile-clinic",organization:"msf",title:"Mobile health outreach",steps:["check-supplies","coordinate-clinic","support-care-team","close-service-log"],reward:150},
{id:"elder-visit",organization:"malteser",title:"Voluntary visit to an older resident",steps:["confirm-consent","travel-to-resident","complete-friendly-visit","report-safely"],reward:80},
{id:"lost-child-reunification",organization:"child-help",title:"Safeguarding and family reunification",steps:["keep-child-safe","notify-authorized-services","verify-guardian-through-authority","handover-and-record"],reward:130}
]);
function clone(v){return JSON.parse(JSON.stringify(v));}
function organization(id){return ORGANIZATIONS.find(x=>x.id===id)||null;}
function canEnter(roomId,role){const a=ROOMS[roomId];return Array.isArray(a)&&a.includes(role);}
function createVolunteer(person,interests){if(!person||!person.id)return{ok:false,reason:"PERSON_ID_REQUIRED"};return{ok:true,volunteer:{personId:String(person.id),displayName:String(person.displayName||"Volunteer"),interests:Array.isArray(interests)?interests.slice():[],status:"pending-orientation",training:[],active:false,hours:0}};}
function completeOrientation(v,moduleId){if(!v||v.status==="suspended")return{ok:false,reason:"VOLUNTEER_UNAVAILABLE"};const n=clone(v);if(!n.training.includes(moduleId))n.training.push(moduleId);if(["safeguarding","privacy","role-boundaries"].every(x=>n.training.includes(x))){n.status="active";n.active=true;}return{ok:true,volunteer:n};}
function createAidRequest(i){if(!i||!i.id||!i.service||!i.location)return{ok:false,reason:"REQUEST_FIELDS_REQUIRED"};return{ok:true,request:{id:String(i.id),service:String(i.service),location:String(i.location),urgency:["routine","soon","urgent"].includes(i.urgency)?i.urgency:"routine",consent:i.consent===true,status:"received",assignedOrganization:null,assignedVolunteer:null,createdAt:i.createdAt||null,notes:[]}};}
function assignRequest(r,orgId,v){if(!r||r.status!=="received")return{ok:false,reason:"REQUEST_NOT_ASSIGNABLE"};if(!organization(orgId))return{ok:false,reason:"UNKNOWN_ORGANIZATION"};if(!v||v.active!==true||v.status!=="active")return{ok:false,reason:"ACTIVE_VOLUNTEER_REQUIRED"};if(r.consent!==true)return{ok:false,reason:"SERVICE_USER_CONSENT_REQUIRED"};const n=clone(r);n.assignedOrganization=orgId;n.assignedVolunteer=v.personId;n.status="assigned";return{ok:true,request:n};}
function createMissionState(id){const m=MISSIONS.find(x=>x.id===id);return m?{missionId:id,completed:[],status:"active",reward:0}:null;}
function advanceMission(s,step){if(!s||!s.missionId||!Array.isArray(s.completed))return{ok:false,reason:"INVALID_MISSION_STATE"};const m=MISSIONS.find(x=>x.id===s.missionId);if(!m)return{ok:false,reason:"UNKNOWN_MISSION"};const expected=m.steps[s.completed.length];if(step!==expected)return{ok:false,reason:"MISSION_STEP_OUT_OF_ORDER",expected:expected||null};const n=clone(s);n.completed.push(step);n.status=n.completed.length===m.steps.length?"completed":"active";n.reward=n.status==="completed"?m.reward:0;return{ok:true,state:n};}
function recordServiceOutcome(r,o){if(!r||!o||!o.status)return{ok:false,reason:"OUTCOME_REQUIRED"};const n=clone(r);n.status=["completed","referred","cancelled"].includes(o.status)?o.status:"in-progress";n.notes.push({category:String(o.category||"service-update"),summary:String(o.summary||"Service status updated"),containsSensitiveDetails:false});return{ok:true,request:n};}
function createCampus(){return{buildings:clone(BUILDINGS),publicSpaces:["accessible-walkways","community-garden","volunteer-parking","food-loading-bay","quiet-courtyard","children-play-area","emergency-assembly-point"],services:ORGANIZATIONS.map(x=>x.id)};}
const api=Object.freeze({version:"v144",ORGANIZATIONS,BUILDINGS,ROOMS,MISSIONS,organization,canEnter,createVolunteer,completeOrientation,createAidRequest,assignRequest,createMissionState,advanceMission,recordServiceOutcome,createCampus});
if(typeof module!=="undefined"&&module.exports)module.exports=api;if(root)root.HumanitarianNGO144=api;
})(typeof window!=="undefined"?window:globalThis);
