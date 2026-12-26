/* Apartment v107 — single registry for fixtures, labels, exit alignment.
   UMD: browser global + Node require. Does not replace the game engine;
   three3d.js renders this registry with its existing helpers. */
(function(root,factory){var api=factory();
 if(typeof module!=="undefined"&&module.exports)module.exports=api;
 if(root)root.ApartmentV107=api;
})(typeof window!=="undefined"?window:null,function(){
"use strict";
var EXIT={id:"door",x:0,z:6.6,interact:{x:0,z:5.9,r:1.7},thresholdZ:6.35,
 doorHalf:0.65,fa:"خروج · AUSGANG",de:"Ausgang zur Stadt",
 label:{x:0,y:2.72,z:6.48,ry:Math.PI}};
var BOUNDS={minX:-6.2,maxX:6.2,minZ:-4.6,maxZ:6.45};
/* Each fixture exists exactly once. x/z = interact/model centre,
   label = bilingual sign position (fa · de). */
var FIXTURES=[
 {id:"bed",fa:"تخت‌خواب",de:"Bett",x:-4.6,z:-3.4,label:[-4.6,2.35,-4.88,0]},
 {id:"desk",fa:"میز کامپیوتر",de:"Schreibtisch",x:4.4,z:-3.6,label:[4.4,2.35,-4.88,0]},
 {id:"tv",fa:"تلویزیون",de:"Fernseher",x:0,z:-4.55,label:[0,2.78,-4.88,0]},
 {id:"window",fa:"پنجره",de:"Fenster",x:-2.8,z:-4.8,label:[-2.8,2.72,-4.88,0]},
 {id:"wardrobe",fa:"کمد لباس و تجهیزات",de:"Kleiderschrank & Ausrüstung",x:-5.6,z:1.8,label:[-6.82,2.72,1.8,Math.PI/2]},
 {id:"sofa",fa:"مبل",de:"Sofa",x:0.4,z:3.7,label:[0.4,1.75,4.45,Math.PI]},
 {id:"dining",fa:"میز غذاخوری",de:"Esstisch",x:4.35,z:0.85,label:[4.35,1.95,-0.35,0]},
 {id:"kitchen",fa:"آشپزخانه · اجاق و سینک",de:"Küche · Herd & Spüle",x:6.3,z:1.05,label:[6.82,2.72,1.05,-Math.PI/2]},
 {id:"fridge",fa:"یخچال",de:"Kühlschrank",x:5.9,z:2.2,label:[5.9,2.25,2.2,-Math.PI/2]},
 {id:"armory",fa:"اتاق اسلحه تمرینی",de:"Trainings-Waffenkammer",x:6.35,z:-0.8,label:[6.82,2.45,-0.8,-Math.PI/2]},
 {id:"bathroom",fa:"🚿 حمام و دوش",de:"Bad & Dusche",x:-6.1,z:4.4,label:[-6.82,2.72,4.4,Math.PI/2]},
 {id:"toilet",fa:"🚽 توالت خانه",de:"WC zu Hause",x:-6.2,z:2.72,label:[-6.82,1.85,2.72,Math.PI/2]},
 {id:"gym",fa:"🏋️ باشگاه آپارتمان",de:"Wohnungs-Gym",x:3.05,z:-3.35,label:[3.05,2.35,-4.88,0]},
 {id:"door",fa:"خروج به شهر",de:"Ausgang zur Stadt",x:EXIT.x,z:EXIT.z,label:[EXIT.label.x,EXIT.label.y,EXIT.label.z,EXIT.label.ry]}
];
function fixtureById(id){for(var i=0;i<FIXTURES.length;i++)if(FIXTURES[i].id===id)return FIXTURES[i];return null;}
/* South wall colliders leave exactly the door gap; door collider is
   dynamic (enabled while closed, disabled while open). */
function wallColliders(){
 return [
  {id:"south-wall-left",minX:-7,maxX:EXIT.x-EXIT.doorHalf,minZ:EXIT.z-0.14,maxZ:EXIT.z+0.14},
  {id:"south-wall-right",minX:EXIT.x+EXIT.doorHalf,maxX:7,minZ:EXIT.z-0.14,maxZ:EXIT.z+0.14}
 ];
}
function doorCollider(open){
 return {id:"apartment-door-v107",dynamic:true,enabled:!open,
  minX:EXIT.x-EXIT.doorHalf,maxX:EXIT.x+EXIT.doorHalf,minZ:EXIT.z-0.14,maxZ:EXIT.z+0.14};
}
function validate(){
 var ids={},errors=[];
 FIXTURES.forEach(function(f){
  if(ids[f.id])errors.push("duplicate fixture "+f.id);ids[f.id]=1;
  if(!f.fa||!f.de)errors.push("missing bilingual label "+f.id);
  if(!isFinite(f.x)||!isFinite(f.z))errors.push("bad coords "+f.id);
 });
 var door=fixtureById("door");
 if(!door||door.x!==EXIT.x||door.z!==EXIT.z)errors.push("door fixture != exit coords");
 if(Math.abs(EXIT.interact.x-EXIT.x)>0.001)errors.push("interact x misaligned");
 if(EXIT.interact.z>=EXIT.z||EXIT.thresholdZ>=EXIT.z)errors.push("threshold/interact beyond wall");
 if(BOUNDS.maxZ<EXIT.thresholdZ)errors.push("bounds stop before threshold");
 var walls=wallColliders();
 if(walls[0].maxX!==EXIT.x-EXIT.doorHalf||walls[1].minX!==EXIT.x+EXIT.doorHalf)
  errors.push("wall gap != door width");
 return {ok:errors.length===0,errors:errors,fixtures:FIXTURES.length};
}
/* Render bilingual fixture labels with the host engine's label helper.
   Geometry itself stays in three3d (single set, duplicates removed). */
function createApartmentV107(THREE,helpers){
 helpers=helpers||{};
 var group=THREE&&THREE.Group?new THREE.Group():null;
 if(group)group.name="APARTMENT_V107";
 if(helpers.label)FIXTURES.forEach(function(f){
  if(f.id==="door")return; /* exit module owns the AUSGANG sign */
  helpers.label(f.label[0],f.label[1],f.label[2],f.fa+" · "+f.de,2.2,f.label[3]);
 });
 return {group:group,fixtures:FIXTURES,exit:EXIT,bounds:BOUNDS,
  wallColliders:wallColliders,validate:validate,
  dispose:function(){if(group&&group.traverse)group.traverse(function(o){
   if(o.geometry&&o.geometry.dispose)o.geometry.dispose();});}};
}
return {EXIT:EXIT,BOUNDS:BOUNDS,FIXTURES:FIXTURES,fixtureById:fixtureById,
 wallColliders:wallColliders,doorCollider:doorCollider,validate:validate,
 createApartmentV107:createApartmentV107};
});
