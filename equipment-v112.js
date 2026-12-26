/* v112 modular equipment: registry + slots + attach points + presets +
   inventory state + save. Pure logic (Node-testable); the 3D renderer in
   three3d.js attaches each equipped item to its attach point on the
   officer (and partner preset). One item per slot. Locked items unlock
   by course XP (no payment here; market stays separate). */
(function(root){
"use strict";
var SAVE_KEY="ihk-equipment-v112";
var SLOTS=[
 {id:"head",fa:"سر",de:"Kopf",attach:"head"},
 {id:"torso",fa:"یونیفرم",de:"Uniform",attach:"chest"},
 {id:"vest",fa:"جلیقه",de:"Weste",attach:"chest"},
 {id:"back",fa:"پشت / کوله",de:"Rücken",attach:"back"},
 {id:"beltL",fa:"کمربند چپ",de:"Gürtel links",attach:"beltL"},
 {id:"beltR",fa:"کمربند راست",de:"Gürtel rechts",attach:"beltR"},
 {id:"thigh",fa:"ران / غلاف",de:"Oberschenkel",attach:"thighR"},
 {id:"hands",fa:"دستکش",de:"Handschuhe",attach:"hands"},
 {id:"legs",fa:"زانوبند",de:"Knieschützer",attach:"knees"},
 {id:"feet",fa:"کفش / پوتین",de:"Schuhe",attach:"feet"},
 {id:"patch",fa:"پچ آستین",de:"Ärmel-Patch",attach:"sleeves"},
 {id:"wrist",fa:"مچ",de:"Handgelenk",attach:"forearmL"}];
var ATTACH_POINTS={
 head:{fa:"روی سر",de:"Kopf",joint:"headG"},
 chest:{fa:"سینه",de:"Brust",joint:"torso"},
 back:{fa:"پشت",de:"Rücken",joint:"torso"},
 beltL:{fa:"کمربند چپ",de:"Gürtel links",joint:"hips"},
 beltR:{fa:"کمربند راست",de:"Gürtel rechts",joint:"hips"},
 thighR:{fa:"ران راست",de:"rechter Oberschenkel",joint:"legR"},
 hands:{fa:"هر دو دست",de:"beide Hände",joint:"elbows"},
 knees:{fa:"هر دو زانو",de:"beide Knie",joint:"knees"},
 feet:{fa:"هر دو پا",de:"beide Füße",joint:"knees"},
 sleeves:{fa:"هر دو آستین",de:"beide Ärmel",joint:"arms"},
 forearmL:{fa:"ساعد چپ",de:"linker Unterarm",joint:"elbowL"}};
/* kind drives the procedural 3D shape in the renderer. */
var REGISTRY=[
 {id:"cap-blue",slot:"head",kind:"cap",icon:"🧢",fa:"کلاه آبی افسر",de:"Blaue Offiziersmütze",color:0x1246c8,accent:0xf2b705,owned:true},
 {id:"cap-black",slot:"head",kind:"cap",icon:"🧢",fa:"کلاه مشکی",de:"Schwarze Mütze",color:0x14171c,accent:0xc9a227,owned:true},
 {id:"helmet-training",slot:"head",kind:"helmet",icon:"⛑️",fa:"کلاه ایمنی تمرین",de:"Trainingshelm",color:0xf2b705,accent:0x232830,xp:100},
 {id:"headset",slot:"head",kind:"headset",icon:"🎧",fa:"هدست بی‌سیم",de:"Funk-Headset",color:0x232830,accent:0x2eff6a,xp:150},
 {id:"sunglasses",slot:"head",kind:"glasses",icon:"🕶️",fa:"عینک آفتابی",de:"Sonnenbrille",color:0x111318,accent:0x7fc6e8,xp:50},
 {id:"cap-gold",slot:"head",kind:"cap",icon:"👑",fa:"کلاه طلایی فرماندهی",de:"Goldene Kommandantenmütze",color:0x8a6d1f,accent:0xffd75e,xp:500},
 {id:"uniform-blue",slot:"torso",kind:"uniform",icon:"👔",fa:"یونیفرم آبی",de:"Blaue Uniform",color:0x2f4d7d,accent:0xc9a227,owned:true},
 {id:"uniform-black",slot:"torso",kind:"uniform",icon:"🖤",fa:"یونیفرم مشکی",de:"Schwarze Uniform",color:0x1c1c22,accent:0xc9a227,owned:true},
 {id:"uniform-gala",slot:"torso",kind:"uniform",icon:"🎖️",fa:"یونیفرم رسمی گالا",de:"Gala-Uniform",color:0x14264c,accent:0xffd75e,xp:500},
 {id:"vest-tactical",slot:"vest",kind:"vest",icon:"🦺",fa:"جلیقه تاکتیکی",de:"Taktische Weste",color:0x243d66,accent:0xc9a227,owned:true},
 {id:"vest-hivis",slot:"vest",kind:"vest",icon:"🦺",fa:"جلیقه شبرنگ",de:"Warnweste",color:0xd8e021,accent:0xd8dde3,xp:50},
 {id:"vest-medic",slot:"vest",kind:"vest",icon:"🩹",fa:"جلیقه امداد",de:"Sanitätsweste",color:0xffffff,accent:0xd42a2a,xp:150},
 {id:"backpack",slot:"back",kind:"backpack",icon:"🎒",fa:"کوله‌پشتی",de:"Rucksack",color:0x0d1116,accent:0xc9a227,owned:true},
 {id:"backpack-medic",slot:"back",kind:"backpack",icon:"🎒",fa:"کوله امداد",de:"Sanitätsrucksack",color:0xd42a2a,accent:0xffffff,xp:150},
 {id:"radio",slot:"beltL",kind:"radio",icon:"📻",fa:"بی‌سیم تیم CH-1",de:"Teamfunk CH-1",color:0x111318,accent:0x2eff6a,owned:true},
 {id:"torch",slot:"beltL",kind:"torch",icon:"🔦",fa:"چراغ‌قوه",de:"Taschenlampe",color:0x232830,accent:0xfff2b0,owned:true},
 {id:"handcuffs",slot:"beltR",kind:"cuffs",icon:"⛓️",fa:"دستبند قانونی §127",de:"Handschellen §127",color:0xc0ccd4,accent:0x8a97a3,owned:true},
 {id:"firstaid",slot:"beltR",kind:"firstaid",icon:"🩹",fa:"کیف کمک‌های اولیه",de:"Erste-Hilfe-Set",color:0xffffff,accent:0xd42a2a,owned:true},
 {id:"holster-training",slot:"thigh",kind:"holster",icon:"🔫",fa:"غلاف سلاح تمرینی",de:"Trainingswaffen-Holster",color:0x111417,accent:0xc9a227,owned:true},
 {id:"pouch",slot:"thigh",kind:"pouch",icon:"🧰",fa:"کیف ابزار ران",de:"Beintasche",color:0x243d66,accent:0xc9a227,xp:50},
 {id:"gloves-black",slot:"hands",kind:"gloves",icon:"🧤",fa:"دستکش مشکی",de:"Schwarze Handschuhe",color:0x1a1d22,accent:0xc9a227,owned:true},
 {id:"gloves-white",slot:"hands",kind:"gloves",icon:"🧤",fa:"دستکش سفید رسمی",de:"Weiße Gala-Handschuhe",color:0xf2ead8,accent:0xc9a227,xp:250},
 {id:"kneepads",slot:"legs",kind:"kneepads",icon:"🦵",fa:"زانوبند تاکتیکی",de:"Knieschützer",color:0x232830,accent:0xc9a227,owned:true},
 {id:"boots",slot:"feet",kind:"boots",icon:"🥾",fa:"پوتین تاکتیکی",de:"Taktische Stiefel",color:0x0b0d10,accent:0x2a2f36,owned:true},
 {id:"shoes-sport",slot:"feet",kind:"boots",icon:"👟",fa:"کفش ورزشی",de:"Sportschuhe",color:0xd8dde3,accent:0x2a5a9e,xp:50},
 {id:"patch-de-ir",slot:"patch",kind:"patch",icon:"🚩",fa:"پچ آلمان و ایران",de:"Deutschland- und Iran-Patch",color:0xdd0000,accent:0xffcc00,owned:true},
 {id:"patch-security",slot:"patch",kind:"patch",icon:"🛡️",fa:"پچ SECURITY",de:"SECURITY-Patch",color:0x10151d,accent:0xf5d76e,xp:100},
 {id:"patch-gold",slot:"patch",kind:"patch",icon:"⭐",fa:"پچ ستاره طلایی",de:"Goldstern-Patch",color:0x8a6d1f,accent:0xffd75e,xp:500},
 {id:"watch",slot:"wrist",kind:"watch",icon:"⌚",fa:"ساعت تاکتیکی",de:"Taktische Uhr",color:0x111318,accent:0x2eff6a,owned:true}];
var PRESETS=[
 {id:"patrol",icon:"🚔",fa:"گشت شهر",de:"Stadtstreife",items:{head:"cap-blue",torso:"uniform-blue",vest:"vest-tactical",back:"backpack",beltL:"radio",beltR:"handcuffs",thigh:"holster-training",hands:"gloves-black",legs:"kneepads",feet:"boots",patch:"patch-de-ir",wrist:"watch"}},
 {id:"academy",icon:"🎓",fa:"آکادمی",de:"Akademie",items:{head:"cap-black",torso:"uniform-blue",vest:"vest-tactical",beltL:"torch",beltR:"firstaid",feet:"boots",patch:"patch-de-ir",wrist:"watch"}},
 {id:"medic",icon:"🩹",fa:"امداد",de:"Sanität",items:{head:"helmet-training",torso:"uniform-blue",vest:"vest-medic",back:"backpack-medic",beltL:"radio",beltR:"firstaid",hands:"gloves-black",feet:"boots",patch:"patch-security"}},
 {id:"gala",icon:"🎖️",fa:"رسمی / گالا",de:"Gala",items:{head:"cap-gold",torso:"uniform-gala",hands:"gloves-white",feet:"boots",patch:"patch-gold",wrist:"watch"}},
 {id:"night",icon:"🌙",fa:"گشت شب",de:"Nachtschicht",items:{head:"headset",torso:"uniform-black",vest:"vest-hivis",beltL:"torch",beltR:"handcuffs",thigh:"holster-training",hands:"gloves-black",legs:"kneepads",feet:"boots",patch:"patch-de-ir"}}];
function byId(id){for(var i=0;i<REGISTRY.length;i++)if(REGISTRY[i].id===id)return REGISTRY[i];return null;}
function slotById(id){for(var i=0;i<SLOTS.length;i++)if(SLOTS[i].id===id)return SLOTS[i];return null;}
function attachPoint(item){var s=item&&slotById(item.slot);return s?s.attach:null;}
function defaultState(){
 var owned=REGISTRY.filter(function(i){return i.owned;}).map(function(i){return i.id;});
 var equipped={};PRESETS[0].items&&Object.keys(PRESETS[0].items).forEach(function(k){
   equipped[k]=PRESETS[0].items[k];});
 return {owned:owned,equipped:equipped,preset:"patrol",custom:{}};
}
function sanitize(state){
 var d=defaultState(),out={owned:d.owned.slice(),equipped:{},preset:null,custom:{}};
 if(state&&Array.isArray(state.owned))state.owned.forEach(function(id){
   if(byId(id)&&out.owned.indexOf(id)<0)out.owned.push(id);});
 var eq=(state&&state.equipped)||d.equipped;
 Object.keys(eq).forEach(function(slot){
   var it=byId(eq[slot]);
   if(it&&it.slot===slot&&out.owned.indexOf(it.id)>=0)out.equipped[slot]=it.id;});
 if(state&&PRESETS.some(function(p){return p.id===state.preset;}))out.preset=state.preset;
 if(state&&state.custom&&typeof state.custom==="object")
   [1,2,3].forEach(function(n){
     var c=state.custom[n]||state.custom[String(n)];if(!c)return;
     var clean={};Object.keys(c).forEach(function(slot){
       var it=byId(c[slot]);if(it&&it.slot===slot)clean[slot]=it.id;});
     if(Object.keys(clean).length)out.custom[n]=clean;});
 return out;
}
function isOwned(state,id){return sanitize(state).owned.indexOf(id)>=0;}
function unlockState(state,xp){
 /* items whose XP need is met become owned (free, honest unlock) */
 var s=sanitize(state),gained=[];
 REGISTRY.forEach(function(it){
   if(it.xp&&xp>=it.xp&&s.owned.indexOf(it.id)<0){s.owned.push(it.id);gained.push(it.id);}});
 return {state:s,gained:gained};
}
function equip(state,id){
 var s=sanitize(state),it=byId(id);
 if(!it)return {state:s,ok:false,reason:"unknown-item"};
 if(s.owned.indexOf(id)<0)return {state:s,ok:false,reason:"locked",needXp:it.xp||0};
 s.equipped[it.slot]=id;s.preset=null;
 return {state:s,ok:true,slot:it.slot,attach:attachPoint(it)};
}
function unequip(state,slot){
 var s=sanitize(state);delete s.equipped[slot];s.preset=null;
 return {state:s,ok:true,slot:slot};
}
function applyPreset(state,presetId){
 var s=sanitize(state),p=null;
 PRESETS.forEach(function(x){if(x.id===presetId)p=x;});
 if(!p)return {state:s,ok:false,reason:"unknown-preset",skipped:[]};
 var skipped=[];s.equipped={};
 Object.keys(p.items).forEach(function(slot){
   var id=p.items[slot];
   if(s.owned.indexOf(id)>=0)s.equipped[slot]=id;else skipped.push(id);});
 s.preset=presetId;
 return {state:s,ok:true,preset:presetId,skipped:skipped};
}
function saveCustomPreset(state,n){
 var s=sanitize(state);s.custom[n]=Object.assign({},s.equipped);
 return {state:s,ok:true,slot:n};
}
function applyCustomPreset(state,n){
 var s=sanitize(state),c=s.custom[n]||s.custom[String(n)];
 if(!c)return {state:s,ok:false,reason:"empty-slot",skipped:[]};
 var skipped=[];s.equipped={};
 Object.keys(c).forEach(function(slot){
   if(s.owned.indexOf(c[slot])>=0)s.equipped[slot]=c[slot];else skipped.push(c[slot]);});
 s.preset=null;
 return {state:s,ok:true,slot:n,skipped:skipped};
}
function equippedItems(state){
 var s=sanitize(state);
 return Object.keys(s.equipped).map(function(slot){
   var it=byId(s.equipped[slot]);
   return {slot:slot,attach:attachPoint(it),item:it};}).filter(function(x){return x.item;});
}
function load(storage){
 try{var raw=(storage||root.localStorage).getItem(SAVE_KEY);
   return sanitize(raw?JSON.parse(raw):null);}catch(e){return defaultState();}
}
function save(state,storage){
 var s=sanitize(state);
 try{(storage||root.localStorage).setItem(SAVE_KEY,JSON.stringify(s));}catch(e){}
 return s;
}
var api={SAVE_KEY:SAVE_KEY,SLOTS:SLOTS,ATTACH_POINTS:ATTACH_POINTS,REGISTRY:REGISTRY,
 PRESETS:PRESETS,byId:byId,slotById:slotById,attachPoint:attachPoint,
 defaultState:defaultState,sanitize:sanitize,isOwned:isOwned,unlockState:unlockState,
 equip:equip,unequip:unequip,applyPreset:applyPreset,saveCustomPreset:saveCustomPreset,
 applyCustomPreset:applyCustomPreset,equippedItems:equippedItems,load:load,save:save};
if(root)root.EquipmentV112=api;
if(typeof module!=="undefined"&&module.exports)module.exports=api;
})(typeof window!=="undefined"?window:globalThis);
