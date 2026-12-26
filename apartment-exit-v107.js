/* Apartment exit v107 — animated door aligned to ApartmentV107.EXIT.
   Door model, frame, interact point, threshold and collider share one
   coordinate set. UMD: browser global + Node require. */
(function(root,factory){var api=factory();
 if(typeof module!=="undefined"&&module.exports)module.exports=api;
 if(root)root.ApartmentExitV107=api;
})(typeof window!=="undefined"?window:null,function(){
"use strict";
function exitConfig(apartment){
 var e=(apartment&&apartment.EXIT)||{x:0,z:6.6,interact:{x:0,z:5.9,r:1.7},
  thresholdZ:6.35,doorHalf:0.65,label:{x:0,y:2.72,z:6.48,ry:Math.PI}};
 return e;
}
/* Pure state machine (unit-testable without Three.js). */
function createExitState(apartment){
 var cfg=exitConfig(apartment);
 return {cfg:cfg,open:false,angle:0,target:0,
  openDoor:function(){this.open=true;this.target=-Math.PI/2;},
  closeDoor:function(){this.open=false;this.target=0;},
  update:function(dt){var k=Math.min(1,Math.max(0,dt||0)*5);
   this.angle+=(this.target-this.angle)*k;return this.angle;},
  canPass:function(p){return this.open&&p&&Math.abs(p.x-cfg.x)<cfg.doorHalf+0.2&&
   Math.abs(p.z-cfg.z)<0.95;},
  crossed:function(p){return this.canPass(p)&&p.z>=cfg.thresholdZ;},
  collider:function(){return {id:"apartment-door-v107",dynamic:true,enabled:!this.open,
   minX:cfg.x-cfg.doorHalf,maxX:cfg.x+cfg.doorHalf,minZ:cfg.z-0.14,maxZ:cfg.z+0.14};}
 };
}
function createApartmentExit(THREE,scene,options){
 options=options||{};
 var state=createExitState(options.apartment),cfg=state.cfg;
 var group=new THREE.Group();group.name="APARTMENT_EXIT_V107";
 group.position.set(cfg.x,0,cfg.z);
 function mat(c,r,m){return new THREE.MeshStandardMaterial(
  {color:c,roughness:r==null?0.7:r,metalness:m||0.05});}
 function box(parent,x,y,z,w,h,d,c,r,m){
  var mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat(c,r,m));
  mesh.position.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;
  mesh.frustumCulled=false;parent.add(mesh);return mesh;
 }
 /* frame exactly around the wall gap */
 box(group,-cfg.doorHalf-0.06,1.42,0,0.12,2.84,0.16,0x2eff6a,0.45,0.2)
  .name="v107-exit-frame-left";
 box(group,cfg.doorHalf+0.06,1.42,0,0.12,2.84,0.16,0x2eff6a,0.45,0.2)
  .name="v107-exit-frame-right";
 box(group,0,2.88,0,cfg.doorHalf*2+0.24,0.12,0.16,0x2eff6a,0.45,0.2)
  .name="v107-exit-frame-top";
 /* hinged panel: pivot on the left jamb, panel fills the gap when closed */
 var pivot=new THREE.Group();pivot.name="v107-exit-door-pivot";
 pivot.position.set(-cfg.doorHalf,0,0);group.add(pivot);
 var door=box(pivot,cfg.doorHalf,1.36,0,cfg.doorHalf*2,2.72,0.09,0x7a4a2a,0.65,0.05);
 door.name="v107-exit-door-panel";
 box(pivot,cfg.doorHalf,1.95,-0.065,cfg.doorHalf*2-0.34,0.95,0.035,0x9a6b43,0.7,0.05)
  .name="v107-exit-door-inset";
 var handle=new THREE.Mesh(new THREE.SphereGeometry(0.065,16,12),mat(0xd9a441,0.3,0.8));
 handle.position.set(cfg.doorHalf*2-0.16,1.32,-0.09);handle.name="v107-exit-door-handle";
 handle.castShadow=true;handle.frustumCulled=false;pivot.add(handle);
 if(scene)scene.add(group);
 if(options.label)options.label(cfg.label.x,cfg.label.y,cfg.label.z,
  "🚪 خروج · AUSGANG · Ausgang zur Stadt",2.9,cfg.label.ry);
 var api={group:group,pivot:pivot,door:door,state:state,cfg:cfg,
  open:function(){state.openDoor();},
  close:function(){state.closeDoor();},
  update:function(dt){pivot.rotation.y=state.update(dt);return pivot.rotation.y;},
  canPass:function(p){return state.canPass(p);},
  crossed:function(p){return state.crossed(p);},
  collider:function(){return state.collider();},
  get isOpen(){return state.open;}
 };
 return api;
}
return {exitConfig:exitConfig,createExitState:createExitState,
 createApartmentExit:createApartmentExit};
});
