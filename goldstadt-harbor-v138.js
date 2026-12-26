/* Goldstadt Harbor & Waterfront v138
 * Procedural marina, beach, port buildings, boats, swimming and leisure interactions.
 * Three.js r128 compatible. Fictional game mechanics, not real navigation guidance.
 */
(function(root,factory){var api=factory();if(typeof module!=="undefined"&&module.exports)module.exports=api;if(root)root.GoldstadtHarbor138=api;})(typeof window!=="undefined"?window:globalThis,function(){
"use strict";
var HARBOR={
 id:"goldstadt-hafen",name:"Goldstadt Hafen & Strand",
 anchor:{x:84,z:-29},
 water:{minX:56,maxX:126,minZ:-62,maxZ:-35,level:-.12},
 shore:{minX:48,maxX:132,minZ:-36,maxZ:-20},
 docks:[
  {id:"marina-pier-west",x:68,z:-33,length:23,width:3,heading:0},
  {id:"marina-pier-center",x:88,z:-34,length:21,width:3,heading:0},
  {id:"passenger-pier",x:111,z:-33,length:25,width:5,heading:0}
 ],
 berths:[
  {id:"speedboat-berth",x:72,z:-45,kind:"speedboat"},
  {id:"yacht-berth",x:91,z:-48,kind:"yacht"},
  {id:"ferry-berth",x:113,z:-49,kind:"ferry"}
 ],
 buildings:[
  {id:"harbor-terminal",kind:"terminal",x:86,z:-24,w:19,d:10,h:5},
  {id:"marina-office",kind:"office",x:66,z:-24,w:9,d:7,h:4},
  {id:"coast-guard",kind:"coastguard",x:119,z:-24,w:11,d:8,h:5},
  {id:"boathouse",kind:"boathouse",x:100,z:-24,w:13,d:9,h:5}
 ],
 beach:{id:"goldstadt-strand",x:91,z:-29,width:78,depth:10},
 rooms:[
  {id:"ticket-hall",name:"Ticket & Information Hall",w:8,d:6},
  {id:"waiting-lounge",name:"Passenger Waiting Lounge",w:8,d:6},
  {id:"harbor-office",name:"Harbor Office",w:6,d:5},
  {id:"changing-room",name:"Changing Room",w:6,d:5},
  {id:"showers",name:"Beach Showers",w:5,d:5},
  {id:"first-aid",name:"Beach First Aid",w:5,d:5}
 ],
 boats:{
  speedboat:{id:"speedboat",label:"Speedboat",seats:2,maxSpeed:15,turnRate:1.8,color:0xe6e9ed},
  yacht:{id:"yacht",label:"Leisure Yacht",seats:6,maxSpeed:8,turnRate:1.0,color:0xf0f0e9},
  ferry:{id:"ferry",label:"Passenger Ferry",seats:18,maxSpeed:5,turnRate:.55,color:0xd9e4ed}
 }
};
function clone(x){return JSON.parse(JSON.stringify(x));}
function inside(p,b){return p.x>=b.minX&&p.x<=b.maxX&&p.z>=b.minZ&&p.z<=b.maxZ;}
function validateLayout(){var e=[];if(HARBOR.berths.length!==3)e.push("berth-count");HARBOR.docks.forEach(function(d){if(d.length<=0||d.width<=0)e.push("invalid-dock:"+d.id);});Object.keys(HARBOR.boats).forEach(function(k){var b=HARBOR.boats[k];if(b.seats<1||b.maxSpeed<=0)e.push("invalid-boat:"+k);});return{ok:e.length===0,errors:e};}
function createBoat(type,opts){var s=HARBOR.boats[type];if(!s)throw new Error("UNKNOWN_BOAT");opts=opts||{};return{id:opts.id||type+"-"+Math.random().toString(36).slice(2,7),type:type,x:Number.isFinite(opts.x)?opts.x:84,z:Number.isFinite(opts.z)?opts.z:-45,heading:0,speed:0,health:100,seats:s.seats,occupants:[],occupiedBy:null,engineOn:false,moored:true,maxSpeed:s.maxSpeed,turnRate:s.turnRate};}
function boardBoat(boat,player){if(!boat||!player)return{ok:false,reason:"missing-data"};if(!boat.moored||boat.speed>.1)return{ok:false,reason:"boat-not-moored"};if(boat.occupants.length>=boat.seats)return{ok:false,reason:"boat-full"};if(boat.occupants.some(function(x){return x.id===player.id;}))return{ok:false,reason:"already-on-board"};boat.occupants.push({id:player.id,name:player.name||"Passenger",role:player.role||"citizen"});boat.occupiedBy=boat.occupants[0].id;boat.engineOn=true;player.vehicleId=boat.id;player.mode="boat";return{ok:true,boatId:boat.id,seatsFree:boat.seats-boat.occupants.length};}
function leaveBoat(boat,player,atDock){if(!boat||!player||player.vehicleId!==boat.id)return{ok:false,reason:"not-on-this-boat"};if(!atDock||!boat.moored||boat.speed>.1)return{ok:false,reason:"must-stop-at-dock"};boat.occupants=boat.occupants.filter(function(x){return x.id!==player.id;});boat.occupiedBy=boat.occupants.length?boat.occupants[0].id:null;player.vehicleId=null;player.mode="walking";return{ok:true};}
function setBoatControls(boat,input){input=input||{};boat.throttle=Math.max(-1,Math.min(1,Number(input.throttle)||0));boat.steer=Math.max(-1,Math.min(1,Number(input.steer)||0));return boat;}
function stepBoat(boat,dt){if(!boat||!Number.isFinite(dt)||dt<=0||boat.moored||!boat.engineOn)return boat;dt=Math.min(dt,.1);var target=(boat.throttle||0)*boat.maxSpeed;boat.speed+=Math.max(-boat.maxSpeed*dt,Math.min(boat.maxSpeed*dt,target-boat.speed));boat.heading+=(boat.steer||0)*boat.turnRate*dt;boat.x+=Math.sin(boat.heading)*boat.speed*dt;boat.z+=Math.cos(boat.heading)*boat.speed*dt;if(!inside(boat,HARBOR.water)){boat.x=Math.max(HARBOR.water.minX,Math.min(HARBOR.water.maxX,boat.x));boat.z=Math.max(HARBOR.water.minZ,Math.min(HARBOR.water.maxZ,boat.z));boat.speed=0;}return boat;}
function moorBoat(boat,berth){if(!boat||!berth)return{ok:false,reason:"missing-berth"};var d=Math.hypot(boat.x-berth.x,boat.z-berth.z);if(d>5||boat.speed>1.2)return{ok:false,reason:"not-at-berth"};boat.x=berth.x;boat.z=berth.z;boat.speed=0;boat.moored=true;boat.engineOn=false;boat.throttle=0;return{ok:true,berthId:berth.id};}
function swimStart(player,position){if(!player||!position)return{ok:false,reason:"missing-player-position"};if(!inside(position,HARBOR.water)&&!inside(position,HARBOR.shore))return{ok:false,reason:"outside-waterfront"};player.mode="swimming";player.vehicleId=null;player.swim={stamina:100,depth:0};return{ok:true,mode:"swimming"};}
function swimStep(player,dt,input){if(!player||player.mode!=="swimming")return{ok:false,reason:"not-swimming"};dt=Math.max(0,Math.min(.5,Number(dt)||0));input=input||{};var dx=(Number(input.x)||0)*dt*2.2,dz=(Number(input.z)||0)*dt*2.2;var nx=player.x+dx,nz=player.z+dz;if(inside({x:nx,z:nz},HARBOR.water)||inside({x:nx,z:nz},HARBOR.shore)){player.x=nx;player.z=nz;}player.swim.stamina=Math.max(0,player.swim.stamina-dt*(input.sprint?4:1));if(player.swim.stamina===0)player.mode="shore-rest";return{ok:true,stamina:player.swim.stamina,mode:player.mode};}
function exitWater(player){if(!player||player.mode!=="swimming")return{ok:false,reason:"not-swimming"};if(!inside(player,HARBOR.shore))return{ok:false,reason:"must-reach-shore"};player.mode="walking";player.swim=null;return{ok:true};}
function leisureAction(player,action){var allowed=["sunbathe","beach-volleyball","build-sandcastle","beach-walk","rent-umbrella","buy-snack","shower","change-clothes"];if(!player||allowed.indexOf(action)<0)return{ok:false,reason:"unknown-action"};player.activity=action;player.activityUntil=Date.now()+60000;return{ok:true,activity:action};}
function materials(T){return{water:new T.MeshStandardMaterial({color:0x287fa0,roughness:.28,metalness:.12}),sand:new T.MeshStandardMaterial({color:0xd8c18d,roughness:1}),wood:new T.MeshStandardMaterial({color:0x795b3b,roughness:.9}),white:new T.MeshStandardMaterial({color:0xecebe4}),blue:new T.MeshStandardMaterial({color:0x28658b}),red:new T.MeshStandardMaterial({color:0xb7443b}),glass:new T.MeshStandardMaterial({color:0x79b9d1,transparent:true,opacity:.65}),dark:new T.MeshStandardMaterial({color:0x303940})};}
function box(T,g,m,x,y,z,w,h,d){var o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y+h/2,z);o.castShadow=true;o.receiveShadow=true;g.add(o);return o;}
function buildHarborExterior(T){if(!T||!T.Group||!T.Mesh)return null;var g=new T.Group(),m=materials(T);g.name="GoldstadtHarborExteriorV138";
box(T,g,m.water,91,-.28,-48,76,.12,28);box(T,g,m.sand,91,-.05,-29,80,.22,10);
HARBOR.docks.forEach(function(d){box(T,g,m.wood,d.x,.18,d.z,d.width,.38,d.length);for(var i=0;i<d.length/3;i++){box(T,g,m.wood,d.x-d.width/2,.08,d.z-d.length/2+i*3,.22,.45,.22);box(T,g,m.wood,d.x+d.width/2,.08,d.z-d.length/2+i*3,.22,.45,.22);}});
HARBOR.buildings.forEach(function(b){var wall=b.kind==="coastguard"?m.blue:(b.kind==="terminal"?m.white:m.red);box(T,g,wall,b.x,b.h/2,b.z,b.w,b.h,b.d);box(T,g,m.dark,b.x,b.h,b.z,b.w+.3,.25,b.d+.3);box(T,g,m.glass,b.x,b.h*.48,b.z+b.d/2+.06,b.w*.65,b.h*.3,.08);});
/* Beach parasols, loungers, lifeguard chair and volleyball court */
for(var p=0;p<6;p++){var x=58+p*12;box(T,g,m.white,x,.32,-27,2.4,.12,1.1);box(T,g,m.red,x,.15,-26,2.5,.1,.15);var pole=new T.Mesh(new T.CylinderGeometry(.06,.06,2.1,6),m.dark);pole.position.set(x,.95,-30);g.add(pole);var canopy=new T.Mesh(new T.ConeGeometry(1.35,.35,8),p%2?m.blue:m.red);canopy.position.set(x,2.1,-30);g.add(canopy);}
box(T,g,m.white,116,.05,-25,10,.12,7);box(T,g,m.red,116,.2,-25,.12,.25,7);box(T,g,m.red,116,.2,-25,10,.25,.12);
g.userData.harborId=HARBOR.id;g.userData.interactionPoints={ticket:{x:86,z:-18},coastguard:{x:119,z:-19},beach:{x:91,z:-29},marina:{x:84,z:-33}};return g;}
function buildBoatMesh(T,type){if(!T||!T.Group||!T.Mesh||!HARBOR.boats[type])return null;var s=HARBOR.boats[type],g=new T.Group(),m=materials(T),length=type==="ferry"?9:(type==="yacht"?6:4.5),width=type==="ferry"?3.2:2.1;var hull=new T.Mesh(new T.BoxGeometry(width,.7,length),new T.MeshStandardMaterial({color:s.color,roughness:.55}));hull.position.y=.35;g.add(hull);var cabin=new T.Mesh(new T.BoxGeometry(width*.72,1.1,length*.35),type==="ferry"?m.white:m.blue);cabin.position.set(0,1.1,-length*.05);g.add(cabin);g.userData.boatType=type;return g;}
function buildRoom(T,roomId){if(!T||!T.Group||!T.Mesh)return null;var r=HARBOR.rooms.filter(function(x){return x.id===roomId;})[0];if(!r)return null;var g=new T.Group(),m=materials(T);box(T,g,m.white,0,-.1,0,r.w,.2,r.d);box(T,g,m.white,0,1.5,-r.d/2,r.w,3,.15);box(T,g,m.white,-r.w/2,1.5,0,.15,3,r.d);box(T,g,m.white,r.w/2,1.5,0,.15,3,r.d);if(roomId==="ticket-hall"){box(T,g,m.blue,0,.55,-1,r.w-1,1.1,.6);box(T,g,m.dark,0,1.2,-1,r.w-1,.08,.5);}else if(roomId==="waiting-lounge"){for(var i=-1;i<=1;i++)box(T,g,m.blue,i*2,.4,0,1.5,.7,.7);}else if(roomId==="changing-room"){for(var j=-1;j<=1;j++)box(T,g,m.dark,j*1.5,.9,0,1,1.8,.12);}else if(roomId==="showers"){for(var k=-1;k<=1;k++)box(T,g,m.blue,k*1.2,1,0,.6,2,.6);}g.userData.roomId=roomId;return g;}
function createBoatFleet(){return Object.keys(HARBOR.boats).map(function(type){var b=HARBOR.berths.filter(function(x){return x.kind===type;})[0];return createBoat(type,{x:b.x,z:b.z});});}
return{HARBOR:HARBOR,validateLayout:validateLayout,createBoat:createBoat,createBoatFleet:createBoatFleet,boardBoat:boardBoat,leaveBoat:leaveBoat,setBoatControls:setBoatControls,stepBoat:stepBoat,moorBoat:moorBoat,swimStart:swimStart,swimStep:swimStep,exitWater:exitWater,leisureAction:leisureAction,buildHarborExterior:buildHarborExterior,buildBoatMesh:buildBoatMesh,buildRoom:buildRoom};
});