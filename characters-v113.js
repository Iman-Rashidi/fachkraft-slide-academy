/* Characters v113 — Nintendo-inspired Stylized 3D Character Design.
   Original art direction inspired by the visual QUALITY of Nintendo
   games (Animal Crossing variety, Splatoon outfit style, Link's
   Awakening stylized 3D). No Nintendo characters/assets are copied.
   Reference characters first: male officer, female officer, male
   citizen, female citizen — then the same system varies every NPC.
   Pure logic (profiles/variants/poses/expressions) is Node-testable;
   buildCharacter113(THREE, mat, profile, opts) builds the stylized
   model on the SAME skeleton coordinates as the existing animator
   (hips y .96, torso +.16, headG +.70, arms ±.27/+.54 elbow child 3,
   legs ±.105/-.06 knee child 2), so walk/run/sit/equipment attach
   points keep working. Honest limit: procedural stylized geometry,
   not a rigged GLB; GLB drop-in path stays optional. */
(function(root,factory){var api=factory();
 if(typeof module!=="undefined"&&module.exports)module.exports=api;
 if(root)root.CharactersV113=api;
})(typeof window!=="undefined"?window:null,function(){
"use strict";
var ART_STANDARD={
 id:"nintendo-inspired-stylized-3d-v1",
 fa:"شخصیت‌های زیبا و مشخص با اغراق هنری کنترل‌شده؛ بازی همچنان شبیه‌ساز حرفه‌ای امنیتی است",
 de:"Attraktive, klar erkennbare Figuren mit kontrollierter Stilisierung; das Spiel bleibt ein professioneller Security-Simulator",
 rules:["expressive-eyes","readable-face","styled-hair","distinct-male-female",
  "professional-outfit-silhouette","visible-equipment","no-faceless-mannequin",
  "no-primitive-box-people","original-art-no-copied-assets","mobile-performance"]};
/* ---- reference character profiles (approve these four first) ---- */
var PROFILES={
 "officer-male":{id:"officer-male",role:"officer",gender:"male",
  fa:"افسر مرد",de:"Sicherheitskraft (männlich)",
  skin:0xc98e64,hair:0x241a12,hairStyle:"pompadour",beard:true,
  uniform:0x2f4d7d,vest:0x243d66,accent:0xd9a441,trousers:0x243d66,
  shoes:0x14171c,build:1.12,headScale:1.0,skirt:false,
  equipment:["cap","radio","shoulder-mic","bodycam","vest","badge",
   "epaulettes","flag-patch","duty-belt","flashlight","handcuffs",
   "first-aid","holster"]},
 "officer-female":{id:"officer-female",role:"officer",gender:"female",
  fa:"افسر زن",de:"Sicherheitskraft (weiblich)",
  skin:0xe0ac7e,hair:0x241610,hairStyle:"long",beard:false,
  uniform:0x2f4d7d,vest:0x243d66,accent:0xd9a441,trousers:0x243d66,
  shoes:0x14171c,build:0.94,headScale:1.0,skirt:true,
  equipment:["cap","radio","shoulder-mic","bodycam","vest","badge",
   "epaulettes","flag-patch","duty-belt","flashlight","handcuffs",
   "first-aid","holster","hair-clip"]},
 "citizen-male":{id:"citizen-male",role:"citizen",gender:"male",
  fa:"شهروند مرد",de:"Bürger",
  skin:0xe0ac7e,hair:0x3a2a1c,hairStyle:"short",beard:false,
  uniform:0x2e7d6b,vest:0x256355,accent:0xf2c14e,trousers:0x33526b,
  shoes:0xd8dde3,build:1.0,headScale:1.0,skirt:false,equipment:["backpack"]},
 "citizen-female":{id:"citizen-female",role:"citizen",gender:"female",
  fa:"شهروند زن",de:"Bürgerin",
  skin:0xf2c9a4,hair:0x6b3a1e,hairStyle:"ponytail",beard:false,
  uniform:0xc2516b,vest:0xa83e57,accent:0xffe9a8,trousers:0x4a2e5a,
  shoes:0xffffff,build:0.92,headScale:1.0,skirt:true,equipment:["bag"]},
 "police":{id:"police",role:"police",gender:"male",
  fa:"پلیس",de:"Polizei",
  skin:0xe0ac7e,hair:0x241a12,hairStyle:"short",beard:false,
  uniform:0x1246c8,vest:0x0e3aa8,accent:0xf2b705,trousers:0x1246c8,
  shoes:0x0b0d10,build:1.08,headScale:1.0,skirt:false,
  equipment:["big-cap","radio","badge","epaulettes","duty-belt",
   "handcuffs","holster"]}
};
function profile(id){return PROFILES[id]||PROFILES["citizen-male"];}
/* ---- citizen variety: deterministic, no duplicated NPCs ---- */
var SKINS=[0xf2c9a4,0xe0ac7e,0xc98e64,0xa06a42,0x8a5a3a,0x6f4527];
var HAIR_COLORS=[0x17120e,0x241a12,0x3a2a1c,0x6b3a1e,0x9e6a2a,0xb8b0a4,0x5a5a5a,0x7a2e35];
var HAIR_STYLES_F=["long","ponytail","bun","curly","bob"];
var HAIR_STYLES_M=["short","pompadour","curly","buzz","bald"];
var OUTFITS=[0x7a2e35,0x274156,0x2e5a44,0xd8a021,0x4a2e5a,0x5a6b7d,0x9e5a2a,
 0x2a6b6b,0xc2516b,0x2e7d6b,0x33526b,0xb03030,0xe8e0d0,0x1f6f8b];
var OUTFIT_KINDS=["hoodie","tee","shirt","jacket","sweater"];
var ACCESSORIES=["none","glasses","scarf","bag","backpack","cap","none","glasses"];
function hashSeed(s){var h=2166136261;var str=String(s==null?"":s);
 for(var i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,16777619);}
 return h>>>0;}
function citizenVariant(seed,gender){
 var h=hashSeed(seed),female=gender==="female";
 function pick(arr,shift){return arr[(h>>>shift)%arr.length];}
 var v={seed:String(seed),gender:female?"female":"male",
  skin:pick(SKINS,0),hair:pick(HAIR_COLORS,3),
  hairStyle:pick(female?HAIR_STYLES_F:HAIR_STYLES_M,6),
  outfit:pick(OUTFITS,9),outfitKind:pick(OUTFIT_KINDS,13),
  trousers:pick(OUTFITS,16),shoes:pick([0xffffff,0x14171c,0xb03030,0x2a5a9e,0xf2c14e],19),
  accessory:pick(ACCESSORIES,22),
  height:0.92+((h>>>25)%9)*0.02,build:0.88+((h>>>5)%7)*0.05,
  skirt:female&&((h>>>11)%3!==0),beard:!female&&((h>>>14)%4===0),
  glasses:pick(ACCESSORIES,22)==="glasses"};
 v.key=[v.gender,v.skin,v.hair,v.hairStyle,v.outfit,v.outfitKind,
  v.trousers,v.accessory].join("|");
 return v;
}
/* ---- animation clips: pure pose math, joint rotations in radians.
   Sign convention matches the existing animator (arm/leg rotation.x
   negative = limb forward). poseAt(clip, tSeconds) -> pose object. */
var CLIPS={
 idle:{duration:3.2,loop:true,fa:"ایستاده",de:"Stehen"},
 walk:{duration:0.9,loop:true,fa:"راه‌رفتن",de:"Gehen"},
 run:{duration:0.55,loop:true,fa:"دویدن",de:"Laufen"},
 talk:{duration:1.6,loop:true,fa:"صحبت‌کردن",de:"Sprechen"},
 wave:{duration:1.2,loop:true,fa:"دست تکان دادن",de:"Winken"},
 punch:{duration:0.45,loop:false,fa:"مشت",de:"Schlag"},
 kick:{duration:0.6,loop:false,fa:"لگد",de:"Tritt"},
 guard:{duration:1.4,loop:true,fa:"دفاع",de:"Abwehr"},
 handcuff:{duration:1.8,loop:false,fa:"دستبند زدن",de:"Handschellen anlegen"},
 sit:{duration:2.4,loop:true,fa:"نشستن",de:"Sitzen"}
};
function clamp01(x){return Math.max(0,Math.min(1,x));}
function easeOut(x){x=clamp01(x);return 1-Math.pow(1-x,3);}
function poseAt(clip,t){
 var c=CLIPS[clip]||CLIPS.idle;
 var u=c.loop?((t%c.duration)+c.duration)%c.duration/c.duration
   :clamp01(t/c.duration);
 var ph=u*Math.PI*2,s=Math.sin(ph),s2=Math.sin(ph+Math.PI);
 var p={hipsY:0,hipsRoll:0,hipsYaw:0,torsoX:0.03,torsoY:0,headX:0,headY:0,headZ:0,
  armLX:0,armRX:0,armLZ:0.10,armRZ:-0.10,elbowLX:-0.28,elbowRX:-0.28,
  legLX:0,legRX:0,kneeLX:0.04,kneeRX:0.04};
 if(clip==="idle"){
  var br=Math.sin(ph);
  p.hipsY=br*0.006;p.torsoX=0.03+br*0.012;
  p.armLX=br*0.03;p.armRX=-br*0.03;
  p.headY=Math.sin(ph*0.5)*0.14;p.headZ=Math.sin(ph*0.5+1)*0.03;
 }else if(clip==="walk"||clip==="run"){
  var run=clip==="run",amp=run?0.78:0.46,armAmp=run?0.72:0.38;
  p.legLX=s*amp;p.legRX=s2*amp;
  p.kneeLX=Math.max(0,Math.sin(ph-0.7))*(run?1.15:0.6);
  p.kneeRX=Math.max(0,Math.sin(ph+Math.PI-0.7))*(run?1.15:0.6);
  p.armLX=s2*armAmp;p.armRX=s*armAmp;
  p.elbowLX=-(run?0.95:0.34)-Math.max(0,s2)*0.2;
  p.elbowRX=-(run?0.95:0.34)-Math.max(0,s)*0.2;
  p.hipsY=Math.abs(Math.cos(ph))*(run?0.05:0.022);
  p.hipsRoll=s*0.06;p.hipsYaw=s*0.08;p.torsoY=-s*0.11;
  p.torsoX=run?0.16:0.05;p.headZ=-s*0.04;
 }else if(clip==="talk"){
  p.headX=Math.sin(ph*2)*0.07;p.headY=Math.sin(ph)*0.10;
  p.armRX=-0.55+Math.sin(ph*2)*0.22;p.elbowRX=-0.75+Math.sin(ph*2+0.6)*0.25;
  p.armLX=-0.25+Math.sin(ph*2+Math.PI)*0.12;p.elbowLX=-0.55;
  p.torsoY=Math.sin(ph)*0.05;p.hipsY=Math.abs(Math.sin(ph*2))*0.008;
 }else if(clip==="wave"){
  p.armRX=-2.65;p.elbowRX=-0.25+Math.sin(ph*3)*0.45;
  p.headZ=0.10;p.headY=-0.12;p.torsoY=-0.08;
 }else if(clip==="punch"){
  var k=u<0.35?easeOut(u/0.35):1-easeOut((u-0.35)/0.65);
  p.armRX=-1.55*k;p.elbowRX=-0.95*(1-k)-0.04*k;
  p.armLX=-0.55*k;p.elbowLX=-0.95;
  p.torsoY=-0.42*k;p.torsoX=0.05+0.20*k;p.hipsYaw=-0.18*k;
  p.legLX=0.18*k;p.legRX=-0.22*k;p.kneeLX=0.25*k;p.kneeRX=0.3*k;
  p.hipsY=-0.03*k;
 }else if(clip==="kick"){
  var kk=u<0.4?easeOut(u/0.4):1-easeOut((u-0.4)/0.6);
  p.legRX=-1.35*kk;p.kneeRX=1.25*(1-kk)+0.08*kk;
  p.legLX=0.10*kk;p.kneeLX=0.18*kk;
  p.armLX=-0.7*kk;p.armRX=0.45*kk;p.elbowLX=p.elbowRX=-0.7;
  p.torsoX=-0.10*kk;p.torsoY=0.25*kk;p.hipsY=0.02*kk;
 }else if(clip==="guard"){
  var g=Math.sin(ph*2)*0.05;
  p.armLX=-0.85+g;p.armRX=-0.85-g;p.elbowLX=p.elbowRX=-1.55;
  p.armLZ=0.28;p.armRZ=-0.28;p.torsoX=0.14;p.headX=0.08;
  p.legLX=-0.28;p.legRX=0.30;p.kneeLX=0.42;p.kneeRX=0.46;p.hipsY=-0.07;
 }else if(clip==="handcuff"){
  var hk=u<0.45?easeOut(u/0.45):1;
  var press=u>0.45?Math.sin((u-0.45)/0.55*Math.PI)*0.12:0;
  p.armLX=p.armRX=-0.95*hk-press;p.elbowLX=p.elbowRX=-0.35*hk;
  p.armLZ=0.16;p.armRZ=-0.16;p.torsoX=0.10+0.22*hk;p.headX=0.22*hk;
  p.legLX=-0.20*hk;p.legRX=0.22*hk;p.kneeLX=kneeRXSafe(0.35*hk);
  p.kneeRX=0.38*hk;p.hipsY=-0.05*hk;
 }else if(clip==="sit"){
  var br2=Math.sin(ph);
  p.legLX=p.legRX=-1.42;p.kneeLX=p.kneeRX=1.38;
  p.armLX=p.armRX=-0.42+br2*0.02;p.elbowLX=p.elbowRX=-0.55;
  p.torsoX=0.06+br2*0.015;p.hipsY=-0.02;
 }
 return p;
}
function kneeRXSafe(x){return x;}
/* apply a pose to a built character (blend 0..1 toward pose) */
function applyPose(ch,pose,blend){
 if(!ch||!pose)return;
 var b=blend==null?1:clamp01(blend);
 function set(obj,axis,val){if(obj&&obj.rotation)
  obj.rotation[axis]+=(val-obj.rotation[axis])*b;}
 set(ch.hips,"z",pose.hipsRoll);set(ch.hips,"y",pose.hipsYaw);
 set(ch.torso,"x",pose.torsoX);set(ch.torso,"y",pose.torsoY);
 set(ch.headG,"x",pose.headX);set(ch.headG,"y",pose.headY);
 set(ch.headG,"z",pose.headZ);
 set(ch.armL,"x",pose.armLX);set(ch.armR,"x",pose.armRX);
 set(ch.armL,"z",pose.armLZ);set(ch.armR,"z",pose.armRZ);
 set(ch.elbowL,"x",pose.elbowLX);set(ch.elbowR,"x",pose.elbowRX);
 set(ch.legL,"x",pose.legLX);set(ch.legR,"x",pose.legRX);
 set(ch.kneeL,"x",pose.kneeLX);set(ch.kneeR,"x",pose.kneeRX);
 if(ch.hips&&ch.hips.position)ch.hips.position.y=0.96+pose.hipsY;
}
/* ---- facial expressions + blinking ---- */
var EXPRESSIONS={
 neutral:{eyeScale:1,browAngle:0,mouthCurve:0.25,blush:0.35},
 happy:{eyeScale:0.82,browAngle:-0.12,mouthCurve:1,blush:0.8},
 serious:{eyeScale:0.9,browAngle:0.38,mouthCurve:-0.15,blush:0.1},
 surprised:{eyeScale:1.25,browAngle:-0.3,mouthCurve:-0.6,blush:0.4},
 talking:{eyeScale:1,browAngle:-0.06,mouthCurve:0.45,blush:0.45}
};
function blinkAt(t){var c=((t%3.7)+3.7)%3.7;
 return c>3.45?Math.sin((c-3.45)/0.25*Math.PI):0;}
function setExpression(ch,name){
 var e=EXPRESSIONS[name]||EXPRESSIONS.neutral;
 if(!ch||!ch.face)return e;
 (ch.face.eyes||[]).forEach(function(eye){
  if(eye&&eye.scale)eye.scale.y=eye.userData.baseY*e.eyeScale;});
 (ch.face.brows||[]).forEach(function(brow,i){
  if(brow&&brow.rotation)brow.rotation.z=(i===0?-1:1)*(0.06+e.browAngle);});
 if(ch.face.mouth&&ch.face.mouth.scale)
  ch.face.mouth.scale.y=0.4+Math.abs(e.mouthCurve)*0.9;
 if(ch.face.mouth&&ch.face.mouth.rotation)
  ch.face.mouth.rotation.z=e.mouthCurve<0?Math.PI:0;
 (ch.face.blush||[]).forEach(function(b){
  if(b&&b.material)b.material.opacity=e.blush;});
 ch.expression=name;return e;
}
/* ---- stylized 3D builder (same skeleton as existing animator) ---- */
function buildCharacter113(T,mat,profileId,opts){
 opts=opts||{};
 var P=Object.assign({},profile(profileId),opts.profile||{});
 if(opts.variant){var v=opts.variant;
  P.gender=v.gender;P.skin=v.skin;P.hair=v.hair;P.hairStyle=v.hairStyle;
  P.uniform=v.outfit;P.vest=v.outfit;P.trousers=v.trousers;
  P.shoes=v.shoes;P.build=v.build;P.skirt=v.skirt;P.beard=v.beard;
  P.accessory=v.accessory;P.outfitKind=v.outfitKind;}
 if(opts.skin!=null)P.skin=opts.skin;
 if(opts.hair!=null)P.hair=opts.hair;
 if(opts.uniform!=null)P.uniform=opts.uniform;
 if(opts.beard!=null)P.beard=opts.beard;
 var female=P.gender==="female",officer=P.role==="officer"||P.role==="police";
 var g=new T.Group();g.name="v113-"+P.id;g.visible=true;
 function M(c,r){var m=mat(c,r==null?0.78:r);
  try{m.emissive=new T.Color(c);m.emissiveIntensity=0.10;}catch(e){}
  m.transparent=false;m.opacity=1;m.depthTest=true;m.depthWrite=true;
  m.side=T.DoubleSide;return m;}
 function sph(parent,x,y,z,rx,ry,rz,c,r,name){
  var m=new T.Mesh(new T.SphereGeometry(1,22,16),M(c,r));
  m.position.set(x,y,z);m.scale.set(rx,ry,rz);m.castShadow=true;
  m.frustumCulled=false;if(name)m.name=name;parent.add(m);return m;}
 function cyl(parent,x,y,z,rt,rb,h,c,r,name){
  var m=new T.Mesh(new T.CylinderGeometry(rt,rb,h,20),M(c,r));
  m.position.set(x,y,z);m.castShadow=true;m.frustumCulled=false;
  if(name)m.name=name;parent.add(m);return m;}
 function box(parent,x,y,z,w,h,d,c,r,name){
  var m=new T.Mesh(new T.BoxGeometry(w,h,d),M(c,r));
  m.position.set(x,y,z);m.castShadow=true;m.frustumCulled=false;
  if(name)m.name=name;parent.add(m);return m;}
 function torus(parent,x,y,z,rad,tube,c,arc,name){
  try{var m=new T.Mesh(new T.TorusGeometry(rad,tube,10,32,arc||Math.PI*2),M(c,0.6));
   m.position.set(x,y,z);m.castShadow=true;m.frustumCulled=false;
   if(name)m.name=name;parent.add(m);return m;}catch(e){return null;}}
 var build=P.build||1;
 /* hips / pelvis */
 var hips=new T.Group();hips.position.y=0.96;g.add(hips);
 sph(hips,0,0,0,0.205*build,0.14,0.15,P.trousers,0.85,"v113-pelvis");
 if(P.skirt){
  var skirt=cyl(hips,0,-0.13,0,0.20*build,0.34*build,0.40,P.uniform,0.85,
   "v113-skirt");skirt.scale.z=0.88;
  var hem=torus(hips,0,-0.325,0,0.335*build,0.018,P.accent,null,"v113-skirt-hem");
  if(hem){hem.rotation.x=Math.PI/2;hem.scale.set(1,0.88,1);}
 }
 /* torso: rounded, readable silhouette */
 var torso=new T.Group();torso.position.y=0.16;hips.add(torso);
 var chest=cyl(torso,0,0.28,0,0.255*build,0.20*build,0.56,P.uniform,0.82,
  "v113-torso");chest.scale.z=0.78;
 sph(torso,0,0.52,0,0.285*build,0.125,0.175,P.uniform,0.84,"v113-shoulders");
 sph(torso,0,0.14,0.10,0.16*build,0.17,0.075,P.uniform,0.88,"v113-belly");
 if(female)sph(torso,0,0.40,0.115,0.185*build,0.13,0.085,P.uniform,0.86,
  "v113-female-chest");
 /* collar + front detail per outfit kind */
 var collar=cyl(torso,0,0.615,0,0.115,0.14,0.075,
  officer?P.vest:P.uniform,0.85,"v113-collar");collar.scale.z=0.86;
 if(officer){
  box(torso,0,0.34,0.185,0.035,0.42,0.02,P.accent,0.4,"v113-zipper");
  [-0.135,0.135].forEach(function(x){
   box(torso,x,0.40,0.185,0.135,0.12,0.035,P.vest,0.88,"v113-chest-pocket");
   box(torso,x,0.465,0.19,0.135,0.025,0.04,P.accent,0.45);});
  /* vest panels + reflective stripes */
  box(torso,0,0.30,0.20,0.42*build,0.44,0.045,P.vest,0.92,"v113-vest-front");
  box(torso,0,0.30,-0.20,0.42*build,0.44,0.045,P.vest,0.92,"v113-vest-back");
  [0.42,0.20].forEach(function(y){
   box(torso,0,y,0.228,0.42*build,0.045,0.015,0xd8dde3,0.35,"v113-reflective");});
  /* badge + nameplate + epaulettes */
  var badge=cyl(torso,0.155,0.52,0.225,0.042,0.042,0.018,P.accent,0.3,
   "v113-badge");badge.rotation.x=Math.PI/2;
  box(torso,-0.14,0.52,0.225,0.13,0.035,0.015,0xf2ead8,0.4,"v113-nameplate");
  [-1,1].forEach(function(sd){
   var ep=box(torso,0.265*sd*build,0.605,0,0.19,0.04,0.15,P.accent,0.45,
    "v113-epaulette");ep.rotation.z=sd*-0.12;});
  /* radio + antenna + shoulder mic + bodycam */
  box(torso,-0.20,0.44,0.20,0.085,0.17,0.06,0x111417,0.55,"v113-radio");
  cyl(torso,-0.20,0.63,0.20,0.007,0.007,0.24,0x111417,0.5,"v113-radio-antenna");
  sph(torso,-0.20,0.50,0.235,0.016,0.016,0.01,0x2eff6a,0.35,"v113-radio-light");
  box(torso,0.24*build,0.56,0.12,0.06,0.09,0.05,0x111417,0.55,"v113-shoulder-mic");
  box(torso,0.07,0.47,0.235,0.07,0.09,0.035,0x14171c,0.45,"v113-bodycam");
  sph(torso,0.07,0.49,0.256,0.014,0.014,0.008,0xd42a2a,0.3,"v113-bodycam-light");
 }else if(P.outfitKind==="hoodie"){
  var hood=sph(torso,0,0.60,-0.10,0.15,0.11,0.09,P.vest,0.9,"v113-hood");
  box(torso,0,0.16,0.185,0.24,0.13,0.03,P.vest,0.9,"v113-hoodie-pocket");
  [-0.04,0.04].forEach(function(x){
   cyl(torso,x,0.47,0.20,0.008,0.008,0.14,0xffffff,0.7,"v113-drawstring");});
 }else if(P.outfitKind==="jacket"){
  box(torso,0,0.34,0.19,0.03,0.44,0.02,0x2b333d,0.6,"v113-jacket-zip");
  box(torso,0,0.44,0.185,0.30,0.10,0.02,P.accent,0.7,"v113-jacket-stripe");
 }else{
  sph(torso,0,0.38,0.185,0.075,0.075,0.02,P.accent,0.7,"v113-shirt-print");
 }
 if(P.accessory==="scarf"){
  var sc=torus(torso,0,0.60,0,0.13,0.045,P.accent,null,"v113-scarf");
  if(sc)sc.rotation.x=Math.PI/2;
  box(torso,0.08,0.44,0.17,0.09,0.24,0.025,P.accent,0.9,"v113-scarf-tail");
 }
 if(P.accessory==="backpack"||(officer&&opts.backpack)){
  box(torso,0,0.32,-0.27,0.36*build,0.48,0.15,
   officer?0x0d1116:P.accent,0.92,"v113-backpack");
  box(torso,0,0.18,-0.355,0.26,0.18,0.035,P.vest,0.92,"v113-backpack-pocket");
 }
 if(P.accessory==="bag"){
  box(hips,0.28*build,-0.05,0.05,0.16,0.22,0.09,P.accent,0.85,"v113-bag");
  var strapB=box(torso,0.10,0.42,0.16,0.035,0.5,0.02,P.accent,0.85,"v113-bag-strap");
  strapB.rotation.z=0.5;
 }
 /* duty belt + equipment (officers) / simple belt (citizens) */
 var belt=cyl(hips,0,0.135,0,0.215*build,0.20*build,0.09,
  officer?0x14171c:P.trousers,0.6,"v113-duty-belt");belt.scale.z=0.84;
 if(officer){
  box(hips,0,0.135,0.175,0.11,0.065,0.025,P.accent,0.35,"v113-belt-buckle");
  var torch=cyl(hips,-0.24*build,0.02,0.10,0.032,0.038,0.20,0x232830,0.5,
   "v113-flashlight");torch.rotation.z=0.15;
  sph(hips,-0.255*build,-0.085,0.10,0.04,0.035,0.04,0xfff2b0,0.3,
   "v113-flashlight-head");
  box(hips,0.25*build,0.03,-0.06,0.13,0.17,0.08,0xffffff,0.7,"v113-first-aid");
  box(hips,0.25*build,0.03,-0.105,0.04,0.12,0.015,0xd42a2a,0.6);
  box(hips,0.25*build,0.03,-0.105,0.11,0.04,0.015,0xd42a2a,0.6);
 }
 /* holster + handcuffs groups (visibility toggled by game systems) */
 var holster=new T.Group();
 holster.name=female?"partner-holstered-training-weapon"
  :"officer-holstered-training-weapon";
 box(holster,0,0,0,0.08,0.24,0.11,0x111417,0.65,"v113-holster");
 box(holster,0,0.02,0.062,0.085,0.035,0.018,P.accent,0.4);
 holster.position.set(0.26*build,-0.03,0.05);holster.rotation.z=-0.10;
 if(officer)hips.add(holster);
 var cuffs=new T.Group();
 cuffs.name=female?"partner-handcuffs":"officer-handcuffs";
 [-0.045,0.045].forEach(function(x){
  var ring=torus(cuffs,x,0,0,0.045,0.009,0xc0ccd4,null,"v113-handcuff-ring");
 });
 box(cuffs,0,0.055,0,0.035,0.035,0.025,0x8a97a3,0.35);
 cuffs.position.set(-0.26*build,0.02,0.06);cuffs.rotation.y=0.35;
 if(officer)hips.add(cuffs);
 /* neck + stylized head */
 var neck=cyl(torso,0,0.665,0,0.06,0.075,0.13,P.skin,0.6,"v113-neck");
 var headG=new T.Group();headG.position.y=0.70;torso.add(headG);
 var hs=P.headScale||1;
 sph(headG,0,0.20,0,0.158*hs,0.178*hs,0.152*hs,P.skin,0.58,"v113-head");
 sph(headG,0,0.065,0.035,0.118*hs,0.095*hs,0.11*hs,P.skin,0.6,"v113-jaw");
 [-1,1].forEach(function(sd){
  sph(headG,0.155*sd*hs,0.19,0,0.028,0.045,0.035,P.skin,0.6,"v113-ear");
  sph(headG,0.095*sd*hs,0.115,0.105*hs,0.045,0.035,0.03,P.skin,0.62,"v113-cheek");
 });
 /* expressive eyes: big white, iris, pupil, double highlight, lashes */
 var face={eyes:[],brows:[],blush:[],mouth:null};
 [-1,1].forEach(function(sd){
  var side=sd<0?"left":"right",ex=0.060*sd*hs;
  var white=sph(headG,ex,0.215*hs,0.132*hs,0.040,0.052,0.026,0xffffff,0.25,
   "v113-eye-white-"+side);
  white.userData.baseY=0.052;face.eyes.push(white);
  sph(headG,ex,0.212*hs,0.152*hs,0.021,0.027,0.013,
   female?0x4a2c14:0x2e1c10,0.25,"v113-iris-"+side);
  sph(headG,ex,0.212*hs,0.162*hs,0.011,0.014,0.008,0x0a0a0a,0.2,
   "v113-pupil-"+side);
  sph(headG,ex+0.008,0.228*hs,0.166*hs,0.007,0.007,0.004,0xffffff,0.15,
   "v113-eye-highlight-"+side);
  sph(headG,ex-0.009,0.198*hs,0.164*hs,0.004,0.004,0.003,0xffffff,0.15);
  var brow=box(headG,ex,0.292*hs,0.138*hs,0.075,0.016,0.02,P.hair,0.9,
   "v113-brow-"+side);brow.rotation.z=sd*-0.06;face.brows.push(brow);
  if(female){
   var lash=box(headG,ex,0.268*hs,0.145*hs,0.082,0.012,0.016,0x14100c,0.85,
    "v113-lashes-"+side);lash.rotation.z=sd*0.10;
   var wing=box(headG,(0.060+0.042)*sd*hs,0.258*hs,0.135*hs,0.03,0.01,0.014,
    0x14100c,0.85);wing.rotation.z=sd*0.55;
  }
  var blush=sph(headG,0.108*sd*hs,0.125*hs,0.118*hs,0.034,0.02,0.012,
   0xf2a0a0,0.7,"v113-blush-"+side);
  try{blush.material.transparent=true;blush.material.opacity=0.4;}catch(e){}
  face.blush.push(blush);
 });
 /* small nose + smile mouth */
 sph(headG,0,0.145*hs,0.152*hs,0.020,0.028,0.022,P.skin,0.55,"v113-nose");
 var mouth=torus(headG,0,0.095*hs,0.138*hs,0.042,0.010,
  female?0xa8504c:0x8f5048,Math.PI,"v113-mouth");
 if(mouth){mouth.rotation.z=Math.PI;mouth.scale.y=0.75;}
 face.mouth=mouth;
 sph(headG,0,0.062*hs,0.128*hs,0.030,0.012,0.014,
  female?0xb85c54:0x9a5a4e,0.55,"v113-lower-lip");
 if(P.beard){
  sph(headG,0,0.015,0.055,0.125*hs,0.085,0.10,P.hair,0.95,"v113-beard");
  sph(headG,0,-0.045,0.085,0.085,0.055,0.06,P.hair,0.95,"v113-beard-chin");
  [-1,1].forEach(function(sd){
   sph(headG,0.045*sd,0.108*hs,0.135*hs,0.045,0.014,0.02,P.hair,0.95,
    "v113-moustache");});
 }
 /* styled hair */
 var hairStyle=P.hairStyle||"short";
 if(hairStyle!=="bald"){
  sph(headG,0,0.315*hs,-0.025,0.165*hs,0.125*hs,0.16*hs,P.hair,0.92,
   "v113-hair-top");
  sph(headG,0,0.24*hs,-0.095,0.155*hs,0.15*hs,0.085,P.hair,0.92,
   "v113-hair-back");
 }
 if(hairStyle==="pompadour"){
  var pomp=sph(headG,0,0.40*hs,0.045,0.145*hs,0.075,0.11,P.hair,0.9,
   "v113-hair-pompadour");pomp.rotation.x=-0.25;
  sph(headG,-0.07,0.375*hs,0.07,0.08,0.055,0.08,P.hair,0.9);
  sph(headG,0.07,0.375*hs,0.07,0.08,0.055,0.08,P.hair,0.9);
  [-1,1].forEach(function(sd){
   sph(headG,0.145*sd*hs,0.24*hs,-0.01,0.045,0.11,0.10,P.hair,0.92,
    "v113-hair-side");});
 }else if(hairStyle==="long"||hairStyle==="bob"){
  var len=hairStyle==="long"?0.46:0.24;
  sph(headG,0,0.20-len*0.45,-0.135,0.15*hs,len,0.065,P.hair,0.94,
   "v113-hair-long-back");
  [-1,1].forEach(function(sd){
   sph(headG,0.15*sd*hs,0.16-len*0.35,-0.01,0.05,len*0.85,0.085,P.hair,0.94,
    "v113-hair-long-side");
   sph(headG,0.115*sd*hs,0.30*hs,0.085,0.04,0.10,0.05,P.hair,0.94,
    "v113-hair-fringe");});
  if(officer)sph(headG,0.10,0.36*hs,-0.05,0.035,0.028,0.035,P.accent,0.4,
   "v113-hair-clip");
 }else if(hairStyle==="ponytail"){
  sph(headG,0,0.38*hs,-0.10,0.07,0.07,0.07,P.hair,0.92,"v113-ponytail-base");
  var tail=sph(headG,0,0.10,-0.20,0.075,0.34,0.07,P.hair,0.94,"v113-ponytail");
  tail.rotation.x=0.18;
  sph(headG,0,0.36*hs,-0.13,0.045,0.035,0.045,P.accent,0.6,"v113-hair-tie");
 }else if(hairStyle==="bun"){
  sph(headG,0,0.44*hs,-0.06,0.085,0.08,0.085,P.hair,0.92,"v113-bun");
 }else if(hairStyle==="curly"){
  for(var ci=0;ci<14;ci++){
   var ca=ci/14*Math.PI*2;
   sph(headG,Math.sin(ca)*0.13*hs,0.34*hs+Math.cos(ci*2.3)*0.03,
    Math.cos(ca)*0.12*hs-0.02,0.055,0.055,0.055,P.hair,0.95,"v113-hair-curl");}
 }else if(hairStyle==="buzz"){
  sph(headG,0,0.30*hs,-0.02,0.16*hs,0.10*hs,0.155*hs,P.hair,0.95,"v113-hair-buzz");
 }
 if(P.accessory==="cap"||officer){
  var capCol=P.role==="police"?0x1246c8:P.vest;
  var cap=cyl(headG,0,0.375*hs,0,P.role==="police"?0.20:0.17,
   P.role==="police"?0.185:0.165,P.role==="police"?0.17:0.12,capCol,0.85,
   "v113-cap");cap.scale.z=0.95;
  cyl(headG,0,0.325*hs,0,P.role==="police"?0.205:0.172,
   P.role==="police"?0.205:0.172,0.04,P.accent,0.5,"v113-cap-band");
  box(headG,0,0.315*hs,0.20,0.24,0.025,0.15,0x11151a,0.6,"v113-cap-brim");
  sph(headG,0,0.39*hs,0.165,0.038,0.045,0.018,P.accent,0.35,"v113-cap-badge");
 }
 if(P.accessory==="glasses"||opts.glasses){
  [-1,1].forEach(function(sd){
   var lens=torus(headG,0.060*sd*hs,0.215*hs,0.158*hs,0.048,0.008,
    0x232830,null,"v113-glasses");});
  box(headG,0,0.225*hs,0.16*hs,0.05,0.012,0.012,0x232830,0.6);
 }
 /* arms: chunky sleeves, skin forearms, mitten hands with thumb.
    Child order preserved: shoulder, upper arm, deltoid, ELBOW (idx 3). */
 function arm(side){
  var pivot=new T.Group();pivot.position.set(0.27*side*build,0.54,0);
  torso.add(pivot);
  sph(pivot,0,0,0,0.105,0.105,0.10,P.uniform,0.84,"v113-shoulder");
  var upper=cyl(pivot,0.015*side,-0.15,0,0.082,0.066,0.30,P.uniform,0.84,
   "v113-upper-arm");
  sph(pivot,0.03*side,-0.05,0,0.08,0.09,0.08,P.uniform,0.86,"v113-deltoid");
  var elbow=new T.Group();elbow.position.set(0.02*side,-0.30,0);
  elbow.rotation.x=-0.18;pivot.add(elbow);
  var fore=cyl(elbow,0,-0.135,0,0.058,0.046,0.27,
   officer?P.uniform:P.skin,0.7,"v113-forearm");
  sph(elbow,0,-0.10,0.02,0.055,0.09,0.05,officer?P.uniform:P.skin,0.7);
  if(officer){
   cyl(elbow,0,-0.245,0,0.058,0.058,0.05,P.accent,0.5,"v113-cuff");
   /* German flag patch on outer upper arm */
   box(pivot,0.095*side,-0.12,0,0.02,0.035,0.09,0x0a0a0a,0.8,"v113-flag-de");
   box(pivot,0.095*side,-0.155,0,0.02,0.035,0.09,0xdd0000,0.8);
   box(pivot,0.095*side,-0.19,0,0.02,0.035,0.09,0xffcc00,0.8);
  }
  /* mitten hand + thumb (readable at gameplay distance) */
  sph(elbow,0,-0.335,0.015,0.062,0.075,0.05,P.skin,0.6,"v113-hand");
  var thumb=sph(elbow,-0.055*side,-0.315,0.045,0.028,0.045,0.03,P.skin,0.6,
   "v113-thumb");thumb.rotation.z=side*0.5;
  return pivot;
 }
 /* legs: trousers, chunky shoes. Child order: thigh, quad, KNEE (idx 2). */
 function leg(side){
  var pivot=new T.Group();pivot.position.set(0.105*side*build,-0.06,0);
  hips.add(pivot);
  cyl(pivot,0,-0.21,0,0.088,0.066,0.42,P.skirt?P.skin:P.trousers,0.85,
   "v113-thigh");
  sph(pivot,0,-0.16,0.04,0.078,0.15,0.06,P.skirt?P.skin:P.trousers,0.86,
   "v113-quad");
  var knee=new T.Group();knee.position.y=-0.42;pivot.add(knee);
  cyl(knee,0,-0.20,0,0.060,0.046,0.40,P.skirt?P.skin:P.trousers,0.85,
   "v113-shin");
  sph(knee,0,-0.14,-0.04,0.055,0.105,0.05,P.skirt?P.skin:P.trousers,0.86,
   "v113-calf");
  if(officer)box(knee,0,-0.04,0.065,0.12,0.13,0.04,0x14171c,0.7,"v113-kneepad");
  /* chunky rounded shoe + white sole */
  sph(knee,0,-0.445,0.065,0.085,0.06,0.16,P.shoes,0.55,"v113-shoe");
  box(knee,0,-0.495,0.065,0.17,0.035,0.34,0xffffff,0.6,"v113-shoe-sole");
  box(knee,0,-0.42,0.02,0.13,0.05,0.10,P.accent,0.6,"v113-shoe-stripe");
  return pivot;
 }
 var armL=arm(-1),armR=arm(1),legL=leg(-1),legR=leg(1);
 /* training weapon in hands (armory/range only, toggled by game) */
 var ak=new T.Group();ak.name=female?"partner-training-weapon":"ak-in-hands";
 ak.visible=false;
 box(ak,0,0,0,0.62,0.075,0.055,0x15181c,0.5,"v113-training-weapon");
 box(ak,-0.42,0.01,0,0.24,0.09,0.05,0x3a2a1a,0.8);
 var barrel=cyl(ak,0.48,0.015,0,0.016,0.016,0.34,0x22262c,0.45);
 barrel.rotation.z=Math.PI/2;
 var mag=box(ak,0.10,-0.14,0,0.07,0.20,0.045,0x101216,0.55);mag.rotation.z=0.3;
 ak.position.set(0.02,0.30,0.32);ak.rotation.set(0.06,-0.12,-0.10);
 if(officer)torso.add(ak);
 g.traverse(function(o){
  if(o.isMesh){o.frustumCulled=false;o.castShadow=true;
   if(o.material&&o.name.indexOf("blush")<0){
    o.material.transparent=false;o.material.opacity=1;
    o.material.depthTest=true;o.material.depthWrite=true;
    o.material.side=T.DoubleSide;}}});
 try{var rim=new T.PointLight(0xffd9a0,0.5,4.5,1.6);
  rim.position.set(0,2.3,0.7);g.add(rim);}catch(e){}
 var ch={g:g,hips:hips,torso:torso,headG:headG,armL:armL,armR:armR,
  legL:legL,legR:legR,ak:ak,trainingGun:ak,holster:holster,cuffs:cuffs,
  elbowL:armL.children[3],elbowR:armR.children[3],
  kneeL:legL.children[2],kneeR:legR.children[2],
  face:face,profile:P,expression:"neutral"};
 setExpression(ch,opts.expression||"neutral");
 return ch;
}

/* ---- animation registry + manager with crossfade blending ----
   Registry is the single source for clip metadata (category, joints,
   source/license). Manager keeps current+previous clip and blends
   poseAt() outputs over a fade window; weights always sum to 1.
   One-shot clips (punch/kick/handcuff) can return to a base clip. */
var ANIMATION_REGISTRY={};
Object.keys(CLIPS).forEach(function(id){
 var cat={idle:"locomotion",walk:"locomotion",run:"locomotion",sit:"locomotion",
  talk:"social",wave:"social",punch:"action",kick:"action",guard:"action",
  handcuff:"action"}[id]||"action";
 ANIMATION_REGISTRY[id]={id:id,fa:CLIPS[id].fa,de:CLIPS[id].de,
  duration:CLIPS[id].duration,loop:CLIPS[id].loop,category:cat,
  joints:["hips","torso","head","armL","armR","elbowL","elbowR",
   "legL","legR","kneeL","kneeR"],
  source:"procedural-original",license:"project-original",
  retarget:"skeleton-v113"};});
function registerAnimation(id,meta){
 if(!id||!meta||typeof meta.duration!=="number"||meta.duration<=0)
  return {ok:false,reason:"invalid-animation"};
 if(!CLIPS[id]&&typeof meta.pose!=="function")
  return {ok:false,reason:"missing-pose-function"};
 ANIMATION_REGISTRY[id]=Object.assign({id:id,loop:true,category:"action",
  source:"procedural-original",license:"project-original",
  retarget:"skeleton-v113"},meta);
 return {ok:true,id:id};}
function animationById(id){return ANIMATION_REGISTRY[id]||null;}
function listAnimations(category){
 return Object.keys(ANIMATION_REGISTRY).map(function(id){
  return ANIMATION_REGISTRY[id];}).filter(function(a){
  return !category||a.category===category;});}
function blendPoses(a,b,w){
 w=clamp01(w);var out={};
 Object.keys(a).forEach(function(k){
  out[k]=a[k]+((b[k]==null?a[k]:b[k])-a[k])*w;});
 return out;}
function clipPose(id,t){
 var meta=ANIMATION_REGISTRY[id];
 if(meta&&typeof meta.pose==="function")return meta.pose(t);
 return poseAt(id,t);}
function createAnimationManager(ch){
 var cur={id:"idle",t:0,speed:1},prev=null,fadeT=0,fadeDur=0,base="idle";
 function play(id,opts){
  opts=opts||{};
  if(!ANIMATION_REGISTRY[id])return {ok:false,reason:"unknown-clip"};
  if(id===cur.id&&!opts.restart)return {ok:true,id:id,already:true};
  prev={id:cur.id,t:cur.t,speed:cur.speed};
  cur={id:id,t:0,speed:opts.speed||1};
  fadeDur=Math.max(0,opts.fade==null?0.25:opts.fade);fadeT=0;
  if(opts.base)base=opts.base;
  return {ok:true,id:id,fade:fadeDur};}
 function update(dt){
  dt=Math.max(0,Math.min(0.1,dt||0));
  cur.t+=dt*cur.speed;
  var meta=ANIMATION_REGISTRY[cur.id];
  var finished=meta&&!meta.loop&&cur.t>=meta.duration;
  var pose=clipPose(cur.id,cur.t),weight=1;
  if(prev&&fadeDur>0&&fadeT<fadeDur){
   fadeT+=dt;weight=clamp01(fadeT/fadeDur);
   pose=blendPoses(clipPose(prev.id,prev.t+dt),pose,weight);
   if(weight>=1)prev=null;}
  if(ch)applyPose(ch,pose,1);
  var state={clip:cur.id,time:cur.t,weight:weight,
   previous:prev?prev.id:null,finished:!!finished,pose:pose};
  if(finished&&base&&base!==cur.id)play(base,{fade:0.2});
  return state;}
 return {play:play,update:update,
  current:function(){return cur.id;},
  setBase:function(id){if(ANIMATION_REGISTRY[id])base=id;return base;},
  state:function(){return {clip:cur.id,time:cur.t,base:base,
   previous:prev?prev.id:null};}};}
/* ---- facial retarget architecture ----
   FACE_RIG channels are the retarget target: expressions, speech
   visemes and blink all write channel weights (0..1, brow/mouth signed
   -1..1); retargetFace() maps weights onto whatever face parts the
   built character has, so a future GLB morph-target face only needs a
   channel->morph name map, not new animation code. */
var FACE_RIG={channels:["eyeOpenL","eyeOpenR","eyeLookX","eyeLookY",
  "browRaise","browAnger","mouthSmile","mouthOpen","cheekBlush"],
 morphMap:{eyeOpenL:"eyeBlinkLeft",eyeOpenR:"eyeBlinkRight",
  eyeLookX:"eyeLookOutLeft",eyeLookY:"eyeLookUpLeft",
  browRaise:"browInnerUp",browAnger:"browDownLeft",
  mouthSmile:"mouthSmileLeft",mouthOpen:"jawOpen",cheekBlush:"cheekPuff"},
 fa:"ریگ چهره: چشم، ابرو، دهان، گونه",de:"Gesichts-Rig: Augen, Brauen, Mund, Wangen"};
function expressionWeights(name){
 var e=EXPRESSIONS[name]||EXPRESSIONS.neutral;
 return {eyeOpenL:e.eyeScale,eyeOpenR:e.eyeScale,eyeLookX:0,eyeLookY:0,
  browRaise:Math.max(0,-e.browAngle*2),browAnger:Math.max(0,e.browAngle*2),
  mouthSmile:e.mouthCurve,mouthOpen:Math.max(0,-e.mouthCurve)*0.7,
  cheekBlush:e.blush};}
function speechWeights(t,talking){
 if(!talking)return {mouthOpen:0,mouthSmile:0.2};
 var open=0.25+Math.abs(Math.sin(t*9))*0.55;
 return {mouthOpen:open,mouthSmile:0.35,browRaise:0.15};}
function retargetFace(ch,weights){
 if(!ch||!ch.face||!weights)return {ok:false,reason:"no-face"};
 var w=Object.assign(expressionWeights(ch.expression||"neutral"),weights);
 var blink=1-Math.min(w.eyeOpenL,w.eyeOpenR);
 (ch.face.eyes||[]).forEach(function(eye,i){
  if(!eye||!eye.scale)return;
  var open=i===0?w.eyeOpenL:w.eyeOpenR;
  eye.scale.y=eye.userData.baseY*Math.max(0.06,open);
  eye.position.x=eye.userData.baseX==null?eye.position.x
   :eye.userData.baseX+w.eyeLookX*0.012;});
 (ch.face.brows||[]).forEach(function(brow,i){
  if(!brow||!brow.rotation)return;
  brow.rotation.z=(i===0?-1:1)*(0.06+w.browAnger*0.22-w.browRaise*0.10);
  if(brow.userData.baseY!=null)
   brow.position.y=brow.userData.baseY+w.browRaise*0.012;});
 if(ch.face.mouth){
  var m=ch.face.mouth;
  if(m.scale)m.scale.y=0.35+Math.abs(w.mouthSmile)*0.8+w.mouthOpen*0.9;
  if(m.rotation)m.rotation.z=w.mouthSmile<0?Math.PI:0;}
 (ch.face.blush||[]).forEach(function(b){
  if(b&&b.material){b.material.transparent=true;
   b.material.opacity=Math.max(0,Math.min(1,w.cheekBlush));}});
 ch.faceWeights=w;
 return {ok:true,weights:w,blink:blink};}
/* ---- asset license check ----
   Every character/animation asset must declare source + license.
   Allowed: project-original, MIT, CC0, CC-BY (attribution required).
   Rejected: unknown, all-rights-reserved, and any copied franchise
   asset (e.g. Nintendo) — art direction may be inspired, assets may not
   be copied. GLB drop-ins must pass this before use. */
var ALLOWED_LICENSES=["project-original","MIT","CC0","CC-BY","Apache-2.0"];
function validateAssetLicense(asset){
 var reasons=[];
 if(!asset||typeof asset!=="object")return {ok:false,reasons:["missing-asset"]};
 if(!asset.id)reasons.push("missing-id");
 if(!asset.source)reasons.push("missing-source");
 if(!asset.license)reasons.push("missing-license");
 else if(ALLOWED_LICENSES.indexOf(asset.license)<0)
  reasons.push("license-not-allowed:"+asset.license);
 if(asset.license==="CC-BY"&&!asset.attribution)
  reasons.push("cc-by-needs-attribution");
 var hay=String((asset.id||"")+" "+(asset.source||"")+" "+
  (asset.name||"")).toLowerCase();
 ["nintendo","mario","zelda","splatoon","animal crossing","pokemon",
  "pikachu","link"].forEach(function(word){
   if(hay.indexOf(word)>=0)reasons.push("copied-franchise-asset:"+word);});
 return {ok:reasons.length===0,reasons:reasons};}
function auditAssetLicenses(assets){
 var results=(assets||[]).map(function(a){
  var r=validateAssetLicense(a);return {id:a&&a.id,ok:r.ok,reasons:r.reasons};});
 return {ok:results.every(function(r){return r.ok;}),results:results,
  checked:results.length};}
var BUILTIN_ASSETS=[
 {id:"characters-v113-procedural",source:"original code in this repo",
  license:"project-original"},
 {id:"animation-clips-v113",source:"original pose math in this repo",
  license:"project-original"},
 {id:"threejs-r128",source:"three.min.js (Three.js)",license:"MIT",
  attribution:"Three.js authors"}];
return {ART_STANDARD:ART_STANDARD,PROFILES:PROFILES,profile:profile,
 SKINS:SKINS,HAIR_COLORS:HAIR_COLORS,OUTFITS:OUTFITS,
 citizenVariant:citizenVariant,hashSeed:hashSeed,
 CLIPS:CLIPS,poseAt:poseAt,applyPose:applyPose,
 EXPRESSIONS:EXPRESSIONS,blinkAt:blinkAt,setExpression:setExpression,
 buildCharacter113:buildCharacter113,
 ANIMATION_REGISTRY:ANIMATION_REGISTRY,registerAnimation:registerAnimation,
 animationById:animationById,listAnimations:listAnimations,
 blendPoses:blendPoses,createAnimationManager:createAnimationManager,
 FACE_RIG:FACE_RIG,expressionWeights:expressionWeights,
 speechWeights:speechWeights,retargetFace:retargetFace,
 ALLOWED_LICENSES:ALLOWED_LICENSES,
 validateAssetLicense:validateAssetLicense,
 auditAssetLicenses:auditAssetLicenses,BUILTIN_ASSETS:BUILTIN_ASSETS};
});
