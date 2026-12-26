/* Goldstadt Airport Campus v137
 * Procedural, low-poly airport exterior + walkable interior room layout.
 * Three.js r128 compatible. Game simulation only; no real aviation procedures.
 */
(function(root,factory){var api=factory();if(typeof module!=="undefined"&&module.exports)module.exports=api;if(root)root.GoldstadtAirport137=api;})(typeof window!=="undefined"?window:globalThis,function(){
"use strict";
var AIRPORT={
 id:"goldstadt-airport",name:"Goldstadt Flughafen",center:{x:86,z:22},
 bounds:{minX:8,maxX:164,minZ:-4,maxZ:52},
 runway:{id:"runway-09-27",x:86,z:22,length:112,width:14,heading:0,surface:"asphalt"},
 taxiways:[{id:"taxiway-west",x:36,z:22,length:18,width:6,heading:0},{id:"taxiway-east",x:136,z:22,length:18,width:6,heading:0},{id:"taxiway-south",x:86,z:35,length:8,width:5,heading:Math.PI/2}],
 apron:{id:"main-apron",x:86,z:40,width:54,depth:12},
 helipads:[{id:"airport-main",x:72,z:40,y:0,kind:"airport",label:"Helipad A"},{id:"airport-medical",x:86,z:40,y:0,kind:"medical",label:"Medical pad"},{id:"airport-military",x:100,z:40,y:0,kind:"military",label:"Military pad"}],
 buildings:[{id:"terminal",x:86,z:2,w:30,d:16,h:7,kind:"terminal"},{id:"tower",x:110,z:7,w:5,d:5,h:19,kind:"tower"},{id:"hangar",x:132,z:4,w:22,d:17,h:9,kind:"hangar"},{id:"fire-rescue",x:44,z:5,w:15,d:12,h:6,kind:"rescue"},{id:"maintenance",x:24,z:5,w:13,d:10,h:5,kind:"maintenance"},{id:"parking",x:86,z:-2,w:36,d:9,h:.2,kind:"parking"}],
 terminalRooms:[
 {id:"checkin",name:"Check-in / پذیرش",x:-9,z:-3,w:8,d:5},{id:"departure-hall",name:"Departure Hall / سالن خروج",x:0,z:-3,w:9,d:5},{id:"security",name:"Security Control / کنترل امنیتی",x:9,z:-3,w:7,d:5},{id:"waiting",name:"Waiting Lounge / سالن انتظار",x:-8,z:5,w:9,d:5},{id:"gates",name:"Boarding Gates / گیت‌ها",x:2,z:5,w:9,d:5},{id:"arrivals",name:"Arrivals / سالن ورود",x:11,z:5,w:6,d:5},{id:"staff",name:"Staff Room / اتاق کارکنان",x:-12,z:0,w:4,d:4},{id:"restrooms",name:"Restrooms / سرویس‌ها",x:12,z:0,w:4,d:4}
 ]};
function clone(v){return JSON.parse(JSON.stringify(v));}
function validateLayout(){var errors=[];if(AIRPORT.runway.length<80)errors.push("runway-too-short");if(AIRPORT.runway.width<10)errors.push("runway-too-narrow");AIRPORT.helipads.forEach(function(p){if(!p.id||!Number.isFinite(p.x)||!Number.isFinite(p.z))errors.push("invalid-helipad");});AIRPORT.buildings.forEach(function(b){if(!b.id||b.w<=0||b.d<=0||b.h<0)errors.push("invalid-building:"+b.id);});AIRPORT.terminalRooms.forEach(function(r){if(r.x-r.w/2< -15||r.x+r.w/2>15||r.z-r.d/2< -8||r.z+r.d/2>8)errors.push("room-outside-terminal:"+r.id);});return {ok:errors.length===0,errors:errors};}
function materials(T){return {asphalt:new T.MeshStandardMaterial({color:0x30343a,roughness:.96}),concrete:new T.MeshStandardMaterial({color:0x85898d,roughness:.9}),white:new T.MeshStandardMaterial({color:0xf4f1e8}),yellow:new T.MeshStandardMaterial({color:0xe6bf35}),glass:new T.MeshStandardMaterial({color:0x79b9d1,metalness:.15,roughness:.22,transparent:true,opacity:.72}),wall:new T.MeshStandardMaterial({color:0xd9d8d1,roughness:.9}),roof:new T.MeshStandardMaterial({color:0x454c55,roughness:.85}),blue:new T.MeshStandardMaterial({color:0x254d73}),red:new T.MeshStandardMaterial({color:0xc43b32}),dark:new T.MeshStandardMaterial({color:0x20262b})};}
function box(T,g,mat,x,y,z,w,h,d){var o=new T.Mesh(new T.BoxGeometry(w,h,d),mat);o.position.set(x,y+h/2,z);o.castShadow=true;o.receiveShadow=true;g.add(o);return o;}
function cylinder(T,g,mat,x,y,z,r,h){var o=new T.Mesh(new T.CylinderGeometry(r,r,h,8),mat);o.position.set(x,y+h/2,z);g.add(o);return o;}
function buildAirportExterior(T){
 if(!T||!T.Group||!T.Mesh)return null;var g=new T.Group(),m=materials(T);g.name="GoldstadtAirportExteriorV137";
 box(T,g,m.asphalt,86,.02,22,112,.12,14);
 for(var side=-1;side<=1;side+=2){for(var i=0;i<6;i++)box(T,g,m.white,side===-1?31+i*1.1:141-i*1.1,.10,22,.55,.025,.75);box(T,g,m.white,86,.105,22+side*5.7,112,.025,.16);}
 for(var c=0;c<9;c++)box(T,g,m.white,86,.11,18+c*.95,1.3,.025,.22);
 AIRPORT.taxiways.forEach(function(t){var o=box(T,g,m.concrete,t.x,.015,t.z,t.length,.10,t.width);o.rotation.y=t.heading;});
 box(T,g,m.concrete,86,.015,40,54,.10,12);box(T,g,m.yellow,86,.08,34,52,.025,.18);
 AIRPORT.helipads.forEach(function(p){cylinder(T,g,m.asphalt,p.x,.08,p.z,5.1,.10);cylinder(T,g,m.yellow,p.x,.19,p.z,4.35,.025);box(T,g,m.white,p.x,.22,p.z,3.8,.025,.24);box(T,g,m.white,p.x,.22,p.z,.24,.025,3.8);});
 for(var k=0;k<28;k++){var x=30+k*4.15;[-1,1].forEach(function(s){cylinder(T,g,m.green,x,.12,22+s*7.7,.12,.32);});}
 AIRPORT.buildings.forEach(function(b){if(b.kind==="parking"){box(T,g,m.concrete,b.x,.01,b.z,b.w,.12,b.d);for(var p=0;p<10;p++)box(T,g,m.white,b.x-16+p*3.5,.09,b.z,.10,.02,7);return;}
 var wall=b.kind==="tower"?m.blue:(b.kind==="rescue"?m.red:m.wall);box(T,g,wall,b.x,b.h/2,b.z,b.w,b.h,b.d);box(T,g,m.roof,b.x,b.h,b.z,b.w+.4,.35,b.d+.4);
 if(b.kind==="terminal"){for(var w=-12;w<=12;w+=4)box(T,g,m.glass,b.x+w,2.1,b.z+b.d/2+.07,2.8,3.1,.08);box(T,g,m.blue,b.x,5.9,b.z+b.d/2+.1,12,.5,.18);}
 else if(b.kind==="tower"){box(T,g,m.glass,b.x,b.h-1.2,b.z,5.3,2.1,5.3);box(T,g,m.roof,b.x,b.h+1.2,b.z,5.8,.25,5.8);}
 else if(b.kind==="hangar"){box(T,g,m.dark,b.x,3.5,b.z+b.d/2+.1,14,6.8,.18);box(T,g,m.white,b.x,7.8,b.z+b.d/2+.22,3,.3,.2);}
 else box(T,g,m.glass,b.x,2,b.z+b.d/2+.08,3,2.4,.1);
 });
 g.userData.airportId=AIRPORT.id;g.userData.interactionPoints={terminal:{x:86,z:11},tower:{x:110,z:10},hangar:{x:132,z:13},rescue:{x:44,z:12}};return g;
}
function buildTerminalInterior(T,roomId){
 if(!T||!T.Group||!T.Mesh)return null;var g=new T.Group(),m=materials(T),r=AIRPORT.terminalRooms.filter(function(x){return x.id===roomId;})[0];if(!r)return null;g.name="GoldstadtTerminalRoom_"+roomId;
 box(T,g,m.wall,0,-.12,0,r.w,.24,r.d);var h=3.2;
 box(T,g,m.wall,0,h/2,-r.d/2,r.w,h,.18);box(T,g,m.wall,-r.w/2,h/2,0,.18,h,r.d);box(T,g,m.wall,r.w/2,h/2,0,.18,h,r.d);
 if(roomId!=="departure-hall"&&roomId!=="waiting")box(T,g,m.wall,0,h/2,r.d/2,r.w,h,.18);
 if(roomId==="checkin"){for(var i=-2;i<=2;i++){box(T,g,m.blue,i*1.35,.55,-1,1.05,1.1,.55);box(T,g,m.dark,i*1.35,1.2,-1,.95,.08,.42);}}
 else if(roomId==="security"){box(T,g,m.dark,-1.5,.65,0,1.1,1.3,2.1);box(T,g,m.blue,1.3,.6,0,1.2,1.2,1.8);}
 else if(roomId==="waiting"){for(var s=-1;s<=1;s++)for(var q=-1;q<=1;q++)box(T,g,m.blue,s*2,.48,q*1.4,1.6,.85,.65);}
 else if(roomId==="gates"){for(var n=-1;n<=1;n++){box(T,g,m.blue,n*2,.65,-.8,1.2,1.3,.25);box(T,g,m.yellow,n*2,.12,-.8,1.35,.12,.35);}}
 else if(roomId==="arrivals")box(T,g,m.dark,0,.65,0,r.w-1,1.3,1.5);
 else if(roomId==="staff")box(T,g,m.blue,0,.5,-.5,2,.9,1);
 else if(roomId==="restrooms")for(var t=-1;t<=1;t++)box(T,g,m.wall,t*1.1,.5,0,.75,1,.75);
 g.userData.roomId=roomId;g.userData.roomName=r.name;g.userData.bounds={width:r.w,depth:r.d,height:h};return g;
}
function createInteriorRegistry(){return clone(AIRPORT.terminalRooms);}
return {AIRPORT:AIRPORT,validateLayout:validateLayout,buildAirportExterior:buildAirportExterior,buildTerminalInterior:buildTerminalInterior,createInteriorRegistry:createInteriorRegistry};
});