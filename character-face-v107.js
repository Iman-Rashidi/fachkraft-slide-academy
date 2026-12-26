/* Character face v107 — one shared procedural face standard for the
   male officer and female partner. Photo shells remain an overlay;
   this base face is always visible underneath, so identity never
   depends on an image loading. UMD: browser global + Node require.
   Honest limit: procedural geometry, not a photoreal GLB head. */
(function(root,factory){var api=factory();
 if(typeof module!=="undefined"&&module.exports)module.exports=api;
 if(root)root.CharacterFaceV107=api;
})(typeof window!=="undefined"?window:null,function(){
"use strict";
var PRESETS={
 male:{gender:"male",skin:0xc98e64,hair:0x241a12,lips:0x8f5048,
  eyeX:0.048,eyeY:0.205,browY:0.252,lipW:0.040,beard:true,lashes:false,longHair:false},
 female:{gender:"female",skin:0xe0ac7e,hair:0x241610,lips:0xa8504c,
  eyeX:0.045,eyeY:0.20,browY:0.245,lipW:0.038,beard:false,lashes:true,longHair:true}
};
function preset(gender){return PRESETS[gender==="female"?"female":"male"];}
/* Adds named v107 detail (eyelids, iris/pupil/highlight, brows, nose
   wings/nostrils, lips, ears; female lashes, male beard line) into an
   existing head group using the host sph/box helpers when supplied. */
function enhanceFace(THREE,headG,gender,helpers){
 helpers=helpers||{};var p=preset(gender);
 var group=THREE&&THREE.Group?new THREE.Group():null;
 if(group){group.name="FACE_"+p.gender.toUpperCase()+"_V107";headG.add(group);}
 var parent=group||headG;
 function sph(x,y,z,rx,ry,rz,c,r,name){
  var m;
  if(helpers.sph)m=helpers.sph(parent,x,y,z,rx,ry,rz,c,r);
  else{m=new THREE.Mesh(new THREE.SphereGeometry(1,18,14),
   new THREE.MeshStandardMaterial({color:c,roughness:r==null?0.7:r}));
   m.position.set(x,y,z);m.scale.set(rx,ry,rz);m.castShadow=true;parent.add(m);}
  if(m){m.name=name;m.frustumCulled=false;}return m;
 }
 function box(x,y,z,w,h,d,c,r,name){
  var m;
  if(helpers.box)m=helpers.box(parent,x,y,z,w,h,d,c,r);
  else{m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),
   new THREE.MeshStandardMaterial({color:c,roughness:r==null?0.85:r}));
   m.position.set(x,y,z);m.castShadow=true;parent.add(m);}
  if(m){m.name=name;m.frustumCulled=false;}return m;
 }
 [-1,1].forEach(function(sd){
  var x=p.eyeX*sd,side=sd<0?"left":"right";
  sph(x,p.eyeY,0.109,0.031,0.021,0.016,0xf7f3ea,0.32,"v107-eye-white-"+side);
  sph(x,p.eyeY,0.122,0.015,0.015,0.008,0x3a2415,0.28,"v107-iris-"+side);
  sph(x,p.eyeY,0.129,0.0075,0.0075,0.004,0x0a0a0a,0.22,"v107-pupil-"+side);
  sph(x+0.005,p.eyeY+0.007,0.132,0.0035,0.0035,0.002,0xffffff,0.18,"v107-eye-highlight-"+side);
  sph(x,p.eyeY+0.018,0.107,0.033,0.010,0.014,p.skin,0.62,"v107-eyelid-"+side);
  var brow=box(x,p.browY,0.113,0.064,0.013,0.016,p.hair,0.9,"v107-brow-"+side);
  if(brow)brow.rotation.z=sd*-0.10;
  if(p.lashes){var lash=box(x,p.eyeY+0.020,0.116,0.060,0.007,0.010,0x14100c,0.85,
   "v107-lashes-"+side);if(lash)lash.rotation.z=sd*0.08;}
  sph(0.112*sd,0.158,-0.002,0.020,0.042,0.030,p.skin,0.6,"v107-ear-"+side);
  sph(0.026*sd,0.092,0.117,0.016,0.013,0.014,p.skin,0.58,"v107-nose-wing-"+side);
  sph(0.013*sd,0.084,0.133,0.007,0.005,0.004,0x4a2c20,0.8,"v107-nostril-"+side);
 });
 var bridge=sph(0,0.14,0.119,0.022,0.052,0.034,p.skin,0.56,"v107-nose-bridge");
 if(bridge)bridge.rotation.x=0.22;
 sph(0,0.098,0.127,0.032,0.020,0.022,p.skin,0.56,"v107-nose-tip");
 sph(0,0.066,0.109,0.014,0.018,0.012,p.skin,0.6,"v107-philtrum");
 sph(0,0.046,0.107,p.lipW,0.013,0.017,p.lips,0.5,"v107-upper-lip");
 sph(0,0.032,0.105,p.lipW*0.85,0.011,0.015,p.lips,0.52,"v107-lower-lip");
 if(p.beard)sph(0,-0.018,0.072,0.082,0.052,0.070,0x2e2118,0.96,"v107-beard-line");
 if(p.longHair){
  sph(0,-0.14,-0.125,0.118,0.40,0.058,p.hair,0.94,"v107-long-hair-back");
  [-1,1].forEach(function(sd){
   sph(0.118*sd,-0.10,-0.02,0.040,0.34,0.075,p.hair,0.94,
    "v107-long-hair-"+(sd<0?"left":"right"));});
 }
 return {group:group,preset:p};
}
function createCharacterFace(THREE,gender,options){
 options=options||{};
 var headG=new THREE.Group();headG.name="HEAD_"+preset(gender).gender.toUpperCase()+"_V107";
 var p=preset(gender);
 var skull=new THREE.Mesh(new THREE.SphereGeometry(1,24,18),
  new THREE.MeshStandardMaterial({color:options.skin||p.skin,roughness:0.62}));
 skull.scale.set(0.112,0.142,0.118);skull.position.set(0,0.17,-0.004);
 skull.name="v107-face-skin";skull.castShadow=true;headG.add(skull);
 enhanceFace(THREE,headG,gender,options.helpers);
 return headG;
}
return {PRESETS:PRESETS,preset:preset,enhanceFace:enhanceFace,
 createCharacterFace:createCharacterFace};
});
