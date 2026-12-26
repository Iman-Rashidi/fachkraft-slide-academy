/* IHK Security Life Sim v115 — Three.js third-person prototype.
   Playable officer, apartment + city street, PUBG-style touch controls.
   Three.js loads lazily from CDN; if offline / no WebGL, a playable 2D
   fallback with the same controls runs instead. Original code/assets only. */
(function(){
"use strict";
var AVATAR_KEY="ihk-3d-avatar-v75";var PROGRESS_KEY="ihk-3d-progress-v75";
var DEFAULT_AVATAR={hair:"short",hairColor:"#17120e",beard:true,beardColor:"#241a12",skin:"#c98e64",uniform:"#2f4d7d",vest:"#243d66",height:1};
/* v107 security officer + partner, same big scale/proportions as the
   uploaded reference (1000306774): oversized egg head with blue band,
   slate-blue uniform, gold epaulettes/cuffs/buckle, chest pockets + tie,
   big pale C-hands, segmented shin guards, big rounded blue shoes. */
var CHAR118={factor:1.17,scale:1.62,headScale:1.12,collision:0.37,cameraCity:5.9,cameraInterior:[4.0,3.6,3.1,2.7]}; /* v118 characters +17%, natural head/camera/collision */
var SECURITY103={scale:1.62,headScale:1.12,blue:0x2f4d7d,darkBlue:0x243d66,gold:0xd9a441,paleHand:0xf3e3d3,partnerSameScale:true};
var HAIR_STYLES=["short","buzz","mohawk","bald"];
var SKINS=["#f2c9a4","#e0ac7e","#c98e64","#a06a42","#6f4527"];
var UNIFORMS=["#2f4d7d","#243d66","#37598c","#1f3557","#2b4a73"]; /* v107 blue uniform shades */
var VESTS=["#243d66","#2f4d7d","#1f3557","#37598c"];
/* v107 modules: apartment registry, animated exit, shared face standard.
   Browser: globals from apartment-v107.js etc. Node: require. Standalone:
   embedded before this script. Fallback keeps the game playable. */
var ApartmentV107=(typeof window!=="undefined"&&window.ApartmentV107)||
 (typeof require!=="undefined"?require("./apartment-v107.js"):null);
var ApartmentExitV107=(typeof window!=="undefined"&&window.ApartmentExitV107)||
 (typeof require!=="undefined"?require("./apartment-exit-v107.js"):null);
var CharacterFaceV107=(typeof window!=="undefined"&&window.CharacterFaceV107)||
 (typeof require!=="undefined"?require("./character-face-v107.js"):null);
/* v113 Nintendo-inspired stylized reference characters (characters-v113.js):
   officer male/female + citizen male/female + deterministic NPC variety,
   expressive faces, visible equipment, pure pose clips. Original art
   direction; no copied assets. Falls back to v107 procedural builders. */
var CharactersV113=(typeof window!=="undefined"&&window.CharactersV113)||
 (typeof require!=="undefined"?require("./characters-v113.js"):null);
/* v115 building GLB system (buildings-v115.js): registry, loader,
   distance-LOD manager, license audit and procedural fallback. No
   third-party GLB is downloaded or license-verified yet, so every
   entry is planned/disabled and the existing procedural city stays
   visible; the manager never fetches an unverified model. */
var BuildingsV115=(typeof window!=="undefined"&&window.BuildingsV115)||
 (typeof require!=="undefined"?require("./buildings-v115.js"):null);
/* v131 city audio (city-audio-v131.js): local CC0 ambience/weather/
   vehicles/citizens/events/UI, offline precache, synth fallback. */
var CityAudio131=(typeof window!=="undefined"&&window.CityAudio131)||
 (typeof require!=="undefined"?require("./city-audio-v131.js"):null);
function hexNum113(v,d){if(typeof v==="number")return v;
 var n=parseInt(String(v||"").replace("#",""),16);return isFinite(n)?n:d;}
var APT107=ApartmentV107?{exit:ApartmentV107.EXIT,bounds:ApartmentV107.BOUNDS,
 fixtures:ApartmentV107.FIXTURES,validate:ApartmentV107.validate}:
 {exit:{x:0,z:6.6,interact:{x:0,z:5.9,r:1.7},thresholdZ:6.35,doorHalf:0.65},
  bounds:{minX:-6.2,maxX:6.2,minZ:-4.6,maxZ:6.45},fixtures:[],validate:function(){return{ok:false,errors:["module missing"]};}};
/* v112 scene architecture: ApartmentScene and CityScene are separate
   THREE.Scene instances behind ONE WebGLRenderer. Only the active scene
   is rendered/updated; academy + prison belong to CityScene. Player,
   companion, outfit, mission and progress objects are never recreated
   by a scene switch, so their state survives the transfer. */
var SCENE_FOR_ZONE={apartment:"apartment",city:"city",academy:"city",prison:"city",hbf:"city",train:"city",polizei:"city",gericht:"city"}; /* v118 Hbf+train in CityScene */
function sceneIdForZone(zone){return SCENE_FOR_ZONE[zone]||"apartment";}
function createSceneState(zone,shared){
 shared=shared||{};
 return {active:sceneIdForZone(zone),zone:zone||"apartment",switches:0,
  renders:{apartment:0,city:0},updates:{apartment:0,city:0},
  player:shared.player||null,companion:shared.companion||null,
  outfit:shared.outfit||null,mission:shared.mission||null,
  progress:shared.progress||null};
}
function transitionSceneState(state,zone){
 if(!state)state=createSceneState(zone);
 var next=sceneIdForZone(zone);
 if(next!==state.active){state.active=next;state.switches++;}
 state.zone=zone;return state;
}
function tickSceneState(state,rendered){
 if(!state)return state;
 state.updates[state.active]++;
 if(rendered)state.renders[state.active]++;
 return state;
}
var PARKED_POLICE=[{x:58.5,z:-3.4,heading:Math.PI/2},{x:73.5,z:5.6,heading:-Math.PI/2}]; /* v107 stealable blue police cars in the street */
var INTERACTS=[
 {id:"police-car-0",fa:"سوار ماشین پلیس آبی با پارتنر شو (بدون اجازه؛ ستاره تعقیب +۲)",de:"In blaues Polizeiauto mit Partnerin einsteigen (unerlaubt, +2 Sterne)",x:58.5,z:-3.4,r:3.4},
 {id:"police-car-1",fa:"سوار ماشین پلیس آبی با پارتنر شو (بدون اجازه؛ ستاره تعقیب +۲)",de:"In blaues Polizeiauto mit Partnerin einsteigen (unerlaubt, +2 Sterne)",x:73.5,z:5.6,r:3.4},
 {id:"bed",fa:"تخت‌خواب · بخواب و انرژی بگیر",de:"Bett · Schlafen, Energie 100%",x:-4.6,z:-3.4,r:1.7,seat:[-4.6,0.62,-3.4],pose:"lie"},
 {id:"desk",fa:"میز کامپیوتر · مطالعه IHK",de:"Schreibtisch · IHK lernen",x:4.4,z:-3.6,r:1.6,seat:[4.4,0.55,-2.7],pose:"sit"},
 {id:"wardrobe",fa:"کمد لباس · تغییر ظاهر و یونیفرم",de:"Kleiderschrank · Aussehen ändern",x:-5.2,z:1.8,r:1.6},
 {id:"fridge",fa:"یخچال · غذا و نوشیدنی، انرژی",de:"Kühlschrank · Essen und Trinken",x:5.2,z:2.2,r:1.6},
 {id:"armory",fa:"اتاق اسلحه داخل خانه · انتخاب اسلحه خریده‌شده، بعد اتاق تیراندازی",de:"Waffenkammer im Haus · gekaufte Waffe wählen, dann Schießraum",x:5.4,z:-0.8,r:1.8},
 {id:"sofa",fa:"مبل · بنشین و استراحت کن",de:"Sofa · Sitzen und ruhen",x:0.4,z:3.4,r:1.7,seat:[0.4,0.55,3.4],pose:"sit"},
 {id:"toilet129",fa:"🚽 توالت خانه · استفاده کن و دست بشوی",de:"WC zu Hause · Benutzen und Hände waschen",x:-5.55,z:2.72,r:1.55,seat:[-6.05,0.62,2.72],pose:"sit"},
 {id:"bathroom129",fa:"🚿 حمام و دوش خانه · وان، دوش و روشویی",de:"Bad & Dusche · Wanne, Dusche, Waschbecken",x:-5.55,z:4.65,r:1.65},
 {id:"gym129",fa:"🏋️ باشگاه آپارتمان · تمرین روزانه و قوی‌تر شو",de:"Wohnungs-Gym · Täglich trainieren, stärker werden",x:3.05,z:-2.8,r:1.75},
 {id:"door",fa:"در خروجی · برو به خیابان شهر",de:"Ausgang · Auf die Straße gehen",x:APT107.exit.interact.x,z:APT107.exit.interact.z,r:APT107.exit.interact.r},
 {id:"car",fa:"ماشین گشت · بنشین و استارت بزن",de:"Streifenwagen · Sitzen und starten",x:64,z:2.6,r:2.2,seat:[64,0.72,2.6],pose:"sit"},
 {id:"office",fa:"دفتر امنیت · مأموریت بگیر",de:"Sicherheitsbüro · Mission holen",x:56,z:-4.6,r:2.0},
 {id:"mall",fa:"مرکز خرید · گشت‌زنی و حادثه",de:"Einkaufszentrum · Streife",x:72,z:-4.6,r:2.0},
 {id:"supermarket",fa:"سوپرمارکت · خرید غذا و نوشیدنی، انرژی",de:"Supermarkt · Essen und Trinken kaufen",x:64,z:-4.6,r:2.1},
 {id:"weaponshop",fa:"مغازه اسلحه · انتخاب اسلحه تمرینی خریده‌شده",de:"Waffengeschäft · gekaufte Trainingswaffe wählen",x:77,z:-4.6,r:2.1},
 {id:"citizens",fa:"مردم شهر · آموزش Fachkraft با شهروندان",de:"Bürger · Fachkraft-Training mit Bürgern",x:68,z:-1.8,r:2.0},
 {id:"citizen-deescalation",fa:"شهروند عصبانی · تنش‌زدایی",de:"Aufgebrachter Bürger · Deeskalation",x:67.6,z:-1.9,r:1.5},
 {id:"citizen-hausrecht",fa:"ورودی مرکز خرید · Hausrecht",de:"Eingang Einkaufszentrum · Hausrecht",x:62,z:-1.8,r:1.6},
 {id:"citizen-theft",fa:"سرقت تازه · §127 و دستبند قانونی",de:"Frischer Diebstahl · §127 und Handschellen",x:74,z:-1.8,r:1.6},
 {id:"citizen-lost-child",fa:"کودک گمشده · کمک به خانواده",de:"Verlorenes Kind · Familie helfen",x:58,z:7.0,r:1.7},
 {id:"citizen-emergency-exit",fa:"خروجی اضطراری بسته · خطر را رفع کن",de:"Blockierter Notausgang · Gefahr beseitigen",x:72,z:7.0,r:1.7},
 {id:"citizen-first-aid",fa:"شهروند آسیب‌دیده · کمک‌های اولیه",de:"Verletzter Bürger · Erste Hilfe",x:53,z:-1.6,r:1.7},
 {id:"homedoor",fa:"در ویلای افسر · برگرد به ویلای افسر",de:"Officer Villa · Zurück zur Officer Villa",x:60,z:5.8,r:1.8},
 {id:"academy",fa:"آکادمی آموزشی Fachkraft · با هم وارد کلاس شوید",de:"Fachkraft-Akademie · Zusammen in den Unterricht",x:51.5,z:-4.6,r:2.0},
 {id:"academy-exit",fa:"خروج آکادمی · برگرد به خیابان شهر",de:"Akademie-Ausgang · Zurück auf die Straße",x:106,z:5.6,r:1.8},
 {id:"class-recht",fa:"کلاس Recht · درس و سؤال §32 و §127",de:"Klasse Recht · §32 und §127 lernen",x:101.5,z:-3.4,r:2.0,seat:[101.5,0.55,-1.8],pose:"sit"},
 {id:"class-verhalten",fa:"کلاس Verhalten · تنش‌زدایی و رفتار حرفه‌ای",de:"Klasse Verhalten · Deeskalation",x:106,z:-3.4,r:2.0,seat:[106,0.55,-1.8],pose:"sit"},
 {id:"class-konzept",fa:"کلاس Konzept/WiSo/Kunde · مفهوم امنیت و مشتری",de:"Klasse Konzept/WiSo/Kunde",x:110.5,z:-3.4,r:2.0,seat:[110.5,0.55,-1.8],pose:"sit"},
 {id:"academy-mission",fa:"تابلوی مأموریت آکادمی · مأموریت امروز",de:"Missionsbrett der Akademie",x:106,z:1.8,r:1.9},
 {id:"hbf-exit",fa:"خروج Hbf · برگرد به خیابان شهر",de:"Hbf-Ausgang · Zurück auf die Straße",x:140,z:5.2,r:1.9},
 {id:"hbf-board",fa:"تابلوی حرکت قطارها · برنامه و سکوها",de:"Abfahrtstafel · Fahrplan und Gleise",x:140,z:-5.0,r:2.1},
 {id:"hbf-zugbegleiter",fa:"Zugbegleiterin Julia · مأموریت‌های قطار و سکو",de:"Zugbegleiterin Julia · Zug- und Bahnsteigmissionen",x:136,z:-1.5,r:2.0},
 {id:"hbf-passengers",fa:"مسافران سکو · کمک و راهنمایی",de:"Fahrgäste am Bahnsteig · Hilfe und Auskunft",x:134.5,z:1.5,r:2.2},
 {id:"train-enter",fa:"سوار قطار سکوی ۲ شوید · داخل قطار",de:"In den Zug an Gleis 2 einsteigen · Zug innen",x:144,z:-1.5,r:2.2},
 {id:"train-exit",fa:"خروج از قطار · برگرد به سکوی Hbf",de:"Aus dem Zug aussteigen · Zurück zum Bahnsteig",x:165,z:1.7,r:1.9},
 {id:"train-passengers",fa:"مسافران داخل قطار · کمک و کنترل بلیت",de:"Fahrgäste im Zug · Hilfe und Ticketkontrolle",x:160,z:0,r:2.4},
 {id:"train-zugbegleiter",fa:"Zugbegleiter در قطار · مأموریت بلیت و در قطار",de:"Zugbegleiter im Zug · Ticket- und Türmissionen",x:170,z:0,r:2.2},
 {id:"gericht-enter-city",fa:"دادگاه و دادستانی · Staatsanwaltschaft و Gericht",de:"Gericht und Staatsanwaltschaft",x:38.5,z:-19.4,r:2.0},
 {id:"polizei-exit",fa:"خروج پاسگاه پلیس · برگرد به خیابان",de:"Polizeiwache-Ausgang · Zurück auf die Straße",x:185,z:5.2,r:1.9},
 {id:"polizei-desk",fa:"میز نگهبانی پلیس · پرونده کیفری و بازداشت",de:"Wachhabender · Strafakte und Festnahme",x:185,z:-4.6,r:2.1},
 {id:"polizei-cells",fa:"سلول‌های بازداشت · حقوق متهم و قاضی",de:"Gewahrsamszellen · Rechte und Richter",x:179,z:0,r:2.4},
 {id:"polizei-stgb",fa:"آکادمی StGB · قانون کیفری آلمان",de:"StGB-Akademie · Strafgesetzbuch lernen",x:191,z:-1.5,r:2.2},
 {id:"polizei-release",fa:"سند آزادی شبیه‌سازی · صورت‌جلسه ترخیص",de:"Entlassungsprotokoll (Simulation)",x:188,z:2.5,r:2.1},
 {id:"polizei-gericht",fa:"برو دادگاه و دادستانی · پرونده و جریمه",de:"Zum Gericht und zur Staatsanwaltschaft",x:191,z:3.5,r:2.0},
 {id:"gericht-exit",fa:"خروج دادگاه · برگرد به پاسگاه پلیس",de:"Gericht-Ausgang · Zurück zur Polizeiwache",x:205,z:5.2,r:1.9},
 {id:"gericht-staatsanwalt",fa:"دادستانی · تصمیم کیفرخواست یا Strafbefehl",de:"Staatsanwaltschaft · Anklage oder Strafbefehl",x:200,z:-3.5,r:2.3},
 {id:"gericht-saal",fa:"سالن دادگاه · جلسه و حکم",de:"Gerichtssaal · Hauptverhandlung und Urteil",x:205,z:-3.8,r:2.3},
 {id:"gericht-geldstrafe",fa:"ماشین‌حساب جریمه · Tagessätze",de:"Geldstrafe-Rechner · Tagessätze",x:210,z:-3.5,r:2.2},
 {id:"gericht-einspruch",fa:"اعتراض Einspruch · مهلت ۲ هفته",de:"Einspruch · 2-Wochen-Frist",x:200,z:2.5,r:2.2},
 {id:"gericht-case",fa:"پروفایل پرونده · مسیر پلیس تا دادگاه",de:"Fallprofil · Von Polizei bis Gericht",x:210,z:2.5,r:2.2},
 {id:"living-hospital",fa:"بیمارستان · دکتر سارا لیندنر و مأموریت اورژانس",de:"Krankenhaus · Dr. Sara Lindner, Notaufnahme-Mission",x:52,z:-19.6,r:2.4},
 {id:"living-rathaus",fa:"شهرداری Rathaus · خانم وبر و مأموریت مراجعه",de:"Rathaus · Frau Weber, Publikumsmission",x:65,z:16.8,r:2.4},
 {id:"living-fire",fa:"آتش‌نشانی · مارکو و مأموریت دود",de:"Feuerwache · Marco, Rauchmission",x:34,z:-1.8,r:2.4},
 {id:"living-cinema",fa:"سینما · لنا و خروجی اضطراری",de:"Kino · Lena, Notausgang",x:68,z:-20,r:2.4},
 {id:"living-disco",fa:"دیسکو · دنیز و کنترل در",de:"Disco · Deniz, Türkontrolle",x:80,z:-20,r:2.4},
 {id:"living-airport",fa:"فرودگاه · یولیا و چمدان بی‌صاحب",de:"Flughafen · Julia, herrenloser Koffer",x:86,z:22,r:2.6},
 {id:"living-harbor",fa:"بندر · عمر و جرثقیل",de:"Hafen · Omar, Kran",x:84,z:-29,r:2.6},
 {id:"living-refugee",fa:"اقامتگاه پناهجویان · مریم و تنش‌زدایی",de:"Flüchtlingsunterkunft · Maryam, Deeskalation",x:40,z:22,r:2.6},
 {id:"living-kirche",fa:"کلیسای شهر طلا · پدر ماتیاس و مراسم ازدواج",de:"Goldstadt-Kirche · Pfarrer Matthias, Trauung",x:47,z:22,r:2.6},
 {id:"living-rotlicht",fa:"خانه طلایی مجاز · فقط بزرگسالان ۱۸+ · ۶ کارگر بزرگسال · امنیت نمای بیرونی",de:"Golden House · lizenziert, nur Erwachsene 18+ · 6 erwachsene Mitarbeitende · Außensicherheit",x:84,z:28.5,r:2.6},
 {id:"living-stadthalle",fa:"سالن شهر Stadthalle · پتر و کنسرت",de:"Stadthalle · Peter, Konzert",x:58,z:16.8,r:2.4},
 {id:"bank127",fa:"بانک شهر طلا · حساب شهروندان، پس‌انداز و Stadtkasse",de:"Goldstadt Bank · Bürgerkonten, Sparen, Stadtkasse",x:84,z:-4.6,r:2.3},
 {id:"amusement127",fa:"پارک و شهربازی شهر طلا · چرخ‌وفلک و بازی‌ها",de:"Goldstadt Park & Rummel · Riesenrad und Fahrgeschäfte",x:52,z:16.5,r:2.6},
 {id:"school127",fa:"مدرسه شهر طلا · معلم‌ها، کلاس‌ها و ایمنی کودکان",de:"Goldstadt-Schule · Lehrer, Klassen, Kindersicherheit",x:42.5,z:24.8,r:2.4},
 {id:"university127",fa:"دانشگاه شهر طلا · دانشکده‌ها، کتابخانه و آزمایشگاه",de:"Universität Goldstadt · Fakultäten, Bibliothek, Labore",x:64,z:24.8,r:2.5},
 {id:"market127",fa:"بازار هفتگی شهر طلا · غرفه‌ها و خوراکی تازه",de:"Wochenmarkt Goldstadt · Stände und frische Waren",x:60,z:16.5,r:2.5},
 {id:"army127",fa:"پادگان شهر طلا · سربازان، درجه‌ها، تجهیزات و کمک بحران",de:"Kaserne Goldstadt · Soldaten, Ränge, Ausrüstung, Krisenhilfe",x:34,z:-8.8,r:2.5},
 {id:"refugee127",fa:"اقامتگاه انسانی پناهجویان · خانواده‌ها و مددکاری",de:"Humane Flüchtlingsunterkunft · Familien und Sozialarbeit",x:40,z:21.4,r:2.6},
 {id:"taxi127",fa:"تاکسی‌های زرد شهر طلا · راننده‌ها و کرایه",de:"Gelbe Taxis Goldstadt · Fahrer und Fahrpreise",x:74,z:24.8,r:2.5},
 {id:"cleaning127",fa:"نظافت شهری شهرداری · کارگران، ماشین جاروب و سطل‌ها",de:"Städtische Stadtreinigung · Team, Kehrmaschine, Abfallbehälter",x:58,z:10,r:2.5},
 {id:"stadium127",fa:"ورزشگاه شهر طلا · مسابقه، تیم‌ها و امنیت تماشاگران",de:"Goldstadt-Stadion · Spiel, Teams, Zuschauersicherheit",x:92,z:17.5,r:2.6},
 {id:"restaurant127",fa:"رستوران Matteo Rossi · غذا و امنیت مهمانان",de:"Restaurant Matteo Rossi · Essen und Gästesicherheit",x:74,z:-19.4,r:2.5},
 {id:"cemetery127",fa:"گورستان شهر طلا · خاکسپاری محترمانه و یادبود",de:"Friedhof Goldstadt · würdevolle Bestattung und Gedenken",x:34,z:24.8,r:2.6},
 {id:"mosque127",fa:"مسجد شهر طلا · نماز، آرامش و جامعه",de:"Moschee Goldstadt · Gebet, Ruhe und Gemeinschaft",x:53,z:24.8,r:2.6},
 {id:"jobcenter127",fa:"جاب‌سنتر شهر طلا · کار، آموزش و کمک‌هزینه",de:"Jobcenter Goldstadt · Arbeit, Ausbildung und Leistungen",x:58,z:-19.4,r:2.6},
 {id:"library127",fa:"کتابخانه شهر طلا · کتاب، مطالعه و کودکان",de:"Stadtbibliothek Goldstadt · Bücher, Lernen und Kinder",x:44,z:-19.4,r:2.5},
 {id:"museum127",fa:"موزه شهر طلا · تاریخ، هنر و نمایشگاه",de:"Museum Goldstadt · Geschichte, Kunst und Ausstellung",x:83.5,z:17.1,r:2.6},
 {id:"post127",fa:"اداره پست شهر طلا · نامه، بسته و تمبر",de:"Postamt Goldstadt · Briefe, Pakete und Briefmarken",x:70,z:24.8,r:2.5},
 {id:"mechanic127",fa:"تعمیرگاه مکانیکی شهر طلا · تعمیر ماشین و سرویس",de:"Autowerkstatt Goldstadt · Reparatur und Service",x:44,z:-11,r:2.6},
 {id:"carshop127",fa:"فروشگاه ماشین شهر طلا · ماشین خانوادگی و برقی",de:"Autohaus Goldstadt · Familien- und Elektroautos",x:92,z:-4,r:2.6},
 {id:"bikeshop127",fa:"فروشگاه دوچرخه شهر طلا · دوچرخه و کلاه ایمنی",de:"Fahrradladen Goldstadt · Fahrräder und Helme",x:47,z:16.5,r:2.5},
 {id:"mafia127",fa:"🕵️ انبار دون ویتو · مشاهده امن، حفاظت شاهد و گزارش به پلیس",de:"🕵️ Lager von Don Vito · sicher beobachten, Zeugen schützen, Polizei melden",x:70,z:9.4,r:2.8}
];

/* =====================================================================
   v107 OPEN-WORLD RP CITY — modular architecture inside the existing
   three3d.js (no second engine, no separate demo).
   Modules: CityMap · CityBuildings · CityNPC · CityTraffic ·
   CityMissions · CityNavigation · CityWeather · CityGLB.
   Style: modern realistic minimalism — muted PBR materials (concrete,
   glass, asphalt, painted metal, wood), clean signage, natural daylight
   by default, readable faces, no saturated cartoon colours in the new
   districts. Everything below is pure data/logic (unit-testable in
   Node); the Three.js builders further down only render this registry.
   Existing coordinates are preserved: apartment x≈0, main street
   z=4.2, academy entrance x=51.5, office 56, supermarket 64, mall 72,
   weapon shop 77, home door 60, academy interior x=106, prison x=120.
   ===================================================================== */
var CITY_BOUNDS={minX:28,maxX:98,minZ:-32,maxZ:34};
/* v131: the living city has one official in-game name everywhere. */
var CITY_NAME126={fa:"شهر طلا",de:"Goldstadt",icon:"🏙️✨",
 labelFa:"شهر طلا · Goldstadt",labelDe:"Goldstadt · شهر طلا"};
function cityName126(lang){return lang==="de"?CITY_NAME126.labelDe:CITY_NAME126.labelFa;}
var CITY_DISTRICTS=[
 {id:"center",fa:"مرکز شهر طلا",de:"Goldstadt-Zentrum",x1:44,x2:82,z1:-13.7,z2:19.7,color:"#d8cfc0"},
 {id:"commercial",fa:"منطقه تجاری",de:"Geschäftsviertel",x1:44,x2:98,z1:-32,z2:-13.7,color:"#cfd8dc"},
 {id:"security",fa:"منطقه امنیتی",de:"Sicherheitsviertel",x1:28,x2:44,z1:-32,z2:1.9,color:"#b9c6d6"},
 {id:"residential",fa:"منطقه مسکونی",de:"Wohngebiet",x1:28,x2:63,z1:19.7,z2:34,color:"#c4d6c0"},
 {id:"industrial",fa:"منطقه صنعتی",de:"Industriegebiet",x1:82,x2:98,z1:-32,z2:1.9,color:"#d6c9b8"},
 {id:"transport",fa:"منطقه حمل‌ونقل",de:"Verkehrsviertel",x1:63,x2:98,z1:19.7,z2:34,color:"#c9c2d6"},
 {id:"park",fa:"پارک و میدان",de:"Park & Platz",x1:44,x2:82,z1:6.5,z2:19.7,color:"#a9c7a4"}];
function districtAt(x,z){
  /* most specific (smallest) matching district wins */
  var best=null,bestArea=1e18;
  CITY_DISTRICTS.forEach(function(d){
    if(x>=d.x1&&x<=d.x2&&z>=d.z1&&z<=d.z2){
      var a=(d.x2-d.x1)*(d.z2-d.z1);if(a<bestArea){bestArea=a;best=d;}}});
  return best||CITY_DISTRICTS[0];
}
/* Road grid: existing main street + north/south avenues + 3 cross streets.
   Lane centres are used by traffic routes and NPC sidewalk waypoints. */
var CITY_ROADS=[
 {id:"main",axis:"x",at:4.2,from:28,to:98,width:4.6,lanes:[3.25,5.15]},
 {id:"north",axis:"x",at:-16,from:28,to:98,width:4.6,lanes:[-16.95,-15.05]},
 {id:"south",axis:"x",at:22,from:28,to:98,width:4.6,lanes:[21.05,22.95]},
 {id:"west",axis:"z",at:42,from:-32,to:34,width:4.4,lanes:[41.05,42.95]},
 {id:"cross",axis:"z",at:65,from:-32,to:34,width:3.6,lanes:[64.15,65.85]},
 {id:"east",axis:"z",at:84,from:-32,to:34,width:4.4,lanes:[83.05,84.95]}];
var CITY_INTERSECTIONS=[
 {x:42,z:4.2,phase:0},{x:65,z:4.2,phase:0},{x:84,z:4.2,phase:6},
 {x:42,z:-16,phase:6},{x:65,z:-16,phase:6},{x:84,z:-16,phase:0},
 {x:42,z:22,phase:0},{x:65,z:22,phase:6},{x:84,z:22,phase:0}];
/* Building registry — single source of truth for 3D, colliders, minimap,
   navigation destinations, missions and tests. existing:true buildings
   are already built by the v107 street code and are not rebuilt.
   enterable:true buildings get an open-top interior (walls with a real
   door gap, floor, furniture) the officer + partner walk into together. */
var CITY_BUILDINGS=[
 {id:"academy",district:"security",fa:"آکادمی Fachkraft",de:"Fachkraft-Akademie",x:51.5,z:-7.5,w:4.6,d:3,h:4.4,color:0x8fa3b8,existing:true,door:[51.5,-4.6]},
 {id:"security-hq",district:"security",fa:"دفتر مرکزی امنیت",de:"Sicherheitszentrale",x:56,z:-7.5,w:5.4,d:3,h:5,color:0x9aa7b4,existing:true,door:[56,-4.6]},
 {id:"supermarket",district:"commercial",fa:"سوپرمارکت",de:"Supermarkt",x:64,z:-7.5,w:6,d:3,h:3.6,color:0xa8b8a4,existing:true,door:[64,-4.6]},
 {id:"mall",district:"commercial",fa:"مرکز خرید",de:"Einkaufszentrum",x:72,z:-7.5,w:6.4,d:3,h:4.2,color:0xb4a89c,existing:true,door:[72,-4.6]},
 {id:"weaponshop",district:"commercial",fa:"مغازه اسلحه تمرینی",de:"Trainingswaffen-Geschäft",x:77.5,z:-7.5,w:4.6,d:3,h:3.6,color:0xa49a8c,existing:true,door:[77,-4.6]},
 {id:"home",district:"residential",fa:"ویلای افسر",de:"Officer Villa",x:60,z:10.2,w:4.2,d:3.2,h:3.4,color:0xb8a894,existing:true,door:[60,5.8]},
 {id:"police",district:"security",fa:"ایستگاه پلیس",de:"Polizeistation",x:34,z:-24,w:9,d:7,h:4.2,color:0xdfe5ea,accent:0x2f4d7d,enterable:true,sign:"POLIZEI · پلیس"},
 {id:"fire",district:"security",fa:"ایستگاه آتش‌نشانی",de:"Feuerwache",x:34,z:-6,w:9,d:7,h:4,color:0xe8e2da,accent:0xb03a30,enterable:true,sign:"FEUERWEHR · آتش‌نشانی"},
 {id:"hospital",district:"security",fa:"بیمارستان",de:"Krankenhaus",x:52,z:-24,w:10,d:7,h:6,color:0xeef1f2,accent:0x3d8b8b,enterable:true,sign:"KRANKENHAUS · بیمارستان"},
 {id:"cafe",district:"commercial",fa:"کافه",de:"Café",x:61.5,z:-24,w:6,d:6,h:3.4,color:0xe6dccb,accent:0x8a6b4a,enterable:true,sign:"CAFÉ · کافه"},
 {id:"restaurant",district:"commercial",fa:"رستوران",de:"Restaurant",x:74,z:-24,w:9,d:7,h:3.8,color:0xe2d8cc,accent:0x7a5a44,enterable:true,sign:"RESTAURANT · رستوران"},
 {id:"shops",district:"commercial",fa:"فروشگاه‌ها",de:"Geschäfte",x:92,z:-6,w:9,d:7,h:4.4,color:0xdcd6cc,accent:0x5a6b7a,enterable:true,sign:"SHOPS · فروشگاه"},
 {id:"warehouse",district:"industrial",fa:"انبار",de:"Lagerhalle",x:92,z:-24,w:10,d:7,h:5,color:0xcac2b4,accent:0x6b7280,enterable:true,sign:"LAGER · انبار"},
 {id:"logistics",district:"industrial",fa:"مرکز لجستیک",de:"Logistikzentrum",x:92,z:-12.5,w:9,d:4.6,h:4.6,color:0xc2c8cc,accent:0x54626e,enterable:true,sign:"LOGISTIK · لجستیک"},
 {id:"factory",district:"industrial",fa:"کارخانه",de:"Fabrik",x:74,z:-11,w:9,d:4.4,h:5.4,color:0xc8beb0,accent:0x707a84,enterable:true,sign:"FABRIK · کارخانه"},
 {id:"apartments",district:"residential",fa:"ساختمان‌های مسکونی",de:"Wohnhäuser",x:34,z:13,w:9,d:6,h:8,color:0xe4ded2,accent:0x8a7a66,enterable:true,sign:"WOHNEN · مسکونی"},
 {id:"houses",district:"residential",fa:"خانه‌ها",de:"Häuser",x:34,z:28.5,w:9,d:5.4,h:4,color:0xe8e0d0,accent:0x96755a,enterable:true,sign:"HÄUSER · خانه‌ها"},
 {id:"park",district:"park",fa:"پارک و زمین بازی",de:"Park & Spielplatz",x:52,z:13,w:11,d:6,h:0.4,color:0x9fbf94,accent:0x5a8a52,open:true,sign:"PARK · پارک"},
 {id:"plaza",district:"center",fa:"میدان مرکزی",de:"Zentralplatz",x:65,z:13.5,w:10,d:6.4,h:0.4,color:0xd8d2c4,accent:0x9a8a6a,open:true,sign:"PLATZ · میدان"},
 {id:"parking",district:"residential",fa:"پارکینگ",de:"Parkplatz",x:52,z:28.5,w:11,d:5.4,h:0.4,color:0xb9bec2,accent:0x6b7280,open:true,sign:"PARKEN · پارکینگ"},
 {id:"bus",district:"transport",fa:"ایستگاه مرکزی Hbf و اتوبوس",de:"Hauptbahnhof (Hbf) · Bus",x:92,z:13,w:9,d:6,h:3.6,color:0xdde4e8,accent:0x3d6b8b,enterable:true,sign:"HAUPTBAHNHOF Hbf · ایستگاه مرکزی"},
 {id:"gas",district:"transport",fa:"پمپ بنزین",de:"Tankstelle",x:92,z:28.5,w:9,d:5.4,h:3.2,color:0xe6e2d8,accent:0xb08a3d,enterable:true,sign:"TANKSTELLE · پمپ بنزین"},
 {id:"taxi",district:"transport",fa:"ایستگاه تاکسی",de:"Taxistand",x:74,z:28.5,w:8,d:5.4,h:3,color:0xe8e4d4,accent:0xc9a227,enterable:true,sign:"TAXI · تاکسی"},
 {id:"garage",district:"transport",fa:"پارکینگ طبقاتی",de:"Parkhaus",x:74,z:13,w:9,d:6,h:6.4,color:0xc6ccd0,accent:0x5a646e,enterable:true,sign:"PARKHAUS · پارکینگ طبقاتی"},
 {id:"bank",district:"commercial",fa:"بانک شهر طلا",de:"Goldstadt Bank",x:84,z:-7.5,w:6,d:3,h:4.6,color:0xd8cfb8,accent:0xc9a227,existing:true,door:[84,-4.6],sign:"BANK · بانک"},
 {id:"school",district:"residential",fa:"مدرسه شهر طلا",de:"Goldstadt-Schule",x:42.5,z:28.5,w:7,d:5.4,h:4.2,color:0xe6d8b8,accent:0x2e7d46,enterable:true,door:[42.5,24.8],sign:"SCHULE · مدرسه"},
 {id:"university",district:"residential",fa:"دانشگاه شهر طلا",de:"Universität Goldstadt",x:64,z:28.5,w:11,d:5.4,h:5.6,color:0xd8e2ea,accent:0x33526b,enterable:true,door:[64,24.8],sign:"UNIVERSITÄT · دانشگاه"},
 {id:"army",district:"security",fa:"پادگان شهر طلا",de:"Kaserne Goldstadt",x:34,z:-11,w:9,d:3,h:3.8,color:0xb8c0aa,accent:0x4a5a3a,enterable:true,door:[34,-8.8],sign:"KASERNE · پادگان"},
 {id:"refugee-home",district:"residential",fa:"اقامتگاه انسانی پناهجویان",de:"Humane Flüchtlingsunterkunft",x:40,z:18,w:5.5,d:5,h:4.4,color:0xe8ddca,accent:0x2a7d9e,enterable:true,door:[40,21.4],sign:"WILLKOMMEN · خوش‌آمدید"},
 {id:"rathaus",district:"center",fa:"شهرداری شهر طلا",de:"Rathaus Goldstadt",x:65,z:20.5,w:10,d:5,h:5.2,color:0xe8ddc4,accent:0xc9a227,enterable:true,sign:"RATHAUS · شهرداری"},
 {id:"museum",district:"transport",fa:"موزه شهر طلا",de:"Museum Goldstadt",x:83.5,z:13,w:7,d:6,h:4.6,color:0xdccfb8,accent:0x7a5a2e,enterable:true,sign:"MUSEUM · موزه"},
 {id:"stadium",district:"transport",fa:"ورزشگاه شهر طلا",de:"Goldstadt-Stadion",x:92,z:21,w:9,d:6,h:5,color:0xd8e4d0,accent:0x2e7d46,open:true,sign:"STADION · ورزشگاه"}];
function buildingById(id){for(var i=0;i<CITY_BUILDINGS.length;i++)if(CITY_BUILDINGS[i].id===id)return CITY_BUILDINGS[i];return null;}
function buildingDoor(b){
  if(b.door)return {x:b.door[0],z:b.door[1]};
  return {x:b.x,z:b.z+b.d/2+1.1}; /* south entrance, facing the street */
}
function buildingRect(b){return {minX:b.x-b.w/2,maxX:b.x+b.w/2,minZ:b.z-b.d/2,maxZ:b.z+b.d/2};}
function pointInRect(x,z,r,pad){pad=pad||0;return x>r.minX-pad&&x<r.maxX+pad&&z>r.minZ-pad&&z<r.maxZ+pad;}
/* Colliders for the new districts: solid buildings are one rect;
   enterable buildings are wall segments with a 1.8 m door gap on the
   south wall so both characters can really walk in and out. */
function cityColliders(){
  var out=[];
  CITY_BUILDINGS.forEach(function(b){
    if(b.existing||b.open)return;
    var r=buildingRect(b);
    if(!b.enterable){out.push(r);return;}
    var t=0.35,doorHalf=0.9;
    out.push({minX:r.minX,maxX:r.maxX,minZ:r.minZ,maxZ:r.minZ+t});            /* back */
    out.push({minX:r.minX,maxX:r.minX+t,minZ:r.minZ,maxZ:r.maxZ});            /* left */
    out.push({minX:r.maxX-t,maxX:r.maxX,minZ:r.minZ,maxZ:r.maxZ});            /* right */
    out.push({minX:r.minX,maxX:b.x-doorHalf,minZ:r.maxZ-t,maxZ:r.maxZ});      /* front L */
    out.push({minX:b.x+doorHalf,maxX:r.maxX,minZ:r.maxZ-t,maxZ:r.maxZ});      /* front R */
  });
  return out;
}
/* 10 educational security RP missions. Correct professional response,
   German legal basis, Persian explanation, XP/euro reward, completion
   record. Never teaches unlawful detention, unnecessary force or
   unauthorised police powers. NEEDS_LEGAL_REVIEW / not official IHK. */
var CITY_MISSIONS=[
 {id:"theft",building:"supermarket",domain:"recht",icon:"🛒",xp:15,euro:300,
  fa:"سرقت در سوپرمارکت",de:"Diebstahl im Supermarkt",legal:"§242 StGB · §127 StPO",
  sFa:"خودت دیدی فردی کالا را پنهان کرد، از صندوق گذشت و به سمت خروجی می‌دود؛ هویتش معلوم نیست.",
  sDe:"Du hast den Diebstahl selbst gesehen; die Person flieht, Identität unbekannt.",
  qFa:"اقدام درست و قانونی چیست؟",qDe:"Richtige, rechtmäßige Maßnahme?",
  opts:[["مشاهده، اعلام آرام، بازداشت موقت متناسب طبق §127، تماس فوری با پلیس و تحویل","Beobachten, ruhig ansprechen, verhältnismäßige vorläufige Festnahme nach §127, Polizei sofort, Übergabe",1],
        ["کیف و لباس او را به زور بگرد","Tasche und Kleidung gewaltsam durchsuchen",0],
        ["او را ساعت‌ها در اتاق نگه دار تا اعتراف کند","Stunden einsperren, bis er gesteht",0]],
  whyFa:"§127 فقط با جرم تازه + فرار یا هویت نامعلوم، متناسب و با تحویل سریع به پلیس؛ جست‌وجوی اجباری و حبس حق نگهبان نیست.",
  whyDe:"§127 nur bei frischer Tat + Flucht/unbekannter Identität, verhältnismäßig, schnelle Polizeiübergabe."},
 {id:"unauthorized",building:"warehouse",domain:"recht",icon:"🚧",xp:15,euro:300,
  fa:"ورود غیرمجاز به انبار",de:"Unbefugter Zutritt zur Lagerhalle",legal:"Hausrecht · §123 StGB",
  sFa:"فردی بدون کارت وارد بخش بارگیری شده و می‌گوید فقط دنبال کار می‌گردد؛ حمله نمی‌کند.",
  sDe:"Eine Person ohne Ausweis ist im Ladebereich; kein Angriff.",
  qFa:"بر اساس Hausrecht چه می‌کنی؟",qDe:"Was tun nach Hausrecht?",
  opts:[["مودبانه توضیح، خروج را بخواه، مسیر دفتر را نشان بده، در صورت امتناع مسئول/پلیس و گزارش","Höflich erklären, Herausgehen verlangen, Büro zeigen, bei Weigerung Verantwortliche/Polizei, Bericht",1],
        ["او را هل بده و بیرون پرت کن","Wegschubsen und hinauswerfen",0],
        ["دستبند بزن چون وارد شده است","Handschellen wegen des Zutritts",0]],
  whyFa:"Hausrecht ورود و ماندن را تنظیم می‌کند؛ بدون حمله فعلی، زور و دستبند مجاز نیست.",
  whyDe:"Hausrecht regelt Zutritt/Aufenthalt; ohne gegenwärtigen Angriff keine Gewalt/Handschellen."},
 {id:"aggressive",building:"mall",domain:"verhalten",icon:"🕊️",xp:15,euro:300,
  fa:"مشتری پرخاشگر",de:"Aggressiver Kunde",legal:"Deeskalation · §32 StGB (Grenzen)",
  sFa:"مشتری با صدای بلند فحش می‌دهد و راه را بسته، ولی حمله نمی‌کند و سلاحی ندارد.",
  sDe:"Ein Kunde schimpft laut und blockiert den Weg, greift aber nicht an.",
  qFa:"اولین اقدام حرفه‌ای چیست؟",qDe:"Erster professioneller Schritt?",
  opts:[["فاصله امن، معرفی آرام، گوش دادن، مسیر جایگزین، کمک خواستن و مستندسازی","Abstand, ruhig vorstellen, zuhören, Ersatzweg, Hilfe holen, dokumentieren",1],
        ["مشت بزن تا ساکت شود","Zuschlagen, damit er still wird",0],
        ["او را در فروشگاه حبس کن","Im Geschäft einsperren",0]],
  whyFa:"فحش و عصبانیت حمله فعلی نیست؛ §32 دفاع مشروع اینجا مجوز مشت نمی‌دهد. تنش‌زدایی و فاصله امن اول است.",
  whyDe:"Schimpfen ist kein gegenwärtiger Angriff; §32 erlaubt hier keinen Schlag. Deeskalation zuerst."},
 {id:"damage",building:"park",domain:"recht",icon:"🪑",xp:15,euro:300,
  fa:"تخریب اموال در پارک",de:"Sachbeschädigung im Park",legal:"§303 StGB · Hausrecht",
  sFa:"فردی نیمکت پارک را می‌شکند؛ هویتش از قبل معلوم است، فرار نمی‌کند و حالا آرام ایستاده.",
  sDe:"Eine Person beschädigt eine Parkbank; Identität bekannt, keine Flucht, jetzt ruhig.",
  qFa:"اقدام متناسب چیست؟",qDe:"Verhältnismäßige Maßnahme?",
  opts:[["فاصله امن، تذکر آرام، عکس/شاهد، اطلاع به مسئول و پلیس، گزارش دقیق؛ بدون دستبند","Abstand, ruhige Ansprache, Fotos/Zeugen, Verantwortliche/Polizei, genauer Bericht; keine Handschellen",1],
        ["دستبند بزن چون جرم دیده‌ای","Handschellen, weil du die Tat gesehen hast",0],
        ["خسارت را خودت از او نقد بگیر","Schaden selbst in bar kassieren",0]],
  whyFa:"با هویت معلوم و بدون فرار، شرایط §127 کامل نیست؛ دستبند مجاز نیست. مستندسازی و پلیس راه درست است.",
  whyDe:"Identität bekannt, keine Flucht: §127 fehlt, keine Handschellen. Dokumentieren und Polizei."},
 {id:"fire",building:"academy",domain:"konzept",icon:"🔥",xp:20,euro:400,
  fa:"آژیر آتش در آکادمی",de:"Feueralarm in der Akademie",legal:"Brandschutz · Evakuierung · 112",
  sFa:"آژیر آتش فعال شده و بوی دود از راهرو می‌آید؛ کلاس‌ها پر از هنرجوست.",
  sDe:"Feueralarm und Rauchgeruch im Flur; die Klassen sind voll.",
  qFa:"ترتیب درست چیست؟",qDe:"Richtige Reihenfolge?",
  opts:[["آرام‌سازی، تخلیه از مسیرهای امن و خروجی اضطراری، شمارش در نقطه تجمع، تماس 112، گزارش","Beruhigen, über sichere Wege/Notausgänge evakuieren, Sammelplatz zählen, 112, Bericht",1],
        ["اول وسایل شخصی را جمع کن، بعد تخلیه","Erst persönliche Sachen holen, dann evakuieren",0],
        ["آژیر را خاموش کن تا مردم نترسند","Alarm abschalten, damit niemand Angst hat",0]],
  whyFa:"جان مردم اول است: تخلیه سریع و امن، نقطه تجمع و شمارش، 112؛ آژیر را برای پنهان‌کردن خطر خاموش نکن.",
  whyDe:"Menschenleben zuerst: sichere Evakuierung, Sammelplatz, Zählung, 112."},
 {id:"medical",building:"hospital",domain:"verhalten",icon:"⛑️",xp:20,euro:400,
  fa:"اورژانس پزشکی جلوی بیمارستان",de:"Medizinischer Notfall am Krankenhaus",legal:"Erste Hilfe · 112 · §323c StGB",
  sFa:"شهروندی جلوی بیمارستان زمین خورده، هوشیار است ولی درد قفسه سینه دارد.",
  sDe:"Ein Bürger ist gestürzt, wach, mit Brustschmerzen.",
  qFa:"کمک درست چیست؟",qDe:"Richtige Hilfe?",
  opts:[["ایمنی محل، بررسی هوشیاری/تنفس، تماس 112، آرام‌سازی و مراقبت تا رسیدن آمبولانس، تحویل دقیق","Eigenschutz, Bewusstsein/Atmung prüfen, 112, beruhigen und betreuen, genaue Übergabe",1],
        ["او را بلند کن و راه ببر تا بهتر شود","Aufstehen und laufen lassen",0],
        ["تشخیص قطعی بده و دارو تجویز کن","Sichere Diagnose und Medikamente geben",0]],
  whyFa:"کمک اولیه یعنی ایمنی، بررسی، 112 و مراقبت؛ تشخیص و دارو کار پزشک است.",
  whyDe:"Erste Hilfe: Eigenschutz, prüfen, 112, betreuen; Diagnose ist Arztsache."},
 {id:"package",building:"bus",domain:"konzept",icon:"🎒",xp:20,euro:400,
  fa:"بسته مشکوک در ایستگاه اتوبوس",de:"Verdächtiges Gepäck am Busbahnhof",legal:"Gefahrenabwehr · Polizei 110",
  sFa:"کوله‌پشتی بی‌صاحب کنار نیمکت ایستگاه است و کسی نزدیکش نیست؛ سیم از آن بیرون زده.",
  sDe:"Ein herrenloser Rucksack mit Draht steht am Busbahnhof.",
  qFa:"اقدام امن چیست؟",qDe:"Sichere Maßnahme?",
  opts:[["دست نزن، فاصله امن و تخلیه محدوده، مردم را دور کن، پلیس 110، مشاهده از دور و گزارش","Nicht anfassen, Abstand und Bereich räumen, Menschen weg, Polizei 110, aus der Ferne beobachten, Bericht",1],
        ["کوله را باز کن تا ببینی داخلش چیست","Rucksack öffnen und nachsehen",0],
        ["آن را به دفتر گمشده‌ها ببر","Zum Fundbüro tragen",0]],
  whyFa:"بسته مشکوک را هرگز باز یا جابه‌جا نکن؛ فاصله، تخلیه و پلیس متخصص راه امن است.",
  whyDe:"Verdächtiges Gepäck nie öffnen/bewegen; Abstand, räumen, Polizei."},
 {id:"lost-child",building:"plaza",domain:"verhalten",icon:"🧒",xp:15,euro:300,
  fa:"کودک گمشده در میدان",de:"Verlorenes Kind am Platz",legal:"Kindessicherheit · Polizei/Zentrale",
  sFa:"مادر مضطرب در میدان می‌گوید دخترش با پیراهن قرمز گم شده است.",
  sDe:"Eine Mutter sucht am Platz ihre Tochter im roten Kleid.",
  qFa:"اولین اقدام تو و همراهت چیست؟",qDe:"Erster Schritt von euch beiden?",
  opts:[["آرام‌سازی، مشخصات و آخرین محل، اطلاع به مرکز/پلیس، جست‌وجوی هماهنگ و تحویل با بررسی هویت","Beruhigen, Beschreibung/letzter Ort, Zentrale/Polizei, koordinierte Suche, Übergabe mit Identitätsprüfung",1],
        ["به مادر بگو خودش بگردد","Mutter allein suchen lassen",0],
        ["بدون مشخصات در شهر بدو","Ohne Beschreibung loslaufen",0]],
  whyFa:"اطلاعات دقیق و هماهنگی سریع کودک را پیدا می‌کند؛ تحویل فقط به والد/مسئول بررسی‌شده.",
  whyDe:"Genaue Infos und Koordination; Übergabe nur an geprüfte Eltern/Verantwortliche."},
 {id:"deescalation",building:"restaurant",domain:"verhalten",icon:"🍽️",xp:15,euro:300,
  fa:"تنش‌زدایی در رستوران",de:"Deeskalation im Restaurant",legal:"Deeskalation · Hausrecht",
  sFa:"دو مهمان سر میز با صدای بلند بحث می‌کنند؛ بقیه مهمان‌ها ناراحت‌اند، حمله‌ای نیست.",
  sDe:"Zwei Gäste streiten laut; andere Gäste sind gestört, kein Angriff.",
  qFa:"رفتار حرفه‌ای چیست؟",qDe:"Professionelles Verhalten?",
  opts:[["معرفی آرام، جداسازی محترمانه، پیشنهاد میز جدا/گفت‌وگو با مدیر، مستندسازی","Ruhig vorstellen, respektvoll trennen, getrennten Tisch/Manager anbieten, dokumentieren",1],
        ["هر دو را با زور بیرون کن","Beide gewaltsam hinauswerfen",0],
        ["طرف یکی را بگیر و دیگری را تهدید کن","Partei ergreifen und drohen",0]],
  whyFa:"بی‌طرفی، آرامش و راه‌حل عملی تنش را کم می‌کند؛ زور بدون حمله مجاز نیست.",
  whyDe:"Neutralität und Ruhe deeskalieren; Gewalt ohne Angriff ist nicht erlaubt."},
 {id:"patrol",building:"police",domain:"konzept",icon:"📋",xp:20,euro:400,
  fa:"گشت و گزارش حادثه",de:"Streife und Ereignisbericht",legal:"Dokumentation · 5W",
  sFa:"در گشت، درِ انبار نیمه‌باز و قفل آسیب‌دیده می‌بینی؛ کسی داخل دیده نمی‌شود.",
  sDe:"Auf Streife: Lagertür halb offen, Schloss beschädigt, niemand sichtbar.",
  qFa:"اقدام و گزارش درست چیست؟",qDe:"Richtige Maßnahme und Bericht?",
  opts:[["وارد ساختمان تاریک تنها نشو، محدوده را امن کن، مسئول/پلیس را خبر کن، 5W و عکس و گزارش دقیق بنویس","Nicht allein ins dunkle Gebäude, Bereich sichern, Verantwortliche/Polizei, 5W, Fotos, genauer Bericht",1],
        ["تنها داخل برو و همه‌جا را بگرد","Allein hineingehen und alles durchsuchen",0],
        ["در را ببند و چیزی نگو","Tür schließen und nichts sagen",0]],
  whyFa:"ایمنی خودت اول است؛ مشاهده، امن‌سازی، خبرکردن و گزارش 5W کار حرفه‌ای است.",
  whyDe:"Eigenschutz zuerst; beobachten, sichern, melden, 5W-Bericht."}];
function missionById(id){for(var i=0;i<CITY_MISSIONS.length;i++)if(CITY_MISSIONS[i].id===id)return CITY_MISSIONS[i];return null;}
function missionLocation(m){var b=m&&buildingById(m.building);return b?buildingDoor(b):null;}
/* CityNPC: behaviour states + German/Persian dialogue. Pure step logic;
   the renderer only syncs meshes to npc.x/z/heading/state. */
var NPC_STATES=["idle","walking","talking","shopping","sitting","running","emergency"];
var NPC_LINES={
 idle:[["شهر امروز آرام است.","Die Stadt ist heute ruhig."],["منتظر دوستم هستم.","Ich warte auf meinen Freund."]],
 walking:[["به سمت مرکز شهر می‌روم.","Ich gehe Richtung Stadtzentrum."],["گشت شما حس امنیت می‌دهد.","Ihre Streife gibt Sicherheit."]],
 talking:[["شنیدی آکادمی جدید باز شده؟","Hast du gehört, die Akademie ist neu?"],["هوا برای پیاده‌روی عالی است.","Tolles Wetter zum Spazieren."]],
 shopping:[["خرید امروزم را انجام می‌دهم.","Ich erledige meinen Einkauf."],["سوپرمارکت شلوغ است.","Der Supermarkt ist voll."]],
 sitting:[["کمی استراحت می‌کنم.","Ich ruhe mich kurz aus."],["میدان جای قشنگی است.","Der Platz ist schön."]],
 running:[["عجله دارم، اتوبوس می‌رود!","Ich habe es eilig, der Bus fährt!"],["ببخشید، راه را باز کنید!","Entschuldigung, bitte Platz machen!"]],
 emergency:[["کمک! آنجا حادثه شده!","Hilfe! Dort ist etwas passiert!"],["لطفاً پلیس را خبر کنید!","Bitte rufen Sie die Polizei!"]]};
function npcLine(state,idx){
  var list=NPC_LINES[state]||NPC_LINES.idle;
  var i=((idx||0)%list.length+list.length)%list.length;
  return {fa:list[i][0],de:list[i][1]};
}
/* Sidewalk waypoint loops (never through buildings): each route stays on
   pavements beside the road grid. */
var NPC_ROUTES=[
 [[46,-1.6],[80,-1.6],[80,7.2],[46,7.2]],
 [[34,-19.6],[80,-19.6],[80,-12.4],[34,-12.4]],
 [[46,18.4],[80,18.4],[80,25.6],[46,25.6]],
 [[39.2,-24],[39.2,16],[46,16],[46,-24]],
 [[87.6,-24],[87.6,16],[80,16],[80,-24]],
 [[52,9.6],[72,9.6],[72,17.4],[52,17.4]]];
function npcStep(n,dt,ctx){
  ctx=ctx||{};dt=Math.max(0,Math.min(0.05,finiteOr(dt,0.016)));
  n.timer=(n.timer||0)-dt;
  var danger=ctx.danger&&Math.hypot(n.x-ctx.danger.x,n.z-ctx.danger.z)<9;
  if(danger&&n.state!=="emergency"){n.state="emergency";n.timer=3.5;}
  if(n.state==="emergency"){
    if(ctx.danger){var dx=n.x-ctx.danger.x,dz=n.z-ctx.danger.z,d=Math.hypot(dx,dz)||1;
      n.x+=dx/d*3.4*dt;n.z+=dz/d*3.4*dt;n.heading=Math.atan2(dx,dz);n.moving=true;}
    if(n.timer<=0){n.state="walking";n.timer=4;}
  }else if(n.state==="sitting"||n.state==="talking"||n.state==="idle"||n.state==="shopping"){
    n.moving=false;
    if(n.timer<=0){n.state=n.nextState||"walking";n.timer=5+((n.seed||0)%4);}
  }else{ /* walking / running: follow sidewalk waypoints */
    var wp=n.route&&n.route[n.wpi||0];
    if(wp){
      var wx=wp[0]-n.x,wz=wp[1]-n.z,wd=Math.hypot(wx,wz);
      if(wd<0.5){n.wpi=((n.wpi||0)+1)%n.route.length;
        if(n.pauseAt&&n.wpi===n.pauseAt){n.state=n.pauseState||"talking";n.timer=4;n.moving=false;}}
      else{var sp=n.state==="running"?3.6:(n.speed||1.25);
        /* separation: never overlap another citizen */
        var sx=0,sz=0;
        (ctx.others||[]).forEach(function(o){if(o===n)return;
          var ox=n.x-o.x,oz=n.z-o.z,od=Math.hypot(ox,oz);
          if(od>0.01&&od<0.85){sx+=ox/od*(0.85-od);sz+=oz/od*(0.85-od);}});
        n.x+=(wx/wd*sp+sx*1.6)*dt;n.z+=(wz/wd*sp+sz*1.6)*dt;
        n.heading=Math.atan2(wx,wz);n.moving=true;n.phase=(n.phase||0)+dt*sp*4.6;}
    }
  }
  n.x=Math.max(CITY_BOUNDS.minX+0.6,Math.min(CITY_BOUNDS.maxX-0.6,n.x));
  n.z=Math.max(CITY_BOUNDS.minZ+0.6,Math.min(CITY_BOUNDS.maxZ-0.6,n.z));
  return n;
}

/* Intelligent citizens: identity, personality, daily routine, memory of
   the officer, contextual dialogue, incident reactions and LOD.
   Deterministic roster (same people every visit), memory persisted in
   the city-RP save; attitudes change only through how the officer
   treats people — help builds trust, punching/weapon misuse destroys it. */
var CITIZEN_ROSTER=[
 {id:"lena",name:"Lena",fa:"لنا",jobFa:"پرستار بیمارستان",jobDe:"Krankenschwester",personality:"helpful",home:"houses",work:"hospital"},
 {id:"jonas",name:"Jonas",fa:"یوناس",jobFa:"راننده اتوبوس",jobDe:"Busfahrer",personality:"friendly",home:"apartments",work:"bus"},
 {id:"mia",name:"Mia",fa:"میا",jobFa:"فروشنده سوپرمارکت",jobDe:"Verkäuferin",personality:"friendly",home:"apartments",work:"supermarket"},
 {id:"paul",name:"Paul",fa:"پائول",jobFa:"آتش‌نشان",jobDe:"Feuerwehrmann",personality:"helpful",home:"houses",work:"fire"},
 {id:"sara",name:"Sara",fa:"سارا",jobFa:"دانشجوی آکادمی",jobDe:"Akademie-Studentin",personality:"curious",home:"apartments",work:"academy"},
 {id:"omar",name:"Omar",fa:"عمر",jobFa:"کارگر انبار",jobDe:"Lagerarbeiter",personality:"shy",home:"houses",work:"warehouse"},
 {id:"emma",name:"Emma",fa:"اما",jobFa:"باریستای کافه",jobDe:"Barista",personality:"friendly",home:"apartments",work:"cafe"},
 {id:"finn",name:"Finn",fa:"فین",jobFa:"مکانیک پارکینگ",jobDe:"Mechaniker",personality:"curious",home:"houses",work:"garage"},
 {id:"nora",name:"Nora",fa:"نورا",jobFa:"معلم",jobDe:"Lehrerin",personality:"helpful",home:"houses",work:"academy"},
 {id:"leo",name:"Leo",fa:"لئو",jobFa:"راننده تاکسی",jobDe:"Taxifahrer",personality:"friendly",home:"apartments",work:"taxi"},
 {id:"anna",name:"Anna",fa:"آنا",jobFa:"پزشک",jobDe:"Ärztin",personality:"helpful",home:"houses",work:"hospital"},
 {id:"max",name:"Max",fa:"ماکس",jobFa:"نگهبان مرکز خرید",jobDe:"Sicherheitskraft",personality:"nervous",home:"apartments",work:"mall"},
 {id:"lisa",name:"Lisa",fa:"لیزا",jobFa:"آشپز رستوران",jobDe:"Köchin",personality:"friendly",home:"houses",work:"restaurant"},
 {id:"tim",name:"Tim",fa:"تیم",jobFa:"کارمند لجستیک",jobDe:"Logistiker",personality:"shy",home:"apartments",work:"logistics"},
 {id:"julia",name:"Julia",fa:"یولیا",jobFa:"پلیس محلی",jobDe:"Polizistin",personality:"helpful",home:"houses",work:"police"},
 {id:"ben",name:"Ben",fa:"بن",jobFa:"دانش‌آموز",jobDe:"Schüler",personality:"curious",home:"houses",work:"park"},
 {id:"hanna",name:"Hanna",fa:"هانا",jobFa:"بازنشسته",jobDe:"Rentnerin",personality:"friendly",home:"apartments",work:"plaza"},
 {id:"david",name:"David",fa:"داوید",jobFa:"کارگر کارخانه",jobDe:"Fabrikarbeiter",personality:"nervous",home:"houses",work:"factory"},
 {id:"sofia",name:"Sofia",fa:"سوفیا",jobFa:"فروشنده فروشگاه",jobDe:"Verkäuferin",personality:"curious",home:"apartments",work:"shops"},
 {id:"noah",name:"Noah",fa:"نوح",jobFa:"پیک دوچرخه",jobDe:"Fahrradkurier",personality:"friendly",home:"apartments",work:"gas"},
 {id:"marie",name:"Marie",fa:"ماری",jobFa:"مربی مهدکودک",jobDe:"Erzieherin",personality:"helpful",home:"houses",work:"park"},
 {id:"elias",name:"Elias",fa:"الیاس",jobFa:"نگهبان دفتر امنیت",jobDe:"Sicherheitskraft",personality:"shy",home:"apartments",work:"security-hq"},
 {id:"maryam",name:"Maryam",fa:"مریم",jobFa:"مددکار اجتماعی",jobDe:"Sozialarbeiterin",personality:"helpful",home:"houses",work:"plaza"},
 {id:"reza",name:"Reza",fa:"رضا",jobFa:"تکنسین برق",jobDe:"Elektriker",personality:"curious",home:"apartments",work:"factory"},
 {id:"fatima",name:"Fatima",fa:"فاطمه",jobFa:"داروساز",jobDe:"Apothekerin",personality:"helpful",home:"houses",work:"hospital"},
 {id:"ali",name:"Ali",fa:"علی",jobFa:"راننده تاکسی",jobDe:"Taxifahrer",personality:"friendly",home:"apartments",work:"taxi"},
 {id:"zahra",name:"Zahra",fa:"زهرا",jobFa:"معلم زبان",jobDe:"Sprachlehrerin",personality:"helpful",home:"apartments",work:"academy"},
 {id:"hassan",name:"Hassan",fa:"حسن",jobFa:"نگهبان انبار",jobDe:"Lagerwache",personality:"shy",home:"houses",work:"warehouse"},
 {id:"leila",name:"Leila",fa:"لیلا",jobFa:"خبرنگار",jobDe:"Journalistin",personality:"curious",home:"apartments",work:"plaza"},
 {id:"karim",name:"Karim",fa:"کریم",jobFa:"آشپز",jobDe:"Koch",personality:"friendly",home:"houses",work:"restaurant"},
 {id:"yasmin",name:"Yasmin",fa:"یاسمین",jobFa:"طراح گرافیک",jobDe:"Grafikerin",personality:"curious",home:"apartments",work:"shops"},
 {id:"ibrahim",name:"Ibrahim",fa:"ابراهیم",jobFa:"تعمیرکار خودرو",jobDe:"Kfz-Mechaniker",personality:"helpful",home:"houses",work:"garage"},
 {id:"ayse",name:"Ayşe",fa:"عایشه",jobFa:"فروشنده",jobDe:"Verkäuferin",personality:"friendly",home:"apartments",work:"supermarket"},
 {id:"emre",name:"Emre",fa:"امره",jobFa:"پیک",jobDe:"Kurier",personality:"friendly",home:"apartments",work:"logistics"},
 {id:"zeynep",name:"Zeynep",fa:"زینب",jobFa:"دانشجوی پزشکی",jobDe:"Medizinstudentin",personality:"curious",home:"houses",work:"hospital"},
 {id:"mehmet",name:"Mehmet",fa:"محمد",jobFa:"راننده اتوبوس",jobDe:"Busfahrer",personality:"friendly",home:"houses",work:"bus"},
 {id:"elif",name:"Elif",fa:"الیف",jobFa:"مربی ورزش",jobDe:"Sporttrainerin",personality:"helpful",home:"apartments",work:"park"},
 {id:"ivan",name:"Ivan",fa:"ایوان",jobFa:"کارگر ساختمان",jobDe:"Bauarbeiter",personality:"shy",home:"houses",work:"factory"},
 {id:"olga",name:"Olga",fa:"اولگا",jobFa:"پرستار",jobDe:"Krankenschwester",personality:"helpful",home:"apartments",work:"hospital"},
 {id:"piotr",name:"Piotr",fa:"پیوتر",jobFa:"راننده کامیون",jobDe:"Lkw-Fahrer",personality:"shy",home:"houses",work:"logistics"},
 {id:"katarzyna",name:"Katarzyna",fa:"کاتارزینا",jobFa:"حسابدار",jobDe:"Buchhalterin",personality:"curious",home:"houses",work:"mall"},
 {id:"linh",name:"Linh",fa:"لین",jobFa:"فروشنده گل",jobDe:"Blumenhändlerin",personality:"friendly",home:"apartments",work:"shops"},
 {id:"priya",name:"Priya",fa:"پریا",jobFa:"مهندس نرم‌افزار",jobDe:"Softwareingenieurin",personality:"curious",home:"apartments",work:"academy"},
 {id:"amara",name:"Amara",fa:"آمارا",jobFa:"مددکار اجتماعی",jobDe:"Sozialarbeiterin",personality:"helpful",home:"houses",work:"plaza"},
 {id:"mateo",name:"Mateo",fa:"ماتئو",jobFa:"موسیقی‌دان",jobDe:"Musiker",personality:"friendly",home:"apartments",work:"plaza"},
 {id:"lucia",name:"Lucia",fa:"لوچیا",jobFa:"باریستا",jobDe:"Barista",personality:"friendly",home:"houses",work:"cafe"},
 {id:"hans",name:"Hans",fa:"هانس",jobFa:"بازنشسته",jobDe:"Rentner",personality:"friendly",home:"houses",work:"park"},
 {id:"greta",name:"Greta",fa:"گرتا",jobFa:"کتابدار",jobDe:"Bibliothekarin",personality:"shy",home:"apartments",work:"academy"}];

/* v131: 48 named citizens (was 22). Female set is the single source for
   3D + 2D silhouettes; spawns are spread along sidewalk route segments
   (not stacked on waypoints) and far citizens are culled from drawing
   so the bigger crowd stays phone-friendly. */
var CITIZEN_FEMALE125=["lena","mia","sara","emma","nora","anna","lisa","julia",
 "hanna","sofia","marie","maryam","fatima","zahra","leila","yasmin","ayse",
 "zeynep","elif","olga","katarzyna","linh","priya","amara","lucia","greta"];
function citizenIsFemale125(id){return CITIZEN_FEMALE125.indexOf(id)>=0;}
function citizenSpawn125(index){
  var i=Math.max(0,Math.floor(finiteOr(index,0)));
  var route=NPC_ROUTES[i%NPC_ROUTES.length];
  var seg=Math.floor(i/NPC_ROUTES.length)%route.length;
  var a=route[seg],b=route[(seg+1)%route.length];
  var t=0.08+(((i*29)%83)/83)*0.84; /* deterministic spread along segment */
  return {x:a[0]+(b[0]-a[0])*t,z:a[1]+(b[1]-a[1])*t,route:route,
    wpi:(seg+1)%route.length};
}
var CITIZEN_CULL125=78; /* metres: beyond this, do not draw the citizen */

/* ===== v126 Goldstadt families: marriage, children, population growth,
   citizen ID registry, Rathaus (Standesamt) + church ceremonies with
   Father Matthias, citizen ageing. Pure + deterministic + testable.
   Fictional citizens only; registry/ceremony documents are simulation. */
var OFFICER_HOME127={fa:"ویلای افسر",de:"Officer Villa",icon:"✨🏠",labelFa:"ویلای افسر · Officer Villa",labelDe:"Officer Villa · ویلای افسر"};
var GOLDEN_HOUSE126=OFFICER_HOME127; /* v131 compatibility alias: player home */
var PRIEST126={id:"father-matthias",name:"Father Matthias",fa:"پدر ماتیاس",
 de:"Pfarrer Matthias",roleFa:"کشیش کلیسای شهر طلا",roleDe:"Pfarrer der Goldstadt-Kirche",
 clothingFa:"ردای مشکی کشیشی (Talar)، یقهٔ سفید (Kollar)، استولای طلایی-سفید (Stola) و صلیب",
 clothingDe:"Schwarzer Talar, weißes Kollar, gold-weiße Stola und Kreuz",
 clothing:{cassock:"#14141a",collar:"#ffffff",stole:"#c9a227",cross:"#f5d76e"}};
var CEREMONY_VENUES126={
 rathaus:{id:"rathaus",icon:"🏛️💍",fa:"شهرداری · دفتر ثبت ازدواج",de:"Rathaus · Standesamt",
  officiantFa:"خانم وبر، مأمور ثبت احوال",officiantDe:"Frau Weber, Standesbeamtin",
  noteFa:"در آلمان ازدواج قانونی در دفتر ثبت ازدواج (Standesamt) ثبت می‌شود.",
  noteDe:"In Deutschland wird die Ehe rechtlich im Standesamt geschlossen."},
 kirche:{id:"kirche",icon:"⛪💍",fa:"کلیسای شهر طلا",de:"Goldstadt-Kirche",
  officiantFa:"پدر ماتیاس با ردای مشکی، یقهٔ سفید، استولای طلایی و صلیب",
  officiantDe:"Pfarrer Matthias in schwarzem Talar, weißem Kollar, goldener Stola und Kreuz",
  noteFa:"مراسم کلیسا جشن و برکت ازدواج است؛ ثبت قانونی قبلاً در Standesamt انجام می‌شود.",
  noteDe:"Die kirchliche Trauung ist Feier und Segen; die rechtliche Eheschließung erfolgt vorher im Standesamt."}};
/* base ages + surnames aligned with CITIZEN_ROSTER order (fictional) */
var CITIZEN_AGES126=[34,41,29,38,24,33,31,36,45,39,42,35,30,28,37,40,68,44,27,26,32,34,38,43,36,41,29,39,33,37,31,45,30,34,26,44,28,47,35,52,39,27,31,36,25,29,71,66];
var CITIZEN_SURNAMES126=["Weber","Klein","Hoffmann","Schmidt","Yilmaz","Haddad","Fischer","Wagner","Becker","Rossi","Müller","Schneider","Koch","Richter","Neumann","Schwarz","Zimmermann","Kruger","Moreau","Larsen","Dubois","Vogel","Ahmadi","Karimi","Hosseini","Rahimi","Mohammadi","Azizi","Naderi","Sharifi","Ebrahimi","Jafari","Kaya","Demir","Sahin","Celik","Arslan","Petrov","Ivanova","Kowalski","Nowak","Nguyen","Sharma","Diallo","Garcia","Fernandez","Braun","Wolf"];
var FAMILY_CAPS126={children:36,population:96,perFamily:3};
var CHILD_NAMES126=[["Liam","لیام",0],["Mila","میلا",1],["Elias","الیاس",0],["Lina","لینا",1],["Noah","نوح",0],["Emilia","امیلیا",1],["Finn","فین",0],["Mia","میا",1],["Leo","لئو",0],["Hannah","هانا",1],["Arman","آرمان",0],["Nika","نیکا",1],["Dario","داریو",0],["Sara","سارا",1],["Kian","کیان",0],["Yasaman","یاسمن",1],["Emre","امره",0],["Elif","الیف",1],["Mateo","ماتئو",0],["Lucia","لوچیا",1],["Ivan","ایوان",0],["Olga","اولگا",1]];
function citizenById126(id){for(var i=0;i<CITIZEN_ROSTER.length;i++)
  if(CITIZEN_ROSTER[i].id===id)return CITIZEN_ROSTER[i];return null;}
function citizenIndex126(id){for(var i=0;i<CITIZEN_ROSTER.length;i++)
  if(CITIZEN_ROSTER[i].id===id)return i;return -1;}
function citizenBaseAge126(id){var i=citizenIndex126(id);
  return i>=0?CITIZEN_AGES126[i]:30;}
/* citizens age: 30 city days = 1 year (city day = 10 real minutes) */
function citizenAge126(state,id){
  var days=state?Math.max(0,finiteOr(state.day,0)):0;
  return citizenBaseAge126(id)+Math.floor(days/30);}
function childAge126(state,child){
  var days=state?Math.max(0,finiteOr(state.day,0)):0;
  return Math.max(0,finiteOr(child&&child.ageYears,0)+
    Math.max(0,days-finiteOr(child&&child.bornDay,0))/30);}
function childStage126(age){age=finiteOr(age,0);
  if(age<1)return {id:"baby",fa:"نوزاد",de:"Baby"};
  if(age<4)return {id:"toddler",fa:"کودک نوپا",de:"Kleinkind"};
  if(age<7)return {id:"kindergarten",fa:"مهدکودک",de:"Kindergartenkind"};
  if(age<13)return {id:"school",fa:"دانش‌آموز",de:"Schulkind"};
  if(age<18)return {id:"teen",fa:"نوجوان",de:"Jugendliche/r"};
  return {id:"adult",fa:"بزرگسال",de:"Erwachsene/r"};}
function childScale126(age){age=Math.max(0,finiteOr(age,0));
  return Math.max(0.34,Math.min(0.92,0.34+age*0.045));}
var INITIAL_FAMILIES126=[
 ["lena","paul",[["Mila","میلا",1,6],["Liam","لیام",0,3]]],
 ["mia","finn",[["Lina","لینا",1,4]]],
 ["sara","omar",[]],
 ["emma","leo",[["Noah","نوح",0,5]]],
 ["nora","david",[["Emilia","امیلیا",1,8],["Finn","فین",0,5]]],
 ["anna","max",[]],
 ["lisa","tim",[["Hannah","هانا",1,2]]],
 ["julia","elias",[]],
 ["sofia","noah",[["Leo","لئو",0,1]]],
 ["marie","mateo",[["Lucia","لوچیا",1,7]]],
 ["maryam","reza",[["Arman","آرمان",0,9],["Nika","نیکا",1,6]]],
 ["fatima","ali",[["Kian","کیان",0,4]]],
 ["zahra","hassan",[]],
 ["leila","karim",[["Yasaman","یاسمن",1,3]]],
 ["yasmin","ibrahim",[]],
 ["ayse","emre",[["Elif","الیف",1,2]]]];
function ceremonyRecord126(state,partners,venue,day){
  var v=CEREMONY_VENUES126[venue]||CEREMONY_VENUES126.rathaus;
  return {id:"cer-"+partners.join("-")+"-"+day,partners:partners.slice(),
   venue:v.id,day:day,officiantFa:v.officiantFa,officiantDe:v.officiantDe,
   priest:venue==="kirche"?PRIEST126.name:null,
   clothingFa:venue==="kirche"?PRIEST126.clothingFa:null,
   clothingDe:venue==="kirche"?PRIEST126.clothingDe:null};}
function familyDefault126(){
  var childSeq=0,families=INITIAL_FAMILIES126.map(function(f,fi){
    return {id:"fam-"+f[0]+"-"+f[1],partners:[f[0],f[1]],
     marriedDay:-((fi%9)+1)*37,home:(citizenById126(f[0])||{}).home||"houses",
     venue:fi%2?"kirche":"rathaus",
     children:f[2].map(function(c){childSeq++;
       return {id:"child-"+childSeq,name:c[0],fa:c[1],female:!!c[2],
        ageYears:c[3],bornDay:-Math.round(c[3]*30),parents:[f[0],f[1]]};})};});
  var st={version:1,day:0,lastDate:"",families:families,events:[],ceremonies:[],
   births:0,marriages:families.length,childSeq:childSeq,birthCursor:0};
  families.forEach(function(f){
    st.ceremonies.push(ceremonyRecord126(st,f.partners,f.venue,f.marriedDay));});
  return st;}
function sanitizeFamily126(raw){
  var base=familyDefault126();
  if(!raw||typeof raw!=="object"||!Array.isArray(raw.families)||!raw.families.length)
    return base;
  var seen={},families=[],childSeq=0;
  raw.families.forEach(function(f){
    if(!f||!Array.isArray(f.partners)||f.partners.length!==2)return;
    var a=f.partners[0],b=f.partners[1];
    if(!citizenById126(a)||!citizenById126(b)||a===b||seen[a]||seen[b])return;
    seen[a]=1;seen[b]=1;
    var children=[];
    (Array.isArray(f.children)?f.children:[]).slice(0,FAMILY_CAPS126.perFamily)
     .forEach(function(c){
      if(!c||typeof c.name!=="string"||!c.name)return;childSeq++;
      children.push({id:String(c.id||("child-"+childSeq)),name:c.name.slice(0,30),
       fa:String(c.fa||c.name).slice(0,30),female:!!c.female,
       ageYears:Math.max(0,Math.min(25,finiteOr(c.ageYears,0))),
       bornDay:finiteOr(c.bornDay,0),parents:[a,b]});});
    families.push({id:String(f.id||("fam-"+a+"-"+b)),partners:[a,b],
     marriedDay:finiteOr(f.marriedDay,0),
     home:String(f.home||(citizenById126(a)||{}).home||"houses"),
     venue:f.venue==="kirche"?"kirche":"rathaus",children:children});});
  if(!families.length)return base;
  var st={version:1,day:Math.max(0,Math.floor(finiteOr(raw.day,0))),
   lastDate:typeof raw.lastDate==="string"?raw.lastDate:"",
   families:families,
   events:(Array.isArray(raw.events)?raw.events:[]).slice(-40),
   ceremonies:(Array.isArray(raw.ceremonies)?raw.ceremonies:[]).slice(-60),
   births:Math.max(0,Math.floor(finiteOr(raw.births,0))),
   marriages:Math.max(families.length,Math.floor(finiteOr(raw.marriages,families.length))),
   childSeq:Math.max(childSeq,Math.floor(finiteOr(raw.childSeq,childSeq))),
   birthCursor:Math.max(0,Math.floor(finiteOr(raw.birthCursor,0)))};
  if(!st.ceremonies.length)families.forEach(function(f){
    st.ceremonies.push(ceremonyRecord126(st,f.partners,f.venue,f.marriedDay));});
  return st;}
function familyOf126(state,id){
  if(!state)return null;
  for(var i=0;i<state.families.length;i++)
    if(state.families[i].partners.indexOf(id)>=0)return state.families[i];
  return null;}
function spouseOf126(state,id){var f=familyOf126(state,id);
  if(!f)return null;
  return citizenById126(f.partners[0]===id?f.partners[1]:f.partners[0]);}
function childrenOf126(state,id){var f=familyOf126(state,id);
  return f?f.children:[];}
function populationStats126(state){
  state=sanitizeFamily126(state);
  var children=state.families.reduce(function(a,f){return a+f.children.length;},0);
  var married=state.families.length*2;
  return {adults:CITIZEN_ROSTER.length,children:children,
   population:CITIZEN_ROSTER.length+children,families:state.families.length,
   married:married,singles:CITIZEN_ROSTER.length-married,
   births:state.births,marriages:state.marriages,day:state.day,
   ceremonies:state.ceremonies.length,
   growth:children+Math.max(0,state.families.length-INITIAL_FAMILIES126.length)*0};}
function eligibleSingles126(state){
  var married={};state.families.forEach(function(f){
    married[f.partners[0]]=1;married[f.partners[1]]=1;});
  return CITIZEN_ROSTER.filter(function(c){
    if(married[c.id])return false;
    var age=citizenAge126(state,c.id);
    return age>=21&&age<=55;});}
function nextCouple126(state){
  var singles=eligibleSingles126(state);
  var women=singles.filter(function(c){return citizenIsFemale125(c.id);});
  var men=singles.filter(function(c){return !citizenIsFemale125(c.id);});
  if(!women.length||!men.length)return null;
  return [women[0].id,men[0].id];}
function marry126(state,a,b,venue){
  state=sanitizeFamily126(state);
  if(!citizenById126(a)||!citizenById126(b)||a===b)return null;
  if(familyOf126(state,a)||familyOf126(state,b))return null;
  if(citizenAge126(state,a)<18||citizenAge126(state,b)<18)return null;
  venue=venue==="kirche"?"kirche":"rathaus";
  var fam={id:"fam-"+a+"-"+b,partners:[a,b],marriedDay:state.day,
   home:(citizenById126(a)||{}).home||"houses",venue:venue,children:[]};
  state.families.push(fam);state.marriages++;
  var cer=ceremonyRecord126(state,[a,b],venue,state.day);
  state.ceremonies.push(cer);
  var A=citizenById126(a),B=citizenById126(b),v=CEREMONY_VENUES126[venue];
  state.events.push({day:state.day,kind:"marriage",venue:venue,
   fa:"💍 ازدواج "+A.fa+" و "+B.fa+" در "+v.fa+" با "+v.officiantFa,
   de:"💍 Hochzeit von "+A.name+" und "+B.name+" im "+v.de+" mit "+v.officiantDe});
  state.events=state.events.slice(-40);
  return {state:state,family:fam,ceremony:cer};}
function birth126(state){
  var stats=populationStats126(state);
  if(stats.children>=FAMILY_CAPS126.children||
     stats.population>=FAMILY_CAPS126.population)return null;
  var eligible=state.families.filter(function(f){
    return f.children.length<FAMILY_CAPS126.perFamily&&
      state.day-f.marriedDay>=3;});
  if(!eligible.length)return null;
  var fam=eligible[state.birthCursor%eligible.length];state.birthCursor++;
  var used={};state.families.forEach(function(f){f.children.forEach(function(c){
    used[c.name]=1;});});
  var pick=null;
  for(var i=0;i<CHILD_NAMES126.length;i++){
    var cand=CHILD_NAMES126[(state.childSeq+i)%CHILD_NAMES126.length];
    if(!used[cand[0]]){pick=cand;break;}}
  if(!pick)pick=CHILD_NAMES126[state.childSeq%CHILD_NAMES126.length];
  state.childSeq++;
  var child={id:"child-"+state.childSeq,name:pick[0],fa:pick[1],
   female:!!pick[2],ageYears:0,bornDay:state.day,parents:fam.partners.slice()};
  fam.children.push(child);state.births++;
  var A=citizenById126(fam.partners[0]),B=citizenById126(fam.partners[1]);
  state.events.push({day:state.day,kind:"birth",
   fa:"👶 تولد "+child.fa+"، فرزند "+A.fa+" و "+B.fa+"؛ جمعیت شهر طلا بیشتر شد",
   de:"👶 Geburt von "+child.name+", Kind von "+A.name+" und "+B.name+"; Goldstadt wächst"});
  state.events=state.events.slice(-40);
  return child;}
function advanceFamilies126(state,days){
  state=sanitizeFamily126(state);
  days=Math.max(0,Math.min(365,Math.floor(finiteOr(days,0))));
  var newEvents=[];
  for(var d=0;d<days;d++){
    state.day++;
    if(state.day%7===0){
      var couple=nextCouple126(state);
      if(couple){
        var venue=state.marriages%2?"kirche":"rathaus";
        var before=state.events.length;
        var res=marry126(state,couple[0],couple[1],venue);
        if(res){state=res.state;
          newEvents.push(state.events[state.events.length-1]);}}}
    if(state.day%3===0){
      var child=birth126(state);
      if(child)newEvents.push(state.events[state.events.length-1]);}
  }
  return {state:state,events:newEvents,stats:populationStats126(state)};}
function familySummary126(state,id){
  var c=citizenById126(id);if(!c)return null;
  var spouse=spouseOf126(state,id),kids=childrenOf126(state,id);
  var age=citizenAge126(state,id);
  if(!spouse)return {married:false,age:age,
    fa:c.fa+"، "+age+" ساله، مجرد",de:c.name+", "+age+" Jahre, ledig"};
  return {married:true,age:age,spouse:spouse,children:kids,
   fa:c.fa+"، "+age+" ساله، همسر "+spouse.fa+
     (kids.length?"، "+kids.length+" فرزند: "+kids.map(function(k){
       return k.fa+" ("+Math.floor(childAge126(state,k))+" ساله)";}).join("، "):"، بدون فرزند"),
   de:c.name+", "+age+" Jahre, verheiratet mit "+spouse.name+
     (kids.length?", "+kids.length+" Kind(er): "+kids.map(function(k){
       return k.name+" ("+Math.floor(childAge126(state,k))+")";}).join(", "):", keine Kinder")};}
/* Citizen ID registry (Einwohnermeldeamt simulation): every adult and
   child has a fictional Goldstadt ID record. No real personal data. */
function registryEntry126(state,id){
  state=sanitizeFamily126(state);
  var i=citizenIndex126(id);
  if(i>=0){
    var c=CITIZEN_ROSTER[i],age=citizenAge126(state,id);
    var spouse=spouseOf126(state,id),kids=childrenOf126(state,id);
    var streets=["Goldstraße","Rathausplatz","Kirchstraße","Parkweg","Bahnhofstraße","Marktplatz"];
    return {idNumber:"GOLD-"+String(i+1).padStart(4,"0"),kind:"adult",
     fullName:c.name+" "+CITIZEN_SURNAMES126[i],fa:c.fa,name:c.name,
     surname:CITIZEN_SURNAMES126[i],age:age,birthYear:2026-age,
     female:citizenIsFemale125(id),jobFa:c.jobFa,jobDe:c.jobDe,
     home:c.home,address:streets[i%streets.length]+" "+(3+(i*7)%48)+", Goldstadt",
     maritalFa:spouse?"متأهل":"مجرد",maritalDe:spouse?"verheiratet":"ledig",
     spouse:spouse?spouse.name+" "+CITIZEN_SURNAMES126[citizenIndex126(spouse.id)]:null,
     spouseFa:spouse?spouse.fa:null,children:kids.length,
     statusFa:"ثبت‌شده در شهرداری شهر طلا",statusDe:"Im Rathaus Goldstadt registriert",
     simulation:true};}
  for(var fi=0;fi<state.families.length;fi++){
    var fam=state.families[fi];
    for(var ci=0;ci<fam.children.length;ci++){
      var k=fam.children[ci];
      if(k.id===id){
        var age2=childAge126(state,k),stage=childStage126(age2);
        var p0=citizenById126(k.parents[0]),p1=citizenById126(k.parents[1]);
        return {idNumber:"GOLD-K"+String(ci+1+fi*3).padStart(3,"0"),kind:"child",
         fullName:k.name+" "+CITIZEN_SURNAMES126[citizenIndex126(k.parents[1])],
         fa:k.fa,name:k.name,age:Math.floor(age2),ageExact:Math.round(age2*10)/10,
         birthYear:2026-Math.floor(age2),female:k.female,
         stageFa:stage.fa,stageDe:stage.de,
         parents:[p0?p0.name:k.parents[0],p1?p1.name:k.parents[1]],
         parentsFa:[p0?p0.fa:"",p1?p1.fa:""],
         maritalFa:"کودک",maritalDe:"Kind",children:0,
         statusFa:"ثبت تولد در شهرداری شهر طلا",
         statusDe:"Geburt im Rathaus Goldstadt registriert",simulation:true};}}}
  return null;}
function registry126(state){
  state=sanitizeFamily126(state);
  var out=CITIZEN_ROSTER.map(function(c){return registryEntry126(state,c.id);});
  state.families.forEach(function(f){f.children.forEach(function(k){
    out.push(registryEntry126(state,k.id));});});
  return out;}
function ceremonyText126(state,ceremony){
  var A=citizenById126(ceremony.partners[0]),B=citizenById126(ceremony.partners[1]);
  var v=CEREMONY_VENUES126[ceremony.venue]||CEREMONY_VENUES126.rathaus;
  return ["SIMULATION / شبیه‌سازی — سند رسمی نیست · KEIN amtliches Dokument",
   v.icon+" "+v.de+" · "+v.fa,
   "Brautpaar / زوج: "+A.name+" ("+citizenAge126(state,A.id)+") & "+
     B.name+" ("+citizenAge126(state,B.id)+")",
   "Officiant / برگزارکننده: "+v.officiantDe+" · "+v.officiantFa,
   ceremony.venue==="kirche"?("Kleidung / لباس کشیش: "+PRIEST126.clothingDe+" · "+PRIEST126.clothingFa):"",
   "Ablauf / مراحل: Ausweisprüfung im Melderegister → Ja-Wort → Ringe → Eintrag ins Register → Urkunde (Simulation)",
   "مراحل: بررسی کارت شناسایی در ثبت احوال ← گفتن «بله» ← حلقه‌ها ← ثبت در دفتر ← سند شبیه‌سازی",
   v.noteDe+" "+v.noteFa].filter(Boolean).join("\n");}
/* City day = 10 real minutes: 1440 game minutes / 600 real seconds. */
var CITY_DAY_REAL_SECONDS126=600;
var CITY_MINUTES_PER_REAL_SECOND126=1440/CITY_DAY_REAL_SECONDS126;
function cityClockStep126(minutes,dtRealSeconds){
  var total=finiteOr(minutes,600)+
    Math.max(0,finiteOr(dtRealSeconds,0))*CITY_MINUTES_PER_REAL_SECOND126;
  return {minutes:((total%1440)+1440)%1440,
   daysPassed:Math.floor(total/1440)};}
/* Traffic lights: east-west green while north-south red, and reverse.
   Cars stop at the stop line, never creep through red. */
function trafficLightFor126(t,axis,phase){
  var cycle=((finiteOr(t,0)+finiteOr(phase,0))%24+24)%24;
  var ewGreen=cycle<10,ewYellow=cycle>=10&&cycle<12;
  var nsGreen=cycle>=12&&cycle<22,nsYellow=cycle>=22;
  if(axis==="ns")return nsGreen?"green":(nsYellow?"yellow":"red");
  return ewGreen?"green":(ewYellow?"yellow":"red");}

var PERSONALITY_FA={friendly:"دوستانه",helpful:"کمک‌کننده",curious:"کنجکاو",shy:"خجالتی",nervous:"مضطرب"};
function citizenRoutine(c,minutes){
  var m=((finiteOr(minutes,600)%1440)+1440)%1440;
  if(m<420)return {place:c.home,state:"idle",labelFa:"خانه · استراحت",labelDe:"Zuhause"};
  if(m<540)return {place:c.work,state:"walking",labelFa:"در راه محل کار",labelDe:"Auf dem Weg zur Arbeit"};
  if(m<720)return {place:c.work,state:c.work==="supermarket"||c.work==="shops"?"shopping":"talking",labelFa:"محل کار",labelDe:"Bei der Arbeit"};
  if(m<840)return {place:m<780?"cafe":"restaurant",state:"sitting",labelFa:"ناهار و استراحت",labelDe:"Mittagspause"};
  if(m<1020)return {place:c.work,state:"walking",labelFa:"کار و گشت محله",labelDe:"Arbeit im Viertel"};
  if(m<1140)return {place:"supermarket",state:"shopping",labelFa:"خرید عصر",labelDe:"Abendeinkauf"};
  if(m<1260)return {place:"plaza",state:"talking",labelFa:"میدان و پارک با دوستان",labelDe:"Platz und Park mit Freunden"};
  return {place:c.home,state:"idle",labelFa:"برگشت خانه",labelDe:"Nach Hause"};
}
function citizenMemory(mem,id){
  mem=mem||{};var m=mem[id]||{};
  return {met:Math.max(0,Math.round(finiteOr(m.met,0))),
    helped:Math.max(0,Math.round(finiteOr(m.helped,0))),
    hurt:Math.max(0,Math.round(finiteOr(m.hurt,0))),
    attitude:Math.max(-100,Math.min(100,finiteOr(m.attitude,0))),
    lastTopic:typeof m.lastTopic==="string"?m.lastTopic:""};
}
function citizenRemember(mem,id,event,topic){
  mem=mem||{};var m=citizenMemory(mem,id);
  if(event==="talk"){m.met++;m.attitude=Math.min(100,m.attitude+2);}
  else if(event==="help"){m.met++;m.helped++;m.attitude=Math.min(100,m.attitude+12);}
  else if(event==="hurt"){m.hurt++;m.attitude=Math.max(-100,m.attitude-35);}
  else if(event==="scare"){m.attitude=Math.max(-100,m.attitude-10);}
  if(topic)m.lastTopic=topic;
  mem[id]=m;return mem;
}
function citizenDialogue(c,ctx){
  ctx=ctx||{};var mem=citizenMemory(ctx.memory,c.id);
  var routine=citizenRoutine(c,ctx.minutes);
  var greet=mem.met===0
    ?{fa:"سلام افسر، من "+c.fa+" هستم، "+c.jobFa+".",de:"Hallo, ich bin "+c.name+", "+c.jobDe+"."}
    :{fa:"سلام دوباره افسر! من "+c.fa+"ام؛ "+(mem.helped?"ممنون که قبلاً کمکم کردی.":"خوشحالم دوباره می‌بینمت."),
      de:"Hallo wieder! Ich bin "+c.name+(mem.helped?"; danke für deine Hilfe neulich.":". Schön, dich zu sehen.")};
  var body;
  if(ctx.wanted>0)body={fa:"پلیس دنبالت است؛ لطفاً آرام باش و تسلیم شو تا کسی آسیب نبیند.",
    de:"Die Polizei sucht dich; bitte ruhig bleiben und ergeben, damit niemand verletzt wird."};
  else if(mem.attitude<=-20)body={fa:"از رفتار قبلی‌ات ناراحتم؛ لطفاً فاصله‌ات را نگه دار.",
    de:"Ich bin wegen deines Verhaltens verärgert; bitte Abstand halten."};
  else if(ctx.weather==="rain")body={fa:"باران شدیدی است؛ مراقب لغزندگی خیابان باش.",
    de:"Starker Regen; Vorsicht, die Straße ist rutschig."};
  else if(ctx.state==="emergency")body={fa:"کمک! آنجا حادثه شده، لطفاً سریع بررسی کن!",
    de:"Hilfe! Dort ist etwas passiert, bitte schnell prüfen!"};
  else if(c.personality==="curious")body={fa:"شنیدم در آکادمی Fachkraft آموزش می‌بینی؛ §127 را برایم توضیح می‌دهی؟",
    de:"Du lernst an der Fachkraft-Akademie; erklärst du mir §127?"};
  else if(c.personality==="helpful")body={fa:"اگر جایی کمک لازم داشتی بگو؛ محله را خوب می‌شناسم.",
    de:"Wenn du Hilfe brauchst, sag Bescheid; ich kenne das Viertel gut."};
  else if(c.personality==="shy")body={fa:"ببخشید… فقط می‌خواستم رد شوم. روز خوبی داشته باشی.",
    de:"Entschuldigung… ich wollte nur vorbei. Schönen Tag!"};
  else if(c.personality==="nervous")body={fa:"امیدوارم امروز حادثه‌ای نباشد؛ حضورت آرامم می‌کند.",
    de:"Hoffentlich passiert heute nichts; deine Anwesenheit beruhigt mich."};
  else body={fa:"روز خوبی است؛ الان "+routine.labelFa+".",de:"Schöner Tag; gerade: "+routine.labelDe+"."};
  var tip=mem.attitude>=25
    ?{fa:"یک نکته: خروجی اضطراری مرکز خرید گاهی با جعبه بسته می‌شود؛ چک کن.",
      de:"Tipp: Der Notausgang am Einkaufszentrum ist manchmal mit Kisten blockiert; bitte prüfen."}
    :{fa:"اگر سؤالی داری بپرس.",de:"Frag mich gern, wenn du etwas brauchst."};
  return {greet:greet,body:body,tip:tip,routine:routine,memory:mem,
    personalityFa:PERSONALITY_FA[c.personality]||c.personality};
}
function citizenReact(c,event,ctx){
  ctx=ctx||{};var mem=citizenMemory(ctx.memory,c.id);
  if(event==="weapon"||event==="punch"||event==="police-chase")
    return {action:c.personality==="helpful"?"call-police":"flee",state:"emergency",
      fa:c.fa+": «کمک! پلیس را خبر کنید!» و از خطر دور می‌شود.",
      de:c.name+": „Hilfe! Polizei rufen!“ und entfernt sich von der Gefahr."};
  if(event==="accident"||event==="medical")
    return {action:c.personality==="helpful"||c.personality==="friendly"?"help":"watch",state:"talking",
      fa:c.fa+(c.personality==="helpful"?" کنار مصدوم می‌ماند و 112 را می‌گیرد.":" از فاصله امن نگاه می‌کند."),
      de:c.name+(c.personality==="helpful"?" bleibt beim Verletzten und ruft 112.":" schaut aus sicherem Abstand zu.")};
  if(event==="mission-done")
    return {action:"thank",state:"talking",
      fa:c.fa+": «آفرین افسر، محله با شما امن‌تر است!»",
      de:c.name+": „Gut gemacht, das Viertel ist mit Ihnen sicherer!“"};
  if(event==="greet")
    return {action:mem.attitude<=-20?"avoid":"talk",state:"talking",
      fa:c.fa+(mem.attitude<=-20?" با ناراحتی دور می‌شود.":" با لبخند جواب سلام می‌دهد."),
      de:c.name+(mem.attitude<=-20?" geht verärgert weg.":" antwortet freundlich.")};
  return {action:"watch",state:"idle",fa:c.fa+" مشاهده می‌کند.",de:c.name+" beobachtet."};
}
/* LOD: near = full animation + dialogue, mid = simple animation,
   far = position only (updated at low rate), very far = hidden label. */
function lodLevel(dist){
  dist=Math.abs(finiteOr(dist,999));
  if(dist<14)return {level:0,anim:true,label:true,updateEvery:1};
  if(dist<30)return {level:1,anim:true,label:false,updateEvery:2};
  if(dist<55)return {level:2,anim:false,label:false,updateEvery:6};
  return {level:3,anim:false,label:false,updateEvery:15};
}

/* CityTraffic: route-following vehicles, traffic-light + pedestrian stop.
   Pure step logic; renderer syncs meshes. */
function trafficLightState(t,phase){
  var p=((finiteOr(t,0)+finiteOr(phase,0))%12+12)%12;
  return p<5?"green":(p<6?"yellow":(p<11?"red":"yellow"));
}
/* v131 disciplined right-hand lanes (Rechtsverkehr): eastbound uses the
   south lane, westbound the north lane, northbound the east lane,
   southbound the west lane. Closed loops on lane centres only. */
var TRAFFIC_ROUTES=[
 [[41.05,5.15],[65.85,5.15],[65.85,-16.95],[41.05,-16.95]],
 [[65.85,5.15],[83.05,5.15],[83.05,21.05],[65.85,21.05]],
 [[42.95,-15.05],[83.05,-15.05],[83.05,3.25],[42.95,3.25]],
 [[41.05,5.15],[64.15,5.15],[64.15,21.05],[42.95,21.05],[42.95,5.15]]];
function trafficStep(car,dt,ctx){
  ctx=ctx||{};dt=Math.max(0,Math.min(0.05,finiteOr(dt,0.016)));
  if(car.crashed129||car.towed129){ /* v131 crashed cars stay, hazards on */
    car.speed=Math.max(0,finiteOr(car.speed,0)-18*dt);
    car.stopped=true;car.hazard129=true;car.honk129=false;car.indicator130=null;return car;}
  car.distractedT129=Math.max(0,finiteOr(car.distractedT129,0)-dt);
  var distracted=car.distractedT129>0;
  var route=car.route||[],wpi=(car.wpi||0)%Math.max(1,route.length);
  var wp=route[wpi]||[car.x,car.z];
  var dx=wp[0]-car.x,dz=wp[1]-car.z,dist=Math.hypot(dx,dz);
  if(dist<1.15&&route.length){wpi=(wpi+1)%route.length;car.wpi=wpi;wp=route[wpi];
    dx=wp[0]-car.x;dz=wp[1]-car.z;dist=Math.hypot(dx,dz)||1;}
  var fx=dx/dist,fz=dz/dist;
  /* v131 lane discipline: project onto the current lane segment and
     steer smoothly back to the lane centre; never drift into the
     opposite lane or cut the corner across the sidewalk. */
  var prev=route[(wpi+route.length-1)%route.length]||[car.x,car.z];
  var sx=wp[0]-prev[0],sz=wp[1]-prev[1],slen=Math.hypot(sx,sz)||1;
  var ux=sx/slen,uz=sz/slen;
  var along=(car.x-prev[0])*ux+(car.z-prev[1])*uz;
  var lat=(car.x-prev[0])*uz-(car.z-prev[1])*ux; /* + = left of travel */
  car.laneOffset130=Math.round(lat*100)/100;
  car.lane130=laneFor130(ux,uz,car.x,car.z);
  var corr=Math.max(-0.55,Math.min(0.55,-lat*0.9)); /* m/s toward centre */
  /* v131 indicator before the turn at the next waypoint */
  car.indicator130=null;
  if(route.length>2&&dist<13){
    var nwp=route[(wpi+1)%route.length];
    var turn=(wp[0]-prev[0])*(nwp[1]-wp[1])-(wp[1]-prev[1])*(nwp[0]-wp[0]);
    if(Math.abs(turn)>4)car.indicator130=turn>0?"right":"left";}
  var grip=ctx.grip130==null?1:Math.max(0.45,Math.min(1,finiteOr(ctx.grip130,1)));
  var want=(car.cruise||5)*(distracted?1.18:1)*grip;
  if(car.indicator130&&dist<7)want=Math.min(want,3.1); /* slow for the turn */
  car.honk129=false;
  /* v131: only the nearest intersection ahead owns the light state;
     stop line before the junction, never creep through red. */
  var bestLight=null,bestLon=1e9;
  CITY_INTERSECTIONS.forEach(function(it){
    var ix=it.x-car.x,iz=it.z-car.z;
    var lon=ix*fx+iz*fz,latI=Math.abs(ix*fz-iz*fx);
    if(lon>0&&lon<bestLon&&latI<3.4){bestLon=lon;
      var axis=Math.abs(fx)>=Math.abs(fz)?"ew":"ns";
      bestLight={light:trafficLightFor126(ctx.t,axis,it.phase),lon:lon};}});
  car.light126=bestLight?bestLight.light:"green";
  if(!distracted&&bestLight&&bestLight.light!=="green"&&bestLon<11)
    want=Math.min(want,bestLon<=3.8?0:Math.max(0,(bestLon-3.8)*1.1*grip));
  /* v131 pedestrians: stop + honk warning; distracted driver may not */
  (ctx.people||[]).forEach(function(p){
    var d=honkDecision129({x:car.x,z:car.z,heading:Math.atan2(fx,fz),
      speed:car.speed},p);
    if(d.honk)car.honk129=true;
    if(!distracted&&d.stop)want=0;
  });
  /* v131 queue discipline: same-lane vehicle ahead, gap by speed and
     vehicle lengths, no overtaking through the opposite lane. */
  var myLen=(vehicleProfile129(car.type).length||4);
  (ctx.vehicles||[]).forEach(function(o){
    if(o===car||o.towed129)return;
    var ox=o.x-car.x,oz=o.z-car.z,lon=ox*fx+oz*fz;
    var latV=Math.abs(ox*fz-oz*fx);
    if(lon>0&&latV<1.15){
      var gap=2.2+myLen/2+((vehicleProfile129(o.type).length||4)/2)+
        Math.abs(car.speed||0)*0.55;
      if(lon<gap+4.5)
        want=Math.min(want,Math.max(0,(lon-gap)*1.15));
      if(o.crashed129&&lon<gap+2.5)want=0;
    }});
  car.speed=finiteOr(car.speed,0);
  car.speed+=Math.max(-14*dt*grip,Math.min(3.2*dt,want-car.speed));
  if(car.speed<0.02&&want===0)car.speed=0;
  /* forward along lane + capped lateral correction to lane centre */
  car.x+=(fx*car.speed+uz*corr*Math.min(1,Math.abs(car.speed)))*dt;
  car.z+=(fz*car.speed-ux*corr*Math.min(1,Math.abs(car.speed)))*dt;
  var targetHeading=Math.atan2(fx,fz);
  var dh=Math.atan2(Math.sin(targetHeading-(car.heading||0)),Math.cos(targetHeading-(car.heading||0)));
  car.heading=(car.heading||0)+dh*Math.min(1,dt*2.4);
  car.stopped=car.speed<0.15;
  car.brake130=want<car.speed-0.4||(car.stopped&&want===0);
  if(car.honk129&&Math.abs(car.speed)>0.4&&(car.honkT129=(car.honkT129||0)-dt)<=0){
    car.honkT129=2.5;
    if(typeof honkSound129==="function"&&typeof S!=="undefined"&&S&&S.p&&
       Math.hypot(car.x-S.p.x,car.z-S.p.z)<24)honkSound129();}
  return car;
}

/* ===== v131 realistic traffic accidents + pedestrian safety =====
   Physical model: oriented vehicle bodies (OBB), closing speed, delta-v
   by mass, damage/repair cost, fault (rear-end / red light / distracted /
   speeding), Haftpflicht + Vollkasko deductible, occupant + pedestrian
   injury, braking distance, honk warning, police/ambulance/fire/tow
   dispatch, Unfallbericht + insurance claim. Educational simulation,
   NEEDS_LEGAL_REVIEW, not legal advice. No graphic gore, no deaths:
   injured people are helped, bandaged and taken to hospital. */
var ACCIDENT129={speedLimitKmh:50,deductibleEur:300,
 services:{
  police:{icon:"🚔",fa:"پلیس شهر طلا · رئیس پلیس لنا مایر",de:"Polizei Goldstadt · Polizeichefin Lena Meyer",x:34,z:-18,call:"110"},
  ambulance:{icon:"🚑",fa:"آمبولانس بیمارستان · دکتر سارا لیندنر",de:"Rettungswagen Krankenhaus · Dr. Sara Lindner",x:52,z:-18,call:"112"},
  fire:{icon:"🚒",fa:"آتش‌نشانی HLF 20 · مارکو",de:"Feuerwehr HLF 20 · Marco",x:34,z:-1.8,call:"112"},
  tow:{icon:"🪝",fa:"جرثقیل و تعمیرگاه مکانیک حسن",de:"Abschleppdienst · Meister Hassan",x:88,z:18,call:"—"}},
 insurers:["Goldstadt Versicherung","SicherPlus Kasko","StadtKasko Direkt"],
 legalFa:"آموزشی: توقف و امن‌کردن صحنه، کمک به مصدوم و خبرکردن پلیس/۱۱۲ وظیفه است؛ فرار از صحنه تصادف جرم است.",
 legalDe:"Training: Anhalten, Unfallstelle sichern, Verletzten helfen, Polizei/112 rufen; Unfallflucht ist strafbar."};
function vehicleProfile129(type){
 var p={car:{length:4.0,width:1.78,massKg:1350,valueEur:18000,fa:"خودروی سواری",de:"Pkw"},
  taxi:{length:4.2,width:1.82,massKg:1450,valueEur:22000,fa:"تاکسی زرد",de:"Gelbes Taxi"},
  police:{length:4.3,width:1.85,massKg:1600,valueEur:38000,fa:"ماشین پلیس",de:"Polizeiauto"},
  ambulance:{length:5.2,width:2.0,massKg:3200,valueEur:90000,fa:"آمبولانس",de:"Rettungswagen"},
  fire:{length:6.4,width:2.3,massKg:9000,valueEur:280000,fa:"ماشین آتش‌نشانی",de:"Löschfahrzeug"},
  player:{length:4.3,width:1.85,massKg:1550,valueEur:32000,fa:"ماشین گشت افسر",de:"Streifenwagen des Offiziers"}};
 return p[type]||p.car;}
function vehiclePlate129(type,index){
 var pre={taxi:"GOLD-T",police:"GOLD-P",ambulance:"GOLD-R",fire:"GOLD-F",player:"GOLD-S"}[type]||"GOLD";
 return pre+" "+(101+((Math.abs(Math.round(finiteOr(index,0)))*37)%800));}
function vehicleVelocity129(car){
 var h=finiteOr(car&&car.heading,0),s=finiteOr(car&&car.speed,0);
 return {x:Math.sin(h)*s,z:Math.cos(h)*s,speed:s,kmh:Math.abs(s)*3.6};}
function obbCorners129(car){
 var pr=vehicleProfile129(car.type),h=finiteOr(car.heading,0);
 var fx=Math.sin(h),fz=Math.cos(h),lx=fz,lz=-fx,hl=pr.length/2,hw=pr.width/2;
 return [[hl,hw],[hl,-hw],[-hl,-hw],[-hl,hw]].map(function(c){
  return {x:car.x+fx*c[0]+lx*c[1],z:car.z+fz*c[0]+lz*c[1]};});}
function obbOverlap129(a,b){
 var pa=vehicleProfile129(a.type),pb=vehicleProfile129(b.type);
 var dx=b.x-a.x,dz=b.z-a.z;
 if(Math.hypot(dx,dz)>(pa.length+pb.length)/2+1.2)
  return {hit:false,depth:0,nx:0,nz:0};
 var axes=[];
 [a,b].forEach(function(car){var h=finiteOr(car.heading,0);
  axes.push([Math.sin(h),Math.cos(h)]);axes.push([Math.cos(h),-Math.sin(h)]);});
 var ca=obbCorners129(a),cb=obbCorners129(b),best=null;
 for(var i=0;i<axes.length;i++){
  var ax=axes[i][0],az=axes[i][1];
  function proj(cs){var mn=1e9,mx=-1e9;cs.forEach(function(c){
   var v=c.x*ax+c.z*az;if(v<mn)mn=v;if(v>mx)mx=v;});return [mn,mx];}
  var A=proj(ca),B=proj(cb),overlap=Math.min(A[1],B[1])-Math.max(A[0],B[0]);
  if(overlap<=0)return {hit:false,depth:0,nx:0,nz:0};
  if(!best||overlap<best.depth){
   var sign=(dx*ax+dz*az)>=0?1:-1;
   best={hit:true,depth:overlap,nx:ax*sign,nz:az*sign};}}
 return best;}
function impact129(a,b){
 var ov=obbOverlap129(a,b),va=vehicleVelocity129(a),vb=vehicleVelocity129(b);
 var nx=ov.nx,nz=ov.nz;
 if(!ov.hit){var d=Math.hypot(b.x-a.x,b.z-a.z)||1;
  nx=(b.x-a.x)/d;nz=(b.z-a.z)/d;}
 var closing=(va.x-vb.x)*nx+(va.z-vb.z)*nz; /* m/s, + = approaching */
 var ma=vehicleProfile129(a.type).massKg,mb=vehicleProfile129(b.type).massKg;
 var dvA=Math.abs(closing)*mb/(ma+mb)*3.6,dvB=Math.abs(closing)*ma/(ma+mb)*3.6;
 return {hit:ov.hit,depth:ov.depth,nx:nx,nz:nz,closingMs:closing,
  closingKmh:Math.round(Math.abs(closing)*3.6),deltaVKmhA:Math.round(dvA),
  deltaVKmhB:Math.round(dvB),speedKmhA:Math.round(va.kmh),
  speedKmhB:Math.round(vb.kmh)};}
function severity129(deltaVKmh){
 var d=Math.abs(finiteOr(deltaVKmh,0));
 if(d<6)return {id:"touch",fa:"تماس خفیف",de:"Leichte Berührung",level:0};
 if(d<14)return {id:"minor",fa:"خسارت سبک",de:"Leichter Schaden",level:1};
 if(d<24)return {id:"moderate",fa:"خسارت متوسط",de:"Mittlerer Schaden",level:2};
 if(d<36)return {id:"serious",fa:"خسارت سنگین",de:"Schwerer Schaden",level:3};
 return {id:"severe",fa:"خسارت بسیار سنگین",de:"Sehr schwerer Schaden",level:4};}
function impactZone129(car,nx,nz,fromOther){
 var h=finiteOr(car.heading,0),fx=Math.sin(h),fz=Math.cos(h);
 var lon=(fromOther?-1:1)*(nx*fx+nz*fz);
 if(lon>0.55)return {id:"front",fa:"جلو",de:"Front"};
 if(lon<-0.55)return {id:"rear",fa:"عقب",de:"Heck"};
 return {id:"side",fa:"بغل/در",de:"Seite/Tür"};}
function damage129(car,deltaVKmh,zone){
 var pr=vehicleProfile129(car.type),sev=severity129(deltaVKmh);
 var pct=Math.max(sev.level===0?1:4,
  Math.min(96,Math.round(Math.pow(Math.abs(deltaVKmh),1.35)*0.62)));
 var cost=Math.round(pr.valueEur*pct/100/10)*10;
 var partsByZone={front:[["سپر جلو","Stoßstange vorn"],["چراغ جلو","Scheinwerfer"],
   ["کاپوت","Motorhaube"],["رادیاتور","Kühler"],["گلگیر جلو","Kotflügel vorn"]],
  rear:[["سپر عقب","Stoßstange hinten"],["چراغ عقب","Rücklicht"],
   ["در صندوق","Kofferraumdeckel"],["گلگیر عقب","Kotflügel hinten"]],
  side:[["در بغل","Seitenteil/Tür"],["آینه بغل","Außenspiegel"],
   ["گلگیر","Kotflügel"],["رینگ و لاستیک","Felge und Reifen"]]};
 var all=partsByZone[(zone&&zone.id)||"front"]||partsByZone.front;
 var n=Math.min(all.length,1+sev.level);
 var parts=all.slice(0,n).map(function(p){return {fa:p[0],de:p[1]};});
 if(sev.level>=3)parts.push({fa:"ایربگ باز شد",de:"Airbag ausgelöst"});
 return {pct:pct,costEur:cost,parts:parts,severity:sev,
  drivable:pct<45&&sev.level<3,totalLoss:pct>=75,
  smoke:sev.level>=3,fuelLeak:sev.level>=4,
  fa:"خسارت "+pct+"٪ · تعمیر حدود "+cost.toLocaleString("de-DE")+" € · "+
   parts.map(function(p){return p.fa;}).join("، "),
  de:"Schaden "+pct+"% · Reparatur ca. "+cost.toLocaleString("de-DE")+" € · "+
   parts.map(function(p){return p.de;}).join(", ")};}
function occupantInjury129(deltaVKmh,seatbelt){
 var d=Math.abs(finiteOr(deltaVKmh,0))*(seatbelt===false?1.45:1);
 if(d<10)return {id:"none",level:0,ambulance:false,
  fa:"سرنشین سالم است، فقط ترسیده",de:"Insasse unverletzt, nur erschrocken"};
 if(d<20)return {id:"light",level:1,ambulance:true,
  fa:"درد گردن/کوفتگی سبک؛ معاینه پزشکی لازم است",
  de:"Leichte Nackenschmerzen/Prellung; ärztliche Kontrolle nötig"};
 if(d<32)return {id:"moderate",level:2,ambulance:true,
  fa:"مصدومیت متوسط؛ آمبولانس و بیمارستان",de:"Mittlere Verletzung; Rettungswagen und Krankenhaus"};
 return {id:"serious",level:3,ambulance:true,
  fa:"مصدومیت سنگین؛ کمک اولیه فوری و آمبولانس",de:"Schwere Verletzung; sofort Erste Hilfe und Rettungswagen"};}
function pedestrianInjury129(speedKmh){
 var v=Math.abs(finiteOr(speedKmh,0));
 if(v<8)return {id:"light",level:1,bleeding:"small",bloodScale:0.35,ambulance:true,
  fa:"عابر افتاد؛ خراش و خون‌ریزی کم، بانداژ فشاری و معاینه",
  de:"Fußgänger gestürzt; Schürfwunde, wenig Blut, Druckverband und Kontrolle"};
 if(v<22)return {id:"moderate",level:2,bleeding:"moderate",bloodScale:0.7,ambulance:true,
  fa:"عابر افتاد و خون‌ریزی دارد؛ احتمال شکستگی، حرکت نده، بانداژ فشاری و ۱۱۲",
  de:"Fußgänger gestürzt und blutet; Bruch möglich, nicht bewegen, Druckverband, 112"};
 if(v<38)return {id:"serious",level:3,bleeding:"strong",bloodScale:1,ambulance:true,
  fa:"مصدومیت سنگین عابر و خون‌ریزی زیاد؛ فشار مستقیم روی زخم، گرم نگه دار، ۱۱۲",
  de:"Schwere Fußgängerverletzung, starke Blutung; direkter Druck, warm halten, 112"};
 return {id:"critical",level:4,bleeding:"strong",bloodScale:1.25,ambulance:true,
  fa:"وضعیت بحرانی عابر؛ کمک اولیه، کنترل خون‌ریزی و آمبولانس فوری",
  de:"Kritischer Zustand; Erste Hilfe, Blutung kontrollieren, Rettungswagen sofort"};}
function brakingDistance129(speedKmh,wet){
 var v=Math.abs(finiteOr(speedKmh,0))/3.6,mu=wet?0.4:0.7;
 var reaction=v*1.0,brake=v*v/(2*mu*9.81);
 return {reactionM:Math.round(reaction*10)/10,brakeM:Math.round(brake*10)/10,
  totalM:Math.round((reaction+brake)*10)/10,wet:!!wet};}
function honkDecision129(car,person){
 if(!car||!person)return {honk:false,stop:false};
 var h=finiteOr(car.heading,0),fx=Math.sin(h),fz=Math.cos(h);
 var dx=person.x-car.x,dz=person.z-car.z,lon=dx*fx+dz*fz;
 var lat=Math.abs(dx*fz-dz*fx),dist=Math.hypot(dx,dz);
 var ahead=lon>0&&lat<1.5&&dist<11;
 return {ahead:ahead,lon:lon,lat:lat,dist:dist,
  stop:ahead&&lon<8.5,honk:ahead&&lon<9.5&&(Math.abs(car.speed||0)>0.4||lon<5),
  fa:ahead?"عابر جلوست: ترمز و بوق هشدار":"مسیر آزاد است",
  de:ahead?"Fußgänger voraus: bremsen und warnen (Hupe)":"Weg frei"};}
function fault129(a,b,ctx){
 ctx=ctx||{};
 function out(faShare,reasonFa,reasonDe,law){
  return {aPct:faShare,bPct:100-faShare,reasonFa:reasonFa,reasonDe:reasonDe,
   law:law||"StVO §1, §3, §34"};}
 if(ctx.aDistracted&&!ctx.bDistracted)return out(100,
  "راننده اول حواس‌پرت بود (موبایل) و ترمز نکرد",
  "Fahrer A war abgelenkt (Handy) und bremste nicht","StVO §23, §1");
 if(ctx.bDistracted&&!ctx.aDistracted)return out(0,
  "راننده دوم حواس‌پرت بود (موبایل) و ترمز نکرد",
  "Fahrer B war abgelenkt (Handy) und bremste nicht","StVO §23, §1");
 if(ctx.aRedLight&&!ctx.bRedLight)return out(100,
  "راننده اول از چراغ قرمز رد شد","Fahrer A fuhr über Rot","StVO §37");
 if(ctx.bRedLight&&!ctx.aRedLight)return out(0,
  "راننده دوم از چراغ قرمز رد شد","Fahrer B fuhr über Rot","StVO §37");
 var ha=finiteOr(a.heading,0),hb=finiteOr(b.heading,0);
 var sameDir=Math.cos(ha-hb)>0.75;
 var fx=Math.sin(ha),fz=Math.cos(ha),lon=(b.x-a.x)*fx+(b.z-a.z)*fz;
 if(sameDir&&lon>0&&Math.abs(a.speed||0)>Math.abs(b.speed||0)+0.4)
  return out(100,"برخورد از عقب: فاصله ایمنی رعایت نشد",
   "Auffahrunfall: Sicherheitsabstand zu klein","StVO §4");
 if(sameDir&&lon<0&&Math.abs(b.speed||0)>Math.abs(a.speed||0)+0.4)
  return out(0,"برخورد از عقب: فاصله ایمنی رعایت نشد",
   "Auffahrunfall: Sicherheitsabstand zu klein","StVO §4");
 var sa=Math.abs(a.speed||0)*3.6,sb=Math.abs(b.speed||0)*3.6;
 if(sa>ACCIDENT129.speedLimitKmh+8&&sb<=ACCIDENT129.speedLimitKmh)
  return out(75,"راننده اول سرعت زیاد داشت","Fahrer A war zu schnell","StVO §3");
 if(sb>ACCIDENT129.speedLimitKmh+8&&sa<=ACCIDENT129.speedLimitKmh)
  return out(25,"راننده دوم سرعت زیاد داشت","Fahrer B war zu schnell","StVO §3");
 return out(50,"تقصیر مشترک؛ پلیس صحنه و شاهدها را بررسی می‌کند",
  "Beiderseitiges Verschulden; Polizei prüft Szene und Zeugen");}
function insurance129(damageA,damageB,fault){
 var aPct=fault?fault.aPct:50,bPct=100-aPct;
 var aInsurerPays=Math.round((damageB?damageB.costEur:0)*aPct/100);
 var bInsurerPays=Math.round((damageA?damageA.costEur:0)*bPct/100);
 var aOwnUncovered=Math.round((damageA?damageA.costEur:0)*aPct/100);
 var bOwnUncovered=Math.round((damageB?damageB.costEur:0)*bPct/100);
 return {aPct:aPct,bPct:bPct,aInsurerPaysEur:aInsurerPays,
  bInsurerPaysEur:bInsurerPays,
  aDeductibleEur:aPct>0?Math.min(ACCIDENT129.deductibleEur,aOwnUncovered):0,
  bDeductibleEur:bPct>0?Math.min(ACCIDENT129.deductibleEur,bOwnUncovered):0,
  aOwnUncoveredEur:aOwnUncovered,bOwnUncoveredEur:bOwnUncovered,
  totalEur:(damageA?damageA.costEur:0)+(damageB?damageB.costEur:0),
  fa:"بیمه شخص ثالث خسارت طرف مقابل را به نسبت تقصیر می‌دهد؛ خسارت ماشین خودت با کاسکو و فرانشیز "+ACCIDENT129.deductibleEur+" €",
  de:"Haftpflicht zahlt den Fremdschaden nach Schuldanteil; Eigenschaden über Kasko mit "+ACCIDENT129.deductibleEur+" € Selbstbeteiligung"};}
function dispatch129(acc){
 var units=[],x=acc?acc.x:60,z=acc?acc.z:4;
 function add(kind,need,taskFa,taskDe){
  if(!need)return;var s=ACCIDENT129.services[kind];
  var dist=Math.hypot(x-s.x,z-s.z);
  units.push({kind:kind,icon:s.icon,fa:s.fa,de:s.de,call:s.call,
   etaMin:Math.max(2,Math.round(dist/9)),etaSec:Math.max(5,Math.round(dist/2.2)),
   taskFa:taskFa,taskDe:taskDe});}
 add("police",true,"ثبت صحنه، تقصیر، گزارش و بازکردن مسیر",
  "Unfallaufnahme, Schuld, Bericht, Straße freigeben");
 add("ambulance",!!(acc&&acc.ambulance),"کمک اولیه، بانداژ، انتقال به بیمارستان دکتر سارا",
  "Erste Hilfe, Verband, Transport ins Krankenhaus");
 add("fire",!!(acc&&(acc.fire||acc.smoke||acc.fuelLeak)),
  "خاموش‌کردن دود/آتش، نشت سوخت و امن‌کردن ماشین",
  "Rauch/Feuer löschen, Kraftstoff sichern, Fahrzeug sichern");
 add("tow",!!(acc&&acc.tow),"بردن ماشین خراب به تعمیرگاه مکانیک حسن",
  "Defektes Fahrzeug in Meister Hassans Werkstatt");
 return units;}
function accidentSteps129(acc){
 var injured=!!(acc&&acc.ambulance);
 return [
  {id:"secure",icon:"⚠️",fa:"صحنه را امن کن: فلاشر، جلیقه و مثلث هشدار",
   de:"Unfallstelle sichern: Warnblinker, Warnweste, Warndreieck"},
  {id:"call",icon:"📞",fa:injured?"با ۱۱۲ آمبولانس و پلیس را خبر کن":"پلیس ۱۱۰ را برای گزارش خبر کن",
   de:injured?"112 Rettungswagen und Polizei rufen":"110 Polizei für die Aufnahme rufen"},
  {id:"firstaid",icon:"🩹",fa:injured?"کمک اولیه: مصدوم را آرام کن، خون‌ریزی را با فشار و بانداژ کنترل کن، گرم نگه دار":"حال سرنشین‌ها را بپرس و از ماشین دوددار دورشان کن",
   de:injured?"Erste Hilfe: beruhigen, Blutung mit Druck/Verband stoppen, warm halten":"Insassen befragen und vom rauchenden Auto wegbringen"},
  {id:"evidence",icon:"📸",fa:"عکس از خسارت، پلاک، چراغ و شاهدها بگیر",
   de:"Fotos von Schaden, Kennzeichen, Ampel und Zeugen sichern"},
  {id:"insurance",icon:"🛡️",fa:"مشخصات بیمه را ردوبدل و خسارت را ثبت کن",
   de:"Versicherungsdaten austauschen und Schaden melden"},
  {id:"report",icon:"🧾",fa:"گزارش تصادف بنویس و مسیر را برای جرثقیل باز کن",
   de:"Unfallbericht schreiben und Weg für Abschlepper freimachen"}];}
function accidentReport129(acc){
 if(!acc)return "";
 var lines=["SIMULATION / شبیه‌سازی — سند رسمی نیست · KEIN amtliches Dokument",
  "💥 گزارش تصادف شهر طلا · Unfallbericht Goldstadt",
  "شماره پرونده: "+acc.id+" · زمان: "+(acc.time||"")+" · مکان: "+(acc.placeFa||"")+" / "+(acc.placeDe||"")];
 (acc.vehicles||[]).forEach(function(v,i){
  lines.push((i+1)+") "+v.labelFa+" · "+v.plate+" · راننده: "+v.driver+
   " · سرعت "+v.speedKmh+" km/h · خسارت "+v.damagePct+"٪ ("+
   v.damageEur.toLocaleString("de-DE")+" €) · "+v.partsFa);
  lines.push("   "+v.labelDe+" · "+v.plate+" · Fahrer: "+v.driver+
   " · "+v.speedKmh+" km/h · Schaden "+v.damagePct+"% ("+
   v.damageEur.toLocaleString("de-DE")+" €) · "+v.partsDe);});
 if(acc.pedestrian)lines.push("🚶 عابر: "+acc.pedestrian.name+" · "+
  acc.pedestrian.injuryFa+" · Fußgänger: "+acc.pedestrian.injuryDe);
 lines.push("⚖️ تقصیر: "+acc.faultFa+" · Schuld: "+acc.faultDe+
  " ("+(acc.law||"StVO")+")");
 lines.push("🛡️ بیمه: مجموع خسارت "+(acc.totalEur||0).toLocaleString("de-DE")+
  " € · شماره خسارت "+(acc.claimId||"")+" · Versicherung: Gesamtschaden "+
  (acc.totalEur||0).toLocaleString("de-DE")+" € · Schadennummer "+(acc.claimId||""));
 lines.push("🚑🚔🚒 نیروها: "+(acc.unitsFa||"")+" · Einsatzkräfte: "+(acc.unitsDe||""));
 lines.push("🧾 قدم بعدی: تعمیرگاه/جرثقیل، پرداخت بیمه، معاینه مصدوم و بستن پرونده آموزشی");
 lines.push("Nächste Schritte: Werkstatt/Abschlepper, Versicherungszahlung, Kontrolle der Verletzten, Trainingsakte schließen");
 lines.push(ACCIDENT129.legalFa+" "+ACCIDENT129.legalDe);
 return lines.join("\n");}
function sanitizeAccidents129(state){
 var d={list:[],total:0,claims:0,helped:0,pedestrian:0,totalDamageEur:0};
 if(state&&typeof state==="object"){
  d.total=Math.max(0,Math.round(finiteOr(state.total,0)));
  d.claims=Math.max(0,Math.round(finiteOr(state.claims,0)));
  d.helped=Math.max(0,Math.round(finiteOr(state.helped,0)));
  d.pedestrian=Math.max(0,Math.round(finiteOr(state.pedestrian,0)));
  d.totalDamageEur=Math.max(0,Math.round(finiteOr(state.totalDamageEur,0)));
  if(Array.isArray(state.list))d.list=state.list.slice(-20).filter(function(x){
   return x&&typeof x==="object"&&typeof x.id==="string";}).map(function(x){
   return {id:x.id,time:String(x.time||""),placeFa:String(x.placeFa||""),
    placeDe:String(x.placeDe||""),totalEur:Math.max(0,Math.round(finiteOr(x.totalEur,0))),
    pedestrian:!!x.pedestrian,helped:!!x.helped};});}
 return d;}
function distractedDriver129(seed){
 var s=Math.abs(Math.round(finiteOr(seed,0)));
 return {distracted:s%100<38,seconds:3+(s%3),
  fa:"راننده با موبایل حواسش پرت شد؛ درس: موبایل هنگام رانندگی ممنوع و خطرناک است",
  de:"Fahrer durch Handy abgelenkt; Lehre: Handy am Steuer ist verboten und gefährlich"};}


/* ===== v131 daily life: toilet/bathroom, tired/sleep, apartment gym,
   punch/kick/guard/defense, arrest + luggage search (educational) ===== */
var LIFE129={gym:{fa:"باشگاه آپارتمان",de:"Wohnungs-Gym",x:2.9,z:-3.5},
 toilet:{fa:"توالت خانه",de:"WC zu Hause",x:-5.55,z:2.72},
 bathroom:{fa:"حمام و دوش خانه",de:"Bad & Dusche zu Hause",x:-5.55,z:4.65},
 bed:{fa:"تخت‌خواب",de:"Bett",x:-4.6,z:-3.4},
 exercises:[
  {id:"pushup",icon:"💪",fa:"شنا",de:"Liegestütze",strength:2,energy:8,reps:"۳×۱۰"},
  {id:"squat",icon:"🦵",fa:"اسکوات",de:"Kniebeugen",strength:2,energy:8,reps:"۳×۱۲"},
  {id:"dumbbell",icon:"🏋️",fa:"دمبل",de:"Hanteltraining",strength:3,energy:10,reps:"۳×۸"},
  {id:"bag",icon:"🥊",fa:"کیسه بوکس و گارد",de:"Boxsack & Deckung",strength:3,energy:10,reps:"۳×۱ دقیقه"},
  {id:"bike",icon:"🚴",fa:"دوچرخه ثابت",de:"Heimtrainer",strength:1,energy:7,reps:"۱۰ دقیقه"}]};
function clamp129(n,lo,hi){return Math.max(lo,Math.min(hi,finiteOr(n,lo)));}
function sanitizeLife129(state){
 var d={energy:100,bladder:18,hygiene:82,strength:10,level:1,
  toiletUses:0,showers:0,sleeps:0,gymSessions:0,lastGymDay:"",
  arrests:0,searches:0,guardBlocks:0,kicks:0,day:""};
 if(state&&typeof state==="object"){
  d.energy=state.energy==null?100:clamp129(state.energy,0,100);
  d.bladder=state.bladder==null?18:clamp129(state.bladder,0,100);
  d.hygiene=state.hygiene==null?82:clamp129(state.hygiene,0,100);
  d.strength=state.strength==null?10:clamp129(state.strength,0,999);
  ["toiletUses","showers","sleeps","gymSessions","arrests","searches",
   "guardBlocks","kicks"].forEach(function(k){
    d[k]=Math.max(0,Math.round(finiteOr(state[k],0)));});
  d.lastGymDay=String(state.lastGymDay||"");d.day=String(state.day||"");}
 d.level=1+Math.floor(d.strength/25);return d;}
function needs129(state,dt,activity){
 var s=sanitizeLife129(state),m=Math.max(0,finiteOr(dt,0))/60;
 var drain=activity==="run"?2.2:(activity==="gym"?1.5:
  (activity==="drive"?0.35:0.55));
 s.energy=clamp129(s.energy-drain*m,0,100);
 s.bladder=clamp129(s.bladder+0.9*m,0,100);
 s.hygiene=clamp129(s.hygiene-0.35*m,0,100);
 s.tired=s.energy<30;s.urgentToilet=s.bladder>78;s.needsShower=s.hygiene<35;
 s.fa=s.tired?"خسته‌ای؛ برو خانه بخواب":(s.urgentToilet?
  "نیاز به توالت داری؛ برو خانه":(s.needsShower?"نیاز به حمام و دوش داری":"حالت خوب است"));
 s.de=s.tired?"Müde; zu Hause schlafen":(s.urgentToilet?
  "WC nötig; nach Hause gehen":(s.needsShower?"Dusche nötig":"Alles gut"));
 return s;}
function useToilet129(state){
 var s=sanitizeLife129(state);s.bladder=0;s.hygiene=clamp129(s.hygiene+8,0,100);
 s.toiletUses++;return {state:s,ok:true,
  fa:"🚽 توالت استفاده شد، دست‌ها شسته شد؛ راحت شدی",
  de:"🚽 WC benutzt, Hände gewaschen; Erleichterung"};}
function useBathroom129(state){
 var s=sanitizeLife129(state);s.hygiene=100;s.energy=clamp129(s.energy+12,0,100);
 s.showers++;return {state:s,ok:true,
  fa:"🚿 حمام و دوش گرفتی؛ تمیز و سرحال شدی",
  de:"🚿 Geduscht; sauber und frisch"};}
function sleep129(state,hours){
 var s=sanitizeLife129(state),h=clamp129(hours==null?8:hours,1,12);
 s.energy=100;s.bladder=clamp129(s.bladder+18,0,100);s.sleeps++;
 return {state:s,ok:true,hours:h,
  fa:"😴 "+h+" ساعت خوابیدی؛ انرژی کامل شد، حالا توالت و صبحانه",
  de:"😴 "+h+" Stunden geschlafen; Energie voll, jetzt WC und Frühstück"};}
function strengthLevel129(strength){
 var s=clamp129(strength,0,999),level=1+Math.floor(s/25);
 var titles=[["تازه‌کار","Anfänger"],["قوی‌تر","Stärker"],["ورزشکار","Sportlich"],
  ["افسر آماده","Einsatzbereit"],["افسر قوی","Starker Offizier"],
  ["قهرمان شهر طلا","Champion von Goldstadt"]];
 var t=titles[Math.min(titles.length-1,Math.floor(s/50))];
 return {level:level,strength:Math.round(s),nextAt:level*25,
  fa:t[0],de:t[1],power:10+Math.round(s/4)};}
function gymTrain129(state,exerciseId,day){
 var s=sanitizeLife129(state);
 var ex=LIFE129.exercises.filter(function(e){return e.id===exerciseId;})[0]||
  LIFE129.exercises[0];
 if(s.energy<ex.energy)return {state:s,ok:false,exercise:ex,
  fa:"خسته‌ای؛ اول بخواب و غذا بخور، بعد تمرین",
  de:"Zu müde; erst schlafen und essen, dann trainieren"};
 var daily=day&&s.lastGymDay!==day;
 s.energy=clamp129(s.energy-ex.energy,0,100);
 s.hygiene=clamp129(s.hygiene-12,0,100);
 s.strength=clamp129(s.strength+ex.strength+(daily?2:0),0,999);
 s.gymSessions++;if(day)s.lastGymDay=day;
 var lv=strengthLevel129(s.strength);s.level=lv.level;
 return {state:s,ok:true,exercise:ex,dailyBonus:!!daily,level:lv,
  fa:ex.icon+" تمرین "+ex.fa+" ("+ex.reps+") تمام شد؛ قدرت "+lv.strength+
   " · سطح "+lv.level+" "+lv.fa+(daily?" · تمرین روزانه ثبت شد":""),
  de:ex.icon+" "+ex.de+" ("+ex.reps+") fertig; Kraft "+lv.strength+
   " · Stufe "+lv.level+" "+lv.de+(daily?" · Tagestraining gespeichert":"")};}
function combat129(action,ctx){
 ctx=ctx||{};var strength=clamp129(ctx.strength,0,999);
 var power=10+Math.round(strength/4);
 var legalFa="درس §32 Notwehr: دفاع فقط در برابر حمله فعلی و غیرقانونی، متناسب و برای دفع خطر؛ بعد پلیس و گزارش.",
  legalDe="§32 Notwehr: nur gegen gegenwärtigen rechtswidrigen Angriff, verhältnismäßig, danach Polizei und Bericht.";
 if(action==="guard"||action==="defense")
  return {action:"guard",ok:true,power:power,blocked:true,offense:false,
   fa:"🛡️ گارد گرفتی و حمله را دفع کردی؛ فاصله بگیر، آرام کن و پلیس را خبر کن",
   de:"🛡️ Deckung: Angriff abgewehrt; Abstand, deeskalieren, Polizei rufen",
   legalFa:legalFa,legalDe:legalDe};
 if(action==="kick")
  return {action:"kick",ok:true,power:power+6,offense:!ctx.attacked,
   fa:ctx.attacked?"🦵 لگد دفاعی برای فاصله‌گرفتن؛ حمله متوقف شد":
    "🦵 لگد بی‌دلیل جرم است؛ شهروند افتاد و پلیس می‌آید",
   de:ctx.attacked?"🦵 Abwehrtritt für Abstand; Angriff gestoppt":
    "🦵 Tritt ohne Grund ist strafbar; Bürger gefallen, Polizei kommt",
   legalFa:legalFa,legalDe:legalDe};
 return {action:"punch",ok:true,power:power,offense:!ctx.attacked,
  fa:ctx.attacked?"👊 مشت دفاعی متناسب؛ حمله متوقف شد":
   "👊 مشت بی‌دلیل جرم است؛ شهروند گیج شد و پلیس می‌آید",
  de:ctx.attacked?"👊 Verhältnismäßiger Abwehrschlag; Angriff gestoppt":
   "👊 Schlag ohne Grund ist strafbar; Bürger benommen, Polizei kommt",
  legalFa:legalFa,legalDe:legalDe};}
function arrestSearch129(ctx){
 ctx=ctx||{};
 var canArrest=!!(ctx.freshCrime&&(ctx.identityUnknown||ctx.flightRisk));
 var canSearch=!!(ctx.consent||ctx.danger||ctx.policePresent);
 return {canArrest:canArrest,canSearchLuggage:canSearch,
  arrestFa:canArrest?
   "⛓️ دستگیری موقت قانونی: جرم تازه دیده شد و هویت نامعلوم/خطر فرار هست؛ دستبند، آرام و تحویل پلیس (§127 StPO)":
   "⛓️ دستبند نزن: شرط §127 کامل نیست؛ مشاهده کن، شاهد بگیر و پلیس را خبر کن",
  arrestDe:canArrest?
   "⛓️ Vorläufige Festnahme: frische Tat, Identität unbekannt/Fluchtgefahr; Handschellen, ruhig, Polizei übergeben (§127 StPO)":
   "⛓️ Keine Handschellen: §127 nicht erfüllt; beobachten, Zeugen, Polizei rufen",
  searchFa:canSearch?
   "🧳 بازرسی چمدان با رضایت/خطر/حضور پلیس؛ وسایل را جلوی صاحبش بررسی و صورت‌جلسه کن":
   "🧳 چمدان را به‌زور باز نکن: اول رضایت بخواه؛ اگر رد کرد، چمدان را جدا نگه دار و پلیس را خبر کن",
  searchDe:canSearch?
   "🧳 Gepäckkontrolle mit Einwilligung/Gefahr/Polizei; vor dem Besitzer prüfen und protokollieren":
   "🧳 Gepäck nicht gewaltsam öffnen: Einwilligung fragen; bei Ablehnung sichern und Polizei rufen",
  law:"§127 StPO · Hausrecht · Verhältnismäßigkeit",
  noteFa:"آموزشی، NEEDS_LEGAL_REVIEW؛ نیروی امنیتی خصوصی پلیس نیست.",
  noteDe:"Training, NEEDS_LEGAL_REVIEW; privater Sicherheitsdienst ist keine Polizei."};}


/* ===== v131 driving laws: speed, red light, fines, points, licence =====
   Educational simulation, NEEDS_LEGAL_REVIEW. Amounts are simplified
   training values, not a current official Bußgeldkatalog. */
var DRIVING129={cityLimitKmh:50,pedestrianZoneKmh:7,
 laws:[
  {id:"speed",icon:"🚦",fa:"سرعت داخل شهر حداکثر ۵۰؛ سرعت باید با دید، هوا و عابر متناسب باشد",
   de:"Innerorts max. 50 km/h; Tempo an Sicht, Wetter und Fußgänger anpassen",law:"StVO §3"},
  {id:"distance",icon:"↔️",fa:"فاصله ایمنی با ماشین جلو؛ برخورد از عقب معمولاً تقصیر راننده عقب است",
   de:"Sicherheitsabstand; Auffahrunfall meist Schuld des Hintermanns",law:"StVO §4"},
  {id:"red",icon:"🔴",fa:"چراغ قرمز یعنی توقف کامل؛ رد شدن جریمه، امتیاز و گاهی ممنوعیت رانندگی دارد",
   de:"Rot heißt vollständig stoppen; Verstoß: Bußgeld, Punkte, evtl. Fahrverbot",law:"StVO §37"},
  {id:"pedestrian",icon:"🚶",fa:"عابر روی خط عابر حق تقدم دارد؛ آهسته برو، بوق هشدار فقط برای خطر",
   de:"Fußgänger am Zebrastreifen haben Vorrang; langsam, Hupe nur als Warnung",law:"StVO §26, §16"},
  {id:"phone",icon:"📱",fa:"موبایل در دست هنگام رانندگی ممنوع؛ حواس‌پرتی علت تصادف است",
   de:"Handy in der Hand am Steuer verboten; Ablenkung verursacht Unfälle",law:"StVO §23"},
  {id:"seatbelt",icon:"💺",fa:"کمربند برای همه سرنشین‌ها؛ بدون کمربند آسیب شدیدتر و جریمه دارد",
   de:"Gurt für alle Insassen; ohne Gurt schwerere Verletzungen und Bußgeld",law:"StVO §21a"},
  {id:"accident",icon:"💥",fa:"بعد از تصادف توقف، امن‌کردن صحنه، کمک به مصدوم و پلیس؛ فرار جرم است",
   de:"Nach Unfall anhalten, sichern, helfen, Polizei; Unfallflucht ist strafbar",law:"StVO §34, §142 StGB"}]};
function speedFine129(speedKmh,limitKmh){
 var over=Math.max(0,Math.round(finiteOr(speedKmh,0)-
  finiteOr(limitKmh,DRIVING129.cityLimitKmh)));
 var fine=0,points=0,banMonths=0;
 if(over>0&&over<=10)fine=30;
 else if(over<=15)fine=50;
 else if(over<=20)fine=70;
 else if(over<=25){fine=115;points=1;}
 else if(over<=30){fine=180;points=1;}
 else if(over<=40){fine=260;points=2;banMonths=1;}
 else if(over<=50){fine=400;points=2;banMonths=1;}
 else if(over>50){fine=600;points=2;banMonths=2;}
 return {overKmh:over,fineEur:fine,points:points,banMonths:banMonths,
  fa:over?("سرعت "+over+" km/h زیاد؛ جریمه آموزشی "+fine+" €"+
   (points?" · "+points+" امتیاز Flensburg":"")+
   (banMonths?" · ممنوعیت رانندگی "+banMonths+" ماه":"")):"سرعت مجاز است",
  de:over?("Tempo "+over+" km/h zu hoch; Trainings-Bußgeld "+fine+" €"+
   (points?" · "+points+" Punkt(e) Flensburg":"")+
   (banMonths?" · Fahrverbot "+banMonths+" Monat(e)":"")):"Tempo erlaubt"};}
function redLightFine129(secondsRed,danger){
 var s=Math.max(0,finiteOr(secondsRed,0));
 if(s<=0)return {fineEur:0,points:0,banMonths:0,qualified:false,
  fa:"چراغ قرمز رد نشده است",de:"Kein Rotlichtverstoß"};
 var qualified=s>1||!!danger;
 return {fineEur:qualified?200:90,points:qualified?2:1,
  banMonths:qualified?1:0,qualified:qualified,
  fa:qualified?"🔴 رد شدن خطرناک/دیر از چراغ قرمز؛ جریمه آموزشی ۲۰۰ €، ۲ امتیاز و ۱ ماه ممنوعیت رانندگی":
   "🔴 رد شدن از چراغ قرمز؛ جریمه آموزشی ۹۰ € و ۱ امتیاز",
  de:qualified?"🔴 Qualifizierter Rotlichtverstoß; Trainings-Bußgeld 200 €, 2 Punkte, 1 Monat Fahrverbot":
   "🔴 Rotlichtverstoß; Trainings-Bußgeld 90 € und 1 Punkt"};}
function trafficOffence129(kind,ctx){
 ctx=ctx||{};
 if(kind==="speed"){var sf=speedFine129(ctx.speedKmh,ctx.limitKmh);
  return {kind:kind,fineEur:sf.fineEur,points:sf.points,
   banMonths:sf.banMonths,fa:sf.fa,de:sf.de,law:"StVO §3"};}
 if(kind==="red-light"){var rf=redLightFine129(ctx.secondsRed==null?0.5:ctx.secondsRed,ctx.danger);
  return {kind:kind,fineEur:rf.fineEur,points:rf.points,
   banMonths:rf.banMonths,fa:rf.fa,de:rf.de,law:"StVO §37"};}
 var table={
  "phone":{fineEur:100,points:1,fa:"📱 موبایل هنگام رانندگی؛ جریمه آموزشی ۱۰۰ € و ۱ امتیاز",
   de:"📱 Handy am Steuer; Trainings-Bußgeld 100 € und 1 Punkt",law:"StVO §23"},
  "seatbelt":{fineEur:30,points:0,fa:"💺 بدون کمربند؛ جریمه آموزشی ۳۰ €",
   de:"💺 Ohne Gurt; Trainings-Bußgeld 30 €",law:"StVO §21a"},
  "distance":{fineEur:75,points:1,fa:"↔️ فاصله ایمنی کم؛ جریمه آموزشی ۷۵ € و ۱ امتیاز",
   de:"↔️ Zu wenig Abstand; Trainings-Bußgeld 75 € und 1 Punkt",law:"StVO §4"},
  "pedestrian":{fineEur:80,points:1,fa:"🚶 حق تقدم عابر رعایت نشد؛ جریمه آموزشی ۸۰ € و ۱ امتیاز",
   de:"🚶 Fußgänger-Vorrang missachtet; Trainings-Bußgeld 80 € und 1 Punkt",law:"StVO §26"},
  "hit-and-run":{fineEur:500,points:3,banMonths:3,
   fa:"🚔 فرار از صحنه تصادف جرم است؛ پلیس، دادگاه، امتیاز و ممنوعیت رانندگی",
   de:"🚔 Unfallflucht ist strafbar; Polizei, Gericht, Punkte und Fahrverbot",law:"§142 StGB"}};
 var t=table[kind]||{fineEur:0,points:0,fa:"تخلف ثبت شد",de:"Verstoß notiert",law:"StVO"};
 return {kind:kind,fineEur:t.fineEur,points:t.points,
  banMonths:t.banMonths||0,fa:t.fa,de:t.de,law:t.law};}
function sanitizeDriving129(state){
 var d={finesEur:0,points:0,offences:0,banMonths:0,list:[]};
 if(state&&typeof state==="object"){
  d.finesEur=Math.max(0,Math.round(finiteOr(state.finesEur,0)));
  d.points=Math.max(0,Math.min(8,Math.round(finiteOr(state.points,0))));
  d.offences=Math.max(0,Math.round(finiteOr(state.offences,0)));
  d.banMonths=Math.max(0,Math.round(finiteOr(state.banMonths,0)));
  if(Array.isArray(state.list))d.list=state.list.slice(-20).map(function(x){
   return {kind:String(x&&x.kind||""),fineEur:Math.max(0,Math.round(finiteOr(x&&x.fineEur,0))),
    points:Math.max(0,Math.round(finiteOr(x&&x.points,0))),
    time:String(x&&x.time||"")};});}
 d.licenceRisk=d.points>=8?"revoked":(d.points>=6?"warning":(d.points>=4?"seminar":"ok"));
 return d;}
function drivingRecord129(state,offence,time){
 var d=sanitizeDriving129(state);
 if(offence&&offence.fineEur>0){
  d.finesEur+=offence.fineEur;d.points=Math.min(8,d.points+(offence.points||0));
  d.offences++;d.banMonths=Math.max(d.banMonths,offence.banMonths||0);
  d.list.push({kind:offence.kind,fineEur:offence.fineEur,
   points:offence.points||0,time:time||""});d.list=d.list.slice(-20);}
 return sanitizeDriving129(d);}

/* CityWeather / day-night: natural daylight default, characters always
   readable (ambient floor), optional cycle + clear/cloudy/rain/fog. */
var WEATHERS=["clear","cloudy","rain","fog","snow"]; /* v131 winter snow */
function envState(minutes,weather,seasonId){ /* v131 season-aware daylight */
  var m=((finiteOr(minutes,600)%1440)+1440)%1440;
  /* v131 seasons shift sunrise/sunset: winter short day, summer long */
  var dawn=seasonId==="winter"?450:(seasonId==="summer"?240:300);
  var dusk=seasonId==="winter"?1020:(seasonId==="summer"?1290:1200);
  var dayF; /* 0 night .. 1 full day, smooth dawn/dusk */
  if(m<dawn||m>dusk)dayF=0;
  else if(m<dawn+150)dayF=(m-dawn)/150;
  else if(m<dusk-150)dayF=1;
  else dayF=1-(m-(dusk-150))/150;
  var w=WEATHERS.indexOf(weather)>=0?weather:"clear";
  var cloud=w==="clear"?0:(w==="cloudy"?0.45:(w==="rain"?0.7:(w==="snow"?0.6:0.55)));
  var sun=Math.max(0.06,(0.25+1.95*dayF)*(1-cloud*0.55));
  var amb=Math.max(0.62,0.62+0.85*dayF-cloud*0.18); /* faces readable at night */
  var skyDay=[0.56,0.72,0.87],skyNight=[0.07,0.10,0.18],skyDusk=[0.92,0.62,0.42];
  var dusk=Math.max(0,1-Math.abs(dayF-0.35)/0.35)*(m>900||m<500?1:0);
  var sky=skyNight.map(function(n,i){
    var c=n+(skyDay[i]-n)*dayF;return c+(skyDusk[i]-c)*dusk*0.55;});
  if(w==="fog")sky=sky.map(function(c){return c+(0.78-c)*0.55;});
  return {minutes:m,weather:w,dayF:dayF,sun:sun,ambient:amb,sky:sky,
    fogNear:w==="fog"?18:(w==="rain"||w==="snow"?42:70),fogFar:w==="fog"?62:(w==="rain"||w==="snow"?110:190),
    rain:w==="rain",snow:w==="snow",season:seasonId||null,lamp:1-dayF,
    labelFa:(dayF>0.75?"روز":(dayF>0.25?"غروب/طلوع":"شب"))+" · "+({clear:"صاف",cloudy:"ابری",rain:"بارانی",fog:"مه‌آلود",snow:"برفی"})[w],
    labelDe:(dayF>0.75?"Tag":(dayF>0.25?"Dämmerung":"Nacht"))+" · "+({clear:"klar",cloudy:"bewölkt",rain:"Regen",fog:"Nebel",snow:"Schnee"})[w]};
}
function clockText(minutes){
  var m=((Math.floor(finiteOr(minutes,600))%1440)+1440)%1440;
  var h=Math.floor(m/60),mm=m%60;
  return (h<10?"0":"")+h+":"+(mm<10?"0":"")+mm;
}
/* CityNavigation: map projection that matches real world coordinates.
   zoom 1 = whole city, 2/3 = centred on the player. */
function mapProject(x,z,view,W,H){
  var spanX=(CITY_BOUNDS.maxX-CITY_BOUNDS.minX)/(view.zoom||1);
  var spanZ=(CITY_BOUNDS.maxZ-CITY_BOUNDS.minZ)/(view.zoom||1);
  var cx=view.zoom>1?view.cx:(CITY_BOUNDS.minX+CITY_BOUNDS.maxX)/2;
  var cz=view.zoom>1?view.cz:(CITY_BOUNDS.minZ+CITY_BOUNDS.maxZ)/2;
  return {x:(x-(cx-spanX/2))/spanX*W,y:(z-(cz-spanZ/2))/spanZ*H};
}
/* CityGLB: optional realistic models. Character GLBs under
   assets/characters/ replace the procedural officer/partner only when
   a GLTFLoader is available and loading succeeds. Building GLBs are
   governed separately by BuildingsV115: registry + loader + LOD
   manager + license audit + procedural fallback. Planned/unverified
   building entries are never fetched. ANY failure (missing file, no
   loader, offline, bad model) keeps the procedural fallback. */
var GLB_MODELS={officer:"assets/characters/officer.glb",partner:"assets/characters/partner.glb",
  police:"assets/characters/police.glb",citizen:"assets/characters/citizen.glb"};
var BUILDING_GLB_REGISTRY=BuildingsV115?BuildingsV115.REGISTRY:{};
var BUILDING_GLB_AUDIT=BuildingsV115?
  BuildingsV115.auditBuildingLicenses(BUILDING_GLB_REGISTRY):
  {ok:false,checked:0,enabled:0,planned:0,loadable:0,failures:[]};

/* Living world: career story, team radio, reputation, economy and
   random city events. Modular pure systems; runtime only renders them.
   Reputation/economy are fictional game systems and never prove IHK
   mastery; XP still comes only from assessed learning decisions. */
var CAREER_RANKS=[
 {id:"trainee",fa:"کارآموز دانشگاهی",de:"Praktikant",xp:0,salary:2500},
 {id:"guard",fa:"مأمور امنیت",de:"Sicherheitskraft",xp:100,salary:3600},
 {id:"officer",fa:"افسر امنیت",de:"Sicherheitsoffizier",xp:300,salary:4800},
 {id:"teamlead",fa:"سرپرست شیفت",de:"Schichtleiter",xp:550,salary:6200},
 {id:"coordinator",fa:"هماهنگ‌کننده امنیت",de:"Sicherheitskoordinator",xp:800,salary:7800},
 {id:"manager",fa:"مدیر امنیت شهر",de:"Sicherheitsmanager",xp:1000,salary:9500}];
function careerState(xp,missionsDone){
  xp=Math.max(0,Math.min(1000,finiteOr(xp,0)));
  var rank=CAREER_RANKS[0],next=null;
  CAREER_RANKS.forEach(function(r,i){if(xp>=r.xp){rank=r;next=CAREER_RANKS[i+1]||null;}});
  return {rank:rank,next:next,xp:xp,missionsDone:Math.max(0,Math.round(finiteOr(missionsDone,0))),
    progress:next?Math.round((xp-rank.xp)/(next.xp-rank.xp)*100):100,
    salary:rank.salary};
}
var STORY_CHAPTERS=[
 {id:"first-shift",fa:"فصل ۱ · اولین شیفت",de:"Kapitel 1 · Erste Schicht",building:"security-hq",needXp:0,needMissions:0,xp:10,euro:300,
  radioFa:"دیسپچ: افسر ایمان، اولین شیفتت در شهر شروع شد. با همراهت به دفتر امنیت گزارش بده.",
  radioDe:"Leitstelle: Offizier Iman, erste Schicht. Mit Partnerin bei der Sicherheitszentrale melden.",
  partnerFa:"همراه: با هم می‌ریم؛ اول مشاهده، بعد گزارش. تو می‌تونی!",
  partnerDe:"Partnerin: Zusammen gehen wir; erst beobachten, dann melden. Du schaffst das!"},
 {id:"market-patrol",fa:"فصل ۲ · گشت بازار",de:"Kapitel 2 · Marktstreife",building:"mall",needXp:50,needMissions:1,xp:10,euro:400,
  radioFa:"دیسپچ: مرکز خرید شلوغ است؛ خروجی‌های اضطراری و مشتری عصبانی را بررسی کن.",
  radioDe:"Leitstelle: Einkaufszentrum voll; Notausgänge und aggressive Kunden prüfen.",
  partnerFa:"همراه: من کنارتم؛ آرام، فاصله امن و لبخند.",
  partnerDe:"Partnerin: Ich bin neben dir; ruhig, Abstand und Lächeln."},
 {id:"night-warehouse",fa:"فصل ۳ · انبار و ورود غیرمجاز",de:"Kapitel 3 · Lager und Zutritt",building:"warehouse",needXp:150,needMissions:3,xp:15,euro:500,
  radioFa:"دیسپچ: گزارش ورود غیرمجاز در انبار؛ Hausrecht و ایمنی خودت اول است.",
  radioDe:"Leitstelle: Unbefugter Zutritt im Lager; Hausrecht und Eigenschutz zuerst.",
  partnerFa:"همراه: تنها وارد ساختمان تاریک نشو؛ من رادیو را نگه می‌دارم.",
  partnerDe:"Partnerin: Nicht allein ins dunkle Gebäude; ich halte den Funk."},
 {id:"hospital-help",fa:"فصل ۴ · کمک در بیمارستان",de:"Kapitel 4 · Hilfe am Krankenhaus",building:"hospital",needXp:300,needMissions:5,xp:15,euro:600,
  radioFa:"دیسپچ: اورژانس پزشکی جلوی بیمارستان؛ کمک اولیه و 112.",
  radioDe:"Leitstelle: Medizinischer Notfall am Krankenhaus; Erste Hilfe und 112.",
  partnerFa:"همراه: من 112 را می‌گیرم، تو کنار مصدوم بمان.",
  partnerDe:"Partnerin: Ich rufe 112, du bleibst beim Verletzten."},
 {id:"city-festival",fa:"فصل ۵ · جشن میدان شهر",de:"Kapitel 5 · Stadtfest am Platz",building:"plaza",needXp:550,needMissions:7,xp:20,euro:800,
  radioFa:"دیسپچ: جشن میدان شروع شد؛ کودک گمشده و بسته مشکوک را زیر نظر بگیر.",
  radioDe:"Leitstelle: Stadtfest beginnt; verlorene Kinder und verdächtiges Gepäck im Blick behalten.",
  partnerFa:"همراه: شهر به ما اعتماد کرده؛ با هم بهترین شیفت را می‌سازیم.",
  partnerDe:"Partnerin: Die Stadt vertraut uns; zusammen machen wir die beste Schicht."},
 {id:"team-leader",fa:"فصل ۶ · سرپرست تیم امنیت",de:"Kapitel 6 · Teamleiter Sicherheit",building:"police",needXp:800,needMissions:10,xp:25,euro:1000,
  radioFa:"دیسپچ: افسر ایمان، به‌عنوان سرپرست تیم با پلیس شهر هماهنگ کن و گزارش نهایی بده.",
  radioDe:"Leitstelle: Als Teamleiter mit der Stadtpolizei koordinieren und Abschlussbericht geben.",
  partnerFa:"همراه: از کارآموزی تا سرپرستی؛ افتخار می‌کنم کنارت بودم.",
  partnerDe:"Partnerin: Vom Praktikanten zum Teamleiter; ich bin stolz, neben dir zu sein."}];
function storyState(xp,missionsDone,done){
  done=done||{};
  for(var i=0;i<STORY_CHAPTERS.length;i++){
    var ch=STORY_CHAPTERS[i];
    if(done[ch.id])continue;
    var unlocked=xp>=ch.needXp&&missionsDone>=ch.needMissions;
    return {chapter:ch,index:i,unlocked:unlocked,
      missingXp:Math.max(0,ch.needXp-xp),missingMissions:Math.max(0,ch.needMissions-missionsDone)};
  }
  return {chapter:null,index:STORY_CHAPTERS.length,unlocked:false,complete:true};
}
function reputationState(rep){
  rep=rep||{};
  function cl(v){return Math.max(-100,Math.min(100,Math.round(finiteOr(v,0))));}
  var r={citizens:cl(rep.citizens),employer:cl(rep.employer),police:cl(rep.police)};
  r.total=Math.round((r.citizens+r.employer+r.police)/3);
  r.labelFa=r.total>=40?"قهرمان محله":(r.total>=15?"مورد اعتماد":(r.total>=-10?"شناخته‌شده":(r.total>=-40?"مشکوک":"بدنام")));
  r.labelDe=r.total>=40?"Viertelheld":(r.total>=15?"Vertrauenswürdig":(r.total>=-10?"Bekannt":(r.total>=-40?"Verdächtig":"Berüchtigt")));
  return r;
}
function reputationStep(rep,event){
  var r=reputationState(rep);
  var d={mission:[6,8,3],help:[8,2,0],story:[8,10,5],talk:[1,0,0],
    punch:[-18,-8,-15],weapon:[-25,-15,-30],steal:[-15,-10,-25],
    arrest:[-10,-12,-20],escape:[-6,-6,-18],fine:[0,0,4]}[event]||[0,0,0];
  return reputationState({citizens:r.citizens+d[0],employer:r.employer+d[1],police:r.police+d[2]});
}
function economyState(balance,rank,day){
  var salary=(rank&&rank.salary)||2500;
  return {balance:Math.round(finiteOr(balance,0)),salary:salary,
    shiftPay:Math.round(salary/20), /* one shift = 1/20 monthly salary */
    rent:650,food:180,transport:90,
    prices:{coffee:4,meal:14,energyDrink:3,repair:120},
    day:day||""};
}
/* ===== v118 cloud fixes: labels / car text / head / balances (pure) ===== */
function clampLabel118(cx,cy,tw,w,h){
  tw=Math.min(Math.max(40,tw||40),Math.max(48,(w||320)-8));
  return {x:Math.max(tw/2+4,Math.min((w||320)-tw/2-4,finiteOr(cx,0))),
    y:Math.max(14,Math.min((h||480)-14,finiteOr(cy,14))),w:tw};
}
function carTextAngle118(heading){
  var a=finiteOr(heading,0);
  var n=Math.atan2(Math.sin(a),Math.cos(a));
  if(Math.cos(n)<0)n+=Math.PI; /* along the body, never upside-down/mirrored */
  return n-a;
}
function clampBalance118(n){return Math.max(0,Math.min(10000000,Math.round(finiteOr(n,0))));}
var HEAD118={radius:0.52,capY:-1.62,eyeX:0.19}; /* v118 readable head, not tiny/huge */


/* ===== v119 cloud fixes: Hbf findable, labeled map, keys, bidi-safe
   position, mode badge. Pure helpers (tested in Node). ===== */
var MAP_PINS119=[
 {id:"home",icon:"✨🏠",fa:"ویلای افسر",de:"Officer Villa",x:60,z:5.8},
 {id:"hbf",icon:"🚉",fa:"ایستگاه مرکزی Hbf",de:"Hauptbahnhof Hbf",x:92,z:17.1},
 {id:"polizei",icon:"🚔",fa:"پاسگاه پلیس",de:"Polizeiwache",x:34,z:-19.4},
 {id:"gericht",icon:"⚖️",fa:"دادگاه و دادستانی",de:"Gericht & Staatsanwaltschaft",x:38.5,z:-19.4},
 {id:"academy",icon:"🎓",fa:"آکادمی Fachkraft",de:"Fachkraft-Akademie",x:51.5,z:-4.6},
 {id:"supermarket",icon:"🛒",fa:"سوپرمارکت",de:"Supermarkt",x:64,z:-4.6},
 {id:"mall",icon:"🏬",fa:"مرکز خرید",de:"Einkaufszentrum",x:72,z:-4.6},
 {id:"hospital",icon:"🏥",fa:"بیمارستان",de:"Krankenhaus",x:52,z:-19.6},
 {id:"rathaus",icon:"🏛️",fa:"شهرداری و ثبت احوال",de:"Rathaus & Melderegister",x:65,z:16.8},
 {id:"kirche",icon:"⛪",fa:"کلیسا · پدر ماتیاس",de:"Kirche · Pfarrer Matthias",x:47,z:22},
 {id:"rotlicht",icon:"🔞",fa:"خانه طلایی ۱۸+ · ۶ کارگر",de:"Golden House 18+ · 6 Mitarbeitende",x:84,z:28.5},
 {id:"bank",icon:"🏦",fa:"بانک شهر طلا",de:"Goldstadt Bank",x:84,z:-4.6},
 {id:"amusement",icon:"🎡",fa:"پارک و شهربازی",de:"Park & Rummel",x:52,z:16.5},
 {id:"school",icon:"🏫",fa:"مدرسه",de:"Schule",x:42.5,z:24.8},
 {id:"university",icon:"🎓",fa:"دانشگاه",de:"Universität",x:64,z:24.8},
 {id:"market",icon:"🧺",fa:"بازار هفتگی",de:"Wochenmarkt",x:60,z:16.5},
 {id:"army",icon:"🪖",fa:"پادگان",de:"Kaserne",x:34,z:-8.8},
 {id:"refugee",icon:"🏠",fa:"اقامتگاه پناهجویان",de:"Flüchtlingsunterkunft",x:40,z:21.4},
 {id:"taxi",icon:"🚕",fa:"تاکسی‌های زرد",de:"Gelbe Taxis",x:74,z:24.8},
 {id:"harbor",icon:"⚓",fa:"دریا و بندر",de:"Meer & Hafen",x:84,z:-29},
 {id:"airport",icon:"✈️",fa:"فرودگاه و باند",de:"Flughafen & Startbahn",x:86,z:22},
 {id:"fire",icon:"🚒",fa:"آتش‌نشانی",de:"Feuerwache",x:34,z:-1.8},
 {id:"cleaning",icon:"🧹",fa:"نظافت شهری",de:"Stadtreinigung",x:58,z:10},
 {id:"stadium",icon:"🏟️",fa:"ورزشگاه",de:"Stadion",x:92,z:17.5},
 {id:"restaurant",icon:"🍽️",fa:"رستوران Matteo Rossi",de:"Restaurant Matteo Rossi",x:74,z:-19.4},
 {id:"cemetery",icon:"🕊️",fa:"گورستان",de:"Friedhof",x:34,z:24.8},
 {id:"mosque",icon:"🕌",fa:"مسجد امام کریمی",de:"Moschee Imam Karimi",x:53,z:24.8},
 {id:"jobcenter",icon:"💼",fa:"جاب‌سنتر",de:"Jobcenter",x:58,z:-19.4},
 {id:"library",icon:"📚",fa:"کتابخانه",de:"Bibliothek",x:44,z:-19.4},
 {id:"museum",icon:"🏛️",fa:"موزه",de:"Museum",x:83.5,z:17.1},
 {id:"post",icon:"📮",fa:"اداره پست",de:"Postamt",x:70,z:24.8},
 {id:"mechanic",icon:"🔧",fa:"تعمیرگاه مکانیکی",de:"Autowerkstatt",x:44,z:-11},
 {id:"carshop",icon:"🚗",fa:"فروشگاه ماشین",de:"Autohaus",x:92,z:-4},
 {id:"bikeshop",icon:"🚲",fa:"فروشگاه دوچرخه",de:"Fahrradladen",x:47,z:16.5},
 {id:"cinema",icon:"🎬",fa:"سینما",de:"Kino",x:68,z:-20},
 {id:"disco",icon:"🪩",fa:"دیسکو",de:"Disco",x:80,z:-20},
 {id:"mafia",icon:"🕵️",fa:"مافیا · انبار دون ویتو",de:"Mafia · Lager von Don Vito",x:70,z:9.4}];
function mapPin119(id){for(var i=0;i<MAP_PINS119.length;i++)
  if(MAP_PINS119[i].id===id)return MAP_PINS119[i];return null;}
/* clamp an off-view minimap marker onto the circle edge so Hbf etc.
   stay visible with a direction even when far away */
function edgeMarker119(px,py,W,H,margin){
  var cx=W/2,cy=H/2,r=Math.max(10,Math.min(W,H)/2-(margin==null?26:margin));
  var dx=finiteOr(px,cx)-cx,dy=finiteOr(py,cy)-cy,d=Math.hypot(dx,dy);
  if(d<=r)return {x:cx+dx,y:cy+dy,edge:false,angle:Math.atan2(dy,dx)};
  return {x:cx+dx/d*r,y:cy+dy/d*r,edge:true,angle:Math.atan2(dy,dx)};}
/* keyboard movement vector: arrows + WASD, diagonals normalized */
function keyInput119(keys){
  keys=keys||{};var x=0,z=0;
  if(keys["arrowleft"]||keys["a"])x-=1;
  if(keys["arrowright"]||keys["d"])x+=1;
  if(keys["arrowup"]||keys["w"])z-=1;
  if(keys["arrowdown"]||keys["s"])z+=1;
  var d=Math.hypot(x,z);if(d>1){x/=d;z/=d;}
  return {x:x,z:z,active:d>0};}
/* explicit x=/z= inside an LTR isolate: RTL text must not flip (60, 5) */
function positionLabel119(x,z){
  return "\u2066(x="+Math.round(finiteOr(x,0))+", z="+Math.round(finiteOr(z,0))+")\u2069";}
function modeBadge119(mode){
  return mode==="3d"?"🧊 سه‌بعدی WebGL · 3D WebGL":
    "🗺️ دوبعدی روشن (بدون WebGL) · Heller 2D-Modus (kein WebGL)";}
/* ===== v120 cloud fixes: readable map labels, visible route, reward
   dialog, dialog priority. Pure helpers (tested in Node). ===== */
function routeDirection120(dx,dz){
  if(Math.abs(dx)>=Math.abs(dz))return dx>=0?
    {fa:"به سمت شرق",de:"nach Osten",arrow:"➡️"}:
    {fa:"به سمت غرب",de:"nach Westen",arrow:"⬅️"};
  return dz>=0?{fa:"به سمت جنوب",de:"nach Süden",arrow:"⬇️"}:
    {fa:"به سمت شمال",de:"nach Norden",arrow:"⬆️"};}
/* Two-leg street route (east/west leg, then north/south leg) so the
   gold line and the spoken step always agree; never a diagonal shortcut
   through buildings. */
function routePlan120(from,to){
  from=from||{};to=to||{};
  var fx=finiteOr(from.x,0),fz=finiteOr(from.z,0),
      tx=finiteOr(to.x,fx),tz=finiteOr(to.z,fz),dx=tx-fx,dz=tz-fz;
  var pts=[{x:fx,z:fz}];
  if(Math.abs(dx)>1.2&&Math.abs(dz)>1.2)pts.push({x:tx,z:fz});
  pts.push({x:tx,z:tz});
  var steps=[],total=0;
  for(var i=1;i<pts.length;i++){
    var sx=pts[i].x-pts[i-1].x,sz=pts[i].z-pts[i-1].z,
        d=Math.hypot(sx,sz);if(d<0.05)continue;total+=d;
    var dir=routeDirection120(sx,sz);
    steps.push({from:pts[i-1],to:pts[i],dist:Math.round(d),
      fa:dir.arrow+" "+dir.fa+" "+Math.round(d)+" متر",
      de:dir.arrow+" "+dir.de+" "+Math.round(d)+" m"});}
  return {points:pts,steps:steps,total:Math.round(total),
    arrived:total<2.2};}
function routeNext120(from,to){
  var plan=routePlan120(from,to);
  if(plan.arrived)return {plan:plan,point:plan.points[plan.points.length-1],
    remaining:0,stepFa:"رسیدی ✓",stepDe:"Angekommen ✓",arrived:true};
  var fx=finiteOr((from||{}).x,0),fz=finiteOr((from||{}).z,0),idx=0;
  for(var i=1;i<plan.points.length;i++){
    if(Math.hypot(plan.points[i].x-fx,plan.points[i].z-fz)>2.2){idx=i;break;}
    idx=i;}
  var remaining=0,px=fx,pz=fz;
  for(var j=idx;j<plan.points.length;j++){
    remaining+=Math.hypot(plan.points[j].x-px,plan.points[j].z-pz);
    px=plan.points[j].x;pz=plan.points[j].z;}
  var step=plan.steps[Math.min(idx-1,plan.steps.length-1)]||plan.steps[0];
  return {plan:plan,point:plan.points[idx],remaining:Math.round(remaining),
    stepFa:step?step.fa:"",stepDe:step?step.de:"",arrived:false};}
/* Clamp every label inside the map and push overlapping labels apart
   vertically; a label is never clipped, mirrored or stacked unreadable. */
function mapLabelLayout120(labels,W,H){
  W=Math.max(80,finiteOr(W,260));H=Math.max(80,finiteOr(H,260));
  var placed=[];
  (labels||[]).forEach(function(l){
    var w=Math.min(Math.max(34,finiteOr(l.w,70)),W-8),h=18;
    var x=Math.max(w/2+4,Math.min(W-w/2-4,finiteOr(l.x,W/2)));
    var y=Math.max(12,Math.min(H-8,finiteOr(l.y,H/2)));
    for(var guard=0;guard<24;guard++){
      var hit=null;
      for(var i=0;i<placed.length;i++){var p=placed[i];
        if(Math.abs(p.x-x)<(p.w+w)/2+2&&Math.abs(p.y-y)<h+2){hit=p;break;}}
      if(!hit)break;
      y=hit.y+h+3;
      if(y>H-8){y=Math.max(12,hit.y-h-3);
        if(Math.abs(y-hit.y)<h+2)break;}}
    y=Math.max(12,Math.min(H-8,y));
    placed.push({id:l.id,text:l.text,x:Math.round(x),y:Math.round(y),w:Math.round(w),h:h});});
  return placed;}
function rewardDialog120(result,balance){
  result=result||{};balance=balance||{};
  var xp=Math.max(0,Math.round(finiteOr(result.xp,0))),
      euro=Math.max(0,Math.round(finiteOr(result.euro,0)));
  var status=result.status||(xp||euro?"given":"none");
  /* v131: a partially capped reward is labelled partial, never as a
     full reward; euro amounts use de-DE thousand separators. */
  var partial=!!result.capped&&(xp>0||euro>0);
  if(partial)status="partial";
  var fmt=function(n){return n.toLocaleString("de-DE");};
  var parts=[];if(xp)parts.push("+"+xp+" XP");if(euro)parts.push("+"+fmt(euro)+" €");
  var title=status==="given"?"🎉 جایزه گرفتی! · Belohnung erhalten!":
    status==="partial"?"🎉 جایزهٔ جزئی گرفتی (سقف روزانه) · Teilbelohnung (Tageslimit)":
    status==="already"?"ℹ️ جایزه امروز قبلاً گرفته شده · Heute schon erhalten":
    status==="capped"?"ℹ️ سقف جایزه امروز پر شد · Tageslimit erreicht":
    "ℹ️ جایزه‌ای داده نشد · Keine Belohnung";
  var noteFa=partial?" بخشی از جایزه به سقف روزانه خورد و داده نشد.":"",
      noteDe=partial?" Ein Teil fiel ans Tageslimit und wurde nicht gezahlt.":"";
  return {status:status,partial:partial,title:title,parts:parts,
    bodyFa:(parts.length?parts.join(" · ")+" — ":"")+
      "موجودی: "+Math.max(0,Math.round(finiteOr(balance.xp,0)))+" XP · "+
      fmt(Math.max(0,Math.round(finiteOr(balance.euro,0))))+" €"+noteFa,
    bodyDe:(parts.length?parts.join(" · ")+" — ":"")+"Stand: "+
      Math.max(0,Math.round(finiteOr(balance.xp,0)))+" XP · "+
      fmt(Math.max(0,Math.round(finiteOr(balance.euro,0))))+" €"+noteDe};}
/* One dialog at a time: reward > panel > toast > companion. */
function dialogPriority120(state){
  state=state||{};
  if(state.reward)return "reward";
  if(state.panel)return "panel";
  if(state.toast)return "toast";
  if(state.companion)return "companion";
  return "none";}



/* ===== v121 cloud fixes: fresh balances, label layout, route cards.
   Pure helpers (tested in Node). ===== */
/* Pick the freshest balance source: newest updatedAt wins; ties go to
   the persisted wallet (what every surface writes), then in-memory
   GameWallet, then the range save. A stale in-memory copy can no
   longer hide a newer persisted balance (cloud v121 mismatch). */
function freshBalance121(sources){
  var best=null;
  (sources||[]).forEach(function(s,i){
    if(!s||typeof s.balance!=="number"||!isFinite(s.balance))return;
    var cand={balance:clampBalance118(s.balance),
      energy:(typeof s.energy==="number"&&isFinite(s.energy))?
        Math.max(0,Math.min(100,Math.round(s.energy))):null,
      at:finiteOr(s.updatedAt,0),rank:finiteOr(s.rank,i),source:s.source||""};
    if(!best||cand.at>best.at||(cand.at===best.at&&cand.rank<best.rank))
      best=cand;});
  return best||{balance:500,energy:100,at:0,rank:99,source:"default"};}
/* Label layout v121: priority labels first (destination), each label
   tries offsets around its anchor and takes the first spot that is
   fully inside and overlaps nothing already placed. A low-priority
   label that cannot fit is hidden instead of stacked unreadable;
   priority labels are always placed (clamped inside). */
function mapLabelLayout121(labels,W,H){
  W=Math.max(80,finiteOr(W,260));H=Math.max(80,finiteOr(H,260));
  var sorted=(labels||[]).slice().sort(function(a,b){
    return finiteOr(b.priority,0)-finiteOr(a.priority,0);});
  var placed=[],out=[];
  sorted.forEach(function(l){
    var w=Math.min(Math.max(34,finiteOr(l.w,70)),W-8),h=18;
    var ax=finiteOr(l.x,W/2),ay=finiteOr(l.y,H/2);
    var offs=[[0,0],[0,-22],[0,22],[-w/2-6,0],[w/2+6,0],
      [-w/2-6,-22],[w/2+6,-22],[-w/2-6,22],[w/2+6,22],
      [0,-44],[0,44],[-w/2-6,-44],[w/2+6,44]];
    var chosen=null;
    for(var k=0;k<offs.length&&!chosen;k++){
      var x=ax+offs[k][0],y=ay+offs[k][1];
      if(x-w/2<3||x+w/2>W-3||y<12||y>H-8)continue;
      var hit=false;
      for(var i=0;i<placed.length;i++){var p=placed[i];
        if(Math.abs(p.x-x)<(p.w+w)/2+2&&Math.abs(p.y-y)<h+2){hit=true;break;}}
      if(!hit)chosen={x:x,y:y};}
    if(!chosen&&finiteOr(l.priority,0)>0){
      chosen={x:Math.max(w/2+4,Math.min(W-w/2-4,ax)),
              y:Math.max(12,Math.min(H-8,ay))};}
    if(!chosen){out.push({id:l.id,text:l.text,x:Math.round(ax),
      y:Math.round(ay),w:Math.round(w),h:h,hidden:true});return;}
    var rec={id:l.id,text:l.text,x:Math.round(chosen.x),
      y:Math.round(chosen.y),w:Math.round(w),h:h,hidden:false};
    placed.push(rec);out.push(rec);});
  return out;}
/* Map pin id -> destination id (hospital pin had no DESTS entry, so
   its route card silently kept the old destination in v121). */
var PIN_DEST121={hospital:"living-hospital",rathaus:"living-rathaus",kirche:"living-kirche",rotlicht:"living-rotlicht",bank:"bank127",amusement:"amusement127",school:"school127",university:"university127",market:"market127",army:"army127",refugee:"refugee127",taxi:"taxi127",harbor:"living-harbor",airport:"living-airport",fire:"living-fire",cleaning:"cleaning127",stadium:"stadium127",restaurant:"restaurant127",cemetery:"cemetery127",mosque:"mosque127",cinema:"living-cinema",disco:"living-disco",jobcenter:"jobcenter127",library:"library127",museum:"museum127",post:"post127",mechanic:"mechanic127",carshop:"carshop127",bikeshop:"bikeshop127",mafia:"mafia127"};
function pinDestId121(id){return PIN_DEST121[id]||id;}
/* Route card model: only the REMAINING legs with remaining metres
   (v121 listed full legs, so steps disagreed with the total), the
   intermediate exit named when indoors, and no fake distance when
   the player is not in the city yet. */
function routeCard121(from,target,finalDest,zone){
  from=from||{};target=target||{};finalDest=finalDest||target;
  var next=routeNext120(from,target),steps=[];
  if(!next.arrived){
    var pts=[{x:finiteOr(from.x,0),z:finiteOr(from.z,0)}];
    var planPts=next.plan.points;
    for(var i=1;i<planPts.length;i++)
      if(Math.hypot(planPts[i].x-pts[0].x,planPts[i].z-pts[0].z)>0.05)
        pts.push(planPts[i]);
    for(var j=1;j<pts.length;j++){
      var sx=pts[j].x-pts[j-1].x,sz=pts[j].z-pts[j-1].z,
          d=Math.hypot(sx,sz);if(d<0.05)continue;
      var dir=routeDirection120(sx,sz);
      steps.push({dist:Math.round(d),
        fa:dir.arrow+" "+dir.fa+" "+Math.round(d)+" متر",
        de:dir.arrow+" "+dir.de+" "+Math.round(d)+" m"});}}
  var total=steps.reduce(function(a,s){return a+s.dist;},0);
  return {arrived:next.arrived,steps:steps,remaining:total,
    intermediate:(target.fa&&finalDest.fa&&target.fa!==finalDest.fa)?
      {fa:target.fa,de:target.de||target.fa}:null,
    finalFa:finalDest.fa||"",finalDe:finalDest.de||"",
    indoor:zone!=="city"};}



/* ===== v122 cloud fixes: duplicate labels/cards + RTL. Pure helpers. ===== */
/* Normalise a label for duplicate detection: emoji/punctuation and
   extra spaces must not make "🧭 خانه" and "خانه" two labels. */
function normalizeLabel122(text){
  return String(text==null?"":text).toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu," ").trim().replace(/\s+/g," ");}
function dedupeLabels122(labels){
  var byKey={},order=[];
  (labels||[]).forEach(function(l){
    if(!l)return;
    var key=normalizeLabel122(l.text)||String(l.id||"");
    if(!key)return;
    var prev=byKey[key];
    if(!prev){byKey[key]=l;order.push(key);return;}
    if(finiteOr(l.priority,0)>finiteOr(prev.priority,0))byKey[key]=l;});
  return order.map(function(k){return byKey[k];});}
/* One card per destination: same dest id, or same name+place, is a
   duplicate card even if it arrived via pin and building registries. */
function destKey122(id){
  var d=String(id||"").replace(/^dest-/,"").replace(/^living-/,"");
  var alias={police:"polizei",bus:"hbf","security-hq":"office"};
  return alias[d]||d;}
function dedupeCards122(cards){
  var seen={},out=[];
  (cards||[]).forEach(function(c){
    if(!c)return;
    var dest=destKey122(c._dest||c.dest||c.id||"");
    var nameKey="name:"+normalizeLabel122((c.fa||"")+" "+(c.de||""))+"@"+
      Math.round(finiteOr(c.x,0))+","+Math.round(finiteOr(c.z,0));
    var keys=dest?["dest:"+dest,nameKey]:[nameKey];
    for(var i=0;i<keys.length;i++)if(seen[keys[i]])return;
    keys.forEach(function(k){seen[k]=1;});out.push(c);});
  return out;}
/* Bidi-safe mixed label: Persian stays RTL, German/numbers/§-refs are
   isolated LTR so cloud RTL rendering cannot flip or mirror them. */
function bidiLabel122(fa,de){
  var f=String(fa==null?"":fa).trim(),d=String(de==null?"":de).trim();
  if(f&&d)return f+" · \u2066"+d+"\u2069";
  return f||("\u2066"+d+"\u2069");}

/* ===== v118 Hauptbahnhof (Hbf): platforms, schedule, passengers,
   Zugbegleiter missions. Fictional training timetable (not DB live data),
   educational only, NEEDS_LEGAL_REVIEW / not official IHK. ===== */
var HBF118={
 center:{x:140,z:0},trainCenter:{x:165,z:0},
 platforms:[
  {gleis:1,z:-4.5,fa:"سکوی ۱",de:"Gleis 1"},
  {gleis:2,z:-1.5,fa:"سکوی ۲",de:"Gleis 2"},
  {gleis:3,z:1.5,fa:"سکوی ۳",de:"Gleis 3"},
  {gleis:4,z:4.5,fa:"سکوی ۴",de:"Gleis 4"}],
 departures:[
  {id:"re7",train:"RE 7",destFa:"دوسلدورف",destDe:"Düsseldorf Hbf",time:605,gleis:2,delay:0},
  {id:"s1",train:"S 1",destFa:"اسن",destDe:"Essen Hbf",time:618,gleis:1,delay:5},
  {id:"ice",train:"ICE 612",destFa:"کلن",destDe:"Köln Hbf",time:632,gleis:3,delay:0},
  {id:"re10",train:"RE 10",destFa:"کرفلد",destDe:"Krefeld Hbf",time:647,gleis:2,delay:12},
  {id:"s8",train:"S 8",destFa:"مونشن‌گلادباخ",destDe:"Mönchengladbach Hbf",time:665,gleis:4,delay:0},
  {id:"rb33",train:"RB 33",destFa:"آخن",destDe:"Aachen Hbf",time:690,gleis:1,delay:3},
  {id:"re7b",train:"RE 7",destFa:"دوسلدورف",destDe:"Düsseldorf Hbf",time:725,gleis:2,delay:0},
  {id:"ice2",train:"ICE 614",destFa:"فرانکفورت",destDe:"Frankfurt (Main) Hbf",time:752,gleis:3,delay:8}],
 passengers:[
  {id:"ayse",name:"Ayşe",fa:"عایشه",gleis:2,x:134.5,z:-1.5,female:true,
   needFa:"سکو و قطار دوسلدورف را پیدا نمی‌کنم.",needDe:"Ich finde Gleis und Zug nach Düsseldorf nicht.",
   helpFa:"سکوی ۲، تابلو را با هم چک می‌کنیم؛ پشت خط زرد بمانید.",helpDe:"Gleis 2, wir prüfen die Anzeige; bitte hinter der gelben Linie bleiben."},
  {id:"peter",name:"Peter",fa:"پتر",gleis:1,x:137,z:4.5,female:false,
   needFa:"قطارم تأخیر دارد، کجا اطلاع بگیرم؟",needDe:"Mein Zug hat Verspätung, wo informiere ich mich?",
   helpFa:"تابلوی حرکت و اعلام ایستگاه؛ برای بلیت به مرکز سفر راهنمایی‌تان می‌کنم.",helpDe:"Abfahrtstafel und Durchsage; fürs Ticket zeige ich das Reisezentrum."},
  {id:"marta",name:"Marta",fa:"مارتا",gleis:3,x:143,z:1.5,female:true,
   needFa:"چمدانم سنگین است و آسانسور را نمی‌بینم.",needDe:"Mein Koffer ist schwer, ich sehe den Aufzug nicht.",
   helpFa:"همراهتان تا آسانسور می‌آیم؛ از لبه سکو فاصله بگیرید.",helpDe:"Ich begleite Sie zum Aufzug; Abstand zur Bahnsteigkante."},
  {id:"deniz",name:"Deniz",fa:"دنیز",gleis:4,x:146,z:4.5,female:false,
   needFa:"بلیتم در موبایل است، کنترل چطور انجام می‌شود؟",needDe:"Mein Ticket ist im Handy, wie läuft die Kontrolle?",
   helpFa:"در قطار Zugbegleiter آن را اسکن می‌کند؛ آماده نگه دارید.",helpDe:"Im Zug scannt der Zugbegleiter es; bitte bereithalten."},
  {id:"lena-hbf",name:"Lena",fa:"لنا",gleis:2,x:158,z:0,female:true,train:true,
   needFa:"جای نشستن و واگن آرام کجاست؟",needDe:"Wo sind Sitzplätze und der Ruhebereich?",
   helpFa:"واگن بعدی بخش آرام است؛ راهرو و درها را آزاد نگه دارید.",helpDe:"Der nächste Wagen ist Ruhebereich; Gang und Türen freihalten."},
  {id:"omar-hbf",name:"Omar",fa:"عمر",gleis:2,x:168,z:0,female:false,train:true,
   needFa:"ایستگاه بعدی را نشنیدم.",needDe:"Ich habe den nächsten Halt nicht gehört.",
   helpFa:"ایستگاه بعدی روی نمایشگر است؛ Zugbegleiter هم اعلام می‌کند.",helpDe:"Der nächste Halt steht auf dem Display; der Zugbegleiter sagt ihn an."}],
 missions:[
  {id:"ticket",icon:"🎫",domain:"kunde",xp:15,euro:300,place:"train",
   fa:"مسافر بدون بلیت در قطار",de:"Fahrgast ohne Ticket im Zug",
   legal:"Beförderungsbedingungen · erhöhtes Beförderungsentgelt · Bundespolizei",
   sFa:"مسافری بلیت ندارد، عصبانی است و می‌گوید پول نمی‌دهم؛ حمله نمی‌کند و راهرو را بسته است.",
   sDe:"Ein Fahrgast ohne Ticket ist laut, greift aber nicht an und blockiert den Gang.",
   qFa:"اقدام حرفه‌ای Zugbegleiter و امنیت چیست؟",qDe:"Professionelle Maßnahme von Zugbegleiter und Sicherheit?",
   opts:[["فاصله امن، آرام و محترمانه توضیح، راهرو را باز کن، طبق مقررات جریمه/ثبت و در صورت امتناع پلیس فدرال در ایستگاه بعدی؛ بدون گرفتن کیف یا پول به زور","Abstand, ruhig erklären, Gang freimachen, nach Regeln erhöhtes Entgelt/Notiz, bei Weigerung Bundespolizei am nächsten Halt; keine Tasche/Geld mit Zwang",1],
         ["کیف او را نگه دار تا پول بدهد","Tasche festhalten, bis er zahlt",0],
         ["او را از قطار در حال حرکت پیاده کن","Aus dem fahrenden Zug werfen",0]],
   whyFa:"بدون حمله، زور و نگه‌داشتن اموال مجاز نیست؛ مقررات حمل‌ونقل و پلیس فدرال مسیر قانونی است.",
   whyDe:"Ohne Angriff kein Zwang an Sachen; Beförderungsregeln und Bundespolizei sind der Weg."},
  {id:"drunk-train",icon:"🍺",domain:"verhalten",xp:15,euro:300,place:"hbf",
   fa:"مسافر مست کنار لبه سکو",de:"Betrunkener Fahrgast an der Bahnsteigkante",
   legal:"Hausrecht · Gleissicherheit · Polizei 110",
   sFa:"مردی مست نزدیک لبه سکو فریاد می‌زند و بطری دارد؛ مسافران نزدیک ریل ایستاده‌اند.",
   sDe:"Ein Betrunkener schreit nahe der Kante mit Flasche; Fahrgäste stehen am Gleis.",
   qFa:"اولویت و اقدام درست چیست؟",qDe:"Priorität und richtige Maßnahme?",
   opts:[["مسافران را از لبه دور کن، فاصله امن و تنش‌زدایی، Zugbegleiter/مرکز و پلیس؛ او را هل نده و بین او و ریل نایست","Fahrgäste von der Kante weg, Abstand und Deeskalation, Zugbegleiter/Zentrale und Polizei; nicht stoßen, nicht zwischen Mann und Gleis",1],
         ["او را بگیر و از سکو بیرون بکش","Packen und vom Bahnsteig ziehen",0],
         ["به او بگو روی ریل راه برود تا آرام شود","Ihn aufs Gleis schicken",0]],
   whyFa:"ایمنی ریل و جان مردم اول است؛ هل‌دادن کنار قطار می‌تواند مرگبار شود.",
   whyDe:"Gleissicherheit zuerst; Stoßen am Zug kann tödlich sein."},
  {id:"bag-platform",icon:"🎒",domain:"konzept",xp:20,euro:400,place:"hbf",
   fa:"کیف بی‌صاحب روی سکو",de:"Herrenlose Tasche auf dem Bahnsteig",
   legal:"Gefahrenabwehr · Bundespolizei 110",
   sFa:"کوله‌ای بی‌صاحب کنار نیمکت سکوی ۲ است و صاحبش معلوم نیست.",
   sDe:"Ein herrenloser Rucksack steht an Gleis 2, Besitzer unbekannt.",
   qFa:"اقدام امن چیست؟",qDe:"Sichere Maßnahme?",
   opts:[["دست نزن، محدوده را خالی و فاصله امن، اعلام به مرکز و پلیس فدرال 110، مشاهده از دور و گزارش","Nicht anfassen, Bereich räumen und Abstand, Zentrale und Bundespolizei 110, aus der Ferne beobachten, Bericht",1],
         ["کیف را باز کن و داخلش را بگرد","Tasche öffnen und durchsuchen",0],
         ["آن را به دفتر گمشده‌ها ببر","Zum Fundbüro tragen",0]],
   whyFa:"بسته مشکوک را باز یا جابه‌جا نکن؛ تخلیه محدوده و پلیس متخصص.",
   whyDe:"Verdächtiges Gepäck nie öffnen/bewegen; räumen und Polizei."},
  {id:"door-blocked",icon:"🚪",domain:"verhalten",xp:15,euro:300,place:"train",
   fa:"در قطار بسته نمی‌شود",de:"Zugtür schließt nicht",
   legal:"Betriebssicherheit · Zugbegleiter/Lokführer",
   sFa:"چمدانی در درِ قطار گیر کرده و مسافر می‌خواهد با زور در را ببندد؛ قطار آماده حرکت است.",
   sDe:"Ein Koffer klemmt in der Tür, ein Fahrgast drückt gewaltsam; Abfahrt steht bevor.",
   qFa:"چه می‌کنی؟",qDe:"Was tust du?",
   opts:[["مسافران را عقب نگه دار، به Zugbegleiter و راننده اطلاع بده، فقط با دستور آن‌ها و بدون خطر چمدان را آزاد کن؛ در را با زور نبند","Fahrgäste zurückhalten, Zugbegleiter/Lokführer informieren, Koffer nur nach Anweisung und gefahrlos lösen; Tür nicht mit Gewalt schließen",1],
         ["با پا در را فشار بده تا بسته شود","Tür mit dem Fuß zudrücken",0],
         ["به مسافر بگو کنار ریل پیاده شود","Fahrgast ans Gleis schicken",0]],
   whyFa:"در قطار وسیله ایمنی است؛ فقط خدمه قطار درباره حرکت و در تصمیم می‌گیرد.",
   whyDe:"Die Tür ist Sicherheitstechnik; nur das Zugpersonal entscheidet."},
  {id:"lost-child-hbf",icon:"🧒",domain:"verhalten",xp:15,euro:300,place:"hbf",
   fa:"کودک گمشده در Hbf",de:"Verlorenes Kind im Hbf",
   legal:"Kindessicherheit · Bundespolizei/Zentrale",
   sFa:"کودکی تنها کنار تابلوی حرکت گریه می‌کند و نام والدین را نمی‌داند.",
   sDe:"Ein Kind weint allein an der Abfahrtstafel und kennt die Elternnamen nicht.",
   qFa:"اولین اقدام چیست؟",qDe:"Erster Schritt?",
   opts:[["کنار کودک بمان، آرام‌سازی، اعلام به مرکز ایستگاه و پلیس فدرال، مشخصات را ثبت و تحویل فقط با بررسی هویت","Beim Kind bleiben, beruhigen, Bahnhofszentrale und Bundespolizei, Daten notieren, Übergabe nur mit Identitätsprüfung",1],
         ["کودک را به اولین بزرگسال تحویل بده","Kind dem ersten Erwachsenen geben",0],
         ["از کودک عکس بگیر و در شبکه اجتماعی بگذار","Foto in Social Media stellen",0]],
   whyFa:"کودک را تنها نگذار و به فرد بررسی‌نشده تحویل نده.",
   whyDe:"Kind nicht allein lassen und nicht ungeprüft übergeben."}]};

/* ===== v131 Hbf trains + Zugbegleiter (Issue #19): real train cycle
   SCHEDULED -> ARRIVING -> BOARDING -> DEPARTING -> IN_TRANSIT ->
   ARRIVED, crew duties per phase, extra missions. Player stays
   security; Zugbegleiterin Julia is the train colleague (not a
   selectable job). Fictional timetable, not DB live data. ===== */
var ZUG_CREW131=[
 {id:"julia",name:"Julia",roleFa:"Zugbegleiterin · کنترل بلیت، درها، اعلام ایستگاه",roleDe:"Zugbegleiterin: Tickets, Türen, Ansagen",female:true},
 {id:"lokfuehrer",name:"Markus",roleFa:"Lokführer · راننده قطار، حرکت فقط با سیگنال و دستور",roleDe:"Lokführer: Fahrt nur mit Signal und Auftrag",female:false},
 {id:"dispatcher",name:"Leitstelle",roleFa:"مرکز کنترل ایستگاه · سکو، تأخیر و اعلام",roleDe:"Bahnhofs-Leitstelle: Gleise, Verspätung, Durchsagen",female:false}];
var ZUG_PHASES131=["SCHEDULED","ARRIVING","BOARDING","DEPARTING","IN_TRANSIT","ARRIVED"];
function trainCycle131(minutes,dep){
 var d=dep||nextDeparture118(minutes)||hbfSchedule118(minutes)[0];
 if(!d)return null;
 var rel=((finiteOr(minutes,600)%1440)+1440)%1440-d.effective;
 var phase,offset,doorsOpen=false,speed=0;
 if(rel<-12){phase="SCHEDULED";offset=-26;}
 else if(rel<-4){phase="ARRIVING";var k=(rel+12)/8;
  offset=-26*(1-k)*(1-k);speed=Math.round(40*(1-k));}
 else if(rel<0){phase="BOARDING";offset=0;doorsOpen=true;}
 else if(rel<2){phase="DEPARTING";offset=2.5*rel*rel;speed=Math.round(18*rel);}
 else if(rel<20){phase="IN_TRANSIT";offset=10+(rel-2)*2;speed=80;}
 else{phase="ARRIVED";offset=46;}
 var ann={
  SCHEDULED:["قطار "+d.train+" به "+d.destFa+" طبق برنامه سکوی "+d.gleis,
   d.train+" nach "+d.destDe+", planmäßig Gleis "+d.gleis],
  ARRIVING:["قطار "+d.train+" وارد سکوی "+d.gleis+" می‌شود؛ پشت خط زرد بمانید",
   d.train+" fährt auf Gleis "+d.gleis+" ein; hinter der gelben Linie bleiben"],
  BOARDING:["سوار شوید؛ درها باز است، اول پیاده‌ها بعد سوارها",
   "Einsteigen bitte; erst aussteigen lassen, dann einsteigen"],
  DEPARTING:["درها بسته می‌شود؛ از لبه سکو فاصله بگیرید",
   "Türen schließen; Abstand zur Bahnsteigkante"],
  IN_TRANSIT:["قطار در مسیر "+d.destFa+" است؛ بلیت‌ها آماده باشد",
   "Zug unterwegs nach "+d.destDe+"; Tickets bereithalten"],
  ARRIVED:["قطار به "+d.destFa+" رسید؛ وسایل خود را فراموش نکنید",
   "Ankunft "+d.destDe+"; Gepäck nicht vergessen"]}[phase];
 return {phase:phase,train:d.train,destFa:d.destFa,destDe:d.destDe,
  gleis:d.gleis,effective:d.effective,delay:d.delay,relMin:rel,
  offset:Math.round(offset*100)/100,doorsOpen:doorsOpen,speedKmh:speed,
  announcementFa:ann[0],announcementDe:ann[1]};}
function zugbegleiterDuty131(phase){
 return {SCHEDULED:"بررسی سکو و آماده‌سازی کنترل بلیت · Bahnsteig prüfen, Ticketkontrolle vorbereiten",
  ARRIVING:"ایستادن کنار در، هشدار خط زرد و کمک به مسافر کم‌توان · An der Tür stehen, gelbe Linie, Hilfe für Mobilitätseingeschränkte",
  BOARDING:"نظارت سوار/پیاده شدن، درها و چمدان؛ بستن در فقط با دید آزاد · Ein-/Ausstieg, Türen und Gepäck überwachen",
  DEPARTING:"اعلام بستن درها و تأیید حرکت به Lokführer · Türschließung ansagen, Abfahrt an Lokführer melden",
  IN_TRANSIT:"اسکن بلیت، اعلام ایستگاه بعدی، رسیدگی به اختلاف و اضطراری · Tickets scannen, Halte ansagen, Konflikte/Notfälle",
  ARRIVED:"باز کردن درها، کمک پیاده شدن و بررسی واگن خالی · Türen öffnen, Ausstieg helfen, Wagen kontrollieren"
 }[phase]||"";}
var ZUG_MISSIONS131=[
 {id:"delay-crowd",icon:"⏰",domain:"kunde",xp:15,euro:300,place:"hbf",
  fa:"تأخیر و ازدحام روی سکو",de:"Verspätung und Gedränge am Gleis",
  legal:"Hausrecht · Bahnsteig-Sicherheit · Durchsage",
  sFa:"قطار ۱۲ دقیقه تأخیر دارد، سکو شلوغ است و مردم به لبه نزدیک می‌شوند.",
  sDe:"12 Minuten Verspätung, der Bahnsteig ist voll, Menschen drängen zur Kante.",
  qFa:"اقدام درست امنیت و Zugbegleiter چیست؟",qDe:"Richtige Maßnahme von Sicherheit und Zugbegleiter?",
  opts:[["اعلام روشن تأخیر و سکو، باز کردن مسیر، نگه داشتن مردم پشت خط زرد و اطلاع به Leitstelle؛ هل نده و قول زمان قطعی نده","Klare Durchsage zu Verspätung/Gleis, Wege freihalten, hinter gelber Linie halten, Leitstelle informieren; nicht schieben, keine falschen Zeitversprechen",1],
        ["بگو قطار همین الان می‌رسد تا آرام شوند","Sagen, der Zug komme sofort, damit Ruhe ist",0],
        ["مردم را از سکو بیرون کن","Alle vom Bahnsteig werfen",0]],
  whyFa:"اطلاع درست و فاصله از لبه، ازدحام و خطر را کم می‌کند.",
  whyDe:"Ehrliche Information und Abstand zur Kante senken Gefahr und Gedränge."},
 {id:"seat-dispute",icon:"💺",domain:"verhalten",xp:15,euro:300,place:"train",
  fa:"دعوا بر سر صندلی رزروشده",de:"Streit um reservierten Sitzplatz",
  legal:"Beförderungsbedingungen · Deeskalation",
  sFa:"دو مسافر بر سر صندلی رزروشده داد می‌زنند و راهرو بسته شده است.",
  sDe:"Zwei Fahrgäste streiten laut um einen reservierten Platz, der Gang ist blockiert.",
  qFa:"چه می‌کنی؟",qDe:"Was tust du?",
  opts:[["آرام‌سازی، بررسی رزرو روی بلیت/نمایشگر، صندلی جایگزین پیشنهاد کن و راهرو را باز کن؛ بدون تماس بدنی","Beruhigen, Reservierung auf Ticket/Display prüfen, Alternativplatz anbieten, Gang freimachen; kein Körperkontakt",1],
        ["هر دو را از قطار پیاده کن","Beide aus dem Zug werfen",0],
        ["صندلی را به قوی‌تر بده","Platz dem Stärkeren geben",0]],
  whyFa:"مدرک رزرو و راه‌حل جایگزین، اختلاف را بدون زور حل می‌کند.",
  whyDe:"Reservierungsnachweis plus Alternative löst den Streit ohne Zwang."},
 {id:"medical-train",icon:"🚑",domain:"verhalten",xp:20,euro:400,place:"train",
  fa:"حال بد مسافر در قطار",de:"Medizinischer Notfall im Zug",
  legal:"Erste Hilfe · Notruf 112 · Zugpersonal",
  sFa:"مسافری در واگن بیهوش می‌شود و همراهانش وحشت کرده‌اند.",
  sDe:"Ein Fahrgast wird im Wagen bewusstlos, Begleiter sind panisch.",
  qFa:"اولویت‌ها چیست؟",qDe:"Was sind die Prioritäten?",
  opts:[["کمک اولیه و وضعیت تنفس، خبر دادن Zugbegleiter/Lokführer و 112، فضای خالی دور بیمار و آماده تحویل در ایستگاه بعدی؛ ترمز اضطراری فقط با دستور خدمه","Erste Hilfe und Atmung prüfen, Zugbegleiter/Lokführer und 112 informieren, Platz schaffen, Übergabe am nächsten Halt; Notbremse nur nach Anweisung des Personals",1],
        ["فوراً ترمز اضطراری را بکش","Sofort Notbremse ziehen",0],
        ["بیمار را تنها بگذار تا ایستگاه مقصد","Kranken bis zum Ziel allein lassen",0]],
  whyFa:"کمک سریع و هماهنگی با خدمه، بیمار را زودتر به آمبولانس می‌رساند.",
  whyDe:"Schnelle Hilfe plus Personal-Koordination bringt den Rettungswagen früher."},
 {id:"luggage-train",icon:"🧳",domain:"konzept",xp:20,euro:400,place:"train",
  fa:"چمدان بی‌صاحب در واگن",de:"Herrenloses Gepäck im Wagen",
  legal:"Gefahrenabwehr · Bundespolizei 110",
  sFa:"چمدانی بی‌صاحب کنار در واگن است و کسی آن را نمی‌شناسد.",
  sDe:"Ein herrenloser Koffer steht an der Wagentür, niemand kennt ihn.",
  qFa:"اقدام امن چیست؟",qDe:"Sichere Maßnahme?",
  opts:[["دست نزن، مسافران را از واگن دور کن، Zugbegleiter و پلیس فدرال 110 را خبر کن و از دور مشاهده کن","Nicht anfassen, Fahrgäste aus dem Wagen bringen, Zugbegleiter und Bundespolizei 110 rufen, aus der Ferne beobachten",1],
        ["چمدان را باز کن و بگرد","Koffer öffnen und durchsuchen",0],
        ["آن را از پنجره بیرون بینداز","Aus dem Fenster werfen",0]],
  whyFa:"بسته مشکوک را باز یا جابه‌جا نکن؛ تخلیه و پلیس متخصص.",
  whyDe:"Verdächtiges Gepäck nie öffnen/bewegen; räumen und Polizei."}];
function zugMission131(id){
 for(var i=0;i<ZUG_MISSIONS131.length;i++)
  if(ZUG_MISSIONS131[i].id===id)return ZUG_MISSIONS131[i];
 return zugMissionById118(id);}
function hbfSchedule118(minutes){
  var m=((finiteOr(minutes,600)%1440)+1440)%1440;
  return HBF118.departures.map(function(d){
    var eff=d.time+(d.delay||0);
    var status=eff<m-2?"departed":(eff<=m+5?"boarding":(d.delay?"delayed":"ontime"));
    return {id:d.id,train:d.train,destFa:d.destFa,destDe:d.destDe,
      time:d.time,effective:eff,gleis:d.gleis,delay:d.delay||0,status:status,
      inMin:eff-m};
  }).sort(function(a,b){return a.effective-b.effective;});
}
function nextDeparture118(minutes,gleis){
  var list=hbfSchedule118(minutes).filter(function(d){
    return d.status!=="departed"&&(gleis==null||d.gleis===gleis);});
  return list[0]||null;
}
function zugMissionById118(id){
  for(var i=0;i<HBF118.missions.length;i++)if(HBF118.missions[i].id===id)return HBF118.missions[i];
  return null;
}
function hbfPassengerById118(id){
  for(var i=0;i<HBF118.passengers.length;i++)if(HBF118.passengers[i].id===id)return HBF118.passengers[i];
  return null;
}
/* ===== v118 Polizeiwache: detention, criminal case, StGB academy,
   release simulation document. Educational simulation only,
   NEEDS_LEGAL_REVIEW, not an official document / not legal advice. ===== */
var POLICE118={center:{x:185,z:0},
 cells:[{id:"zelle1",x:179,z:-3,fa:"سلول ۱",de:"Zelle 1"},
        {id:"zelle2",x:179,z:0,fa:"سلول ۲",de:"Zelle 2"},
        {id:"zelle3",x:179,z:3,fa:"سلول ۳",de:"Zelle 3"}],
 caseFile:{aktenzeichen:"SIM-118/26",beschuldigter:"Max Muster (fiktiv)",
  vorwurfFa:"دزدی از سوپرمارکت و هل‌دادن نگهبان",vorwurfDe:"Diebstahl im Supermarkt und Stoßen des Wachmanns",
  paragraphen:"§242 StGB Diebstahl · §223 StGB Körperverletzung · §127 StPO vorläufige Festnahme",
  beweiseFa:"فیلم دوربین، کالای پیدا شده، گزارش نگهبان، صورت‌جلسه اموال",
  beweiseDe:"Video, aufgefundene Ware, Bericht des Wachmanns, Sicherstellungsprotokoll"},
 detentionSteps:[
  {id:"grund",fa:"دلیل بازداشت و حقوق",de:"Grund und Rechte (Belehrung)",
   qFa:"متهم موقتاً دستگیر شده است؛ اولین کار حرفه‌ای چیست؟",
   qDe:"Vorläufig festgenommen — erster professioneller Schritt?",
   opts:[["دلیل را روشن بگو، حقوق را اعلام کن: سکوت، وکیل، تماس با نزدیکان، مترجم و پزشک در صورت نیاز؛ همه را ثبت کن","Grund klar nennen, Rechte belehren: Schweigen, Anwalt, Angehörige, Dolmetscher, Arzt bei Bedarf; alles dokumentieren",1],
         ["اول از او اعتراف بگیر، حقوق بعداً","Erst Geständnis, Rechte später",0],
         ["بدون توضیح در سلول بگذار","Ohne Erklärung in die Zelle",0]],
   whyFa:"Belehrung و ثبت زمان/دلیل، پایه قانونی بازداشت و پرونده است.",
   whyDe:"Belehrung und Dokumentation von Grund/Zeit sind die Basis."},
  {id:"richter",fa:"قاضی و مهلت",de:"Richter und Frist",
   qFa:"بازداشت موقت تا کی بدون قاضی می‌تواند ادامه یابد؟",
   qDe:"Wie lange darf vorläufige Festnahme ohne Richter dauern?",
   opts:[["بدون تأخیر و حداکثر تا پایان روز بعد نزد قاضی؛ قاضی درباره ادامه بازداشت تصمیم می‌گیرد (Art. 104 GG, §128 StPO)","Unverzüglich, spätestens am Folgetag zum Richter; der Richter entscheidet (Art. 104 GG, §128 StPO)",1],
         ["یک هفته در پاسگاه کافی است","Eine Woche auf der Wache reicht",0],
         ["تا وقتی اعتراف کند","Bis zum Geständnis",0]],
   whyFa:"آزادی شخص فقط با تصمیم قاضی محدود می‌شود؛ مهلت کوتاه و قطعی است.",
   whyDe:"Freiheitsentzug braucht den Richter; kurze, feste Frist."},
  {id:"sachen",fa:"اموال و سلامت",de:"Sachen und Gesundheit",
   qFa:"هنگام ورود به بازداشت با اموال و سلامت متهم چه می‌کنی؟",
   qDe:"Sachen und Gesundheit bei der Aufnahme?",
   opts:[["صورت‌جلسه اموال با رسید، اشیای خطرناک جدا، معاینه/پزشک و دارو در صورت نیاز، سلول امن و کنترل منظم","Sachenprotokoll mit Quittung, gefährliche Gegenstände getrennt, Arzt/Medikamente bei Bedarf, sichere Zelle, regelmäßige Kontrolle",1],
         ["پول و موبایل را بدون رسید نگه دار","Geld/Handy ohne Quittung behalten",0],
         ["دارو را خودسرانه قطع کن","Medikamente eigenmächtig stoppen",0]],
   whyFa:"اموال و سلامت امانت است؛ رسید و ثبت از هر دو طرف محافظت می‌کند.",
   whyDe:"Sachen und Gesundheit sind anvertraut; Protokoll schützt alle."},
  {id:"freilassung",fa:"آزادی و سند",de:"Entlassung und Dokument",
   qFa:"دلیل بازداشت از بین رفته است؛ اقدام درست چیست؟",
   qDe:"Der Haftgrund ist weggefallen — richtige Maßnahme?",
   opts:[["بدون تأخیر آزاد کن، اموال را با رسید برگردان، سند آزادی شبیه‌سازی/صورت‌جلسه با زمان و امضا بده","Unverzüglich entlassen, Sachen gegen Quittung zurück, Entlassungsprotokoll mit Zeit und Unterschrift",1],
         ["یک شب دیگر برای تنبیه نگه دار","Noch eine Nacht zur Strafe behalten",0],
         ["بدون برگرداندن اموال بیرون کن","Ohne Sachenrückgabe entlassen",0]],
   whyFa:"وقتی دلیل بازداشت نیست، ادامه نگه‌داشتن غیرقانونی است.",
   whyDe:"Ohne Haftgrund ist weiteres Festhalten rechtswidrig."}],
 stgb:[
  {id:"242",para:"§242 StGB",fa:"دزدی",de:"Diebstahl",xp:10,euro:200,
   lessonFa:"گرفتن مال متعلق به دیگری با قصد تصاحب غیرقانونی؛ نگهبان خصوصی حق بازرسی اجباری ندارد.",
   lessonDe:"Wegnahme einer fremden beweglichen Sache mit Zueignungsabsicht; private Sicherheit darf nicht zwangsweise durchsuchen.",
   qFa:"مشتری کالا را در کیف گذاشته و از صندوق رد شده است؛ اقدام نگهبان؟",
   qDe:"Kunde steckt Ware in die Tasche und passiert die Kasse — Maßnahme?",
   opts:[["مشاهده و ثبت، در خروج محترمانه توقف و پلیس؛ §127 StPO فقط با شرایط و بدون زور اضافی","Beobachten/dokumentieren, am Ausgang höflich anhalten, Polizei; §127 StPO nur unter Bedingungen, ohne übermäßigen Zwang",1],
         ["کیف را به زور باز کن","Tasche gewaltsam öffnen",0],
         ["او را در انبار حبس کن","Im Lager einsperren",0]],
   whyFa:"Hausrecht و §127 محدود است؛ بازرسی اجباری کار پلیس است.",
   whyDe:"Hausrecht und §127 sind begrenzt; Durchsuchung ist Polizeisache."},
  {id:"223",para:"§223 StGB",fa:"آسیب بدنی",de:"Körperverletzung",xp:10,euro:200,
   lessonFa:"آسیب رساندن به بدن یا سلامت دیگری؛ دفاع مشروع §32 فقط در برابر حمله فعلی و غیرقانونی و متناسب.",
   lessonDe:"Körperliche Misshandlung oder Gesundheitsschädigung; Notwehr §32 nur gegen gegenwärtigen rechtswidrigen Angriff, verhältnismäßig.",
   qFa:"مهاجم عقب کشیده و فرار می‌کند؛ تعقیب و زدن او؟",
   qDe:"Angreifer zieht sich zurück und flieht — verfolgen und schlagen?",
   opts:[["نه؛ حمله تمام شده، فاصله، کمک و پلیس و گزارش","Nein; Angriff beendet, Abstand, Hilfe, Polizei, Bericht",1],
         ["بله، تنبیه حق توست","Ja, Strafe ist dein Recht",0],
         ["فقط یک مشت مجاز است","Ein Schlag ist erlaubt",0]],
   whyFa:"بعد از پایان حمله، زدن دیگر Notwehr نیست و خودش جرم است.",
   whyDe:"Nach Angriffsende ist Schlagen keine Notwehr mehr."},
  {id:"123",para:"§123 StGB",fa:"ورود غیرمجاز",de:"Hausfriedensbruch",xp:10,euro:200,
   lessonFa:"ورود یا ماندن در ملک دیگری برخلاف اراده صاحب حق؛ Hausrecht یعنی درخواست ترک و در صورت امتناع پلیس.",
   lessonDe:"Eindringen oder Verweilen gegen den Willen des Berechtigten; Hausrecht: zum Gehen auffordern, bei Weigerung Polizei.",
   qFa:"فردی بعد از درخواست ترک در فروشگاه می‌ماند و فریاد می‌زند؛ اقدام؟",
   qDe:"Person bleibt trotz Aufforderung und schreit — Maßnahme?",
   opts:[["درخواست روشن ترک، فاصله امن، شاهد و پلیس؛ بدون هل‌دادن بی‌دلیل","Klare Aufforderung, Abstand, Zeugen, Polizei; kein grundloses Stoßen",1],
         ["او را روی زمین بکش","Über den Boden ziehen",0],
         ["درها را قفل و برق را قطع کن","Türen sperren, Licht aus",0]],
   whyFa:"Hausrecht مجوز خشونت نامتناسب نیست.",
   whyDe:"Hausrecht erlaubt keine unverhältnismäßige Gewalt."},
  {id:"303",para:"§303 StGB",fa:"تخریب مال",de:"Sachbeschädigung",xp:10,euro:200,
   lessonFa:"تخریب یا آسیب به مال دیگری؛ ثبت خسارت، عکس، شاهد و گزارش برای پلیس و بیمه مهم است.",
   lessonDe:"Beschädigung einer fremden Sache; Schaden, Fotos, Zeugen und Bericht für Polizei/Versicherung sichern.",
   qFa:"جوانی شیشه ورودی را شکسته و فرار می‌کند؛ اولویت نگهبان؟",
   qDe:"Jugendlicher zerschlägt die Eingangsscheibe und flieht — Priorität?",
   opts:[["ایمنی مردم و محدوده شیشه، پلیس، عکس و گزارش؛ تعقیب خطرناک نه","Sicherheit und Scherbenbereich, Polizei, Fotos, Bericht; keine gefährliche Verfolgung",1],
         ["با ماشین دنبالش برو","Mit dem Auto verfolgen",0],
         ["شیشه را بی‌ثبت تمیز کن","Scherben ohne Dokumentation weg",0]],
   whyFa:"جان مردم و دلیل پرونده از تعقیب مهم‌تر است.",
   whyDe:"Menschen und Beweise gehen vor Verfolgung."},
  {id:"241",para:"§241 StGB",fa:"تهدید",de:"Bedrohung",xp:10,euro:200,
   lessonFa:"تهدید جدی به جرم علیه شخص یا نزدیکان؛ متن دقیق تهدید، زمان، شاهد و خطر فعلی را ثبت و پلیس را خبر کن.",
   lessonDe:"Ernstliche Drohung mit einem Verbrechen; genauen Wortlaut, Zeit, Zeugen und Gefahr dokumentieren, Polizei rufen.",
   qFa:"مشتری می‌گوید «برمی‌گردم و همه را می‌کشم»؛ اقدام؟",
   qDe:"Kunde droht: „Ich komme zurück und bringe alle um“ — Maßnahme?",
   opts:[["جدی بگیر، فاصله و امنیت، متن دقیق و شاهد، پلیس 110 و گزارش فوری","Ernst nehmen, Abstand/Sicherheit, Wortlaut und Zeugen, Polizei 110, sofort Bericht",1],
         ["بخند و فراموش کن","Lachen und vergessen",0],
         ["در شبکه اجتماعی منتشر کن","In Social Media posten",0]],
   whyFa:"تهدید را دست‌کم نگیر؛ ثبت دقیق برای پلیس و دادگاه حیاتی است.",
   whyDe:"Drohung ernst nehmen; genauer Wortlaut ist entscheidend."},
  {id:"127",para:"§127 StPO",fa:"دستگیری موقت شهروندی",de:"Vorläufige Festnahme",xp:15,euro:300,
   lessonFa:"فقط وقتی فرد در حین جرم یا بلافاصله بعد دیده شده و فرار/هویت نامعلوم مطرح است؛ تحویل فوری به پلیس، بدون تنبیه.",
   lessonDe:"Nur bei frischer Tat und Flucht-/Identitätsgefahr; sofort Polizei übergeben, keine Strafe.",
   qFa:"دزد در حال فرار است و هویتش معلوم نیست؛ حد اقدام نگهبان؟",
   qDe:"Dieb flieht, Identität unbekannt — Grenze der Maßnahme?",
   opts:[["توقف متناسب و کوتاه تا رسیدن پلیس، بدون ضرب و بازرسی اجباری","Verhältnismäßiges kurzes Festhalten bis Polizei, ohne Schläge/Zwangsdurchsuchung",1],
         ["بازجویی و تنبیه در دفتر","Verhör und Strafe im Büro",0],
         ["تا فردا در سلول نگه دار","Bis morgen in der Zelle",0]],
   whyFa:"§127 پل تحویل به پلیس است، نه زندان خصوصی.",
   whyDe:"§127 ist Übergabe an Polizei, kein Privatgefängnis."}]};
function stgbById118(id){for(var i=0;i<POLICE118.stgb.length;i++)if(POLICE118.stgb[i].id===id)return POLICE118.stgb[i];return null;}
function releaseDocument118(d){
  d=d||{};var c=POLICE118.caseFile;
  function v(k,def){return (d[k]!=null&&String(d[k]).trim())?String(d[k]).trim():def;}
  return ["SIMULATION / آموزش — سند رسمی نیست · KEIN amtliches Dokument",
   "Entlassungsprotokoll (Simulation) · صورت‌جلسه آزادی (شبیه‌سازی)",
   "Aktenzeichen / شماره پرونده: "+v("aktenzeichen",c.aktenzeichen),
   "Person (fiktiv) / شخص (خیالی): "+v("person",c.beschuldigter),
   "Vorwurf / اتهام: "+v("vorwurf",c.vorwurfDe),
   "Paragraphen / مواد قانونی: "+v("paragraphen",c.paragraphen),
   "Festnahme / زمان دستگیری: "+v("festnahme","—"),
   "Belehrung Rechte / اعلام حقوق: "+v("belehrung","Schweigen, Anwalt, Angehörige, Dolmetscher, Arzt"),
   "Richter / قاضی: "+v("richter","unverzüglich, spätestens Folgetag (Art. 104 GG, §128 StPO)"),
   "Sachen zurück / اموال برگشتی: "+v("sachen","gegen Quittung / با رسید"),
   "Gesundheit / سلامت: "+v("gesundheit","Arzt bei Bedarf / پزشک در صورت نیاز"),
   "Entlassung / زمان آزادی: "+v("entlassung","—"),
   "Grund / دلیل آزادی: "+v("grund","Haftgrund entfallen / دلیل بازداشت از بین رفت"),
   "Unterschriften / امضاها: Beamter __________  Person __________",
   "Hinweis: Nur Training für Fachkraft-Prüfung, NEEDS_LEGAL_REVIEW. / فقط تمرین امتحان، مشاوره حقوقی نیست."
  ].join("\n");
}
/* ===== v118 Staatsanwaltschaft + Gericht: case profile, Geldstrafe
   Tagessätze calculator, Einspruch gegen Strafbefehl. Simulation. ===== */
var COURT118={center:{x:205,z:0},
 profile:{aktenzeichen:"SIM-118/26",person:"Max Muster (fiktiv)",
  vorwurfFa:"دزدی §242 و آسیب بدنی §223",vorwurfDe:"Diebstahl §242 StGB und Körperverletzung §223 StGB",
  standFa:"پرونده نزد دادستانی؛ تصمیم: کیفرخواست یا حکم جریمه (Strafbefehl)",
  standDe:"Akte bei der Staatsanwaltschaft; Entscheidung: Anklage oder Strafbefehl",
  beweiseFa:"فیلم، کالای پیدا شده، گزارش نگهبان، گواهی پزشک نگهبان",
  beweiseDe:"Video, Ware, Wachbericht, ärztliches Attest des Wachmanns",
  verlauf:["Polizei: Anzeige und Ermittlung / پلیس: شکایت و تحقیق",
   "Staatsanwaltschaft: Anklage, Einstellung oder Strafbefehl / دادستانی: کیفرخواست، بستن پرونده یا حکم جریمه",
   "Gericht: Hauptverhandlung oder Strafbefehl / دادگاه: جلسه اصلی یا حکم جریمه",
   "Einspruch: 2 Wochen nach Zustellung (§410 StPO) / اعتراض: ۲ هفته پس از ابلاغ",
   "Urteil / Rechtsmittel: Berufung oder Revision / حکم و تجدیدنظر"]},
 decisions:[
  {id:"anklage",fa:"تصمیم دادستانی",de:"Entscheidung der Staatsanwaltschaft",
   qFa:"دلیل کافی برای جرم هست و متهم سابقه دارد؛ دادستانی چه می‌کند؟",
   qDe:"Genug Beweise, Vorstrafen vorhanden — was tut die Staatsanwaltschaft?",
   opts:[["کیفرخواست (Anklage) به دادگاه یا در پرونده ساده درخواست Strafbefehl؛ تصمیم نهایی با دادگاه","Anklage ans Gericht oder bei einfachem Fall Strafbefehl beantragen; Gericht entscheidet",1],
         ["خودش متهم را زندانی می‌کند","Sie sperrt den Beschuldigten selbst ein",0],
         ["پرونده را بدون ثبت می‌بندد","Akte ohne Vermerk schließen",0]],
   whyFa:"دادستانی تحقیق و اتهام را هدایت می‌کند، حکم را دادگاه می‌دهد.",
   whyDe:"Staatsanwaltschaft ermittelt/klagt an, Gericht urteilt."},
  {id:"einspruch",fa:"اعتراض به حکم جریمه",de:"Einspruch gegen Strafbefehl",
   qFa:"Strafbefehl ابلاغ شده و متهم قبول ندارد؛ مهلت و اثر Einspruch چیست؟",
   qDe:"Strafbefehl zugestellt, Beschuldigter widerspricht — Frist und Wirkung?",
   opts:[["ظرف ۲ هفته پس از ابلاغ Einspruch (§410 StPO)؛ بعد جلسه دادگاه برگزار می‌شود و حکم می‌تواند بهتر یا بدتر شود","Innerhalb von 2 Wochen nach Zustellung Einspruch (§410 StPO); dann Hauptverhandlung, Urteil kann besser oder schlechter werden",1],
         ["تا یک سال وقت هست و جریمه خودکار حذف می‌شود","Ein Jahr Zeit, Strafe verschwindet automatisch",0],
         ["اعتراض ممنوع است","Einspruch ist verboten",0]],
   whyFa:"مهلت ۲ هفته قطعی است؛ بدون اعتراض Strafbefehl مثل حکم قطعی می‌شود.",
   whyDe:"2-Wochen-Frist ist fest; ohne Einspruch wird der Strafbefehl rechtskräftig."},
  {id:"tagessatz",fa:"جریمه روزانه",de:"Geldstrafe in Tagessätzen",
   qFa:"Geldstrafe چطور عادلانه محاسبه می‌شود؟",
   qDe:"Wie wird die Geldstrafe fair berechnet?",
   opts:[["تعداد روزها بر اساس شدت جرم، مبلغ هر روز بر اساس درآمد خالص روزانه؛ مثال ۳۰ روز × ۴۰ یورو = ۱۲۰۰ یورو","Anzahl der Tagessätze nach Schuld, Höhe nach täglichem Nettoeinkommen; z. B. 30 × 40 € = 1.200 €",1],
         ["برای همه یک مبلغ ثابت","Für alle derselbe Festbetrag",0],
         ["بر اساس قیمت کالای دزدیده فقط","Nur nach Warenwert",0]],
   whyFa:"Tagessätze یعنی ثروتمند و فقیر هر دو درد برابر حس کنند.",
   whyDe:"Tagessätze treffen Arm und Reich gleich spürbar."}]};
function geldstrafe118(tagessaetze,monthlyNet){
  var days=Math.max(5,Math.min(360,Math.round(finiteOr(tagessaetze,30))));
  var net=Math.max(0,finiteOr(monthlyNet,1200));
  var rate=Math.max(1,Math.min(30000,Math.round(net/30)));
  return {tagessaetze:days,monthlyNet:Math.round(net),rate:rate,total:days*rate,
   noteFa:"مبلغ هر روز ≈ درآمد خالص ماهانه ÷ ۳۰؛ پرداخت اقساطی ممکن است درخواست شود؛ نپرداختن می‌تواند به Ersatzfreiheitsstrafe (§43 StGB) برسد — تبدیل دقیق را از قانون روز بررسی کن.",
   noteDe:"Tagessatz ≈ Monatsnetto ÷ 30; Ratenzahlung kann beantragt werden; Nichtzahlung kann Ersatzfreiheitsstrafe (§43 StGB) folgen — genaue Umrechnung aktuell prüfen."};
}
function einspruchFrist118(zustellungISO){
  var d=new Date(zustellungISO);if(isNaN(d.getTime()))return null;
  var end=new Date(d.getTime()+14*86400000);
  return {start:d.toISOString().slice(0,10),end:end.toISOString().slice(0,10),days:14,
   fa:"مهلت Einspruch: ۲ هفته پس از ابلاغ (§410 StPO)",de:"Einspruchsfrist: 2 Wochen nach Zustellung (§410 StPO)"};
}
/* ===== v118 living city districts: hospital, Rathaus, fire, cinema,
   disco, airport, harbor, refugee accommodation, Stadthalle.
   NPC + lawful mission each, Persian under German, educational. ===== */
var LIVING118=[
 {id:"hospital",icon:"🏥",fa:"بیمارستان",de:"Krankenhaus",x:52,z:-19.6,npcFa:"دکتر سارا لیندنر، پزشک اورژانس",npcDe:"Dr. Sara Lindner, Notärztin",female:true,domain:"verhalten",
  lineFa:"من دکتر سارا لیندنر هستم؛ ورودی اورژانس باید همیشه آزاد بماند و معاینه منظم کارکنان خانه طلایی را هم انجام می‌دهم.",lineDe:"Ich bin Dr. Sara Lindner; die Notaufnahme-Zufahrt muss frei bleiben, und ich mache auch die regelmäßigen Gesundheitschecks der Golden-House-Mitarbeitenden.",
  qFa:"ماشینی جلوی ورودی اورژانس پارک کرده و راننده نیست؛ اقدام نگهبان؟",qDe:"Auto blockiert die Notaufnahme, Fahrer weg — Maßnahme?",
  opts:[["فوراً مرکز و پلیس/یدک‌کش، مسیر جایگزین آمبولانس را امن کن، ثبت و عکس؛ ماشین را خودسرانه جابه‌جا نکن","Sofort Zentrale und Polizei/Abschlepper, Ersatzweg für Rettungswagen sichern, dokumentieren; Auto nicht eigenmächtig bewegen",1],
        ["شیشه ماشین را بشکن و هل بده","Scheibe einschlagen und schieben",0],
        ["صبر کن تا راننده برگردد","Warten, bis der Fahrer kommt",0]],
  whyFa:"مسیر اورژانس جان نجات می‌دهد؛ اقدام سریع و قانونی، بدون خسارت خودسرانه.",
  whyDe:"Rettungswege retten Leben; schnell und rechtmäßig handeln."},
 {id:"rathaus",icon:"🏛️",fa:"شهرداری",de:"Rathaus",x:65,z:16.8,npcFa:"کارمند شهرداری خانم وبر",npcDe:"Frau Weber, Rathaus",female:true,domain:"kunde",
  lineFa:"امروز جلسه شورا و مراجعه زیاد است.",lineDe:"Heute Ratssitzung und viel Publikum.",
  qFa:"شهروندی عصبانی بدون نوبت می‌خواهد وارد دفتر شهردار شود؛ اقدام؟",qDe:"Wütender Bürger will ohne Termin ins Bürgermeisterbüro — Maßnahme?",
  opts:[["محترمانه توقف، دلیل و نوبت/فرم اعتراض را توضیح بده، فاصله امن، در صورت تهدید پلیس؛ Hausrecht را اعلام کن","Höflich stoppen, Termin/Beschwerdeweg erklären, Abstand, bei Drohung Polizei; Hausrecht aussprechen",1],
        ["او را هل بده بیرون","Ihn hinausschubsen",0],
        ["بدون بررسی راه بده","Ohne Prüfung durchlassen",0]],
  whyFa:"Hausrecht و گفت‌وگوی محترمانه، بدون خشونت.",
  whyDe:"Hausrecht und respektvolles Gespräch, keine Gewalt."},
 {id:"fire",icon:"🚒",fa:"آتش‌نشانی",de:"Feuerwache",x:34,z:-1.8,npcFa:"آتش‌نشان مارکو",npcDe:"Feuerwehrmann Marco",female:false,domain:"konzept",
  lineFa:"مسیر خروج ماشین آتش‌نشانی خط قرمز ماست.",lineDe:"Die Ausfahrt der Feuerwehr ist tabu.",
  qFa:"دود از انبار کنار ایستگاه می‌آید و مردم جمع شده‌اند؛ اولویت نگهبان؟",qDe:"Rauch aus dem Lager, Menschen sammeln sich — Priorität?",
  opts:[["112 و آتش‌نشانی، مردم را از دود و مسیر ماشین دور کن، برق/گاز فقط اگر امن است، گزارش","112/Feuerwehr, Menschen von Rauch und Ausfahrt weg, Strom/Gas nur wenn sicher, Bericht",1],
        ["خودت وارد دود شو و دنبال مال بگرد","Selbst in den Rauch nach Sachen suchen",0],
        ["فیلم بگیر و در شبکه بگذار","Filmen und posten",0]],
  whyFa:"Eigenschutz و تخلیه محدوده قبل از هر مال.",
  whyDe:"Eigenschutz und Räumen gehen vor Sachen."},
 {id:"cinema",icon:"🎬",fa:"سینما",de:"Kino",x:68,z:-20,npcFa:"مسئول سینما لنا",npcDe:"Lena, Kino",female:true,domain:"verhalten",
  lineFa:"سالن پر است؛ خروجی اضطراری را چک کن.",lineDe:"Saal voll; bitte Notausgang prüfen.",
  qFa:"جعبه‌ها جلوی خروجی اضطراری سینما را بسته‌اند و فیلم شروع شده؛ اقدام؟",qDe:"Kartons blockieren den Kino-Notausgang, Film läuft — Maßnahme?",
  opts:[["فوراً مسیر را باز کن، مسئول سالن و ثبت نقص؛ اگر باز نمی‌شود نمایش را با مسئول متوقف کن","Weg sofort freimachen, Saalleitung und Mangel dokumentieren; wenn nicht möglich, Vorführung mit Leitung stoppen",1],
        ["تا پایان فیلم صبر کن","Bis Filmende warten",0],
        ["در اضطراری را قفل کن","Notausgang abschließen",0]],
  whyFa:"Fluchtweg همیشه آزاد؛ آتش منتظر پایان فیلم نمی‌ماند.",
  whyDe:"Fluchtwege immer frei; Feuer wartet nicht."},
 {id:"disco",icon:"🪩",fa:"دیسکو",de:"Disco",x:80,z:-20,npcFa:"درْبان دیسکو دنیز",npcDe:"Deniz, Türsteher",female:false,domain:"verhalten",
  lineFa:"امشب شلوغ است؛ سن و ظرفیت را کنترل می‌کنیم.",lineDe:"Heute voll; Alter und Kapazität kontrollieren.",
  qFa:"نوجوان مست می‌خواهد وارد شود و دوستش او را هل می‌دهد؛ اقدام دربان؟",qDe:"Betrunkener Jugendlicher will rein, Freund schubst — Maßnahme?",
  opts:[["ورود نه، آرام و محترمانه، آب و کمک/تاکسی یا والدین، در صورت خطر پلیس؛ بدون هل‌دادن متقابل","Kein Einlass, ruhig und respektvoll, Wasser/Hilfe/Taxi oder Eltern, bei Gefahr Polizei; nicht zurückschubsen",1],
        ["او را به خیابان پرت کن","Auf die Straße werfen",0],
        ["با پول بیشتر راه بده","Für mehr Geld reinlassen",0]],
  whyFa:"Jugendschutz و تنش‌زدایی؛ دربان پلیس نیست.",
  whyDe:"Jugendschutz und Deeskalation; Türsteher ist keine Polizei."},
 {id:"airport",icon:"✈️",fa:"فرودگاه",de:"Flughafen",x:86,z:22,npcFa:"مأمور فرودگاه یولیا",npcDe:"Julia, Flughafen",female:true,domain:"konzept",
  lineFa:"کیف بی‌صاحب در ترمینال یعنی توقف و پلیس فدرال.",lineDe:"Herrenlose Tasche im Terminal: Stopp und Bundespolizei.",
  qFa:"چمدان بی‌صاحب کنار چک‌این است؛ اقدام نگهبان فرودگاه؟",qDe:"Herrenloser Koffer am Check-in — Maßnahme?",
  opts:[["دست نزن، محدوده را ببند و تخلیه کن، Bundespolizei و مرکز، مشاهده از دور","Nicht anfassen, Bereich sperren/räumen, Bundespolizei und Zentrale, aus der Ferne beobachten",1],
        ["چمدان را باز کن","Koffer öffnen",0],
        ["آن را به پارکینگ ببر","Zum Parkplatz tragen",0]],
  whyFa:"در فرودگاه بسته مشکوک = فاصله، تخلیه، متخصص.",
  whyDe:"Am Flughafen: Abstand, Räumen, Spezialisten."},
 {id:"harbor",icon:"⚓",fa:"بندر",de:"Hafen",x:84,z:-29,npcFa:"مسئول بندر عمر",npcDe:"Omar, Hafen",female:false,domain:"konzept",
  lineFa:"کنار آب و جرثقیل، کلاه و جلیقه اجباری است.",lineDe:"Am Wasser und Kran: Helm und Weste Pflicht.",
  qFa:"بازدیدکننده بدون کلاه زیر بار جرثقیل راه می‌رود؛ اقدام؟",qDe:"Besucher ohne Helm unter Kranlast — Maßnahme?",
  opts:[["فوراً از زیر بار بیرون، توقف کار با مسئول جرثقیل، کلاه/جلیقه و ثبت؛ زیر بار هرگز نایست","Sofort aus dem Lastbereich, Kranarbeit mit Verantwortlichem stoppen, Helm/Weste, dokumentieren; nie unter Last stehen",1],
        ["عکس بگیر و ادامه بده","Foto machen und weiter",0],
        ["او را زیر بار نگه دار تا یاد بگیرد","Unter der Last stehen lassen",0]],
  whyFa:"بار معلق می‌کشد؛ محدوده خطر را فوراً خالی کن.",
  whyDe:"Schwebende Last tötet; Gefahrenbereich sofort räumen."},
 {id:"refugee",icon:"🏠",fa:"اقامتگاه پناهجویان",de:"Flüchtlingsunterkunft",x:40,z:22,npcFa:"مددکار مریم",npcDe:"Maryam, Sozialarbeit",female:true,domain:"verhalten",
  lineFa:"اینجا خانه مردم است؛ احترام و آرامش اول است.",lineDe:"Das ist Zuhause der Menschen; Respekt und Ruhe zuerst.",
  qFa:"دو ساکن در راهرو فریاد می‌زنند و کودک‌ها ترسیده‌اند؛ اقدام نگهبان؟",qDe:"Zwei Bewohner schreien im Flur, Kinder haben Angst — Maßnahme?",
  opts:[["فاصله امن، تنش‌زدایی با مترجم/مددکار، کودک‌ها را دور کن، در صورت خشونت پلیس و گزارش دقیق","Abstand, Deeskalation mit Dolmetscher/Sozialarbeit, Kinder wegbringen, bei Gewalt Polizei, genauer Bericht",1],
        ["هر دو را از ساختمان بیرون کن","Beide aus dem Haus werfen",0],
        ["در اتاق‌ها را قفل کن","Zimmertüren abschließen",0]],
  whyFa:"اقامتگاه خانه است؛ کرامت، مترجم و گزارش، نه تنبیه جمعی.",
  whyDe:"Unterkunft ist Zuhause; Würde, Dolmetscher, Bericht."},
 {id:"stadthalle",icon:"🎤",fa:"سالن شهر",de:"Stadthalle",x:58,z:16.8,npcFa:"مسئول سالن پتر",npcDe:"Peter, Stadthalle",female:false,domain:"konzept",
  lineFa:"کنسرت امشب؛ ظرفیت و خروجی‌ها را می‌شماریم.",lineDe:"Konzert heute; Kapazität und Ausgänge zählen.",
  qFa:"جمعیت جلوی در بیشتر از ظرفیت سالن است و فشار می‌آورد؛ اقدام؟",qDe:"Mehr Menschen als Kapazität drängen am Eingang — Maßnahme?",
  opts:[["ورود را متوقف و صف را پخش کن، اعلام آرام، خروجی‌ها آزاد، مسئول برگزاری و در خطر پلیس/آتش‌نشانی","Einlass stoppen, Schlange entzerren, ruhige Durchsage, Ausgänge frei, Veranstalter und bei Gefahr Polizei/Feuerwehr",1],
        ["درها را باز کن تا همه جا شوند","Türen auf, alle rein",0],
        ["جمعیت را به عقب هل بده","Menge zurückdrücken",0]],
  whyFa:"فشار جمعیت می‌کشد؛ ظرفیت و Fluchtweg خط قرمز است.",
  whyDe:"Menschendruck tötet; Kapazität und Fluchtwege sind tabu."}];
LIVING118.push({id:"kirche",icon:"⛪",fa:"کلیسای شهر طلا",de:"Goldstadt-Kirche",x:47,z:22,npcFa:"پدر ماتیاس، کشیش کلیسا",npcDe:"Pfarrer Matthias",female:false,domain:"kunde",
  lineFa:"من پدر ماتیاس هستم؛ با ردای مشکی، یقهٔ سفید، استولای طلایی و صلیب مراسم ازدواج را برگزار می‌کنم.",
  lineDe:"Ich bin Pfarrer Matthias; in schwarzem Talar, weißem Kollar, goldener Stola und Kreuz feiere ich die Trauung.",
  qFa:"در مراسم ازدواج کلیسا جمعیت جلوی خروجی کلیسا را بسته‌اند؛ اقدام نگهبان؟",
  qDe:"Bei der Trauung blockiert die Menge den Kirchenausgang — Maßnahme?",
  opts:[["محترمانه مسیر خروجی را آزاد کن، مهمان‌ها را راهنمایی کن، آرامش مراسم را حفظ کن و ثبت کن","Ausgang respektvoll freimachen, Gäste leiten, Ruhe der Feier wahren, dokumentieren",1],
        ["مهمان‌ها را هل بده","Gäste wegschubsen",0],
        ["در کلیسا را قفل کن","Kirchentür abschließen",0]],
  whyFa:"خروجی همیشه آزاد و مراسم با احترام؛ ثبت قانونی ازدواج در Standesamt است.",
  whyDe:"Ausgang immer frei, Feier respektvoll; rechtliche Eheschließung im Standesamt."});
LIVING118.push({id:"rotlicht",icon:"🔞",fa:"خانه طلایی مجاز (۱۸+) · ۶ کارگر بزرگسال",de:"Golden House (18+, lizenziert) · 6 erwachsene Mitarbeitende",x:84,z:28.5,npcFa:"مسئول امنیت در، خانم لارا",npcDe:"Lara, Türsicherheit",female:true,domain:"recht",
  lineFa:"اینجا مکان مجاز فقط برای بزرگسالان است؛ کار ما فقط امنیت بیرون ساختمان، کنترل سن و احترام به حریم خصوصی است.",
  lineDe:"Lizenzierter Betrieb nur für Erwachsene; unsere Aufgabe ist nur Außensicherheit, Alterskontrolle und Privatsphäre.",
  qFa:"جوانی بدون کارت شناسایی می‌خواهد وارد مکان ۱۸+ شود و اصرار می‌کند؛ اقدام نگهبان در؟",
  qDe:"Junge Person ohne Ausweis will in den 18+-Betrieb und drängt — Maßnahme an der Tür?",
  opts:[["ورود نه، محترمانه و آرام؛ کارت شناسایی معتبر و سن ۱۸+ شرط است، در صورت تهدید پلیس و ثبت حادثه","Kein Einlass, respektvoll und ruhig; gültiger Ausweis und 18+ sind Pflicht, bei Drohung Polizei und Bericht",1],
        ["با پول بیشتر راه بده","Für mehr Geld reinlassen",0],
        ["او را هل بده و تحقیر کن","Wegschubsen und demütigen",0]],
  whyFa:"حفاظت از نوجوانان و قانون مجوز: بدون اثبات سن، ورود ممنوع؛ بدون خشونت و تحقیر.",
  whyDe:"Jugendschutz und Lizenzrecht: ohne Altersnachweis kein Einlass; keine Gewalt, keine Demütigung."});
/* v126 Rotlicht exterior security missions: door age check, privacy,
   de-escalation, emergency exit, worker-safety alarm, trafficking
   suspicion -> police. Exterior only, no explicit content. */
var ROTLICHT_MISSIONS126=[
 {id:"age-check",icon:"🪪",fa:"کنترل سن در ورودی ۱۸+",de:"Alterskontrolle am 18+-Eingang",
  qFa:"مهمان کارت شناسایی ندارد و می‌گوید «من ۲۵ ساله‌ام، باور کن»؛ اقدام؟",
  qDe:"Gast ohne Ausweis sagt: „Ich bin 25, glaub mir“ — Maßnahme?",
  opts:[["ورود نه تا کارت معتبر؛ محترمانه توضیح بده و راه برگشت امن نشان بده","Kein Einlass ohne gültigen Ausweis; respektvoll erklären",1],
        ["قبول کن و راه بده","Glauben und reinlassen",0],
        ["از او عکس بگیر و منتشر کن","Foto machen und posten",0]],
  whyFa:"Jugendschutz: سن فقط با مدرک معتبر ثابت می‌شود.",whyDe:"Jugendschutz: Alter nur mit gültigem Ausweis."},
 {id:"privacy",icon:"📵",fa:"حریم خصوصی مهمان‌ها",de:"Privatsphäre der Gäste",
  qFa:"رهگذری از مهمان‌های جلوی در فیلم می‌گیرد و آن‌ها ناراحت‌اند؛ اقدام؟",
  qDe:"Passant filmt Gäste vor der Tür, sie sind verärgert — Maßnahme?",
  opts:[["محترمانه تذکر حریم خصوصی و Hausrecht محدوده در، درخواست حذف فیلم، در صورت امتناع پلیس و گزارش","Respektvoll auf Privatsphäre/Hausrecht hinweisen, Löschung verlangen, bei Weigerung Polizei und Bericht",1],
        ["گوشی او را به زور بگیر و بشکن","Handy gewaltsam nehmen und zerstören",0],
        ["بی‌تفاوت رد شو","Ignorieren",0]],
  whyFa:"حریم خصوصی و کرامت انسان؛ زور و تخریب مال ممنوع.",whyDe:"Privatsphäre und Menschenwürde; keine Gewalt."},
 {id:"drunk-guest",icon:"🕊️",fa:"مهمان مست و پرخاشگر",de:"Betrunkener, aggressiver Gast",
  qFa:"مهمان مست فریاد می‌زند و راه را بسته ولی حمله نمی‌کند؛ اقدام؟",
  qDe:"Betrunkener Gast schreit und blockiert den Weg, greift aber nicht an — Maßnahme?",
  opts:[["فاصله امن، تنش‌زدایی، آب و تاکسی/همراه، Hausverbot توسط مسئول، در خطر پلیس","Abstand, Deeskalation, Wasser/Taxi, Hausverbot durch Verantwortliche, bei Gefahr Polizei",1],
        ["مشت بزن تا ساکت شود","Zuschlagen",0],
        ["او را در اتاق قفل کن","Einsperren",0]],
  whyFa:"فحش حمله فعلی نیست؛ §32 مجوز مشت نمی‌دهد.",whyDe:"Schimpfen ist kein gegenwärtiger Angriff; §32 erlaubt keinen Schlag."},
 {id:"worker-safety",icon:"🚨",fa:"دکمه هشدار ایمنی کارکنان",de:"Sicherheitsalarm der Mitarbeitenden",
  qFa:"دکمه هشدار کارکنان فعال شده و صدای کمک از داخل می‌آید؛ اقدام نگهبان بیرونی؟",
  qDe:"Sicherheitsalarm der Mitarbeitenden, Hilferufe von innen — Maßnahme?",
  opts:[["فوراً پلیس 110 و مسئول مکان، ورودی را امن نگه دار، به قربانی کمک و همه را ثبت کن؛ تنها وارد درگیری نشو","Sofort Polizei 110 und Betreiber, Eingang sichern, Opfer helfen, dokumentieren; nicht allein in den Kampf",1],
        ["صبر کن تا خودش تمام شود","Abwarten",0],
        ["در را از بیرون قفل کن","Tür von außen abschließen",0]],
  whyFa:"ایمنی کارکنان و قربانی اول است؛ پلیس متخصص وارد می‌شود.",whyDe:"Sicherheit der Mitarbeitenden zuerst; Polizei übernimmt."},
 {id:"trafficking",icon:"🆘",fa:"نشانه قاچاق انسان",de:"Verdacht auf Menschenhandel",
  qFa:"فردی ترسیده می‌گوید پاسپورتش را گرفته‌اند و مجبورش می‌کنند بماند؛ اقدام؟",
  qDe:"Verängstigte Person sagt, ihr Pass wurde genommen und sie werde festgehalten — Maßnahme?",
  opts:[["او را به جای امن ببر، فوراً پلیس 110 و مرکز کمک، بدون رویارویی با مظنون، گزارش دقیق و محرمانه","In Sicherheit bringen, sofort Polizei 110 und Hilfestelle, keine Konfrontation, genauer vertraulicher Bericht",1],
        ["به مسئول مکان بگو خودش حل کند و برو","Betreiber allein lassen und gehen",0],
        ["از او در خیابان بازجویی کن","Auf der Straße verhören",0]],
  whyFa:"قاچاق انسان جرم سنگین است؛ امنیت قربانی و پلیس، نه بازجویی نگهبان.",whyDe:"Menschenhandel ist schweres Verbrechen; Opferschutz und Polizei."},
 {id:"hygiene-supplies",icon:"🧼",fa:"بهداشت، کاندوم و وسایل سلامت",de:"Hygiene, Kondome und Gesundheitsmaterial",
  qFa:"موجودی کاندوم و وسایل بهداشتی کم شده و چند بسته تاریخ‌گذشته دیده می‌شود؛ اقدام درست؟",
  qDe:"Kondome und Hygienematerial gehen zur Neige, einige Packungen sind abgelaufen — richtige Maßnahme?",
  opts:[["بسته‌های تاریخ‌گذشته را جدا و معدوم کن، فقط بسته سالم و پلمب‌شده بگذار، موجودی و تاریخ‌ها را ثبت و سفارش بده؛ محرمانه و بدون شرمنده‌کردن کسی","Abgelaufene Packungen aussortieren/entsorgen, nur versiegelte Ware bereitstellen, Bestand und Daten dokumentieren und nachbestellen; diskret, niemanden beschämen",1],
        ["بسته تاریخ‌گذشته را استفاده کن تا تمام شود","Abgelaufene Packungen weiter verwenden",0],
        ["وسایل یک‌بارمصرف را بشور و دوباره استفاده کن","Einwegmaterial waschen und wiederverwenden",0]],
  whyFa:"سلامت و بهداشت: فقط سالم، پلمب‌شده و در تاریخ؛ وسایل یک‌بارمصرف هرگز دوباره استفاده نمی‌شوند.",
  whyDe:"Gesundheit und Hygiene: nur intakt, versiegelt und haltbar; Einwegmaterial nie wiederverwenden."},
 {id:"exit",icon:"🚪",fa:"خروجی اضطراری مکان",de:"Notausgang des Betriebs",
  qFa:"جعبه‌ها خروجی اضطراری کنار ساختمان را بسته‌اند؛ اقدام؟",
  qDe:"Kartons blockieren den Notausgang — Maßnahme?",
  opts:[["مسیر را فوراً باز کن، مسئول و ثبت نقص، کنترل دوباره","Weg sofort freimachen, Verantwortliche und Mangel dokumentieren",1],
        ["تا فردا صبر کن","Bis morgen warten",0],
        ["خروجی را قفل کن","Ausgang abschließen",0]],
  whyFa:"Fluchtweg همیشه آزاد، در هر مکانی.",whyDe:"Fluchtwege immer frei, überall."}];
function rotlichtMission126(id){for(var i=0;i<ROTLICHT_MISSIONS126.length;i++)
  if(ROTLICHT_MISSIONS126[i].id===id)return ROTLICHT_MISSIONS126[i];return null;}
/* v131 Golden House: licensed adults-only venue with exactly six adult
   workers. Exterior/security and worker-welfare focus only; no explicit
   content, no services/prices, consent and privacy are explicit. Regular
   health checks are with Dr. Sara Lindner at Goldstadt hospital. */
var DOCTOR_SARA127={id:"dr-sara-lindner",name:"Dr. Sara Lindner",fa:"دکتر سارا لیندنر",
 roleFa:"پزشک اورژانس بیمارستان شهر طلا",roleDe:"Notärztin im Krankenhaus Goldstadt",
 clothingFa:"روپوش سفید پزشکی، گوشی پزشکی و کارت شناسایی بیمارستان",
 clothingDe:"Weißer Arztkittel, Stethoskop und Krankenhausausweis",
 x:52,z:-19.6};
var GOLDEN_HOUSE127={id:"golden-house",fa:"خانه طلایی",de:"Golden House",icon:"🔞✨",
 licensed:true,minAge:18,priceEuro:50,exteriorOnly:true,explicitContent:false,
 workerCount:6,doctorId:DOCTOR_SARA127.id,x:84,z:28.5,
 labelFa:"خانه طلایی مجاز ۱۸+ · ۶ کارگر بزرگسال",
 labelDe:"Golden House 18+ · 6 erwachsene Mitarbeitende",priceFa:"قیمت: ۵۰ یوروی بازی",priceDe:"Preis: 50 € Spielgeld"};
var GOLDEN_HOUSE_WORKERS127=[
 {id:"valentina",name:"Valentina",fa:"والنتینا",age:29,shiftFa:"شیفت عصر",shiftDe:"Abendschicht",languages:"Deutsch · Italiano",color:0x7a2e35,skin:0xe0ac7e,hair:0x241a12,incomeEuro:3600,healthDueDays:4},
 {id:"roxana",name:"Roxana",fa:"رکسانا",age:31,shiftFa:"شیفت شب",shiftDe:"Nachtschicht",languages:"Deutsch · فارسی",color:0x274156,skin:0xc98e64,hair:0x14100c,incomeEuro:3900,healthDueDays:9},
 {id:"selin",name:"Selin",fa:"سلین",age:26,shiftFa:"شیفت عصر",shiftDe:"Abendschicht",languages:"Deutsch · Türkçe",color:0x2e5a44,skin:0xe0ac7e,hair:0x4a2e1a,incomeEuro:3400,healthDueDays:2},
 {id:"bianca",name:"Bianca",fa:"بیانکا",age:34,shiftFa:"شیفت شب",shiftDe:"Nachtschicht",languages:"Deutsch · Română",color:0x4a2e5a,skin:0xf2c9a4,hair:0x8a6a42,incomeEuro:4100,healthDueDays:14},
 {id:"noemi",name:"Noemi",fa:"نوئمی",age:28,shiftFa:"شیفت عصر",shiftDe:"Abendschicht",languages:"Deutsch · Magyar",color:0x9e5a2a,skin:0xf2c9a4,hair:0x6b3a1a,incomeEuro:3500,healthDueDays:7},
 {id:"dalia",name:"Dalia",fa:"دالیا",age:38,shiftFa:"شیفت شب",shiftDe:"Nachtschicht",languages:"Deutsch · العربية",color:0x2a6b6b,skin:0xa06a42,hair:0x14100c,incomeEuro:4300,healthDueDays:21}];
function goldenHouseWorker127(id){for(var i=0;i<GOLDEN_HOUSE_WORKERS127.length;i++)
  if(GOLDEN_HOUSE_WORKERS127[i].id===id)return GOLDEN_HOUSE_WORKERS127[i];return null;}
function goldenHouseHealth127(worker,cityDay){
 var due=worker?worker.healthDueDays:0,day=Math.max(0,Math.floor(finiteOr(cityDay,0)));
 var cycle=30,until=((due-day)%cycle+cycle)%cycle;
 return {doctor:DOCTOR_SARA127.name,doctorFa:DOCTOR_SARA127.fa,intervalDays:cycle,
  nextInDays:until,dueToday:until===0,
  statusFa:until===0?"امروز معاینه نزد دکتر سارا لیندنر":"معاینه بعدی نزد دکتر سارا لیندنر تا "+until+" روز شهر",
  statusDe:until===0?"Heute Gesundheitscheck bei Dr. Sara Lindner":
   "Nächster Gesundheitscheck bei Dr. Sara Lindner in "+until+" Stadttagen"};}
function goldenHouseSummary127(cityDay){
 var due=GOLDEN_HOUSE_WORKERS127.filter(function(w){
   return goldenHouseHealth127(w,cityDay).dueToday;}).length;
 return {workers:GOLDEN_HOUSE_WORKERS127.length,priceEuro:GOLDEN_HOUSE127.priceEuro,licensed:GOLDEN_HOUSE127.licensed,
  minAge:GOLDEN_HOUSE127.minAge,doctor:DOCTOR_SARA127.name,dueToday:due,
  fa:"خانه طلایی: ۶ کارگر بزرگسال مجاز؛ قیمت ۵۰ یوروی بازی؛ معاینه منظم نزد دکتر سارا لیندنر",
  de:"Golden House: 6 lizenzierte erwachsene Mitarbeitende; Preis 50 € Spielgeld; regelmäßiger Gesundheitscheck bei Dr. Sara Lindner"};}
var GOLDEN_HOUSE_SUPPLIES127=[
 {id:"condoms",icon:"🛡️",fa:"کاندوم پلمب‌شده",de:"Versiegelte Kondome",stock:144,minimum:48,unitFa:"عدد",unitDe:"Stück",expiryFa:"تاریخ انقضا کنترل‌شده",expiryDe:"Haltbarkeit geprüft"},
 {id:"lubricant",icon:"💧",fa:"ژل روان‌کننده یک‌بارمصرف",de:"Gleitgel, Einwegportionen",stock:96,minimum:36,unitFa:"بسته",unitDe:"Portionen",expiryFa:"تاریخ انقضا کنترل‌شده",expiryDe:"Haltbarkeit geprüft"},
 {id:"soap",icon:"🧼",fa:"صابون و شوینده دست",de:"Seife und Handwaschmittel",stock:18,minimum:6,unitFa:"بطری",unitDe:"Flaschen",expiryFa:"پر و سالم",expiryDe:"Gefüllt und intakt"},
 {id:"disinfectant",icon:"🧴",fa:"ضدعفونی‌کننده دست و سطوح",de:"Hand- und Flächendesinfektion",stock:12,minimum:5,unitFa:"بطری",unitDe:"Flaschen",expiryFa:"تاریخ انقضا کنترل‌شده",expiryDe:"Haltbarkeit geprüft"},
 {id:"gloves",icon:"🧤",fa:"دستکش یک‌بارمصرف",de:"Einweghandschuhe",stock:200,minimum:50,unitFa:"عدد",unitDe:"Stück",expiryFa:"بسته سالم",expiryDe:"Packung intakt"},
 {id:"towels-linen",icon:"🧺",fa:"حوله و ملحفه تمیز",de:"Saubere Handtücher und Bettwäsche",stock:36,minimum:12,unitFa:"ست",unitDe:"Sets",expiryFa:"شسته و جدا نگهداری‌شده",expiryDe:"Gewaschen und getrennt gelagert"},
 {id:"first-aid",icon:"⛑️",fa:"جعبه کمک‌های اولیه",de:"Erste-Hilfe-Kasten",stock:2,minimum:1,unitFa:"جعبه",unitDe:"Kästen",expiryFa:"کامل و کنترل‌شده",expiryDe:"Vollständig und geprüft"},
 {id:"waste",icon:"🗑️",fa:"سطل زباله درب‌دار و کیسه",de:"Abfallbehälter mit Deckel und Beutel",stock:8,minimum:3,unitFa:"عدد",unitDe:"Stück",expiryFa:"تمیز و آماده",expiryDe:"Sauber und bereit"}];
function goldenHouseSupplies127(){
 var low=GOLDEN_HOUSE_SUPPLIES127.filter(function(x){return x.stock<x.minimum;});
 return {items:GOLDEN_HOUSE_SUPPLIES127.length,lowStock:low.length,
  condoms:GOLDEN_HOUSE_SUPPLIES127[0].stock,doctor:DOCTOR_SARA127.name,
  fa:"بهداشت خانه طلایی: کاندوم و وسایل سلامت سالم، پلمب‌شده و در تاریخ؛ کنترل موجودی با دکتر سارا لیندنر",
  de:"Golden-House-Hygiene: Kondome und Gesundheitsmaterial intakt, versiegelt und haltbar; Bestandskontrolle mit Dr. Sara Lindner"};}

/* ===== v131 Goldstadt economy, institutions, people and places =====
   Fictional simulation. Tax is a simple 19% game rule on monthly income;
   real German income tax/VAT rules are different and are not modelled. */
var TAX_RATE127=0.19;
function hash127(str){var h=2166136261;str=String(str||"");for(var i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}
function citizenIncome127(c){
 var job=(c&&c.jobDe)||"",base=3000;
 if(/Ärztin/.test(job))base=6500;else if(/Software/.test(job))base=5800;
 else if(/Apothekerin/.test(job))base=5200;else if(/Lehrer/.test(job))base=4600;
 else if(/Polizistin/.test(job))base=4200;else if(/Feuerwehr/.test(job))base=4100;
 else if(/Elektriker|Kfz/.test(job))base=3900;else if(/Buchhalterin/.test(job))base=3800;
 else if(/Sozialarbeiterin/.test(job))base=3700;else if(/Krankenschwester/.test(job))base=3600;
 else if(/Busfahrer|Lkw|Logistiker/.test(job))base=3400;
 else if(/Sicherheitskraft/.test(job))base=3200;
 else if(/Mechaniker|Bauarbeiter|Fabrik|Lager/.test(job))base=3100;
 else if(/Koch|Köchin/.test(job))base=3000;else if(/Verkäufer/.test(job))base=2800;
 else if(/Barista|Kurier|Fahrrad/.test(job))base=2400;
 else if(/Student/.test(job))base=1200;else if(/Schüler/.test(job))base=600;
 else if(/Rentner/.test(job))base=1800;
 return Math.max(300,base+((hash127(c&&c.id)%7)-3)*50);}
function incomeTax127(income){return Math.round(Math.max(0,finiteOr(income,0))*TAX_RATE127);}
function citizenTax127(c){return incomeTax127(citizenIncome127(c));}
function workerTax127(w){return incomeTax127(w&&w.incomeEuro);}
function cityTaxSummary127(){
 var ci=CITIZEN_ROSTER.reduce(function(a,c){return a+citizenIncome127(c);},0);
 var ct=CITIZEN_ROSTER.reduce(function(a,c){return a+citizenTax127(c);},0);
 var wi=GOLDEN_HOUSE_WORKERS127.reduce(function(a,w){return a+(w.incomeEuro||0);},0);
 var wt=GOLDEN_HOUSE_WORKERS127.reduce(function(a,w){return a+workerTax127(w);},0);
 return {rate:TAX_RATE127,citizens:CITIZEN_ROSTER.length,citizenIncome:ci,citizenTax:ct,
  workers:GOLDEN_HOUSE_WORKERS127.length,workerIncome:wi,workerTax:wt,
  totalIncome:ci+wi,totalTax:ct+wt,stadtkasseMonthly:ct+wt,
  fa:"مالیات بازی ۱۹٪ از درآمد ماهانه شهروندان و ۶ کارگر خانه طلایی به Stadtkasse می‌رود",
  de:"19% Spiel-Steuer auf Monatseinkommen der Bürger und der 6 Golden-House-Mitarbeitenden an die Stadtkasse"};}
var CITY_EXPENSES127=[
 {id:"hospital",icon:"🏥",fa:"بیمارستان و سلامت",de:"Krankenhaus und Gesundheit",monthly:6500},
 {id:"police-fire",icon:"🚔🚒",fa:"پلیس و آتش‌نشانی",de:"Polizei und Feuerwehr",monthly:7200},
 {id:"roads",icon:"🛣️",fa:"جاده، چراغ و ترافیک",de:"Straßen, Licht und Verkehr",monthly:3800},
 {id:"education-social",icon:"🏫",fa:"مدرسه، دانشگاه و خدمات اجتماعی",de:"Schule, Universität und Soziales",monthly:4600},
 {id:"cleaning-parks",icon:"🧹",fa:"نظافت شهری، پارک و زباله",de:"Stadtreinigung, Parks und Abfall",monthly:3200},
 {id:"culture-sport",icon:"🏟️",fa:"ورزشگاه، فرهنگ و شهربازی",de:"Stadion, Kultur und Rummel",monthly:1800}];
function cityMonthlyExpenses127(){return CITY_EXPENSES127.reduce(function(a,x){return a+x.monthly;},0);}
function cityBudgetDefault127(){return {balance:250000,day:0,lastTaxDay:0,totalIncome:0,totalExpenses:0,monthsCollected:0,ledger:[]};}
function sanitizeCityBudget127(x){
 var d=cityBudgetDefault127();if(!x||typeof x!=="object")return d;
 d.balance=Math.round(finiteOr(x.balance,d.balance)*100)/100;
 d.day=Math.max(0,Math.floor(finiteOr(x.day,0)));
 d.lastTaxDay=Math.max(0,Math.floor(finiteOr(x.lastTaxDay,0)));
 d.totalIncome=Math.max(0,finiteOr(x.totalIncome,0));
 d.totalExpenses=Math.max(0,finiteOr(x.totalExpenses,0));
 d.monthsCollected=Math.max(0,Math.floor(finiteOr(x.monthsCollected,0)));
 d.ledger=Array.isArray(x.ledger)?x.ledger.slice(-12):[];return d;}
function advanceCityBudget127(state,days){
 var st=sanitizeCityBudget127(state),n=Math.max(0,Math.min(3650,Math.floor(finiteOr(days,0))));
 var revenue=0,expenses=0,months=0,tax=cityTaxSummary127().totalTax,monthly=cityMonthlyExpenses127();
 for(var i=0;i<n;i++){st.day++;var daily=monthly/30;expenses+=daily;st.balance-=daily;
  if(st.day%30===0){revenue+=tax;months++;st.balance+=tax;st.lastTaxDay=st.day;st.monthsCollected++;
   st.ledger.push({day:st.day,revenue:tax,expenses:monthly,net:tax-monthly,balance:Math.round(st.balance)});
   st.ledger=st.ledger.slice(-12);}}
 st.balance=Math.round(st.balance*100)/100;st.totalIncome+=revenue;st.totalExpenses+=expenses;
 return {state:st,revenue:revenue,expenses:Math.round(expenses*100)/100,
  net:Math.round((revenue-expenses)*100)/100,months:months};}
function cityBudgetSummary127(state){
 var st=sanitizeCityBudget127(state),tax=cityTaxSummary127(),exp=cityMonthlyExpenses127();
 return {balance:Math.round(st.balance),day:st.day,rate:TAX_RATE127,
  monthlyRevenue:tax.totalTax,citizenTax:tax.citizenTax,workerTax:tax.workerTax,
  monthlyExpenses:exp,monthlyNet:tax.totalTax-exp,
  nextTaxInDays:30-(st.day%30),monthsCollected:st.monthsCollected,ledger:st.ledger,
  fa:"بودجه شهر طلا و Stadtkasse: مالیات ۱۹٪ شهروندان و کارگران، هزینه بیمارستان/پلیس/آتش‌نشانی/مدرسه/نظافت",
  de:"Goldstadt-Budget und Stadtkasse: 19% Bürger-/Arbeitersteuer, Ausgaben für Krankenhaus/Polizei/Feuerwehr/Schule/Reinigung"};}
var BANK127={id:"goldstadt-bank",fa:"بانک شهر طلا",de:"Goldstadt Bank",icon:"🏦",x:84,z:-4.6,
 manager:{name:"Sofia Klein",fa:"سوفیا کلاین",roleFa:"مدیر بانک",roleDe:"Bankdirektorin"},
 savingsRateAnnual:0.02,atmFa:"خودپرداز، حساب جاری، حساب پس‌انداز و صندوق امانات",
 atmDe:"Geldautomat, Girokonto, Sparkonto und Schließfächer"};
function citizenAccount127(c,cityDay){
 var income=citizenIncome127(c),tax=citizenTax127(c),net=income-tax;
 var monthlySaving=Math.max(20,Math.round(net*0.15)),months=Math.floor(Math.max(0,finiteOr(cityDay,0))/30);
 var initial=800+(hash127(c.id)%4200);
 var savings=Math.round((initial+monthlySaving*months)*Math.pow(1+BANK127.savingsRateAnnual/12,months));
 return {citizenId:c.id,name:c.name,fa:c.fa,account:"GOLD-BANK-"+String(1000+(hash127(c.id)%9000)),
  income: income,tax:tax,net:net,checking:Math.round(net*0.55+(hash127(c.id)%700)),
  savings:savings,monthlySaving:monthlySaving,rateAnnual:BANK127.savingsRateAnnual};}
function workerAccount127(w,cityDay){
 var tax=workerTax127(w),net=(w.incomeEuro||0)-tax,months=Math.floor(Math.max(0,finiteOr(cityDay,0))/30);
 var monthlySaving=Math.max(50,Math.round(net*0.18));
 return {workerId:w.id,name:w.name,fa:w.fa,account:"GOLD-BANK-"+String(1000+(hash127(w.id)%9000)),
  income:w.incomeEuro||0,tax:tax,net:net,checking:Math.round(net*0.5),
  savings:Math.round((1200+monthlySaving*months)*Math.pow(1+BANK127.savingsRateAnnual/12,months)),
  monthlySaving:monthlySaving,rateAnnual:BANK127.savingsRateAnnual};}
function bankSummary127(cityDay){
 var ca=CITIZEN_ROSTER.map(function(c){return citizenAccount127(c,cityDay);});
 var wa=GOLDEN_HOUSE_WORKERS127.map(function(w){return workerAccount127(w,cityDay);});
 function sum(a,k){return a.reduce(function(x,y){return x+y[k];},0);}
 return {manager:BANK127.manager.name,citizenAccounts:ca.length,workerAccounts:wa.length,
  citizenSavings:sum(ca,"savings"),workerSavings:sum(wa,"savings"),
  totalSavings:sum(ca,"savings")+sum(wa,"savings"),
  totalChecking:sum(ca,"checking")+sum(wa,"checking"),rateAnnual:BANK127.savingsRateAnnual,
  fa:"هر شهروند و هر ۶ کارگر حساب بانکی و پس‌انداز دارند؛ مدیر بانک Sofia Klein",
  de:"Jeder Bürger und alle 6 Mitarbeitenden haben Giro- und Sparkonto; Bankdirektorin Sofia Klein"};}
var MAYOR127={name:"Rayan Rashidi",fa:"رایان رشیدی",roleFa:"شهردار موقت شهر طلا",roleDe:"Interim-Bürgermeister von Goldstadt",
 interim:true,x:65,z:16.8,
 lineFa:"من رایان رشیدی، شهردار موقت شهر طلا هستم؛ بودجه، مالیات ۱۹٪، نظافت، امنیت و انتخابات شفاف را مدیریت می‌کنم.",
 lineDe:"Ich bin Rayan Rashidi, Interim-Bürgermeister von Goldstadt; ich verwalte Budget, 19% Steuer, Reinigung, Sicherheit und eine transparente Wahl."};
var ELECTION127={officeFa:"انتخاب شهردار شهر طلا",officeDe:"Bürgermeisterwahl Goldstadt",cycleDays:90,
 candidates:[
  {id:"rayan-rashidi",name:"Rayan Rashidi",fa:"رایان رشیدی",partyFa:"مستقل · شهردار موقت",partyDe:"Unabhängig · Interim-Bürgermeister",votes:31},
  {id:"maryam-ahmadi",name:"Maryam Ahmadi",fa:"مریم احمدی",partyFa:"خدمات اجتماعی و خانواده",partyDe:"Soziales und Familie",votes:17},
  {id:"lena-meyer",name:"Lena Meyer",fa:"لنا مایر",partyFa:"امنیت و نظم شهری",partyDe:"Sicherheit und Ordnung",votes:12},
  {id:"sofia-klein",name:"Sofia Klein",fa:"سوفیا کلاین",partyFa:"اقتصاد و بودجه شفاف",partyDe:"Wirtschaft und transparentes Budget",votes:9}]};
function electionSummary127(cityDay,playerVote){
 var day=Math.max(0,Math.floor(finiteOr(cityDay,0))),next=ELECTION127.cycleDays-(day%ELECTION127.cycleDays);
 var total=ELECTION127.candidates.reduce(function(a,c){return a+c.votes;},0)+(playerVote?1:0);
 return {interimMayor:MAYOR127.name,mayor:MAYOR127.name,nextElectionInDays:next,
  candidates:ELECTION127.candidates.map(function(c){var v=c.votes+(playerVote===c.id?1:0);
   return {id:c.id,name:c.name,fa:c.fa,votes:v,percent:Math.round(v/total*1000)/10};}),
  totalVotes:total,playerVote:playerVote||"",
  fa:"شهردار موقت رایان رشیدی است؛ انتخابات بعدی تا "+next+" روز شهر",
  de:"Interim-Bürgermeister ist Rayan Rashidi; nächste Wahl in "+next+" Stadttagen"};}
var PROSECUTOR127={id:"claudia-berger",name:"Claudia Berger",fa:"کلودیا برگر",roleFa:"دادستان شهر طلا",roleDe:"Staatsanwältin von Goldstadt",female:true,x:200,z:-2,
 clothingFa:"ردای مشکی دادستانی با یقه سفید و پرونده",clothingDe:"Schwarze Staatsanwaltsrobe, weißer Kragen, Akte",
 lineFa:"من دادستان کلودیا برگر هستم؛ تحقیق را هدایت می‌کنم و درباره کیفرخواست، بستن پرونده یا درخواست Strafbefehl تصمیم می‌گیرم؛ حکم با دادگاه است.",
 lineDe:"Ich bin Staatsanwältin Claudia Berger; ich leite Ermittlungen und entscheide über Anklage, Einstellung oder Strafbefehl-Antrag; das Gericht urteilt."};
var LAWYER127={id:"julian-krueger",name:"Julian Krüger",fa:"یولیان کروگر",roleFa:"وکیل مدافع",roleDe:"Rechtsanwalt und Strafverteidiger",female:false,x:210,z:-2,
 clothingFa:"کت‌وشلوار تیره، ردای وکالت و کیف پرونده",clothingDe:"Dunkler Anzug, Anwaltsrobe und Aktentasche",
 lineFa:"من وکیل یولیان کروگر هستم؛ از حقوق متهم دفاع می‌کنم، پرونده را بررسی می‌کنم و مهلت Einspruch را کنترل می‌کنم.",
 lineDe:"Ich bin Rechtsanwalt Julian Krüger; ich verteidige Beschuldigtenrechte, prüfe die Akte und die Einspruchsfrist."};
var JUDGE127={id:"thomas-reiner",name:"Thomas Reiner",fa:"توماس رای‌نر",roleFa:"قاضی شهر طلا",roleDe:"Richter von Goldstadt",female:false,x:205,z:-3.2,
 clothingFa:"ردای مشکی قاضی با یقه سفید و چکش دادگاه",clothingDe:"Schwarze Richterrobe, weißer Kragen, Richterhammer",
 lineFa:"من قاضی توماس رای‌نر هستم؛ مستقل و بر اساس دلیل و قانون حکم می‌دهم، نه بر اساس دستور پلیس یا دادستان.",
 lineDe:"Ich bin Richter Thomas Reiner; ich urteile unabhängig nach Beweisen und Gesetz, nicht auf Anweisung von Polizei oder Staatsanwaltschaft."};
var POLICE_CHIEF127={id:"lena-meyer",name:"Lena Meyer",fa:"لنا مایر",roleFa:"رئیس پلیس شهر طلا",roleDe:"Polizeichefin von Goldstadt",female:true,x:186.5,z:-3.6,
 clothingFa:"یونیفرم آبی پلیس، درجه رئیس پلیس، بی‌سیم و کارت شناسایی",clothingDe:"Blaue Polizeiuniform, Dienstgrad, Funkgerät und Ausweis",
 lineFa:"من رئیس پلیس لنا مایر هستم؛ پلیس قانون و حقوق متهم را رعایت می‌کند و با دادستان کلودیا برگر و قاضی توماس رای‌نر همکاری می‌کند. نگهبان امنیت پلیس نیست.",
 lineDe:"Ich bin Polizeichefin Lena Meyer; Polizei achtet Gesetz und Beschuldigtenrechte und arbeitet mit Staatsanwältin Claudia Berger und Richter Thomas Reiner. Sicherheit ist keine Polizei."};
var COURT_PEOPLE127=[PROSECUTOR127,LAWYER127,JUDGE127];
function courtPerson127(id){for(var i=0;i<COURT_PEOPLE127.length;i++)if(COURT_PEOPLE127[i].id===id)return COURT_PEOPLE127[i];return null;}
var HOSPITAL_STAFF127={
 doctors:[{name:"Dr. Sara Lindner",fa:"دکتر سارا لیندنر",roleFa:"پزشک اورژانس و معاینه کارکنان خانه طلایی",roleDe:"Notärztin und Gesundheitschecks Golden House"},
  {name:"Dr. Elias Hartmann",fa:"دکتر الیاس هارتمان",roleFa:"پزشک داخلی و بخش بستری",roleDe:"Internist und Station"}],
 nurses:[{name:"Hanna Berg",fa:"هانا برگ",roleFa:"پرستار اورژانس",roleDe:"Notfall-Krankenschwester"},
  {name:"Nora Yilmaz",fa:"نورا ییلماز",roleFa:"پرستار بخش بستری",roleDe:"Stations-Krankenschwester"},
  {name:"Maryam Ahmadi",fa:"مریم احمدی",roleFa:"پرستار و مددکار بیمار",roleDe:"Krankenschwester und Patientenbetreuung"}]};
var FIRE_STATION127={id:"goldstadt-fire",fa:"ایستگاه آتش‌نشانی شهر طلا",de:"Feuerwache Goldstadt",x:34,z:-1.8,
 truck:{name:"HLF 20",callSign:"Florian Goldstadt 1/46/1",waterLiters:2000,crew:6,
  equipmentFa:"نردبان، شیلنگ، دستگاه تنفس، پمپ، نورافکن، جعبه کمک اولیه و آژیر",
  equipmentDe:"Leiter, Schläuche, Atemschutz, Pumpe, Lichtmast, Erste Hilfe und Sirene"},
 crew:[
  {id:"marco-steiner",name:"Marco Steiner",fa:"مارکو اشتاینر",roleFa:"فرمانده عملیات",roleDe:"Einsatzleiter",female:false},
  {id:"paul",name:"Paul",fa:"پائول",roleFa:"راننده ماشین آتش‌نشانی",roleDe:"Maschinist und Fahrer",female:false},
  {id:"aylin-demir",name:"Aylin Demir",fa:"آیلین دمیر",roleFa:"تیم شیلنگ و آب",roleDe:"Angriffstrupp Wasser",female:true},
  {id:"tobias-klein",name:"Tobias Klein",fa:"توبیاس کلاین",roleFa:"تیم دستگاه تنفس",roleDe:"Atemschutztrupp",female:false},
  {id:"nina-hoffmann",name:"Nina Hoffmann",fa:"نینا هوفمان",roleFa:"نردبان و نجات",roleDe:"Leiter und Rettung",female:true},
  {id:"samuel-ortiz",name:"Samuel Ortiz",fa:"ساموئل اورتیز",roleFa:"کمک‌های اولیه و ارتباطات",roleDe:"Erste Hilfe und Funk",female:false}]};
var FIRE_LOCATIONS127=[
 {id:"supermarket",fa:"سوپرمارکت",de:"Supermarkt",x:64,z:-4.6},{id:"mall",fa:"مرکز خرید",de:"Einkaufszentrum",x:72,z:-4.6},
 {id:"warehouse",fa:"انبار",de:"Lagerhalle",x:92,z:-20},{id:"restaurant",fa:"رستوران Matteo Rossi",de:"Restaurant Matteo Rossi",x:74,z:-19.4},
 {id:"apartments",fa:"ساختمان‌های مسکونی",de:"Wohnhäuser",x:34,z:16},{id:"gas",fa:"پمپ بنزین",de:"Tankstelle",x:92,z:25},
 {id:"harbor",fa:"بندر",de:"Hafen",x:84,z:-29},{id:"school",fa:"مدرسه",de:"Schule",x:42.5,z:24.8}];
function fireEvent127(cityDay,cityMinutes){
 var day=Math.max(0,Math.floor(finiteOr(cityDay,0))),mins=((finiteOr(cityMinutes,600)%1440)+1440)%1440;
 var h=hash127("goldstadt-fire-"+day),chance=h%100;
 if(chance>=45)return {active:false,day:day,chance:chance,fa:"امروز آتش‌سوزی تصادفی نیست؛ آتش‌نشان‌ها آماده‌اند",de:"Heute kein Zufallsbrand; Feuerwehr ist bereit"};
 var loc=FIRE_LOCATIONS127[h%FIRE_LOCATIONS127.length],start=480+(h%720),duration=120;
 var elapsed=mins-start,active=elapsed>=0&&elapsed<duration;
 var progress=active?Math.round(elapsed/duration*100):(elapsed>=duration?100:0);
 return {active:active,day:day,chance:chance,location:loc,startMinute:start,durationMinutes:duration,
  progress:progress,extinguished:elapsed>=duration,crew:FIRE_STATION127.crew.length,truck:FIRE_STATION127.truck.callSign,
  fa:active?("آتش‌سوزی در "+loc.fa+"؛ آتش‌نشان‌ها با "+FIRE_STATION127.truck.callSign+" در حال خاموش‌کردن‌اند، پیشرفت "+progress+"٪"):
   (elapsed>=duration?("آتش‌سوزی "+loc.fa+" خاموش شد؛ آتش‌نشان‌ها محل را کنترل می‌کنند"):
   ("هشدار آتش‌سوزی بعدی امروز در "+loc.fa)),
  de:active?("Brand im "+loc.de+"; Feuerwehr löscht mit "+FIRE_STATION127.truck.callSign+", Fortschritt "+progress+"%"):
   (elapsed>=duration?("Brand im "+loc.de+" gelöscht; Feuerwehr kontrolliert die Stelle"):
   ("Nächster Brandalarm heute: "+loc.de))};}
var AMUSEMENT127={id:"goldstadt-park-rummel",fa:"پارک و شهربازی شهر طلا",de:"Goldstadt Park & Rummel",x:52,z:16.5,
 rides:[
  {id:"ferris",icon:"🎡",fa:"چرخ‌وفلک",de:"Riesenrad",price:5,energy:8},
  {id:"carousel",icon:"🎠",fa:"چرخ‌وفلک اسبی",de:"Karussell",price:3,energy:6},
  {id:"bumper",icon:"🚗",fa:"ماشین برقی",de:"Autoscooter",price:4,energy:7},
  {id:"coaster",icon:"🎢",fa:"ترن هوایی کوچک",de:"Kleine Achterbahn",price:6,energy:10},
  {id:"swing",icon:"🎪",fa:"تاب زنجیری",de:"Kettenkarussell",price:4,energy:7}],
 safetyFa:"کمربند، صف امن، خروجی اضطراری آزاد، کنترل سن/قد و توقف فوری با دکمه اضطراری",
 safetyDe:"Gurt, sichere Warteschlange, freie Notausgänge, Alters-/Größenkontrolle, Not-Aus"};
var HARBOR127={id:"goldstadt-harbor",fa:"دریا و بندر شهر طلا",de:"Meer und Hafen Goldstadt",x:84,z:-29,
 seaFa:"دریای آبی در شمال شهر، اسکله، موج‌شکن و فانوس دریایی",seaDe:"Blaues Meer im Norden, Kai, Wellenbrecher und Leuchtturm",
 boats:[
  {id:"fishing",icon:"🎣",name:"Seeadler",fa:"قایق ماهیگیری زه‌آدلر",de:"Fischerboot Seeadler",captain:"Omar",x:76,z:-30.5,type:"boat"},
  {id:"sail",icon:"⛵",name:"Goldwind",fa:"قایق بادبانی گلدویند",de:"Segelboot Goldwind",captain:"Lucia",x:80,z:-30.8,type:"sailboat"},
  {id:"police-boat",icon:"🚤",name:"Wasserschutz 1",fa:"قایق پلیس آبی",de:"Wasserschutzpolizei-Boot",captain:"Lena Meyer",x:84,z:-30.4,type:"police"},
  {id:"ferry",icon:"⛴️",name:"Goldstadt Fähre",fa:"کشتی مسافربری شهر طلا",de:"Fähre Goldstadt",captain:"Jonas",x:88,z:-30.7,type:"ferry"},
  {id:"cargo",icon:"🚢",name:"MS Goldstadt",fa:"کشتی باربری شهر طلا",de:"Containerschiff MS Goldstadt",captain:"Piotr",x:93,z:-30.6,type:"cargo"},
  {id:"tug",icon:"⚓",name:"Hafenbär",fa:"یدک‌کش بندر",de:"Schlepper Hafenbär",captain:"Marco",x:72,z:-30.3,type:"tug"}]};
var SCHOOL127={id:"goldstadt-school",fa:"مدرسه شهر طلا",de:"Goldstadt-Schule",x:42.5,z:24.8,
 principal:{name:"Nora Yilmaz",fa:"نورا ییلماز",roleFa:"مدیر مدرسه",roleDe:"Schulleiterin"},
 teachers:[{name:"Zahra",fa:"زهرا",subjectFa:"زبان آلمانی و فارسی",subjectDe:"Deutsch und Persisch"},
  {name:"Marie",fa:"ماری",subjectFa:"مهدکودک و کلاس اول",subjectDe:"Kindergarten und Klasse 1"},
  {name:"Elif",fa:"الیف",subjectFa:"ورزش",subjectDe:"Sport"},{name:"Greta",fa:"گرتا",subjectFa:"کتابخانه",subjectDe:"Bibliothek"}],
 classes:8,students:186,safetyFa:"تحویل کودک فقط به فرد مجاز، خروجی اضطراری، تمرین آتش و مسیر امن مدرسه",
 safetyDe:"Kind nur an Berechtigte, Notausgänge, Feuerübung, sicherer Schulweg"};
var UNIVERSITY127={id:"goldstadt-university",fa:"دانشگاه شهر طلا",de:"Universität Goldstadt",x:64,z:24.8,
 rector:{name:"Prof. Dr. Priya Nair",fa:"پروفسور پریا نایر",roleFa:"رئیس دانشگاه",roleDe:"Rektorin"},
 faculties:[
  {fa:"مهندسی مواد و متالورژی",de:"Werkstofftechnik und Metallurgie"},{fa:"ایمنی و HSE",de:"Sicherheit und HSE"},
  {fa:"مدیریت پروژه",de:"Projektmanagement"},{fa:"علوم کامپیوتر",de:"Informatik"},
  {fa:"پزشکی و پرستاری",de:"Medizin und Pflege"},{fa:"اقتصاد و بانکداری",de:"Wirtschaft und Bankwesen"}],
 students:2400,libraryFa:"کتابخانه، آزمایشگاه مواد، آزمایشگاه HSE و سالن سخنرانی",
 libraryDe:"Bibliothek, Werkstofflabor, HSE-Labor und Hörsaal"};
var MARKET127={id:"goldstadt-weekly-market",fa:"بازار هفتگی شهر طلا",de:"Wochenmarkt Goldstadt",x:60,z:16.5,
 stalls:[
  {id:"bread",icon:"🥖",fa:"نان تازه",de:"Frisches Brot",vendor:"Lisa",price:3,energy:8},
  {id:"fruit",icon:"🍎",fa:"میوه و سبزی",de:"Obst und Gemüse",vendor:"Linh",price:4,energy:10},
  {id:"cheese",icon:"🧀",fa:"پنیر و لبنیات",de:"Käse und Milchprodukte",vendor:"Mia",price:5,energy:9},
  {id:"flowers",icon:"💐",fa:"گل",de:"Blumen",vendor:"Linh",price:6,energy:4},
  {id:"coffee",icon:"☕",fa:"قهوه",de:"Kaffee",vendor:"Emma",price:3,energy:6},
  {id:"honey",icon:"🍯",fa:"عسل",de:"Honig",vendor:"Greta",price:7,energy:8}]};
var AIRPORT127={id:"goldstadt-airport",fa:"فرودگاه شهر طلا",de:"Flughafen Goldstadt",x:86,z:22,
 runway:{id:"09/27",fa:"باند پرواز ۰۹/۲۷",de:"Start- und Landebahn 09/27",lengthMeters:2400,x:89,z:24.2},
 towerFa:"برج مراقبت، ترمینال، چک‌این، کنترل امنیتی و پلیس فدرال",
 towerDe:"Tower, Terminal, Check-in, Sicherheitskontrolle und Bundespolizei",
 planes:[
  {id:"goldair-101",name:"GoldAir 101",fa:"پرواز گلدایر ۱۰۱ به دوسلدورف",de:"GoldAir 101 nach Düsseldorf",color:0xf4f6f8,radius:30,height:19,speed:0.055,phase:0},
  {id:"goldair-202",name:"GoldAir 202",fa:"پرواز گلدایر ۲۰۲ به برلین",de:"GoldAir 202 nach Berlin",color:0xc9a227,radius:36,height:24,speed:-0.042,phase:2.2},
  {id:"cargo-air",name:"GoldCargo 7",fa:"هواپیمای باربری گلدکارگو ۷",de:"Frachtflugzeug GoldCargo 7",color:0x33526b,radius:42,height:29,speed:0.033,phase:4.1}]};
function planePosition127(plane,timeSeconds){
 var t=finiteOr(timeSeconds,0),a=(plane.phase||0)+t*(plane.speed||0.05);
 return {x:65+Math.cos(a)*plane.radius,z:0+Math.sin(a)*plane.radius*0.62,
  y:plane.height,heading:Math.atan2(Math.cos(a)*0.62,-Math.sin(a))+(plane.speed<0?Math.PI:0)};}
var ARMY127={id:"goldstadt-barracks",fa:"پادگان شهر طلا",de:"Kaserne Goldstadt",x:34,z:-8.8,
 chief:{name:"General Markus Wolf",fa:"ژنرال مارکوس ولف",roleFa:"فرمانده ارتش شهر طلا",roleDe:"Armeechef von Goldstadt"},
 soldiers:[
  {name:"General Markus Wolf",fa:"ژنرال مارکوس ولف",rankFa:"ژنرال · فرمانده ارتش",rankDe:"General · Armeechef",female:false},
  {name:"Oberst Anna Brandt",fa:"سرهنگ آنا برانت",rankFa:"سرهنگ · فرمانده پادگان",rankDe:"Oberst · Kasernenkommandantin",female:true},
  {name:"Major David Stein",fa:"سرگرد داوید اشتاین",rankFa:"سرگرد · عملیات بحران",rankDe:"Major · Krisenoperationen",female:false},
  {name:"Hauptmann Sara Klein",fa:"سروان سارا کلاین",rankFa:"سروان · لجستیک",rankDe:"Hauptmann · Logistik",female:true},
  {name:"Oberleutnant Emir Yilmaz",fa:"ستوان‌یکم امیر ییلماز",rankFa:"ستوان‌یکم · ارتباطات",rankDe:"Oberleutnant · Kommunikation",female:false},
  {name:"Feldwebel Jonas Berg",fa:"گروهبان‌یکم یوناس برگ",rankFa:"گروهبان‌یکم · آموزش",rankDe:"Feldwebel · Ausbildung",female:false},
  {name:"Unteroffizier Mia Roth",fa:"گروهبان میا روت",rankFa:"گروهبان · پزشکی نظامی",rankDe:"Unteroffizier · Sanitätsdienst",female:true},
  {name:"Gefreiter Ali Hassan",fa:"سرباز علی حسن",rankFa:"سرباز ارشد · راننده",rankDe:"Gefreiter · Fahrer",female:false}],
 equipmentFa:"کلاه، جلیقه حفاظتی، بی‌سیم، چراغ، جعبه کمک اولیه، خودروی لجستیک، قایق نجات و ژنراتور",
 equipmentDe:"Helm, Schutzweste, Funk, Licht, Erste Hilfe, Logistikfahrzeug, Rettungsboot und Generator",
 missionFa:"دفاع و کمک بحران: سیل، آتش‌سوزی بزرگ، تخلیه، پزشکی، لجستیک و پشتیبانی قانونی از پلیس با Amtshilfe؛ ارتش پلیس داخلی نیست",
 missionDe:"Verteidigung und Krisenhilfe: Flut, Großbrand, Evakuierung, Sanität, Logistik und rechtmäßige Amtshilfe für Polizei; Armee ist keine Innenpolizei"};
var REFUGEE_HOME127={id:"goldstadt-refugee-home",fa:"اقامتگاه انسانی پناهجویان شهر طلا",de:"Humane Flüchtlingsunterkunft Goldstadt",x:40,z:21.4,
 manager:{name:"Maryam Ahmadi",fa:"مریم احمدی",roleFa:"مددکار اجتماعی و مدیر اقامتگاه",roleDe:"Sozialarbeiterin und Leiterin"},
 families:[
  {id:"ahmadi",fa:"خانواده احمدی",de:"Familie Ahmadi",adults:2,children:2,languages:"فارسی · Deutsch",needFa:"کلاس زبان و مدرسه کودکان",needDe:"Sprachkurs und Schule"},
  {id:"hassan",fa:"خانواده حسن",de:"Familie Hassan",adults:2,children:3,languages:"العربية · Deutsch",needFa:"پزشک کودکان و اتاق خانوادگی",needDe:"Kinderarzt und Familienzimmer"},
  {id:"petrenko",fa:"خانواده پترنکو",de:"Familie Petrenko",adults:1,children:2,languages:"Українська · Deutsch",needFa:"مشاوره حقوقی و کار",needDe:"Rechtsberatung und Arbeit"},
  {id:"diallo",fa:"خانواده دیالو",de:"Familie Diallo",adults:2,children:1,languages:"Français · Deutsch",needFa:"مهدکودک و آموزش حرفه‌ای",needDe:"Kita und Ausbildung"},
  {id:"nguyen",fa:"خانواده نگوین",de:"Familie Nguyen",adults:2,children:2,languages:"Tiếng Việt · Deutsch",needFa:"کلاس زبان و مسکن",needDe:"Sprachkurs und Wohnung"},
  {id:"yilmaz",fa:"خانواده ییلماز",de:"Familie Yilmaz",adults:2,children:4,languages:"Türkçe · Deutsch",needFa:"حمایت مدرسه و ورزش کودکان",needDe:"Schulhilfe und Kindersport"}],
 servicesFa:"اتاق خصوصی خانوادگی، غذای گرم، حمام تمیز، پزشک، مدرسه، کلاس زبان، مشاوره حقوقی، زمین بازی کودک و احترام به کرامت و حریم خصوصی",
 servicesDe:"Private Familienzimmer, warmes Essen, saubere Bäder, Arzt, Schule, Sprachkurs, Rechtsberatung, Kinderspielplatz, Würde und Privatsphäre"};
function refugeeSummary127(){
 var adults=REFUGEE_HOME127.families.reduce(function(a,f){return a+f.adults;},0);
 var children=REFUGEE_HOME127.families.reduce(function(a,f){return a+f.children;},0);
 return {families:REFUGEE_HOME127.families.length,adults:adults,children:children,residents:adults+children,
  manager:REFUGEE_HOME127.manager.name,
  fa:"اقامتگاه انسانی: "+REFUGEE_HOME127.families.length+" خانواده، "+adults+" بزرگسال و "+children+" کودک؛ خانه و کرامت مردم",
  de:"Humane Unterkunft: "+REFUGEE_HOME127.families.length+" Familien, "+adults+" Erwachsene und "+children+" Kinder; Zuhause und Würde"};}
var TAXI127={id:"goldstadt-yellow-taxis",fa:"تاکسی‌های زرد شهر طلا",de:"Gelbe Taxis Goldstadt",x:74,z:24.8,color:"#f2c14e",
 baseFare:4,perKm:2,
 drivers:[
  {id:"murat",name:"Murat Yilmaz",fa:"مورات ییلماز",car:"GOLD-TAXI 1",shiftFa:"شیفت صبح",shiftDe:"Frühschicht"},
  {id:"ali",name:"Ali",fa:"علی",car:"GOLD-TAXI 2",shiftFa:"شیفت عصر",shiftDe:"Spätschicht"},
  {id:"piotr",name:"Piotr",fa:"پیوتر",car:"GOLD-TAXI 3",shiftFa:"شیفت شب",shiftDe:"Nachtschicht"}]};
function taxiFare127(km){return Math.round((TAXI127.baseFare+Math.max(0,finiteOr(km,0))*TAXI127.perKm)*100)/100;}
var RESTAURANT127={id:"matteo-rossi",fa:"رستوران Matteo Rossi",de:"Restaurant Matteo Rossi",x:74,z:-19.4,
 owner:{name:"Matteo Rossi",fa:"ماتئو روسی",roleFa:"سرآشپز و صاحب رستوران",roleDe:"Küchenchef und Inhaber"},
 menu:[
  {icon:"🍝",fa:"پاستا گوجه و ریحان",de:"Pasta Tomate-Basilikum",price:12,energy:18},
  {icon:"🍕",fa:"پیتزا مارگریتا",de:"Pizza Margherita",price:11,energy:17},
  {icon:"🥗",fa:"سالاد تازه",de:"Frischer Salat",price:8,energy:10},
  {icon:"🍰",fa:"تیرامیسو",de:"Tiramisu",price:6,energy:8}]};
var CLEANING127={id:"goldstadt-stadtreinigung",fa:"نظافت شهری شهرداری شهر طلا",de:"Städtische Stadtreinigung Goldstadt",x:58,z:10,
 truck:{name:"Kehrmaschine Goldstadt 1",fa:"ماشین جاروب نارنجی شهرداری",de:"Orange Kehrmaschine der Stadt",color:0xe67e22},
 workers:[
  {name:"Emre",fa:"امره",roleFa:"راننده ماشین جاروب",roleDe:"Fahrer Kehrmaschine",female:false},
  {name:"Olga",fa:"اولگا",roleFa:"نظافت میدان و بازار",roleDe:"Platz- und Marktreinigung",female:true},
  {name:"Ivan",fa:"ایوان",roleFa:"جمع‌آوری زباله",roleDe:"Abfallsammlung",female:false},
  {name:"Amara",fa:"آمارا",roleFa:"پارک و زمین بازی",roleDe:"Park und Spielplatz",female:true},
  {name:"Hassan",fa:"حسن",roleFa:"سطل‌ها و تفکیک زباله",roleDe:"Behälter und Mülltrennung",female:false},
  {name:"Lucia",fa:"لوچیا",roleFa:"ایستگاه و پیاده‌رو",roleDe:"Haltestellen und Gehwege",female:true}],
 binsFa:"سطل‌های تفکیک: کاغذ آبی، شیشه سبز، بسته‌بندی زرد، زباله تر قهوه‌ای و زباله عمومی خاکستری",
 binsDe:"Trennbehälter: Papier blau, Glas grün, Verpackung gelb, Bio braun, Restmüll grau",
 budgetFa:"هزینه نظافت از بودجه شهر و مالیات ۱۹٪ پرداخت می‌شود",
 budgetDe:"Reinigung wird aus Stadtbudget und 19% Steuer bezahlt"};
function cleaningTruckPosition127(timeSeconds){
 var t=((finiteOr(timeSeconds,0)%120)+120)%120;
 if(t<40)return {x:46+t*0.7,z:4.2,heading:Math.PI/2};
 if(t<60)return {x:74,z:4.2+(t-40)*0.45,heading:0};
 if(t<100)return {x:74-(t-60)*0.7,z:13.2,heading:-Math.PI/2};
 return {x:46,z:13.2-(t-100)*0.45,heading:Math.PI};}
var STADIUM127={id:"goldstadt-stadium",fa:"ورزشگاه شهر طلا",de:"Goldstadt-Stadion",x:92,z:21,capacity:12000,
 club:{name:"Goldstadt FC",fa:"باشگاه فوتبال شهر طلا",de:"Goldstadt FC",colorsFa:"مشکی و طلایی",colorsDe:"Schwarz und Gold",
  coach:{name:"Jonas Weber",fa:"یوناس وبر",roleFa:"سرمربی",roleDe:"Cheftrainer"},
  players:[
   {number:1,name:"Finn Becker",fa:"فین بکر",age:27,positionFa:"دروازه‌بان",positionDe:"Torwart"},
   {number:2,name:"Emir Yilmaz",fa:"امیر ییلماز",age:24,positionFa:"مدافع راست",positionDe:"Rechter Verteidiger"},
   {number:3,name:"Luca Rossi",fa:"لوکا روسی",age:25,positionFa:"مدافع چپ",positionDe:"Linker Verteidiger"},
   {number:4,name:"David Stein",fa:"داوید اشتاین",age:29,positionFa:"مدافع میانی",positionDe:"Innenverteidiger"},
   {number:5,name:"Samuel Ortiz",fa:"ساموئل اورتیز",age:26,positionFa:"مدافع میانی",positionDe:"Innenverteidiger"},
   {number:6,name:"Ali Hassan",fa:"علی حسن",age:23,positionFa:"هافبک دفاعی",positionDe:"Defensives Mittelfeld"},
   {number:7,name:"Mateo Rossi",fa:"ماتئو روسی",age:22,positionFa:"وینگر راست",positionDe:"Rechter Flügel"},
   {number:8,name:"Jonas Berg",fa:"یوناس برگ",age:28,positionFa:"هافبک میانی",positionDe:"Zentrales Mittelfeld"},
   {number:9,name:"Rayan Rashidi",fa:"رایان رشیدی",age:21,positionFa:"مهاجم نوک و کاپیتان",positionDe:"Stürmer und Kapitän"},
   {number:10,name:"Noah Klein",fa:"نوح کلاین",age:24,positionFa:"هافبک هجومی",positionDe:"Offensives Mittelfeld"},
   {number:11,name:"Leo Fischer",fa:"لئو فیشر",age:23,positionFa:"وینگر چپ",positionDe:"Linker Flügel"},
   {number:12,name:"Ben Wagner",fa:"بن واگنر",age:20,positionFa:"دروازه‌بان ذخیره",positionDe:"Ersatztorwart"},
   {number:14,name:"Karim Aziz",fa:"کریم عزیز",age:25,positionFa:"مدافع ذخیره",positionDe:"Abwehr-Ersatz"},
   {number:15,name:"Piotr Nowak",fa:"پیوتر نواک",age:27,positionFa:"هافبک ذخیره",positionDe:"Mittelfeld-Ersatz"},
   {number:17,name:"Murat Yilmaz",fa:"مورات ییلماز",age:26,positionFa:"وینگر ذخیره",positionDe:"Flügel-Ersatz"},
   {number:19,name:"Tim Hoffmann",fa:"تیم هوفمان",age:21,positionFa:"مهاجم ذخیره",positionDe:"Sturm-Ersatz"},
   {number:20,name:"Elif Demir",fa:"الیف دمیر",age:22,positionFa:"هافبک ذخیره",positionDe:"Mittelfeld-Ersatz"},
   {number:21,name:"Nina Hoffmann",fa:"نینا هوفمان",age:24,positionFa:"مدافع ذخیره",positionDe:"Abwehr-Ersatz"}]},
 matchFa:"Goldstadt FC مشکی‌طلایی در ورزشگاه شهر طلا؛ بلیت، صف امن، خروجی اضطراری و امنیت تماشاگران",
 matchDe:"Goldstadt FC in Schwarz-Gold im Goldstadt-Stadion; Tickets, sichere Schlangen, Notausgänge, Zuschauersicherheit"};
function stadiumSummary127(){return {club:STADIUM127.club.name,players:STADIUM127.club.players.length,
 capacity:STADIUM127.capacity,coach:STADIUM127.club.coach.name,
 captain:STADIUM127.club.players.filter(function(p){return p.number===9;})[0].name,
 fa:"Goldstadt FC با "+STADIUM127.club.players.length+" بازیکن؛ کاپیتان شماره ۹ رایان رشیدی",
 de:"Goldstadt FC mit "+STADIUM127.club.players.length+" Spielern; Kapitän Nummer 9 Rayan Rashidi"};}


/* v131 morale + crime factors: social conditions, not stereotypes.
   Protective factors lower risk; neglect/darkness/low opportunity raise it. */
var MORALE_FACTORS127=[
 {id:"jobs",icon:"💼",fa:"کار و درآمد",de:"Arbeit und Einkommen",weight:18},
 {id:"housing",icon:"🏠",fa:"مسکن امن و خانواده",de:"Sicheres Wohnen und Familie",weight:16},
 {id:"safety",icon:"🚔",fa:"امنیت و پلیس پاسخ‌گو",de:"Sicherheit und ansprechbare Polizei",weight:16},
 {id:"education",icon:"🏫",fa:"مدرسه و دانشگاه",de:"Schule und Universität",weight:12},
 {id:"health",icon:"🏥",fa:"سلامت و بیمارستان",de:"Gesundheit und Krankenhaus",weight:12},
 {id:"cleaning",icon:"🧹",fa:"نظافت و روشنایی",de:"Reinigung und Beleuchtung",weight:10},
 {id:"sport-park",icon:"🏟️",fa:"پارک، ورزش و شهربازی",de:"Park, Sport und Rummel",weight:8},
 {id:"savings",icon:"🏦",fa:"پس‌انداز و ثبات مالی",de:"Sparen und finanzielle Stabilität",weight:8}];
var CRIME_FACTORS127=[
 {id:"low-income",icon:"💶",fa:"درآمد کم و بیکاری",de:"Niedriges Einkommen und Arbeitslosigkeit",risk:18,fixFa:"کار، آموزش حرفه‌ای و حمایت اجتماعی",fixDe:"Arbeit, Ausbildung, Sozialhilfe"},
 {id:"darkness",icon:"🌙",fa:"تاریکی و روشنایی خراب",de:"Dunkelheit und defekte Beleuchtung",risk:14,fixFa:"تعمیر چراغ و گشت روشن",fixDe:"Licht reparieren, sichtbare Streife"},
 {id:"neglect",icon:"🗑️",fa:"کثیفی و رهاشدگی محله",de:"Verschmutzung und Vernachlässigung",risk:12,fixFa:"نظافت شهری و تعمیر سریع",fixDe:"Stadtreinigung und schnelle Reparatur"},
 {id:"alcohol-crowd",icon:"🍺",fa:"ازدحام و الکل در شب",de:"Gedränge und Alkohol nachts",risk:12,fixFa:"تنش‌زدایی، کنترل در و تاکسی امن",fixDe:"Deeskalation, Türkontrolle, sichere Taxis"},
 {id:"no-youth",icon:"🎓",fa:"کمبود مدرسه/ورزش برای جوانان",de:"Wenig Schule/Sport für Jugendliche",risk:12,fixFa:"مدرسه، Goldstadt FC و پارک",fixDe:"Schule, Goldstadt FC und Park"},
 {id:"low-trust",icon:"🤝",fa:"اعتماد کم به پلیس و شهرداری",de:"Wenig Vertrauen in Polizei und Rathaus",risk:12,fixFa:"پاسخ‌گویی، گزارش شفاف و گفت‌وگو",fixDe:"Ansprechbarkeit, transparente Berichte, Dialog"},
 {id:"unsafe-exits",icon:"🚪",fa:"خروجی و مسیر ناامن",de:"Unsichere Ausgänge und Wege",risk:10,fixFa:"خروجی آزاد و مسیر روشن",fixDe:"Freie Ausgänge und helle Wege"},
 {id:"fire-risk",icon:"🔥",fa:"خطر آتش و ساختمان فرسوده",de:"Brandgefahr und marode Gebäude",risk:10,fixFa:"بازرسی آتش‌نشانی و تعمیر",fixDe:"Feuerwehrprüfung und Reparatur"}];
function citizenMorale127(c,cityDay){
 var income=citizenIncome127(c),acct=citizenAccount127(c,cityDay);
 var score=52+Math.min(18,(income-1200)/260)+Math.min(10,acct.savings/1800);
 if(/Student|Schüler/.test(c.jobDe))score+=4;
 if(/Rentner/.test(c.jobDe))score+=2;
 score+=((hash127(c.id+"morale")%13)-6);
 return Math.max(5,Math.min(98,Math.round(score)));}
function moraleCrime127(cityDay,cityMinutes){
 var day=Math.max(0,Math.floor(finiteOr(cityDay,0))),mins=((finiteOr(cityMinutes,600)%1440)+1440)%1440;
 var morales=CITIZEN_ROSTER.map(function(c){return citizenMorale127(c,day);});
 var avg=Math.round(morales.reduce(function(a,x){return a+x;},0)/morales.length);
 var low=morales.filter(function(x){return x<45;}).length;
 var night=(mins<360||mins>1260)?12:0,fire=fireEvent127(day,mins).active?8:0;
 var protective=34; /* school/university/park/stadium/cleaning/bank/police chief */
 var risk=Math.max(3,Math.min(92,Math.round(58-avg*0.42+low*0.7+night+fire-protective*0.28)));
 var level=risk<25?"low":(risk<45?"medium":(risk<65?"high":"very-high"));
 return {morale:avg,lowMoraleCitizens:low,crimeRisk:risk,level:level,night:!!night,
  factors:MORALE_FACTORS127,crimeFactors:CRIME_FACTORS127,
  hotspots:[
   {id:"disco-night",fa:"اطراف دیسکو در شب",de:"Disco-Umfeld nachts",x:80,z:-20,risk:Math.min(95,risk+18)},
   {id:"station-night",fa:"ایستگاه و پارکینگ در شب",de:"Bahnhof und Parkhaus nachts",x:92,z:17,risk:Math.min(95,risk+12)},
   {id:"harbor-dark",fa:"اسکله تاریک بندر",de:"Dunkler Hafenkai",x:84,z:-29,risk:Math.min(95,risk+10)},
   {id:"park-evening",fa:"پارک در غروب",de:"Park am Abend",x:52,z:16.5,risk:Math.min(95,risk+6)}],
  fa:"روحیه شهروندان "+avg+"٪؛ خطر جرم "+risk+"٪ ("+level+")؛ کار، مسکن، مدرسه، ورزش، نظافت، روشنایی و اعتماد خطر را کم می‌کند",
  de:"Bürgermoral "+avg+"%; Kriminalitätsrisiko "+risk+"% ("+level+"); Arbeit, Wohnen, Schule, Sport, Reinigung, Licht und Vertrauen senken das Risiko"};}


/* v131 fictional organised-crime investigation: educational police/prosecutor
   case. The player never joins, helps or learns criminal methods. */
var MAFIA127={id:"don-vito-network",fa:"شبکه دون ویتو",de:"Netzwerk von Don Vito",
 boss:{id:"don-vito",name:"Don Vito Moretti",fa:"دون ویتو مورتی",age:61,roleFa:"رئیس شبکه",roleDe:"Boss des Netzwerks",
  x:70,z:9.4,clothesFa:"کت‌وشلوار مشکی، کلاه و عصا",clothesDe:"schwarzer Anzug, Hut und Stock",
  lineFa:"«در شهر طلا همه مرا می‌شناسند؛ اما قانون بالاتر از من است.»",
  lineDe:"„In Goldstadt kennt mich jeder; aber das Gesetz steht über mir.“"},
 members:[
  {id:"vito",name:"Vito Moretti",fa:"ویتو مورتی",age:61,rankFa:"دون / رئیس",rankDe:"Don / Boss",status:"under-investigation"},
  {id:"salvatore",name:"Salvatore Rizzo",fa:"سالواتوره ریتزو",age:54,rankFa:"معاون",rankDe:"Stellvertreter",status:"under-investigation"},
  {id:"enzo",name:"Enzo Romano",fa:"انزو رومانو",age:47,rankFa:"مشاور مالی",rankDe:"Finanzberater",status:"under-investigation"},
  {id:"luca-m",name:"Luca Moretti",fa:"لوکا مورتی",age:34,rankFa:"مدیر انبار",rankDe:"Lagerleiter",status:"observed"},
  {id:"marco-v",name:"Marco Vitale",fa:"مارکو ویتاله",age:39,rankFa:"مسئول حمل‌ونقل",rankDe:"Transportleiter",status:"observed"},
  {id:"antonio",name:"Antonio Greco",fa:"آنتونیو گرکو",age:43,rankFa:"مسئول بندر",rankDe:"Hafen-Kontakt",status:"observed"},
  {id:"franco",name:"Franco Bianchi",fa:"فرانکو بیانکی",age:50,rankFa:"حسابدار",rankDe:"Buchhalter",status:"under-investigation"},
  {id:"dario",name:"Dario Conti",fa:"داریو کونتی",age:31,rankFa:"راننده",rankDe:"Fahrer",status:"observed"},
  {id:"paolo",name:"Paolo Marino",fa:"پائولو مارینو",age:36,rankFa:"نگهبان انبار",rankDe:"Lagerwache",status:"observed"},
  {id:"sergio",name:"Sergio Leone",fa:"سرجیو لئونه",age:44,rankFa:"واسطه بازار",rankDe:"Markt-Vermittler",status:"observed"},
  {id:"gianni",name:"Gianni Russo",fa:"جانی روسو",age:29,rankFa:"پیام‌رسان",rankDe:"Kurier",status:"observed"},
  {id:"roberto",name:"Roberto Esposito",fa:"روبرتو اسپوزیتو",age:52,rankFa:"مدیر رستوران صوری",rankDe:"Schein-Restaurantleiter",status:"under-investigation"},
  {id:"alessandro",name:"Alessandro Ricci",fa:"آلساندرو ریچی",age:38,rankFa:"مسئول اسناد",rankDe:"Dokumentenverantwortlicher",status:"observed"},
  {id:"stefano",name:"Stefano Gallo",fa:"استفانو گالو",age:33,rankFa:"نگهبان شخصی",rankDe:"Personenschützer",status:"observed"},
  {id:"vincenzo",name:"Vincenzo Fiore",fa:"وینچنزو فیوره",age:46,rankFa:"ارتباط خارجی",rankDe:"Außenkontakt",status:"under-investigation"}],
 suspectedFa:"پرونده آموزشی: پول‌شویی، اخاذی از مغازه‌ها و قاچاق کالا در انبار/بندر؛ هنوز اتهام اثبات نشده و دادگاه تصمیم می‌گیرد",
 suspectedDe:"Trainingsfall: Geldwäsche, Schutzgelderpressung und Schmuggel über Lager/Hafen; Vorwurf nicht bewiesen, Gericht entscheidet",
 leadersFa:"تحقیق: رئیس پلیس لنا مایر · دادستان کلودیا برگر · وکیل جولیان کروگر · قاضی توماس رای‌نر",
 leadersDe:"Ermittlung: Polizeichefin Lena Meyer · Staatsanwältin Claudia Berger · Anwalt Julian Krüger · Richter Thomas Reiner",
 playerFa:"وظیفه نگهبان: مشاهده از فاصله امن، حفظ صحنه، حفاظت از شاهد و گزارش به پلیس؛ هرگز عضو مافیا نشو و رشوه نگیر",
 playerDe:"Sicherheitsaufgabe: aus sicherer Entfernung beobachten, Szene sichern, Zeugen schützen, Polizei melden; niemals Mitglied werden oder Bestechung annehmen",
 missions:[
  {id:"observe-warehouse",icon:"👀",fa:"مشاهده امن انبار دون ویتو",de:"Lager von Don Vito sicher beobachten",
   qFa:"مرد ناشناس پاکت پول به نگهبان مغازه می‌دهد و تهدید می‌کند. نگهبان چه کند؟",
   qDe:"Ein Unbekannter übergibt Geld und droht einem Ladenwächter. Was tut die Sicherheit?",
   opts:[["از فاصله امن زمان/مکان/مشخصات را یادداشت، شاهد را آرام و پلیس را خبر کن؛ دخالت فیزیکی نکن","Aus sicherer Entfernung Zeit/Ort/Merkmale notieren, Zeugen beruhigen, Polizei rufen; nicht körperlich eingreifen",1],
         ["پول را بگیر و سکوت کن","Geld nehmen und schweigen",0],
         ["به شبکه دون ویتو بپیوند","Dem Netzwerk von Don Vito beitreten",0]],
   whyFa:"مشاهده و گزارش امن، مدرک را حفظ می‌کند؛ رشوه و عضویت جرم است.",
   whyDe:"Sichere Beobachtung und Meldung sichern Beweise; Bestechung und Mitgliedschaft sind Straftaten."},
  {id:"protect-witness",icon:"🛡️",fa:"حفاظت از شاهد اخاذی",de:"Zeugen der Erpressung schützen",
   qFa:"صاحب مغازه از ترس مافیا نمی‌خواهد حرف بزند. بهترین کار؟",
   qDe:"Ein Ladenbesitzer hat Angst vor der Mafia und will nicht sprechen. Beste Hilfe?",
   opts:[["او را مجبور به اعتراف کن","Ihn zu einer Aussage zwingen",0],
         ["امنیت و حریم او را حفظ، گزینه گزارش محرمانه به پلیس/دادستان را توضیح و همراهی امن پیشنهاد کن","Sicherheit/Privatsphäre wahren, vertrauliche Meldung an Polizei/Staatsanwaltschaft erklären und sichere Begleitung anbieten",1],
         ["نام او را در شهر پخش کن","Seinen Namen in der Stadt verbreiten",0]],
   whyFa:"حفاظت از شاهد و گزارش محرمانه، اعتماد و امنیت می‌سازد.",
   whyDe:"Zeugenschutz und vertrauliche Meldung schaffen Vertrauen und Sicherheit."},
  {id:"refuse-bribe",icon:"🚫",fa:"رد رشوه مافیا",de:"Mafia-Bestechung ablehnen",
   qFa:"عضو شبکه برای باز گذاشتن در انبار پول پیشنهاد می‌دهد. چه می‌کنی؟",
   qDe:"Ein Mitglied bietet Geld für eine offene Lagertür. Was tun?",
   opts:[["پول را بگیر و در را باز کن","Geld nehmen und Tür öffnen",0],
         ["قاطع رد کن، در را امن نگه دار، پیشنهاد را ثبت و به پلیس/رئیس پلیس لنا مایر گزارش کن","Klar ablehnen, Tür sichern, Angebot dokumentieren und Polizei/Polizeichefin Lena Meyer melden",1],
         ["قیمت بیشتری بخواه","Mehr Geld verlangen",0]],
   whyFa:"رد رشوه و گزارش فوری، نگهبان و شهر را محافظت می‌کند.",
   whyDe:"Ablehnung und sofortige Meldung schützen Sicherheit und Stadt."}]};
var MAFIA_DEST128={id:"mafia127",fa:"🕵️ مافیا · انبار دون ویتو",de:"🕵️ Mafia · Lager von Don Vito",zone:"city",x:70,z:9.4};
function mafiaSummary127(){return {boss:MAFIA127.boss.name,members:MAFIA127.members.length,
 underInvestigation:MAFIA127.members.filter(function(m){return m.status==="under-investigation";}).length,
 observed:MAFIA127.members.filter(function(m){return m.status==="observed";}).length,
 missions:MAFIA127.missions.length,playerCanJoin:false,
 fa:"دون ویتو مورتی، رئیس شبکه؛ ۱۵ عضو در پرونده آموزشی پلیس/دادستانی",
 de:"Don Vito Moretti, Boss des Netzwerks; 15 Mitglieder im Trainingsfall von Polizei/Staatsanwaltschaft"};}
/* v131 HUD lines: Stadtkasse and mayor each get their own short line so
   neither is clipped by the narrow HUD column (cloud v131 defect). */
function hudBudgetLines128(balance,morale,risk,fireFa,firePct){
  var lines=["🏛️ Stadtkasse "+money127(balance),
    "👑 شهردار: رایان رشیدی · Bürgermeister Rayan Rashidi",
    "مالیات ۱۹٪ · روحیه "+morale+"٪ · خطر جرم "+risk+"٪"];
  if(fireFa)lines.push("🔥 آتش در "+fireFa+" "+firePct+"٪");
  return lines;}


/* v131 city cemetery and respectful funerals */
var CEMETERY127={id:"cemetery127",fa:"گورستان شهر طلا",de:"Friedhof Goldstadt",x:34,z:24.8,
 priest:{icon:"⛪",fa:"پدر ماتیاس",name:"Father Matthias",roleFa:"کشیش مراسم خاکسپاری و دلداری خانواده",roleDe:"Pfarrer für Trauerfeier und Trost"},
 undertaker:{icon:"🕊️",fa:"آقای اشنایدر، مسئول مراسم خاکسپاری",name:"Herr Schneider, Bestatter",roleFa:"تابوت، گل، مسیر تشییع و هماهنگی خانواده",roleDe:"Sarg, Blumen, Trauerzug und Familienkoordination"},
 counselor:{icon:"🤍",fa:"مریم احمدی، مددکار سوگ",name:"Maryam Ahmadi, Trauerbegleiterin",roleFa:"حمایت آرام از خانواده داغدار و کودکان",roleDe:"Ruhige Unterstützung für trauernde Familien und Kinder"},
 graves:[
  {name:"Anna Weber",fa:"آنا وبر",born:1941,died:2025,age:84,epitaphFa:"با عشق در یادها",epitaphDe:"In Liebe erinnert"},
  {name:"Karl Schneider",fa:"کارل اشنایدر",born:1938,died:2024,age:86,epitaphFa:"آرام بخواب",epitaphDe:"Ruhe in Frieden"},
  {name:"Fatima Ahmadi",fa:"فاطمه احمدی",born:1950,died:2025,age:75,epitaphFa:"نور و رحمت",epitaphDe:"Licht und Gnade"},
  {name:"Josef Braun",fa:"یوزف براون",born:1945,died:2023,age:78,epitaphFa:"پدر مهربان",epitaphDe:"Liebevoller Vater"},
  {name:"Maria Rossi",fa:"ماریا روسی",born:1952,died:2025,age:73,epitaphFa:"گل‌های بهار با توست",epitaphDe:"Frühlingsblumen bei dir"},
  {name:"Hassan Yilmaz",fa:"حسن ییلماز",born:1940,died:2022,age:82,epitaphFa:"خدا رحمت کند",epitaphDe:"Gott sei gnädig"},
  {name:"Elisabeth Klein",fa:"الیزابت کلاین",born:1935,died:2024,age:89,epitaphFa:"مادربزرگ عزیز",epitaphDe:"Liebe Großmutter"},
  {name:"Otto Fischer",fa:"اتو فیشر",born:1948,died:2025,age:77,epitaphFa:"در قلب ما زنده‌ای",epitaphDe:"In unseren Herzen"}],
 funeralSteps:[
  {icon:"🕊️",fa:"پذیرش آرام خانواده در نمازخانه گورستان",de:"Ruhiger Empfang der Familie in der Friedhofskapelle"},
  {icon:"⛪",fa:"مراسم یادبود و دعا با پدر ماتیاس",de:"Trauerfeier und Gebet mit Pfarrer Matthias"},
  {icon:"🌸",fa:"تشییع آرام تابوت با گل و خانواده",de:"Ruhiger Trauerzug mit Sarg, Blumen und Familie"},
  {icon:"⚰️",fa:"خاکسپاری محترمانه و گذاشتن گل روی قبر",de:"Würdevolle Bestattung und Blumen am Grab"},
  {icon:"🤍",fa:"دلداری، آب و صندلی برای سالمندان و کودکان",de:"Trost, Wasser und Sitzplätze für Ältere und Kinder"},
  {icon:"🕯️",fa:"روشن‌کردن شمع یادبود و سکوت محترمانه",de:"Gedenkkerze anzünden und respektvolle Stille"}],
 flowers:[{icon:"🌸",fa:"دسته گل یادبود",de:"Gedenkblumen",price:8,energy:2},
  {icon:"🕯️",fa:"شمع یادبود",de:"Gedenkkerze",price:3,energy:1}],
 respectFa:"نگهبان در گورستان: سکوت، حریم خانواده، مسیر باز برای تشییع، کمک به سالمندان، بدون عکس و شوخی",
 respectDe:"Sicherheit auf dem Friedhof: Ruhe, Familienprivatsphäre, freier Trauerweg, Hilfe für Ältere, keine Fotos und keine Witze"};
function cemeterySummary127(){return {graves:CEMETERY127.graves.length,
 steps:CEMETERY127.funeralSteps.length,priest:CEMETERY127.priest.name,
 fa:"گورستان شهر طلا با نمازخانه، قبرها، گل و خاکسپاری محترمانه",
 de:"Friedhof Goldstadt mit Kapelle, Gräbern, Blumen und würdevoller Bestattung"};}


/* v131 mosque, cinema and disco details (market is MARKET127) */
var MOSQUE127={id:"mosque127",fa:"مسجد شهر طلا",de:"Moschee Goldstadt",x:53,z:24.8,
 imam:{icon:"🕌",fa:"امام کریمی",name:"Imam Karimi",roleFa:"امام جماعت و راهنمای جامعه",roleDe:"Imam und Gemeindeleiter",
  lineFa:"در مسجد شهر طلا همه با احترام، آرامش و همسایگی خوب پذیرفته می‌شوند",
  lineDe:"In der Moschee Goldstadt sind alle mit Respekt, Ruhe und guter Nachbarschaft willkommen"},
 areas:[
  {icon:"🕌",fa:"نمازخانه اصلی با گنبد و مناره",de:"Gebetssaal mit Kuppel und Minarett"},
  {icon:"💧",fa:"وضوخانه تمیز",de:"Sauberer Waschraum für Wudu"},
  {icon:"📚",fa:"کلاس قرآن و زبان برای کودکان",de:"Koran- und Sprachklasse für Kinder"},
  {icon:"🤝",fa:"اتاق جامعه و کمک به همسایه‌ها",de:"Gemeinschaftsraum und Nachbarschaftshilfe"},
  {icon:"🌙",fa:"افطار رمضان و غذای مشترک",de:"Ramadan-Iftar und gemeinsames Essen"}],
 respectFa:"نگهبان در مسجد: احترام به نماز و سکوت، کفش بیرون نمازخانه، حریم خانواده‌ها، خروجی آزاد و کمک به سالمندان",
 respectDe:"Sicherheit in der Moschee: Gebet und Ruhe respektieren, Schuhe außerhalb des Gebetssaals, Familienprivatsphäre, freie Ausgänge, Hilfe für Ältere"};
var CINEMA127={fa:"سینمای شهر طلا",de:"Kino Goldstadt",x:68,z:-20,
 manager:{icon:"🎬",fa:"لنا، مسئول سینما",name:"Lena, Kinoleiterin",roleFa:"بلیت، سالن و خروجی اضطراری",roleDe:"Tickets, Saal und Notausgänge"},
 films:[
  {icon:"🎬",fa:"فیلم خانوادگی شهر طلا",de:"Familienfilm Goldstadt",time:"16:00",price:9,energy:12},
  {icon:"🦸",fa:"فیلم قهرمان امنیت",de:"Sicherheitsheld-Film",time:"19:00",price:11,energy:14},
  {icon:"🌙",fa:"فیلم شبانه آرام",de:"Ruhiger Abendfilm",time:"21:30",price:10,energy:10}],
 safetyFa:"خروجی اضطراری آزاد، راهرو روشن، صندلی سالمندان و کنترل آرام جمعیت",
 safetyDe:"Freie Notausgänge, helle Gänge, Sitze für Ältere und ruhige Menschenführung"};
var DISCO127={fa:"دیسکوی شهر طلا",de:"Disco Goldstadt",x:80,z:-20,
 doorman:{icon:"🪩",fa:"دنیز، درْبان دیسکو",name:"Deniz, Türsteher",roleFa:"کنترل سن، تنش‌زدایی و تاکسی امن",roleDe:"Alterskontrolle, Deeskalation und sichere Taxis"},
 dj:{icon:"🎧",fa:"دی‌جی میا",name:"DJ Mia",roleFa:"موسیقی و نور دیسکو",roleDe:"Musik und Discolicht"},
 entryPrice:12,energy:15,
 safetyFa:"فقط بزرگسالان، کنترل در، آب رایگان، خروجی اضطراری آزاد، تاکسی زرد امن و بدون خشونت",
 safetyDe:"Nur Erwachsene, Türkontrolle, kostenloses Wasser, freie Notausgänge, sichere gelbe Taxis und keine Gewalt"};


/* v131 extremist individuals: behaviour-based security training.
   Never profile by religion, nationality or appearance. */
var EXTREMIST127={
 fa:"افراد افراطی و مأموریت‌های امنیتی",de:"Extremistische Einzelpersonen und Sicherheitsmissionen",
 principleFa:"اصل: رفتار خطرناک را گزارش کن، نه دین، ملیت یا ظاهر انسان را؛ تهدید مشخص، سلاح، بسته مشکوک و نفرت‌پراکنی همراه خشونت مهم است",
 principleDe:"Prinzip: gefährliches Verhalten melden, nicht Religion, Nationalität oder Aussehen; konkrete Drohung, Waffe, verdächtiges Paket und Gewalt-Hetze sind wichtig",
 individuals:[
  {id:"threat-maker",fa:"فرد تهدیدکننده ناشناس",name:"Unbekannter Drohender",behaviorFa:"پیام تهدید مشخص به مسجد/کلیسا فرستاده",behaviorDe:"Konkrete Drohung an Moschee/Kirche gesendet",risk:"high"},
  {id:"hate-speaker",fa:"نفرت‌پراکن خیابانی",name:"Hassredner auf der Straße",behaviorFa:"مردم را به خشونت علیه گروهی دعوت می‌کند",behaviorDe:"Ruft zu Gewalt gegen eine Gruppe auf",risk:"high"},
  {id:"package-leaver",fa:"رهاکننده بسته مشکوک",name:"Person mit verdächtigem Paket",behaviorFa:"بسته بی‌صاحب کنار ورودی گذاشته و فرار کرده",behaviorDe:"Herrenloses Paket am Eingang abgestellt und geflohen",risk:"very-high"},
  {id:"online-recruiter",fa:"جذب‌کننده آنلاین افراطی",name:"Extremistischer Online-Anwerber",behaviorFa:"جوانان را با تبلیغ خشونت جذب می‌کند",behaviorDe:"Wirbt Jugendliche mit Gewaltpropaganda",risk:"medium"},
  {id:"vandal",fa:"خرابکار مکان عبادت",name:"Vandale am Gotteshaus",behaviorFa:"دیوار مسجد/کلیسا را با شعار نفرت خراب کرده",behaviorDe:"Moschee-/Kirchenwand mit Hassparolen beschädigt",risk:"medium"},
  {id:"stalker",fa:"تعقیب‌کننده شاهد",name:"Zeugen-Stalker",behaviorFa:"شاهد پرونده را تعقیب و تهدید می‌کند",behaviorDe:"Verfolgt und bedroht einen Zeugen",risk:"high"}],
 leadersFa:"هماهنگی: رئیس پلیس لنا مایر · دادستان کلودیا برگر · قاضی توماس رای‌نر · امام کریمی و پدر ماتیاس برای آرامش جامعه",
 leadersDe:"Koordination: Polizeichefin Lena Meyer · Staatsanwältin Claudia Berger · Richter Thomas Reiner · Imam Karimi und Pfarrer Matthias für Ruhe in der Gemeinde",
 missions:[
  {id:"threat-mosque-church",icon:"🕌⛪",fa:"تهدید مسجد یا کلیسا",de:"Drohung gegen Moschee oder Kirche",
   qFa:"پیام تهدید مشخص برای نماز جمعه/مراسم کلیسا رسیده است. نگهبان چه کند؟",
   qDe:"Eine konkrete Drohung gegen Freitagsgebet/Gottesdienst ist eingegangen. Was tut die Sicherheit?",
   opts:[["تهدید را پنهان کن تا مردم نترسند","Drohung verheimlichen, damit niemand Angst hat",0],
         ["پیام را حفظ، فوراً پلیس ۱۱۰ و مسئول مکان (امام کریمی/پدر ماتیاس) را خبر، ورودی و خروجی را امن و مردم را آرام راهنمایی کن","Nachricht sichern, sofort Polizei 110 und Verantwortliche (Imam Karimi/Pfarrer Matthias) informieren, Ein-/Ausgänge sichern, Menschen ruhig leiten",1],
         ["خودت دنبال تهدیدکننده برو و با او بجنگ","Selbst den Drohenden suchen und kämpfen",0]],
   whyFa:"تهدید مشخص کار پلیس است؛ حفظ مدرک و امنیت مردم وظیفه نگهبان است.",
   whyDe:"Konkrete Drohungen sind Polizeisache; Beweise sichern und Menschen schützen ist Sicherheitsaufgabe."},
  {id:"suspicious-package",icon:"📦",fa:"بسته مشکوک",de:"Verdächtiges Paket",
   qFa:"بسته بی‌صاحب با سیم و صدای تیک‌تاک کنار ورودی است. چه می‌کنی؟",
   qDe:"Herrenloses Paket mit Draht und Ticken am Eingang. Was tun?",
   opts:[["بسته را باز کن","Paket öffnen",0],
         ["به بسته دست نزن، فاصله امن بساز، مردم را دور کن و پلیس ۱۱۰ را خبر کن","Paket nicht berühren, Abstand schaffen, Menschen wegführen, Polizei 110 rufen",1],
         ["بسته را به سطل زباله بینداز","Paket in den Müll werfen",0]],
   whyFa:"بسته مشکوک هرگز باز یا جابه‌جا نمی‌شود؛ فاصله و پلیس نجات می‌دهد.",
   whyDe:"Verdächtiges Paket nie öffnen oder bewegen; Abstand und Polizei retten Leben."},
  {id:"hate-violence",icon:"🚫",fa:"نفرت‌پراکنی و دعوت به خشونت",de:"Hassrede und Gewaltaufruf",
   qFa:"مردی در میدان مردم را به حمله به همسایه‌ها دعوت می‌کند. بهترین کار؟",
   qDe:"Ein Mann ruft auf dem Platz zum Angriff auf Nachbarn auf. Beste Hilfe?",
   opts:[["با او بحث دینی/سیاسی طولانی کن","Lange religiös/politisch mit ihm streiten",0],
         ["تنش‌زدایی کوتاه، مردم هدف را امن کن، زمان/مکان/گفته‌ها را ثبت و پلیس را خبر کن","Kurz deeskalieren, Zielpersonen schützen, Zeit/Ort/Worte dokumentieren, Polizei rufen",1],
         ["او را کتک بزن","Ihn schlagen",0]],
   whyFa:"حفاظت از مردم و گزارش دقیق، بدون خشونت و بدون برچسب‌زدن به گروه‌ها.",
   whyDe:"Menschen schützen und genau melden, ohne Gewalt und ohne Gruppen zu stigmatisieren."},
  {id:"online-radical",icon:"📱",fa:"جذب افراطی آنلاین جوان",de:"Online-Radikalisierung eines Jugendlichen",
   qFa:"نوجوانی ویدیوهای خشونت افراطی می‌بیند و از حمله حرف می‌زند. چه می‌کنی؟",
   qDe:"Ein Jugendlicher sieht extremistische Gewaltvideos und spricht von einem Angriff. Was tun?",
   opts:[["او را جلوی همه تحقیر کن","Ihn vor allen demütigen",0],
         ["آرام و محترمانه حرف بزن، خطر مشخص را جدی بگیر، والدین/مدرسه و در تهدید مشخص پلیس را در جریان بگذار","Ruhig und respektvoll sprechen, konkrete Gefahr ernst nehmen, Eltern/Schule und bei konkreter Drohung Polizei informieren",1],
         ["ویدیوها را برای دیگران بفرست","Videos an andere weiterleiten",0]],
   whyFa:"حمایت زودهنگام و گزارش تهدید مشخص، جوان و شهر را محافظت می‌کند.",
   whyDe:"Frühe Hilfe und Meldung konkreter Drohungen schützen Jugendliche und Stadt."}]};
function extremistSummary127(){return {individuals:EXTREMIST127.individuals.length,
 missions:EXTREMIST127.missions.length,profiling:false,
 fa:"۶ فرد افراطی خیالی با رفتار خطرناک و ۴ مأموریت امنیتی رفتارمحور",
 de:"6 fiktive extremistische Einzelpersonen mit gefährlichem Verhalten und 4 verhaltensbasierte Sicherheitsmissionen"};}


/* v131 Jobcenter: work, training, benefits and rights */
var JOBCENTER127={id:"jobcenter127",fa:"جاب‌سنتر شهر طلا",de:"Jobcenter Goldstadt",x:58,z:-19.4,
 caseworker:{icon:"💼",fa:"خانم اشمیت، مسئول پرونده",name:"Frau Schmidt, Fallmanagerin",
  roleFa:"کاریابی، آموزش حرفه‌ای و قرارهای جاب‌سنتر",roleDe:"Arbeitsvermittlung, Ausbildung und Jobcenter-Termine",
  lineFa:"هدف ما کار خوب و آموزش واقعی است؛ اگر تصمیم اشتباه بود، حق اعتراض داری",
  lineDe:"Unser Ziel ist gute Arbeit und echte Ausbildung; bei falscher Entscheidung hast du Widerspruchsrecht"},
 services:[
  {icon:"💼",fa:"کاریابی و پیشنهاد شغل",de:"Arbeitsvermittlung und Stellenangebote"},
  {icon:"🎓",fa:"آموزش حرفه‌ای و دوره زبان",de:"Ausbildung und Sprachkurs"},
  {icon:"📄",fa:"کمک رزومه و مصاحبه",de:"Lebenslauf- und Bewerbungshilfe"},
  {icon:"💶",fa:"کمک‌هزینه زندگی و مسکن",de:"Bürgergeld und Wohnkosten"},
  {icon:"👶",fa:"کمک خانواده و مهدکودک",de:"Familien- und Kinderbetreuungshilfe"},
  {icon:"⚖️",fa:"حق اعتراض به تصمیم جاب‌سنتر",de:"Widerspruchsrecht gegen Jobcenter-Bescheid"}],
 jobs:[
  {icon:"🛡️",fa:"سرپرست امنیت",de:"Sicherheits-Teamleiter",payFa:"حقوق بازی ماهانه ۳٬۲۰۰€",payDe:"3200 € Spielgehalt/Monat"},
  {icon:"🏥",fa:"کمک‌پرستار",de:"Pflegehelfer/in",payFa:"حقوق بازی ماهانه ۲٬۶۰۰€",payDe:"2600 € Spielgehalt/Monat"},
  {icon:"🚚",fa:"راننده تحویل",de:"Lieferfahrer/in",payFa:"حقوق بازی ماهانه ۲٬۸۰۰€",payDe:"2800 € Spielgehalt/Monat"},
  {icon:"🏭",fa:"کنترل کیفیت کارخانه",de:"Qualitätskontrolle Fabrik",payFa:"حقوق بازی ماهانه ۳٬۴۰۰€",payDe:"3400 € Spielgehalt/Monat"}],
 rightsFa:"حقوق تو: قرار با مترجم در صورت نیاز، تصمیم کتبی، مهلت اعتراض، کمک برای آموزش و رفتار محترمانه بدون تبعیض",
 rightsDe:"Deine Rechte: Termin mit Dolmetscher bei Bedarf, schriftlicher Bescheid, Widerspruchsfrist, Ausbildungshilfe und respektvolle Behandlung ohne Diskriminierung"};


/* v131 refugee citizenship registry: granted, rejected, pending, appeal */
var CITIZENSHIP127={
 fa:"ثبت تابعیت پناهندگان شهر طلا",de:"Einbürgerungsregister Goldstadt",
 officeFa:"اداره تابعیت شهرداری شهر طلا؛ شهردار رایان رشیدی، مسئول پرونده خانم وبر",
 officeDe:"Einbürgerungsbehörde Rathaus Goldstadt; Bürgermeister Rayan Rashidi, Sachbearbeiterin Frau Weber",
 criteria:[
  {icon:"🏠",fa:"اقامت قانونی چندساله در آلمان",de:"Mehrjähriger rechtmäßiger Aufenthalt in Deutschland"},
  {icon:"🗣️",fa:"زبان آلمانی کافی",de:"Ausreichende Deutschkenntnisse"},
  {icon:"💼",fa:"کار و تأمین هزینه زندگی",de:"Arbeit und Lebensunterhalt sichern"},
  {icon:"📜",fa:"آزمون زندگی در آلمان و قانون اساسی",de:"Leben-in-Deutschland-Test und Grundgesetz"},
  {icon:"🕊️",fa:"بدون جرم سنگین و احترام به قانون",de:"Keine schweren Straftaten, Gesetz respektieren"}],
 registry:[
  {id:"cit-001",familyFa:"خانواده احمدی",familyDe:"Familie Ahmadi",status:"granted",date:"2026-11-15",
   reasonFa:"زبان B1، کار ثابت، آزمون قبول و اقامت کامل",reasonDe:"B1, feste Arbeit, Test bestanden, Aufenthalt erfüllt"},
  {id:"cit-002",familyFa:"خانواده حسن",familyDe:"Familie Hassan",status:"pending",date:"2026-12-01",
   reasonFa:"مدارک کامل؛ منتظر نتیجه آزمون زبان",reasonDe:"Unterlagen vollständig; Sprachtest-Ergebnis ausstehend"},
  {id:"cit-003",familyFa:"خانواده پترنکو",familyDe:"Familie Petrenko",status:"rejected",date:"2026-10-20",
   reasonFa:"رد موقت: مدرک زبان و سابقه اقامت هنوز کامل نیست؛ حق اعتراض و درخواست دوباره دارد",
   reasonDe:"Vorläufig abgelehnt: Sprache/Aufenthalt noch nicht erfüllt; Widerspruch und neuer Antrag möglich"},
  {id:"cit-004",familyFa:"خانواده دیالو",familyDe:"Familie Diallo",status:"granted",date:"2026-09-10",
   reasonFa:"آموزش حرفه‌ای تمام، کار و زبان کافی",reasonDe:"Ausbildung fertig, Arbeit und Sprache erfüllt"},
  {id:"cit-005",familyFa:"خانواده نگوین",familyDe:"Familie Nguyen",status:"pending",date:"2026-12-10",
   reasonFa:"در حال بررسی درآمد و مدارک خانواده",reasonDe:"Einkommen und Familienunterlagen in Prüfung"},
  {id:"cit-006",familyFa:"خانواده ییلماز",familyDe:"Familie Yilmaz",status:"rejected",date:"2026-08-05",
   reasonFa:"رد موقت: تأمین هزینه زندگی هنوز ثابت نشده؛ مشاوره جاب‌سنتر و حق اعتراض دارد",
   reasonDe:"Vorläufig abgelehnt: Lebensunterhalt noch nicht gesichert; Jobcenter-Beratung und Widerspruch möglich"}],
 rightsFa:"حقوق متقاضی: تصمیم کتبی با دلیل، مهلت اعتراض، مشاوره حقوقی، مترجم در صورت نیاز و رفتار بدون تبعیض؛ رد تابعیت به معنی اخراج خودکار نیست",
 rightsDe:"Rechte: schriftlicher Bescheid mit Begründung, Widerspruchsfrist, Rechtsberatung, Dolmetscher bei Bedarf, keine Diskriminierung; Ablehnung bedeutet keine automatische Abschiebung"};
function citizenshipSummary127(){
 var r=CITIZENSHIP127.registry;
 return {total:r.length,
  granted:r.filter(function(x){return x.status==="granted";}).length,
  rejected:r.filter(function(x){return x.status==="rejected";}).length,
  pending:r.filter(function(x){return x.status==="pending";}).length,
  fa:"ثبت تابعیت: ۲ قبول، ۲ رد موقت با حق اعتراض، ۲ در حال بررسی",
  de:"Einbürgerungsregister: 2 bewilligt, 2 vorläufig abgelehnt mit Widerspruchsrecht, 2 in Prüfung"};}


/* v131 library, museum, post office */
var LIBRARY127={fa:"کتابخانه شهر طلا",de:"Stadtbibliothek Goldstadt",x:44,z:-19.4,
 librarian:{icon:"📚",fa:"گرتا، کتابدار",name:"Greta, Bibliothekarin",roleFa:"امانت کتاب و بخش کودکان",roleDe:"Ausleihe und Kinderbereich"},
 sections:[
  {icon:"📖",fa:"کتاب آلمانی و فارسی",de:"Deutsche und persische Bücher"},
  {icon:"👶",fa:"بخش کودکان و قصه",de:"Kinderbereich und Geschichten"},
  {icon:"🎓",fa:"کتاب درسی و آمادگی IHK",de:"Lernbücher und IHK-Vorbereitung"},
  {icon:"💻",fa:"کامپیوتر و اینترنت رایگان",de:"Computer und kostenloses Internet"},
  {icon:"📰",fa:"روزنامه و مجله",de:"Zeitungen und Zeitschriften"}],
 cardPrice:10,energy:10};
var MUSEUM127={fa:"موزه شهر طلا",de:"Museum Goldstadt",x:83.5,z:17.1,
 curator:{icon:"🏛️",fa:"دکتر لنا وبر، مدیر موزه",name:"Dr. Lena Weber, Museumsleiterin",roleFa:"نمایشگاه تاریخ و هنر شهر طلا",roleDe:"Ausstellung zu Geschichte und Kunst von Goldstadt"},
 exhibits:[
  {icon:"⛏️",fa:"تاریخ معدن و فلز شهر طلا",de:"Bergbau- und Metallgeschichte"},
  {icon:"🎨",fa:"نقاشی‌های هنرمندان شهر",de:"Gemälde der Stadtkünstler"},
  {icon:"🚂",fa:"قطار قدیمی و ایستگاه",de:"Alter Zug und Bahnhof"},
  {icon:"🪙",fa:"سکه‌های طلایی قدیمی",de:"Alte Goldmünzen"},
  {icon:"🌍",fa:"فرهنگ خانواده‌های مهاجر",de:"Kultur der Einwandererfamilien"}],
 ticketPrice:6,energy:12};
var POST127={fa:"اداره پست شهر طلا",de:"Postamt Goldstadt",x:70,z:24.8,
 clerk:{icon:"📮",fa:"آقای بکر، کارمند پست",name:"Herr Becker, Postmitarbeiter",roleFa:"نامه، بسته و تمبر",roleDe:"Briefe, Pakete und Briefmarken"},
 services:[
  {icon:"✉️",fa:"ارسال نامه",de:"Brief senden",price:1,energy:2},
  {icon:"📦",fa:"ارسال بسته کوچک",de:"Kleines Paket senden",price:5,energy:3},
  {icon:"🎟️",fa:"تمبر شهر طلا",de:"Goldstadt-Briefmarke",price:2,energy:2},
  {icon:"📬",fa:"صندوق پستی",de:"Postfach",price:4,energy:2}]};


/* v131 mechanic repair shop */
var MECHANIC127={fa:"تعمیرگاه مکانیکی شهر طلا",de:"Autowerkstatt Goldstadt",x:44,z:-11,
 mechanic:{icon:"🔧",fa:"استاد حسن، مکانیک ارشد",name:"Meister Hassan, Kfz-Meister",
  roleFa:"تعمیر ماشین، ترمز، لاستیک و موتور",roleDe:"Auto, Bremsen, Reifen und Motor reparieren",
  lineFa:"ماشین سالم یعنی خانواده سالم؛ قبل از سفر ترمز و لاستیک را چک کن",
  lineDe:"Sicheres Auto heißt sichere Familie; vor der Fahrt Bremsen und Reifen prüfen"},
 services:[
  {icon:"🛠️",fa:"تعمیر خسارت ماشین",de:"Karosserieschaden reparieren",price:120,energy:5},
  {icon:"🛢️",fa:"تعویض روغن و فیلتر",de:"Öl- und Filterwechsel",price:45,energy:3},
  {icon:"🛞",fa:"لاستیک و بالانس",de:"Reifen und Auswuchten",price:60,energy:3},
  {icon:"🛑",fa:"ترمز و دیسک",de:"Bremsen und Scheiben",price:90,energy:4},
  {icon:"🔋",fa:"باتری و برق ماشین",de:"Batterie und Autoelektrik",price:55,energy:3},
  {icon:"❄️",fa:"کولر ماشین",de:"Auto-Klimaanlage",price:70,energy:3}],
 safetyFa:"قبل از تعمیر قیمت کتبی بگیر، قطعه کهنه را ببین و فاکتور نگه دار؛ ماشین ناامن را نران",
 safetyDe:"Vor Reparatur schriftlichen Preis verlangen, Altteil zeigen lassen, Rechnung aufbewahren; unsicheres Auto nicht fahren"};


/* v131 car and bicycle shops */
var CARSHOP127={fa:"فروشگاه ماشین شهر طلا",de:"Autohaus Goldstadt",x:92,z:-4,
 seller:{icon:"🚗",fa:"آقای وبر، فروشنده ماشین",name:"Herr Weber, Autoverkäufer",roleFa:"ماشین خانوادگی، برقی و تست رانندگی",roleDe:"Familienautos, Elektroautos und Probefahrt"},
 cars:[
  {icon:"🚗",fa:"ماشین خانوادگی طلایی",de:"Goldenes Familienauto",price:8500,energy:20},
  {icon:"⚡",fa:"ماشین برقی شهر طلا",de:"Elektroauto Goldstadt",price:12000,energy:25},
  {icon:"🚙",fa:"شاسی‌بلند امن خانواده",de:"Sicherer Familien-SUV",price:15000,energy:25},
  {icon:"🚐",fa:"ون خانواده و سفر",de:"Familien- und Reisevan",price:13500,energy:22}]};
var BIKESHOP127={fa:"فروشگاه دوچرخه شهر طلا",de:"Fahrradladen Goldstadt",x:47,z:16.5,
 seller:{icon:"🚲",fa:"میا، فروشنده دوچرخه",name:"Mia, Fahrradverkäuferin",roleFa:"دوچرخه شهری، برقی و کلاه ایمنی",roleDe:"Stadtfahrräder, E-Bikes und Helme"},
 bikes:[
  {icon:"🚲",fa:"دوچرخه شهری",de:"Stadtfahrrad",price:350,energy:15},
  {icon:"⚡",fa:"دوچرخه برقی",de:"E-Bike",price:1200,energy:20},
  {icon:"👶",fa:"دوچرخه کودک با کلاه",de:"Kinderfahrrad mit Helm",price:180,energy:10},
  {icon:"⛑️",fa:"کلاه ایمنی دوچرخه",de:"Fahrradhelm",price:35,energy:5}]};

function livingById118(id){for(var i=0;i<LIVING118.length;i++)if(LIVING118[i].id===id)return LIVING118[i];return null;}
function caseProfileText118(){
  var p=COURT118.profile;
  return ["SIMULATION / آموزش — پرونده واقعی نیست · KEINE echte Akte",
   "Fallprofil / پروفایل پرونده: "+p.aktenzeichen,
   "Person (fiktiv): "+p.person,
   "Vorwurf: "+p.vorwurfDe+" · "+p.vorwurfFa,
   "Stand: "+p.standDe+" · "+p.standFa,
   "Beweise: "+p.beweiseDe+" · "+p.beweiseFa,
   "Verlauf / مسیر:"].concat(p.verlauf.map(function(s){return "- "+s;}))
   .concat(["Geldstrafe Beispiel: 30 Tagessätze × 40 € = 1.200 €",
    "Einspruch: 2 Wochen nach Zustellung (§410 StPO)",
    "Nur Training, NEEDS_LEGAL_REVIEW, keine Rechtsberatung."]).join("\n");
}
var RANDOM_EVENTS=[
 {id:"blocked-exit",building:"mall",icon:"🚪",fa:"خروجی اضطراری بسته",de:"Blockierter Notausgang",xp:10,euro:250,
  sFa:"رادیو: جلوی خروجی اضطراری مرکز خرید جعبه گذاشته‌اند.",sDe:"Funk: Kisten blockieren den Notausgang.",
  qFa:"اقدام درست؟",qDe:"Richtige Maßnahme?",
  opts:[["مسیر را امن باز کن، مردم را هدایت، مسئول را خبر و گزارش کن","Weg sicher freimachen, Menschen leiten, Verantwortliche melden, Bericht",1],
        ["صبر کن تا فردا","Bis morgen warten",0],["از شهروند جریمه بگیر","Bürger bestrafen",0]]},
 {id:"drunk",building:"restaurant",icon:"🍺",fa:"فرد مست در رستوران",de:"Betrunkene Person im Restaurant",xp:10,euro:250,
  sFa:"رادیو: فرد مست راه ورودی رستوران را بسته، حمله نمی‌کند.",sDe:"Funk: Betrunkene Person blockiert den Eingang, kein Angriff.",
  qFa:"اقدام حرفه‌ای؟",qDe:"Professionelle Maßnahme?",
  opts:[["فاصله امن، صحبت آرام، مسیر جایگزین، مدیر/پلیس در صورت خطر، گزارش","Abstand, ruhig sprechen, Ersatzweg, Manager/Polizei bei Gefahr, Bericht",1],
        ["او را هل بده","Wegschubsen",0],["دستبند بزن","Handschellen anlegen",0]]},
 {id:"alarm",building:"warehouse",icon:"🚨",fa:"آژیر انبار",de:"Alarmanlage Lager",xp:15,euro:350,
  sFa:"رادیو: آژیر انبار فعال شده؛ در نیمه‌باز است و کسی دیده نمی‌شود.",sDe:"Funk: Lageralarm, Tür halb offen, niemand sichtbar.",
  qFa:"اقدام امن؟",qDe:"Sichere Maßnahme?",
  opts:[["تنها وارد نشو، محدوده را امن کن، مسئول/پلیس، مشاهده و گزارش 5W","Nicht allein hinein, Bereich sichern, Verantwortliche/Polizei, beobachten, 5W-Bericht",1],
        ["تنها داخل برو و بگرد","Allein hinein und durchsuchen",0],["آژیر را خاموش و برو","Alarm aus und gehen",0]]},
 {id:"child",building:"park",icon:"🧒",fa:"کودک تنها در پارک",de:"Kind allein im Park",xp:10,euro:250,
  sFa:"رادیو: کودکی تنها کنار زمین بازی گریه می‌کند.",sDe:"Funk: Ein Kind weint allein am Spielplatz.",
  qFa:"کمک درست؟",qDe:"Richtige Hilfe?",
  opts:[["کنار کودک بمان، آرام‌سازی، مرکز/پلیس، تحویل فقط با بررسی هویت","Beim Kind bleiben, beruhigen, Zentrale/Polizei, Übergabe nur mit Identitätsprüfung",1],
        ["کودک را به اولین بزرگسال بده","Dem ersten Erwachsenen geben",0],["عکس برای شبکه اجتماعی بگیر","Foto für Social Media",0]]},
 {id:"accident",building:"gas",icon:"🚗",fa:"تصادف کوچک پمپ بنزین",de:"Kleiner Unfall an der Tankstelle",xp:15,euro:350,
  sFa:"رادیو: دو ماشین در پمپ بنزین برخورد کرده‌اند؛ کسی آسیب جدی ندیده، سوخت روی زمین است.",
  sDe:"Funk: Zwei Autos an der Tankstelle kollidiert; Kraftstoff auf dem Boden.",
  qFa:"اولین اقدام؟",qDe:"Erster Schritt?",
  opts:[["محدوده را امن کن، موتورها خاموش، مردم دور، 112/پلیس در صورت خطر، گزارش","Bereich sichern, Motoren aus, Menschen weg, 112/Polizei bei Gefahr, Bericht",1],
        ["ماشین‌ها را هل بده و برو","Autos wegschieben und gehen",0],["نزدیک سوخت سیگار بکش","Neben Kraftstoff rauchen",0]]},
 {id:"suspicious",building:"bus",icon:"🎒",fa:"کیف بی‌صاحب ایستگاه",de:"Herrenlose Tasche am Bahnhof",xp:15,euro:350,
  sFa:"رادیو: کیف بی‌صاحب در ایستگاه اتوبوس؛ صاحبش معلوم نیست.",sDe:"Funk: Herrenlose Tasche am Busbahnhof.",
  qFa:"اقدام امن؟",qDe:"Sichere Maßnahme?",
  opts:[["دست نزن، فاصله و تخلیه محدوده، پلیس 110، مشاهده از دور","Nicht anfassen, Abstand und Bereich räumen, Polizei 110, aus der Ferne beobachten",1],
        ["کیف را باز کن","Tasche öffnen",0],["کیف را جابه‌جا کن","Tasche bewegen",0]]}];
function randomEventFor(seed){
  var s=Math.abs(Math.round(finiteOr(seed,1)));
  return RANDOM_EVENTS[s%RANDOM_EVENTS.length];
}
var RADIO_LINES=[
 {fa:"دیسپچ: گشت مرکز شهر عادی است؛ خروجی‌های اضطراری را چک کنید.",de:"Leitstelle: Innenstadt-Streife normal; Notausgänge prüfen."},
 {fa:"دیسپچ: تیم امنیت، با شهروندان دوستانه و حرفه‌ای باشید؛ شهرت شما مهم است.",de:"Leitstelle: Freundlich und professionell bleiben; euer Ruf zählt."},
 {fa:"دیسپچ: ترافیک میدان مرکزی سنگین است؛ مسیر جایگزین از خیابان شمالی.",de:"Leitstelle: Verkehr am Zentralplatz dicht; Ausweichroute Nordstraße."},
 {fa:"هم‌تیمی الیاس: من دفتر امنیت را پوشش می‌دهم، شما شهر را گشت بزنید.",de:"Teamkollege Elias: Ich decke die Zentrale, ihr streift durch die Stadt."},
 {fa:"دیسپچ: یادآوری §127 — فقط جرم تازه + فرار یا هویت نامعلوم، متناسب و تحویل سریع به پلیس.",de:"Leitstelle: §127 nur frische Tat + Flucht/unbekannte Identität, verhältnismäßig, schnelle Übergabe."}];
function radioLine(idx){
  var i=((idx||0)%RADIO_LINES.length+RADIO_LINES.length)%RADIO_LINES.length;
  return RADIO_LINES[i];
}


/* =====================================================================
   PRIORITY SYSTEMS (before any further 3D upgrade):
   radio teammate HUD · mission tablet · security contracts ·
   server scoring with idempotency.
   Scoring integrity rule: the client NEVER invents a server score.
   Every scored action is first written to a persistent outbox with a
   stable client_attempt_id (idempotency key). Retries reuse the SAME
   key, so the server (submit_city_mission_v1, unique user+key) can
   replay safely without double XP/money. Local anti-farm rewards stay
   separate and are applied at most once per kind+ref+day.
   ===================================================================== */
var TEAMMATES=[
 {id:"partner",fa:"همراه افسر",de:"Partnerin",roleFa:"هم‌تیمی همیشه کنار تو",roleDe:"Immer an deiner Seite",channel:"CH-1"},
 {id:"elias",fa:"الیاس · دفتر امنیت",de:"Elias · Sicherheitszentrale",roleFa:"دیسپچ و پوشش دفتر",roleDe:"Leitstelle und Büro",channel:"CH-1"},
 {id:"julia",fa:"یولیا · پلیس محلی",de:"Julia · Stadtpolizei",roleFa:"ارتباط پلیس شهر",roleDe:"Polizeiverbindung",channel:"CH-2"}];
function radioStatus(ctx){
  ctx=ctx||{};
  return {channel:ctx.wanted>0?"CH-2 · پلیس":"CH-1 · تیم",
    partnerFa:ctx.driving?"سرنشین ماشین، کنارت":(ctx.sitting?"کنارت نشسته":"کنارت در گشت"),
    partnerDe:ctx.driving?"Beifahrerin, neben dir":(ctx.sitting?"Sitzt neben dir":"Auf Streife neben dir"),
    teammateFa:ctx.wanted>0?"یولیا: پلیس در راه است؛ آرام تسلیم شو.":"الیاس: دفتر را پوشش می‌دهم؛ موقعیتت را گزارش کن.",
    teammateDe:ctx.wanted>0?"Julia: Polizei unterwegs; ruhig ergeben.":"Elias: Ich decke die Zentrale; melde deine Position.",
    districtFa:ctx.districtFa||"شهر",districtDe:ctx.districtDe||"Stadt"};
}
var SECURITY_CONTRACTS=[
 {id:"retail-patrol",client:"mall",fa:"قرارداد گشت مرکز خرید",de:"Vertrag Einkaufszentrum-Streife",
  typeFa:"گشت خرده‌فروشی",typeDe:"Einzelhandel-Streife",pay:900,repNeed:0,
  objectives:[{kind:"visit",ref:"mall",fa:"حضور در مرکز خرید"},{kind:"visit",ref:"supermarket",fa:"بازرسی سوپرمارکت"},{kind:"mission",ref:"aggressive",fa:"مأموریت مشتری پرخاشگر"}]},
 {id:"hospital-security",client:"hospital",fa:"قرارداد امنیت بیمارستان",de:"Vertrag Krankenhaussicherheit",
  typeFa:"امنیت بیمارستان",typeDe:"Krankenhaus",pay:1200,repNeed:10,
  objectives:[{kind:"visit",ref:"hospital",fa:"حضور در بیمارستان"},{kind:"mission",ref:"medical",fa:"مأموریت اورژانس پزشکی"},{kind:"visit",ref:"cafe",fa:"گشت کافه و ورودی"}]},
 {id:"logistics-guard",client:"warehouse",fa:"قرارداد نگهبانی انبار و لجستیک",de:"Vertrag Lager- und Logistikschutz",
  typeFa:"انبار/لجستیک",typeDe:"Lager/Logistik",pay:1400,repNeed:20,
  objectives:[{kind:"visit",ref:"warehouse",fa:"بازرسی انبار"},{kind:"mission",ref:"unauthorized",fa:"مأموریت ورود غیرمجاز"},{kind:"visit",ref:"logistics",fa:"گشت مرکز لجستیک"}]},
 {id:"city-event",client:"plaza",fa:"قرارداد امنیت جشن شهر",de:"Vertrag Stadtfest-Sicherheit",
  typeFa:"رویداد شهری",typeDe:"Stadtveranstaltung",pay:1600,repNeed:30,
  objectives:[{kind:"visit",ref:"plaza",fa:"حضور در میدان"},{kind:"mission",ref:"lost-child",fa:"مأموریت کودک گمشده"},{kind:"visit",ref:"bus",fa:"بازرسی ایستگاه اتوبوس"}]},
 {id:"transport-patrol",client:"bus",fa:"قرارداد گشت حمل‌ونقل",de:"Vertrag Verkehrsstreife",
  typeFa:"حمل‌ونقل",typeDe:"Verkehr",pay:1100,repNeed:5,
  objectives:[{kind:"visit",ref:"bus",fa:"حضور در ایستگاه اتوبوس"},{kind:"mission",ref:"package",fa:"مأموریت بسته مشکوک"},{kind:"visit",ref:"gas",fa:"گشت پمپ بنزین"}]}];
function contractById(id){for(var i=0;i<SECURITY_CONTRACTS.length;i++)if(SECURITY_CONTRACTS[i].id===id)return SECURITY_CONTRACTS[i];return null;}
function contractProgress(contract,state){
  state=state||{};var visits=state.visits||{},done=state.done||{};
  var list=(contract?contract.objectives:[]).map(function(o){
    return {kind:o.kind,ref:o.ref,fa:o.fa,
      done:o.kind==="visit"?!!visits[o.ref]:!!done[o.ref]};});
  var n=list.filter(function(o){return o.done;}).length;
  return {objectives:list,doneCount:n,total:list.length,
    complete:list.length>0&&n===list.length,
    percent:list.length?Math.round(n/list.length*100):0};
}
/* Idempotency: stable attempt id + outbox dedupe + retry backoff. */
function makeAttemptId(rand){
  var r=typeof rand==="function"?rand:Math.random;
  function hex(n){var s="";for(var i=0;i<n;i++)s+="0123456789abcdef"[Math.floor(r()*16)];return s;}
  return hex(8)+"-"+hex(4)+"-4"+hex(3)+"-"+("89ab"[Math.floor(r()*4)])+hex(3)+"-"+hex(12);
}
function submissionKey(sub){return sub.kind+":"+sub.refId+":"+sub.day;}
function enqueueSubmission(outbox,sub){
  outbox=Array.isArray(outbox)?outbox.slice():[];
  if(!sub||!sub.client_attempt_id||!sub.kind||!sub.refId)
    return {outbox:outbox,added:false,reason:"invalid"};
  for(var i=0;i<outbox.length;i++){
    if(outbox[i].client_attempt_id===sub.client_attempt_id)
      return {outbox:outbox,added:false,reason:"same-idempotency-key",existing:outbox[i]};
    if(submissionKey(outbox[i])===submissionKey(sub))
      return {outbox:outbox,added:false,reason:"already-scored-today",existing:outbox[i]};
  }
  var entry={client_attempt_id:sub.client_attempt_id,kind:sub.kind,refId:sub.refId,
    day:sub.day||"",xp:Math.max(0,Math.round(finiteOr(sub.xp,0))),
    euro:Math.max(0,Math.round(finiteOr(sub.euro,0))),
    correct:sub.correct!==false,at:sub.at||0,status:"pending",attempts:0,nextRetryAt:0};
  outbox.push(entry);
  return {outbox:outbox,added:true,entry:entry};
}
function retryDelayMs(attempts){
  return Math.min(300000,1000*Math.pow(2,Math.max(0,attempts||0))); /* 1s..5min cap */
}
function applyServerAck(outbox,clientAttemptId,ack){
  outbox=(Array.isArray(outbox)?outbox:[]).map(function(e){
    if(e.client_attempt_id!==clientAttemptId)return e;
    var c=Object.assign({},e);
    if(ack&&ack.ok){c.status="acked";c.idempotentReplay=!!ack.idempotent_replay;
      c.serverXp=finiteOr(ack.xp,c.xp);c.serverEuro=finiteOr(ack.euro,c.euro);}
    else{c.attempts=(c.attempts||0)+1;c.status="pending";
      c.nextRetryAt=(ack&&ack.now||0)+retryDelayMs(c.attempts);
      c.lastError=ack&&ack.error?String(ack.error):"network";}
    return c;
  });
  return outbox;
}
function outboxSummary(outbox){
  var s={total:0,pending:0,acked:0,replayed:0};
  (outbox||[]).forEach(function(e){s.total++;
    if(e.status==="acked"){s.acked++;if(e.idempotentReplay)s.replayed++;}
    else s.pending++;});
  return s;
}

var CITY_MODULES={
  map:{districts:CITY_DISTRICTS,roads:CITY_ROADS,intersections:CITY_INTERSECTIONS,districtAt:districtAt},
  buildings:{registry:CITY_BUILDINGS,byId:buildingById,door:buildingDoor,colliders:cityColliders,
    glbRegistry:BUILDING_GLB_REGISTRY,glbAudit:BUILDING_GLB_AUDIT,
    glb:BuildingsV115},
  npc:{states:NPC_STATES,routes:NPC_ROUTES,step:npcStep,line:npcLine,roster:CITIZEN_ROSTER,routine:citizenRoutine,dialogue:citizenDialogue,react:citizenReact,remember:citizenRemember,lod:lodLevel},
  traffic:{routes:TRAFFIC_ROUTES,step:trafficStep,light:trafficLightState},
  radio:{teammates:TEAMMATES,status:radioStatus,lines:RADIO_LINES,line:radioLine},
  tablet:{contracts:SECURITY_CONTRACTS},
  contracts:{registry:SECURITY_CONTRACTS,byId:contractById,progress:contractProgress},
  scoring:{enqueue:enqueueSubmission,ack:applyServerAck,summary:outboxSummary,makeAttemptId:makeAttemptId},
  missions:{registry:CITY_MISSIONS,byId:missionById,location:missionLocation},
  navigation:{project:mapProject},
  weather:{weathers:WEATHERS,state:envState,clock:clockText},
  glb:{models:GLB_MODELS,fallback:"procedural",
    buildings:BUILDING_GLB_REGISTRY,buildingAudit:BUILDING_GLB_AUDIT,
    buildingSystem:BuildingsV115},
  career:{ranks:CAREER_RANKS,state:careerState},
  story:{chapters:STORY_CHAPTERS,state:storyState},
  reputation:{state:reputationState,step:reputationStep},
  economy:{state:economyState},
  events:{registry:RANDOM_EVENTS,forSeed:randomEventFor}};
/* New enterable/mission buildings become ACT points (door outside +
   exit point just inside). Existing interacts are untouched. */
CITY_BUILDINGS.forEach(function(b){
  if(b.existing)return;
  var d=buildingDoor(b);
  INTERACTS.push({id:"city-"+b.id,fa:b.fa+(b.enterable?" · با هم وارد شوید":" · اطلاعات و مأموریت"),
    de:b.de+(b.enterable?" · Zusammen hineingehen":" · Info und Mission"),x:d.x,z:d.z,r:2.1});
  if(b.enterable)INTERACTS.push({id:"city-exit-"+b.id,fa:"خروج از "+b.fa,de:"Ausgang "+b.de,
    x:b.x,z:b.z+b.d/2-1.0,r:1.7});
});

/* v107 Fachkraft academy: attend class together, officer answers, earns XP/money */
var ACADEMY_CLASSES={
 "class-recht":{domain:"recht",fa:"کلاس Recht",de:"Klasse Recht",
  lessonFa:"§32 دفاع مشروع فقط در برابر حمله فعلی و غیرقانونی است؛ §127 دستگیری موقت فقط با شرایط قانونی و تحویل سریع به پلیس.",
  lessonDe:"§32 Notwehr nur bei gegenwärtigem rechtswidrigem Angriff; §127 nur unter gesetzlichen Voraussetzungen, dann Polizei.",
  qFa:"مشتری عصبانی فحش می‌دهد ولی حمله نمی‌کند. اقدام درست چیست؟",
  qDe:"Ein Kunde schimpft, greift aber nicht an. Was ist richtig?",
  opts:[["فاصله امن، آرام‌سازی، گزارش و در صورت خطر پلیس","Abstand, deeskalieren, melden, bei Gefahr Polizei",1],
        ["مشت بزن چون بی‌احترامی کرده","Zuschlagen wegen Beleidigung",0],
        ["او را حبس کن تا آرام شود","Einsperren, bis er ruhig ist",0]]},
 "class-verhalten":{domain:"verhalten",fa:"کلاس Verhalten",de:"Klasse Verhalten",
  lessonFa:"اول خطر را ببین، فاصله امن بگیر، آرام و محترمانه صحبت کن، کمک بخواه و همه‌چیز را مستند کن.",
  lessonDe:"Gefahr erkennen, Abstand halten, ruhig sprechen, Hilfe holen und dokumentieren.",
  qFa:"در ورودی، فرد مست راه را بسته است. اولین کار حرفه‌ای چیست؟",
  qDe:"Eine betrunkene Person blockiert den Eingang. Erster professioneller Schritt?",
  opts:[["فاصله امن، صحبت آرام، مسیر جایگزین و اطلاع به مسئول","Abstand, ruhig sprechen, Ersatzweg, Verantwortliche informieren",1],
        ["او را هل بده تا کنار برود","Wegschubsen",0],
        ["نادیده بگیر و محل را ترک کن","Ignorieren und weggehen",0]]},
 "class-konzept":{domain:"konzept",fa:"کلاس Konzept/WiSo/Kunde",de:"Klasse Konzept/WiSo/Kunde",
  lessonFa:"مفهوم امنیت: اطلاعات جمع کن، خطر را تحلیل کن، هدف حفاظت را مشخص کن، اقدام و هزینه را پیشنهاد بده.",
  lessonDe:"Sicherheitskonzept: Informationen, Risikoanalyse, Schutzziel, Maßnahmen und Kosten.",
  qFa:"ترتیب درست ساخت مفهوم امنیت کدام است؟",
  qDe:"Welche Reihenfolge ist richtig?",
  opts:[["اطلاعات ← تحلیل خطر ← هدف حفاظت ← اقدام و هزینه","Informationen → Risikoanalyse → Schutzziel → Maßnahmen/Kosten",1],
        ["قیمت ← فروش ← بعداً فکر کردن","Preis → Verkauf → später nachdenken",0],
        ["فقط دوربین بخر، بقیه مهم نیست","Nur Kameras kaufen",0]]}
};

/* v107 citizen Fachkraft training: officer + girlfriend together run
   realistic town scenarios with citizens. Persian under German dialogue,
   two decisions each, wrong = explanation + retry, no XP deduction.
   Temporary detention/handcuffs only under §127 StPO legal conditions. */
var CITIZEN_SCENARIOS={
 "citizen-deescalation":{domain:"verhalten",icon:"🕊️",fa:"تنش‌زدایی با شهروند عصبانی",de:"Deeskalation mit aufgebrachtem Bürger",xp:15,euro:300,steps:[
  {citizenFa:"شهروند: «چرا راه را بستید؟ من عجله دارم!» صدایش بلند است ولی حمله نمی‌کند.",citizenDe:"Bürger: Warum ist der Weg versperrt? Ich habe es eilig! Laut, aber kein Angriff.",
   qFa:"افسر و همراهت کنار هم هستید. اولین اقدام حرفه‌ای چیست؟",qDe:"Erster professioneller Schritt?",
   companionFa:"همراه: «من کنارت هستم؛ آرام، فاصله امن و گوش بده.»",companionDe:"Partnerin: Ich bin neben dir; ruhig, Abstand, zuhören.",
   opts:[["فاصله امن، معرفی آرام، گوش دادن و توضیح مسیر جایگزین","Abstand, ruhig vorstellen, zuhören, Ersatzweg erklären",1,"درست است: اول خطر و تنش را کم کن.","Richtig: Gefahr und Spannung senken."],
         ["با صدای بلندتر جواب بده تا ساکت شود","Lauter antworten, damit er still wird",0,"صدای بلند تنش را بیشتر می‌کند.","Lautstärke erhöht die Spannung."],
         ["دستبند بزن چون بی‌احترامی کرده است","Handschellen wegen Unhöflichkeit",0,"بدون جرم تازه و شرایط §127، بازداشت و دستبند مجاز نیست.","Ohne frische Straftat und §127-Voraussetzungen keine Festnahme."]]},
  {citizenFa:"شهروند آرام‌تر شده و مسیر جایگزین را می‌پرسد.",citizenDe:"Der Bürger ist ruhiger und fragt nach dem Ersatzweg.",
   qFa:"پایان حرفه‌ای صحنه چیست؟",qDe:"Professioneller Abschluss?",
   companionFa:"همراه: «حالا راه را نشان بده و گزارش را کامل کن.»",companionDe:"Partnerin: Weg zeigen und Bericht vervollständigen.",
   opts:[["راه را نشان بده، تشکر کن، حادثه را مستند و گزارش کن","Weg zeigen, danken, dokumentieren und melden",1,"عالی: کمک، احترام و مستندسازی.","Sehr gut: Hilfe, Respekt, Dokumentation."],
         ["بدون گزارش محل را ترک کن","Ohne Bericht gehen",0,"گزارش برای ادامه شیفت و مسئول لازم است.","Der Bericht ist für Schicht und Verantwortliche nötig."],
         ["او را تهدید کن که دیگر برنگردد","Drohen, nicht wiederzukommen",0,"تهدید رفتار حرفه‌ای نیست.","Drohungen sind unprofessionell."]]}]},
 "citizen-hausrecht":{domain:"recht",icon:"🏠",fa:"Hausrecht در ورودی مرکز خرید",de:"Hausrecht am Eingang",xp:15,euro:300,steps:[
  {citizenFa:"فردی بدون اجازه وارد بخش کارکنان شده و می‌گوید: «من فقط نگاه می‌کنم.»",citizenDe:"Eine Person betritt ohne Erlaubnis den Personalbereich.",
   qFa:"بر اساس Hausrecht چه می‌کنی؟",qDe:"Was tun nach Hausrecht?",
   companionFa:"همراه: «مودبانه بگو این بخش عمومی نیست.»",companionDe:"Partnerin: Höflich sagen, dass der Bereich nicht öffentlich ist.",
   opts:[["مودبانه توضیح بده، خروج را بخواه و مسیر عمومی را نشان بده","Höflich erklären, Herausgehen verlangen, öffentlichen Weg zeigen",1,"درست: Hausrecht یعنی صاحب/نماینده می‌تواند ورود و ماندن را تنظیم کند.","Richtig: Hausrecht regelt Zutritt und Aufenthalt."],
         ["کیف او را به زور بگرد","Tasche gewaltsam durchsuchen",0,"جست‌وجوی اجباری حق نگهبان نیست.","Gewaltsame Durchsuchung ist nicht erlaubt."],
         ["او را در اتاق حبس کن","In einem Raum einsperren",0,"حبس کردن می‌تواند Freiheitsberaubung باشد.","Einsperren kann Freiheitsberaubung sein."]]},
  {citizenFa:"فرد از خروج خودداری می‌کند ولی حمله نمی‌کند.",citizenDe:"Die Person weigert sich zu gehen, greift aber nicht an.",
   qFa:"گام بعدی متناسب چیست؟",qDe:"Nächster verhältnismäßiger Schritt?",
   companionFa:"همراه: «مسئول و در صورت نیاز پلیس؛ زور اضافی نه.»",companionDe:"Partnerin: Verantwortliche und nötigenfalls Polizei; keine übermäßige Gewalt.",
   opts:[["فاصله امن، اطلاع به مسئول/پلیس، مشاهده و مستندسازی","Abstand, Verantwortliche/Polizei informieren, beobachten, dokumentieren",1,"درست: تناسب و کمک رسمی.","Richtig: Verhältnismäßigkeit und offizielle Hilfe."],
         ["با مشت او را بیرون کن","Mit Faustschlägen hinauswerfen",0,"بدون حمله فعلی، مشت دفاع مشروع نیست.","Ohne gegenwärtigen Angriff keine Notwehr."],
         ["دستبند بزن تا درس بگیرد","Handschellen als Strafe",0,"دستبند مجازات نیست و شرایط §127 اینجا کامل نیست.","Handschellen sind keine Strafe; §127 fehlt."]]}]},
 "citizen-theft":{domain:"recht",icon:"🛑",fa:"سرقت تازه، بازداشت موقت و دستبند §127",de:"Frischer Diebstahl, §127 und Handschellen",xp:20,euro:400,steps:[
  {citizenFa:"خودت دیدی فردی کالای فروشگاه را برداشت، از صندوق گذشت و در حال فرار است؛ هویتش معلوم نیست.",citizenDe:"Du hast den Diebstahl selbst gesehen; die Person flieht, Identität unbekannt.",
   qFa:"کدام شرایط §127 StPO برای بازداشت موقت وجود دارد؟",qDe:"Welche §127-Voraussetzungen liegen vor?",
   companionFa:"همراه: «اول شرایط قانونی را چک کن؛ من پلیس را خبر می‌کنم.»",companionDe:"Partnerin: Erst Voraussetzungen prüfen; ich rufe die Polizei.",
   opts:[["جرم تازه در حین/بلافاصله بعد از عمل + فرار یا نامعلوم بودن هویت","Frische Tat + Flucht oder unbekannte Identität",1,"درست: هر دو بخش مهم §127 وجود دارد.","Richtig: frische Tat plus Flucht/unbekannte Identität."],
         ["فقط مشکوک بودن کافی است","Bloßer Verdacht genügt",0,"ظن تنها برای بازداشت موقت کافی نیست.","Bloßer Verdacht genügt nicht."],
         ["هر کسی که عصبانی است را می‌شود بازداشت کرد","Jeden Aufgebrachten festhalten",0,"عصبانیت به‌تنهایی مجوز بازداشت نیست.","Aufregung allein erlaubt keine Festnahme."]]},
  {citizenFa:"فرد مقاومت می‌کند و می‌خواهد فرار کند؛ خطر آسیب به مردم هم هست.",citizenDe:"Die Person widersetzt sich und will fliehen; Gefahr für andere besteht.",
   qFa:"استفاده از دستبند چه زمانی درست است؟",qDe:"Wann sind Handschellen richtig?",
   companionFa:"همراه: «فقط متناسب، برای جلوگیری از فرار/خطر، و پلیس فوری.»",companionDe:"Partnerin: Nur verhältnismäßig gegen Flucht/Gefahr, Polizei sofort.",
   opts:[["فقط متناسب و لازم برای جلوگیری از فرار/خطر، تماس فوری با پلیس و تحویل او","Nur nötig und verhältnismäßig, Polizei sofort rufen und übergeben",1,"درست: دستبند وسیله تأمین است، نه مجازات؛ کمترین زور لازم و تحویل سریع به پلیس.","Richtig: Sicherung, keine Strafe; mildestes Mittel, schnelle Übergabe."],
         ["برای تنبیه و ترساندن او دستبند بزن","Als Strafe und Abschreckung",0,"تنبیه با دستبند غیرقانونی و غیرحرفه‌ای است.","Bestrafung mit Handschellen ist rechtswidrig."],
         ["او را ساعت‌ها نگه دار و بعداً پلیس را خبر کن","Stunden festhalten, Polizei später",0,"بازداشت موقت باید کوتاه و تحویل به پلیس فوری باشد.","Nur kurz festhalten, Polizei unverzüglich."]]}]},
 "citizen-lost-child":{domain:"verhalten",icon:"🧒",fa:"کودک گمشده در شهر",de:"Verlorenes Kind in der Stadt",xp:15,euro:300,steps:[
  {citizenFa:"مادر مضطرب: «دخترم را گم کرده‌ام، پیراهن قرمز پوشیده!»",citizenDe:"Mutter: Ich habe meine Tochter verloren, rotes Kleid!",
   qFa:"اولین اقدام تو و همراهت چیست؟",qDe:"Erster Schritt von euch beiden?",
   companionFa:"همراه: «من کنار مادر می‌مانم، تو مشخصات و آخرین محل را بگیر.»",companionDe:"Partnerin: Ich bleibe bei der Mutter, du nimmst Beschreibung und letzten Ort auf.",
   opts:[["آرام‌سازی، مشخصات دقیق، آخرین محل، اطلاع به مرکز/پلیس و جست‌وجوی هماهنگ","Beruhigen, Beschreibung, letzter Ort, Zentrale/Polizei, koordinierte Suche",1,"درست: اطلاعات دقیق و هماهنگی سریع.","Richtig: genaue Infos und schnelle Koordination."],
         ["به مادر بگو خودش دنبال کودک بگردد","Mutter allein suchen lassen",0,"کمک حرفه‌ای و هماهنگی وظیفه توست.","Professionelle Hilfe ist deine Aufgabe."],
         ["بدون مشخصات در شهر بدو","Ohne Beschreibung loslaufen",0,"جست‌وجوی بدون اطلاعات وقت را تلف می‌کند.","Suche ohne Infos verschwendet Zeit."]]},
  {citizenFa:"کودک کنار سوپرمارکت پیدا شد و گریه می‌کند.",citizenDe:"Das Kind wurde am Supermarkt gefunden und weint.",
   qFa:"تحویل امن کودک چگونه است؟",qDe:"Sichere Übergabe?",
   companionFa:"همراه: «کنار کودک می‌مانیم تا هویت والدین مطمئن شود.»",companionDe:"Partnerin: Beim Kind bleiben, bis die Eltern sicher feststehen.",
   opts:[["کنار کودک بمان، هویت والدین/مسئول را بررسی کن، تحویل و گزارش را ثبت کن","Beim Kind bleiben, Identität prüfen, Übergabe und Bericht dokumentieren",1,"عالی: امنیت کودک و تحویل مطمئن.","Sehr gut: Kindessicherheit und sichere Übergabe."],
         ["کودک را به اولین فرد بزرگسال بده","Dem ersten Erwachsenen geben",0,"هویت گیرنده باید بررسی شود.","Identität muss geprüft werden."],
         ["از کودک برای شبکه اجتماعی عکس بگیر","Foto für Social Media machen",0,"حریم خصوصی کودک مهم است.","Privatsphäre des Kindes beachten."]]}]},
 "citizen-emergency-exit":{domain:"konzept",icon:"🚪",fa:"خروجی اضطراری بسته",de:"Blockierter Notausgang",xp:15,euro:300,steps:[
  {citizenFa:"شهروند: «جلوی خروجی اضطراری جعبه گذاشته‌اند!»",citizenDe:"Bürger: Kisten blockieren den Notausgang!",
   qFa:"اقدام فوری چیست؟",qDe:"Sofortmaßnahme?",
   companionFa:"همراه: «من مردم را راهنمایی می‌کنم، تو خطر را گزارش و مسیر را باز کن.»",companionDe:"Partnerin: Ich leite Menschen, du meldest und räumst den Weg frei.",
   opts:[["خطر را ارزیابی کن، مسیر را امن باز کن/کمک بخواه، مردم را هدایت و گزارش کن","Gefahr prüfen, Weg sicher freimachen/Hilfe holen, Menschen leiten, melden",1,"درست: خروجی اضطراری همیشه باید آزاد باشد.","Richtig: Notausgang immer frei halten."],
         ["جعبه‌ها را تنها و با عجله پرت کن","Kisten allein hastig werfen",0,"ایمنی خودت و مردم اول است.","Eigene und fremde Sicherheit zuerst."],
         ["صبر کن تا فردا مسئول بیاید","Bis morgen warten",0,"خطر فوری را نمی‌شود به فردا انداخت.","Akute Gefahr nicht verschieben."]]},
  {citizenFa:"مسیر باز شد ولی جعبه‌ها هنوز کنار در هستند.",citizenDe:"Der Weg ist frei, Kisten stehen noch daneben.",
   qFa:"پایان کار چیست؟",qDe:"Abschluss?",
   companionFa:"همراه: «دوباره چک کن و عکس/گزارش برای مسئول بفرست.»",companionDe:"Partnerin: Erneut prüfen und Bericht senden.",
   opts:[["بازرسی نهایی، انتقال جعبه به محل امن، مستندسازی و اطلاع به مسئول","Endkontrolle, Kisten sicher lagern, dokumentieren, Verantwortliche informieren",1,"درست: رفع خطر + جلوگیری از تکرار.","Richtig: Gefahr beseitigen und Wiederholung verhindern."],
         ["فقط در را ببند تا دیده نشود","Tür schließen, damit man es nicht sieht",0,"پنهان کردن خطر، رفع خطر نیست.","Gefahr verstecken ist keine Beseitigung."],
         ["از شهروند جریمه بگیر","Bürger bestrafen",0,"جریمه وظیفه نگهبان نیست.","Strafen sind nicht Aufgabe der Sicherheit."]]}]},
 "citizen-first-aid":{domain:"verhalten",icon:"⛑️",fa:"کمک‌های اولیه به شهروند",de:"Erste Hilfe für Bürger",xp:15,euro:300,steps:[
  {citizenFa:"شهروندی زمین خورده، هوشیار است و از درد پا می‌گوید.",citizenDe:"Ein Bürger ist gestürzt, wach und hat Beinschmerzen.",
   qFa:"ترتیب درست کمک چیست؟",qDe:"Richtige Reihenfolge?",
   companionFa:"همراه: «من 112 را می‌گیرم و مردم را عقب نگه می‌دارم.»",companionDe:"Partnerin: Ich rufe 112 und halte Abstand für Helfer frei.",
   opts:[["ایمنی خودت و محل، بررسی هوشیاری/تنفس، تماس 112، کمک متناسب و آرام‌سازی","Eigenschutz, Bewusstsein/Atmung prüfen, 112, passende Hilfe, beruhigen",1,"درست: Eigenschutz، بررسی، 112 و مراقبت تا رسیدن کمک.","Richtig: Eigenschutz, prüfen, 112, betreuen."],
         ["او را فوراً بلند کن و راه ببر","Sofort aufstehen und laufen lassen",0,"حرکت دادن بدون بررسی می‌تواند آسیب را بدتر کند.","Bewegen ohne Prüfung kann schaden."],
         ["عکس بگیر و بعد کمک کن","Erst Foto, dann Hilfe",0,"کمک فوری قبل از عکس است.","Hilfe vor Foto."]]},
  {citizenFa:"آمبولانس رسید و پزشک شرح حادثه را می‌خواهد.",citizenDe:"Der Rettungsdienst ist da und fragt nach dem Hergang.",
   qFa:"تحویل حرفه‌ای چگونه است؟",qDe:"Professionelle Übergabe?",
   companionFa:"همراه: «زمان، علائم و اقدام‌های ما را دقیق بگو.»",companionDe:"Partnerin: Zeit, Symptome und unsere Maßnahmen genau nennen.",
   opts:[["زمان، وضعیت، علائم، اقدام‌ها و شاهدان را کوتاه و دقیق تحویل بده و گزارش بنویس","Zeit, Zustand, Symptome, Maßnahmen und Zeugen übergeben, Bericht schreiben",1,"عالی: تحویل دقیق و مستندسازی.","Sehr gut: genaue Übergabe und Dokumentation."],
         ["بگو چیزی مهمی نبود و برو","Sagen, es war nichts, und gehen",0,"اطلاعات پزشکی و حادثه مهم است.","Medizinische Infos sind wichtig."],
         ["تشخیص قطعی پزشکی بده","Sichere Diagnose stellen",0,"تشخیص وظیفه پزشک است، نه نگهبان.","Diagnose ist Arztsache."]]}]}
};
var BOUNDS={apartment:APT107.bounds,city:{minX:CITY_BOUNDS.minX,maxX:CITY_BOUNDS.maxX,minZ:CITY_BOUNDS.minZ,maxZ:CITY_BOUNDS.maxZ},academy:{minX:99.8,maxX:112.2,minZ:-4.6,maxZ:5.8},prison:{minX:116.6,maxX:123.4,minZ:-4.4,maxZ:3.35},hbf:{minX:131.2,maxX:148.8,minZ:-5.6,maxZ:5.6},train:{minX:155.6,maxX:174.4,minZ:-2.1,maxZ:2.1},polizei:{minX:176.6,maxX:193.4,minZ:-5.6,maxZ:5.6},gericht:{minX:196.6,maxX:213.4,minZ:-5.6,maxZ:5.6} /* v118 Hbf platforms + train interior */ /* v112 walk inside, behind bars z=3.8 */};
/* Pure movement physics (unit-testable without a browser).
   v107 urgent visibility fix: a corrupt/NaN y, vy, dt, heading or camera
   yaw must never leave the officer below the floor, invisible with only
   a shadow, or stuck in Fallen. Every frame is sanitised, gravity is
   clamped, airborne time is capped and the character auto-recovers to
   the floor (y=0, grounded) whenever anything is impossible. */
var SPAWN={apartment:{x:0,z:1.5,heading:Math.PI},city:{x:60,z:4.6,heading:Math.PI},academy:{x:106,z:4.6,heading:Math.PI},prison:{x:120,z:1.2,heading:Math.PI},hbf:{x:140,z:4.6,heading:Math.PI},train:{x:165,z:0,heading:Math.PI/2},polizei:{x:185,z:4.6,heading:Math.PI},gericht:{x:205,z:4.6,heading:Math.PI}};
function finiteOr(v,fallback){v=parseFloat(v);return isFinite(v)?v:fallback;}
function recoverPlayer(s,forceFloor){
  if(!BOUNDS[s.zone])s.zone="apartment";
  var b=BOUNDS[s.zone],sp=SPAWN[s.zone];
  if(!isFinite(s.x)||!isFinite(s.z)){s.x=sp.x;s.z=sp.z;}
  s.x=Math.max(b.minX,Math.min(b.maxX,s.x));
  s.z=Math.max(b.minZ,Math.min(b.maxZ,s.z));
  s.heading=finiteOr(s.heading,sp.heading);
  s.camYaw=finiteOr(s.camYaw,Math.PI);
  s.camPitch=Math.max(0.08,Math.min(1.15,finiteOr(s.camPitch,0.42)));
  s.phase=finiteOr(s.phase,0);
  s.y=finiteOr(s.y,0);s.vy=finiteOr(s.vy,0);
  s.airT=finiteOr(s.airT,0);
  if(forceFloor||s.y<0||s.y>2.2||s.vy<-14||s.airT>1.6){
    s.y=0;s.vy=0;s.grounded=true;s.airT=0;
    if(s.state==="fall"||s.state==="jump")s.state="idle";
  }
  if(s.grounded){s.y=0;s.vy=0;s.airT=0;}
  return s;
}
function stepPhysics(s,input,dt){
  input=input||{};
  dt=finiteOr(dt,0.016);dt=Math.max(0,Math.min(0.05,dt));
  recoverPlayer(s,false);
  var ix=finiteOr(input.x,0),iz=finiteOr(input.z,0);
  var mag=Math.hypot(ix,iz);var sprint=input.run&&mag>0.92;var speed=input.crouch?1.6:(sprint?8.4:(input.run?6.2:3.2));s.sprint=sprint;
  var mx=ix,mz=iz,len=mag;
  if(len>1){mx/=len;mz/=len;len=1;}
  s.moving=len>0.08&&!s.sitting;
  if(s.moving){
    var sin=Math.sin(s.camYaw),cos=Math.cos(s.camYaw);
    var wx=-mx*cos-mz*sin, wz=mx*sin-mz*cos; /* joystick right = screen/camera right */
    s.x+=wx*speed*len*dt; s.z+=wz*speed*len*dt;
    s.heading=Math.atan2(wx,wz); s.phase+=dt*speed*len*2.4;
  }
  if(input.jump&&s.grounded&&!s.sitting){s.vy=4.6;s.grounded=false;s.airT=0;}
  if(!s.grounded){
    s.airT+=dt;
    s.y+=s.vy*dt;s.vy=Math.max(-9,s.vy-11*dt);
    if(s.y<=0||s.airT>1.6){s.y=0;s.vy=0;s.grounded=true;s.airT=0;s.landT=0.28;}
  }
  if(s.landT>0)s.landT-=dt;
  recoverPlayer(s,false);
  return s;
}
/* Movement state machine: idle/walk/run/sprint/jump/fall/land/crouch/sit/stand/interact */
function nextState(s,input){
  if(s.interacting)return "interact";
  if(s.sitting)return "sit";
  if(!s.grounded)return s.vy>0.4?"jump":"fall";
  if(s.landT>0)return "land";
  if(input.crouch)return "crouch";
  if(s.moving)return s.sprint?"sprint":(input.run?"run":"walk");
  return s.state==="sit"?"stand":"idle";
}
var STATE_FA={idle:"ایستاده · Idle",walk:"راه رفتن · Gehen",run:"دویدن · Laufen",sprint:"سرعت بالا · Sprint",jump:"پرش · Springen",fall:"سقوط · Fallen",land:"فرود · Landen",crouch:"چمباتمه · Hocken",sit:"نشسته · Sitzen",stand:"بلند شدن · Aufstehen",interact:"تعامل · Interaktion"};
var RANGE_GUNS=[
 {id:"pistol",fa:"کلت تمرینی",de:"Trainingspistole",price:0,cap:7,rate:0.22,kick:28,zoom:1.4,auto:false},
 {id:"ak",fa:"کلاشینکف AK",de:"AK Kalaschnikow",price:12000,need:750,cap:30,rate:0.11,kick:14,zoom:1.6,auto:true,collection:true},
 {id:"scoped",fa:"تفنگ دوربین‌دار تمرینی",de:"Trainingsgewehr mit Zielfernrohr",price:7000,cap:5,rate:1.0,kick:55,zoom:3.2,auto:false}
];
function rangeHitPoints(dist){return dist<8?30:(dist<20?20:(dist<38?10:0));}
function rangeReward(score){return Math.min(1500,Math.max(0,Math.round(score||0))*5);}
/* v107 exact aim: a tap/click shoots exactly at this point (no spread/drift) */
/* v107 visibility guard: a corrupt/negative stored height must never
   scale-flip the character invisible (only its shadow would remain). */
function safeHeight(h){h=parseFloat(h);return isFinite(h)?Math.max(0.9,Math.min(1.12,h)):1;}
function exactAim(x,y,w,H){return {x:Math.max(0,Math.min(w||0,x||0)),y:Math.max(0,Math.min(H||0,y||0))};}
/* v107 cinematic: 24-second officer sequence (enter, equip, load, aim,
   shoot, reload, shoot, salute) with a once-daily XP/money reward. */
var CINEMA_DURATION=24;
var CINEMA_PHASES=[
 {id:"enter",from:0,to:3,fa:"ورود مأمور به میدان تیر",de:"Der Offizier betritt den Schießstand"},
 {id:"equip",from:3,to:6,fa:"مجهز شدن: هدست، جلیقه و دستکش",de:"Ausrüsten: Headset, Weste und Handschuhe"},
 {id:"load",from:6,to:9,fa:"برداشتن اسلحه، گذاشتن خشاب و مسلح کردن",de:"Waffe aufnehmen, Magazin einsetzen, durchladen"},
 {id:"aim",from:9,to:12,fa:"نشانه‌گیری دقیق روی هدف",de:"Genau auf das Ziel zielen"},
 {id:"shoot",from:12,to:16,fa:"تیراندازی به هدف",de:"Auf das Ziel schießen"},
 {id:"reload",from:16,to:19,fa:"تعویض خشاب",de:"Magazin wechseln"},
 {id:"shoot2",from:19,to:22,fa:"سری دوم تیراندازی",de:"Zweite Schussserie"},
 {id:"finish",from:22,to:24,fa:"پایان تمرین و گزارش",de:"Training beendet, Meldung"}];
var CINEMA_SHOTS=[12.4,13.2,14.0,14.8,19.4,20.2,21.0,21.8];
var CINEMA_REWARD={xp:10,euro:500};
function cinemaPhase(t){
  t=Math.max(0,Math.min(CINEMA_DURATION,t||0));
  for(var i=0;i<CINEMA_PHASES.length;i++)
    if(t<CINEMA_PHASES[i].to||i===CINEMA_PHASES.length-1)return CINEMA_PHASES[i];
  return CINEMA_PHASES[CINEMA_PHASES.length-1];
}
function nearestInteract(x,z){
  var best=null,bd=1e9;
  INTERACTS.forEach(function(it){var d=Math.hypot(it.x-x,it.z-z);if(d<it.r&&d<bd){bd=d;best=it;}});
  return best;
}


/* v107 ROOT-CAUSE FIX (both characters invisible in v85 screenshot):
   saved position was beside the south door; desired camera (behind player)
   lay beyond the south wall, so clamping crushed it to <0.7m from the
   officer, mostly above/behind both characters -> only floor/wall/shadow
   in frame. Solver: try desired yaw, then rotated yaws, at shrinking
   distances, and pick the nearest camera that truly fits inside the room
   with >=2.8m horizontal distance. Pure + unit-testable. */
function safeCamera(p){
  var pitch=Math.max(0.24,Math.min(0.48,finiteOr(p.camPitch,0.34)));
  var yaw0=finiteOr(p.camYaw,Math.PI);
  if(p.zone==="city"){
    var d0=5.9; /* v118 camera back for +17% characters */ /* v107 close camera: characters fill the phone screen */return {x:p.x-Math.sin(yaw0)*Math.cos(pitch)*d0,
      y:1.95+Math.sin(pitch)*d0,z:p.z-Math.cos(yaw0)*Math.cos(pitch)*d0,
      yaw:yaw0,pitch:pitch,dist:d0};}
  var offs=[0,0.35,-0.35,0.7,-0.7,1.05,-1.05,1.4,-1.4,1.75,-1.75,2.1,-2.1,2.45,-2.45,2.8,-2.8,Math.PI];
  var dists=[4.0,3.6,3.1,2.7]; /* v118 interior camera */
  for(var di=0;di<dists.length;di++){
    var dist=dists[di],horiz=dist*Math.cos(pitch);
    for(var oi=0;oi<offs.length;oi++){
      var yaw=yaw0+offs[oi];
      var cx=p.x-Math.sin(yaw)*horiz,cz=p.z-Math.cos(yaw)*horiz;
      var cb=BOUNDS[p.zone]||BOUNDS.apartment;if(cx>=cb.minX-0.15&&cx<=cb.maxX+0.15&&cz>=cb.minZ-0.15&&cz<=cb.maxZ+0.15){ /* v118 camera fits Hbf/train too */
        return {x:cx,y:Math.min(2.75,1.75+Math.sin(pitch)*dist),z:cz,
          yaw:yaw,pitch:pitch,dist:dist,horiz:horiz};}
    }
  }
  var fb=BOUNDS[p.zone]||BOUNDS.apartment;return {x:(fb.minX+fb.maxX)/2,y:2.6,z:Math.min(fb.maxZ,6.0),yaw:0,pitch:pitch,dist:4.5,horiz:4.1};
}
/* v107 companion: the officer's partner is always beside him — apartment,
   city, armory and range. Same face/hair/black uniform as the uploaded
   reference photo, worn professionally (closed shirt, trousers, vest).
   Pure follow/sit/dialogue logic, unit-testable without a browser. */
var COMPANION_KEY="ihk-companion-v107";var OLD_COMPANION_KEY="ihk-companion-v106";
var COMPANION_NAME_FA="همراه افسر";var COMPANION_NAME_DE="Partnerin des Offiziers";
var COMPANION_LINES={
 home:[
  {fa:"من کنارت هستم؛ اول برنامه امروز را با هم مرور کنیم.",de:"Ich bin bei dir; gehen wir den Tagesplan durch."},
  {fa:"خانه مرتب است، حالا وقت مطالعه IHK است.",de:"Die Wohnung ist bereit, jetzt IHK lernen."},
  {fa:"اگر خسته‌ای استراحت کن، من حواسم به همه‌چیز هست.",de:"Ruh dich aus, ich passe auf alles auf."}],
 city:[
  {fa:"در گشت شهر کنارت راه می‌روم؛ فاصله امن را نگه دار.",de:"Auf Streife bleibe ich neben dir; halte Abstand."},
  {fa:"اول مشاهده و گزارش، بعد اقدام. مثل همیشه با هم.",de:"Erst beobachten und melden, dann handeln. Zusammen."},
  {fa:"به خروجی‌های اضطراری و مردم اطراف دقت کن.",de:"Achte auf Notausgänge und die Menschen um uns."}],
 range:[
  {fa:"در میدان تیر کنارت هستم؛ فقط هدف، با آرامش و تمرکز.",de:"Am Schießstand bin ich neben dir; nur das Ziel, ruhig und konzentriert."},
  {fa:"نشانه‌گیری دقیق، نفس آرام، شلیک تمیز. آفرین!",de:"Genau zielen, ruhig atmen, sauber schießen. Gut gemacht!"}],
 sit:[
  {fa:"کنارت نشستم؛ یک استراحت کوتاه و بعد ادامه می‌دهیم.",de:"Ich sitze neben dir; kurze Pause, dann weiter."},
  {fa:"همین‌جا پیشت هستم، عجله نکن.",de:"Ich bin hier bei dir, keine Eile."}],
 study:[
  {fa:"§32 یعنی دفاع مشروع در برابر حمله فعلی و غیرقانونی؛ یادت بماند.",de:"§32 Notwehr: gegenwärtiger, rechtswidriger Angriff."},
  {fa:"با هم تمرین می‌کنیم تا در امتحان مطمئن باشی.",de:"Wir üben zusammen, damit du in der Prüfung sicher bist."}],
 general:[
  {fa:"همیشه کنارت هستم، در خانه، شهر و تمرین.",de:"Ich bin immer neben dir: zu Hause, in der Stadt, im Training."},
  {fa:"تو افسر منی؛ با هم این مسیر را تا قبولی می‌رویم.",de:"Du bist mein Offizier; wir schaffen den Weg bis zur Prüfung."},
  {fa:"Super! ادامه بده، من اینجام.",de:"Super! Weiter so, ich bin da."}]};
function companionLine(context,idx){
  var list=COMPANION_LINES[context]||COMPANION_LINES.general;
  var i=((idx||0)%list.length+list.length)%list.length;
  return list[i];
}
function companionTarget(p){
  /* always on the officer's right side, slightly behind his shoulder */
  var fx=Math.sin(p.heading),fz=Math.cos(p.heading);
  var rx=Math.cos(p.heading),rz=-Math.sin(p.heading);
  var side=p.sitting?0.90:1.02,back=p.sitting?0.06:0.32; /* v118 companion spacing for bigger characters */
  return {x:p.x+rx*side-fx*back,z:p.z+rz*side-fz*back};
}
function companionStep(c,p,dt){
  c=c||{};dt=Math.max(0,Math.min(0.05,dt||0.016));
  var t=companionTarget(p);
  var tb=BOUNDS[p.zone]||BOUNDS.apartment;
  t.x=Math.max(tb.minX,Math.min(tb.maxX,t.x));
  t.z=Math.max(tb.minZ,Math.min(tb.maxZ,t.z));
  var dx=t.x-(c.x||0),dz=t.z-(c.z||0),dist=Math.hypot(dx,dz);
  if(c.zone!==p.zone||!isFinite(c.x)||!isFinite(c.z)||dist>7){
    c.x=t.x;c.z=t.z;c.zone=p.zone;c.heading=p.heading;c.moving=false;
    c.sitting=!!p.sitting;c.pose=p.sitting?"sit":null;return c;
  }
  var wantSit=!!p.sitting;
  if(dist>(wantSit?0.34:0.14)){
    var speed=dist>2.4?6.6:(p.moving?(p.sprint?7.6:3.9):3.3);
    var step=Math.min(dist,speed*dt);
    c.x+=dx/dist*step;c.z+=dz/dist*step;
    c.heading=Math.atan2(dx,dz);c.phase=(c.phase||0)+dt*speed*2.4;
    c.moving=true;c.sitting=false;c.pose=null;
  }else{
    c.moving=false;
    c.sitting=wantSit;c.pose=wantSit?"sit":null;
    var dh=Math.atan2(Math.sin(p.heading-(c.heading||0)),Math.cos(p.heading-(c.heading||0)));
    c.heading=(c.heading||0)+dh*Math.min(1,dt*6);
  }
  var b=BOUNDS[p.zone]||BOUNDS.apartment;
  c.x=Math.max(b.minX,Math.min(b.maxX,c.x));
  c.z=Math.max(b.minZ,Math.min(b.maxZ,c.z));
  c.zone=p.zone;
  return c;
}

/* v107 Wanted RP: misuse of the training weapon or fighting citizens/police
   raises wanted stars. Police AI escalates 2 -> 4 -> 6 -> 8 -> 10 officers
   with patrol cars, armoured cars, automatic training weapons and a police
   helicopter. Escape by breaking line of sight; otherwise arrest, prison
   behind bars for two minutes, or pay a 50 € game fine. Pure + testable. */
var WANTED_KEY="ihk-wanted-rp-v107";
var WANTED_FINE=50,WANTED_PRISON_SECONDS=120;
var WANTED_LEVELS=[
 {stars:0,police:0,cars:0,armored:0,helicopter:false,autoWeapons:false,speed:0,vision:0,equipmentFa:"بدون تعقیب",equipmentDe:"Keine Fahndung"},
 {stars:1,police:2,cars:1,armored:0,helicopter:false,autoWeapons:false,speed:3.8,vision:17,equipmentFa:"۲ پلیس · ۱ ماشین گشت · رادیو، جلیقه، دستبند",equipmentDe:"2 Polizisten · 1 Streifenwagen · Funk, Weste, Handschellen"},
 {stars:2,police:4,cars:2,armored:0,helicopter:false,autoWeapons:false,speed:4.4,vision:20,equipmentFa:"۴ پلیس · ۲ ماشین گشت با آژیر · جلیقه و دستبند",equipmentDe:"4 Polizisten · 2 Streifenwagen mit Sirene · Westen und Handschellen"},
 {stars:3,police:6,cars:2,armored:1,helicopter:false,autoWeapons:true,speed:5.0,vision:23,equipmentFa:"۶ پلیس · ماشین زرهی · اسلحه خودکار تمرینی · راه‌بند خیابان",equipmentDe:"6 Polizisten · Panzerwagen · automatische Trainingswaffen · Straßensperre"},
 {stars:4,police:8,cars:3,armored:2,helicopter:true,autoWeapons:true,speed:5.6,vision:27,equipmentFa:"۸ پلیس · ۲ ماشین زرهی · هلی‌کوپتر پلیس با نورافکن",equipmentDe:"8 Polizisten · 2 Panzerwagen · Polizeihubschrauber mit Suchscheinwerfer"},
 {stars:5,police:10,cars:4,armored:3,helicopter:true,autoWeapons:true,speed:6.2,vision:32,equipmentFa:"۱۰ پلیس ویژه · ۳ ماشین زرهی · هلی‌کوپتر · محاصره کامل",equipmentDe:"10 Spezialpolizisten · 3 Panzerwagen · Hubschrauber · vollständige Umstellung"}];
function wantedLevel(stars){stars=Math.max(0,Math.min(5,Math.round(finiteOr(stars,0))));return WANTED_LEVELS[stars];}
function createWantedState(){return {stars:0,phase:"free",escape:0,catchMeter:0,chaseT:0,prisonLeft:0,offenses:0,arrests:0,finesPaid:0,lastOffense:""};}
function sanitizeWanted(w){
  var d=createWantedState();if(!w||typeof w!=="object")return d;
  d.stars=Math.max(0,Math.min(5,Math.round(finiteOr(w.stars,0))));
  d.phase=["free","chase","prison","released"].indexOf(w.phase)>=0?w.phase:(d.stars?"chase":"free");
  if(d.phase==="chase"&&!d.stars)d.phase="free";
  if(d.phase==="prison"&&!d.stars)d.stars=1;
  d.escape=Math.max(0,finiteOr(w.escape,0));d.catchMeter=Math.max(0,Math.min(1,finiteOr(w.catchMeter,0)));
  d.chaseT=Math.max(0,finiteOr(w.chaseT,0));
  d.prisonLeft=d.phase==="prison"?Math.max(0,Math.min(WANTED_PRISON_SECONDS,finiteOr(w.prisonLeft,WANTED_PRISON_SECONDS))):0;
  d.offenses=Math.max(0,Math.round(finiteOr(w.offenses,0)));
  d.arrests=Math.max(0,Math.round(finiteOr(w.arrests,0)));
  d.finesPaid=Math.max(0,Math.round(finiteOr(w.finesPaid,0)));
  d.lastOffense=typeof w.lastOffense==="string"?w.lastOffense:"";
  return d;
}
function wantedOffense(w,kind){
  w=sanitizeWanted(w);
  if(w.phase==="prison")return {state:w,added:0,level:wantedLevel(w.stars)};
  var add=(kind==="weapon"||kind==="steal-police-car")?2:1; /* weapon misuse / stealing a police car jumps two stars; fight +1 */
  var before=w.stars;
  w.stars=Math.min(5,w.stars+add);w.phase="chase";w.escape=0;w.offenses++;
  w.lastOffense=kind||"fight";
  if(before===0){w.catchMeter=0;w.chaseT=0;}
  return {state:w,added:w.stars-before,level:wantedLevel(w.stars)};
}
function wantedStep(w,dt,ctx){
  w=sanitizeWanted(w);ctx=ctx||{};dt=Math.max(0,Math.min(1,finiteOr(dt,0.016)));
  if(w.phase==="prison"){
    w.prisonLeft=Math.max(0,w.prisonLeft-dt);
    if(w.prisonLeft<=0){w.phase="released";return {state:w,event:"release"};}
    return {state:w,event:"prison"};
  }
  if(!w.stars||w.phase!=="chase")return {state:w,event:"free"};
  w.chaseT+=dt;
  var nearest=finiteOr(ctx.nearest,999),visible=!!ctx.visible&&!ctx.hidden;
  var speed=Math.max(0,finiteOr(ctx.playerSpeed,0));
  if(!visible||nearest>wantedLevel(w.stars).vision){
    w.escape+=dt*(ctx.driving?1.3:(ctx.hidden?0.55:1));
    w.catchMeter=Math.max(0,w.catchMeter-dt*0.22);
    var need=7+w.stars*1.5;
    if(w.escape>=need){
      w.stars--;w.escape=0;w.catchMeter=Math.min(w.catchMeter,0.35);
      if(!w.stars){w.phase="free";w.chaseT=0;return {state:w,event:"escaped"};}
      return {state:w,event:"star-down"};
    }
    return {state:w,event:"hiding"};
  }
  w.escape=Math.max(0,w.escape-dt*1.6);
  var rate=0;
  if(nearest<1.7)rate=0.50+w.stars*0.13;
  else if(nearest<3)rate=0.22+w.stars*0.06;
  else if(nearest<5&&speed<0.25)rate=0.30+w.stars*0.05;
  if(ctx.driving&&speed>7&&nearest>4)rate-=0.28;
  if(w.stars>=4&&w.chaseT>75)rate+=0.10; /* helicopter + encirclement pressure */
  w.catchMeter=Math.max(0,Math.min(1,w.catchMeter+rate*dt-(rate<=0?dt*0.08:0)));
  if(w.catchMeter>=1){
    w.phase="prison";w.prisonLeft=WANTED_PRISON_SECONDS;w.arrests++;w.escape=0;
    return {state:w,event:"arrested"};
  }
  return {state:w,event:"chase"};
}
function wantedRelease(w,paid){
  w=sanitizeWanted(w);
  if(paid)w.finesPaid+=WANTED_FINE;
  w.stars=0;w.phase="free";w.escape=0;w.catchMeter=0;w.chaseT=0;w.prisonLeft=0;
  return w;
}
function policeRole(index,stars){
  var roles=["lead","flank-left","flank-right","block","rear","cover","block-left","block-right","cover","rear"];
  return roles[Math.max(0,Math.min(roles.length-1,index||0))];
}
/* Smart police AI target: lead intercepts the predicted position, flankers
   cut off the sides, blockers run ahead to exits/road, cover officers stop
   behind cars, rear officers close the escape route. */
function policeTarget(p,vel,index,stars,lastKnown){
  var role=policeRole(index,stars);
  var base=lastKnown||p;
  var vx=finiteOr(vel&&vel.x,0),vz=finiteOr(vel&&vel.z,0);
  var sp=Math.hypot(vx,vz);
  var fx,fz;
  if(sp>0.35){fx=vx/sp;fz=vz/sp;}
  else{fx=Math.sin(finiteOr(p.heading,Math.PI));fz=Math.cos(finiteOr(p.heading,Math.PI));}
  var rx=fz,rz=-fx; /* right-hand perpendicular */
  var leadT=role==="block"||role.indexOf("block-")===0?1.5:(role==="lead"?0.85:0.45);
  var px=base.x+vx*leadT,pz=base.z+vz*leadT;
  var side=index%2?1:-1,offF=0,offR=0,stop=1.15,speedMul=1;
  if(role==="lead"){offF=1.15;stop=1.05;speedMul=1.08;}
  else if(role==="flank-left"){offF=0.45;offR=-2.3;stop=1.25;speedMul=1.04;}
  else if(role==="flank-right"){offF=0.45;offR=2.3;stop=1.25;speedMul=1.04;}
  else if(role==="block"){offF=5.6;offR=0;stop=1.5;speedMul=1.16;}
  else if(role==="block-left"){offF=4.8;offR=-3.0;stop=1.5;speedMul=1.12;}
  else if(role==="block-right"){offF=4.8;offR=3.0;stop=1.5;speedMul=1.12;}
  else if(role==="cover"){offF=-0.8;offR=side*3.5;stop=2.9;speedMul=0.96;}
  else{offF=-2.1;offR=side*1.1;stop=1.2;speedMul=1.02;} /* rear */
  return {x:px+fx*offF+rx*offR,z:pz+fz*offF+rz*offR,role:role,stop:stop,speedMul:speedMul};
}


/* ===== v131 server-authoritative world time + seasons architecture =====
   The SERVER owns world time. Clients never invent the clock: they ask
   the server (RPC world_time_v1), estimate the offset from several
   samples (median, RTT-aware), then interpolate locally with a
   monotonic clock between resyncs. Rewards, daily caps, incidents and
   seasons are decided from server world time, so changing the phone
   clock cannot farm rewards or skip a season. Offline, the last known
   server time keeps running locally and is marked offline; on reconnect
   the client resyncs and the server value wins. Architecture (Supabase):
   table world_clock (singleton: epoch_ms, day_real_seconds, year_days),
   RPC world_time_v1() returns server_now_ms + world state, RPC
   submit_city_mission_v1 validates against server day. SQL lives in
   supabase-v2-2/schema_world_time_v1.sql (local, not live yet).
   One city day = 600 real seconds (10 min, Iman-approved). One world
   year = 360 city days, one season = 90 city days, one month = 30. */
var WORLD_TIME130={dayRealSeconds:600,yearDays:360,seasonDays:90,monthDays:30,
 epochFa:"مبدأ زمان جهان روی سرور است؛ گوشی فقط نمایش می‌دهد و بین همگام‌سازی‌ها درون‌یابی می‌کند.",
 epochDe:"Die Weltzeit gehört dem Server; das Handy zeigt sie nur an und interpoliert zwischen Syncs.",
 rpc:"world_time_v1",table:"world_clock",resyncSeconds:60,maxDriftMs:2500,
 offlineFa:"آفلاین: آخرین زمان سرور محلی ادامه پیدا می‌کند و با اتصال دوباره، زمان سرور برنده است.",
 offlineDe:"Offline läuft die letzte Serverzeit lokal weiter; bei Verbindung gewinnt der Server."};
var SEASONS130=[
 {id:"spring",fa:"بهار",de:"Frühling",icon:"🌸",tempMin:6,tempMax:18,
  clothingFa:"ژاکت سبک و کفش راحت",clothingDe:"Leichte Jacke, bequeme Schuhe",
  grip:0.95,daylight:"normal",incidentFa:"باران بهاری و لغزندگی خفیف",
  incidentDe:"Frühlingsregen, leicht rutschig"},
 {id:"summer",fa:"تابستان",de:"Sommer",icon:"☀️",tempMin:18,tempMax:32,
  clothingFa:"تی‌شرت، کلاه و عینک آفتابی؛ آب همراه داشته باش",
  clothingDe:"T-Shirt, Kappe, Sonnenbrille; Wasser mitnehmen",
  grip:1,daylight:"long",incidentFa:"گرمازدگی و شلوغی پارک و استخر",
  incidentDe:"Hitze, volle Parks und Freibäder"},
 {id:"autumn",fa:"پاییز",de:"Herbst",icon:"🍂",tempMin:4,tempMax:15,
  clothingFa:"بارانی، چتر و کفش ضدآب",clothingDe:"Regenjacke, Schirm, wasserdichte Schuhe",
  grip:0.85,daylight:"shortening",incidentFa:"برگ خیس، مه و ترمز طولانی‌تر",
  incidentDe:"Nasses Laub, Nebel, längerer Bremsweg"},
 {id:"winter",fa:"زمستان",de:"Winter",icon:"❄️",tempMin:-6,tempMax:4,
  clothingFa:"کاپشن گرم، شال، دستکش و کلاه",clothingDe:"Warme Jacke, Schal, Handschuhe, Mütze",
  grip:0.62,daylight:"short",incidentFa:"برف و یخ: سرعت کم، فاصله بیشتر، نمک‌پاشی شهرداری",
  incidentDe:"Schnee und Eis: langsam fahren, mehr Abstand, Streudienst"}];
function season130(dayOfYear){
 var d=((Math.floor(finiteOr(dayOfYear,0))%360)+360)%360;
 var s=SEASONS130[Math.floor(d/90)%4];
 return {id:s.id,fa:s.fa,de:s.de,icon:s.icon,dayOfYear:d,
  dayInSeason:d%90,tempMin:s.tempMin,tempMax:s.tempMax,grip:s.grip,
  daylight:s.daylight,clothingFa:s.clothingFa,clothingDe:s.clothingDe,
  incidentFa:s.incidentFa,incidentDe:s.incidentDe};}
/* Deterministic server weather from world day + season: every client
   sees the same weather; the weather button only explains it. */
function weatherFor130(worldDay,seasonId){
 var d=Math.max(0,Math.floor(finiteOr(worldDay,0)));
 var h=(d*2654435761)%100;
 if(seasonId==="winter")return h<34?"snow":(h<58?"cloudy":(h<74?"fog":(h<86?"rain":"clear")));
 if(seasonId==="summer")return h<62?"clear":(h<82?"cloudy":(h<93?"rain":"fog"));
 if(seasonId==="autumn")return h<30?"rain":(h<55?"cloudy":(h<72?"fog":"clear"));
 return h<38?"clear":(h<62?"cloudy":(h<86?"rain":"fog"));}
/* Pure world state from server milliseconds since the world epoch. */
function worldTime130(serverMs){
 var ms=Math.max(0,finiteOr(serverMs,0));
 var dayMs=WORLD_TIME130.dayRealSeconds*1000;
 var worldDay=Math.floor(ms/dayMs);
 var minutes=((ms%dayMs)/dayMs)*1440;
 var year=Math.floor(worldDay/360),dayOfYear=worldDay%360;
 var season=season130(dayOfYear);
 var weather=weatherFor130(worldDay,season.id);
 var temp=Math.round(season.tempMin+(season.tempMax-season.tempMin)*
   (0.35+0.65*Math.max(0,Math.sin((minutes-540)/1440*Math.PI*2))));
 return {serverMs:ms,worldDay:worldDay,year:year+1,dayOfYear:dayOfYear,
  month:Math.floor(dayOfYear/30)+1,dayInMonth:(dayOfYear%30)+1,
  minutes:minutes,clock:clockText(minutes),season:season,weather:weather,
  tempC:temp,grip:season.grip*(weather==="rain"?0.88:(weather==="snow"?0.8:1)),
  labelFa:season.icon+" "+season.fa+" · روز "+(dayOfYear%30+1)+" ماه "+
    (Math.floor(dayOfYear/30)+1)+" · سال "+(year+1)+" · "+clockText(minutes)+
    " · "+temp+"°C",
  labelDe:season.icon+" "+season.de+" · Tag "+(dayOfYear%30+1)+", Monat "+
    (Math.floor(dayOfYear/30)+1)+", Jahr "+(year+1)+" · "+clockText(minutes)+
    " · "+temp+"°C"};}
/* Offset estimate from sync samples [{sentMs,serverMs,recvMs}]:
   median of (server - midpoint), ignoring slow samples. */
function syncOffset130(samples){
 var offs=(samples||[]).filter(function(s){
   return s&&isFinite(s.sentMs)&&isFinite(s.serverMs)&&isFinite(s.recvMs)&&
     s.recvMs>=s.sentMs&&(s.recvMs-s.sentMs)<4000;})
  .map(function(s){return s.serverMs-(s.sentMs+s.recvMs)/2;})
  .sort(function(a,b){return a-b;});
 if(!offs.length)return null;
 return offs[Math.floor(offs.length/2)];}
function interpolate130(sync,monoMs){
 /* sync={serverMsAtSync,monoAtSync,offsetMs,online}; monotonic local
    clock only moves forward, server resync corrects drift. */
 if(!sync||!isFinite(sync.serverMsAtSync))return null;
 var elapsed=Math.max(0,finiteOr(monoMs,0)-finiteOr(sync.monoAtSync,0));
 var w=worldTime130(sync.serverMsAtSync+elapsed);
 w.online=!!sync.online;w.offsetMs=finiteOr(sync.offsetMs,0);
 w.driftMs=elapsed;return w;}

/* ===== v131 disciplined lanes (Rechtsverkehr) ===== */
var LANES130={main:{east:5.15,west:3.25},north:{east:-15.05,west:-16.95},
 south:{east:22.95,west:21.05},west:{north:42.95,south:41.05},
 cross:{north:65.85,south:64.15},east:{north:84.95,south:83.05},
 fa:"ترافیک راست‌رو: هر ماشین در خط خودش می‌ماند، راهنما می‌زند، فاصله می‌گیرد و از خط روبه‌رو سبقت نمی‌گیرد.",
 de:"Rechtsverkehr: jedes Auto bleibt in seiner Spur, blinkt, hält Abstand und überholt nicht über die Gegenspur."};
function laneFor130(ux,uz,x,z){
 if(Math.abs(ux)>=Math.abs(uz))
   return {axis:"ew",dir:ux>=0?"east":"west",
     fa:ux>=0?"خط شرقی (راست‌رو)":"خط غربی (راست‌رو)",
     de:ux>=0?"Ostspur (Rechtsverkehr)":"Westspur (Rechtsverkehr)"};
 return {axis:"ns",dir:uz>=0?"south":"north",
   fa:uz>=0?"خط جنوبی (راست‌رو)":"خط شمالی (راست‌رو)",
   de:uz>=0?"Südspur (Rechtsverkehr)":"Nordspur (Rechtsverkehr)"};}
/* Audit: every long route segment must sit on the correct right-hand
   lane centre for its direction of travel. */
function routeLaneAudit130(routes){
 var laneCentres=[3.25,5.15,-16.95,-15.05,21.05,22.95,41.05,42.95,64.15,65.85,83.05,84.95];
 var bad=[];
 (routes||TRAFFIC_ROUTES).forEach(function(route,ri){
  for(var i=0;i<route.length;i++){
   var a=route[i],b=route[(i+1)%route.length];
   var dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz);
   if(len<8)continue; /* short corner transition */
   var ok=false;
   if(Math.abs(dx)>=Math.abs(dz)){ /* east/west: z is the lane */
     var wantZ=dx>0?[5.15,-15.05,22.95]:[3.25,-16.95,21.05];
     ok=wantZ.some(function(z){return Math.abs(a[1]-z)<0.01&&Math.abs(b[1]-z)<0.01;});
   }else{ /* north/south: x is the lane */
     var wantX=dz<0?[42.95,65.85,84.95]:[41.05,64.15,83.05];
     ok=wantX.some(function(x){return Math.abs(a[0]-x)<0.01&&Math.abs(b[0]-x)<0.01;});
   }
   if(!ok)bad.push({route:ri,seg:i,from:a,to:b});}});
 return {ok:bad.length===0,bad:bad,laneCentres:laneCentres};}

/* ===== v131 character appearance + uniform system =====
   One registry for every role: citizen, security, police, army, fire,
   priest, mafia. Colours/accessories are original, respectful, and
   readable at phone size; far LOD keeps silhouette + colour only. */
var APPEARANCE130={
 citizen:{fa:"شهروند",de:"Bürger:in",uniform:false,
  torso:"#7a8ba0",legs:"#3a4250",shoes:"#2a2e36",headwear:null,
  accessories:[],noteFa:"لباس روزمرهٔ متنوع، بدون نشان قدرت",
  noteDe:"Vielfältige Alltagskleidung, keine Hoheitszeichen"},
 security:{fa:"نگهبان امنیت",de:"Sicherheitskraft",uniform:true,
  torso:"#14181f",legs:"#1c2129",shoes:"#101216",headwear:"cap",
  trim:"#c9a227",accessories:["vest","radio","bodycam","handcuffs","flashlight","nameplate","flag-de","flag-ir"],
  noteFa:"یونیفرم مشکی-طلایی، جلیقه، بی‌سیم، دوربین بدن و دستبند",
  noteDe:"Schwarz-goldene Uniform, Weste, Funk, Bodycam, Handschellen"},
 police:{fa:"پلیس",de:"Polizei",uniform:true,
  torso:"#2456a8",legs:"#1d3f73",shoes:"#14181d",headwear:"police-cap",
  trim:"#d9a441",accessories:["badge","epaulettes","radio","belt","reflective-vest"],
  noteFa:"یونیفرم آبی سلطنتی، کلاه با نوار طلایی و نشان",
  noteDe:"Königsblaue Uniform, Mütze mit Goldband und Abzeichen"},
 army:{fa:"ارتش",de:"Bundeswehr (Simulation)",uniform:true,
  torso:"#5a6644",legs:"#4a5538",shoes:"#2e2a22",headwear:"field-cap",
  trim:"#8a9464",accessories:["rank-insignia","boots","helmet-duty"],
  noteFa:"یونیفرم سبز-استتار آموزشی و درجه؛ ارتش پلیس داخلی نیست",
  noteDe:"Oliv-Tarnuniform und Rangabzeichen; Armee ist keine Innenpolizei"},
 fire:{fa:"آتش‌نشان",de:"Feuerwehr",uniform:true,
  torso:"#23262e",legs:"#1c1f26",shoes:"#14161a",headwear:"yellow-helmet",
  trim:"#f2c14e",accessories:["reflective-stripes","gloves","boots","breathing-apparatus"],
  noteFa:"لباس عملیات تیره، کلاه زرد و نوار بازتابی",
  noteDe:"Dunkle Einsatzkleidung, gelber Helm, Reflexstreifen"},
 priest:{fa:"کشیش",de:"Pfarrer",uniform:true,
  torso:"#14141a",legs:"#14141a",shoes:"#101014",headwear:null,
  trim:"#c9a227",accessories:["white-collar","gold-stole","cross"],
  noteFa:"ردای مشکی (Talar)، یقهٔ سفید (Kollar)، استولای طلایی و صلیب",
  noteDe:"Schwarzer Talar, weißes Kollar, goldene Stola und Kreuz"},
 mafia:{fa:"مافیا (مظنون)",de:"Mafia (Verdächtige)",uniform:false,
  torso:"#1e1e26",legs:"#16161e",shoes:"#0e0e12",headwear:"hat-variant",
  trim:"#5c1622",accessories:["dark-suit","sunglasses-variant"],
  noteFa:"کت‌وشلوار تیره؛ فقط مشاهده و گزارش به پلیس، نه عضویت",
  noteDe:"Dunkle Anzüge; nur beobachten und der Polizei melden, kein Beitritt"}};
function uniformFor130(role,ctx){
 ctx=ctx||{};var base=APPEARANCE130[role]||APPEARANCE130.citizen;
 var out={role:APPEARANCE130[role]?role:"citizen",fa:base.fa,de:base.de,
  uniform:base.uniform,torso:base.torso,legs:base.legs,shoes:base.shoes,
  headwear:base.headwear,trim:base.trim||null,
  accessories:base.accessories.slice(),
  noteFa:base.noteFa,noteDe:base.noteDe,female:!!ctx.female,
  skirt:!!(ctx.female&&ctx.skirt),weatherLayer:null};
 if(ctx.weather==="rain"){out.weatherLayer="raincoat";
   out.accessories.push("umbrella");}
 if(ctx.weather==="snow"||ctx.season==="winter"){
   out.weatherLayer="winter-coat";out.accessories.push("scarf","gloves");}
 if(ctx.weather==="fog")out.accessories.push("reflective-vest");
 if(role==="police"&&ctx.trafficDuty&&
    out.accessories.indexOf("reflective-vest")<0)
   out.accessories.push("reflective-vest");
 if(role==="fire"&&ctx.smoke&&
    out.accessories.indexOf("breathing-apparatus")<0)
   out.accessories.push("breathing-apparatus");
 return out;}
/* Civilian clothing by age + job + weather + season. Deterministic by
   citizen id: the same person keeps their identity, only the weather
   layer changes. No stereotyping by origin or religion. */
var CIVILIAN_PALETTE130=["#b85450","#4a7a9e","#5a8a52","#c9a227","#7a5a9e",
 "#9e6a4a","#4a9e8a","#a04a6a","#5a6ab8","#8a8a5a","#b87a3a","#3a7a7a"];
function hash130(s){var h=0;s=String(s||"");for(var i=0;i<s.length;i++)
 h=(h*31+s.charCodeAt(i))>>>0;return h;}
function civilianClothing130(citizen,ctx){
 ctx=ctx||{};citizen=citizen||{};
 var age=finiteOr(ctx.age,finiteOr(citizen.age,30));
 var job=String(ctx.job||citizen.jobDe||citizen.work||"");
 var female=!!(ctx.female||citizen.female);
 var pal=CIVILIAN_PALETTE130[hash130(citizen.id||citizen.name)%CIVILIAN_PALETTE130.length];
 var ageGroup=age<13?"child":(age<20?"teen":(age>=65?"elderly":"adult"));
 var out={ageGroup:ageGroup,torso:pal,legs:"#3a4250",shoes:"#f0f0f0",
  scale:ageGroup==="child"?0.62:(ageGroup==="teen"?0.86:(ageGroup==="elderly"?0.96:1)),
  accessories:[],jobLayer:null,weatherLayer:null,female:female,
  skirt:!!(female&&ageGroup!=="child"&&hash130(citizen.id)%2===0)};
 if(ageGroup==="child"){out.accessories.push("backpack","colourful-shoes");
   out.fa="کودک: لباس رنگی و کولهٔ مدرسه";out.de="Kind: bunte Kleidung, Schulranzen";}
 else if(ageGroup==="teen"){out.accessories.push("hoodie","sneakers","backpack");
   out.fa="نوجوان: هودی و کفش ورزشی";out.de="Jugendliche:r: Hoodie und Sneaker";}
 else if(ageGroup==="elderly"){out.accessories.push("cardigan","glasses","cane");
   out.torso="#8a7a6a";out.fa="سالمند: ژاکت، عینک و عصا، راه‌رفتن آرام‌تر";
   out.de="Senior:in: Strickjacke, Brille, Stock, langsameres Gehen";}
 else{out.fa="بزرگسال: لباس روزمره";out.de="Erwachsene:r: Alltagskleidung";}
 var jobRules=[
  [/Kranken|Ärzt|Medizin|Apotheker/i,"scrubs-coat","لباس پزشکی و روپوش","Medizinische Kleidung und Kittel"],
  [/Lehrer|Erzieher|Bibliothekar|Student|Schüler/i,"cardigan-book","ژاکت و کتاب","Strickjacke und Buch"],
  [/Mechaniker|Elektriker|Bauarbeiter|Fabrik|Lager/i,"overalls","لباس کار و ابزار","Arbeitskleidung und Werkzeug"],
  [/Taxi/i,"taxi-yellow-black","لباس تاکسی زرد-مشکی","Gelb-schwarze Taxikleidung"],
  [/Verkäufer|Barista|Köch|Blumen|Grafiker|Journalist|Musiker|Software|Buchhalter|Logistiker|Kurier|Sport/i,"apron-casual","پیش‌بند یا لباس شغلی سبک","Schürze oder leichte Berufskleidung"],
  [/Sicherheit/i,"security-uniform","یونیفرم امنیت","Sicherheitsuniform"],
  [/Polizei/i,"police-uniform","یونیفرم پلیس","Polizeiuniform"],
  [/Feuerwehr/i,"fire-uniform","لباس آتش‌نشانی","Feuerwehrkleidung"],
  [/Rentner/i,"cardigan","ژاکت بازنشستگی","Rentner-Strickjacke"],
  [/Sozialarbeiter/i,"friendly-casual","لباس دوستانهٔ مددکاری","Freundliche Sozialarbeits-Kleidung"]];
 for(var i=0;i<jobRules.length;i++)if(jobRules[i][0].test(job)){
   out.jobLayer=jobRules[i][1];out.fa+=" · "+jobRules[i][2];
   out.de+=" · "+jobRules[i][3];break;}
 if(ctx.weather==="rain"){out.weatherLayer="raincoat-umbrella";
   out.accessories.push("umbrella","rain-boots");
   out.fa+=" · بارانی و چتر";out.de+=" · Regenjacke und Schirm";}
 if(ctx.weather==="snow"||ctx.season==="winter"){
   out.weatherLayer="winter-coat-scarf-gloves";
   out.accessories.push("scarf","gloves","warm-hat");
   out.fa+=" · کاپشن، شال و دستکش";out.de+=" · Winterjacke, Schal, Handschuhe";}
 if(ctx.weather==="fog"){out.weatherLayer="reflective-scarf";
   out.accessories.push("reflective-vest");
   out.fa+=" · جلیقهٔ بازتابی در مه";out.de+=" · Reflexweste im Nebel";}
 if(ctx.season==="summer"&&ctx.weather==="clear"){
   out.weatherLayer="summer-light";out.accessories.push("sunglasses");
   out.fa+=" · لباس سبک تابستانی و عینک آفتابی";
   out.de+=" · Leichte Sommerkleidung und Sonnenbrille";}
 return out;}

/* ===== v131 building interiors registry ===== */
var INTERIOR_ROOMS130={
 hospital:["reception","emergency","ward","pharmacy","doctor","surgery","maternity","dental","security","elevator"],
 police:["reception","desk","cells","evidence","interrogation"],
 fire:["garage","crew-room","equipment","office"],
 cafe:["counter","tables","kitchen"],restaurant:["dining","kitchen","counter"],
 warehouse:["shelves","loading","office"],bank:["counter","waiting","vault-door"],
 school:["classrooms","office","yard-door"],university:["lecture","library","lab"],
 army:["guardroom","office","equipment"],supermarket:["shelves","checkout","storage"],
 mall:["shops","food-court","security-desk"],weaponshop:["counter","training-display"],
 "security-hq":["desk","radio-room","lockers"],academy:["classrooms","mission-board"],
 home:["living","bedroom","kitchen","bathroom","gym"],
 shops:["shelves","checkout"],logistics:["sorting","loading","office"],
 factory:["hall","office","safety-board"],apartments:["lobby","mailboxes","stairs"],
 houses:["living","kitchen"],gas:["shop","checkout"],taxi:["waiting","dispatch"],
 garage:["parking-decks","stairs","pay-machine"],bus:["hall","platforms","tickets"],
 "refugee-home":["reception","rooms","kitchen","counselling","children-room"],
 museum:["foyer","history","art","goldstadt-exhibit","kids","storage","security"],
 rathaus:["buergerbuero","standesamt","mayor-office","stadtkasse","council","election","archive"]};
function interiorFor130(b){
 if(!b)return null;
 var door=buildingDoor(b);
 var rooms=(INTERIOR_ROOMS130[b.id]||["hall","office"]).slice();
 return {id:b.id,fa:b.fa,de:b.de,enterable:!b.open,
  door:door,entry:{x:b.x,z:b.z+b.d/2-1.6},
  exit:{x:b.x,z:b.z+b.d/2-1.0},outside:{x:door.x,z:door.z+0.6},
  bounds:buildingRect(b),rooms:rooms,
  path:[{x:door.x,z:door.z+0.6},{x:b.x,z:b.z+b.d/2-1.0},
        {x:b.x,z:b.z+b.d/2-1.6},{x:b.x,z:b.z}],
  fa2:"داخل "+b.fa+": "+rooms.join("، "),
  de2:"Innen "+b.de+": "+rooms.join(", ")};}
function interiorsAudit130(){
 var list=CITY_BUILDINGS.filter(function(b){return !b.open;})
  .map(interiorFor130);
 return {count:list.length,
  allEnterable:list.every(function(x){return x.enterable;}),
  hospital:list.filter(function(x){return x.id==="hospital";})[0]||null,
  list:list};}

/* ===== v131 full hospital standard ===== */
var HOSPITAL130={
 id:"hospital",x:52,z:-24,w:10,d:7,floors:3,
 signFa:"بیمارستان شهر طلا",signDe:"Krankenhaus Goldstadt",
 outside:[
  {id:"main-entrance",fa:"ورودی اصلی شیشه‌ای کشویی",de:"Haupteingang, automatische Glastür",x:52,z:-19.6},
  {id:"emergency-entrance",fa:"ورودی اورژانس NOTAUFNAHME",de:"Notaufnahme-Eingang",x:48.5,z:-19.6},
  {id:"ambulance-bay",fa:"محل توقف آمبولانس و برانکارد",de:"Rettungswagen-Halteplatz mit Trage",x:47,z:-18},
  {id:"red-cross",fa:"صلیب قرمز بزرگ روی نما",de:"Großes rotes Kreuz an der Fassade",x:52,z:-20.4},
  {id:"security-post",fa:"پست امنیت بیمارستان و گشت بیرونی",de:"Krankenhaus-Sicherheitsposten, Außenstreife",x:55.5,z:-19.6},
  {id:"wheelchair",fa:"ویلچر و مسیر بدون مانع",de:"Rollstuhl und barrierefreier Weg",x:50.5,z:-19.2},
  {id:"parking",fa:"پارکینگ و محل پیاده‌کردن بیمار",de:"Parken und Patienten-Vorfahrt",x:57,z:-17.5},
  {id:"signs",fa:"تابلوهای راهنمای بخش‌ها فارسی/آلمانی",de:"Wegweiser zu den Abteilungen FA/DE",x:52,z:-18.6},
  {id:"fire-assembly",fa:"محل تجمع آتش‌سوزی",de:"Feuerwehr-Sammelplatz",x:45,z:-17}],
 departments:[
  {id:"reception",floor:0,fa:"پذیرش و تریاژ",de:"Rezeption und Triage",icon:"🛎️",
   props:["desk","queue-display","waiting-chairs","clock","sanitiser","signs","plants","water"],
   staffFa:"پذیرش: ثبت، نوبت و راهنمایی؛ اطلاعات پزشکی محرمانه می‌ماند",
   staffDe:"Rezeption: Anmeldung, Nummern, Auskunft; medizinische Daten bleiben vertraulich"},
  {id:"emergency",floor:0,fa:"اورژانس",de:"Notaufnahme",icon:"🚑",
   props:["treatment-beds","curtains","monitor-ecg","iv-stand","oxygen","medical-cart","aed","waste-bins"],
   staffFa:"دکتر سارا لیندنر و پرستار هانا برگ",
   staffDe:"Dr. Sara Lindner und Krankenschwester Hanna Berg"},
  {id:"pharmacy",floor:0,fa:"داروخانه",de:"Apotheke",icon:"💊",
   props:["shelves","counter","medicine-boxes","fridge"],
   staffFa:"داروساز: تحویل دارو فقط با نسخه و بررسی تداخل",
   staffDe:"Apothekerin: Abgabe nur mit Rezept und Wechselwirkungsprüfung"},
  {id:"security",floor:0,fa:"امنیت بیمارستان",de:"Krankenhaus-Sicherheit",icon:"🛡️",
   props:["security-desk","cctv-sign","access-control","radio"],
   staffFa:"امنیت: کنترل دسترسی و آرام‌سازی، بدون دسترسی به پروندهٔ پزشکی",
   staffDe:"Sicherheit: Zugangskontrolle und Deeskalation, kein Zugriff auf Krankenakten"},
  {id:"ward",floor:1,fa:"بخش بستری",de:"Station (Bettenstation)",icon:"🛏️",
   props:["ward-beds","nurse-station","curtains","call-buttons"],
   staffFa:"دکتر الیاس هارتمان و پرستار نورا ییلماز",
   staffDe:"Dr. Elias Hartmann und Krankenschwester Nora Yilmaz"},
  {id:"doctor",floor:1,fa:"اتاق پزشک",de:"Arztzimmer",icon:"🩺",
   props:["doctor-desk","exam-couch","stethoscope","poster"],
   staffFa:"معاینه و مشاوره با حفظ حریم بیمار",
   staffDe:"Untersuchung und Beratung mit Privatsphäre"},
  {id:"dental",floor:1,fa:"دندان‌پزشکی",de:"Zahnmedizin",icon:"🦷",
   props:["dental-chair","dental-lamp","sterile-tray"],
   staffFa:"دندان‌پزشک و صف نوبت دندان",
   staffDe:"Zahnarzt und Termin-Warteschlange"},
  {id:"surgery",floor:2,fa:"جراحی و اتاق عمل",de:"Chirurgie und OP",icon:"🏥",
   props:["op-table","op-lights","sterile-sign","waiting-area"],
   staffFa:"جراح و تیم استریل؛ ورود فقط با اجازه",
   staffDe:"Chirurg und Sterilteam; Zutritt nur mit Erlaubnis"},
  {id:"maternity",floor:2,fa:"زایمان و نوزادان",de:"Geburtshilfe und Neugeborene",icon:"👶",
   props:["maternity-beds","cribs","privacy-curtains"],
   staffFa:"ماما و پزشک زنان؛ حریم مادر و نوزاد",
   staffDe:"Hebamme und Frauenärztin; Privatsphäre für Mutter und Kind"},
  {id:"elevator",floor:-1,fa:"آسانسور تخت‌بر",de:"Bettenaufzug",icon:"🛗",
   props:["wide-door","call-button","floor-buttons","emergency-priority"],
   staffFa:"آسانسور پهن برای تخت و ویلچر، اولویت با اورژانس",
   staffDe:"Breiter Aufzug für Bett und Rollstuhl, Notfall hat Vorrang"}],
 floors:[
  {id:0,fa:"همکف: پذیرش، اورژانس، داروخانه، امنیت",de:"EG: Rezeption, Notaufnahme, Apotheke, Sicherheit"},
  {id:1,fa:"طبقهٔ ۱: بخش بستری، پزشک، دندان‌پزشکی",de:"OG1: Station, Arztzimmer, Zahnmedizin"},
  {id:2,fa:"طبقهٔ ۲: جراحی و زایمان",de:"OG2: Chirurgie und Geburtshilfe"}],
 staffExtra:[
  {name:"Fatima, Apothekerin",fa:"فاطمه، داروساز",dept:"pharmacy"},
  {name:"Dr. Jonas Weber, Chirurg",fa:"دکتر یوناس وبر، جراح",dept:"surgery"},
  {name:"Hebamme Lena Fischer",fa:"لنا فیشر، ماما",dept:"maternity"},
  {name:"Dr. Mia Klein, Zahnärztin",fa:"دکتر میا کلاین، دندان‌پزشک",dept:"dental"},
  {name:"Rezeptionistin Sara Ahmadi",fa:"سارا احمدی، پذیرش",dept:"reception"},
  {name:"Sicherheit Omar Haddad",fa:"عمر حداد، امنیت بیمارستان",dept:"security"}],
 patients:[
  {fa:"بیمار اورژانس روی تخت، پردهٔ حریم بسته",de:"Notfallpatient im Bett, Sichtschutz zu",dept:"emergency"},
  {fa:"بیمار بخش بستری با دکمهٔ فراخوان پرستار",de:"Stationspatient mit Schwesternruf",dept:"ward"},
  {fa:"مادر و نوزاد در بخش زایمان",de:"Mutter und Neugeborenes in der Geburtshilfe",dept:"maternity"},
  {fa:"مراجع دندان‌پزشکی در صف نوبت",de:"Zahnpatient in der Termin-Warteschlange",dept:"dental"},
  {fa:"همراه بیمار در سالن انتظار",de:"Angehörige im Wartebereich",dept:"reception"}],
 missions:[
  {id:"triage-help",fa:"کمک به تریاژ و راهنمایی بیمار",de:"Triage-Hilfe und Patientenführung",xp:10,euro:200},
  {id:"ambulance-handover",fa:"تحویل بیمار آمبولانس به اورژانس",de:"Rettungswagen-Übergabe an die Notaufnahme",xp:15,euro:300},
  {id:"aggressive-visitor",fa:"آرام‌سازی همراه پرخاشگر بدون زور",de:"Aggressiven Angehörigen ohne Gewalt beruhigen",xp:15,euro:300},
  {id:"suspicious-bag",fa:"کیف مشکوک: فاصله، امنیت، پلیس",de:"Verdächtige Tasche: Abstand, Sicherheit, Polizei",xp:15,euro:300},
  {id:"elevator-bed",fa:"انتقال تخت با آسانسور و اولویت اورژانس",de:"Bettentransport mit Aufzug, Notfall-Vorrang",xp:10,euro:200},
  {id:"lost-visitor",fa:"بازدیدکنندهٔ گمشده و کودک جداافتاده",de:"Verirrter Besucher und getrenntes Kind",xp:10,euro:200},
  {id:"fire-evacuation",fa:"تخلیهٔ بخش در آتش‌سوزی با آسانسور ممنوع",de:"Stationsevakuierung bei Brand, kein Aufzug",xp:20,euro:400},
  {id:"pharmacy-queue",fa:"نظم صف داروخانه و حریم نسخه",de:"Ordnung an der Apotheke, Rezept-Privatsphäre",xp:10,euro:200}],
 lod:{high:28,medium:55,low:95,safeProps:40,
  fa:"جزئیات بیمارستان نزدیک کامل، دور ساده؛ روی S23 Ultra باید روان بماند",
  de:"Krankenhaus-Details nah vollständig, fern einfach; auf dem S23 Ultra flüssig"},
 glb:{status:"planned",enabled:false,licenseStatus:"unverified",
  fa:"مدل GLB بیمارستان هنوز مجوز تأییدشده ندارد؛ ساختمان فعلی بازی نمایش داده می‌شود",
  de:"Kein lizenzgeprüftes Krankenhaus-GLB; das prozedurale Gebäude bleibt sichtbar"}};
function hospitalDept130(id){
 for(var i=0;i<HOSPITAL130.departments.length;i++)
  if(HOSPITAL130.departments[i].id===id)return HOSPITAL130.departments[i];
 return null;}
function hospitalAudit130(){
 var ids=HOSPITAL130.departments.map(function(d){return d.id;});
 var need=["reception","ward","pharmacy","emergency","security","doctor",
  "surgery","maternity","dental","elevator"];
 return {departments:ids.length,floors:HOSPITAL130.floors.length,
  outside:HOSPITAL130.outside.length,missions:HOSPITAL130.missions.length,
  patients:HOSPITAL130.patients.length,
  complete:need.every(function(id){return ids.indexOf(id)>=0;}),
  elevator:!!hospitalDept130("elevator"),
  glbLoadable:false,glbLicense:HOSPITAL130.glb.licenseStatus};}
/* Hospital GLB audit: no unclear licence is ever loadable. The exact
   file, licence text, SHA-256, size, triangles, entrance and interior
   must be recorded before enabling; until then procedural fallback. */
function hospitalGlbAudit130(entry){
 var e=entry||null;
 if(!e&&typeof BuildingsV115!=="undefined"&&BuildingsV115.buildingModel)
   e=BuildingsV115.buildingModel("hospital");
 if(!e)return {ok:false,loadable:false,reasons:["missing-entry"],
   fallback:"procedural-hospital",licenseStatus:"unverified"};
 var v=(typeof BuildingsV115!=="undefined"&&BuildingsV115.validateBuildingAsset)?
   BuildingsV115.validateBuildingAsset(e,{requireInterior:true}):
   {ok:false,loadable:false,reasons:["validator-missing"],warnings:[]};
 return {ok:v.ok,loadable:!!v.loadable,reasons:v.reasons,warnings:v.warnings||[],
  id:e.id,status:e.status,enabled:!!e.enabled,license:e.license||null,
  claimedLicense:e.claimedLicense||null,licenseStatus:e.licenseStatus,
  source:e.source,models:e.models,fallback:"procedural-hospital",
  r128:"GLTFLoader must be injected (r128-compatible); absent loader keeps procedural hospital",
  lod:{high:28,medium:55,low:95}};}

/* ===== v131 officer hit by car + car theft + dynamic incidents ===== */
function officerHit130(speedKmh,ctx){
 ctx=ctx||{};var inj=pedestrianInjury129(speedKmh);
 return {fall:true,injury:inj,ambulance:true,police:true,
  energyLoss:Math.min(70,18+inj.level*14),
  recoverySeconds:14+inj.level*10,bloodScale:inj.bloodScale,
  companionFirstAid:true,driverFaultPct:ctx.pedestrianPhone?35:100,
  fa:"افسر زمین افتاد و مصدوم شد؛ همراه کنارش ماند، بانداژ فشاری و تماس ۱۱۲، آمبولانس و پلیس در راه‌اند",
  de:"Der Offizier ist gestürzt und verletzt; Partnerin bleibt, Druckverband, 112, Rettungswagen und Polizei unterwegs"};}
function carTheft130(ctx){
 ctx=ctx||{};var actor=ctx.actor==="citizen"?"citizen":"officer";
 var policeCar=!!ctx.policeCar;
 return {actor:actor,policeCar:policeCar,
  stars:actor==="officer"?(policeCar?2:1):0,
  alarm:true,witnessed:ctx.witnessed!==false,policeDispatch:true,
  suspect:actor==="citizen",recoverable:true,
  fa:actor==="officer"?(policeCar?"دزدیدن ماشین پلیس: +۲ ستاره و تعقیب پلیس":
    "دزدیدن ماشین شهروند: آژیر، شاهد، +۱ ستاره و تعقیب پلیس"):
    "شهروند ماشین دزدید: صاحب و شاهد گزارش می‌دهند، پلیس تعقیب می‌کند، افسر امن مشاهده و گزارش می‌کند",
  de:actor==="officer"?(policeCar?"Polizeiauto gestohlen: +2 Sterne, Verfolgung":
    "Bürgerauto gestohlen: Alarm, Zeugen, +1 Stern, Verfolgung"):
    "Bürger stiehlt Auto: Besitzer und Zeugen melden, Polizei verfolgt, Offizier beobachtet sicher und meldet"};}
/* Dynamic emergency incidents: seeded by server world day + season +
   weather, so every client sees the same incident schedule. Steps are
   always secure -> alarm -> help -> document -> handover. */
var INCIDENTS130=[
 {id:"traffic-accident",icon:"💥",fa:"تصادف رانندگی",de:"Verkehrsunfall",
  services:["police","ambulance"],seasons:["spring","summer","autumn","winter"]},
 {id:"medical-collapse",icon:"🚑",fa:"بیهوشی شهروند در خیابان",de:"Kollaps auf der Straße",
  services:["ambulance"],seasons:["spring","summer","autumn","winter"]},
 {id:"fire-smoke",icon:"🔥",fa:"دود و آتش‌سوزی ساختمان",de:"Rauch und Gebäudebrand",
  services:["fire","police","ambulance"],seasons:["spring","summer","autumn","winter"]},
 {id:"car-theft",icon:"🚗",fa:"دزدی ماشین توسط شهروند",de:"Autodiebstahl durch Bürger",
  services:["police"],seasons:["spring","summer","autumn","winter"]},
 {id:"suspicious-bag",icon:"🎒",fa:"کیف بی‌صاحب مشکوک",de:"Verdächtiger herrenloser Koffer",
  services:["police"],seasons:["spring","summer","autumn","winter"]},
 {id:"lost-child",icon:"🧒",fa:"کودک گمشده",de:"Vermisstes Kind",
  services:["police"],seasons:["spring","summer","autumn","winter"]},
 {id:"heat-collapse",icon:"🥵",fa:"گرمازدگی در پارک",de:"Hitzekollaps im Park",
  services:["ambulance"],seasons:["summer"]},
 {id:"ice-fall",icon:"🧊",fa:"سرخوردن روی یخ و شکستگی",de:"Sturz auf Eis mit Verletzung",
  services:["ambulance"],seasons:["winter"]},
 {id:"storm-damage",icon:"🌧️",fa:"طوفان، درخت افتاده و آب‌گرفتگی",de:"Sturm, umgestürzter Baum, Wasser",
  services:["fire","police"],seasons:["autumn","spring"]},
 {id:"crowd-crush",icon:"👥",fa:"ازدحام خطرناک در ورودی",de:"Gefährliches Gedränge am Eingang",
  services:["police","ambulance"],seasons:["summer","spring"]}];
var INCIDENT_STEPS130=[
 {id:"secure",fa:"صحنه را امن کن و فاصله بگیر",de:"Szene sichern, Abstand halten"},
 {id:"alarm",fa:"۱۱۲ / ۱۱۰ و اعلام دقیق مکان",de:"112 / 110 mit genauer Ortsangabe"},
 {id:"help",fa:"کمک اولیه و آرام‌سازی بدون زور اضافی",de:"Erste Hilfe und Beruhigung ohne unnötige Gewalt"},
 {id:"document",fa:"عکس، شاهد و یادداشت 5W",de:"Fotos, Zeugen, 5W-Notizen"},
 {id:"handover",fa:"تحویل به پلیس/آمبولانس/آتش‌نشانی و گزارش",de:"Übergabe an Polizei/Rettung/Feuerwehr und Bericht"}];
function incidentFor130(worldDay,seasonId,weather,slot){
 var pool=INCIDENTS130.filter(function(x){
   return x.seasons.indexOf(seasonId||"spring")>=0;});
 var h=hash130("incident-"+Math.floor(finiteOr(worldDay,0))+"-"+
   (seasonId||"")+"-"+(weather||"")+"-"+Math.floor(finiteOr(slot,0)));
 var inc=pool[h%pool.length];
 return {id:inc.id,icon:inc.icon,fa:inc.fa,de:inc.de,
  services:inc.services.slice(),steps:INCIDENT_STEPS130.slice(),
  worldDay:Math.floor(finiteOr(worldDay,0)),season:seasonId||null,
  weather:weather||null,
  fa2:"حادثهٔ پویا: "+inc.fa+" — امن‌کردن، اعلام، کمک، مستندسازی، تحویل",
  de2:"Dynamischer Vorfall: "+inc.de+" — sichern, melden, helfen, dokumentieren, übergeben"};}
function incidentReward130(doneSteps,totalSteps){
 var d=Math.max(0,Math.floor(finiteOr(doneSteps,0)));
 var tot=Math.max(1,Math.floor(finiteOr(totalSteps,5)));
 var ratio=Math.min(1,d/tot);
 return {xp:Math.round(15*ratio),euro:Math.round(300*ratio),
  complete:d>=tot,ratio:ratio};}

/* ===== v131 audit priorities (tests/CI/hospital/Hbf/train/HUD/GLB) ===== */
var AUDIT130=[
 {id:"hud-reward",p:"P0",fa:"HUD بدون هم‌پوشانی و پنجرهٔ جایزهٔ وسط صفحه",
  de:"HUD ohne Überlappung, Belohnungsdialog zentriert"},
 {id:"accident-officer",p:"P0",fa:"تصادف سازگار، مصدومیت افسر و آمبولانس",
  de:"Konsistente Unfälle, verletzter Offizier, Rettungswagen"},
 {id:"lanes-theft",p:"P0",fa:"خطوط منظم و دزدی ماشین با واکنش پلیس",
  de:"Disziplinierte Spuren, Autodiebstahl mit Polizeireaktion"},
 {id:"interiors-hospital",p:"P0",fa:"ورود به ساختمان‌ها و بیمارستان کامل با آسانسور",
  de:"Gebäude betreten, vollständiges Krankenhaus mit Aufzug"},
 {id:"appearance-clothing",p:"P0",fa:"یونیفرم نقش‌ها و لباس شهروند بر اساس سن/شغل/هوا",
  de:"Uniformen und Bürgerkleidung nach Alter/Beruf/Wetter"},
 {id:"world-time-seasons",p:"P0",fa:"زمان جهانی سرور و فصل‌ها؛ ساعت گوشی ملاک نیست",
  de:"Server-Weltzeit und Jahreszeiten; Handyuhr entscheidet nicht"},
 {id:"dynamic-incidents",p:"P0",fa:"حوادث پویای اضطراری با قدم‌های درست کمک",
  de:"Dynamische Notfall-Vorfälle mit richtigen Hilfeschritten"},
 {id:"hbf-train",p:"P1",fa:"Hbf و قطار: پیدا شدن، ورود، سکو، مأموریت و HUD",
  de:"Hbf und Zug: auffindbar, Eingang, Bahnsteig, Missionen, HUD"},
 {id:"tests-ci",p:"P1",fa:"تست‌ها و CI کامل؛ فایل تست و SQL شهر در گیت‌هاب بررسی شود",
  de:"Tests und CI vollständig; Testdatei und Stadt-SQL auf GitHub prüfen"},
 {id:"hospital-glb",p:"P1",fa:"GLB بیمارستان فقط با مجوز CC0 تأییدشده، وگرنه مدل فعلی",
  de:"Krankenhaus-GLB nur mit geprüfter CC0-Lizenz, sonst prozedural"},
 {id:"glb-polish",p:"P2",fa:"نمونهٔ GLB و پولیش بصری بعد از مجوز و تست S23",
  de:"GLB-Beispiel und Politur erst nach Lizenz- und S23-Test"}];
function auditPriorities130(p){
 return AUDIT130.filter(function(x){return !p||x.p===p;});}

/* ===== v131 apartment walkability registry ===== */
var WALK130={
 toilet:{approach:{x:-4.9,z:2.72},target:{x:-5.55,z:2.72},
  fa:"مسیر توالت باز است؛ کمد دیگر جلوی توالت نیست",
  de:"Weg zum WC frei; der Schrank blockiert das WC nicht mehr"},
 bathroom:{approach:{x:-4.9,z:4.65},target:{x:-5.55,z:4.65},
  fa:"مسیر حمام و دوش باز است",de:"Weg zu Bad und Dusche frei"},
 gym:{approach:{x:2.2,z:-2.2},target:{x:3.05,z:-3.35},
  fa:"ورود به باشگاه آپارتمان باز است؛ روی تشک می‌توان ایستاد",
  de:"Wohnungs-Gym betretbar; man kann auf der Matte stehen"}};
function walkable130(colliders){
 var out={};
 Object.keys(WALK130).forEach(function(k){
  var w=WALK130[k];
  function blocked(p){return (colliders||[]).some(function(c){
    return p.x>c.minX&&p.x<c.maxX&&p.z>c.minZ&&p.z<c.maxZ;});}
  out[k]={approachFree:!blocked(w.approach),targetFree:!blocked(w.target),
   fa:w.fa,de:w.de};});
 out.ok=Object.keys(WALK130).every(function(k){
   return out[k].approachFree&&out[k].targetFree;});
 return out;}

/* ===== v131 City Crime Faction War (Issue #13) =====
   Rival crime factions fight over territory in Goldstadt. The officer
   NEVER joins a faction, takes bribes or fights their war: the job is
   protect citizens, keep distance, de-escalate, call police (110),
   preserve evidence and report. Tension is seeded by server world day
   so every client sees the same situation; police/prosecutor response
   lowers tension over world days. Educational, NEEDS_LEGAL_REVIEW. */
var FACTIONS130=[
 {id:"don-vito",fa:"شبکهٔ دون ویتو",de:"Netzwerk von Don Vito",boss:"Don Vito Moretti",
  territoryFa:"انبار و بندر",territoryDe:"Lager und Hafen",x:70,z:9.4,members:15,
  crimeFa:"اخاذی، قاچاق و پول‌شویی",crimeDe:"Erpressung, Schmuggel, Geldwäsche"},
 {id:"hafen-wolfe",fa:"گرگ‌های بندر",de:"Hafen-Wölfe",boss:"Rico Brandt",
  territoryFa:"بندر و لجستیک",territoryDe:"Hafen und Logistik",x:84,z:-29,members:9,
  crimeFa:"سرقت بار و دزدی ماشین",crimeDe:"Frachtdiebstahl und Autodiebstahl"},
 {id:"nacht-falken",fa:"شاهین‌های شب",de:"Nacht-Falken",boss:"Seda Yilmaz",
  territoryFa:"دیسکو و مرکز خرید",territoryDe:"Disco und Einkaufszentrum",x:80,z:-20,members:7,
  crimeFa:"مواد، تهدید و درگیری شبانه",crimeDe:"Drogen, Drohungen, nächtliche Schlägereien"}];
var FACTION_MISSIONS130=[
 {id:"protect-citizens",fa:"حفاظت از شهروندان و تخلیهٔ امن محل درگیری",
  de:"Bürger schützen und Konfliktort sicher räumen",xp:15,euro:300},
 {id:"observe-report",fa:"مشاهده از فاصلهٔ امن و گزارش دقیق به پلیس ۱۱۰",
  de:"Aus sicherer Distanz beobachten und genau der Polizei melden (110)",xp:15,euro:300},
 {id:"witness-protection",fa:"حفاظت از شاهد و جلوگیری از تهدید او",
  de:"Zeugen schützen und Einschüchterung verhindern",xp:15,euro:300},
 {id:"evidence",fa:"حفظ صحنه و مدرک تا رسیدن پلیس، بدون دست‌کاری",
  de:"Tatort und Beweise bis zur Polizei sichern, nichts verändern",xp:10,euro:200},
 {id:"deescalate",fa:"آرام‌سازی هواداران دو گروه بدون ورود به جنگ آن‌ها",
  de:"Anhänger beider Gruppen beruhigen, ohne in ihren Krieg einzutreten",xp:20,euro:400}];
function factionWar130(worldDay,policePressure){
 var d=Math.max(0,Math.floor(finiteOr(worldDay,0)));
 var pressure=Math.max(0,Math.min(60,finiteOr(policePressure,0)));
 var base=35+((d*37)%45); /* deterministic daily tension 35..79 */
 var tension=Math.max(5,Math.min(95,base-pressure));
 var level=tension>=70?"war":(tension>=50?"clashes":(tension>=30?"tension":"calm"));
 var hot=FACTIONS130[hash130("faction-"+d)%FACTIONS130.length];
 return {worldDay:d,tension:tension,level:level,hotspot:hot,
  playerCanJoin:false,bribes:false,
  fa:level==="war"?"درگیری شدید گروه‌ها در "+hot.territoryFa+"؛ شهروندان را دور کن، ۱۱۰، مشاهدهٔ امن":
     level==="clashes"?"زدوخورد گروه‌ها در "+hot.territoryFa+"؛ حفاظت از مردم و گزارش به پلیس":
     level==="tension"?"تنش بین گروه‌ها در "+hot.territoryFa+"؛ گشت و مشاهدهٔ دقیق":
     "شهر آرام است؛ پلیس و دادستانی فشار را نگه داشته‌اند",
  de:level==="war"?"Schwere Bandenkämpfe: "+hot.territoryDe+"; Bürger wegbringen, 110, sicher beobachten":
     level==="clashes"?"Bandenschlägerei: "+hot.territoryDe+"; Menschen schützen, Polizei melden":
     level==="tension"?"Spannung zwischen Banden: "+hot.territoryDe+"; Streife und genaue Beobachtung":
     "Die Stadt ist ruhig; Polizei und Staatsanwaltschaft halten den Druck",
  missions:FACTION_MISSIONS130.slice()};}


/* ===== v131 Autonomous AI citizens (Issue #14) =====
   Utility AI: each citizen weighs needs (sleep, food, work, social,
   safety, fun, health) against time, weather, season, morale, money
   and memory, then picks a goal and a place. Deterministic per
   citizen + world day + hour, so every client agrees; relationships
   and memory of the officer change trust and dialogue. No real AI
   service, no profiling: decisions use needs and situation only. */
var AI_NEEDS130=["sleep","food","work","social","safety","fun","health"];
var AI_GOALS130={
 sleep:{fa:"خواب و استراحت در خانه",de:"Schlafen und Erholung zu Hause",place:"houses"},
 food:{fa:"خرید و غذا",de:"Einkaufen und Essen",place:"supermarket"},
 work:{fa:"سر کار رفتن",de:"Zur Arbeit gehen",place:"work"},
 social:{fa:"دیدار دوست و خانواده در پارک",de:"Freunde und Familie im Park treffen",place:"park"},
 safety:{fa:"جای امن و نزدیک پلیس",de:"Sicherer Ort nahe der Polizei",place:"police"},
 fun:{fa:"تفریح، سینما یا جشنواره",de:"Freizeit, Kino oder Festival",place:"cinema"},
 health:{fa:"پزشک و داروخانه",de:"Arzt und Apotheke",place:"hospital"}};
function citizenAi130(citizen,ctx){
 ctx=ctx||{};
 var hour=Math.floor(finiteOr(ctx.minutes,600)/60)%24;
 var seed=hash130("ai-"+(citizen&&citizen.id)+"-"+finiteOr(ctx.worldDay,0)+"-"+hour);
 var morale=finiteOr(ctx.morale,60),weather=ctx.weather||"clear";
 var scores={
  sleep:(hour<6||hour>=22)?90:(hour>=20?45:8),
  food:(hour===7||hour===12||hour===18)?80:25,
  work:(hour>=8&&hour<17)?75:5,
  social:(hour>=17&&hour<22)?60:20,
  safety:finiteOr(ctx.tension,0)>=50?85:(weather==="fog"?40:15),
  fun:(hour>=18&&hour<23)?55:12,
  health:finiteOr(ctx.healthNeed,0)>60?88:10};
 if(weather==="rain"||weather==="snow"){scores.fun-=25;scores.sleep+=15;scores.social-=15;}
 if(morale<35){scores.social-=20;scores.safety+=20;}
 if(ctx.season==="summer")scores.fun+=12;
 if(ctx.season==="winter")scores.sleep+=10;
 AI_NEEDS130.forEach(function(n,i){scores[n]+=(seed>>(i*3))%11;});
 var best=AI_NEEDS130.slice().sort(function(a,b){return scores[b]-scores[a];})[0];
 var goal=AI_GOALS130[best];
 var trust=Math.max(0,Math.min(100,50+finiteOr(ctx.memoryHelp,0)*8-
   finiteOr(ctx.memoryHarm,0)*15));
 return {need:best,scores:scores,goalFa:goal.fa,goalDe:goal.de,
  place:goal.place==="work"?(citizen&&citizen.work)||"shops":goal.place,
  trust:trust,
  fa:"هدف الان: "+goal.fa+" · اعتماد به افسر: "+trust+"٪",
  de:"Aktuelles Ziel: "+goal.de+" · Vertrauen zum Offizier: "+trust+"%"};}
function relationship130(a,b,worldDay){
 var h=hash130("rel-"+a+"-"+b+"-"+Math.floor(finiteOr(worldDay,0)/7));
 var kinds=[{fa:"دوست",de:"Freundschaft"},{fa:"همکار",de:"Kollegen"},
  {fa:"همسایه",de:"Nachbarn"},{fa:"خانواده",de:"Familie"},
  {fa:"آشنا",de:"Bekannte"}];
 var k=kinds[h%kinds.length];
 return {kindFa:k.fa,kindDe:k.de,closeness:30+(h%70)};}

/* ===== v131 Elections, protests, festivals (Issue #15) =====
   Mayor election every 90 world days (one season), peaceful protest
   is a protected right (Art. 8 GG) the officer protects, seasonal
   festivals need crowd safety. Officer role: protect, de-escalate,
   keep routes free, report; never suppress lawful assembly. */
var ELECTION130={cycleDays:90,
 candidates:[{name:"Rayan Rashidi",fa:"رایان رشیدی (شهردار فعلی)",de:"Rayan Rashidi (amtierender Bürgermeister)"},
  {name:"Anna Weber",fa:"آنا وبر",de:"Anna Weber"},
  {name:"Sofia Klein",fa:"سوفیا کلاین",de:"Sofia Klein"}],
 fa:"انتخابات شهردار هر ۹۰ روز جهان؛ رأی مخفی در شهرداری",
 de:"Bürgermeisterwahl alle 90 Welttage; geheime Wahl im Rathaus"};
function election130(worldDay,vote){
 var d=Math.max(0,Math.floor(finiteOr(worldDay,0)));
 var phase=d%ELECTION130.cycleDays;
 var results=ELECTION130.candidates.map(function(c,i){
   var votes=20+((hash130("vote-"+Math.floor(d/90)+"-"+c.name))%35)+
     (vote===c.name?1:0);
   return {name:c.name,fa:c.fa,de:c.de,votes:votes};});
 var winner=results.slice().sort(function(a,b){return b.votes-a.votes;})[0];
 return {worldDay:d,phase:phase,electionDay:phase===0,
  daysLeft:phase===0?0:ELECTION130.cycleDays-phase,
  candidates:ELECTION130.candidates,results:results,
  winner:phase===0?winner:null,fa:ELECTION130.fa,de:ELECTION130.de};}
var PROTEST130={rightFa:"تظاهرات صلح‌آمیز حق قانون اساسی است (ماده ۸ قانون اساسی)؛ افسر از آن محافظت می‌کند",
 rightDe:"Friedliche Versammlung ist Grundrecht (Art. 8 GG); der Offizier schützt sie",
 missions:[{id:"protect-assembly",fa:"حفاظت از تجمع صلح‌آمیز و مسیر راهپیمایی",
   de:"Friedliche Versammlung und Route schützen",xp:15,euro:300},
  {id:"counter-demo",fa:"جدا نگه‌داشتن دو گروه مخالف بدون خشونت",
   de:"Gegendemonstrationen gewaltfrei trennen",xp:20,euro:400},
  {id:"traffic",fa:"آزاد نگه‌داشتن مسیر آمبولانس و آتش‌نشانی",
   de:"Rettungswege frei halten",xp:10,euro:200},
  {id:"deescalate",fa:"گفت‌وگو با برگزارکننده و آرام‌سازی",
   de:"Mit Veranstalter sprechen und deeskalieren",xp:15,euro:300}]};
var FESTIVALS130=[
 {id:"spring-fest",season:"spring",fa:"جشن بهار شهر طلا",de:"Frühlingsfest Goldstadt",place:"plaza"},
 {id:"summer-fest",season:"summer",fa:"جشن تابستان و کنسرت پارک",de:"Sommerfest und Parkkonzert",place:"park"},
 {id:"autumn-market",season:"autumn",fa:"بازار پاییزهٔ شهر طلا",de:"Herbstmarkt Goldstadt",place:"market"},
 {id:"winter-market",season:"winter",fa:"بازار زمستانی و چراغ‌های شهر",de:"Wintermarkt und Stadtlichter",place:"plaza"}];
function festival130(seasonId){
 return FESTIVALS130.filter(function(f){return f.season===seasonId;})[0]||
  FESTIVALS130[0];}
var FESTIVAL_MISSIONS130=[
 {id:"crowd-flow",fa:"جریان جمعیت و خروج‌های اضطراری آزاد",de:"Besucherfluss und Notausgänge frei",xp:15,euro:300},
 {id:"lost-child",fa:"کودک گمشده در جشنواره",de:"Vermissten Kind auf dem Fest",xp:15,euro:300},
 {id:"entry-check",fa:"کنترل ورودی با احترام و بدون تبعیض",de:"Einlasskontrolle respektvoll, ohne Diskriminierung",xp:10,euro:200},
 {id:"medical",fa:"کمک پزشکی و آب در گرمای جشن",de:"Medizinische Hilfe und Wasser bei Hitze",xp:10,euro:200}];

/* ===== v131 Christmas & New Year (Issue #16, removed 2 January) =====
   Seasonal city event: decorations, tree, winter market and missions
   from 20 December to 1 January, automatically removed on 2 January.
   Respectful and inclusive: greetings for everyone, no forced ritual. */
var CHRISTMAS130={fromMonth:12,fromDay:20,toMonth:1,toDay:1,removeMonth:1,removeDay:2,
 fa:"کریسمس و سال نو شهر طلا: درخت، چراغ‌ها و بازار زمستانی",
 de:"Weihnachten und Neujahr in Goldstadt: Baum, Lichter, Wintermarkt",
 greetingFa:"کریسمس و سال نوی مبارک برای همهٔ شهروندان شهر طلا 🎄",
 greetingDe:"Frohe Weihnachten und ein gutes neues Jahr für alle in Goldstadt 🎄",
 missions:[{id:"tree-safety",fa:"ایمنی درخت و چراغ‌های میدان",de:"Sicherheit von Baum und Lichtern am Platz",xp:10,euro:200},
  {id:"market-crowd",fa:"جمعیت بازار زمستانی و مسیر خروج",de:"Wintermarkt: Besucher und Ausgänge",xp:15,euro:300},
  {id:"fireworks",fa:"ایمنی آتش‌بازی سال نو، فاصله و آتش‌نشانی",de:"Silvester-Feuerwerk: Abstand und Feuerwehr",xp:15,euro:300},
  {id:"help-elderly",fa:"کمک به سالمندان در سرما و برف",de:"Älteren bei Kälte und Schnee helfen",xp:10,euro:200}]};
function christmasEvent130(month,day){
 var m=Math.floor(finiteOr(month,0)),d=Math.floor(finiteOr(day,0));
 var active=(m===12&&d>=20)||(m===1&&d===1);
 return {active:active,removed:m===1&&d>=2,
  fa:active?CHRISTMAS130.fa:"رویداد کریسمس تمام شد و تزئینات در ۲ ژانویه برداشته شد",
  de:active?CHRISTMAS130.de:"Weihnachtsevent beendet, Dekoration am 2. Januar entfernt",
  greetingFa:CHRISTMAS130.greetingFa,greetingDe:CHRISTMAS130.greetingDe,
  missions:active?CHRISTMAS130.missions:[]};}

/* Silvester fireworks: city show 31 Dec evening to 1 Jan 01:00,
   officer keeps safe distance, protects children/animals, fire
   brigade ready; private fireworks only where/when allowed. */
var FIREWORKS130={fa:"آتش‌بازی سیلوستر شهر طلا",de:"Silvester-Feuerwerk Goldstadt",
 safetyFa:"فاصلهٔ امن، کودکان و حیوانات دور، آتش‌نشانی آماده، فقط در زمان و مکان مجاز",
 safetyDe:"Sicherer Abstand, Kinder und Tiere weg, Feuerwehr bereit, nur wo und wann erlaubt"};
function fireworks130(month,day,hour){
 var m=Math.floor(finiteOr(month,0)),d=Math.floor(finiteOr(day,0)),
     h=Math.floor(finiteOr(hour,0));
 var show=(m===12&&d===31&&h>=18)||(m===1&&d===1&&h<1);
 var season=(m===12&&d>=27&&d<=31);
 return {show:show,season:season,
  fa:show?"🎆 "+FIREWORKS130.fa+" شروع شد؛ "+FIREWORKS130.safetyFa:
     season?"🎆 روزهای سیلوستر ۲۷ تا ۳۱ دسامبر؛ آتش‌بازی اصلی شب ۳۱ دسامبر ساعت ۱۸ به بعد":
     "آتش‌بازی سیلوستر فقط شب ۳۱ دسامبر تا ۱ ژانویه ساعت ۱",
  de:show?"🎆 "+FIREWORKS130.de+" läuft; "+FIREWORKS130.safetyDe:
     season?"🎆 Silvester-Tage 27.–31. Dezember; Hauptfeuerwerk 31.12. ab 18 Uhr":
     "Silvester-Feuerwerk nur 31.12. bis 01.01. 01:00 Uhr"};}

/* ===== v131 building interiors (Issue #18): army, bank, hospital,
   police, museum, Rathaus, supermarket. Detailed rooms/props/staff/
   access/missions; officer+partner enter together, missions open
   after entry. Hospital keeps its full v131 floors. ===== */
function room131(id,fa,de,props,staffFa){return {id:id,fa:fa,de:de,props:props,staffFa:staffFa};}
function mission131(id,fa,de,xp,euro,domain){return {id:id,fa:fa,de:de,xp:xp,euro:euro,domain:domain};}
var INTERIORS131={
 army:{icon:"🪖",fa:"پادگان شهر طلا",de:"Kaserne Goldstadt",
  accessFa:"ورود فقط با کارت مهمان و همراه سرباز نگهبان؛ ارتش پلیس داخلی نیست و فقط در بحران با Amtshilfe کمک می‌کند",
  accessDe:"Nur mit Besucherausweis und Begleitung; Bundeswehr ist keine Polizei, Amtshilfe nur in Krisen",
  rooms:[room131("guardroom","اتاق نگهبانی و کنترل ورود","Wachraum & Zugangskontrolle",["barrier","visitor-passes","radio","logbook"],"سرباز نگهبان: کارت مهمان و ثبت ورود"),
   room131("command","دفتر فرماندهی ژنرال مارکوس ولف","Kommandeur-Büro, General Markus Wolf",["desk","map","flags","phone"],"ژنرال مارکوس ولف، فرمانده پادگان"),
   room131("barracks","خوابگاه سربازان","Mannschaftsunterkunft",["beds","lockers","uniforms"],"سربازان با درجه‌های مختلف"),
   room131("equipment","انبار تجهیزات (قفل)","Gerätekammer (verschlossen)",["helmets","vests","radios","first-aid"],"مسئول تجهیزات؛ تحویل فقط با امضا"),
   room131("canteen","غذاخوری پادگان","Truppenküche",["tables","counter","menu"],"آشپز و سربازان در صف غذا"),
   room131("medical","بهداری پادگان","Sanitätsbereich",["bed","cabinet","stretcher"],"بهیار نظامی")],
  missions:[mission131("army-gate","کنترل ورود مهمان بدون کارت در دروازه پادگان","Besucher ohne Ausweis am Kasernentor",15,300,"recht"),
   mission131("army-crisis","هماهنگی Amtshilfe ارتش و پلیس در سیل شهر","Amtshilfe Bundeswehr/Polizei beim Hochwasser",20,500,"konzept"),
   mission131("army-lost","پیدا کردن کودک گمشده در روز بازدید پادگان","Vermisstes Kind beim Tag der offenen Kaserne",15,300,"verhalten")]},
 bank:{icon:"🏦",fa:"بانک شهر طلا",de:"Goldstadt Bank",
  accessFa:"سالن مشتری آزاد است؛ خزانه و اتاق سرور ورود ممنوع، فقط کارمند بانک و پلیس در حادثه",
  accessDe:"Kundenhalle offen; Tresor/Serverraum kein Zutritt, nur Bankpersonal und Polizei im Einsatz",
  rooms:[room131("counter","باجه و صندوق","Schalter & Kasse",["counter","queue-display","cameras"],"سوفیا کلاین، مدیر بانک و کارمندان باجه"),
   room131("waiting","سالن انتظار مشتریان","Wartebereich",["chairs","plants","brochures"],"مشتریان با نوبت"),
   room131("atm","خودپردازها","Geldautomaten",["atm","camera","signs"],"مشتریان؛ مراقب حریم PIN"),
   room131("advisory","اتاق مشاوره و حساب","Beratungszimmer",["desk","computer","safe-deposit-info"],"مشاور بانک: حساب جاری و پس‌انداز"),
   room131("vault-door","در خزانه (ورود ممنوع)","Tresortür (kein Zutritt)",["vault-door","alarm","camera"],"نگهبان بانک؛ در فقط با دو کلید"),
   room131("security-desk","میز امنیت و مانیتورینگ","Sicherheitsdesk & Monitoring",["monitors","radio","alarm-button"],"نیروی امنیت بانک")],
  missions:[mission131("bank-alarm","آژیر سرقت بانک: محل را امن کن، شاهد نگه دار، پلیس خبر کن","Bankalarm: sichern, Zeugen halten, Polizei rufen",20,500,"recht"),
   mission131("bank-bag","کیف مشکوک کنار خودپرداز","Verdächtige Tasche am Geldautomaten",15,300,"verhalten"),
   mission131("bank-queue","مشتری عصبانی در صف باجه، تنش‌زدایی","Aufgebrachter Kunde in der Warteschlange",10,200,"kunde")]},
 hospital:{icon:"🏥",fa:"بیمارستان شهر طلا",de:"Krankenhaus Goldstadt",
  accessFa:"پذیرش و اورژانس آزاد؛ اتاق عمل و زایمان فقط کارکنان و همراه مجاز، حریم بیمار حفظ شود",
  accessDe:"Rezeption/Notaufnahme offen; OP/Kreißsaal nur Personal und Berechtigte, Privatsphäre wahren",
  rooms:[room131("reception","پذیرش و تریاژ","Rezeption & Triage",["desk","queue-display","waiting-chairs"],"پذیرش و پرستار تریاژ"),
   room131("emergency","اورژانس","Notaufnahme",["beds","monitors","stretcher"],"دکتر سارا لیندنر و تیم اورژانس"),
   room131("ward","بخش بستری","Station",["beds","nurse-station","monitors"],"پرستاران هانا، نورا و مریم"),
   room131("pharmacy","داروخانه","Apotheke",["shelves","counter","fridge"],"داروساز بیمارستان"),
   room131("surgery","اتاق عمل و ریکاوری","OP & Aufwachraum",["op-table","lamps","monitors"],"تیم جراحی؛ ورود ممنوع برای مهمان"),
   room131("maternity","زنان و زایمان","Gynäkologie & Geburtshilfe",["delivery-bed","baby-bed"],"ماما و پزشک زنان"),
   room131("dental","دندان‌پزشکی","Zahnmedizin",["dental-chair","xray"],"دندان‌پزشک"),
   room131("security","امنیت و کنترل دوربین","Sicherheit & Monitoring",["monitors","radio","logbook"],"مسئول شیفت امنیت بیمارستان")],
  missions:[mission131("hosp-aggressive","مراجعه‌کننده پرخاشگر در پذیرش بیمارستان","Aggressiver Besucher an der Rezeption",15,300,"verhalten"),
   mission131("hosp-access","کنترل دسترسی در اتاق عمل","Zugangskontrolle zum OP",15,300,"recht"),
   mission131("hosp-lost","همراه گمشده بیمار در راهرو","Vermisster Angehöriger im Flur",10,200,"kunde")]},
 police:{icon:"🚔",fa:"ایستگاه پلیس شهر طلا",de:"Polizeistation Goldstadt",
  accessFa:"پذیرش عمومی آزاد؛ سلول، مدارک و بازجویی فقط پلیس و افراد مجاز با ثبت رسمی",
  accessDe:"Empfang öffentlich; Zellen, Beweismittel, Vernehmung nur Polizei/Berechtigte mit Protokoll",
  rooms:[room131("reception","پذیرش و گزارش جرم","Empfang & Anzeigenaufnahme",["desk","forms","waiting-chairs"],"مأمور پذیرش؛ ثبت گزارش شهروندان"),
   room131("chief","دفتر رئیس پلیس لنا مایر","Büro Polizeichefin Lena Meyer",["desk","map","radio"],"لنا مایر، رئیس پلیس شهر"),
   room131("cells","سلول‌های بازداشت موقت","Gewahrsamszellen",["bed","toilet","camera","hatch"],"نگهبان سلول؛ حقوق بازداشت‌شده حفظ شود"),
   room131("evidence","اتاق مدارک و اشیای توقیفی","Beweismittelraum",["shelves","sealed-bags","logbook"],"مسئول مدارک؛ زنجیره نگهداری ثبت شود"),
   room131("interrogation","اتاق بازجویی","Vernehmungsraum",["table","recorder","mirror"],"بازجو و وکیل یولیان کروگر در صورت درخواست"),
   room131("victim","اتاق حمایت از قربانی","Opferschutzraum",["sofa","tissues","info"],"مشاور قربانی؛ فضای آرام و خصوصی"),
   room131("control","اتاق کنترل و بی‌سیم Leitstelle","Leitstelle & Funk",["monitors","map","radio"],"اپراتور Leitstelle و اعزام گشت")],
  missions:[mission131("police-handover","تحویل مظنون و گزارش کامل به پلیس","Verdächtigen mit Bericht an Polizei übergeben",15,300,"recht"),
   mission131("police-victim","همراهی قربانی تا اتاق حمایت","Opfer in den Opferschutzraum begleiten",10,200,"verhalten"),
   mission131("police-evidence","ثبت زنجیره نگهداری مدرک سرقت","Beweiskette beim Diebstahl dokumentieren",15,300,"konzept")]},
 museum:{icon:"🏛️",fa:"موزه شهر طلا",de:"Museum Goldstadt",
  accessFa:"سالن‌ها با بلیت آزاد؛ انبار آثار فقط کارکنان، عکس با فلاش ممنوع",
  accessDe:"Säle mit Ticket offen; Depot nur Personal, Fotografieren ohne Blitz",
  rooms:[room131("foyer","سرسرا و بلیت‌فروشی","Foyer & Kasse",["desk","tickets","cloakroom"],"کارمند موزه و نگهبان ورودی"),
   room131("history","سالن تاریخ شهر طلا","Stadtgeschichte",["vitrines","old-map","coins"],"راهنمای موزه و بازدیدکنندگان"),
   room131("art","گالری هنر","Kunstgalerie",["paintings","sculptures","benches"],"هنردوستان و دانش‌آموزان"),
   room131("goldstadt-exhibit","نمایشگاه طلای شهر","Goldstadt-Ausstellung",["gold-model","glass-case","alarm"],"اثر اصلی با شیشه ضدسرقت و آلارم"),
   room131("kids","بخش کودکان و آموزش","Kinder- & Lernbereich",["tables","models","puzzles"],"مربی موزه و خانواده‌ها"),
   room131("storage","انبار آثار (کارکنان)","Depot (nur Personal)",["crates","shelves","climate"],"موزه‌دار؛ دما و رطوبت کنترل شود"),
   room131("security","امنیت و دوربین‌ها","Sicherheit & Kameras",["monitors","radio"],"نیروی امنیت موزه")],
  missions:[mission131("museum-alarm","آلارم ویترین طلای شهر در شب","Alarm an der Gold-Vitrine in der Nacht",20,500,"recht"),
   mission131("museum-lost","کودک گمشده در گالری هنر","Vermisster Kind in der Kunstgalerie",10,200,"verhalten"),
   mission131("museum-crowd","ازدحام روز نمایشگاه و کنترل ورودی","Andrang am Ausstellungstag, Einlasskontrolle",15,300,"konzept")]},
 rathaus:{icon:"🏛️",fa:"شهرداری شهر طلا",de:"Rathaus Goldstadt",
  accessFa:"دفتر شهروندی آزاد؛ دفتر شهردار و آرشیو با قرار و ثبت ورود",
  accessDe:"Bürgerbüro offen; Bürgermeisterbüro/Archiv nur mit Termin und Anmeldung",
  rooms:[room131("buergerbuero","دفتر شهروندی و ثبت احوال","Bürgerbüro & Melderegister",["desk","queue-display","forms"],"خانم وبر: ثبت آدرس و شناسنامه شهر"),
   room131("standesamt","دفتر ثبت ازدواج","Standesamt",["ceremony-table","rings","register"],"مأمور ثبت ازدواج؛ مراسم رسمی"),
   room131("mayor-office","دفتر شهردار رایان رشیدی","Büro Bürgermeister Rayan Rashidi",["desk","flag","city-model"],"شهردار رایان رشیدی"),
   room131("stadtkasse","صندوق شهر و مالیات ۱۹٪","Stadtkasse & Steuer 19 %",["counter","ledger","safe"],"مسئول Stadtkasse؛ درآمد و هزینه شهر"),
   room131("council","سالن شورای شهر","Ratssaal",["long-table","microphones","flags"],"اعضای شورا و شهروندان در جلسه علنی"),
   room131("election","دفتر انتخابات","Wahlamt",["ballot-box","posters","lists"],"مسئول انتخابات شهرداری"),
   room131("archive","آرشیو اسناد شهر","Stadtarchiv",["shelves","boxes","scanner"],"آرشیودار؛ سند فقط با مجوز")],
  missions:[mission131("rathaus-protest","تجمع صلح‌آمیز جلوی شهرداری، حفاظت از حق تجمع","Friedliche Versammlung vor dem Rathaus schützen",15,300,"recht"),
   mission131("rathaus-wedding","امنیت مراسم ازدواج شلوغ در Standesamt","Sicherheit bei großer Hochzeit im Standesamt",10,200,"kunde"),
   mission131("rathaus-election","حفاظت از صندوق رأی انتخابات شهردار","Wahlurne der Bürgermeisterwahl sichern",15,300,"konzept")]},
 supermarket:{icon:"🛒",fa:"سوپرمارکت شهر طلا",de:"Supermarkt Goldstadt",
  accessFa:"فروشگاه آزاد؛ انبار و دفتر فقط کارکنان، بازرسی کیف فقط با رضایت یا پلیس",
  accessDe:"Markt offen; Lager/Büro nur Personal, Taschenkontrolle nur mit Einwilligung oder Polizei",
  rooms:[room131("entrance","ورودی و سبدها","Eingang & Körbe",["baskets","carts","offers"],"نگهبان ورودی و مشتریان"),
   room131("aisles","راهروهای کالا","Warenregale",["shelves","price-tags","cameras"],"کارمندان چیدن کالا"),
   room131("fresh","بخش تازه: نان، میوه، گوشت","Frischetheke",["bread","fruit","meat-counter"],"فروشنده بخش تازه"),
   room131("checkout","صندوق‌ها","Kassen",["checkout","card-reader","queue"],"صندوق‌دار و صف مشتریان"),
   room131("bottle-return","دستگاه پس‌دادن بطری","Pfandautomat",["machine","crates"],"مشتریان با بطری Pfand"),
   room131("storage","انبار و بارگیری","Lager & Anlieferung",["pallets","forklift","cold-room"],"انباردار؛ در بارگیری فقط کارکنان"),
   room131("office","دفتر و امنیت فروشگاه","Büro & Marktsicherheit",["monitors","safe","radio"],"مدیر فروشگاه و نیروی امنیت")],
  missions:[mission131("market-theft","سرقت از فروشگاه و بازداشت موقت قانونی §127","Ladendiebstahl und vorläufige Festnahme §127",15,300,"recht"),
   mission131("market-drunk","مشتری مست و مزاحم در صندوق","Betrunkener, störender Kunde an der Kasse",10,200,"verhalten"),
   mission131("market-child","کودک گمشده بین راهروها","Vermisster Kind zwischen den Regalen",10,200,"kunde")]}
};
function interior131(id){return INTERIORS131[id]||null;}
function interiorsAudit131(){
 var ids=Object.keys(INTERIORS131);
 return {count:ids.length,ids:ids,
  allRooms:ids.every(function(id){return INTERIORS131[id].rooms.length>=6;}),
  allMissions:ids.every(function(id){return INTERIORS131[id].missions.length>=3;}),
  buildingsExist:ids.every(function(id){return !!buildingById(id);}),
  museum:buildingById("museum"),rathaus:buildingById("rathaus")};}

if(typeof document==="undefined"){if(typeof module!=="undefined")module.exports={stepPhysics:stepPhysics,recoverPlayer:recoverPlayer,SPAWN:SPAWN,nextState:nextState,nearestInteract:nearestInteract,INTERACTS:INTERACTS,BOUNDS:BOUNDS,DEFAULT_AVATAR:DEFAULT_AVATAR,RANGE_GUNS:RANGE_GUNS,rangeHitPoints:rangeHitPoints,rangeReward:rangeReward,exactAim:exactAim,safeHeight:safeHeight,CINEMA_DURATION:CINEMA_DURATION,CINEMA_PHASES:CINEMA_PHASES,CINEMA_SHOTS:CINEMA_SHOTS,CINEMA_REWARD:CINEMA_REWARD,cinemaPhase:cinemaPhase,COMPANION_KEY:COMPANION_KEY,COMPANION_LINES:COMPANION_LINES,companionLine:companionLine,companionTarget:companionTarget,companionStep:companionStep,safeCamera:safeCamera,ACADEMY_CLASSES:ACADEMY_CLASSES,CITIZEN_SCENARIOS:CITIZEN_SCENARIOS,citizenMissionToday:citizenMissionToday,WANTED_KEY:WANTED_KEY,WANTED_FINE:WANTED_FINE,WANTED_PRISON_SECONDS:WANTED_PRISON_SECONDS,WANTED_LEVELS:WANTED_LEVELS,wantedLevel:wantedLevel,createWantedState:createWantedState,sanitizeWanted:sanitizeWanted,wantedOffense:wantedOffense,wantedStep:wantedStep,wantedRelease:wantedRelease,policeRole:policeRole,policeTarget:policeTarget,SECURITY103:SECURITY103,PARKED_POLICE:PARKED_POLICE,CITY_BOUNDS:CITY_BOUNDS,CITY_DISTRICTS:CITY_DISTRICTS,CITY_ROADS:CITY_ROADS,CITY_INTERSECTIONS:CITY_INTERSECTIONS,CITY_BUILDINGS:CITY_BUILDINGS,CITY_MISSIONS:CITY_MISSIONS,CITY_MODULES:CITY_MODULES,GLB_MODELS:GLB_MODELS,districtAt:districtAt,buildingById:buildingById,buildingDoor:buildingDoor,cityColliders:cityColliders,missionById:missionById,missionLocation:missionLocation,npcStep:npcStep,npcLine:npcLine,trafficStep:trafficStep,trafficLightState:trafficLightState,envState:envState,clockText:clockText,mapProject:mapProject,CITIZEN_ROSTER:CITIZEN_ROSTER,citizenRoutine:citizenRoutine,citizenDialogue:citizenDialogue,citizenReact:citizenReact,citizenRemember:citizenRemember,citizenMemory:citizenMemory,lodLevel:lodLevel,CAREER_RANKS:CAREER_RANKS,careerState:careerState,STORY_CHAPTERS:STORY_CHAPTERS,storyState:storyState,reputationState:reputationState,reputationStep:reputationStep,economyState:economyState,RANDOM_EVENTS:RANDOM_EVENTS,randomEventFor:randomEventFor,radioLine:radioLine,TEAMMATES:TEAMMATES,radioStatus:radioStatus,SECURITY_CONTRACTS:SECURITY_CONTRACTS,contractById:contractById,contractProgress:contractProgress,makeAttemptId:makeAttemptId,enqueueSubmission:enqueueSubmission,applyServerAck:applyServerAck,retryDelayMs:retryDelayMs,outboxSummary:outboxSummary,SCENE_FOR_ZONE:SCENE_FOR_ZONE,sceneIdForZone:sceneIdForZone,createSceneState:createSceneState,transitionSceneState:transitionSceneState,tickSceneState:tickSceneState,APT107:APT107,ApartmentV107:ApartmentV107,ApartmentExitV107:ApartmentExitV107,CharacterFaceV107:CharacterFaceV107,EquipmentV112:(typeof EquipmentV112!=="undefined"?EquipmentV112:null),CharactersV113:CharactersV113,BuildingsV115:BuildingsV115,BUILDING_GLB_REGISTRY:BUILDING_GLB_REGISTRY,BUILDING_GLB_AUDIT:BUILDING_GLB_AUDIT,clampLabel118:clampLabel118,carTextAngle118:carTextAngle118,clampBalance118:clampBalance118,HEAD118:HEAD118,HBF118:HBF118,hbfSchedule118:hbfSchedule118,nextDeparture118:nextDeparture118,zugMissionById118:zugMissionById118,hbfPassengerById118:hbfPassengerById118,POLICE118:POLICE118,stgbById118:stgbById118,releaseDocument118:releaseDocument118,COURT118:COURT118,geldstrafe118:geldstrafe118,einspruchFrist118:einspruchFrist118,caseProfileText118:caseProfileText118,CHAR118:CHAR118,LIVING118:LIVING118,livingById118:livingById118,MAP_PINS119:MAP_PINS119,mapPin119:mapPin119,edgeMarker119:edgeMarker119,keyInput119:keyInput119,positionLabel119:positionLabel119,modeBadge119:modeBadge119,routePlan120:routePlan120,routeNext120:routeNext120,mapLabelLayout120:mapLabelLayout120,rewardDialog120:rewardDialog120,dialogPriority120:dialogPriority120,freshBalance121:freshBalance121,mapLabelLayout121:mapLabelLayout121,pinDestId121:pinDestId121,routeCard121:routeCard121,normalizeLabel122:normalizeLabel122,dedupeLabels122:dedupeLabels122,dedupeCards122:dedupeCards122,bidiLabel122:bidiLabel122,destKey122:destKey122,CITIZEN_FEMALE125:CITIZEN_FEMALE125,citizenIsFemale125:citizenIsFemale125,citizenSpawn125:citizenSpawn125,CITIZEN_CULL125:CITIZEN_CULL125,CITY_NAME126:CITY_NAME126,cityName126:cityName126,GOLDEN_HOUSE126:GOLDEN_HOUSE126,PRIEST126:PRIEST126,CEREMONY_VENUES126:CEREMONY_VENUES126,CITIZEN_AGES126:CITIZEN_AGES126,familyDefault126:familyDefault126,sanitizeFamily126:sanitizeFamily126,populationStats126:populationStats126,eligibleSingles126:eligibleSingles126,nextCouple126:nextCouple126,marry126:marry126,advanceFamilies126:advanceFamilies126,familySummary126:familySummary126,registry126:registry126,registryEntry126:registryEntry126,ceremonyText126:ceremonyText126,citizenAge126:citizenAge126,childAge126:childAge126,childStage126:childStage126,childScale126:childScale126,spouseOf126:spouseOf126,childrenOf126:childrenOf126,CITY_DAY_REAL_SECONDS126:CITY_DAY_REAL_SECONDS126,CITY_MINUTES_PER_REAL_SECOND126:CITY_MINUTES_PER_REAL_SECOND126,cityClockStep126:cityClockStep126,trafficLightFor126:trafficLightFor126,ROTLICHT_MISSIONS126:ROTLICHT_MISSIONS126,rotlichtMission126:rotlichtMission126,OFFICER_HOME127:OFFICER_HOME127,DOCTOR_SARA127:DOCTOR_SARA127,GOLDEN_HOUSE127:GOLDEN_HOUSE127,GOLDEN_HOUSE_WORKERS127:GOLDEN_HOUSE_WORKERS127,goldenHouseWorker127:goldenHouseWorker127,goldenHouseHealth127:goldenHouseHealth127,goldenHouseSummary127:goldenHouseSummary127,GOLDEN_HOUSE_SUPPLIES127:GOLDEN_HOUSE_SUPPLIES127,goldenHouseSupplies127:goldenHouseSupplies127,
TAX_RATE127:TAX_RATE127,citizenIncome127:citizenIncome127,incomeTax127:incomeTax127,citizenTax127:citizenTax127,workerTax127:workerTax127,cityTaxSummary127:cityTaxSummary127,CITY_EXPENSES127:CITY_EXPENSES127,cityMonthlyExpenses127:cityMonthlyExpenses127,cityBudgetDefault127:cityBudgetDefault127,sanitizeCityBudget127:sanitizeCityBudget127,advanceCityBudget127:advanceCityBudget127,cityBudgetSummary127:cityBudgetSummary127,BANK127:BANK127,citizenAccount127:citizenAccount127,workerAccount127:workerAccount127,bankSummary127:bankSummary127,MAYOR127:MAYOR127,ELECTION127:ELECTION127,electionSummary127:electionSummary127,PROSECUTOR127:PROSECUTOR127,LAWYER127:LAWYER127,JUDGE127:JUDGE127,POLICE_CHIEF127:POLICE_CHIEF127,COURT_PEOPLE127:COURT_PEOPLE127,courtPerson127:courtPerson127,HOSPITAL_STAFF127:HOSPITAL_STAFF127,FIRE_STATION127:FIRE_STATION127,FIRE_LOCATIONS127:FIRE_LOCATIONS127,fireEvent127:fireEvent127,AMUSEMENT127:AMUSEMENT127,HARBOR127:HARBOR127,SCHOOL127:SCHOOL127,UNIVERSITY127:UNIVERSITY127,MARKET127:MARKET127,AIRPORT127:AIRPORT127,planePosition127:planePosition127,ARMY127:ARMY127,REFUGEE_HOME127:REFUGEE_HOME127,refugeeSummary127:refugeeSummary127,TAXI127:TAXI127,taxiFare127:taxiFare127,RESTAURANT127:RESTAURANT127,CLEANING127:CLEANING127,cleaningTruckPosition127:cleaningTruckPosition127,STADIUM127:STADIUM127,stadiumSummary127:stadiumSummary127,MORALE_FACTORS127:MORALE_FACTORS127,CRIME_FACTORS127:CRIME_FACTORS127,citizenMorale127:citizenMorale127,moraleCrime127:moraleCrime127,MAFIA127:MAFIA127,mafiaSummary127:mafiaSummary127,MAFIA_DEST128:MAFIA_DEST128,hudBudgetLines128:hudBudgetLines128,CEMETERY127:CEMETERY127,cemeterySummary127:cemeterySummary127,MOSQUE127:MOSQUE127,CINEMA127:CINEMA127,DISCO127:DISCO127,EXTREMIST127:EXTREMIST127,extremistSummary127:extremistSummary127,JOBCENTER127:JOBCENTER127,CITIZENSHIP127:CITIZENSHIP127,citizenshipSummary127:citizenshipSummary127,LIBRARY127:LIBRARY127,MUSEUM127:MUSEUM127,POST127:POST127,MECHANIC127:MECHANIC127,CARSHOP127:CARSHOP127,BIKESHOP127:BIKESHOP127,ACCIDENT129:ACCIDENT129,vehicleProfile129:vehicleProfile129,vehiclePlate129:vehiclePlate129,obbOverlap129:obbOverlap129,impact129:impact129,severity129:severity129,damage129:damage129,occupantInjury129:occupantInjury129,pedestrianInjury129:pedestrianInjury129,brakingDistance129:brakingDistance129,honkDecision129:honkDecision129,fault129:fault129,insurance129:insurance129,dispatch129:dispatch129,accidentSteps129:accidentSteps129,accidentReport129:accidentReport129,sanitizeAccidents129:sanitizeAccidents129,distractedDriver129:distractedDriver129,LIFE129:LIFE129,sanitizeLife129:sanitizeLife129,needs129:needs129,useToilet129:useToilet129,useBathroom129:useBathroom129,sleep129:sleep129,strengthLevel129:strengthLevel129,gymTrain129:gymTrain129,combat129:combat129,arrestSearch129:arrestSearch129,DRIVING129:DRIVING129,speedFine129:speedFine129,redLightFine129:redLightFine129,trafficOffence129:trafficOffence129,sanitizeDriving129:sanitizeDriving129,drivingRecord129:drivingRecord129,WORLD_TIME130:WORLD_TIME130,SEASONS130:SEASONS130,season130:season130,weatherFor130:weatherFor130,worldTime130:worldTime130,syncOffset130:syncOffset130,interpolate130:interpolate130,LANES130:LANES130,laneFor130:laneFor130,routeLaneAudit130:routeLaneAudit130,APPEARANCE130:APPEARANCE130,uniformFor130:uniformFor130,civilianClothing130:civilianClothing130,INTERIOR_ROOMS130:INTERIOR_ROOMS130,interiorFor130:interiorFor130,interiorsAudit130:interiorsAudit130,HOSPITAL130:HOSPITAL130,hospitalDept130:hospitalDept130,hospitalAudit130:hospitalAudit130,hospitalGlbAudit130:hospitalGlbAudit130,officerHit130:officerHit130,carTheft130:carTheft130,INCIDENTS130:INCIDENTS130,INCIDENT_STEPS130:INCIDENT_STEPS130,incidentFor130:incidentFor130,incidentReward130:incidentReward130,AUDIT130:AUDIT130,auditPriorities130:auditPriorities130,WALK130:WALK130,walkable130:walkable130,FACTIONS130:FACTIONS130,FACTION_MISSIONS130:FACTION_MISSIONS130,factionWar130:factionWar130,AI_NEEDS130:AI_NEEDS130,AI_GOALS130:AI_GOALS130,citizenAi130:citizenAi130,relationship130:relationship130,ELECTION130:ELECTION130,election130:election130,PROTEST130:PROTEST130,FESTIVALS130:FESTIVALS130,festival130:festival130,FESTIVAL_MISSIONS130:FESTIVAL_MISSIONS130,CHRISTMAS130:CHRISTMAS130,christmasEvent130:christmasEvent130,FIREWORKS130:FIREWORKS130,fireworks130:fireworks130,TRAFFIC_ROUTES:TRAFFIC_ROUTES,CityAudio131:CityAudio131,INTERIORS131:INTERIORS131,interior131:interior131,interiorsAudit131:interiorsAudit131,ZUG_CREW131:ZUG_CREW131,ZUG_PHASES131:ZUG_PHASES131,trainCycle131:trainCycle131,zugbegleiterDuty131:zugbegleiterDuty131,ZUG_MISSIONS131:ZUG_MISSIONS131,zugMission131:zugMission131};return;}

function sanitizeAvatar(av){av=Object.assign({},DEFAULT_AVATAR,av||{});
  /* v107: old blue/green childish colours and mohawk migrate to black tactical */
  if(UNIFORMS.indexOf(av.uniform)<0)av.uniform=DEFAULT_AVATAR.uniform;
  if(VESTS.indexOf(av.vest)<0)av.vest=DEFAULT_AVATAR.vest;
  if(av.hair==="mohawk")av.hair="short";
  av.height=safeHeight(av.height);
  ["skin","hairColor","beardColor"].forEach(function(k){
    if(!/^#[0-9a-f]{6}$/i.test(av[k]||""))av[k]=DEFAULT_AVATAR[k];});
  return av;}
function loadAvatar(){try{var a=JSON.parse(localStorage.getItem(AVATAR_KEY)||"{}");return sanitizeAvatar(a.current||{});}catch(e){return Object.assign({},DEFAULT_AVATAR);}}
function saveAvatar(av,slot){try{var a=JSON.parse(localStorage.getItem(AVATAR_KEY)||"{}");a.current=av;if(slot){a.slots=a.slots||{};a.slots[slot]=av;}localStorage.setItem(AVATAR_KEY,JSON.stringify(a));}catch(e){}}
function loadSlot(slot){try{var a=JSON.parse(localStorage.getItem(AVATAR_KEY)||"{}");return a.slots&&a.slots[slot]?sanitizeAvatar(a.slots[slot]):null;}catch(e){return null;}}
function restoreProgress(){
  /* v107 REVERT: v83 autosave restored saved position/camera beside the
     south door; camera clamp then crushed camera <0.7m behind/above the
     characters -> shadow-only/black. Original v75 spawn was visible.
     Always open at original apartment spawn; XP/money/stage untouched. */
  var d={x:0,y:0,z:1.5,vy:0,grounded:true,airT:0,heading:Math.PI,camYaw:Math.PI,camPitch:0.42,phase:0,moving:false,sitting:false,pose:null,zone:"apartment",state:"idle",landT:0,interacting:false};
  return recoverPlayer(d,true);
}
function saveProgress(){if(!S)return;saveCompanion();try{localStorage.setItem(PROGRESS_KEY,JSON.stringify({x:S.p.x,z:S.p.z,zone:S.p.zone,heading:S.p.heading,camYaw:S.p.camYaw,camPitch:S.p.camPitch,state:S.p.state,at:Date.now()}));
  if(window.UnifiedSave)UnifiedSave.snapshot(false);}catch(e){}}
function saveOnHide(){saveProgress();if(window.UnifiedSave)UnifiedSave.snapshot(true);}

function restoreCompanion(p){
  var t=companionTarget(p);
  var d={x:t.x,z:t.z,zone:p.zone,heading:p.heading,phase:0,moving:false,
    sitting:!!p.sitting,pose:p.sitting?"sit":null,line:0,talks:0,context:"home"};
  try{var c=JSON.parse(localStorage.getItem(COMPANION_KEY)||localStorage.getItem(OLD_COMPANION_KEY)||"null");
    if(c&&BOUNDS[c.zone]&&isFinite(c.x)&&isFinite(c.z)){
      d.x=c.x;d.z=c.z;d.zone=c.zone;
      if(isFinite(c.heading))d.heading=c.heading;
      if(isFinite(c.phase))d.phase=c.phase;
      d.line=Math.max(0,Math.round(c.line||0));
      d.talks=Math.max(0,Math.round(c.talks||0));
      if(COMPANION_LINES[c.context])d.context=c.context;
    }}catch(e){}
  return companionStep(d,p,0.016);
}
function saveCompanion(){
  if(!S||!S.comp)return;
  try{localStorage.setItem(COMPANION_KEY,JSON.stringify({
    x:S.comp.x,z:S.comp.z,zone:S.comp.zone,heading:S.comp.heading,
    phase:S.comp.phase,sitting:S.comp.sitting,pose:S.comp.pose,
    line:S.comp.line,talks:S.comp.talks,context:S.comp.context,at:Date.now()}));}catch(e){}
}
function companionContext(){
  if(!S)return "general";
  if(S.range||S.cinema)return "range";
  if(S.p.sitting)return S.p.pose==="sit"&&nearestInteract(S.p.x,S.p.z)&&nearestInteract(S.p.x,S.p.z).id==="desk"?"study":"sit";
  return S.p.zone==="city"?"city":(S.p.zone==="academy"?"study":"home");
}
function companionSay(context,advance){
  if(!S||!S.comp)return;
  /* v121 one dialog at a time: companion never covers reward/panel/toast */
  if(dialogPriority120({reward:S.rewardOpen,panel:S.uiOpen,
      toast:S.toastEl&&S.toastEl.classList.contains("show"),
      companion:true})!=="companion")return;
  var ctx=context||companionContext();
  if(advance||ctx!==S.comp.context)S.comp.line=(S.comp.line||0)+1;
  S.comp.context=ctx;
  var line=companionLine(ctx,S.comp.line);
  var bubble=S.ov.querySelector(".t3d-companion-bubble");
  if(bubble){
    bubble.querySelector(".t3d-companion-text").innerHTML=
      "<b>"+COMPANION_NAME_FA+" · <span dir=\"ltr\">"+COMPANION_NAME_DE+"</span></b>"+
      "<span>"+line.fa+"</span><small dir=\"ltr\">"+line.de+"</small>";
    bubble.classList.add("show");
  }
  S.compBubbleT=5;saveCompanion(); /* v115 dialog auto-closes after 5s */
}
function companionTalk(){
  if(!S||!S.comp)return;
  S.comp.talks=(S.comp.talks||0)+1;
  companionSay(companionContext(),true);
  toast("همراهت کنارت است · Deine Partnerin ist neben dir");
}
function updateCompanion(dt){
  if(S.driving){S.compTalkT=(S.compTalkT||0)+dt;return;}
  if(!S||!S.comp)return;
  companionStep(S.comp,S.p,dt);
  if(S.compBubbleT>0){S.compBubbleT-=dt;
    if(S.compBubbleT<=0||S.uiOpen){var b=S.ov.querySelector(".t3d-companion-bubble");
      if(b)b.classList.remove("show");if(S.uiOpen)S.compBubbleT=0;}} /* v115 auto-close, never covers panel/wardrobe */
  S.compTalkT=(S.compTalkT||0)+dt;
  if(S.compTalkT>16&&!S.uiOpen){S.compTalkT=0;companionSay(companionContext(),true);}
  var st=S.ov.querySelector(".t3d-companion-state");
  if(st)st.textContent=S.comp.sitting?"کنارت نشسته · Sitzt neben dir":
    (S.comp.moving?"کنارت راه می‌رود · Geht neben dir":"کنارت ایستاده · Steht neben dir");
}
function companionImgSrc(){
  return (typeof window!=="undefined"&&window.COMPANION_THUMB)||COUPLE_FALLBACK_IMG;
}
function companionHtml(){
  var talks=0,zone="apartment";
  try{var c=JSON.parse(localStorage.getItem(COMPANION_KEY)||"null");
    if(c){talks=c.talks||0;zone=c.zone||zone;}}catch(e){}
  return '<div class="couple-card" dir="rtl" role="status" aria-label="افسر و همراه همیشه کنار هم">'+
   '<img class="couple-poster" src="'+((typeof window!=="undefined"&&window.COUPLE_POSTER)||"assets/couple-poster.webp")+'" alt="افسر عضلانی با پیراهن مشکی و جلیقه و نشان، کنار همراه با موهای دم‌اسبی و یونیفرم مشکی حرفه‌ای">'+
   '<div><b>مرد و زن همیشه با هم · <span dir="ltr">Offizier &amp; Partnerin immer zusammen</span></b>'+
   '<p>در خانه، شهر، بازار، ماشین، اتاق اسلحه و اتاق تیراندازی داخل خانه، مأموریت، پروفایل و بازی‌ها کنار هم‌اند؛ راه می‌روند، می‌نشینند و صحبت می‌کنند.</p>'+
   '<p><span dir="ltr">Zusammen in Wohnung, Stadt, Markt, Auto, Waffenkammer und Schießraum im Haus, Missionen, Profil und Spielen.</span></p>'+
   '<small>'+(zone==="city"?"الان: خیابان شهر · Stadtstraße":"الان: آپارتمان · Wohnung")+
   ' · گفت‌وگوها: '+talks+' · وضعیتش خودکار ذخیره می‌شود</small></div></div>';
}
/* v112 XP single source: ihk-course-xp-v1 module sum is THE total on
   every surface (main app, standalone, HUD, career, armory). No second
   xpTotal counter that contradicts the course XP. */
var COURSE_CAPS111={verhalten:200,recht:300,konzept:200,wiso:150,kunde:150};
function courseXpTotal111(){
  try{if(window.CourseXP)return Math.min(1000,CourseXP.state().total||0);}catch(e){}
  try{var c=JSON.parse(localStorage.getItem("ihk-course-xp-v1")||"null");
    if(c&&c.modules){var sum=0;for(var k in COURSE_CAPS111)
      sum+=Math.max(0,Math.min(COURSE_CAPS111[k],Math.round(c.modules[k]||0)));
      return Math.min(1000,sum);}}catch(e){}
  return 0;
}
function courseXpAward111(amount,domain){
  try{if(window.CourseXP)return CourseXP.award(amount,domain);}catch(e){}
  /* standalone: write into the same course key the main app reads */
  try{var c=JSON.parse(localStorage.getItem("ihk-course-xp-v1")||"null")||{modules:{}};
    c.modules=c.modules||{};
    var id=COURSE_CAPS111[domain]?domain:null;
    if(!id){var best=2;for(var k in COURSE_CAPS111){
      var r=(c.modules[k]||0)/COURSE_CAPS111[k];if(r<best){best=r;id=k;}}}
    var total=0;for(var k2 in COURSE_CAPS111)total+=Math.max(0,Math.min(COURSE_CAPS111[k2],c.modules[k2]||0));
    var add=Math.max(0,Math.min(Math.round(amount||0),
      COURSE_CAPS111[id]-(c.modules[id]||0),1000-total));
    if(add>0){c.modules[id]=(c.modules[id]||0)+add;
      localStorage.setItem("ihk-course-xp-v1",JSON.stringify(c));}
    return add;}catch(e){return 0;}
}
/* v115 balances: ONE source on every surface (HUD, prison, armory,
   tablet, standalone). Priority GameWallet > ihk-wallet-shop-v1 >
   range save; standalone earn/spend syncs wallet-shop so no surface
   can contradict another (cloud v112 balance mismatch). */
function balanceSources121(){
  var out=[];
  try{var w=JSON.parse(localStorage.getItem("ihk-wallet-shop-v1")||"null");
    if(w)out.push({balance:w.balance,energy:w.energy,
      updatedAt:w.updatedAt,rank:0,source:"persisted"});}catch(e){}
  try{if(window.GameWallet){var st=GameWallet.state?GameWallet.state():null;
    out.push({balance:GameWallet.balance(),
      energy:GameWallet.energy().energy,
      updatedAt:st?st.updatedAt:0,rank:1,source:"memory"});}}catch(e){}
  try{var r=(S&&S.rangeSave)?S.rangeSave:loadRangeSave();
    out.push({balance:r.money,energy:r.energy,
      updatedAt:r.moneyUpdatedAt,rank:2,source:"range"});}catch(e){}
  return out;}
function readBalance114(){ /* v121 freshest source, never stale */
  return freshBalance121(balanceSources121()).balance;}
function readEnergy114(){
  var f=freshBalance121(balanceSources121());
  return f.energy==null?100:f.energy;}
function syncWallet114(){
  /* standalone fallback: mirror range money/energy into wallet-shop */
  try{if(window.GameWallet||!S||!S.rangeSave)return;
    var w=JSON.parse(localStorage.getItem("ihk-wallet-shop-v1")||"null")||{version:1,owned:[],equipped:{}};
    w.balance=Math.round(S.rangeSave.money);w.energy=Math.round(S.rangeSave.energy);w.updatedAt=Date.now(); /* v121 freshness stamp */w.updatedAt=Date.now(); /* v121 freshness stamp */
    localStorage.setItem("ihk-wallet-shop-v1",JSON.stringify(w));}catch(e){}
}
function hudStats(){
  return {xp:courseXpTotal111(),
    euro:readBalance114().toLocaleString("de-DE")+" €",energy:readEnergy114()};
}

var COUPLE_FALLBACK_IMG=window.__COUPLE_FB="data:image/webp;base64,UklGRqoWAABXRUJQVlA4IJ4WAABwbACdASoEAZsAPpVAm0qlo6IhpZEucLASiUAYR4+Fd/IT5vn33fvlB9bXX/I9fO4R8a31XXK0s3dK/1eaNcf1ieIfzK1DoBbi5PdWtuEX2HwQDmRJiAts5z0QYNngLsRxNx4jPt5O9KCf/z8bj25I/oC4lnRuKFH64eYdadCKPqBOyDNjNN4EHubA437g1W6Jbn0tdhWng78SYZegBzZN4s6ifyLuMEIQVI9A9+GbhURvGdleRcpTkRYcs1Z4Mqe1XlxLZAbEbmO+QRCmx7F4/XlsZf26SXUbi16qLk3yFvz9PcbphqWcodpTkd6FBHSlnoovrX2UoQ/Z6TgZknHJiIbaDxj7OTczMbK3nbEVYeyXTCpw9yf78DZTyTcy2PNU3c/bK6uxiTEaauThznPhCfGoqkb3aSE7iF/xulxP7Hl8QeMryZcPhfCOyl3nsf5acc2m9cWMGPS4+kOuMbVK+CABWlfU13puO93WYompbIw1NdcsRO4rTjlBZi2Qpc5d2RdHoYKCVec/8Ns+pcmsdD0Ze3Qit+/7PQShpJ77vYMNeUo9dRsu3F5Thtohdgy7ThnS9YyCEWaS3eXr5VWiXxO68VzkZPJYcKpsb9Rl5H5oJDi1aFW0DFhpyYk1RW4lQ1jUMwQIzLZRMTmPDIm/pHZAuIiKgn6xcW33L7+cDuv1QAFoET47ebwlXjkH1tJc+CKooCnRIIJuvyOphziGpdBczKIhhc8tsx2GGIC/it7j75fN8JR9+jod8duSs6NGoaLU3z8rF9Gr6Gm0OlDlXeuhnicMBK3yx6I6JcnQhytOv+lBWJse7OUAKZ1r0ZpmmGfJmJgGjn1HosFFbfe9mdja4SHpk0Dw1jOEEnnq6kLylghD6OZBzgYPc8+qKjDY3Z1MFwW+kziWZnx9OF64+JYry0eFxtNHBWqzdySfBsZnAxjSuHA5LLUlrNoQbjlGcsLbZPSh/3F9hv7dDhIvR73J+vqFm9s4FNyBAns2XhtWPcO9Vh4y6ZAeofOMpBzzKbGFrUcg86xMLKxU664q0sTgmClb85Y+vGNzIZchFImksMtfty9Ipf9WSu4bU40m6T9F6wb0vEnUTCTkSxFVk2LBHO7CBepl9Xdkz41Zu8fTV32lvIGmhO3XmqIPPG4H2ujjg53tOyuM9GgA+XMlP9uqqk3M8tBFlPP8/nv/uP+f+owx2J+V8nwjf5Zfn+9H2/Y0p8YxefkmsdWPSs8tefvGkPh5+XbV0mNhzblUiVAO+b40frL5EJSK+G7choplyWC4NF9sTzRWWpp9K9EcGbeRan4Sv+26QZUN+gCf1TIhOArCIILfI+AKrFd8idwM6qwt8FspjVfqDzNFDQN550FHAnRILO3wEg995ghXKfBqutj9SiExxY8vXnkkrStjRmarQEr2jrNRNHGuIGQR27l8pZ1h0wtbh23p4Q+yxCnjam1y9aKQVPbd58V894cX81jpRq4ips4VojC6k0oS+d94NsZQDcQ1hK4eJDpe2GY/OzjJH3FUd2xFn+3dLlCW1Z0fndccRs1CvAHVmLtu8eMaIWAvkotdY9c1iZ3/V+Soj2B0TMqFxsWCChttAbd5FAo3k5AfXqRyDr5qN3JwSYQoDZRFjIPcaGqARak6WDPo83OfpXH60vvxEIHimm9vuzoSh1AQCRcCG1voHwwq3ZbDmLBp6aoP/uJR3dIJOKfVPk+CvxoT+DKMDCLd8flBWqtlx3hx8vcanLv3kBIFq6AABctq3sXtIPhuxbEdp4RWzI511ZfzCdcd5Nqu0lraZr0EKnVMus7VkYRWMTncog1famMpcWDpKE211l3m7O8WTz98Tm/Qyrt7+FfpYdspGjblPL+H3FbApZppSjTMd4gxq535m9DcyUk93kmKkms0OK9bjLotE8kJ8lmoI+V0VzXDyc/L2OagNrjfmudcYo2Z2ou7/lnfaIMjRrz2Mte1N/5mCGY1/lg/vwg1a0F4V6nexeqKF5NnwJSAYBRn0nk05q5PfGprkwOyw36yhMHz3EPht8dKnDoK4VYO7XPEIlluXE+lBQuDpV5yv3Ik8xIdqlLKZycsoyMynuTf2u9pnDexB32m05DH/H2lxhu4YrecEcw62YafDfq0x6t7FkoAG96ecKtYwizsT67+aFPQlZK94ra9UTEfDvpMTi57Gt3fAZwKDxzQASuNkpDGE1Bl/lFT4ruLh0YGJQCeYB4y2h/5AlLZrkd2cKS1jx3wp/WeC14A/MHqmyWzKbF/TN9YyChCBc0yL7U0DTyEZCNkqS8vqa0ffrcsL+T4poLlWZcZ/bVZHHUAF7GlmSWFPO4mG3PBwZssCPOakvafUGP5HDrPjx04xfMOzpeHWREWS/4h5YFhv0LcZUOR+qe/upv181mdVZGbkMBDyjgZtUA8AXvGwR+tkbdNTRmVeCgMBcQBU/t9kNjv7dFfy9WK1QquPGIGQIXzZ8o8oqr8BkebAqyA+U0YxLgN0ntffFq4opROWx7l3oVZadYySf6zrSCjKUclRdcCs7wAoBrV8Bdky47YWv+5LEaTgd3Mcu+qO6k9zCqnXdWoXiAFA/Ns0Nxcvc7bP0HQctSig6VJe/EuOVjmdJ5y33AeaRflaXgw9lub7DdmyUEVLjX3KlfOrEyolL2X7m/4TOsuRCTJp0LHgrhIlJqsv/U7owvEc3pUREdCK4Vg7+SKz7QAaGgknG/kLca2E4tRLJ4J//LKskgCoAwVeim9a246LvtuPG/V5XgWV0sKtOI7lpcoKdPOsiRfs/Rez+GOflHl7zHHgOFPSLj8zOSewdCZDw5f4890CEUJLZ+1KstmGk6nb2DwGkRACASu6J+GctqpGLjIC1FA1zaO3mTKYg2Ue/Za+PsdVxTeenag531Z7m8M3sW7bRwo0D+knkHz7guq5k5VxaPgnessr8AEZpv5e5rn8WtaippewOnM0uQqFzRGjaEB3IyX6ssLMIdQDVe4I/wLzQYZfi3l3LMKWh0CM+A6rHh87p8lejRWoSPxK/6omyMyEC3a7Xi0hAq3SmFgt76afLwZQhUX75iJM2FjLrSJlkfo/3Z2AzzKqo9oJRXKsnQmt3CZ8Csl4Cm+CtZ15tJXHdeslCPLLtEAomG+qeoV7NL74mVu6wIdq30b2+jjlCeH3qEH8PI08zXyjfdEPUt5G7Pzp8JPAFX7ewbbv2DyRG8drppCSm0+/royic8IsnJIisJiUzkmcnhXn0jJ29zl6vxHPMPjO4uM+YnO2Vm1BZ2mqY7BornoCu+sq8LycvWuWaTDfqy/tiuzBL7scfK3RfFKITDnLa/jdk9ToLlyXD8zmbC229/D2Tzdt/fYlYcb8pfZdmjxOZNwr1XINwBSw9IU/Kn7Nq03pGqPgaOjI0TRHxYKq7Cj3AuYNszERpOXLXKWXb2RrasA5H5Vuh8eAJZ0qWHN7pibpBQWNlYAv9NLi+0/GtkeDKUwC0mvCC/bVXKdIILYS1oA4NDq/2a/Q68WyQfz5f+bED2hQUtMHSVQaUhImATalBIOtrEuQ83cCSqCOKV6BG3R2w2x1OPcjAGs5IkyfF6hRozPbCM4lefdX2i0RasKh7A1mSeV6v4GZl/vdmv1ZbOBy2aFeN/SKoaG3ua1fKye4hfmcRKoadB9Xgj1qBVbZWvESMVj4wjx8ixYXszhybjoNhP2Bxe/hcuwpmyClVGCRKpOJUMgufaD5OmKTPg+WN7R93xO8QHD4svkueEJgkNvvuzxITzewq9GIf83OzG0bIE5Czj4LLk9o/GVIKks0QLEEmKOLyplVW5Kilwmw58xXrkeGa8nk683zeGG8QHTJWWMfl94CeW+0TYSOzygeTzxYT2L0/AFN+Asf/5rlxIckB4+L3auLuLow69QxyYRWf468DpOZE2LLEDt6Znv2BBo7YfFRmc3aLpF7iBeMBuWtuFiwFB/gllR4v6FyUD/fZCf6wjnMkV55aFeHe/EijDJvgMYPaLM8hN8k6YtMvbt2elJtNU+JTwjpROpxiFngPvI64kEBqCozB4rvNnrSq2FSaHxukliIRWirf35My8fFQa3802Rs4WY2nizjW5/rb0uc+WCSyB+Gx+/YGdu/vmgtvpQ5g9Umcu3ux2wOF0975X9x/EP1m/DimR6CDQN0LavbIShcmtJO6LtfJd4lC/ED3x0DaprRyAxLrhFIKA5jWaDWM+Mpce37K3bfKrnCnkXG9oLaS6jWrous3Y7hG/O2iQrNHSdpN3u97JXQdQClVdWojHOJodiOKUHMx3N5vJNNrvJhzxNnaURg1CAGY1XQFiWWL8KfLmy1B2v/MLD8w2CY3tyheOHDHaGN8NJ0fq/WxEEkwxCH2LjUpaqVAVOt3MN3Bmg42LDkWEg7kQlCtLGi/+qLy81TLtQCY5L8W7kWBE/zJPjyK2yP6zIl3QViGImc9JKWDdbhvh1ShcGIBVjGTdrCgG/im1lUWw45DAqGkjy/4lf1Mxnf3bXEhCgAiGIBB6ECC4lHqwDWCWKztuAvJwKi+U54i31gL7Vm050TW47OKnreLptI5r8dboOOY4Hq2FXuuIpDqrkbb4JEgSJDf2nTAJFqencTmcjIyCp/ht/CSzNamz7A9nyYrbuwLOLTXD6g/neysHDv2INbpOuJVfqvW4wUThz46XLSA40c0Ikagya5D/jNr0oKqEI8r3BWd4AUBJteewPbEvUqAHHlR2naBYbnUdJwHqruLboXop3l9u3oLETOTs2iR7MFN3INV68d8ChxE62huxRliXSIoWBJy7hqKJra6fy+14TU83eCEsIu3ClzCLqPw0E3WkITKjITGQ0YXQEzV0DcxTh75wIONd/+1FykQNM+tEOBHwM+koy+asf3yd/o8pnq56Votglk5mm9W7Ow9MoW0/+f6s65IsBzZtaDPCN42afl8USOz0PDm+jV7tkhqOZbqTSgg1EWsJrkmm/ihEPbluRx/ccVOlvCoWtTnYOdn941bMcuIHfHNZBqiwqKoPp5WFsDHLj+2f/1Rb6cMD05V5CdxeKRLTwo+Eb1hGD8hye9vjLKRAPXJZd2xgqxJUQnY9wEKyFFRNUzYkbEAShcCr2CI2Z5Uy628NYR4uHr82RAJnInDKakGeW76Erd7KwVHNvFNZYwB9a06ZNTvL8n+3il0gz57vtmBfxOH0QCWQoocSWcmi6oV8dYdd63UrgB8xNz2uhfumnpm4+cnb5QxbcfL0wtqisDWW92/7Kb+G+c0MdSABIdSu+kQ4ozLzNzJB4tmTBoN0v2SQSje2A0rPi88fQeZV1cLhQ8FwpdM9Dj8ORM6wiJvI1OmUENc3WFtcW7l5wfJ62J70ruLvSWf9/pRSGt698Uwq84an2Td5oSOmPCB0GZrfapEerhUS8SoyHszokva95jF7WwT326GTkCabhrmN8nt5OAIO/RX+V/Vgqz0v/6r1/kmIunEAgEMCgczaEpHPCOq7fsUDIz/MO2jrxVDf8m15gEIm24vLKM/o37/SyxxDdLgnhoWAOTySZEnTfTlnG7Wom22RyKzFvP+zLmrOxMEq5TugqCIMdhWbCXssd7iFPRZSK2Z5/kXB7h+6I4KaoBxUZFqknFNm87MTVSWKXuJ2y19l9tjupBjJj86m/aGL7dLNHGpG7vSQlKB6a501d+4LhB8H7sFkLoTWbEL61hCfVJfpz6x5Go8snUMiDr1iBnsZZ62oEpqg5Bv4NAy98R9spJ0wu741G8ddFY/4yvcKsbJPNNYeu+iBqwLWRkq8JaACa89XD2LBXWn48/CXI9bXgxcSJu0rX+hK97JGp8s6u7hpjw5mHivogdnz8J2gV/y2FfBbL303Oh55IYLR9iWCq7U7ma+gZVcC/wpWhWwLG2G+QxtyrM+yrS//sfQ6ymSQ/Rt97FAH/aifDK5QrLK2QVRkAOGQDETcE82I646H0twfIxCPZCHEsPYaGWMQceKqIsg4JHvntQIl/UbNX43himS/NSPYosvg9R1QOytuQNioT++VhDC9wKeuWP2kaZ3gbx2NjAltaul83AOkiDaQg4H49vzHyELij5DiQYKzturXpLfmOD/jk060WFIOWDlWlEw7pGQlotLGw7VwT/FX/qKMkJ4+m0gOxoyKuZmOri1FgaNvFyszt/lMpoAii9nDF6ie5qvnnbKEc4ecrPmzD8J9slo0pE5NsuVQgBfTr+FKLz2Kl6LY6/nNLHfJ9UuruOk8Dn34qljDNJs+M70EKlziMbpo9rynsW0XmnVgRCzz2M0Q0/ivpWizIt/mgcjG39bqTTuY4u6F2S/vZxHV8pZqXiLLTeYJHZZ4s205D/GPjsuTMGqgm1i3RyUGcDp7PErkKITN0r+dFXo9lgKtKvYNYk9iNMrigqWHqky4v4rxuWILjGYIopAK1cprBAMhykzCdOjFR8Zqwtr1hZp3+2Y39+gmodWokJiGeBRW434CueEGchfmE1htKfb25G2/dZn8R9mlbxv1uBooynLLQ7e5qgRwcKWTCVQCk0XMQilt2hA4WsDrEOtTC63lR0TXjaKO9HLtSWmEg/+JTI81ZjVHoVdnXdvqJU3BKQ1e4Pvv4gFFQMlq7N+Jkjm2CALj+a4wI3MCt/QBV5EvMXz8lPBfdp3w7t3gdRY7kx01QFzMh09xKTicgKiMR+VPcbmakluRdXJNVIltdzVFaCEYgnlk/pdDUiLaFBBdrQ7FOIcj0aw4BoybR+SCrV5nj/hMw5ZVtNRmH7ShzfScSMAb1zUY4gbnQ+DTxyq/zMi7YQlXelxhAE488bnDR019/wpm8j+aaGVJ5e6W0fSagY4DzPw2MD+1psRglhpJxVJKe1EYXgwUoTzA111MiG7GxTA7cC40PeCxO+Y2TLgCzaLG4dE50pWuAmz2zdgJYn4qNk45PCTo/OClRyDhtmTB+66tAKug/quwJ4o3OSQj18dnaXsZpuvnp31C2Lt3FOet38h9VJZwv9Um3wQu87hK/FoXpaI9V1C/iViHqoAPHMGOkGjUXlQsqdVlYGoUp2XHXp6moGFit8MAJ8UpH4EZ4jqq92siF0uvHVg+PWbNC+G+G2zqYWC3BfCXnizs+ySWdutwcx5OGW05nD0xpdFE4zsNKTltYLmV1dlNf/PK9jt1iadVcQbAnYJMzT/YZ8+1dUuz4zIXEehhvccSzXnQL68zzyCwjSUiYRAuF8udacsY0MzwEz8Bqrfl65w7S444wB7YKFEfu62ZXrar6XtwJkU8NZ09TSDe8xxDpw7vcCdDFkpbdyZD/GEUgRJQGRrcsM2R64n5vgaY+S/rkzl1SirveVLcbBXi4QmkwxdHD0b7I7Tbq8OkLnu+HFVlLHBwt1CQIDAvNuhM4XSK3e9DqPW0mwrI5KawU8+BvBWRhW+sptMNZhqOaq3E7rVqJ78t6tWoT3TACqxX+nCPgRIj8kuUO0kA6DWZCQDAAZia4Y2XDnXa1g6TriEvSV8dZ3IYhdkDNT3w8KXSViJT5X8XijpCQNYgNjhlPG21nCstiFev56I+UeVfI/OxMRzjE+/2fHBVJ180dT9yI9wsdyT7FS+/Aqt0UntcRDYjTbEQDXbpRDs5YEk6BxNXiiM7BGkejgojz2MFfbjvYZQ9nmUTXnbJM5tidIddtEqfroxHtrBv73KRWz+lSMrqbCwV0ptXrVfUmW1VcAvsc7WCdt35lnjzKYrHlrPoj5gamUx+HwTwz4dhZ1h38GAA=";
var S=null; /* session state */
function el(html){var d=document.createElement("div");d.innerHTML=html;return d.firstElementChild;}
function bidiSafe117(s){return String(s==null?"":s).replace(/(§\s*\d+[a-z]?)/g,"\u2066$1\u2069");} /* v117 mirrored text fix: §127 never renders 127§ */
function toast(msg){if(!S)return;
  if(S.rewardOpen){S.toastQueue130=msg;return;} /* v131 reward first, toast after */
  var bub=S.ov&&S.ov.querySelector(".t3d-companion-bubble");
  if(bub)bub.classList.remove("show"); /* v121 toast replaces companion */
  S.toastEl.textContent=bidiSafe117(msg);S.toastEl.classList.add("show");
  clearTimeout(S.toastT);S.toastT=setTimeout(function(){S.toastEl.classList.remove("show");},3400);}
/* v121 dedicated reward dialog: separate from toast/companion, close
   button, auto-close, balances from the single source. */
function closeReward130(){
  if(!S||!S.ov)return;
  var box=S.ov.querySelector(".t3d-reward120");if(box)box.hidden=true;
  S.rewardOpen=false;clearTimeout(S.rewardT);
  if(S.toastQueue130){var q=S.toastQueue130;S.toastQueue130=null;toast(q);}}
function showReward120(result){
  if(!S||!S.ov)return null;
  var d=rewardDialog120(result,{xp:courseXpTotal111(),euro:readBalance114()});
  var box=S.ov.querySelector(".t3d-reward120");if(!box)return d;
  var bub=S.ov.querySelector(".t3d-companion-bubble");
  if(bub)bub.classList.remove("show");
  if(S.toastEl)S.toastEl.classList.remove("show");
  box.querySelector(".t3d-reward-title").textContent=d.title;
  /* v131: balance once, inside bodyFa/bodyDe; no duplicate line */
  box.querySelector(".t3d-reward-body").innerHTML=
    "<span>"+d.bodyFa+"</span><small dir='ltr'>"+d.bodyDe+"</small>";
  box.hidden=false;S.rewardOpen=true;
  clearTimeout(S.rewardT);
  S.rewardT=setTimeout(closeReward130,5200);
  return d;}

/* ---------- v107 sounds: footsteps + door (WebAudio, original) ---------- */
function ensureAudio(){
  try{
    if(window.ArcadeAudio&&window.ArcadeAudio.muted)return null;
    var AC=window.AudioContext||window.webkitAudioContext;if(!AC)return null;
    var ctx=S.audioCtx||(S.audioCtx=new AC());
    if(ctx.resume&&ctx.state==="suspended")ctx.resume();
    return ctx;
  }catch(e){return null;}
}
function noiseBurst(ctx,freq,dur,vol,type){
  var buf=ctx.createBuffer(1,Math.max(1,ctx.sampleRate*dur),ctx.sampleRate),d=buf.getChannelData(0);
  for(var i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/d.length,1.7);
  var src=ctx.createBufferSource();src.buffer=buf;
  var f=ctx.createBiquadFilter();f.type=type||"lowpass";f.frequency.value=freq;
  var gn=ctx.createGain();gn.gain.setValueAtTime(vol,ctx.currentTime);
  gn.gain.exponentialRampToValueAtTime(0.001,ctx.currentTime+dur);
  src.connect(f);f.connect(gn);gn.connect(ctx.destination);src.start();
}
function footstepSound(run,left){
  if(CityAudio131&&CityAudio131.play("footsteps",
   {gain:run?.9:.6,rate:run?1.25:1,pan:left?-.25:.25}))return;
  var ctx=ensureAudio();if(!ctx)return;
  /* heel thump + sole scuff; run = louder/sharper, alternate feet slightly */
  noiseBurst(ctx,run?520:380,run?0.11:0.09,run?0.30:0.18);
  noiseBurst(ctx,left?2600:2200,0.045,run?0.10:0.06,"bandpass");
  try{var o=ctx.createOscillator(),g=ctx.createGain();
    o.frequency.setValueAtTime(run?82:68,ctx.currentTime);
    o.frequency.exponentialRampToValueAtTime(42,ctx.currentTime+0.09);
    g.gain.setValueAtTime(run?0.20:0.12,ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001,ctx.currentTime+0.10);
    o.connect(g);g.connect(ctx.destination);o.start();o.stop(ctx.currentTime+0.11);}catch(e){}
}
function doorSound(opening){
  if(CityAudio131&&CityAudio131.play("car-door",{gain:.7}))return;
  var ctx=ensureAudio();if(!ctx)return;
  var t=ctx.currentTime;
  /* latch click */
  noiseBurst(ctx,3200,0.05,0.16,"bandpass");
  /* hinge creak: slow pitch sweep, opposite direction open vs close */
  try{var o=ctx.createOscillator(),g=ctx.createGain();o.type="sawtooth";
    o.frequency.setValueAtTime(opening?140:230,t+0.05);
    o.frequency.linearRampToValueAtTime(opening?235:135,t+0.55);
    var f=ctx.createBiquadFilter();f.type="bandpass";f.frequency.value=900;f.Q.value=7;
    g.gain.setValueAtTime(0.0001,t+0.05);
    g.gain.exponentialRampToValueAtTime(0.055,t+0.18);
    g.gain.exponentialRampToValueAtTime(0.001,t+0.60);
    o.connect(f);f.connect(g);g.connect(ctx.destination);o.start(t+0.05);o.stop(t+0.62);}catch(e){}
  /* closing thud + latch after swing */
  setTimeout(function(){var c2=ensureAudio();if(!c2)return;
    noiseBurst(c2,300,0.14,0.22);noiseBurst(c2,2800,0.04,0.12,"bandpass");},opening?420:560);
}

/* ---------- v107 Wanted RP runtime: smart police AI, sirens, prison ---------- */
function loadWanted(){
  try{return sanitizeWanted(JSON.parse(localStorage.getItem(WANTED_KEY)||"null"));}
  catch(e){return createWantedState();}
}
function saveWanted(){
  if(!S||!S.wanted)return;
  try{localStorage.setItem(WANTED_KEY,JSON.stringify(S.wanted));
    if(window.UnifiedSave)UnifiedSave.snapshot(false);}catch(e){}
}
function wantedStarsText(stars){
  var out="";for(var i=1;i<=5;i++)out+=i<=stars?"★":"☆";return out;
}
function updateWantedBanner(){
  if(!S||!S.ov)return;
  var b=S.ov.querySelector(".t3d-wanted");if(!b)return;
  var w=S.wanted||createWantedState(),lv=wantedLevel(w.stars);
  if(!w.stars&&w.phase!=="prison"){b.hidden=true;return;}
  b.hidden=false;
  var escapePct=Math.min(100,Math.round(w.escape/(7+w.stars*1.5)*100));
  var catchPct=Math.round(w.catchMeter*100);
  /* v112 compact: stars + police count + escape/catch in ONE line */
  b.innerHTML="<b>🚨 "+wantedStarsText(w.stars)+" "+w.stars+"/5 · 👮"+lv.police+"</b>"+
   "<small>فرار "+escapePct+"٪ · دستگیری "+catchPct+"٪</small>"+
   "<span class='t3d-wanted-bars'><i class='escape' style='width:"+escapePct+"%'></i></span>";
  if(S.ov)S.ov.classList.toggle("t3d-in-prison",w.phase==="prison");
}
function startSiren(){
  if(!S||S.siren)return;
  var ctx=ensureAudio();if(!ctx)return;
  try{
    var osc=ctx.createOscillator(),gain=ctx.createGain(),lfo=ctx.createOscillator(),lfoGain=ctx.createGain();
    osc.type="triangle";osc.frequency.value=760;
    lfo.type="sine";lfo.frequency.value=0.55;lfoGain.gain.value=190;
    lfo.connect(lfoGain);lfoGain.connect(osc.frequency);
    gain.gain.setValueAtTime(0.0001,ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.045,ctx.currentTime+0.25);
    osc.connect(gain);gain.connect(ctx.destination);osc.start();lfo.start();
    S.siren={osc:osc,lfo:lfo,gain:gain,ctx:ctx};
  }catch(e){}
}
function stopSiren(){
  if(!S||!S.siren)return;
  try{var t=S.siren.ctx.currentTime;
    S.siren.gain.gain.cancelScheduledValues(t);
    S.siren.gain.gain.setValueAtTime(Math.max(0.0001,S.siren.gain.gain.value),t);
    S.siren.gain.gain.exponentialRampToValueAtTime(0.0001,t+0.25);
    S.siren.osc.stop(t+0.3);S.siren.lfo.stop(t+0.3);}catch(e){}
  S.siren=null;
}
function ensurePoliceSim(){
  if(!S.policeSim)S.policeSim={officers:[],cars:[],heli:{x:65,z:2,y:10,heading:0,rotor:0},
    lastKnown:null,visible:false,nearest:999,prevX:S.p.x,prevZ:S.p.z,velX:0,velZ:0,commandT:0};
  return S.policeSim;
}
function spawnPolice(){
  if(!S||!S.wanted)return;
  var sim=ensurePoliceSim(),lv=wantedLevel(S.wanted.stars);
  while(sim.officers.length<lv.police){
    var i=sim.officers.length;
    var ang=(i/Math.max(1,lv.police))*Math.PI*2+0.7;
    var dist=15+(i%3)*3;
    sim.officers.push({x:Math.max(50.6,Math.min(79.4,S.p.x+Math.sin(ang)*dist)),
      z:Math.max(-4.8,Math.min(7.1,S.p.z+Math.cos(ang)*dist*0.45)),
      heading:Math.atan2(S.p.x-(S.p.x+Math.sin(ang)*dist),S.p.z-(S.p.z+Math.cos(ang)*dist*0.45)),
      vx:0,vz:0,phase:i*1.7,stun:0,role:policeRole(i,S.wanted.stars)});
  }
  if(sim.officers.length>lv.police)sim.officers.length=lv.police;
  while(sim.cars.length<lv.cars){
    var ci=sim.cars.length;
    sim.cars.push({x:Math.max(51,Math.min(79,S.p.x+(ci%2?18:-18))),z:ci%2?5.15:3.25,
      heading:ci%2?-Math.PI/2:Math.PI/2,speed:0,armored:ci>=lv.cars-lv.armored,roadblock:false});
  }
  if(sim.cars.length>lv.cars)sim.cars.length=lv.cars;
  sim.cars.forEach(function(car,i){car.armored=i>=lv.cars-lv.armored;});
  if(lv.helicopter&&!sim.heli.active){
    sim.heli.x=S.p.x+12;sim.heli.z=S.p.z-8;sim.heli.y=10;sim.heli.active=true;
  }
  if(!lv.helicopter)sim.heli.active=false;
}
function commitOffense(kind){
  if(!S||S.wanted.phase==="prison")return;
  var res=wantedOffense(S.wanted,kind);S.wanted=res.state;saveWanted();spawnPolice();updateWantedBanner();startSiren();
  var lv=res.level;
  toast("🚨 پلیس RP آمد! ستاره تحت تعقیب "+wantedStarsText(S.wanted.stars)+" · "+lv.equipmentFa+
   " · فرار کن یا مخفی شو؛ درگیری بیشتر = ستاره بیشتر · Polizei! Fliehe oder verstecke dich; mehr Kampf = mehr Sterne");
  companionSay("city",true);
}

/* v107 steal a parked blue police car with the partner, drive and escape
   through the city; wanted stars increase (+2). Full car controls:
   enter/exit, START/STOP engine, GAS, BRAKE, LEFT, RIGHT, SIREN. */
function refreshCarUi(){
  if(!S||!S.ov)return;
  var panel=S.ov.querySelector(".t3d-car-controls");
  var steal=S.ov.querySelector(".t3d-steal-btn");
  if(panel)panel.hidden=!S.driving;
  if(S.ov)S.ov.classList.toggle("t3d-driving",!!S.driving); /* v116 HUD */
  if(steal)steal.hidden=!!S.driving||S.p.zone!=="city"||S.wanted.phase==="prison";
  var st=S.ov.querySelector('[data-car="start"]');
  if(st)st.classList.toggle("on",!!S.engineOn);
  var si=S.ov.querySelector('[data-car="siren"]');
  if(si)si.classList.toggle("on",!!S.carSirenOn);
}
function enterCarCommon(stolenIdx){
  S.driving=true;S.stolenCar=(stolenIdx==null?null:stolenIdx);
  S.carSpeed=0;S.engineOn=true;S.carControls={gas:0,brake:0,left:0,right:0};
  S.p.sitting=true;S.p.pose="sit";S.p.seatY=0.72;
  if(S.comp){S.comp.sitting=true;S.comp.pose="sit";S.comp.zone="city";}
  startEngine();refreshCarUi();
}
function exitCarCommon(){
  if(S.stolenCar!=null&&PARKED_POLICE[S.stolenCar]){
    PARKED_POLICE[S.stolenCar].x=S.carX;PARKED_POLICE[S.stolenCar].z=S.carZ;
    PARKED_POLICE[S.stolenCar].heading=S.carHeading; /* stolen car stays where parked */
    var W=S.wanted3d;
    if(W&&W.parkedCars&&W.parkedCars[S.stolenCar]){
      W.parkedCars[S.stolenCar].g.position.set(S.carX,0,S.carZ);
      W.parkedCars[S.stolenCar].g.rotation.y=S.carHeading-Math.PI/2;}
  }
  S.driving=false;S.stolenCar=null;S.engineOn=false;S.carSpeed=0;
  S.carControls={gas:0,brake:0,left:0,right:0};
  if(S.engine){try{S.engine.stop();}catch(e){}S.engine=null;}
  stopCarSiren();standUp();
  S.p.x=S.carX+2.6;S.p.z=S.carZ+1.6;
  if(S.comp){S.comp.x=S.p.x+0.9;S.comp.z=S.p.z;S.comp.sitting=false;S.comp.pose=null;}
  refreshCarUi();
}
function stealPoliceCar(idx){
  if(!S||S.wanted.phase==="prison"){toast("در زندان هستی · Du bist im Gefängnis");return;}
  if(S.driving){toast("اول از ماشین پیاده شو · Steig zuerst aus");return;}
  if(S.p.zone!=="city"){toast("ماشین‌های پلیس آبی در خیابان شهر پارک‌اند؛ از خانه بیرون برو · Die blauen Polizeiautos stehen in der Stadtstraße");return;}
  var best=-1,bd=1e9;
  PARKED_POLICE.forEach(function(pc,i){
    var d=Math.hypot(pc.x-S.p.x,pc.z-S.p.z);if(d<bd){bd=d;best=i;}});
  if(idx!=null&&idx>=0&&idx<PARKED_POLICE.length)best=idx;
  if(best<0||bd>5.5){
    toast("به یک ماشین پلیس آبی در خیابان نزدیک شو و دکمه ورود را بزن · Gehe zu einem blauen Polizeiauto in der Straße und drücke Einsteigen");
    return;}
  var pc=PARKED_POLICE[best];
  S.carX=pc.x;S.carZ=pc.z;S.carHeading=pc.heading;
  enterCarCommon(best);
  bumpReputation("steal");commitOffense("steal-police-car"); /* wanted +2 stars, police chase starts */
  toast("🚔 ماشین پلیس را با پارتنر دزدیدید! موتور روشن، آژیر و چراغ قرمز/آبی فعال؛ گاز بده و در شهر فرار کن، ستاره تعقیب بیشتر شد · Polizeiauto mit Partnerin gestohlen! Motor an, Gas geben und fliehen, mehr Sterne");
  companionSay("city",true);refreshCarUi();
}
function stopCarSiren(){
  if(!S||!S.carSiren)return;
  try{var t=S.carSiren.ctx.currentTime;
    S.carSiren.gain.gain.cancelScheduledValues(t);
    S.carSiren.gain.gain.setValueAtTime(Math.max(0.0001,S.carSiren.gain.gain.value),t);
    S.carSiren.gain.gain.exponentialRampToValueAtTime(0.0001,t+0.2);
    S.carSiren.osc.stop(t+0.25);S.carSiren.lfo.stop(t+0.25);}catch(e){}
  S.carSiren=null;S.carSirenOn=false;
}
function toggleCarSiren(){
  if(!S||!S.driving)return;
  if(S.carSirenOn){stopCarSiren();toast("آژیر ماشین خاموش · Sirene aus");refreshCarUi();return;}
  var ctx=ensureAudio();if(!ctx)return;
  try{
    var osc=ctx.createOscillator(),gain=ctx.createGain(),lfo=ctx.createOscillator(),lg=ctx.createGain();
    osc.type="triangle";osc.frequency.value=980;
    lfo.type="square";lfo.frequency.value=2.2;lg.gain.value=260;
    lfo.connect(lg);lg.connect(osc.frequency);
    gain.gain.setValueAtTime(0.0001,ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.05,ctx.currentTime+0.15);
    osc.connect(gain);gain.connect(ctx.destination);osc.start();lfo.start();
    S.carSiren={osc:osc,lfo:lfo,gain:gain,ctx:ctx};S.carSirenOn=true;
    toast("🚨 آژیر ماشین پلیس روشن! چراغ قرمز/آبی چشمک می‌زند · Sirene an, Rot/Blau blinkt");
  }catch(e){}
  refreshCarUi();
}
function carButton(action,down){
  if(!S)return;
  S.carControls=S.carControls||{gas:0,brake:0,left:0,right:0};
  if(action==="gas"||action==="brake"||action==="left"||action==="right"){
    S.carControls[action]=down?1:0;return;}
  if(!down)return;
  if(action==="enter"){stealPoliceCar();return;}
  if(!S.driving)return;
  if(action==="exit"){
    var wasStolen=S.stolenCar!=null;exitCarCommon();
    toast(wasStolen?"هر دو از ماشین پلیس پیاده شدید؛ ماشین همان‌جا ماند، پلیس هنوز دنبالتان است · Beide ausgestiegen, Polizei sucht weiter":"هر دو پیاده شدید · Beide ausgestiegen");
    return;}
  if(action==="start"){
    if(S.engineOn){toast("موتور روشن است · Motor läuft");return;}
    S.engineOn=true;startEngine();
    toast("🔑 استارت! موتور روشن شد · Motor gestartet");refreshCarUi();return;}
  if(action==="stop"){
    S.engineOn=false;
    if(S.engine){try{S.engine.stop();}catch(e){}S.engine=null;}
    toast("موتور خاموش شد؛ ماشین آرام می‌ایستد · Motor aus");refreshCarUi();return;}
  if(action==="siren"){toggleCarSiren();return;}
  if(action==="honk"){playerHonk129();return;}
}
function misuseWeapon(){
  if(!S||S.wanted.phase==="prison"){toast("در زندان هستی · Du bist im Gefängnis");return;}
  if(S.p.zone!=="city"){toast("اسلحه تمرینی فقط در میدان تیر خانه مجاز است؛ در شهر استفاده اشتباه = پلیس · Trainingswaffe nur am Schießstand");return;}
  if(S.driving){toast("از ماشین پیاده شو · Steig aus");return;}
  S.weaponT=1.25;
  try{rangeSound("shot");}catch(e){}
  reactCitizens("weapon");bumpReputation("weapon");commitOffense("weapon");
  toast("🔫 شلیک اشتباه در خیابان! کسی آسیب ندید، ولی پلیس با آژیر در راه است · Falscher Schuss in der Straße, niemand verletzt, Polizei kommt");
}
function showPrisonPanel(){
  if(!S||!S.ov)return;
  var panel=S.ov.querySelector(".t3d-prison");if(!panel)return;
  panel.hidden=false;panel.classList.remove("open");
  updatePrisonPanel();
}
function updatePrisonPanel(){
  if(!S||!S.ov)return;
  var elx=S.ov.querySelector(".t3d-prison-time");if(!elx)return;
  var left=Math.max(0,Math.ceil(S.wanted.prisonLeft||0));
  var mm=Math.floor(left/60),ss=("0"+(left%60)).slice(-2);
  elx.textContent="زمان آزادی: "+mm+":"+ss+" · Entlassung in "+mm+":"+ss;
  var bal=S.ov.querySelector(".t3d-prison-balance");
  var bal118=walletBalance();if(bal)bal.textContent="💶 موجودی: "+walletFmt(bal118)+" · جریمه آزادی: "+walletFmt(WANTED_FINE)+" · Spielgeld / Strafe: "+walletFmt(bal118)+" / "+walletFmt(WANTED_FINE); /* v118 one balance snapshot */ /* v115 same balance + fine, one currency */
}
function enterPrison(){
  if(!S)return;
  stopSiren();stopCarSiren();S.driving=false;S.stolenCar=null;S.engineOn=false;S.uiOpen=false;refreshCarUi();S.input.x=0;S.input.z=0;S.tapTarget=null; /* v115 prison panel is non-modal: joystick walk behind bars works */
  if(S.engine){try{S.engine.stop();}catch(e){}S.engine=null;}
  teleport("prison",120,1.2);
  showPrisonPanel();updateWantedBanner();saveWanted();
  toast("⛓️ دستگیر شدید! پشت میله‌های زندان هستید؛ ۲ دقیقه بمانید یا جریمه 50 € پول بازی بدهید · Festgenommen! 2 Minuten Gefängnis oder 50 € Spielgeld zahlen");
  companionSay("general",true);
}
function startRelease(paid){
  if(!S||S.releaseT>0)return;
  S.wanted=wantedRelease(S.wanted,!!paid);saveWanted();
  S.releaseT=1.9;S.releasePaid=!!paid;
  var panel=S.ov.querySelector(".t3d-prison");
  if(panel){panel.classList.add("open");
    var t=panel.querySelector(".t3d-prison-time");
    if(t)t.textContent="🔓 دست‌ها باز شد، در زندان باز می‌شود… · Hände frei, Gefängnistür öffnet sich…";}
  doorSound(true);updateWantedBanner();
  toast(paid?"💵 جریمه 50 € پرداخت شد؛ آزاد شدید · 50 € bezahlt, ihr seid frei":
             "🔓 زمان زندان تمام شد؛ آزاد شدید · Haftzeit vorbei, ihr seid frei");
}
function payWantedFine(){
  if(!S||S.wanted.phase!=="prison")return;
  if(!walletSpend(WANTED_FINE,"جریمه پلیس RP و آزادی از زندان","RP-Polizeistrafe und Entlassung")){
    toast("پول بازی کافی نیست؛ باید زمان زندان تمام شود · Nicht genug Spielgeld, Haftzeit abwarten");return;}
  refreshHudStats();startRelease(true);
}
function finishRelease(){
  if(!S)return;
  var panel=S.ov.querySelector(".t3d-prison");if(panel){panel.hidden=true;panel.classList.remove("open");}
  S.uiOpen=false;S.releaseT=0;S.policeSim=null;stopSiren();
  teleport("apartment",0,1.5);S.p.heading=Math.PI;S.p.camYaw=Math.PI;S.camSnap=false;
  updateWantedBanner();saveWanted();
  toast("🏠 آزاد شدید و خودکار در آپارتمان شروع کردید · Frei und automatisch in der Wohnung gestartet");
  companionSay("home",true);
}
function updateWanted(dt){
  if(!S||!S.wanted)return;
  if(S.weaponT>0)S.weaponT-=dt;
  if(S.releaseT>0){
    S.releaseT-=dt;
    if(S.releaseT<=0)finishRelease();
    return;
  }
  if(S.wanted.phase==="prison"){
    var pres=wantedStep(S.wanted,dt,{});S.wanted=pres.state;
    if((S.prisonTick=(S.prisonTick||0)+dt)>0.25){S.prisonTick=0;updatePrisonPanel();saveWanted();}
    if(pres.event==="release")startRelease(false);
    return;
  }
  if(!S.wanted.stars){stopSiren();return;}
  spawnPolice();
  var sim=ensurePoliceSim(),lv=wantedLevel(S.wanted.stars);
  var rawVx=dt>0?(S.p.x-sim.prevX)/dt:0,rawVz=dt>0?(S.p.z-sim.prevZ)/dt:0;
  if(S.p.zone==="city"&&Math.hypot(rawVx,rawVz)<18){sim.velX=sim.velX*0.72+rawVx*0.28;sim.velZ=sim.velZ*0.72+rawVz*0.28;}
  else{sim.velX*=0.8;sim.velZ*=0.8;}
  sim.prevX=S.p.x;sim.prevZ=S.p.z;
  var playerSpeed=Math.hypot(sim.velX,sim.velZ);
  var nearest=999;
  sim.officers.forEach(function(o){nearest=Math.min(nearest,Math.hypot(o.x-S.p.x,o.z-S.p.z));});
  sim.nearest=nearest;
  sim.visible=S.p.zone==="city"&&(nearest<lv.vision||lv.helicopter);
  if(sim.visible)sim.lastKnown={x:S.p.x,z:S.p.z};
  var base=sim.lastKnown||{x:S.p.x,z:S.p.z};
  /* Smart officer steering: intercept/flank/block/cover/rear + separation
     + simple obstacle avoidance around city colliders. */
  sim.officers.forEach(function(o,i){
    if(o.stun>0){o.stun-=dt;o.vx*=0.8;o.vz*=0.8;return;}
    var tgt=policeTarget(S.p,{x:sim.velX,z:sim.velZ},i,S.wanted.stars,base);
    o.role=tgt.role;
    var dx=tgt.x-o.x,dz=tgt.z-o.z,dist=Math.hypot(dx,dz);
    var want=dist>tgt.stop?lv.speed*tgt.speedMul:0;
    var dvx=dist>0.01?dx/dist*want:0,dvz=dist>0.01?dz/dist*want:0;
    sim.officers.forEach(function(other,j){
      if(i===j)return;var sx=o.x-other.x,sz=o.z-other.z,sd=Math.hypot(sx,sz);
      if(sd>0.01&&sd<1.15){dvx+=sx/sd*(1.15-sd)*2.4;dvz+=sz/sd*(1.15-sd)*2.4;}
    });
    if(S.colliders)S.colliders.forEach(function(c){
      if(c.maxX<40)return;
      var cx=Math.max(c.minX,Math.min(c.maxX,o.x)),cz=Math.max(c.minZ,Math.min(c.maxZ,o.z));
      var ax=o.x-cx,az=o.z-cz,ad=Math.hypot(ax,az);
      if(ad<0.85){if(ad<0.01){ax=0;az=1;ad=1;}dvx+=ax/ad*(0.85-ad)*5;dvz+=az/ad*(0.85-ad)*5;}
    });
    var accel=7.5;
    o.vx+=Math.max(-accel*dt,Math.min(accel*dt,dvx-o.vx));
    o.vz+=Math.max(-accel*dt,Math.min(accel*dt,dvz-o.vz));
    o.x=Math.max(CITY_BOUNDS.minX+0.4,Math.min(CITY_BOUNDS.maxX-0.4,o.x+o.vx*dt));
    o.z=Math.max(CITY_BOUNDS.minZ+0.4,Math.min(CITY_BOUNDS.maxZ-0.4,o.z+o.vz*dt));
    var os=Math.hypot(o.vx,o.vz);
    if(os>0.25){o.heading=Math.atan2(o.vx,o.vz);o.phase+=dt*os*2.35;}
  });
  /* Patrol/armoured cars: intercept on lanes, roadblocks at 3+ stars. */
  sim.cars.forEach(function(car,i){
    var tx,tz,wantHeading;
    car.roadblock=S.wanted.stars>=3&&i>=2;
    if(car.roadblock){
      tx=Math.max(CITY_BOUNDS.minX+3,Math.min(CITY_BOUNDS.maxX-3,base.x+(i%2?8:-8)));tz=Math.max(CITY_BOUNDS.minZ+3,Math.min(CITY_BOUNDS.maxZ-3,base.z));wantHeading=0;
    }else{
      tx=Math.max(CITY_BOUNDS.minX+2,Math.min(CITY_BOUNDS.maxX-2,base.x+sim.velX*0.8+(i%2?3.5:-3.5)));
      tz=Math.max(CITY_BOUNDS.minZ+2,Math.min(CITY_BOUNDS.maxZ-2,base.z+(i%2?1.6:-1.6)));wantHeading=tx>=car.x?Math.PI/2:-Math.PI/2;
    }
    var dx=tx-car.x,dz=tz-car.z,dist=Math.hypot(dx,dz);
    var maxSpeed=car.armored?7.5:9.5;
    var want=dist>2.2?Math.min(maxSpeed,2+dist*0.75):0;
    car.speed+=Math.max(-8*dt,Math.min(5*dt,want-car.speed));
    if(dist>0.05){car.x+=dx/dist*car.speed*dt;car.z+=dz/dist*car.speed*dt;}
    var dh=Math.atan2(Math.sin(wantHeading-car.heading),Math.cos(wantHeading-car.heading));
    car.heading+=dh*Math.min(1,dt*2.2);
    car.x=Math.max(CITY_BOUNDS.minX+0.8,Math.min(CITY_BOUNDS.maxX-0.8,car.x));car.z=Math.max(CITY_BOUNDS.minZ+0.8,Math.min(CITY_BOUNDS.maxZ-0.8,car.z));
  });
  /* Helicopter search orbit + spotlight follows last known position. */
  if(lv.helicopter){
    var h=sim.heli;h.active=true;h.rotor=(h.rotor||0)+dt*28;
    var orbitT=performance.now()/2600;
    var hx=base.x+Math.cos(orbitT)*7,hz=base.z+Math.sin(orbitT)*4.5;
    h.x+=(hx-h.x)*Math.min(1,dt*1.4);h.z+=(hz-h.z)*Math.min(1,dt*1.4);
    h.y=9.5+Math.sin(performance.now()/700)*0.35;
    h.heading=Math.atan2(base.x-h.x,base.z-h.z);
  }else sim.heli.active=false;
  nearest=999;
  sim.officers.forEach(function(o){nearest=Math.min(nearest,Math.hypot(o.x-S.p.x,o.z-S.p.z));});
  sim.nearest=nearest;
  sim.commandT-=dt;
  if(sim.visible&&nearest<9&&sim.commandT<=0){
    sim.commandT=7;
    toast("📢 پلیس: «ایست! دست‌ها بالا، تسلیم شوید!» · Polizei: „Halt! Hände hoch, ergeben Sie sich!“");
  }
  var res=wantedStep(S.wanted,dt,{nearest:nearest,visible:sim.visible,
    hidden:S.p.zone!=="city",playerSpeed:playerSpeed,driving:!!S.driving});
  var beforeStars=S.wanted.stars;S.wanted=res.state;
  if(res.event==="star-down"){
    spawnPolice();toast("⭐ یک ستاره کم شد؛ پلیس عقب می‌نشیند، ادامه بده مخفی شو · Ein Stern weniger, weiter verstecken");
  }else if(res.event==="escaped"){
    stopSiren();S.policeSim=null;toast("✅ از دست پلیس فرار کردید؛ ستاره‌ها صفر شد · Entkommen, keine Sterne mehr");
    companionSay("city",true);
  }else if(res.event==="arrested"){
    bumpReputation("arrest");saveWanted();updateWantedBanner();enterPrison();return;
  }
  if(S.wanted.stars!==beforeStars)spawnPolice();
  if(S.p.zone==="city")startSiren();else stopSiren();
  if(S.siren){
    var vol=Math.max(0.008,Math.min(0.075,0.09-nearest*0.0025));
    try{S.siren.gain.gain.setTargetAtTime(vol,S.siren.ctx.currentTime,0.15);}catch(e){}
  }
  if((S.wantedTick=(S.wantedTick||0)+dt)>0.25){S.wantedTick=0;updateWantedBanner();saveWanted();}
}


/* ---------- v107 Open-World RP runtime: missions, env, NPC talk ---------- */
var CITY_RP_KEY="ihk-city-rp-v107";
function loadCityRp(){
  var d={date:"",done:{},active:"",minutes:600,weather:"clear",autoTime:true,zoom:1,memory:{},reputation:{citizens:0,employer:0,police:0},storyDone:{},activeEvent:"",shiftPayDate:""};
  try{var x=JSON.parse(localStorage.getItem(CITY_RP_KEY)||"null");
    if(x&&typeof x==="object")d=Object.assign(d,x);}catch(e){}
  if(WEATHERS.indexOf(d.weather)<0)d.weather="clear";
  d.minutes=((finiteOr(d.minutes,600)%1440)+1440)%1440;
  if(!d.done||typeof d.done!=="object")d.done={};
  if(!d.memory||typeof d.memory!=="object")d.memory={};
  if(!d.reputation||typeof d.reputation!=="object")d.reputation={citizens:0,employer:0,police:0};
  if(!d.storyDone||typeof d.storyDone!=="object")d.storyDone={};
  d.families126=sanitizeFamily126(d.families126); /* v126 families/registry */
  d.budget127=sanitizeCityBudget127(d.budget127); /* v131 Stadtkasse */
  d.bank127=(d.bank127&&typeof d.bank127==="object")?d.bank127:{savings:500,vote:""};
  try{var today126=berlinDay();
    if(d.families126.lastDate&&d.families126.lastDate!==today126){
      var elapsed126=Math.round((Date.parse(today126)-
        Date.parse(d.families126.lastDate))/86400000);
      if(elapsed126>0){var advDays127=Math.min(30,elapsed126);
        d.families126=advanceFamilies126(d.families126,advDays127).state;
        d.budget127=advanceCityBudget127(d.budget127,advDays127).state;}}
    d.families126.lastDate=today126;}catch(e){}
  return d;
}
function saveCityRp(){if(S&&S.cityRp)try{localStorage.setItem(CITY_RP_KEY,JSON.stringify(S.cityRp));}catch(e){}}
function cityEnv(){return envState(S.cityRp.minutes,S.cityRp.weather,S.cityRp.season130);}
function refreshEnvHud(){
  if(!S||!S.ov)return;var e=cityEnv();updateAudio131();
  var elx=S.ov.querySelector(".t3d-env");
  if(elx)elx.textContent="🕐 "+clockText(e.minutes)+" · "+e.labelFa+" · "+e.labelDe;
  var wb=S.ov.querySelector(".t3d-weather-btn");
  if(wb)wb.textContent=({clear:"☀️ صاف · Klar",cloudy:"☁️ ابری · Bewölkt",rain:"🌧️ باران · Regen",fog:"🌫️ مه · Nebel",snow:"❄️ برف · Schnee"})[e.weather];
  var tb=S.ov.querySelector(".t3d-time-btn");
  if(tb)tb.textContent="🕐 "+clockText(e.minutes)+(S.cityRp.autoTime?" ▶":" ⏸");
  if(S.p.zone==="city"){
    var d=districtAt(S.p.x,S.p.z);
    S.zoneEl.textContent=CITY_NAME126.icon+" "+CITY_NAME126.labelFa+" — "+d.fa+" · "+d.de;
  }
}
function cycleWeather(){openWorldTime130();} /* v131 server weather, not manual */
function cycleTime(){openWorldTime130();} /* v131 server world time, not manual */
function openCityMissions(){
  if(!S)return;S.uiOpen=true;S.input.x=0;S.input.z=0;S.tapTarget=null;
  var p=S.panel;p.hidden=false;
  var today=berlinDay();
  if(S.cityRp.date!==today){S.cityRp.date=today;S.cityRp.done={};saveCityRp();}
  p.innerHTML="<h3>🗺️ مأموریت‌های امنیتی شهر طلا · Goldstadt RP · Sicherheitsmissionen</h3>"+
   "<p>مأموریت را قبول کن، با فلش طلایی و نقشه به محل برو، آنجا ACT بزن و تصمیم حرفه‌ای بگیر. جواب غلط XP کم نمی‌کند. · <small>Mission annehmen, zum Ort gehen, ACT drücken. Falsch = kein XP-Abzug. NEEDS_LEGAL_REVIEW, kein offizielles IHK.</small></p>"+
   CITY_MISSIONS.map(function(m){
     var b=buildingById(m.building),done=S.cityRp.done[m.id],active=S.cityRp.active===m.id;
     return "<button type='button' class='t3d-chip t3d-city-mission' data-id='"+m.id+"' style='display:block;width:100%;text-align:start;margin:8px 0'>"+
      m.icon+" <b>"+m.fa+"</b> · "+m.de+"<br><small>📍 "+(b?b.fa+" · "+b.de:"")+" · "+m.legal+" · +"+m.xp+" XP / "+m.euro+" €"+
      (done?" · ✅ امروز انجام شد":(active?" · 🎯 مأموریت فعال":""))+"</small></button>";}).join("")+
   "<button type='button' class='t3d-chip t3d-done'>بستن · Schließen</button>";
  p.querySelectorAll(".t3d-city-mission").forEach(function(btn){
    btn.addEventListener("click",function(){acceptCityMission(btn.dataset.id);});});
  p.querySelector(".t3d-done").addEventListener("click",function(){p.hidden=true;S.uiOpen=false;});
}
function acceptCityMission(id){
  var m=missionById(id);if(!m)return;
  S.cityRp.active=id;saveCityRp();
  var loc=missionLocation(m);
  var di=destIndex122("dest-"+m.building);
  if(di>=0)S.destIdx=di;
  S.panel.hidden=true;S.uiOpen=false;
  var dist=loc?Math.round(Math.hypot(loc.x-S.p.x,loc.z-S.p.z)):0;
  toast("🎯 مأموریت: "+m.fa+" — به "+(buildingById(m.building)||{}).fa+" برو ("+dist+" متر)، فلش طلایی را دنبال کن و آنجا ACT بزن · Mission: "+m.de);
  companionSay("city",true);drawMinimap();
}
function openCityMissionQuestion(id){
  var m=missionById(id);if(!m||!S)return;
  S.uiOpen=true;S.input.x=0;S.input.z=0;S.tapTarget=null;
  var p=S.panel;p.hidden=false;
  p.innerHTML="<h3>"+m.icon+" "+m.fa+" · <span dir='ltr'>"+m.de+"</span></h3>"+
   "<p><b>مبنای قانونی · Rechtsgrundlage:</b> <span dir='ltr'>"+m.legal+"</span></p>"+
   "<p>"+m.sFa+"</p><p><small>"+m.sDe+"</small></p>"+
   "<p>❤️ همراه: «کنارت هستم؛ اول خطر، بعد قانون، بعد گزارش.»<br><small>Partnerin: Ich bin neben dir; erst Gefahr, dann Recht, dann Bericht.</small></p>"+
   "<p><b>"+m.qFa+"</b><br><small>"+m.qDe+"</small></p>"+
   m.opts.map(function(o,i){return "<button type='button' class='t3d-chip t3d-city-opt' data-i='"+i+"' style='display:block;width:100%;text-align:start;margin:8px 0'>"+o[0]+"<br><small>"+o[1]+"</small></button>";}).join("")+
   "<div class='t3d-city-result'></div>"+
   "<button type='button' class='t3d-chip t3d-done'>بستن · Schließen</button>";
  p.querySelectorAll(".t3d-city-opt").forEach(function(btn){
    btn.addEventListener("click",function(){
      var o=m.opts[+btn.dataset.i],res=p.querySelector(".t3d-city-result");
      if(!o[2]){
        res.innerHTML="<p>❌ "+m.whyFa+"<br><small>"+m.whyDe+" Kein XP-Abzug, erneut versuchen.</small></p>";
        reactCitizens("scare");return;
      }
      var rw=claimWorldReward("city-rp-"+m.id,m.xp,m.euro,m.domain,
        "مأموریت شهر RP: "+m.fa,"Stadt-RP-Mission: "+m.de);
      S.cityRp.done[m.id]=true;if(S.cityRp.active===m.id)S.cityRp.active="";bumpReputation("mission");
      saveCityRp();refreshHudStats();reactCitizens("mission-done");
      res.innerHTML="<p>✅ Super! Toll! Fantastisch! "+m.whyFa+"<br><small>"+m.whyDe+"</small>"+rw.msg+"</p>"+
       "<button type='button' class='t3d-chip t3d-city-next' style='width:100%'>مأموریت بعدی · Nächste Mission</button>";
      res.querySelector(".t3d-city-next").addEventListener("click",openCityMissions);
      companionSay("city",true);
    });});
  p.querySelector(".t3d-done").addEventListener("click",function(){p.hidden=true;S.uiOpen=false;});
}

/* v112 audit fix: mall mission is playable — de-escalation decision
   (wrong = retry, no XP loss), then incident report, only then reward.
   Arriving at the mall alone never pays. */
function openMallMission(){
  S.uiOpen=true;S.input.x=0;S.input.z=0;S.tapTarget=null;
  var p=S.panel;p.hidden=false;
  p.innerHTML="<h3>🕊️ مأموریت مرکز خرید · <span dir='ltr'>Einkaufszentrum: Deeskalation</span></h3>"+
   "<p>مشتری عصبانی سر فروشنده داد می‌زند و مردم جمع شده‌اند. اول چه می‌کنی؟</p>"+
   "<p><small>Ein aggressiver Kunde schreit die Verkäuferin an, Menschen sammeln sich. Was tust du zuerst?</small></p>"+
   "<button type='button' class='t3d-chip mall-opt' data-ok='0' style='display:block;width:100%;text-align:start;margin:8px 0'>فوری دستبند بزن و بیرونش کن<br><small>Sofort Handschellen und rauswerfen</small></button>"+
   "<button type='button' class='t3d-chip mall-opt' data-ok='1' style='display:block;width:100%;text-align:start;margin:8px 0'>فاصله امن، آرام صحبت کن، مردم را دور کن و به فروشنده امنیت بده<br><small>Sicherer Abstand, ruhig sprechen, Umstehende weg, Verkäuferin schützen</small></button>"+
   "<button type='button' class='t3d-chip mall-opt' data-ok='0' style='display:block;width:100%;text-align:start;margin:8px 0'>نادیده بگیر و برو<br><small>Ignorieren und weggehen</small></button>"+
   "<div class='mall-result'></div>"+
   "<button type='button' class='t3d-chip t3d-done'>بستن · Schließen</button>";
  p.querySelectorAll(".mall-opt").forEach(function(btn){
    btn.addEventListener("click",function(){
      var res=p.querySelector(".mall-result");
      if(btn.dataset.ok!=="1"){
        res.innerHTML="<p>❌ دستبند فقط با شرایط قانونی §127 و تناسب؛ بی‌تفاوتی هم وظیفه را رها می‌کند. دوباره تلاش کن، XP کم نمی‌شود.<br><small>Handschellen nur mit §127-Bedingungen und Verhältnismäßigkeit. Kein XP-Abzug, erneut versuchen.</small></p>";return;
      }
      res.innerHTML="<p>✅ مشتری آرام شد. حالا گزارش حادثه را ثبت کن: چه کسی، چه، کی، کجا، چطور (5W) + اقدام انجام‌شده.</p>"+
       "<p><small>Kunde beruhigt. Jetzt Ereignisbericht: Wer, Was, Wann, Wo, Wie + Maßnahme.</small></p>"+
       "<button type='button' class='t3d-chip mall-report' style='width:100%'>🧾 ثبت گزارش و پایان مأموریت · Bericht speichern, Mission beenden</button>";
      res.querySelector(".mall-report").addEventListener("click",function(){
        S.rewards.missionActive=false;saveRewards();
        var rw=claimWorldReward("mall-mission",20,500,"verhalten","مأموریت مرکز خرید: تنش‌زدایی و گزارش","Mission Einkaufszentrum: Deeskalation und Meldung");
        res.innerHTML="<p>✅ Super! Toll! Fantastisch! حادثه آرام و گزارش ثبت شد · Vorfall beruhigt und gemeldet"+rw.msg+"</p>";
        companionSay("city",true);
      });
    });});
  p.querySelector(".t3d-done").addEventListener("click",function(){p.hidden=true;S.uiOpen=false;});
}
function nearestCitizen(maxDist){
  if(!S||!S.cityLife)return null;
  var best=null,bd=maxDist||2.6;
  S.cityLife.citizens.forEach(function(ci){
    var d=Math.hypot(ci.x-S.p.x,ci.z-S.p.z);
    if(d<bd){bd=d;best=ci;}});
  return best;
}
function reactCitizens(event){
  if(!S||!S.cityLife)return;
  S.cityLife.citizens.forEach(function(ci){
    var d=Math.hypot(ci.x-S.p.x,ci.z-S.p.z);
    if(d>14)return;
    var r=citizenReact(ci.identity,event,{memory:S.cityRp.memory});
    if(r.state==="emergency"){ci.state="emergency";ci.timer=3.5;}
    if(event==="punch"||event==="weapon")
      S.cityRp.memory=citizenRemember(S.cityRp.memory,ci.identity.id,d<3?"hurt":"scare",event);
  });
  saveCityRp();
}
function reg126age(c){try{return registryEntry126(ensureFamilies126(),c.id).age;}catch(e){return 35;}}
function talkCitizen(ci){
  if(!ci||!S)return;
  var c=ci.identity;
  S.cityRp.memory=citizenRemember(S.cityRp.memory,c.id,"talk",ci.state);
  saveCityRp();
  var dlg=citizenDialogue(c,{memory:S.cityRp.memory,minutes:S.cityRp.minutes,
    weather:S.cityRp.weather,wanted:S.wanted?S.wanted.stars:0,state:ci.state});
  ci.state="talking";ci.timer=5;
  ci.heading=Math.atan2(S.p.x-ci.x,S.p.z-ci.z);
  S.uiOpen=true;S.input.x=0;S.input.z=0;S.tapTarget=null;
  var p=S.panel;p.hidden=false;
  p.innerHTML="<h3>👤 "+c.fa+" · "+c.name+" — "+c.jobFa+" · <span dir='ltr'>"+c.jobDe+"</span></h3>"+
   "<p><small>شخصیت: "+dlg.personalityFa+" · برنامه الان: "+dlg.routine.labelFa+" · دیدارها: "+dlg.memory.met+
   " · اعتماد: "+dlg.memory.attitude+"<br><span dir='ltr'>Persönlichkeit/Routine: "+dlg.routine.labelDe+
   " · Treffen: "+dlg.memory.met+" · Vertrauen: "+dlg.memory.attitude+"</span></small></p>"+
   "<p>"+dlg.greet.fa+"</p><p><small>"+dlg.greet.de+"</small></p>"+
   "<p>"+dlg.body.fa+"</p><p><small>"+dlg.body.de+"</small></p>"+
   (function(){var fam126=familySummary126(ensureFamilies126(),c.id);
     var reg126=registryEntry126(ensureFamilies126(),c.id);
     var acct127=citizenAccount127(c,cityDay127());
     return "<p>🪪 <span dir='ltr'>"+reg126.idNumber+"</span> · "+
      esc126(reg126.fullName)+" · سن "+reg126.age+" سال<br>👨‍👩‍👧 "+fam126.fa+
      "<br><small>"+fam126.de+"</small></p>"+
      "<div class='t3d-card127'><b>😊 روحیه و حساب بانکی · Moral &amp; Bankkonto</b>"+
      "<p>روحیه: <b>"+citizenMorale127(c,cityDay127())+"٪</b> · حساب: <small dir='ltr'>"+acct127.account+"</small>"+
      "<br>درآمد ماهانه "+money127(acct127.income)+" · مالیات ۱۹٪ "+money127(acct127.tax)+
      " · پس‌انداز "+money127(acct127.savings)+
      "<br><small>Moral "+citizenMorale127(c,cityDay127())+"% · Einkommen "+money127(acct127.income)+
      " · Steuer "+money127(acct127.tax)+" · Sparen "+money127(acct127.savings)+"</small></p></div>";})()+
   (function(){var w130=worldNow130();
     var cloth130=civilianClothing130(c,{age:reg126age(c),
       weather:S.cityRp.weather,season:S.cityRp.season130,
       female:citizenIsFemale125(c.id)});
     var ai130=citizenAi130(c,{minutes:S.cityRp.minutes,
       worldDay:w130?w130.worldDay:0,weather:S.cityRp.weather,
       season:S.cityRp.season130,morale:citizenMorale127(c,cityDay127()),
       tension:factionWar130(w130?w130.worldDay:0,
         S.cityRp.factionPressure130||0).tension});
     return "<p>👕 لباس امروز: "+cloth130.fa+"<br><small dir='ltr'>Kleidung: "+
      cloth130.de+"</small></p><p>🧠 شهروند خودمختار: "+ai130.fa+
      "<br><small dir='ltr'>Autonomer Bürger: "+ai130.de+"</small></p>";})()+
   "<p>💡 "+dlg.tip.fa+"<br><small>"+dlg.tip.de+"</small></p>"+
   "<button type='button' class='t3d-chip t3d-citizen-help' style='width:100%'>🤝 کمک و راهنمایی · Helfen und beraten</button>"+
   "<div class='t3d-row'><button type='button' class='t3d-chip' data-interact129='guard'>🛡️ گارد و دفاع · Deckung</button>"+
   "<button type='button' class='t3d-chip' data-interact129='arrest'>⛓️ دستگیری §127 · Festnahme</button>"+
   "<button type='button' class='t3d-chip' data-interact129='luggage'>🧳 بازرسی چمدان · Gepäckkontrolle</button></div>"+
   "<button type='button' class='t3d-chip t3d-done'>خداحافظ · Auf Wiedersehen</button>";
  p.querySelector(".t3d-citizen-help").addEventListener("click",function(){
    S.cityRp.memory=citizenRemember(S.cityRp.memory,c.id,"help","help");bumpReputation("help");
    saveCityRp();
    var rw=claimWorldReward("citizen-help-"+c.id,5,100,"verhalten",
      "کمک به شهروند "+c.fa,"Bürgerhilfe: "+c.name);
    refreshHudStats();
    p.querySelector(".t3d-citizen-help").outerHTML=
      "<p>✅ "+c.fa+": «ممنون افسر!» · "+c.name+": „Danke!“"+rw.msg+"</p>";
    companionSay("city",true);
  });
  p.querySelectorAll("[data-interact129]").forEach(function(b){
   b.addEventListener("click",function(){
    p.hidden=true;S.uiOpen=false;
    if(b.dataset.interact129==="guard")combatRuntime129("guard");
    else if(b.dataset.interact129==="arrest")arrestRuntime129(ci);
    else luggageSearchRuntime129(ci);});});
  p.querySelector(".t3d-done").addEventListener("click",function(){p.hidden=true;S.uiOpen=false;});
}
function enterCityBuilding(b){
  if(!b)return;
  /* v131: officer + companion really enter every building interior;
     story/event/mission panels open after entry, never instead of it. */
  var todays=CITY_MISSIONS.filter(function(m){return m.building===b.id&&!S.cityRp.done[m.id];})[0];
  if(b.id==="bus"){doorSound(true);teleport("hbf",140,4.6);
    toast("🚉 با هم وارد ایستگاه مرکزی Hbf شدید؛ سکوهای ۱ تا ۴، تابلوی حرکت و قطار سکوی ۲ · Zusammen im Hauptbahnhof: Gleis 1–4, Abfahrtstafel, Zug an Gleis 2");
    companionSay("city",true);return;}
  if(b.id==="police"){doorSound(true);teleport("polizei",185,4.6);
    toast("🚔 با هم وارد پاسگاه پلیس شدید؛ میز نگهبانی، سلول بازداشت، آکادمی StGB و سند آزادی · Zusammen in der Polizeiwache");
    companionSay("city",true);return;}
  if(b.id==="home"){doorSound(true);teleport("apartment",0,4.4);
    toast("🏠 برگشتید به ویلای افسر · Zurück in der Officer Villa");return;}
  if(b.id==="academy"){doorSound(true);teleport("academy",106,4.6);
    toast("🎓 با هم وارد آکادمی Fachkraft شدید · Zusammen in der Fachkraft-Akademie");return;}
  doorSound(true);
  teleport("city",b.x,b.z+b.d/2-1.6);
  S.insideBuilding130=b.id;
  toast("با هم وارد "+b.fa+" شدید · Zusammen in: "+b.de);
  companionSay("city",true);
  setTimeout(function(){
    if(!S||S.uiOpen)return;
    if(b.id==="hospital"){openHospital130(0);return;}
    var place127={bank:"bank127",school:"school127",university:"university127",
      army:"army127","refugee-home":"refugee127",stadium:"stadium127",
      restaurant:"restaurant127",taxi:"taxi127",garage:"carshop127"}[b.id];
    if(place127){openPlace127(place127);return;}
    if(todays){openCityMissionQuestion(todays.id);return;}
    openInterior130(b);
  },650);
}


/* ---------- Living world runtime: career/story/radio/reputation/economy/events ---------- */
function cityMissionsDoneCount(){
  return Object.keys(S.cityRp.done||{}).length+Object.keys(S.cityRp.storyDone||{}).length;
}
function bumpReputation(event){
  S.cityRp.reputation=reputationStep(S.cityRp.reputation,event);
  saveCityRp();return S.cityRp.reputation;
}
function openCareerPanel(){
  if(!S)return;S.uiOpen=true;S.input.x=0;S.input.z=0;S.tapTarget=null;
  var st=hudStats(),career=careerState(st.xp,cityMissionsDoneCount());
  var story=storyState(st.xp,cityMissionsDoneCount(),S.cityRp.storyDone);
  var rep=reputationState(S.cityRp.reputation);
  var eco=economyState(walletBalance(),career.rank,berlinDay());
  var ev=S.cityRp.activeEvent?RANDOM_EVENTS.filter(function(e){return e.id===S.cityRp.activeEvent;})[0]:null;
  var p=S.panel;p.hidden=false;
  p.innerHTML="<h3>📻 تیم، رادیو و مسیر شغلی · Team, Funk & Karriere</h3>"+
   "<p><b>"+career.rank.fa+" · "+career.rank.de+"</b> · XP "+career.xp+"/1000"+
   (career.next?" · رتبه بعد: "+career.next.fa+" در "+career.next.xp+" XP ("+career.progress+"٪)":" · بالاترین رتبه")+
   "<br><small>حقوق بازی ماهانه: "+career.salary.toLocaleString("de-DE")+" € · مأموریت‌های انجام‌شده: "+career.missionsDone+"</small></p>"+
   "<p><b>⭐ شهرت · Reputation:</b> "+rep.labelFa+" · "+rep.labelDe+" ("+rep.total+")<br>"+
   "<small>شهروندان "+rep.citizens+" · کارفرما "+rep.employer+" · پلیس "+rep.police+"</small></p>"+
   "<p><b>💶 اقتصاد · Wirtschaft:</b> موجودی <span dir='ltr' data-balance121>"+eco.balance.toLocaleString("de-DE")+" €</span> · دستمزد یک شیفت "+eco.shiftPay+" €"+
   "<br><small>اجاره "+eco.rent+" € · غذا "+eco.food+" € · حمل‌ونقل "+eco.transport+" € · قهوه "+eco.prices.coffee+" € · غذا "+eco.prices.meal+" €</small></p>"+
   (ev?"<p>🚨 <b>رویداد فعال:</b> "+ev.icon+" "+ev.fa+" · "+ev.de+" — به محل برو و ACT بزن.</p>":"")+
   (story.chapter?
     "<p><b>📖 "+story.chapter.fa+" · "+story.chapter.de+"</b><br>"+story.chapter.radioFa+
     "<br><small>"+story.chapter.radioDe+"</small><br>❤️ "+story.chapter.partnerFa+
     "<br><small>"+story.chapter.partnerDe+"</small>"+
     (story.unlocked?"":"<br><small>🔒 نیاز: "+story.missingXp+" XP و "+story.missingMissions+" مأموریت دیگر</small>")+"</p>"+
     (story.unlocked?"<button type='button' class='t3d-chip t3d-story-go' style='width:100%'>🎯 رفتن به محل فصل داستان · Zum Kapitelort</button>":"")
     :"<p>🏆 همه فصل‌های داستان کامل شد؛ تو سرپرست تیم امنیت شهر هستی!</p>")+
   "<button type='button' class='t3d-chip t3d-shift-pay' style='width:100%'>💶 دریافت دستمزد شیفت امروز · Schichtlohn heute</button>"+
   "<button type='button' class='t3d-chip t3d-radio-check' style='width:100%'>📻 پیام رادیو · Funkmeldung</button>"+
   "<button type='button' class='t3d-chip t3d-done'>بستن · Schließen</button>";
  var go=p.querySelector(".t3d-story-go");
  if(go)go.addEventListener("click",function(){
    var b=buildingById(story.chapter.building),d=buildingDoor(b);
    var di=destIndex122("dest-"+b.id);
    if(di>=0)S.destIdx=di;
    p.hidden=true;S.uiOpen=false;
    toast("📖 "+story.chapter.fa+" — به "+b.fa+" برو و ACT بزن · "+story.chapter.de);
    drawMinimap();
  });
  p.querySelector(".t3d-shift-pay").addEventListener("click",function(){
    var today=berlinDay();
    if(S.cityRp.shiftPayDate===today){toast("دستمزد شیفت امروز قبلاً پرداخت شده · Schichtlohn heute schon gezahlt");return;}
    S.cityRp.shiftPayDate=today;saveCityRp();
    walletEarn(eco.shiftPay,"دستمزد شیفت امنیت شهر","Schichtlohn Stadtsicherheit");
    bumpReputation("mission");refreshHudStats();
    toast("💶 دستمزد شیفت +"+eco.shiftPay+" € پول بازی · Schichtlohn +"+eco.shiftPay+" €");
    openCareerPanel();
  });
  p.querySelector(".t3d-radio-check").addEventListener("click",function(){
    S.radioIdx=(S.radioIdx||0)+1;var line=radioLine(S.radioIdx);
    toast("📻 "+line.fa+" · "+line.de);
  });
  p.querySelector(".t3d-done").addEventListener("click",function(){p.hidden=true;S.uiOpen=false;});
}
function completeStoryAtBuilding(b){
  var st=hudStats();
  var story=storyState(st.xp,cityMissionsDoneCount(),S.cityRp.storyDone);
  if(!story.chapter||!story.unlocked||story.chapter.building!==b.id)return false;
  var ch=story.chapter;
  S.cityRp.storyDone=S.cityRp.storyDone||{};S.cityRp.storyDone[ch.id]=true;saveCityRp();
  var rw=claimWorldReward("story-"+ch.id,ch.xp,ch.euro,"verhalten",
    "فصل داستان: "+ch.fa,"Story-Kapitel: "+ch.de);
  bumpReputation("story");refreshHudStats();reactCitizens("mission-done");
  S.uiOpen=true;var p=S.panel;p.hidden=false;
  p.innerHTML="<h3>🏆 "+ch.fa+" کامل شد · "+ch.de+" geschafft</h3>"+
   "<p>📻 "+ch.radioFa+"<br><small>"+ch.radioDe+"</small></p>"+
   "<p>❤️ "+ch.partnerFa+"<br><small>"+ch.partnerDe+"</small></p>"+
   "<p>✅ Super! Toll! Fantastisch!"+rw.msg+"</p>"+
   "<button type='button' class='t3d-chip t3d-career-next' style='width:100%'>📻 مسیر شغلی و فصل بعد · Karriere & nächstes Kapitel</button>"+
   "<button type='button' class='t3d-chip t3d-done'>بستن · Schließen</button>";
  p.querySelector(".t3d-career-next").addEventListener("click",openCareerPanel);
  p.querySelector(".t3d-done").addEventListener("click",function(){p.hidden=true;S.uiOpen=false;});
  companionSay("city",true);
  return true;
}
function spawnRandomEvent(){
  if(!S||S.p.zone!=="city"||S.cityRp.activeEvent||S.wanted.stars)return;
  var seed=Math.floor(Date.now()/60000)+cityMissionsDoneCount()*7;
  var ev=randomEventFor(seed);
  S.cityRp.activeEvent=ev.id;saveCityRp();
  var b=buildingById(ev.building),d=buildingDoor(b);
  var di=destIndex122("dest-"+b.id);
  if(di>=0)S.destIdx=di;
  toast("📻🚨 رویداد شهر: "+ev.icon+" "+ev.fa+" در "+b.fa+" — فلش طلایی را دنبال کن و ACT بزن · Ereignis: "+ev.de);
  drawMinimap();
}
function openRandomEvent(ev){
  if(!ev||!S)return;
  S.uiOpen=true;S.input.x=0;S.input.z=0;S.tapTarget=null;
  var p=S.panel;p.hidden=false;
  p.innerHTML="<h3>"+ev.icon+" رویداد شهر: "+ev.fa+" · <span dir='ltr'>"+ev.de+"</span></h3>"+
   "<p>"+ev.sFa+"</p><p><small>"+ev.sDe+"</small></p>"+
   "<p><b>"+ev.qFa+"</b><br><small>"+ev.qDe+"</small></p>"+
   ev.opts.map(function(o,i){return "<button type='button' class='t3d-chip t3d-event-opt' data-i='"+i+"' style='display:block;width:100%;text-align:start;margin:8px 0'>"+o[0]+"<br><small>"+o[1]+"</small></button>";}).join("")+
   "<div class='t3d-event-result'></div>"+
   "<button type='button' class='t3d-chip t3d-done'>بستن · Schließen</button>";
  p.querySelectorAll(".t3d-event-opt").forEach(function(btn){
    btn.addEventListener("click",function(){
      var o=ev.opts[+btn.dataset.i],res=p.querySelector(".t3d-event-result");
      if(!o[2]){res.innerHTML="<p>❌ این اقدام امن/حرفه‌ای نیست؛ XP کم نمی‌شود، دوباره انتخاب کن.<br><small>Nicht sicher/professionell; kein XP-Abzug.</small></p>";return;}
      var rw=claimWorldReward("event-"+ev.id+"-"+berlinDay(),ev.xp,ev.euro,"verhalten",
        "رویداد شهر: "+ev.fa,"Stadtereignis: "+ev.de);
      S.cityRp.activeEvent="";saveCityRp();bumpReputation("mission");
      refreshHudStats();reactCitizens("mission-done");
      res.innerHTML="<p>✅ Super! Toll! Fantastisch! حادثه امن مدیریت و گزارش شد."+rw.msg+"</p>";
      companionSay("city",true);
    });});
  p.querySelector(".t3d-done").addEventListener("click",function(){p.hidden=true;S.uiOpen=false;});
}
function livingWorldTick(dt){
  if(!S||S.p.zone!=="city"||S.uiOpen)return;
  S.radioTick=(S.radioTick||0)+dt;
  if(S.radioTick>85){S.radioTick=0;S.radioIdx=(S.radioIdx||0)+1;
    var line=radioLine(S.radioIdx);
    if(!S.wanted.stars)toast("📻 "+line.fa);}
  S.eventTick=(S.eventTick||0)+dt;
  if(S.eventTick>150){S.eventTick=0;spawnRandomEvent();}
}


/* ---------- Priority runtime: radio HUD, tablet, contracts, scoring outbox ---------- */
function recordScored(kind,refId,xp,euro){
  if(!S||!S.cityRp)return null;
  S.cityRp.outbox=S.cityRp.outbox||[];
  var sub={client_attempt_id:makeAttemptId(),kind:kind,refId:refId,day:berlinDay(),
    xp:xp,euro:euro,correct:true,at:Date.now()};
  var res=enqueueSubmission(S.cityRp.outbox,sub);
  S.cityRp.outbox=res.outbox;saveCityRp();
  if(res.added)syncScoringOutbox();
  return res;
}
function scoringServerConfig(){
  try{
    var c=window.CITY_RP_SERVER||null;
    if(c&&c.url&&c.anonKey&&c.accessToken)return c;
  }catch(e){}
  return null; /* not connected: submissions stay safely queued locally */
}
function syncScoringOutbox(){
  if(!S||!S.cityRp||S.syncing)return;
  var cfg=scoringServerConfig();
  if(!cfg)return;
  var now=Date.now();
  var next=(S.cityRp.outbox||[]).filter(function(e){
    return e.status==="pending"&&(e.nextRetryAt||0)<=now;})[0];
  if(!next)return;
  S.syncing=true;
  fetch(cfg.url.replace(/\/$/,"")+"/rest/v1/rpc/submit_city_mission_v1",{
    method:"POST",
    headers:{"Content-Type":"application/json","apikey":cfg.anonKey,
      "Authorization":"Bearer "+cfg.accessToken,
      "Idempotency-Key":next.client_attempt_id},
    body:JSON.stringify({p_client_attempt_id:next.client_attempt_id,
      p_kind:next.kind,p_ref_id:next.refId,p_day:next.day,p_correct:next.correct})
  }).then(function(r){
    return r.json().catch(function(){return {};}).then(function(j){
      if(!r.ok)throw new Error(j.message||("HTTP "+r.status));
      return j;});
  }).then(function(j){
    S.cityRp.outbox=applyServerAck(S.cityRp.outbox,next.client_attempt_id,
      {ok:true,idempotent_replay:!!j.idempotent_replay,xp:j.xp,euro:j.euro,now:Date.now()});
    saveCityRp();
  }).catch(function(err){
    S.cityRp.outbox=applyServerAck(S.cityRp.outbox,next.client_attempt_id,
      {ok:false,error:err&&err.message||"network",now:Date.now()});
    saveCityRp(); /* same idempotency key will be reused on retry */
  }).then(function(){S.syncing=false;refreshRadioHud();});
}
function refreshRadioHud(){
  if(!S||!S.ov)return;
  var elx=S.ov.querySelector(".t3d-radio-hud");
  if(!elx)return;
  var d=S.p.zone==="city"?districtAt(S.p.x,S.p.z):null;
  var rs=radioStatus({wanted:S.wanted?S.wanted.stars:0,driving:!!S.driving,
    sitting:!!S.p.sitting,districtFa:d?d.fa:"خانه",districtDe:d?d.de:"Zuhause"});
  var sum=outboxSummary(S.cityRp.outbox);
  elx.querySelector(".t3d-radio-main").textContent=
    "📻 "+rs.channel+" · ❤️ "+rs.partnerFa+" · "+rs.teammateFa;
  elx.querySelector(".t3d-radio-sub").textContent=
    rs.districtFa+" · "+rs.districtDe+" · امتیاز سرور: "+sum.acked+" ثبت، "+sum.pending+" در صف"+
    (scoringServerConfig()?"":" (آفلاین/محلی)");
}
function radioAction(action){
  if(!S)return;ensureAudio();
  var d=S.p.zone==="city"?districtAt(S.p.x,S.p.z):null;
  if(action==="position"){
    toast("📻 گزارش موقعیت: "+(d?d.fa:"خانه")+" "+positionLabel119(S.p.x,S.p.z)+" با همراهم · Position: "+(d?d.de:"Zuhause")); /* v119 x=/z= never flipped by RTL */
    setTimeout(function(){if(S)toast("📻 الیاس: دریافت شد، پوشش می‌دهم. · Elias: Verstanden, ich decke dich.");},900);
  }else if(action==="backup"){
    if(S.wanted&&S.wanted.stars)
      toast("📻 یولیا: پلیس در راه است؛ آرام باش، دست‌ها بالا و تسلیم شو تا کسی آسیب نبیند. · Julia: Ruhig ergeben.");
    else
      toast("📻 الیاس: پشتیبانی آماده است؛ موقعیتت را بفرست، تیم نزدیک است. · Elias: Unterstützung bereit.");
    companionSay("city",true);
  }else if(action==="report"){
    var rep=reputationState(S.cityRp.reputation);
    toast("📻 گزارش شیفت ثبت شد؛ شهرت: "+rep.labelFa+" ("+rep.total+") · Schichtbericht gespeichert, Ruf: "+rep.labelDe);
    bumpReputation("talk");
  }
  refreshRadioHud();
}
function recordBuildingVisit(id){
  if(!S||!id)return;
  S.cityRp.visits=S.cityRp.visits||{};
  if(S.cityRp.visits[id]!==berlinDay()){S.cityRp.visits[id]=berlinDay();saveCityRp();}
}
function contractStateFor(c){
  return contractProgress(c,{visits:Object.keys(S.cityRp.visits||{}).reduce(function(a,k){
      if(S.cityRp.visits[k]===berlinDay())a[k]=true;return a;},{}),
    done:S.cityRp.done});
}
function openTablet(tab){
  if(!S)return;S.uiOpen=true;S.input.x=0;S.input.z=0;S.tapTarget=null;
  tab=tab||"home";
  var p=S.panel;p.hidden=false;
  var sum=outboxSummary(S.cityRp.outbox);
  var rep=reputationState(S.cityRp.reputation);
  var head="<h3>📱 تبلت مأموریت · Einsatz-Tablet</h3>"+
   "<div class='t3d-row'>"+
   [["home","🏠 خانه"],["missions","🎯 مأموریت"],["contracts","📄 قرارداد"],["team","📻 تیم/رادیو"],["score","🏆 امتیاز سرور"]]
   .map(function(t){return "<button type='button' class='t3d-chip t3d-tablet-tab"+(tab===t[0]?" on":"")+"' data-tab='"+t[0]+"'>"+t[1]+"</button>";}).join("")+
   "</div>";
  var body="";
  if(tab==="home"){
    var st=hudStats(),career=careerState(st.xp,cityMissionsDoneCount());
    var story=storyState(st.xp,cityMissionsDoneCount(),S.cityRp.storyDone);
    body="<p><b>"+career.rank.fa+" · "+career.rank.de+"</b> · XP "+career.xp+"/1000 · ⭐ شهرت "+rep.labelFa+" ("+rep.total+")</p>"+
     "<p>📖 "+(story.chapter?story.chapter.fa+" · "+story.chapter.de:"داستان کامل شد 🏆")+"</p>"+
     "<p>🎯 مأموریت فعال: "+(S.cityRp.active?(missionById(S.cityRp.active)||{}).fa:"—")+
     " · 📄 قرارداد فعال: "+(S.cityRp.activeContract?(contractById(S.cityRp.activeContract)||{}).fa:"—")+"</p>"+
     "<p><small>امتیاز سرور: "+sum.acked+" ثبت‌شده، "+sum.pending+" در صف ارسال (idempotent، بدون دوبار امتیاز)</small></p>";
  }else if(tab==="missions"){
    body="<p>۱۰ مأموریت امنیتی شهر با مبنای قانونی و توضیح فارسی.</p>"+
     "<button type='button' class='t3d-chip t3d-tablet-missions' style='width:100%'>🎯 باز کردن مأموریت‌ها · Missionen öffnen</button>";
  }else if(tab==="contracts"){
    body=SECURITY_CONTRACTS.map(function(c){
      var pr=contractStateFor(c),active=S.cityRp.activeContract===c.id;
      var claimed=(S.cityRp.outbox||[]).some(function(e){
        return e.kind==="contract"&&e.refId===c.id&&e.day===berlinDay();});
      return "<div style='border:1px solid rgba(255,255,255,.25);border-radius:14px;padding:10px;margin:8px 0'>"+
       "<b>"+c.fa+"</b> · "+c.de+"<br><small>"+c.typeFa+" · پرداخت "+c.pay.toLocaleString("de-DE")+" € · شهرت لازم "+c.repNeed+
       " · پیشرفت "+pr.doneCount+"/"+pr.total+" ("+pr.percent+"٪)</small>"+
       pr.objectives.map(function(o){return "<br><small>"+(o.done?"✅":"⬜")+" "+o.fa+"</small>";}).join("")+
       (claimed?"<br><small>✅ امروز پرداخت شد (idempotent)</small>":
        pr.complete&&active?"<br><button type='button' class='t3d-chip t3d-contract-claim' data-id='"+c.id+"'>💶 تحویل قرارداد و دریافت "+c.pay+" €</button>":
        active?"<br><small>🎯 قرارداد فعال — هدف‌ها را کامل کن</small>":
        "<br><button type='button' class='t3d-chip t3d-contract-accept' data-id='"+c.id+"'>✍️ قبول قرارداد · Vertrag annehmen</button>")+
       "</div>";}).join("");
  }else if(tab==="team"){
    body=TEAMMATES.map(function(t){
      return "<p><b>"+t.fa+"</b> · "+t.de+"<br><small>"+t.roleFa+" · "+t.roleDe+" · "+t.channel+"</small></p>";}).join("")+
     "<button type='button' class='t3d-chip t3d-tablet-radio' data-a='position' style='width:100%'>📍 گزارش موقعیت · Position melden</button>"+
     "<button type='button' class='t3d-chip t3d-tablet-radio' data-a='backup' style='width:100%'>🆘 درخواست پشتیبانی · Unterstützung</button>"+
     "<button type='button' class='t3d-chip t3d-tablet-radio' data-a='report' style='width:100%'>✅ گزارش شیفت · Schichtbericht</button>";
  }else if(tab==="score"){
    body="<p><b>🏆 امتیازدهی سرور · Server-Scoring</b></p>"+
     "<p>ثبت‌شده: "+sum.acked+" · در صف: "+sum.pending+" · replay امن: "+sum.replayed+"</p>"+
     "<p><small>هر امتیاز یک client_attempt_id یکتا دارد؛ ارسال دوباره با همان کلید انجام می‌شود تا سرور دوبار XP/پول ندهد. "+
     (scoringServerConfig()?"سرور وصل است.":"سرور وصل نیست؛ امتیازها امن در صف محلی می‌مانند و گم نمی‌شوند.")+
     "<br><span dir='ltr'>Idempotent outbox: retries reuse the same key; server recomputes XP/euro caps.</span></small></p>"+
     "<button type='button' class='t3d-chip t3d-sync-now' style='width:100%'>🔄 ارسال صف امتیاز · Outbox senden</button>"+
     (S.cityRp.outbox||[]).slice(-6).reverse().map(function(e){
       return "<br><small>"+(e.status==="acked"?"✅":"⏳")+" "+e.kind+"/"+e.refId+" · "+e.day+" · "+e.xp+" XP</small>";}).join("");
  }
  p.innerHTML=head+body+"<button type='button' class='t3d-chip t3d-done'>بستن تبلت · Tablet schließen</button>";
  p.querySelectorAll(".t3d-tablet-tab").forEach(function(b){
    b.addEventListener("click",function(){openTablet(b.dataset.tab);});});
  var mm=p.querySelector(".t3d-tablet-missions");
  if(mm)mm.addEventListener("click",openCityMissions);
  p.querySelectorAll(".t3d-contract-accept").forEach(function(b){
    b.addEventListener("click",function(){
      var c=contractById(b.dataset.id);
      if(reputationState(S.cityRp.reputation).total<c.repNeed){
        toast("⭐ شهرت کافی نیست؛ اول مأموریت و کمک به شهروندان. · Ruf zu niedrig.");return;}
      S.cityRp.activeContract=c.id;saveCityRp();
      toast("📄 قرارداد قبول شد: "+c.fa+" · Vertrag angenommen: "+c.de);
      openTablet("contracts");
    });});
  p.querySelectorAll(".t3d-contract-claim").forEach(function(b){
    b.addEventListener("click",function(){
      var c=contractById(b.dataset.id);
      if(!contractStateFor(c).complete)return;
      var res=recordScored("contract",c.id,0,c.pay);
      if(res&&res.added){
        walletEarn(c.pay,"قرارداد امنیتی: "+c.fa,"Sicherheitsvertrag: "+c.de);
        bumpReputation("mission");refreshHudStats();
        toast("💶 قرارداد تحویل شد: +"+c.pay.toLocaleString("de-DE")+" € · Vertrag erfüllt");
      }else toast("این قرارداد امروز قبلاً پرداخت شده؛ دوبار پرداخت نمی‌شود. · Heute schon gezahlt (idempotent).");
      openTablet("contracts");
    });});
  p.querySelectorAll(".t3d-tablet-radio").forEach(function(b){
    b.addEventListener("click",function(){radioAction(b.dataset.a);});});
  var sy=p.querySelector(".t3d-sync-now");
  if(sy)sy.addEventListener("click",function(){syncScoringOutbox();
    toast(scoringServerConfig()?"در حال ارسال صف امتیاز…":"سرور وصل نیست؛ صف امن محلی می‌ماند.");});
  p.querySelector(".t3d-done").addEventListener("click",function(){p.hidden=true;S.uiOpen=false;});
}


function exitToCity(){
  if(!S)return;ensureAudio();
  if(S.p.zone==="city"){toast("همین حالا در شهر طلا هستی · Du bist schon in Goldstadt");return;}
  if(S.wanted&&S.wanted.phase==="prison"){toast("در زندان RP نمی‌شود خارج شد؛ صبر کن یا جریمه بده. · Im RP-Gefängnis kein Ausgang.");return;}
  if(S.exit107&&!S.exit107.isOpen&&!S.exitOpening){
    S.exitOpening=true;S.exit107.open();doorSound(true);
    toast("در خروج باز شد · Ausgangstür öffnet sich");
    setTimeout(function(){if(S){S.exitOpening=false;exitToCity();}},520);return;}
  doorSound(true);teleport("city",60,4.6);
  var rw=claimWorldReward("patrol-start",5,100,"verhalten","شروع گشت شهر","Stadtstreife begonnen");
  toast("🚪 وارد شهر طلا شدید؛ همراهت کنارت است · Ihr seid in Goldstadt, Partnerin neben dir"+rw.msg);
  refreshRadioHud();
}
/* v112 modular equipment state: registry/inventory/presets/save live in
   equipment-v112.js; here we load, unlock by course XP, persist and
   re-render the officer + partner attach points. */
function equipmentApi(){return (typeof window!=="undefined"&&window.EquipmentV112)||null;}
function loadEquipment(){
  var api=equipmentApi();if(!api)return null;
  var st=api.load();
  var un=api.unlockState(st,courseXpTotal111());
  if(un.gained.length)api.save(un.state);
  return un.state;
}
function saveEquipment(){
  var api=equipmentApi();if(!api||!S||!S.equipment)return;
  S.equipment=api.save(S.equipment);
}
function equipmentEquipped(id){
  return !!(S&&S.equipment&&Object.keys(S.equipment.equipped).some(function(k){
    return S.equipment.equipped[k]===id;}));
}
function refreshEquipmentRender(){
  if(S&&S.mode==="3d"&&S.rebuildChar)S.rebuildChar();
}
function openWardrobeEquipment(){
  if(!S)return;S.uiOpen=true;S.input.x=0;S.input.z=0;S.tapTarget=null;
  var api=equipmentApi(),p=S.panel;p.hidden=false;
  if(!api){p.innerHTML="<h3>👔 کمد و تجهیزات</h3><p>ماژول تجهیزات بارگذاری نشد.</p>"+
    "<button type='button' class='t3d-chip t3d-done'>بستن · Schließen</button>";
    p.querySelector(".t3d-done").addEventListener("click",function(){p.hidden=true;S.uiOpen=false;});return;}
  if(!S.equipment)S.equipment=loadEquipment();
  var xp=courseXpTotal111(),st=S.equipment;
  var presetBtns=api.PRESETS.map(function(pr){
    return "<button type='button' class='t3d-chip t3d-eq-preset"+(st.preset===pr.id?" on":"")+
     "' data-preset='"+pr.id+"'>"+pr.icon+" "+pr.fa+" · "+pr.de+"</button>";}).join("");
  var customBtns=[1,2,3].map(function(n){
    return "<button type='button' class='t3d-chip' data-eq-save='"+n+"'>💾 ذخیره ست "+n+"</button>"+
     "<button type='button' class='t3d-chip' data-eq-load='"+n+"'>📂 ست "+n+
     (st.custom[n]?"":" (خالی)")+"</button>";}).join("");
  var slotHtml=api.SLOTS.map(function(slot){
    var items=api.REGISTRY.filter(function(i){return i.slot===slot.id;});
    var btns=items.map(function(it){
      var owned=st.owned.indexOf(it.id)>=0,on=st.equipped[slot.id]===it.id;
      return "<button type='button' class='t3d-chip t3d-eq-item"+(on?" on":"")+
       "' data-eq='"+it.id+"'"+(owned?"":" disabled")+">"+it.icon+" "+it.fa+" · "+it.de+
       (on?" ✅ پوشیده":owned?"":" 🔒 "+it.xp+" XP")+"</button>";}).join("");
    return "<p><b>"+slot.fa+" · "+slot.de+"</b> <small>📍 "+
     api.ATTACH_POINTS[slot.attach].fa+" · "+api.ATTACH_POINTS[slot.attach].de+"</small></p>"+
     "<div class='t3d-row'>"+btns+
     (st.equipped[slot.id]?"<button type='button' class='t3d-chip' data-eq-off='"+slot.id+"'>✕ بردار · Ablegen</button>":"")+
     "</div>";}).join("");
  var equippedIcons=api.SLOTS.map(function(slot){var id=st.equipped[slot.id];
    return id?("<span title='"+slot.fa+"'>"+api.byId(id).icon+"</span>"):"<span class='t3d-eq-empty'>·</span>";}).join("");
  var equippedNames=api.SLOTS.filter(function(slot){return st.equipped[slot.id];})
    .map(function(slot){return api.byId(st.equipped[slot.id]).fa;}).join(" · ")||"هنوز چیزی پوشیده نشده · Noch nichts angelegt";
  var scrollKeep=p.scrollTop||0; /* v115 re-render must not jump to top */
  p.innerHTML="<div class='t3d-ward-head'><h3>👔 کمد لباس و تجهیزات · Kleiderschrank v131</h3>"+
   "<button type='button' class='t3d-chip t3d-ward-close' aria-label='بستن · Schließen'>✕</button></div>"+
   "<div class='t3d-ward-preview' role='img' aria-label='پیش‌نمایش افسر و همراه · Vorschau Offizier und Partnerin'>"+
   "<div class='t3d-ward-figures' aria-hidden='true'>"+
   "<span class='t3d-ward-figure male'><i class='wf-head'></i><i class='wf-cap'></i><i class='wf-body'></i><i class='wf-belt'></i><i class='wf-legs'></i><b>ایمان · Iman</b></span>"+
   "<span class='t3d-ward-figure female'><i class='wf-hair'></i><i class='wf-head'></i><i class='wf-body'></i><i class='wf-skirt'></i><i class='wf-legs'></i><b>همراه · Partnerin</b></span></div>"+
   "<img src='"+companionImgSrc()+"' alt=''>"+
   "<div><b>👮 افسر + همراه · Offizier + Partnerin</b><div>💶 موجودی: <span dir=\"ltr\" data-balance121>"+walletFmt(walletBalance())+"</span> · Spielgeld</div>"+
   "<div class='t3d-ward-icons'>"+equippedIcons+"</div>"+
   "<small>"+equippedNames+"</small></div></div>"+
   "<p><small>XP دوره: "+xp+"/1000 · هر اسلات یک آیتم؛ آیتم قفل با XP باز می‌شود. تجهیزات روی افسر و همراه در بازی دیده می‌شود و خودکار ذخیره می‌شود.</small></p>"+
   "<p><b>ست‌های آماده · Presets</b></p><div class='t3d-row'>"+presetBtns+"</div>"+
   "<p><b>ست شخصی · Eigene Sets</b></p><div class='t3d-row'>"+customBtns+"</div>"+
   slotHtml+
   "<button type='button' class='t3d-chip t3d-ward-custom' style='width:100%'>👤 تغییر ظاهر و یونیفرم · Aussehen ändern</button>"+
   "<button type='button' class='t3d-chip t3d-ward-exit' style='width:100%'>🚪 خروج واضح به شهر · Ausgang zur Stadt</button>"+
   "<button type='button' class='t3d-chip t3d-done'>بستن · Schließen</button>";
  function done(res,msg){
    if(res&&res.state){S.equipment=res.state;saveEquipment();refreshEquipmentRender();}
    if(msg)toast(msg);
    openWardrobeEquipment();
  }
  p.querySelectorAll("[data-eq]").forEach(function(b){b.addEventListener("click",function(){
    var r=api.equip(S.equipment,b.dataset.eq);
    done(r,r.ok?("پوشیده شد · Angelegt: "+api.byId(b.dataset.eq).fa):"قفل است · Gesperrt");});});
  p.querySelectorAll("[data-eq-off]").forEach(function(b){b.addEventListener("click",function(){
    done(api.unequip(S.equipment,b.dataset.eqOff),"برداشته شد · Abgelegt");});});
  p.querySelectorAll("[data-preset]").forEach(function(b){b.addEventListener("click",function(){
    var r=api.applyPreset(S.equipment,b.dataset.preset);
    done(r,"ست آماده اعمال شد · Preset angelegt"+(r.skipped.length?" · قفل: "+r.skipped.join(", "):""));});});
  p.querySelectorAll("[data-eq-save]").forEach(function(b){b.addEventListener("click",function(){
    done(api.saveCustomPreset(S.equipment,+b.dataset.eqSave),"ست شخصی ذخیره شد · Set gespeichert");});});
  p.querySelectorAll("[data-eq-load]").forEach(function(b){b.addEventListener("click",function(){
    var r=api.applyCustomPreset(S.equipment,+b.dataset.eqLoad);
    done(r,r.ok?"ست شخصی اعمال شد · Set angelegt":"این ست خالی است · Slot leer");});});
  p.querySelector(".t3d-ward-custom").addEventListener("click",function(){togglePanel(true);});
  p.querySelector(".t3d-ward-exit").addEventListener("click",function(){p.hidden=true;S.uiOpen=false;exitToCity();});
  p.querySelector(".t3d-done").addEventListener("click",function(){p.hidden=true;S.uiOpen=false;});
  var wc=p.querySelector(".t3d-ward-close");
  if(wc)wc.addEventListener("click",function(){p.hidden=true;S.uiOpen=false;});
  p.scrollTop=scrollKeep; /* v115 keep scroll position after equip */
}

function open(){
  if(S)return;
  var av=loadAvatar(),st=hudStats();
  var ov=el('<div class="t3d-overlay" role="dialog" aria-label="IHK Security Life Sim 3D">'+
   '<div class="t3d-stage"></div>'+
   '<div class="t3d-hud"><b>🎮 IHK SECURITY LIFE SIM · v131</b><span class="t3d-city-name126">'+CITY_NAME126.icon+' '+CITY_NAME126.labelFa+'</span><span class="t3d-stats">XP '+st.xp+'/1000 · '+st.euro+' · ⚡'+st.energy+'%</span>'+
    '<span class="t3d-pop126"></span><span class="t3d-budget127"></span><span class="t3d-life129"></span><span class="t3d-accident129"></span><span class="t3d-zone">🏠 آپارتمان · Wohnung</span><span class="t3d-state">ایستاده · Idle</span><span class="t3d-mode119">🗺️ دوبعدی/سه‌بعدی · 2D/3D</span><span class="t3d-env"></span>'+
   '<button type="button" class="t3d-companion-chip" aria-label="صحبت با همراه افسر · Mit der Partnerin sprechen">'+
   '<img src="'+((typeof window!=="undefined"&&window.COUPLE_THUMB)||COUPLE_FALLBACK_IMG)+'" alt="افسر و همراه همیشه کنار هم" onerror=\'this.onerror=null;this.src=window.__COUPLE_FB\'><span><b>همیشه با هم · Zusammen</b>'+
   '<small class="t3d-companion-state">کنارت ایستاده · Steht neben dir</small></span></button></div>'+
   '<div class="t3d-companion-bubble" role="status"><img src="'+companionImgSrc()+'" alt=""><button type="button" class="t3d-bubble-close" aria-label="بستن گفت‌وگو · Dialog schließen">✕</button>'+
   '<div class="t3d-companion-text"></div></div>'+
   '<div class="t3d-quickbar" role="group" aria-label="دسترسی سریع">'+'<button type="button" class="t3d-tablet-btn">📱 تبلت مأموریت<small>Tablet</small></button>'+'<button type="button" class="t3d-exit-city-btn">🚪 خروج به شهر طلا<small>Ausgang nach Goldstadt</small></button>'+'<button type="button" class="t3d-wardrobe-btn">👔 کمد و تجهیزات<small>Kleiderschrank</small></button><button type="button" class="t3d-accident-btn">🚑 حادثه و بیمه<small>Unfall</small></button><button type="button" class="t3d-life-btn">🏠 زندگی و باشگاه<small>Alltag & Gym</small></button><button type="button" class="t3d-incident-btn">🚨 حادثهٔ پویا<small>Notfall</small></button><button type="button" class="t3d-faction-btn">⚔️ گروه‌ها<small>Bandenkrieg</small></button><button type="button" class="t3d-world-btn">🌍 زمان و فصل<small>Weltzeit</small></button><button type="button" class="t3d-audio-btn">🔊 صدای شهر<small>Audio v131</small></button></div>'+'<div class="t3d-radio-hud" role="status"><span class="t3d-radio-main"></span><span class="t3d-radio-sub"></span>'+'<span class="t3d-radio-actions"><button type="button" data-radio="position">📍 موقعیت</button>'+'<button type="button" data-radio="backup">🆘 پشتیبانی</button>'+'<button type="button" data-radio="report">✅ گزارش</button></span></div>'+   '<button type="button" class="t3d-close" aria-label="بستن · Schließen">✕ بستن · Zu</button>'+
   '<button type="button" class="t3d-custom-btn">👤 ظاهر · Aussehen</button>'+
   '<button type="button" class="t3d-face-btn">🙂 دیدن چهره · Gesicht</button>'+
     '<button type="button" class="t3d-citizens-btn">👥 آموزش با شهروندان · Bürger-Training</button>'+
   '<button type="button" class="t3d-city-btn">🗺️ شهر طلا RP · مأموریت‌ها · Goldstadt-Missionen</button>'+
   '<button type="button" class="t3d-weather-btn">☀️ صاف · Klar</button>'+
    '<button type="button" class="t3d-time-btn">🕐 10:00</button>'+
   '<button type="button" class="t3d-career-btn">📻 تیم و شغل · Team & Karriere</button>'+
   '<button type="button" class="t3d-punch-btn">👊 مشت تمرینی · Schlag</button>'+
   '<button type="button" class="t3d-love-btn">❤️ بغل و بوسه · Umarmung</button>'+
   '<button type="button" class="t3d-weapon-btn">🔫 اسلحه تمرینی · Waffe</button>'+
   '<button type="button" class="t3d-kick-btn">🦵 لگد · Tritt</button>' +
   '<button type="button" class="t3d-guard-btn">🛡️ گارد و دفاع · Deckung</button>' +
   '<button type="button" class="t3d-steal-btn" hidden>🚔 سوار ماشین پلیس با پارتنر (بدون اجازه +۲⭐) · Einsteigen (unerlaubt, +2 Sterne)</button>' +
   '<div class="t3d-car-controls" hidden role="group" aria-label="کنترل ماشین · Autosteuerung">' +
   '<button type="button" data-car="left">◀ چپ<small>Links</small></button>' +
   '<button type="button" data-car="gas" class="t3d-car-gas">▲ گاز<small>Gas</small></button>' +
   '<button type="button" data-car="brake" class="t3d-car-brake">▼ ترمز<small>Bremse</small></button>' +
   '<button type="button" data-car="right">راست ▶<small>Rechts</small></button>' +
   '<button type="button" data-car="start">🔑 استارت<small>Start</small></button>' +
   '<button type="button" data-car="stop">⏹ خاموش<small>Stopp</small></button>' +
   '<button type="button" data-car="siren">🚨 آژیر<small>Sirene</small></button>' +
   '<button type="button" data-car="exit">🚪 پیاده شو<small>Aussteigen</small></button>' +
   '<button type="button" data-car="honk">📯 بوق<small>Hupe</small></button></div>' +
   '<div class="t3d-wanted" hidden role="status" aria-label="ستاره تحت تعقیب پلیس"></div>'+
   '<div class="t3d-prison" hidden role="dialog" aria-label="زندان پلیس RP"><b>⛓️ زندان پلیس RP · <span dir="ltr">RP-Gefängnis</span></b>'+
   '<p class="t3d-prison-time"></p><p class="t3d-prison-balance"></p><p>🕹️ با جوی‌استیک داخل زندان راه بروید · Im Gefängnis gehen</p>'+
   '<button type="button" class="t3d-prison-pay">💵 پرداخت جریمه 50 € و آزادی · 50 € zahlen und frei</button></div>'+
   '<div class="t3d-hearts" aria-hidden="true"></div>'+
   '<button type="button" class="t3d-dest-btn">🧭 هدف · Ziel</button>'+
   '<button type="button" class="t3d-hbf-btn">🚉 Hbf · ایستگاه مرکزی</button>'+
   '<div class="t3d-nav-label" role="status"></div>'+
   '<canvas class="t3d-minimap" width="260" height="260" role="button" tabindex="0" title="نقشه شهر طلا · Goldstadt-Karte" aria-label="نقشه شهر طلا، برای نقشه بزرگ کلیک کن · Goldstadt-Karte, klicken für große Karte"></canvas>'+
   '<div class="t3d-prompt"></div>'+'<button type="button" class="t3d-enter-btn" hidden>🚪 ورود · Eintreten</button>'+'<div class="t3d-toast" role="status"></div>'+
   '<div class="t3d-reward120" role="dialog" aria-label="جایزه · Belohnung" hidden><button type="button" class="t3d-reward-close" aria-label="بستن جایزه · Belohnung schließen">✕</button><b class="t3d-reward-title"></b><p class="t3d-reward-body"></p></div>'+
   '<div class="t3d-joy"><div class="t3d-joy-knob"></div></div>'+
   '<div class="t3d-btns">'+
   '<button type="button" data-btn="run">RUN<small>دویدن · Laufen</small></button>'+
   '<button type="button" data-btn="jump">JUMP<small>پرش · Springen</small></button>'+
   '<button type="button" data-btn="crouch">CROUCH<small>نشستن · Hocken</small></button>'+
   '<button type="button" data-btn="sit">SIT<small>نشستن · Sitzen</small></button>'+
   '<button type="button" data-btn="act" class="t3d-act">ACT<small>تعامل · Aktion</small></button></div>'+
   '<div class="t3d-help">جوی‌استیک یا لمس کف: حرکت · بکش: دوربین · Joystick/Tippen: Gehen · Wischen: Kamera · WASD/Shift/Space/C/E</div>'+
   '<div class="t3d-panel" hidden></div>'+
   '<div class="t3d-armory" hidden></div>'+
   '<div class="t3d-range" hidden><div class="t3d-range-info"></div><canvas></canvas>'+
   '<div class="t3d-range-btns"><button type="button" class="t3d-ads">هدف‌گیری<small>Zielen</small></button>'+
   '<button type="button" class="t3d-reload">تعویض خشاب<small>Nachladen</small></button>'+
   '<button type="button" class="t3d-fire">شلیک<small>Feuer</small></button></div>'+
   '<button type="button" class="t3d-range-quit">پایان تمرین · Training beenden</button></div>'+
   '<div class="t3d-cinema" hidden><canvas></canvas><div class="t3d-cinema-cap"></div>'+
   '<div class="t3d-cinema-bar"><i></i></div>'+
   '<button type="button" class="t3d-cinema-skip">رد کردن فیلم · Film überspringen ⏭</button></div></div>');
  document.body.appendChild(ov);document.body.style.overflow="hidden";
  S={ov:ov,stage:ov.querySelector(".t3d-stage"),toastEl:ov.querySelector(".t3d-toast"),promptEl:ov.querySelector(".t3d-prompt"),
     zoneEl:ov.querySelector(".t3d-zone"),stateEl:ov.querySelector(".t3d-state"),panel:ov.querySelector(".t3d-panel"),avatar:av,
     p:restoreProgress(),comp:null,compChar:null,compAnim:{move:0},compBubbleT:0,compTalkT:0,
     input:{x:0,z:0,run:false,crouch:false,jump:false},keys:{},raf:0,last:0,mode:"loading",engine:null,tapTarget:null,faceView:false,uiOpen:false,rangeSave:loadRangeSave(),range:null,audioCtx:null,rewards:loadRewards(),anim:{move:0,run:0,prevHeading:0,turn:0},wanted:loadWanted(),cityRp:loadCityRp(),policeSim:null,siren:null,weaponT:0,releaseT:0};
  S.comp=restoreCompanion(S.p);
  ov.querySelector(".t3d-close").addEventListener("click",close);
  ov.querySelector(".t3d-companion-chip").addEventListener("click",companionTalk);
  ov.querySelector(".t3d-love-btn").addEventListener("click",loveMoment);
  ov.querySelector(".t3d-punch-btn").addEventListener("click",punchCitizen);
  ov.querySelector(".t3d-kick-btn").addEventListener("click",function(){combatRuntime129("kick");});
  ov.querySelector(".t3d-guard-btn").addEventListener("click",function(){combatRuntime129("guard");});
  ov.querySelector(".t3d-accident-btn").addEventListener("click",function(){ensureAudio();openAccident129();});
  ov.querySelector(".t3d-life-btn").addEventListener("click",function(){ensureAudio();openLife129();});
  ov.querySelector(".t3d-incident-btn").addEventListener("click",function(){ensureAudio();openIncident130();});
  ov.querySelector(".t3d-faction-btn").addEventListener("click",function(){ensureAudio();openFactionWar130();});
  ov.querySelector(".t3d-world-btn").addEventListener("click",function(){ensureAudio();openWorldTime130();});
  ov.querySelector(".t3d-audio-btn").addEventListener("click",function(){ensureAudio();if(CityAudio131)CityAudio131.openAudio131();});
  ov.querySelector(".t3d-weapon-btn").addEventListener("click",misuseWeapon);
  ov.querySelector(".t3d-steal-btn").addEventListener("click",function(){ensureAudio();if(!stealCivilianCar130())carButton("enter",true);});
  ov.querySelectorAll("[data-car]").forEach(function(b){
    var act=b.dataset.car;
    b.addEventListener("pointerdown",function(e){ensureAudio();b.setPointerCapture&&e.pointerId!=null&&b.setPointerCapture(e.pointerId);carButton(act,true);e.preventDefault();});
    ["pointerup","pointercancel","pointerleave"].forEach(function(ev){
      b.addEventListener(ev,function(){carButton(act,false);});});
  });
  ov.querySelector(".t3d-prison-pay").addEventListener("click",payWantedFine);
  ov.querySelector(".t3d-enter-btn").addEventListener("click",function(){ensureAudio();act();}); /* v117 enter button clickable */
  ov.querySelector(".t3d-tablet-btn").addEventListener("click",function(){ensureAudio();openTablet("home");});
  ov.querySelector(".t3d-exit-city-btn").addEventListener("click",exitToCity);
  ov.querySelector(".t3d-wardrobe-btn").addEventListener("click",function(){ensureAudio();openWardrobeEquipment();});
  var rewClose=ov.querySelector(".t3d-reward-close");
  if(rewClose)rewClose.addEventListener("click",function(){closeReward130();});
  var bubClose=ov.querySelector(".t3d-bubble-close");
  if(bubClose)bubClose.addEventListener("click",function(){var b=ov.querySelector(".t3d-companion-bubble");if(b)b.classList.remove("show");if(S)S.compBubbleT=0;});
  ov.querySelectorAll("[data-radio]").forEach(function(b){
    b.addEventListener("click",function(){ensureAudio();radioAction(b.dataset.radio);});});
  ov.querySelector(".t3d-citizens-btn").addEventListener("click",openCitizenTraining);
  ov.querySelector(".t3d-city-btn").addEventListener("click",openCityMissions);
  ov.querySelector(".t3d-weather-btn").addEventListener("click",function(){ensureAudio();cycleWeather();});
  ov.querySelector(".t3d-time-btn").addEventListener("click",function(){ensureAudio();cycleTime();});
  ov.querySelector(".t3d-career-btn").addEventListener("click",openCareerPanel);
  ov.querySelector(".t3d-minimap").addEventListener("click",function(){ensureAudio();openBigMap119();}); /* v119 labeled overview, not zoom-only */
  ov.querySelector(".t3d-hbf-btn").addEventListener("click",function(){ensureAudio();setDest119("hbf");}); /* v119 Hbf one tap */
  S.equipment=loadEquipment(); /* v112 inventory/presets */
  worldNow130();syncWorldTime130();refreshEnvHud();refreshRadioHud();syncScoringOutbox();
  ov.querySelector(".t3d-dest-btn").addEventListener("click",function(){
    S.destIdx=((S.destIdx||0)+1)%DESTS.length;var d=currentDest();
    toast("هدف: "+d.fa+" · Ziel: "+d.de+" — فلش طلایی را دنبال کن");drawMinimap();});
  ov.querySelector(".t3d-custom-btn").addEventListener("click",function(){togglePanel();});
  ov.querySelector(".t3d-face-btn").addEventListener("click",function(){
    S.faceView=!S.faceView;S.tapTarget=null;this.classList.toggle("on",S.faceView);
    this.textContent=S.faceView?"برگشت به بازی · Zurück":"🙂 دیدن چهره · Gesicht";});
  bindControls(ov);
  S.saveHide=function(){saveOnHide();};
  S.saveVis=function(){if(document.visibilityState==="hidden")saveOnHide();};
  S.walletSync121=function(e){if(!e||e.key==="ihk-wallet-shop-v1"||
    e.key==="ihk-course-xp-v1")refreshHudStats();};
  window.addEventListener("storage",S.walletSync121);
  window.addEventListener("ihk-wallet-changed",S.walletSync121);
  window.addEventListener("pagehide",S.saveHide);
  document.addEventListener("visibilitychange",S.saveVis);
  toast("در حال بارگذاری دنیای سه‌بعدی… · 3D-Welt lädt…");
  companionSay(companionContext(),false);
  updateWantedBanner();
  if(S.wanted.phase==="prison")enterPrison();
  loadThree(function(ok){
    if(!S)return;
    if(ok&&window.THREE){for(var attempt=0;attempt<2;attempt++){try{S.safe3d=attempt>0;init3D();S.mode="3d";var mb119=ov.querySelector(".t3d-mode119");if(mb119)mb119.textContent=modeBadge119("3d");toast("با جوی‌استیک راه برو، دوربین را بکش · Gehe mit dem Joystick, wische für die Kamera");return;}catch(e){window.__T3D_ERR=String(e&&e.message||e);console.warn("3D init failed",e);try{if(S.renderer){S.renderer.dispose();if(S.renderer.forceContextLoss)S.renderer.forceContextLoss();S.renderer.domElement.remove();S.renderer=null;}}catch(_e){}}}}
    init2D();S.mode="2d";var mb119b=ov.querySelector(".t3d-mode119");if(mb119b)mb119b.textContent=modeBadge119("2d");toast(window.THREE?"حالت روشن دوبعدی (WebGL در این مرورگر نیست) · Heller 2D-Modus (kein WebGL)":"حالت روشن دوبعدی · Heller 2D-Modus");
  });
  S.raf=requestAnimationFrame(loop);
}
function close(){
  if(!S)return;
  if(window.__IHK_STANDALONE__){ /* standalone file: close button restarts */
    if(S.cinema){cancelAnimationFrame(S.cinema.raf);S.cinema=null;S.ov.querySelector(".t3d-cinema").hidden=true;}
    if(S.range){cancelAnimationFrame(S.range.raf);S.range=null;S.ov.querySelector(".t3d-range").hidden=true;}
    S.ov.querySelector(".t3d-armory").hidden=true;S.uiOpen=false;
    try{localStorage.removeItem(PROGRESS_KEY);if(window.UnifiedSave)UnifiedSave.forget(PROGRESS_KEY);}catch(e){}
    S.p=restoreProgress();S.comp=restoreCompanion(S.p);activateScene(S.p.zone);S.tapTarget=null;S.faceView=false;S.wanted=createWantedState();S.policeSim=null;S.releaseT=0;stopSiren();saveWanted();updateWantedBanner();var pp=S.ov.querySelector(".t3d-prison");if(pp)pp.hidden=true;
    companionSay("home",true);
    var fb=S.ov.querySelector(".t3d-face-btn");if(fb){fb.classList.remove("on");fb.textContent="🙂 دیدن چهره · Gesicht";}
    toast("از اول شروع شد · Neustart");return;
  }
  saveProgress();saveWanted();stopSiren();cancelAnimationFrame(S.raf);
  if(S.buildingGlb){try{S.buildingGlb.dispose();}catch(e){}S.buildingGlb=null;}
  if(S.cinema){cancelAnimationFrame(S.cinema.raf);S.cinema=null;}
  if(S.range){cancelAnimationFrame(S.range.raf);S.range=null;}
  if(S.renderer){try{S.renderer.dispose();if(S.renderer.forceContextLoss)S.renderer.forceContextLoss();}catch(e){}}
  if(S.engine){try{S.engine.stop();}catch(e){}}
  document.removeEventListener("keydown",S.keyDown);document.removeEventListener("keyup",S.keyUp);
  window.removeEventListener("pagehide",S.saveHide);
  document.removeEventListener("visibilitychange",S.saveVis);
  S.ov.remove();document.body.style.overflow="";S=null;
}
function loadThree(cb){
  if(window.THREE)return cb(true);
  var urls=["three.min.js?v=127","./three.min.js?v=127","https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js","https://cdn.jsdelivr.net/npm/three@0.128.0/build/three.min.js","https://unpkg.com/three@0.128.0/build/three.min.js"];
  var i=0,done=false;
  function attempt(){
    if(done)return;
    if(i>=urls.length){done=true;return cb(false);}
    var sc=document.createElement("script");sc.src=urls[i++];sc.async=true;
    var to=setTimeout(function(){sc.remove();attempt();},6000);
    sc.onload=function(){clearTimeout(to);if(window.THREE){if(!done){done=true;cb(true);}}else attempt();};
    sc.onerror=function(){clearTimeout(to);attempt();};
    document.head.appendChild(sc);
  }
  attempt();
}
/* ---------- controls ---------- */
function bindControls(ov){
  var joy=ov.querySelector(".t3d-joy"),knob=ov.querySelector(".t3d-joy-knob"),joyId=null;
  function joyMove(e){
    var r=joy.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;
    var dx=(e.clientX-cx)/(r.width/2),dy=(e.clientY-cy)/(r.height/2);
    var len=Math.hypot(dx,dy);if(len>1){dx/=len;dy/=len;}
    S.input.x=dx;S.input.z=dy;if(Math.hypot(dx,dy)>0.12)S.tapTarget=null;
    knob.style.transform="translate("+(dx*34)+"px,"+(dy*34)+"px)";
  }
  joy.addEventListener("pointerdown",function(e){ensureAudio();joyId=e.pointerId;joy.setPointerCapture(joyId);joyMove(e);e.preventDefault();});
  joy.addEventListener("pointermove",function(e){if(e.pointerId===joyId)joyMove(e);});
  function joyEnd(e){if(e.pointerId===joyId){joyId=null;S.input.x=0;S.input.z=0;knob.style.transform="";}}
  joy.addEventListener("pointerup",joyEnd);joy.addEventListener("pointercancel",joyEnd);
  /* camera swipe on stage */
  var camId=null,lx=0,ly=0,downX=0,downY=0,downT=0;
  S.stage.addEventListener("pointerdown",function(e){ensureAudio();camId=e.pointerId;lx=downX=e.clientX;ly=downY=e.clientY;downT=Date.now();});
  S.stage.addEventListener("pointermove",function(e){
    if(e.pointerId!==camId)return;
    S.p.camYaw-=(e.clientX-lx)*0.005;S.p.camPitch=Math.max(0.08,Math.min(1.15,S.p.camPitch+(e.clientY-ly)*0.004));
    lx=e.clientX;ly=e.clientY;
  });
  function camEnd(e){if(e.pointerId===camId)camId=null;}
  S.stage.addEventListener("pointerup",function(e){
    var wasCam=e.pointerId===camId;camEnd(e);
    if(wasCam&&Math.hypot(e.clientX-downX,e.clientY-downY)<9&&Date.now()-downT<350)tapFloor(e);
  });
  S.stage.addEventListener("pointercancel",camEnd);
  ov.querySelectorAll("[data-btn]").forEach(function(b){
    b.addEventListener("pointerdown",function(e){e.preventDefault();press(b.dataset.btn,b);});
  });
  S.keyDown=function(e){
    if(!S)return;var k=e.key.toLowerCase();S.keys[k]=true;
    if(k.indexOf("arrow")===0||k===" ")e.preventDefault(); /* v119 arrows move, page must not scroll */
    if(k===" "){S.input.jump=true;e.preventDefault();}
    if(k==="c")press("crouch");if(k==="e")press("act");if(k==="x")press("sit");
    if(k==="h")playerHonk129();if(k==="g")combatRuntime129("guard");
    if(k==="k")combatRuntime129("kick");
    if(k==="escape"){if(S.range)endRange();else if(S.uiOpen)closeArmory();else close();}
  };
  S.keyUp=function(e){if(S)S.keys[e.key.toLowerCase()]=false;};
  document.addEventListener("keydown",S.keyDown);document.addEventListener("keyup",S.keyUp);
}
function press(btn,btnEl){
  if(!S)return;
  if(btn==="run"){S.input.run=!S.input.run;if(btnEl)btnEl.classList.toggle("on",S.input.run);}
  else if(btn==="jump"){S.input.jump=true;}
  else if(btn==="crouch"){S.input.crouch=!S.input.crouch;if(S.p.sitting)standUp();if(btnEl)btnEl.classList.toggle("on",S.input.crouch);}
  else if(btn==="sit"){if(S.p.sitting)standUp();else sitDown();}
  else if(btn==="act"){act();}
}
function standUp(){S.p.sitting=false;S.p.pose=null;if(S.engine){try{S.engine.stop();}catch(e){}S.engine=null;}toast("بلند شدی · Du stehst auf");companionSay(companionContext(),true);}
function sitDown(){
  var it=nearestInteract(S.p.x,S.p.z);
  if(it&&it.seat){S.p.x=it.seat[0];S.p.z=it.seat[2];S.p.seatY=it.seat[1];S.p.pose=it.pose||"sit";}
  else{S.p.seatY=0.28;S.p.pose="sit";}
  S.p.sitting=true;toast(S.p.pose==="lie"?"دراز کشیدی، استراحت کن · Du liegst und ruhst dich aus":"نشستی · Du sitzt");
  companionSay(it&&it.id==="desk"?"study":"sit",true);
}
function activateScene(zone){
 if(!S)return sceneIdForZone(zone);
 var id=sceneIdForZone(zone);
 S.sceneState=transitionSceneState(S.sceneState||createSceneState(S.p&&S.p.zone,
  {player:S.p,companion:S.comp,outfit:S.avatar,mission:S.cityRp,progress:S.rewards}),zone);
 /* shared object references stay identical across the transfer */
 S.sceneState.player=S.p;S.sceneState.companion=S.comp;
 S.sceneState.outfit=S.avatar;S.sceneState.mission=S.cityRp;S.sceneState.progress=S.rewards;
 S.activeSceneId=id;
 if(!S.scenes)return id; /* 2D fallback / pre-init: state only */
 var target=S.scenes[id];
 if(S.scene!==target){
  S.scene=target;
  [S.char&&S.char.g,S.compChar&&S.compChar.g,S.navArrow].forEach(function(g){
   if(g)target.add(g); /* add() detaches from the inactive scene */
  });
  var lights=S.sceneLights&&S.sceneLights[id];
  if(lights){S.hemi=lights.hemi;S.amb=lights.amb;S.sun=lights.sun;S.charLight=lights.charLight;}
  S.colliders=(S.collidersByScene&&S.collidersByScene[id])||S.colliders;
  S.camSnap=false; /* frame the couple immediately in the new scene */
  if(typeof applyEnv3D==="function")applyEnv3D();
 }
 return id;
}
function closePanelsForSceneChange(){ /* v116 wardrobe/tablet auto-close on transfer */
  if(!S)return;
  if(S.panel)S.panel.hidden=true;
  var arm=S.ov&&S.ov.querySelector(".t3d-armory-card");if(arm)arm.hidden=true;
  var bub=S.ov&&S.ov.querySelector(".t3d-companion-bubble");
  if(bub)bub.classList.remove("show");
  S.uiOpen=false;
}
function teleport(zone,x,z){
  closePanelsForSceneChange();S.audioZone131=null;
  S.p.zone=zone;S.p.x=x;S.p.z=z;S.p.sitting=false;S.p.pose=null;
  activateScene(zone); /* one renderer, only this scene renders/updates */
  recoverPlayer(S.p,true);
  if(S.comp){var t=companionTarget(S.p);S.comp.x=t.x;S.comp.z=t.z;S.comp.zone=zone;
    S.comp.heading=S.p.heading;S.comp.sitting=false;S.comp.pose=null;saveCompanion();}
  S.zoneEl.textContent=zone==="city"?(CITY_NAME126.icon+" "+CITY_NAME126.labelFa+" — "+districtAt(x,z).fa+" · "+districtAt(x,z).de):(zone==="academy"?"🎓 آکادمی Fachkraft · Akademie":(zone==="prison"?"⛓️ زندان پلیس RP · Gefängnis":(zone==="hbf"?"🚉 ایستگاه مرکزی · Hauptbahnhof Hbf":(zone==="train"?"🚆 داخل قطار · Im Zug":(zone==="polizei"?"🚔 پاسگاه پلیس · Polizeiwache":(zone==="gericht"?"⚖️ دادگاه و دادستانی · Gericht & Staatsanwaltschaft":"🏠 آپارتمان · Wohnung")))))); /* v118 zone labels */
  companionSay((zone==="city"||zone==="hbf"||zone==="train"||zone==="polizei"||zone==="gericht")?"city":(zone==="academy"?"study":"home"),true);
}

function openAcademyClass(id){
  var cls=ACADEMY_CLASSES[id];if(!cls||!S)return;
  S.uiOpen=true;S.input.x=0;S.input.z=0;S.tapTarget=null;
  var p=S.panel;p.hidden=false;
  p.innerHTML="<h3>🎓 "+cls.fa+" · "+cls.de+"</h3>"+
   "<p>شما و دوست‌دخترت با هم سر کلاس نشستید. افسر جواب می‌دهد و XP و پول بازی می‌گیرد.</p>"+
   "<p><small>Zusammen im Unterricht. Der Offizier antwortet und verdient XP und Spielgeld.</small></p>"+
   "<p>"+cls.lessonFa+"</p><p><small>"+cls.lessonDe+"</small></p>"+
   "<p><b>"+cls.qFa+"</b><br><small>"+cls.qDe+"</small></p>"+
   cls.opts.map(function(o,i){return "<button type='button' class='t3d-chip t3d-academy-opt' data-i='"+i+"' style='display:block;width:100%;text-align:start;margin:8px 0'>"+o[0]+"<br><small>"+o[1]+"</small></button>";}).join("")+
   "<div class='t3d-academy-result'></div>"+
   "<button type='button' class='t3d-chip t3d-done'>بستن کلاس · Klasse schließen</button>";
  p.querySelectorAll(".t3d-academy-opt").forEach(function(b){b.addEventListener("click",function(){
    var o=cls.opts[+b.dataset.i],res=p.querySelector(".t3d-academy-result");
    if(o[2]){var rw=claimWorldReward("academy-"+id,10,200,cls.domain,"کلاس آکادمی Fachkraft: "+cls.fa,"Fachkraft-Akademie: "+cls.de);
      res.innerHTML="<p>✅ Super! Toll! Fantastisch! جواب درست است."+rw.msg+"<br><small>Richtig! Gut gemacht.</small></p>";
      companionSay("study",true);}
    else{res.innerHTML="<p>❌ این جواب درست نیست؛ XP کم نمی‌شود. درس را دوباره بخوان و دوباره تلاش کن.<br><small>Falsch, kein XP-Abzug. Bitte erneut versuchen.</small></p>";}
  });});
  p.querySelector(".t3d-done").addEventListener("click",function(){p.hidden=true;S.uiOpen=false;});
}
function openAcademyMission(){
  if(!S)return;S.uiOpen=true;S.input.x=0;S.input.z=0;
  var p=S.panel;p.hidden=false;
  p.innerHTML="<h3>📌 مأموریت آکادمی · Akademie-Mission</h3>"+
   "<p>مأموریت امروز: با هم در هر سه کلاس شرکت کنید، سؤال‌ها را جواب بدهید، بعد در شهر یک گشت امن انجام دهید و گزارش بنویسید.</p>"+
   "<p><small>Heute: alle drei Klassen besuchen, Fragen beantworten, sichere Streife und Bericht.</small></p>"+
   "<button type='button' class='t3d-chip t3d-academy-mission-go' style='width:100%'>قبول مأموریت · Mission annehmen</button>"+
   "<div class='t3d-academy-result'></div>"+
   "<button type='button' class='t3d-chip t3d-done'>بستن · Schließen</button>";
  p.querySelector(".t3d-academy-mission-go").addEventListener("click",function(){
    var rw=claimWorldReward("academy-mission",10,300,"verhalten","مأموریت آکادمی Fachkraft","Mission der Fachkraft-Akademie");
    p.querySelector(".t3d-academy-result").innerHTML="<p>✅ مأموریت قبول شد؛ با هم موفق می‌شوید!"+rw.msg+"</p>";});
  p.querySelector(".t3d-done").addEventListener("click",function(){p.hidden=true;S.uiOpen=false;});
}


var CITIZEN_MISSION_KEY="ihk-citizen-missions-v107";
function citizenMissionState(){
  var d={date:"",queue:[],index:0,score:0,done:false};
  try{var x=JSON.parse(localStorage.getItem(CITIZEN_MISSION_KEY)||localStorage.getItem("ihk-citizen-missions-v106")||"null");if(x&&Array.isArray(x.queue))d=Object.assign(d,x);}catch(e){}
  return d;
}
function saveCitizenMission(m){try{localStorage.setItem(CITIZEN_MISSION_KEY,JSON.stringify(m));}catch(e){}}
function citizenMissionToday(){
  var ids=Object.keys(CITIZEN_SCENARIOS);
  var day=new Date().toLocaleDateString("en-CA",{timeZone:"Europe/Berlin"});
  var seed=0;for(var i=0;i<day.length;i++)seed+=day.charCodeAt(i)*(i+3);
  var queue=[];for(var j=0;j<3;j++)queue.push(ids[(seed+j*2)%ids.length]);
  return {date:day,queue:queue,index:0,score:0,done:false};
}
function startCitizenMission(){
  var m=citizenMissionState(),today=citizenMissionToday();
  if(m.date!==today.date||!m.queue.length)m=today;
  if(m.done){toast("مأموریت امروز کامل شده؛ فردا حادثه‌های جدید · Mission heute geschafft");openCitizenTraining();return;}
  saveCitizenMission(m);
  toast("مأموریت شهر شروع شد: حادثه "+(m.index+1)+" از "+m.queue.length+" · Stadtmission gestartet");
  openCitizenScenario(m.queue[m.index],0);
}

/* ===== v126 Goldstadt families, ID registry, ceremonies (runtime) ===== */
function ensureFamilies126(){
  if(!S.cityRp)S.cityRp=loadCityRp();
  if(!S.cityRp.families126)S.cityRp.families126=familyDefault126();
  S.cityRp.families126=sanitizeFamily126(S.cityRp.families126);
  return S.cityRp.families126;}
function saveFamilies126(){ensureFamilies126();saveCityRp();refreshHudStats();
  if(S.rebuildChildren126)S.rebuildChildren126();}
function esc126(x){return String(x==null?"":x).replace(/[&<>"']/g,function(c){
  return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];});}
/* ===== v131 city services runtime ===== */
function cityDay127(){return ensureFamilies126().day||0;}
function ensureCityBudget127(){
  if(!S.cityRp)S.cityRp=loadCityRp();
  S.cityRp.budget127=sanitizeCityBudget127(S.cityRp.budget127);
  var target=cityDay127();
  if(S.cityRp.budget127.day<target){
    S.cityRp.budget127=advanceCityBudget127(S.cityRp.budget127,target-S.cityRp.budget127.day).state;
  }
  return S.cityRp.budget127;
}
function ensureBank127(){
  if(!S.cityRp)S.cityRp=loadCityRp();
  var b=S.cityRp.bank127||{};
  S.cityRp.bank127={
    savings:Math.max(0,Math.min(1000000,finiteOr(b.savings,500))),
    vote:ELECTION127.candidates.some(function(c){return c.id===b.vote;})?b.vote:""
  };
  return S.cityRp.bank127;
}
function money127(n){return "€"+Math.round(finiteOr(n,0)).toLocaleString("de-DE");}
function rows127(list){return "<div class='t3d-grid127'>"+list.join("")+"</div>";}
function card127(icon,titleFa,titleDe,body){
  return "<div class='t3d-card127'><b>"+icon+" "+esc126(titleFa)+"</b>"+
   "<br><small dir='ltr'>"+esc126(titleDe)+"</small>"+body+"</div>";
}
function personCard127(person,extra){
  return card127(person.icon||"👤",person.fa,person.name||person.de,
   "<p>"+esc126(person.roleFa||"")+"<br><small>"+esc126(person.roleDe||"")+"</small></p>"+
   (person.lineFa?"<p>«"+esc126(person.lineFa)+"»<br><small>„"+esc126(person.lineDe||"")+"“</small></p>":"")+(extra||""));
}
function budgetCard127(){
  var b=cityBudgetSummary127(ensureCityBudget127()),t=cityTaxSummary127();
  return "<div class='t3d-budget127'><b>🏛️ صندوق شهر و بودجه · Stadtkasse &amp; Stadtbudget</b>"+
   "<p>موجودی صندوق شهر: <b dir='ltr'>"+money127(b.balance)+"</b> · مالیات بازی: <b>۱۹٪</b>"+
   "<br>درآمد ماهانه مالیات: <b dir='ltr'>"+money127(t.monthlyTax)+"</b>"+
   " (شهروندان "+money127(t.citizenTax)+" + کارکنان Golden House "+money127(t.workerTax)+")"+
   "<br>هزینه ماهانه شهر: "+money127(b.monthlyExpenses)+" · مانده ماهانه: <b dir='ltr'>"+money127(b.monthlyNet)+"</b>"+
   "<br><small>Stadtkasse: "+money127(b.balance)+" · 19% Spielsteuer · Einnahmen "+money127(t.monthlyTax)+
   "/Monat · Ausgaben "+money127(b.monthlyExpenses)+" · Saldo "+money127(b.monthlyNet)+"</small></p>"+
   "<div class='t3d-row'><button type='button' class='t3d-chip' data-city127='budget'>🏛️ بودجه و مالیات · Budget &amp; Steuern</button>"+
   "<button type='button' class='t3d-chip' data-city127='bank'>🏦 بانک سوفیا کلاین · Bank Sofia Klein</button>"+
   "<button type='button' class='t3d-chip' data-city127='morale'>😊 روحیه و عوامل جرم · Moral &amp; Kriminalität</button>"+
   "<button type='button' class='t3d-chip' data-city127='mafia'>🕵️ پرونده دون ویتو · Don-Vito-Akte</button></div></div>";
}
function electionCard127(){
  var vote=ensureBank127().vote,e=electionSummary127(cityDay127(),vote);
  return "<div class='t3d-election127'><b>🗳️ شهردار موقت و انتخابات · Interim-Bürgermeister &amp; Wahl</b>"+
   personCard127(MAYOR127,"<p>شهردار موقت فعلی: <b>رایان رشیدی</b>، نه آنا.<br><small>Aktueller Interim-Bürgermeister: <b>Rayan Rashidi</b>, nicht Anna.</small></p>")+
   "<p>انتخابات بعدی شهرداری: <b>"+e.nextElectionInDays+" روز شهر</b> دیگر · هر ۹۰ روز شهر"+
   "<br><small>Nächste Bürgermeisterwahl in "+e.nextElectionInDays+" Stadttagen · alle 90 Stadttage</small></p>"+
   rows127(e.candidates.map(function(c){
     return card127(c.id==="rayan-rashidi"?"👑":"🗳️",c.fa,c.name,
      "<p>"+esc126(c.fa==="رایان رشیدی"?"امنیت، بودجه شفاف و نظافت":c.fa==="مریم احمدی"?"خانواده و خدمات اجتماعی":c.fa==="لنا مایر"?"امنیت و نظم":"اقتصاد و بودجه شفاف")+"<br><small>"+esc126(c.name==="Rayan Rashidi"?"Sicherheit, transparentes Budget, Reinigung":c.name==="Maryam Ahmadi"?"Familie und Soziales":c.name==="Lena Meyer"?"Sicherheit und Ordnung":"Wirtschaft und transparentes Budget")+"</small></p>"+
      "<div class='t3d-progress127'><i style='width:"+c.percent+"%'></i></div>"+
      "<p><b>"+c.votes+" رأی · "+c.percent+"٪</b>"+(vote===c.id?" · ✅ رأی شما":"")+
      "<br><small>"+c.votes+" Stimmen · "+c.percent+"%</small></p>"+
      "<button type='button' class='t3d-chip' data-vote127='"+c.id+"'>رأی بده · Wählen</button>");
   }))+"</div>";
}
function moraleCard127(){
  var m=moraleCrime127(cityDay127(),S.cityRp?S.cityRp.minutes:600);
  return "<div class='t3d-morale127'><b>😊 روحیه شهروندان و عوامل جرم · Bürgermoral &amp; Kriminalitätsfaktoren</b>"+
   "<p>"+esc126(m.fa)+"<br><small>"+esc126(m.de)+"</small></p>"+
   "<div class='t3d-progress127 morale'><i style='width:"+m.morale+"%'></i></div>"+
   "<p>روحیه: <b>"+m.morale+"٪</b> · خطر جرم: <b>"+m.crimeRisk+"٪</b> ("+m.level+")"+
   (m.night?" · 🌙 شب خطر را بیشتر می‌کند":"")+
   "<br><small>Moral "+m.morale+"% · Kriminalitätsrisiko "+m.crimeRisk+"%</small></p>"+
   "<div class='t3d-row'><button type='button' class='t3d-chip' data-city127='morale'>جزئیات عوامل · Faktoren ansehen</button></div></div>";
}
function fireCard127(){
  var f=fireEvent127(cityDay127(),S.cityRp?S.cityRp.minutes:600);
  var status=f.active?("🔥 آتش فعال در "+f.location.fa+" · آتش‌نشان‌ها در حال خاموش‌کردن‌اند: "+f.progress+"٪"):
    (f.extinguished?("✅ آتش امروز در "+f.location.fa+" خاموش شد"):
    (f.startMinute>S.cityRp.minutes?("🕐 آتش تصادفی امروز ساعت "+clockText(f.startMinute)+" در "+f.location.fa):
    "✅ امروز آتش تصادفی گزارش نشده است"));
  return "<div class='t3d-fire127'><b>🚒 آتش‌نشانی شهر طلا · Feuerwache Goldstadt</b>"+
   "<p>"+status+"<br><small>"+esc126(f.de)+"</small></p>"+
   "<div class='t3d-progress127 fire'><i style='width:"+f.progress+"%'></i></div>"+
   "<p>ماشین: <b dir='ltr'>"+FIRE_STATION127.truck.name+" · "+FIRE_STATION127.truck.callSign+"</b>"+
   " · "+FIRE_STATION127.truck.waterLiters+" لیتر آب · خدمه "+FIRE_STATION127.crew.length+" نفر"+
   "<br><small>HLF 20 · "+FIRE_STATION127.truck.callSign+" · 2000 Liter Wasser · 6 Feuerwehrleute</small></p>"+
   "<div class='t3d-row'><button type='button' class='t3d-chip' data-city127='fire'>🚒 آتش‌نشان‌ها و ماشین · Crew &amp; Fahrzeug</button></div></div>";
}
function mafiaCard127(){
  var m=mafiaSummary127();
  return "<div class='t3d-mafia127'><b>🕵️ پرونده مافیا: دون ویتو · Mafia-Akte: Don Vito</b>"+
   "<p>"+esc126(m.fa)+"<br><small>"+esc126(m.de)+"</small></p>"+
   "<p>"+esc126(MAFIA127.suspectedFa)+"<br><small>"+esc126(MAFIA127.suspectedDe)+"</small></p>"+
   "<p>"+esc126(MAFIA127.playerFa)+"<br><small>"+esc126(MAFIA127.playerDe)+"</small></p>"+
   "<div class='t3d-row'><button type='button' class='t3d-chip' data-city127='mafia'>🕵️ اعضا و مأموریت‌ها · Mitglieder &amp; Missionen</button></div></div>";
}
function bindCity127(p){
  if(!p)return;
  p.querySelectorAll("[data-city127]").forEach(function(b){
    if(b.dataset.bound127)return;b.dataset.bound127="1";
    b.addEventListener("click",function(){
      var id=b.dataset.city127;
      if(id==="budget")openCityBudget127();
      else if(id==="bank")openBank127();
      else if(id==="morale")openMorale127();
      else if(id==="mafia")openMafia127();
      else if(id==="extremist")openExtremist127();
      else if(id==="citizenship")openCitizenship127();
      else if(id==="fire")openPlace127("fire127");
      else openPlace127(id);
    });
  });
  p.querySelectorAll("[data-vote127]").forEach(function(b){
    if(b.dataset.bound127)return;b.dataset.bound127="1";
    b.addEventListener("click",function(){
      ensureBank127().vote=b.dataset.vote127;saveCityRp();
      var c=ELECTION127.candidates.filter(function(x){return x.id===b.dataset.vote127;})[0];
      toast("🗳️ رأی شما ثبت شد: "+(c?c.fa:"")+" · Stimme gespeichert: "+(c?c.name:""));
      openCityBudget127();
    });
  });
}
function openCityBudget127(){
  ensureCityBudget127();ensureBank127();
  var b=cityBudgetSummary127(S.cityRp.budget127),t=cityTaxSummary127();
  var expenses=CITY_EXPENSES127.map(function(e){
    return card127(e.icon,e.fa,e.de,"<p><b dir='ltr'>"+money127(e.monthly)+" / Monat</b></p>");
  }).join("");
  var ledger=(b.ledger||[]).slice().reverse().map(function(x){
    return "<div class='t3d-card127'>ماه "+x.month+" · مالیات "+money127(x.revenue)+
     " · هزینه "+money127(x.expenses)+" · مانده "+money127(x.net)+
     "<br><small>Monat "+x.month+" · Steuern "+money127(x.revenue)+
     " · Ausgaben "+money127(x.expenses)+" · Saldo "+money127(x.net)+"</small></div>";
  }).join("")||"<p>هنوز ماه مالی کامل نشده؛ مالیات هر ۳۰ روز شهر وارد صندوق شهر می‌شود.</p>";
  var p=panel118("<h3>🏛️ صندوق شهر، مالیات ۱۹٪ و بودجه · Stadtkasse, 19% Steuer &amp; Budget</h3>"+
   budgetCard127()+electionCard127()+moraleCard127()+
   "<h4>💶 مالیات شهروندان و کارکنان · Steuern der Bürger und Golden-House-Mitarbeiterinnen</h4>"+
   rows127([
    card127("👥","شهروندان","Bürger","<p>"+t.citizens+" شهروند · درآمد ماهانه "+money127(t.citizenIncome)+
      "<br>مالیات ۱۹٪: <b dir='ltr'>"+money127(t.citizenTax)+"</b></p>"),
    card127("🌟","کارکنان Golden House","Golden-House-Mitarbeiterinnen","<p>"+t.workers+
      " کارمند بزرگسال · درآمد ماهانه "+money127(t.workerIncome)+
      "<br>مالیات درآمد ۱۹٪: <b dir='ltr'>"+money127(t.workerTax)+"</b></p>"),
    card127("🏛️","درآمد صندوق شهر","Einnahmen der Stadtkasse","<p>کل درآمد ماهانه: <b dir='ltr'>"+
      money127(t.monthlyTax)+"</b><br>وصول بعدی مالیات: "+b.nextTaxInDays+" روز شهر دیگر</p>")
   ])+
   "<p>⚠️ این ۱۹٪ یک قانون ساده بازی روی درآمد ماهانه است؛ مالیات واقعی آلمان پلکانی است و ۱۹٪ نرخ عمومی مالیات بر ارزش افزوده است، نه مالیات درآمد همه شهروندان."+
   "<br><small>19% ist eine einfache Spielregel auf Monatseinkommen; echte deutsche Einkommensteuer ist progressiv, 19% ist der allgemeine Mehrwertsteuersatz.</small></p>"+
   "<h4>🧾 هزینه‌های شهر · Stadtausgaben</h4>"+rows127([expenses])+
   "<h4>📒 دفتر صندوق شهر · Kassenbuch</h4>"+ledger);
  bindCity127(p);
}
function openBank127(){
  ensureCityBudget127();var mine=ensureBank127(),sum=bankSummary127(cityDay127());
  var citizens=CITIZEN_ROSTER.map(function(c){return citizenAccount127(c,cityDay127());});
  var workers=GOLDEN_HOUSE_WORKERS127.map(function(w){return workerAccount127(w,cityDay127());});
  function acctCard(a){
    return card127(a.worker?"🌟":"🏦",a.fa,a.name,
     "<p><small dir='ltr'>"+a.account+" · "+esc126(a.jobDe||"")+"</small>"+
     "<br>درآمد: "+money127(a.income)+" · مالیات ۱۹٪: "+money127(a.tax)+" · خالص: "+money127(a.net)+
     "<br>حساب جاری: <b dir='ltr'>"+money127(a.checking)+"</b> · پس‌انداز: <b dir='ltr'>"+money127(a.savings)+"</b>"+
     "<br><small>Einkommen "+money127(a.income)+" · Steuer "+money127(a.tax)+
     " · Giro "+money127(a.checking)+" · Sparen "+money127(a.savings)+"</small></p>");
  }
  var p=panel118("<h3>🏦 بانک شهر طلا · Goldstadt Bank</h3>"+
   personCard127(BANK127.manager,"<p>خدمات: "+esc126(BANK127.atmFa)+"<br><small>"+esc126(BANK127.atmDe)+"</small></p>")+
   budgetCard127()+
   rows127([
    card127("👮","حساب شما","Ihr Konto","<p>موجودی کیف پول: <b dir='ltr'>"+money127(readBalance114())+"</b>"+
      "<br>پس‌انداز بانکی شما: <b dir='ltr'>"+money127(mine.savings)+"</b> · سود سالانه بازی: ۲٪"+
      "<br><small>Geldbörse "+money127(readBalance114())+" · Ihr Sparguthaben "+money127(mine.savings)+" · 2% Spielzins/Jahr</small></p>"+
      "<div class='t3d-row'><button type='button' class='t3d-chip' data-bank127='deposit'>➕ واریز ۱۰۰€ به پس‌انداز · 100 € sparen</button>"+
      "<button type='button' class='t3d-chip' data-bank127='withdraw'>➖ برداشت ۱۰۰€ · 100 € abheben</button></div>"+
      "<div class='t3d-bank-result127'></div>"),
    card127("🏦","مجموع بانک","Bank gesamt","<p>"+sum.citizenAccounts+" حساب شهروند + "+
      sum.workerAccounts+" حساب کارکنان Golden House"+
      "<br>پس‌انداز شهروندان: "+money127(sum.citizenSavings)+
      "<br>پس‌انداز کارکنان: "+money127(sum.workerSavings)+
      "<br>کل پس‌انداز: <b dir='ltr'>"+money127(sum.totalSavings)+"</b>"+
      "<br>کل حساب جاری: "+money127(sum.totalChecking)+"</p>")
   ])+
   "<h4>🌟 حساب کارکنان Golden House · Konten der Golden-House-Mitarbeiterinnen</h4>"+
   rows127(workers.map(acctCard))+
   "<h4>👥 حساب و پس‌انداز شهروندان · Bürgerkonten und Ersparnisse</h4>"+
   rows127(citizens.map(acctCard)));
  bindCity127(p);
  p.querySelectorAll("[data-bank127]").forEach(function(b){
    b.addEventListener("click",function(){
      var res=p.querySelector(".t3d-bank-result127"),bal=readBalance114();
      if(b.dataset.bank127==="deposit"){
        if(bal<100){res.innerHTML="<p>❌ موجودی کیف پول کمتر از ۱۰۰ یوروی بازی است.</p>";return;}
        if(!spendMoney127(100,"پس‌انداز بانکی","Banksparen")){res.innerHTML="<p>❌ واریز انجام نشد.</p>";return;}
        mine.savings+=100;
      }else{
        if(mine.savings<100){res.innerHTML="<p>❌ پس‌انداز شما کمتر از ۱۰۰ یوروی بازی است.</p>";return;}
        mine.savings-=100;addMoney127(100,"برداشت از پس‌انداز","Sparabhebung");
      }
      saveCityRp();refreshHudStats();openBank127();
    });
  });
}
function spendMoney127(amount,fa,de){
  amount=Math.max(0,Math.round(finiteOr(amount,0)));
  if(readBalance114()<amount)return false;
  return walletSpend(amount,fa,de);
}
function addMoney127(amount,fa,de){
  amount=Math.max(0,Math.round(finiteOr(amount,0)));
  walletEarn(amount,fa,de);return readBalance114();
}
function buy127(p,price,energy,fa,de){
  var res=p.querySelector(".t3d-place-result127");
  if(!spendMoney127(price,fa,de)){
    if(res)res.innerHTML="<p>❌ پول بازی کافی نیست: نیاز "+money127(price)+
     " · موجودی "+money127(readBalance114())+"<br><small>Nicht genug Spielgeld.</small></p>";
    return false;
  }
  if(energy)energyAdd(energy);
  refreshHudStats();
  if(res)res.innerHTML="<p>✅ Super! Toll! Fantastisch! "+esc126(fa)+" خریداری شد · "+money127(price)+
   (energy?" · انرژی +"+energy:"")+"<br><small>"+esc126(de)+" gekauft.</small></p>";
  return true;
}
function openMorale127(){
  var m=moraleCrime127(cityDay127(),S.cityRp?S.cityRp.minutes:600);
  var p=panel118("<h3>😊 روحیه شهروندان و عوامل جرم · Bürgermoral &amp; Kriminalitätsfaktoren</h3>"+
   moraleCard127()+budgetCard127()+
   "<h4>✅ عوامل روحیه خوب · Faktoren guter Moral</h4>"+
   rows127(m.factors.map(function(f){
     return card127("🎓",f.fa,f.de,"<div class='t3d-progress127 morale'><i style='width:"+
       Math.min(100,f.weight*4)+"%'></i></div><p>اثر: "+f.weight+"٪ · Wirkung "+f.weight+"%</p>");
   }))+
   "<h4>⚠️ عوامل افزایش جرم و راه‌حل · Kriminalitätsfaktoren und Lösungen</h4>"+
   rows127(m.crimeFactors.map(function(f){
     return card127("🎓",f.fa,f.de,"<p>خطر: +"+f.risk+"٪<br>راه‌حل: "+esc126(f.fixFa)+
      "<br><small>Risiko +"+f.risk+"% · Lösung: "+esc126(f.fixDe)+"</small></p>");
   }))+
   "<h4>📍 نقاط پرخطر · Brennpunkte</h4>"+
   rows127(m.hotspots.map(function(h){
     return card127("📍",h.fa,h.de,"<div class='t3d-progress127 fire'><i style='width:"+h.risk+
       "%'></i></div><p>خطر فعلی: <b>"+h.risk+"٪</b> · Risiko "+h.risk+"%</p>");
   }))+
   mafiaCard127()+extremistCard127()+
   "<p>اصل مهم: جرم به شرایط و فرصت مربوط است، نه به ملیت یا پناهنده‌بودن. کار، مسکن، مدرسه، ورزش، نظافت، روشنایی، اعتماد و پلیس پاسخ‌گو شهر را امن‌تر می‌کند."+
   "<br><small>Wichtig: Kriminalität hängt von Bedingungen und Gelegenheiten ab, nicht von Nationalität oder Fluchtgeschichte. Arbeit, Wohnen, Schule, Sport, Reinigung, Licht, Vertrauen und ansprechbare Polizei machen die Stadt sicherer.</small></p>");
  bindCity127(p);
}
function openMafia127(){
  var p=panel118("<h3>🕵️ پرونده مافیا: دون ویتو و ۱۵ عضو · Mafia-Akte: Don Vito und 15 Mitglieder</h3>"+
   mafiaCard127()+
   personCard127({icon:"🎩",fa:MAFIA127.boss.fa,name:MAFIA127.boss.name,
     roleFa:MAFIA127.boss.roleFa+" · "+MAFIA127.boss.age+" ساله · "+MAFIA127.boss.clothesFa,
     roleDe:MAFIA127.boss.roleDe+" · "+MAFIA127.boss.age+" Jahre · "+MAFIA127.boss.clothesDe,
     lineFa:MAFIA127.boss.lineFa,lineDe:MAFIA127.boss.lineDe})+
   "<p>"+esc126(MAFIA127.leadersFa)+"<br><small>"+esc126(MAFIA127.leadersDe)+"</small></p>"+
   "<h4>👥 هر ۱۵ عضو · Alle 15 Mitglieder</h4>"+
   rows127(MAFIA127.members.map(function(m,i){
     return card127(i===0?"🎩":"🕵️",m.fa,m.name,
      "<p>"+m.age+" ساله · "+esc126(m.rankFa)+
      "<br>وضعیت: "+(m.status==="under-investigation"?"🔎 تحت تحقیق پلیس/دادستانی":"👀 تحت مشاهده")+
      "<br><small>"+m.age+" Jahre · "+esc126(m.rankDe)+" · "+
      (m.status==="under-investigation"?"unter Ermittlung":"unter Beobachtung")+"</small></p>");
   }))+
   "<h4>🛡️ مأموریت‌های نگهبان · Sicherheitsmissionen</h4>"+
   MAFIA127.missions.map(function(m){
     return "<button type='button' class='t3d-chip' data-mafia127='"+m.id+
      "' style='display:block;width:100%;text-align:start;margin:8px 0'>"+m.icon+" "+
      esc126(m.fa)+"<br><small>"+esc126(m.de)+"</small></button>";
   }).join("")+"<div class='t3d-place-result127'></div>");
  bindCity127(p);
  p.querySelectorAll("[data-mafia127]").forEach(function(b){
    b.addEventListener("click",function(){
      var m=MAFIA127.missions.filter(function(x){return x.id===b.dataset.mafia127;})[0];
      var pp=panel118("<h3>"+m.icon+" "+esc126(m.fa)+"</h3><p><small>"+esc126(m.de)+"</small></p>"+
       "<p><b>"+esc126(m.qFa)+"</b><br><small>"+esc126(m.qDe)+"</small></p>"+
       opts118(m)+"<div class='t3d-res118'></div>");
      quiz118(pp,m,"mafia-"+m.id,15,300,"recht");
    });
  });
}
function placeBuyButtons127(items){
  return rows127(items.map(function(x,i){
    return card127(x.icon||"🛒",x.fa,x.de,
     "<p>"+(x.extraFa?esc126(x.extraFa)+"<br>":"")+
     (x.extraDe?"<small>"+esc126(x.extraDe)+"</small><br>":"")+
     "<b dir='ltr'>"+money127(x.price)+"</b>"+(x.energy?" · انرژی +"+x.energy:"")+"</p>"+
     "<button type='button' class='t3d-chip' data-buy127='"+i+"'>خرید · Kaufen</button>");
  }));
}
function bindPlace127(p,items){
  bindCity127(p);
  p.querySelectorAll("[data-buy127]").forEach(function(b){
    b.addEventListener("click",function(){
      var x=items[+b.dataset.buy127];
      if(x&&buy127(p,x.price,x.energy||0,x.fa,x.de)&&x.de.indexOf("Karosserie")>=0){
        S.carDamage=0;if(S.patrolCar)S.patrolCar.rotation.x=0;
        toast("🔧 ماشین تعمیر شد، خسارت صفر شد · Auto repariert, Schaden 0%");}
    });
  });
}

function extremistCard127(){
  var m=extremistSummary127();
  return "<div class='t3d-extremist127'><b>⚠️ افراد افراطی و مأموریت‌های امنیتی · Extremisten &amp; Sicherheitsmissionen</b>"+
   "<p>"+esc126(m.fa)+"<br><small>"+esc126(m.de)+"</small></p>"+
   "<p>"+esc126(EXTREMIST127.principleFa)+"<br><small>"+esc126(EXTREMIST127.principleDe)+"</small></p>"+
   "<div class='t3d-row'><button type='button' class='t3d-chip' data-city127='extremist'>⚠️ افراد و مأموریت‌ها · Personen &amp; Missionen</button></div></div>";
}
function openExtremist127(){
  var p=panel118("<h3>⚠️ افراد افراطی و مأموریت‌های امنیتی · Extremistische Einzelpersonen &amp; Sicherheitsmissionen</h3>"+
   extremistCard127()+
   "<p>"+esc126(EXTREMIST127.leadersFa)+"<br><small>"+esc126(EXTREMIST127.leadersDe)+"</small></p>"+
   "<h4>👤 افراد خیالی با رفتار خطرناک · Fiktive Personen mit gefährlichem Verhalten</h4>"+
   rows127(EXTREMIST127.individuals.map(function(x){
     return card127("⚠️",x.fa,x.name,"<p>رفتار: "+esc126(x.behaviorFa)+
      "<br>خطر: <b>"+x.risk+"</b><br><small>Verhalten: "+esc126(x.behaviorDe)+
      " · Risiko "+x.risk+"</small></p>");
   }))+
   "<h4>🛡️ مأموریت‌های امنیتی · Sicherheitsmissionen</h4>"+
   EXTREMIST127.missions.map(function(m){
     return "<button type='button' class='t3d-chip' data-extremist127='"+m.id+
      "' style='display:block;width:100%;text-align:start;margin:8px 0'>"+m.icon+" "+
      esc126(m.fa)+"<br><small>"+esc126(m.de)+"</small></button>";
   }).join(""));
  bindCity127(p);
  p.querySelectorAll("[data-extremist127]").forEach(function(b){
    b.addEventListener("click",function(){
      var m=EXTREMIST127.missions.filter(function(x){return x.id===b.dataset.extremist127;})[0];
      var pp=panel118("<h3>"+m.icon+" "+esc126(m.fa)+"</h3><p><small>"+esc126(m.de)+"</small></p>"+
       "<p><b>"+esc126(m.qFa)+"</b><br><small>"+esc126(m.qDe)+"</small></p>"+
       opts118(m)+"<div class='t3d-res118'></div>");
      quiz118(pp,m,"extremist-"+m.id,15,300,"recht");
    });
  });
}

function citizenshipCard127(){
  var m=citizenshipSummary127();
  return "<div class='t3d-citizenship127'><b>🪪 ثبت تابعیت پناهندگان · Einbürgerungsregister</b>"+
   "<p>"+esc126(m.fa)+"<br><small>"+esc126(m.de)+"</small></p>"+
   "<div class='t3d-row'><button type='button' class='t3d-chip' data-city127='citizenship'>🪪 قبول / رد / اعتراض تابعیت · Bewilligung / Ablehnung / Widerspruch</button></div></div>";
}
function openCitizenship127(){
  var statusFa={granted:"✅ قبول شد",rejected:"❌ رد موقت",pending:"⏳ در حال بررسی"};
  var statusDe={granted:"bewilligt",rejected:"vorläufig abgelehnt",pending:"in Prüfung"};
  var p=panel118("<h3>🪪 ثبت تابعیت پناهندگان شهر طلا · Einbürgerungsregister Goldstadt</h3>"+
   citizenshipCard127()+
   "<p>"+esc126(CITIZENSHIP127.officeFa)+"<br><small>"+esc126(CITIZENSHIP127.officeDe)+"</small></p>"+
   "<h4>📋 شرایط تابعیت · Voraussetzungen</h4>"+
   rows127(CITIZENSHIP127.criteria.map(function(c){
     return card127(c.icon,c.fa,c.de,"<p>شرط تابعیت شهر طلا<br><small>Voraussetzung in Goldstadt</small></p>");
   }))+
   "<h4>🗂️ دفتر ثبت تابعیت · Register</h4>"+
   rows127(CITIZENSHIP127.registry.map(function(r){
     return card127(r.status==="granted"?"✅":r.status==="rejected"?"❌":"⏳",r.familyFa,r.familyDe,
      "<p><small dir='ltr'>"+r.id+" · "+r.date+"</small><br><b>"+statusFa[r.status]+"</b>"+
      "<br>دلیل: "+esc126(r.reasonFa)+"<br><small>"+statusDe[r.status]+" · "+esc126(r.reasonDe)+"</small></p>");
   }))+
   "<p>⚖️ "+esc126(CITIZENSHIP127.rightsFa)+"<br><small>"+esc126(CITIZENSHIP127.rightsDe)+"</small></p>");
  bindCity127(p);
}
function openPlace127(id){
  ensureCityBudget127();ensureBank127();
  var title="",body="",items=[];
  if(id==="bank127"||id==="bank"){openBank127();return;}
  if(id==="fire127"){
    var f=fireEvent127(cityDay127(),S.cityRp.minutes);
    title="🚒 آتش‌نشانی، آتش‌نشان‌ها و ماشین آتش‌نشانی · Feuerwache, Feuerwehrleute &amp; Löschfahrzeug";
    body=fireCard127()+
     rows127(FIRE_STATION127.crew.map(function(c){
       return personCard127({icon:"🧑‍🚒",fa:c.fa,name:c.name,roleFa:c.roleFa,roleDe:c.roleDe});
     }))+
     card127("🚒","ماشین آتش‌نشانی HLF 20","Löschfahrzeug HLF 20",
      "<p>نام تماس: <b dir='ltr'>"+FIRE_STATION127.truck.callSign+"</b> · آب: "+
      FIRE_STATION127.truck.waterLiters+" لیتر · خدمه: "+FIRE_STATION127.truck.crew+
      "<br>تجهیزات: "+esc126(FIRE_STATION127.truck.equipmentFa)+
      "<br><small>Ausrüstung: "+esc126(FIRE_STATION127.truck.equipmentDe)+"</small></p>")+
     "<p>🔥 آتش‌های تصادفی شهر هر روز با شانس ۴۵٪ رخ می‌دهد؛ آتش‌نشان‌ها با ماشین HLF 20 می‌رسند و در ۱۲۰ دقیقه شهر خاموش می‌کنند. وظیفه نگهبان: مسیر را خالی، مردم را دور، ۱۱۲ را خبر و وارد دود نشو."+
     "<br><small>Zufallsbrände: 45% Chance pro Stadttag; Crew löscht in 120 Stadtminuten. Sicherheit: Weg frei, Menschen weg, 112 rufen, nicht in Rauch gehen.</small></p>"+
     "<button type='button' class='t3d-chip' data-fire-help127 style='width:100%'>🛡️ کمک امن به آتش‌نشان‌ها · Feuerwehr sicher helfen</button>";
  }else if(id==="amusement127"){
    title="🎡 پارک شهر و شهربازی · Stadtpark &amp; Rummel";
    items=AMUSEMENT127.rides.map(function(r){return {icon:r.icon,fa:r.fa,de:r.de,price:r.price,energy:r.energy};});
    body="<p>"+esc126(AMUSEMENT127.fa)+" · "+esc126(AMUSEMENT127.safetyFa)+
     "<br><small>"+esc126(AMUSEMENT127.de)+" · "+esc126(AMUSEMENT127.safetyDe)+"</small></p>"+
     placeBuyButtons127(items)+moraleCard127();
  }else if(id==="harbor127"){
    title="🌊 دریا، قایق‌ها، کشتی‌ها و بندر · Meer, Boote, Schiffe &amp; Hafen";
    body="<p>"+esc126(HARBOR127.seaFa)+"<br><small>"+esc126(HARBOR127.seaDe)+"</small></p>"+
     rows127(HARBOR127.boats.map(function(v){
       return card127(v.icon,v.fa,v.name,"<p>نوع: "+esc126(v.de)+" · کاپیتان: "+esc126(v.captain)+
        "<br><small>"+esc126(v.type)+" · Kapitän: "+esc126(v.captain)+"</small></p>");
     }))+mafiaCard127();
  }else if(id==="school127"){
    title="🏫 مدرسه شهر طلا · Goldstadt-Schule";
    body="<p>"+SCHOOL127.classes+" کلاس · "+SCHOOL127.students+" دانش‌آموز · مدیر: "+
     esc126(SCHOOL127.principal.fa)+"<br><small>"+SCHOOL127.classes+" Klassen · "+
     SCHOOL127.students+" Schüler · Leitung: "+esc126(SCHOOL127.principal.name)+"</small></p>"+
     rows127(SCHOOL127.teachers.map(function(t){
       return personCard127({icon:"🧑‍🏫",fa:t.fa,name:t.name,roleFa:t.subjectFa,roleDe:t.subjectDe});
     }))+"<p>🛡️ "+esc126(SCHOOL127.safetyFa)+"<br><small>"+esc126(SCHOOL127.safetyDe)+"</small></p>"+moraleCard127();
  }else if(id==="university127"){
    title="🎓 دانشگاه شهر طلا · Universität Goldstadt";
    body="<p>رئیس دانشگاه: "+esc126(UNIVERSITY127.rector.fa)+" · "+UNIVERSITY127.students+
     " دانشجو<br><small>Rektorin: "+esc126(UNIVERSITY127.rector.name)+" · "+UNIVERSITY127.students+" Studierende</small></p>"+
     rows127(UNIVERSITY127.faculties.map(function(f){
       return card127("🎓",f.fa,f.de,"<p>دانشکده دانشگاه شهر طلا<br><small>Fakultät der Universität Goldstadt</small></p>");
     }))+"<p>"+esc126(UNIVERSITY127.libraryFa)+"<br><small>"+esc126(UNIVERSITY127.libraryDe)+"</small></p>";
  }else if(id==="market127"){
    title="🧺 بازار هفتگی شهر طلا · Wochenmarkt Goldstadt";
    items=MARKET127.stalls.map(function(x){return {icon:x.icon,fa:x.fa,de:x.de,price:x.price,energy:x.energy,
      extraFa:"فروشنده: "+x.vendor,extraDe:"Verkäufer/in: "+x.vendor};});
    body="<p>"+"غرفه‌های تازه بازار هفتگی شهر طلا"+"<br><small>"+"Frische Stände des Wochenmarkts Goldstadt"+"</small></p>"+
     placeBuyButtons127(items)+budgetCard127();
  }else if(id==="airport127"){
    title="✈️ فرودگاه، باند و هواپیماهای در حال پرواز · Flughafen, Startbahn &amp; fliegende Flugzeuge";
    body="<p>باند: <b dir='ltr'>"+AIRPORT127.runway.id+"</b> · طول "+AIRPORT127.runway.lengthMeters+
     " متر · برج مراقبت، ترمینال، کنترل امنیتی و پلیس فدرال"+
     "<br><small>Startbahn "+AIRPORT127.runway.id+" · "+AIRPORT127.runway.lengthMeters+
     " m · Tower, Terminal, Sicherheitskontrolle und Bundespolizei</small></p>"+
     rows127(AIRPORT127.planes.map(function(pl){
       var pos=planePosition127(pl,performance.now()/1000);
       return card127("✈️",pl.fa,pl.name,"<p>مقصد: "+esc126(pl.fa)+" · ارتفاع بازی: "+
        Math.round(pos.y)+" متر<br><small>Ziel: "+esc126(pl.de)+" · Spielhöhe "+Math.round(pos.y)+" m</small></p>");
     }))+"<p>🛡️ "+esc126(AIRPORT127.towerFa)+"<br><small>"+esc126(AIRPORT127.towerDe)+"</small></p>";
  }else if(id==="army127"){
    title="🪖 پادگان ارتش، سربازان و تجهیزات · Kaserne, Soldaten &amp; Ausrüstung";
    body=personCard127(ARMY127.chief)+
     rows127(ARMY127.soldiers.map(function(s){
       return card127("🪖",s.fa,s.name,"<p>درجه: <b>"+esc126(s.rankFa)+"</b> · وظیفه: "+esc126(s.rankFa)+
        "<br><small>Rang: "+esc126(s.rankDe)+" · Aufgabe: "+esc126(s.rankDe)+"</small></p>");
     }))+
     card127("🎒","تجهیزات ارتش","Armee-Ausrüstung","<p>"+esc126(ARMY127.equipmentFa)+
      "<br><small>"+esc126(ARMY127.equipmentDe)+"</small></p>")+
     "<p>🛡️ "+esc126(ARMY127.missionFa)+"<br><small>"+esc126(ARMY127.missionDe)+"</small></p>"+
     "<button type='button' class='t3d-chip' data-army-help127 style='width:100%'>🤝 تمرین کمک بحران با ارتش · Krisenhilfe mit Armee üben</button>";
  }else if(id==="refugee127"){
    var rs=refugeeSummary127();
    title="🏠 اقامتگاه انسانی پناهندگان · Humane Flüchtlingsunterkunft";
    body=personCard127(REFUGEE_HOME127.manager)+
     "<p>"+rs.families+" خانواده · "+rs.adults+" بزرگسال · "+rs.children+" کودک · مجموع "+
     rs.residents+" ساکن<br><small>"+rs.families+" Familien · "+rs.adults+" Erwachsene · "+
     rs.children+" Kinder · "+rs.residents+" Bewohner</small></p>"+
     rows127(REFUGEE_HOME127.families.map(function(f){
       return card127("👨‍👩‍👧‍👦",f.fa,f.de,
        "<p>"+f.adults+" بزرگسال + "+f.children+" کودک · زبان: "+esc126(f.languages)+
        "<br>پشتیبانی: "+esc126(f.needFa)+"<br><small>"+f.adults+" Erwachsene + "+
        f.children+" Kinder · "+esc126(f.languages)+" · "+esc126(f.needDe)+"</small></p>");
     }))+"<p>❤️ "+esc126(REFUGEE_HOME127.servicesFa)+"<br><small>"+esc126(REFUGEE_HOME127.servicesDe)+"</small></p>"+
     citizenshipCard127()+"<p>اصل: کرامت، حریم خصوصی، مدرسه، پزشک، زبان و مشاوره حقوقی؛ پناهنده منبع پیش‌فرض جرم نیست."+
     "<br><small>Prinzip: Würde, Privatsphäre, Schule, Arzt, Sprache und Rechtsberatung; Geflüchtete sind nicht standardmäßig eine Kriminalitätsquelle.</small></p>";
  }else if(id==="taxi127"){
    title="🚕 تاکسی‌های زرد شهر طلا · Gelbe Taxis in Goldstadt";
    body="<p>کرایه: شروع "+money127(TAXI127.baseFare)+" + هر کیلومتر "+money127(TAXI127.perKm)+
     " · مثال ۵ کیلومتر: <b dir='ltr'>"+money127(taxiFare127(5))+"</b>"+
     "<br><small>Grundpreis "+money127(TAXI127.baseFare)+" + "+money127(TAXI127.perKm)+
     "/km · 5 km = "+money127(taxiFare127(5))+"</small></p>"+
     rows127(TAXI127.drivers.map(function(d){
       return card127("🚕",d.fa,d.name,"<p>ماشین زرد: <b dir='ltr'>"+d.car+"</b> · شیفت: "+
        esc126(d.shiftFa)+"<br><small>Gelbes Taxi "+d.car+" · Schicht: "+esc126(d.shiftDe)+"</small></p>"+
        "<button type='button' class='t3d-chip' data-taxi127='"+d.id+"'>🚕 سفر ۵ کیلومتری · 5-km-Fahrt ("+money127(taxiFare127(5))+")</button>");
     }));
  }else if(id==="restaurant127"){
    title="🍝 رستوران ماتئو روسی · Restaurant Matteo Rossi";
    items=RESTAURANT127.menu.map(function(x){return {icon:x.icon,fa:x.fa,de:x.de,price:x.price,energy:x.energy};});
    body=personCard127(RESTAURANT127.owner)+placeBuyButtons127(items);
  }else if(id==="cleaning127"){
    title="🧹 خدمات نظافت شهری · Städtische Stadtreinigung";
    body="<p>"+esc126(CLEANING127.budgetFa)+"<br><small>"+esc126(CLEANING127.budgetDe)+"</small></p>"+
     card127("🚛","ماشین جاروب نارنجی","Orange Kehrmaschine","<p><b dir='ltr'>"+
      CLEANING127.truck.name+"</b><br>در شهر حرکت می‌کند و خیابان/میدان/بازار را تمیز می‌کند؛ هزینه از بودجه و مالیات ۱۹٪ است.</p>")+
     rows127(CLEANING127.workers.map(function(w){
       return personCard127({icon:"🧹",fa:w.fa,name:w.name,roleFa:w.roleFa,roleDe:w.roleDe});
     }))+
     rows127([
       card127("🔵","کاغذ","Papier","<p>سطل آبی · Blaue Tonne</p>"),
       card127("🟢","شیشه","Glas","<p>سطل سبز · Grüne Tonne</p>"),
       card127("🟡","بسته‌بندی","Verpackung","<p>سطل زرد · Gelbe Tonne</p>"),
       card127("🟤","زباله تر","Bioabfall","<p>سطل قهوه‌ای · Braune Tonne</p>"),
       card127("⚪","زباله عمومی","Restmüll","<p>سطل خاکستری · Graue Tonne</p>")
     ])+"<p>"+esc126(CLEANING127.binsFa)+"<br><small>"+esc126(CLEANING127.binsDe)+"</small></p>"+
     budgetCard127()+moraleCard127();
  }else if(id==="stadium127"){
    var ss=stadiumSummary127();
    title="🏟️ ورزشگاه و باشگاه Goldstadt FC · Stadion &amp; Goldstadt FC";
    body="<p>ظرفیت: "+STADIUM127.capacity.toLocaleString("de-DE")+" نفر · مربی: "+
     esc126(STADIUM127.club.coach.fa)+" · کاپیتان: شماره "+9+" "+esc126(ss.captain)+
     "<br><small>Kapazität "+STADIUM127.capacity.toLocaleString("de-DE")+" · Trainer "+
     esc126(STADIUM127.club.coach.name)+" · Kapitän Nr. "+9+" "+esc126(ss.captain)+"</small></p>"+
     "<h4>⚽ بازیکنان Goldstadt FC: نام، سن و شماره پیراهن · Spieler: Name, Alter, Trikotnummer</h4>"+
     rows127(STADIUM127.club.players.map(function(pl){
       return card127("⚽",pl.fa,pl.name,"<p><b>شماره "+pl.number+"</b> · "+pl.age+
        " ساله · "+esc126(pl.positionFa)+(pl.captain?" · 👑 کاپیتان":"")+
        "<br><small>Nr. "+pl.number+" · "+pl.age+" Jahre · "+esc126(pl.positionDe)+
        (pl.captain?" · Kapitän":"")+"</small></p>");
     }))+"<p>🛡️ "+esc126(STADIUM127.matchFa)+"<br><small>"+esc126(STADIUM127.matchDe)+"</small></p>"+
     "<button type='button' class='t3d-chip' data-stadium127 style='width:100%'>🎟️ بلیت بازی Goldstadt FC · Spielticket ("+money127(15)+")</button>";
  }else if(id==="cemetery127"){
    title="🕊️ گورستان شهر طلا و مراسم خاکسپاری · Friedhof Goldstadt &amp; Bestattungen";
    items=CEMETERY127.flowers;
    body=rows127([personCard127(CEMETERY127.priest),personCard127(CEMETERY127.undertaker),
      personCard127(CEMETERY127.counselor)])+
     "<h4>⚰️ مراحل خاکسپاری محترمانه · Würdevolle Bestattung</h4>"+
     rows127(CEMETERY127.funeralSteps.map(function(x){
       return card127(x.icon,x.fa,x.de,"<p>مرحله مراسم شهر طلا<br><small>Schritt der Goldstadt-Trauerfeier</small></p>");
     }))+
     "<h4>🪦 قبرهای گورستان · Gräber</h4>"+
     rows127(CEMETERY127.graves.map(function(g){
       return card127("🪦",g.fa,g.name,"<p>"+g.born+"–"+g.died+" · "+g.age+" ساله"+
        "<br>«"+esc126(g.epitaphFa)+"»<br><small>"+g.born+"–"+g.died+" · "+g.age+
        " Jahre · „"+esc126(g.epitaphDe)+"“</small></p>");
     }))+
     "<h4>🌸 گل و شمع یادبود · Blumen und Gedenkkerze</h4>"+placeBuyButtons127(items)+
     "<p>🛡️ "+esc126(CEMETERY127.respectFa)+"<br><small>"+esc126(CEMETERY127.respectDe)+"</small></p>"+
     "<button type='button' class='t3d-chip' data-cemetery127 style='width:100%'>🕊️ کمک محترمانه در مراسم خاکسپاری · Würdevoll bei Bestattung helfen</button>";
  }else if(id==="mosque127"){
    title="🕌 مسجد شهر طلا · Moschee Goldstadt";
    body=personCard127(MOSQUE127.imam)+
     rows127(MOSQUE127.areas.map(function(a){
       return card127(a.icon,a.fa,a.de,"<p>بخش مسجد شهر طلا<br><small>Bereich der Moschee Goldstadt</small></p>");
     }))+"<p>🛡️ "+esc126(MOSQUE127.respectFa)+"<br><small>"+esc126(MOSQUE127.respectDe)+"</small></p>"+
     "<button type='button' class='t3d-chip' data-mosque127 style='width:100%'>🤝 کمک محترمانه به جامعه مسجد · Moscheegemeinde respektvoll helfen</button>";
  }else if(id==="jobcenter127"){
    title="💼 جاب‌سنتر شهر طلا · Jobcenter Goldstadt";
    body=personCard127(JOBCENTER127.caseworker)+
     "<h4>🧭 خدمات جاب‌سنتر · Jobcenter-Leistungen</h4>"+
     rows127(JOBCENTER127.services.map(function(x){
       return card127(x.icon,x.fa,x.de,"<p>خدمت جاب‌سنتر شهر طلا<br><small>Leistung des Jobcenters Goldstadt</small></p>");
     }))+
     "<h4>💼 شغل‌های پیشنهادی · Stellenangebote</h4>"+
     rows127(JOBCENTER127.jobs.map(function(j){
       return card127(j.icon,j.fa,j.de,"<p>"+esc126(j.payFa)+"<br><small>"+esc126(j.payDe)+"</small></p>");
     }))+"<p>⚖️ "+esc126(JOBCENTER127.rightsFa)+"<br><small>"+esc126(JOBCENTER127.rightsDe)+"</small></p>"+
     budgetCard127()+moraleCard127()+
     "<button type='button' class='t3d-chip' data-jobcenter127 style='width:100%'>📄 قرار کاریابی و بررسی رزومه · Vermittlungstermin &amp; Lebenslauf</button>";
  }else if(id==="library127"){
    title="📚 کتابخانه شهر طلا · Stadtbibliothek Goldstadt";
    body=personCard127(LIBRARY127.librarian)+
     rows127(LIBRARY127.sections.map(function(x){
       return card127(x.icon,x.fa,x.de,"<p>بخش کتابخانه شهر طلا<br><small>Bereich der Stadtbibliothek</small></p>");
     }))+"<button type='button' class='t3d-chip' data-library127 style='width:100%'>📚 کارت کتابخانه و مطالعه IHK · Bibliotheksausweis &amp; IHK-Lernen ("+money127(LIBRARY127.cardPrice)+")</button>";
  }else if(id==="museum127"){
    title="🏛️ موزه شهر طلا · Museum Goldstadt";
    body=personCard127(MUSEUM127.curator)+
     rows127(MUSEUM127.exhibits.map(function(x){
       return card127(x.icon,x.fa,x.de,"<p>نمایشگاه موزه شهر طلا<br><small>Ausstellung im Museum Goldstadt</small></p>");
     }))+"<button type='button' class='t3d-chip' data-museum127 style='width:100%'>🎟️ بلیت موزه · Museumsticket ("+money127(MUSEUM127.ticketPrice)+")</button>";
  }else if(id==="post127"){
    title="📮 اداره پست شهر طلا · Postamt Goldstadt";
    items=POST127.services;
    body=personCard127(POST127.clerk)+placeBuyButtons127(items);
  }else if(id==="mechanic127"){
    title="🔧 تعمیرگاه مکانیکی شهر طلا · Autowerkstatt Goldstadt";
    items=MECHANIC127.services;
    body=personCard127(MECHANIC127.mechanic)+
     "<p>خسارت فعلی ماشین شما: <b>"+Math.round(S.carDamage||0)+"٪</b>"+
     "<br><small>Aktueller Autoschaden: "+Math.round(S.carDamage||0)+"%</small></p>"+
     placeBuyButtons127(items)+
     "<p>🛡️ "+esc126(MECHANIC127.safetyFa)+"<br><small>"+esc126(MECHANIC127.safetyDe)+"</small></p>";
  }else if(id==="carshop127"){
    title="🚗 فروشگاه ماشین شهر طلا · Autohaus Goldstadt";
    items=CARSHOP127.cars;
    body=personCard127(CARSHOP127.seller)+placeBuyButtons127(items)+
     "<p>ماشین فعلی شما از اول بازی مال خودتان است؛ اینجا مدل‌های جدید برای خرید با پول بازی است.</p>";
  }else if(id==="bikeshop127"){
    title="🚲 فروشگاه دوچرخه شهر طلا · Fahrradladen Goldstadt";
    items=BIKESHOP127.bikes;
    body=personCard127(BIKESHOP127.seller)+placeBuyButtons127(items)+moraleCard127();
  }else{
    title="🏙️ شهر طلا · Goldstadt";body=budgetCard127()+moraleCard127();
  }
  var p=panel118("<h3>"+title+"</h3>"+body+"<div class='t3d-place-result127'></div>");
  bindPlace127(p,items);
  var fh=p.querySelector("[data-fire-help127]");
  if(fh)fh.addEventListener("click",function(){
    var f=fireEvent127(cityDay127(),S.cityRp.minutes);
    var key="fire-help-"+cityDay127()+"-"+(f.location?f.location.id:"none");
    var rw=claimWorldReward(key,15,300,"verhalten","کمک امن به آتش‌نشان‌ها","Feuerwehr sicher geholfen");
    p.querySelector(".t3d-place-result127").innerHTML="<p>✅ مسیر خالی، مردم دور و ۱۱۲ خبر شد؛ وارد دود نشدی."+rw.msg+"</p>";
    refreshHudStats();
  });
  var ah=p.querySelector("[data-army-help127]");
  if(ah)ah.addEventListener("click",function(){
    var rw=claimWorldReward("army-crisis-"+berlinDay(),15,300,"verhalten",
      "تمرین کمک بحران با ارتش","Krisenhilfe mit Armee geübt");
    p.querySelector(".t3d-place-result127").innerHTML="<p>✅ با ژنرال مارکوس ولف و سربازان، کمک سیل/آتش/تخلیه تمرین شد؛ ارتش پلیس داخلی نیست."+rw.msg+"</p>";
    refreshHudStats();
  });
  p.querySelectorAll("[data-taxi127]").forEach(function(b){
    b.addEventListener("click",function(){
      var d=TAXI127.drivers.filter(function(x){return x.id===b.dataset.taxi127;})[0];
      if(buy127(p,taxiFare127(5),5,"سفر تاکسی زرد با "+d.fa,"Gelbe Taxifahrt mit "+d.name)){
        toast("🚕 "+d.fa+" شما را امن رساند · "+d.name+" hat Sie sicher gebracht");
      }
    });
  });
  var lib=p.querySelector("[data-library127]");
  if(lib)lib.addEventListener("click",function(){buy127(p,LIBRARY127.cardPrice,LIBRARY127.energy,"کارت کتابخانه و مطالعه IHK","Bibliotheksausweis und IHK-Lernen");});
  var mus=p.querySelector("[data-museum127]");
  if(mus)mus.addEventListener("click",function(){buy127(p,MUSEUM127.ticketPrice,MUSEUM127.energy,"بلیت موزه شهر طلا","Museumsticket Goldstadt");});
  var job=p.querySelector("[data-jobcenter127]");
  if(job)job.addEventListener("click",function(){
    var rw=claimWorldReward("jobcenter-appointment-"+berlinDay(),10,200,"kunde",
      "قرار جاب‌سنتر و بررسی رزومه","Jobcenter-Termin und Lebenslauf geprüft");
    p.querySelector(".t3d-place-result127").innerHTML="<p>💼 خانم اشمیت رزومه را بررسی و مسیر آموزش/کار مناسب را پیشنهاد کرد."+rw.msg+"</p>";
    refreshHudStats();
  });
  var mos=p.querySelector("[data-mosque127]");
  if(mos)mos.addEventListener("click",function(){
    var rw=claimWorldReward("mosque-help-"+berlinDay(),10,200,"kunde",
      "کمک محترمانه به جامعه مسجد","Moscheegemeinde respektvoll geholfen");
    p.querySelector(".t3d-place-result127").innerHTML="<p>🕌 با امام کریمی مسیر سالمندان و خروجی‌ها بررسی شد؛ نماز و سکوت محترم ماند."+rw.msg+"</p>";
    refreshHudStats();
  });
  var cem=p.querySelector("[data-cemetery127]");
  if(cem)cem.addEventListener("click",function(){
    var rw=claimWorldReward("cemetery-funeral-"+berlinDay(),10,200,"kunde",
      "کمک محترمانه در خاکسپاری","Würdevoll bei Bestattung geholfen");
    p.querySelector(".t3d-place-result127").innerHTML="<p>🕊️ مسیر تشییع باز، خانواده آرام و مراسم با احترام انجام شد."+rw.msg+"</p>";
    refreshHudStats();
  });
  var st=p.querySelector("[data-stadium127]");
  if(st)st.addEventListener("click",function(){
    buy127(p,15,20,"بلیت Goldstadt FC","Goldstadt-FC-Ticket");
  });
}

function familyCard126(){
  var st=ensureFamilies126(),ps=populationStats126(st);
  return "<div class='t3d-family126'><b>👨‍👩‍👧‍👦 خانواده‌های شهر طلا · Familien in Goldstadt</b>"+
   "<p>جمعیت: <b>"+ps.population+" نفر</b> · "+ps.adults+" بزرگسال · "+
   ps.children+" کودک · "+ps.families+" خانواده · "+ps.singles+" مجرد · روز شهر: "+ps.day+
   "<br><small>Bevölkerung: "+ps.population+" · "+ps.families+" Familien · "+
   ps.children+" Kinder · Stadt-Tag "+ps.day+" (۱ روز شهر = ۱۰ دقیقه واقعی · 1 Stadttag = 10 echte Minuten)</small></p>"+
   "<div class='t3d-row'>"+
   "<button type='button' class='t3d-chip' data-fam126='families'>👨‍👩‍👧 خانواده‌ها و کودکان · Familien</button>"+
   "<button type='button' class='t3d-chip' data-fam126='registry'>🪪 ثبت مشخصات شهروندان · Melderegister</button>"+
   "<button type='button' class='t3d-chip' data-fam126='ceremony'>💍 مراسم ازدواج · Trauung</button></div>"+
   budgetCard127()+electionCard127()+moraleCard127()+fireCard127()+mafiaCard127()+extremistCard127()+citizenshipCard127()+"</div>";}
function bindFamilyCard126(p){
  p.querySelectorAll("[data-fam126]").forEach(function(b){
    b.addEventListener("click",function(){
      if(b.dataset.fam126==="registry")openRegistry126();
      else if(b.dataset.fam126==="ceremony")openCeremony126();
      else openFamily126();});});
  bindCity127(p);}
function openFamily126(){
  var st=ensureFamilies126(),ps=populationStats126(st);
  var famHtml=st.families.map(function(f){
    var A=citizenById126(f.partners[0]),B=citizenById126(f.partners[1]);
    var v=CEREMONY_VENUES126[f.venue]||CEREMONY_VENUES126.rathaus;
    return "<div class='t3d-fam-row126'><b>💍 "+esc126(A.fa)+" ("+citizenAge126(st,A.id)+
     ") و "+esc126(B.fa)+" ("+citizenAge126(st,B.id)+")</b> · "+v.icon+" "+esc126(v.fa)+
     "<br><small dir='ltr'>"+esc126(A.name)+" & "+esc126(B.name)+" · "+esc126(v.de)+"</small>"+
     (f.children.length?"<br>👶 "+f.children.map(function(k){
       var age=childAge126(st,k),stage=childStage126(age);
       return esc126(k.fa)+"، "+Math.floor(age)+" ساله ("+stage.fa+")";}).join(" · "):
       "<br><small>بدون فرزند · Keine Kinder</small>")+"</div>";}).join("");
  var singles=eligibleSingles126(st);
  var events=st.events.slice(-8).reverse().map(function(e){
    return "<p>روز "+e.day+": "+esc126(e.fa)+"<br><small>"+esc126(e.de)+"</small></p>";}).join("");
  var p=panel118("<h3>👨‍👩‍👧‍👦 خانواده‌های شهر طلا · Familien in Goldstadt</h3>"+
   "<p>جمعیت <b>"+ps.population+"</b> نفر: "+ps.adults+" بزرگسال + "+ps.children+
   " کودک · "+ps.families+" خانواده · تولدها: "+ps.births+" · ازدواج‌ها: "+ps.marriages+
   "<br><small>Bevölkerung "+ps.population+" · "+ps.families+" Familien · "+
   "Geburten "+ps.births+" · Hochzeiten "+ps.marriages+"</small></p>"+
   "<p>مجردهای واجد شرایط: "+(singles.length?singles.map(function(c){
     return esc126(c.fa)+" ("+citizenAge126(st,c.id)+")";}).join("، "):"—")+"</p>"+
   "<div class='t3d-row'>"+
   "<button type='button' class='t3d-chip' data-adv126='1'>▶ یک روز شهر · +1 Stadttag</button>"+
   "<button type='button' class='t3d-chip' data-adv126='7'>⏩ هفت روز · +7 Tage</button>"+
   "<button type='button' class='t3d-chip' data-adv126='30'>⏭ سی روز (یک سال سن) · +30 Tage</button>"+
   "<button type='button' class='t3d-chip' data-go126='registry'>🪪 ثبت مشخصات · Melderegister</button>"+
   "<button type='button' class='t3d-chip' data-go126='ceremony'>💍 مراسم ازدواج · Trauung</button></div>"+
   famHtml+"<h4>📰 رویدادهای شهر · Stadt-Ereignisse</h4>"+(events||"<p>هنوز رویدادی نیست.</p>"));
  p.querySelectorAll("[data-adv126]").forEach(function(b){
    b.addEventListener("click",function(){
      var adv=advanceFamilies126(ensureFamilies126(),+b.dataset.adv126);
      S.cityRp.families126=adv.state;
      S.cityRp.budget127=advanceCityBudget127(ensureCityBudget127(),+b.dataset.adv126).state;
      saveFamilies126();
      toast("👨‍👩‍👧 جمعیت شهر طلا: "+adv.stats.population+" نفر · Bevölkerung: "+adv.stats.population);
      openFamily126();});});
  p.querySelectorAll("[data-go126]").forEach(function(b){
    b.addEventListener("click",function(){
      if(b.dataset.go126==="registry")openRegistry126();else openCeremony126();});});
}
function openRegistry126(){
  var st=ensureFamilies126(),reg=registry126(st);
  var rows=reg.map(function(r){
    return "<div class='t3d-id126'><b>🪪 <span dir='ltr'>"+esc126(r.idNumber)+"</span> · "+
     esc126(r.fa)+" · <span dir='ltr'>"+esc126(r.fullName)+"</span></b>"+
     "<br>سن: "+r.age+" سال · تولد: "+r.birthYear+" · "+(r.female?"زن":"مرد")+
     (r.jobFa?" · "+esc126(r.jobFa):" · "+esc126(r.stageFa||""))+
     "<br><small dir='ltr'>Alter "+r.age+" · geb. "+r.birthYear+" · "+
     esc126(r.jobDe||r.stageDe||"")+"</small>"+
     (r.address?"<br>🏠 <span dir='ltr'>"+esc126(r.address)+"</span>":"")+
     "<br>💍 "+esc126(r.maritalFa)+(r.spouseFa?" · همسر: "+esc126(r.spouseFa):"")+
     (r.children?" · فرزند: "+r.children:"")+
     (r.parentsFa?"<br>👨‍👩‍👧 والدین: "+esc126(r.parentsFa.join(" و ")):"")+
     "<br><small>"+esc126(r.statusFa)+" · "+esc126(r.statusDe)+
     " · SIMULATION / شبیه‌سازی</small></div>";}).join("");
  var p=panel118("<h3>🪪 ثبت مشخصات شهروندان شهر طلا · Melderegister Goldstadt</h3>"+
   "<p>"+reg.length+" پرونده ثبت‌شده در شهرداری (بزرگسال و کودک). همه خیالی و شبیه‌سازی آموزشی‌اند؛ سند رسمی نیست."+
   "<br><small>"+reg.length+" registrierte Personen im Rathaus (Erwachsene und Kinder). Fiktiv, Simulation, kein amtliches Dokument.</small></p>"+
   "<div class='t3d-row'><button type='button' class='t3d-chip' data-go126='families'>👨‍👩‍👧 خانواده‌ها · Familien</button>"+
   "<button type='button' class='t3d-chip' data-go126='ceremony'>💍 مراسم ازدواج · Trauung</button></div>"+rows);
  p.querySelectorAll("[data-go126]").forEach(function(b){
    b.addEventListener("click",function(){
      if(b.dataset.go126==="families")openFamily126();else openCeremony126();});});
}
function openCeremony126(venuePref){
  var st=ensureFamilies126(),couple=nextCouple126(st);
  var priestHtml="<div class='t3d-priest126'><b>⛪ پدر ماتیاس · Father Matthias · Pfarrer Matthias</b>"+
   "<p>👕 لباس کشیش: "+PRIEST126.clothingFa+"<br><small>"+PRIEST126.clothingDe+"</small></p>"+
   "<p>🏛️ ثبت قانونی ازدواج در شهرداری (Standesamt) با خانم وبر؛ جشن و برکت در کلیسا با پدر ماتیاس."+
   "<br><small>Rechtliche Eheschließung im Standesamt mit Frau Weber; Feier und Segen in der Kirche mit Pfarrer Matthias.</small></p></div>";
  if(!couple){
    var p0=panel118("<h3>💍 مراسم ازدواج · Trauung</h3>"+priestHtml+
     "<p>فعلاً زوج مجرد واجد شرایطی نیست؛ با گذشت روزهای شهر جمعیت و خانواده‌ها بیشتر می‌شوند.</p>");
    return;}
  var A=citizenById126(couple[0]),B=citizenById126(couple[1]);
  var regA=registryEntry126(st,A.id),regB=registryEntry126(st,B.id);
  var p=panel118("<h3>💍 مراسم ازدواج شهر طلا · Trauung in Goldstadt</h3>"+priestHtml+
   "<p><b>زوج بعدی:</b> "+esc126(A.fa)+" ("+citizenAge126(st,A.id)+" ساله، 🪪 "+
   regA.idNumber+") و "+esc126(B.fa)+" ("+citizenAge126(st,B.id)+" ساله، 🪪 "+regB.idNumber+")"+
   "<br><small dir='ltr'>"+esc126(A.name)+" & "+esc126(B.name)+"</small></p>"+
   "<p>مراحل مراسم: ۱) بررسی کارت شناسایی در ثبت احوال ۲) پرسش و گفتن «بله» ۳) حلقه‌ها 💍 "+
   "۴) ثبت در دفتر ازدواج ۵) سند شبیه‌سازی<br><small>Ablauf: Ausweisprüfung → Ja-Wort → Ringe → Registereintrag → Urkunde (Simulation)</small></p>"+
   "<button type='button' class='t3d-chip' data-marry126='rathaus' style='display:block;width:100%;margin:8px 0'>"+
   "🏛️💍 ازدواج در شهرداری با خانم وبر · Im Rathaus / Standesamt heiraten</button>"+
   "<button type='button' class='t3d-chip' data-marry126='kirche' style='display:block;width:100%;margin:8px 0'>"+
   "⛪💍 مراسم کلیسا با پدر ماتیاس · In der Kirche mit Pfarrer Matthias</button>"+
   "<div class='t3d-ceremony-result126'></div>");
  p.querySelectorAll("[data-marry126]").forEach(function(b){
    b.addEventListener("click",function(){
      var res=marry126(ensureFamilies126(),couple[0],couple[1],b.dataset.marry126);
      if(!res){toast("این زوج دیگر واجد شرایط نیست · Paar nicht mehr verfügbar");return;}
      S.cityRp.families126=res.state;saveFamilies126();
      var txt=ceremonyText126(res.state,res.ceremony);
      var box=p.querySelector(".t3d-ceremony-result126");
      box.innerHTML="<p>🎉💍 Super! Toll! Fantastisch! ازدواج ثبت شد: "+
       esc126(A.fa)+" و "+esc126(B.fa)+"</p><pre class='t3d-doc118' dir='auto' "+
       "style='white-space:pre-wrap;background:rgba(0,0,0,.35);padding:10px;border-radius:12px'>"+
       esc126(txt)+"</pre>"+
       "<button type='button' class='t3d-chip' data-next126='1' style='width:100%'>زوج بعدی · Nächstes Paar</button>";
      box.querySelector("[data-next126]").addEventListener("click",function(){
        openCeremony126(b.dataset.marry126);});
      companionSay("city",true);});});
}

function openCitizenTraining(){
  if(!S)return;S.uiOpen=true;S.input.x=0;S.input.z=0;S.tapTarget=null;
  var p=S.panel;p.hidden=false;
  p.innerHTML="<h3>👥 آموزش Fachkraft با مردم شهر · <span dir='ltr'>Bürger-Training</span></h3>"+
   "<p>افسر و دوست‌دخترش با هم در شهر با شهروندان تمرین می‌کنند: تنش‌زدایی، Hausrecht، سرقت و §127، کودک گمشده، خروجی اضطراری و کمک‌های اولیه.</p>"+
   "<p><small>Zusammen mit Bürgern üben: Deeskalation, Hausrecht, Diebstahl/§127, verlorenes Kind, Notausgang, Erste Hilfe. Falsch = Erklärung und erneut versuchen, kein XP-Abzug.</small></p>"+
   familyCard126()+
   (function(){var m=citizenMissionState(),t=citizenMissionToday();if(m.date!==t.date)m=t;
     return "<div style='border:2px solid #c9a227;border-radius:14px;padding:10px;margin:10px 0'><b>📌 مأموریت امروز شهر · Stadtmission</b>"+
     "<p>سه حادثه واقعی مثل سؤال امتحان، پشت سر هم در شهر. هر حادثه ۲ تصمیم و ۱۰ امتیاز دارد؛ پایان مأموریت جایزه اضافه +۱۰ XP و ۳۰۰ €.</p>"+
     "<p><small>Drei Vorfälle wie Prüfungsfragen, je 2 Entscheidungen und 10 Punkte; Abschlussbonus +10 XP und 300 €.</small></p>"+
     "<p>پیشرفت: "+Math.min(m.index,m.queue.length)+" از "+m.queue.length+" · امتیاز: "+(m.score||0)+"/30"+(m.done?" · ✅ کامل شده":"")+"</p>"+
     "<button type='button' class='t3d-chip t3d-citizen-mission-go' style='width:100%'>"+(m.done?"مأموریت امروز کامل شده":"شروع/ادامه مأموریت شهر")+" · Stadtmission</button></div>";})()+
   Object.keys(CITIZEN_SCENARIOS).map(function(id){var sc=CITIZEN_SCENARIOS[id];
     var done=S.rewards&&S.rewards.claimed&&S.rewards.claimed["citizen-"+id];
     return "<button type='button' class='t3d-chip t3d-citizen-go' data-id='"+id+"' style='display:block;width:100%;text-align:start;margin:8px 0'>"+sc.icon+" "+sc.fa+" · +"+sc.xp+" XP · "+sc.euro+" €"+(done?" · ✅ امروز انجام شده":"")+"<br><small>"+sc.de+"</small></button>";}).join("")+
   "<button type='button' class='t3d-chip t3d-done'>بستن · Schließen</button>";
  bindFamilyCard126(p);
  var mg=p.querySelector(".t3d-citizen-mission-go");if(mg)mg.addEventListener("click",startCitizenMission);
  p.querySelectorAll(".t3d-citizen-go").forEach(function(b){b.addEventListener("click",function(){openCitizenScenario(b.dataset.id,0);});});
  p.querySelector(".t3d-done").addEventListener("click",function(){p.hidden=true;S.uiOpen=false;});
  companionSay("city",true);
}
function openCitizenScenario(id,step){
  var sc=CITIZEN_SCENARIOS[id];if(!sc||!S)return;
  step=step||0;var st=sc.steps[step];if(!st)return;
  S.uiOpen=true;S.input.x=0;S.input.z=0;S.tapTarget=null;
  var p=S.panel;p.hidden=false;
  p.innerHTML="<h3>"+sc.icon+" "+sc.fa+" · <span dir='ltr'>"+sc.de+"</span></h3>"+
   "<p><b>مرحله "+(step+1)+" از "+sc.steps.length+"</b> · شما دو نفر با هم هستید · <small>Zusammen im Einsatz</small></p>"+
   "<p>"+st.citizenFa+"</p><p><small>"+st.citizenDe+"</small></p>"+
   "<p>❤️ "+st.companionFa+"<br><small>"+st.companionDe+"</small></p>"+
   "<p><b>"+st.qFa+"</b><br><small>"+st.qDe+"</small></p>"+
   st.opts.map(function(o,i){return "<button type='button' class='t3d-chip t3d-citizen-opt' data-i='"+i+"' style='display:block;width:100%;text-align:start;margin:8px 0'>"+o[0]+"<br><small>"+o[1]+"</small></button>";}).join("")+
   "<div class='t3d-citizen-result'></div>"+
   "<button type='button' class='t3d-chip t3d-citizen-back'>همه سناریوها · Alle Szenarien</button> "+
   "<button type='button' class='t3d-chip t3d-done'>بستن · Schließen</button>";
  p.querySelectorAll(".t3d-citizen-opt").forEach(function(b){b.addEventListener("click",function(){
    var o=st.opts[+b.dataset.i],res=p.querySelector(".t3d-citizen-result");
    if(!o[2]){res.innerHTML="<p>❌ "+o[3]+" XP کم نمی‌شود؛ دوباره انتخاب کن.<br><small>"+o[4]+" Kein XP-Abzug, erneut versuchen.</small></p>";return;}
    if(step+1<sc.steps.length){
      res.innerHTML="<p>✅ Super! Toll! Fantastisch! "+o[3]+"<br><small>"+o[4]+"</small></p>"+
       "<button type='button' class='t3d-chip t3d-citizen-next' style='width:100%'>مرحله بعد · Weiter</button>";
      res.querySelector(".t3d-citizen-next").addEventListener("click",function(){openCitizenScenario(id,step+1);});
      companionSay("city",true);return;
    }
    var rw=claimWorldReward("citizen-"+id,sc.xp,sc.euro,sc.domain,"آموزش با شهروندان: "+sc.fa,"Bürger-Training: "+sc.de);
    var mission=citizenMissionState(),missionHtml="";
    if(mission.date===citizenMissionToday().date&&!mission.done&&mission.queue[mission.index]===id){
      mission.index++;mission.score=(mission.score||0)+10;
      if(mission.index>=mission.queue.length){
        mission.done=true;
        var bonus=claimWorldReward("citizen-mission",10,300,"verhalten","مأموریت روزانه شهر با شهروندان","Tägliche Stadtmission mit Bürgern");
        missionHtml="<p>📌🏆 مأموریت شهر کامل شد: "+mission.score+"/30 امتیاز، مثل امتحان!"+bonus.msg+"<br><small>Stadtmission geschafft: "+mission.score+"/30 Punkte.</small></p>";
      }else{
        missionHtml="<p>📌 مأموریت شهر: حادثه بعدی آماده است ("+(mission.index+1)+" از "+mission.queue.length+") · امتیاز "+mission.score+"/30</p>"+
        "<button type='button' class='t3d-chip t3d-citizen-mission-next' style='width:100%'>حادثه بعدی مأموریت · Nächster Vorfall</button>";
      }
      saveCitizenMission(mission);
    }
    res.innerHTML="<p>🏆✅ Super! Toll! Fantastisch! سناریو کامل شد. "+o[3]+rw.msg+"<br><small>Szenario geschafft. "+o[4]+"</small></p>"+missionHtml+
     "<button type='button' class='t3d-chip t3d-citizen-again' style='width:100%'>سناریوی بعدی با شهروندان · Nächstes Bürger-Szenario</button>";
    var mn=res.querySelector(".t3d-citizen-mission-next");
    if(mn)mn.addEventListener("click",function(){openCitizenScenario(mission.queue[mission.index],0);});
    res.querySelector(".t3d-citizen-again").addEventListener("click",openCitizenTraining);
    companionSay("city",true);
  });});
  p.querySelector(".t3d-citizen-back").addEventListener("click",openCitizenTraining);
  p.querySelector(".t3d-done").addEventListener("click",function(){p.hidden=true;S.uiOpen=false;});
}

/* ===== v118 panels: Hbf / train / police / court (Persian under German) ===== */
function panel118(html){if(!S)return null;S.uiOpen=true;S.input.x=0;S.input.z=0;S.tapTarget=null;
  var p=S.panel;p.hidden=false;p.innerHTML=html+
   "<button type='button' class='t3d-chip t3d-done118' style='display:block;width:100%;margin-top:10px'>بستن · Schließen</button>";
  p.querySelector(".t3d-done118").addEventListener("click",function(){p.hidden=true;S.uiOpen=false;refreshHudStats();});
  p.scrollTop=0;return p;}

/* v119: one-tap destination + labeled big city map with Hbf pin */
function setDest119(id){
  var want=pinDestId121(id),found=false;
  for(var i=0;i<DESTS.length;i++)if(DESTS[i].id===want){
    S.destIdx=i;found=true;break;}
  if(!found){toast("این مقصد پیدا نشد · Ziel nicht gefunden");return null;}
  var d=currentDest();
  toast("🧭 هدف: "+d.fa+" · Ziel: "+d.de+" — فلش طلایی و برچسب هدف را دنبال کن");
  drawMinimap();return d;}
function openBigMap119(){
  var dest=currentDest(),card=routeCard121(S.p,navTarget(),dest,S.p.zone);
  var routeHtml="<div class='t3d-route120 t3d-route-card121'>"+
   "<b>🧭 مسیر فعلی · Aktuelle Route: "+dest.fa+
   " · <span dir='ltr'>"+dest.de+"</span></b>"+
   "<div>💶 موجودی: <span dir='ltr' data-balance121>"+
   walletFmt(walletBalance())+"</span> · Spielgeld</div>"+
   (card.arrived?"<div>رسیدی ✓ · Angekommen ✓</div>":
     (card.intermediate?"<div>اول: "+card.intermediate.fa+
       " · <span dir='ltr'>Zuerst: "+card.intermediate.de+"</span></div>":"")+
     card.steps.map(function(s,i){return "<div>"+(i+1)+". "+s.fa+
       " · <span dir='ltr'>"+s.de+"</span></div>";}).join("")+
     "<div><b>باقی‌مانده: "+card.remaining+" متر · <span dir='ltr'>"+
     "Noch: "+card.remaining+" m</span></b></div>")+
   "</div>";
  var pins=dedupeCards122(MAP_PINS119.map(function(p){
    var copy={id:p.id,icon:p.icon,fa:p.fa,de:p.de,x:p.x,z:p.z};
    copy._d=S.p.zone==="city"?routePlan120(S.p,p).total:null;
    copy._dest=pinDestId121(p.id);return copy;}))
   .sort(function(a,b){return (a._d==null?1e9:a._d)-(b._d==null?1e9:b._d);})
   .map(function(p){
    var cur=dest.id===p._dest;
    return "<button type='button' class='t3d-chip t3d-map-pin119 "+
     "t3d-route-pin121"+(cur?" on":"")+"' data-pin119='"+p.id+
     "' aria-pressed='"+(cur?"true":"false")+"'>"+
     "<span class='t3d-pin-icon121'>"+p.icon+"</span>"+
     "<span class='t3d-pin-names121'><b>"+p.fa+"</b>"+
     "<small dir='ltr'>"+p.de+"</small></span>"+
     "<span class='t3d-pin-dist121'>"+
     (cur?"🧭 هدف فعلی · Aktuelles Ziel":
       p._d!=null?"مسیر: "+p._d+" متر · Route: "+p._d+" m":
       "اول از ساختمان خارج شو · Zuerst Ausgang")+
     "</span></button>";}).join(""); /* v122 duplicate cards removed above */
  var p=panel118("<h3>🗺️ نقشه شهر طلا · Goldstadt-Karte</h3>"+
   "<p>مقصد را انتخاب کن؛ فلش طلایی و برچسب 🧭 راه را نشان می‌دهند. ایستگاه مرکزی با 🚉 Hbf مشخص است.<br>"+
   "<small>Ziel wählen; goldener Pfeil und 🧭-Label zeigen den Weg. Hauptbahnhof = 🚉 Hbf.</small></p>"+
   routeHtml+"<div class='t3d-route-cards121'>"+pins+"</div>"+
   "<button type='button' class='t3d-chip t3d-map-zoom119' style='display:block;width:100%;margin-top:8px'>🔍 زوم نقشه کوچک: "+
   (S.cityRp.zoom||1)+"× · Kartenzoom</button>");
  p.querySelectorAll("[data-pin119]").forEach(function(b){
    b.addEventListener("click",function(){
      if(setDest119(b.dataset.pin119)){p.hidden=true;S.uiOpen=false;}});});
  p.querySelector(".t3d-map-zoom119").addEventListener("click",function(){
    S.cityRp.zoom=S.cityRp.zoom>=3?1:S.cityRp.zoom+1;saveCityRp();drawMinimap();
    this.textContent="🔍 زوم نقشه کوچک: "+S.cityRp.zoom+"× · Kartenzoom";});
  refreshHudStats();
  return p;}
function quiz118(p,item,rewardKey,xp,euro,domain){
  p.querySelectorAll("[data-opt118]").forEach(function(b){b.addEventListener("click",function(){
    var o=item.opts[+b.dataset.opt118],res=p.querySelector(".t3d-res118");
    if(o[2]){p.querySelectorAll("[data-opt118]").forEach(function(x){x.disabled=true;});
      var rw=claimWorldReward(rewardKey,xp,euro,domain,item.fa||item.de,item.de||item.fa);
      res.innerHTML="<p>✅ Super! Toll! Fantastisch! درست است."+rw.msg+"<br>"+item.whyFa+"<br><small>Richtig! "+item.whyDe+"</small></p>";
      refreshHudStats();}
    else{b.disabled=true;res.innerHTML="<p>❌ درست نیست؛ XP کم نمی‌شود، توضیح را بخوان و دوباره تلاش کن.<br>"+item.whyFa+"<br><small>Falsch, kein XP-Abzug. "+item.whyDe+"</small></p>";}
  });});}
function opts118(item){return item.opts.map(function(o,i){
  return "<button type='button' class='t3d-chip' data-opt118='"+i+"' style='display:block;width:100%;text-align:start;margin:8px 0'>"+o[0]+"<br><small>"+o[1]+"</small></button>";}).join("");}

function trainStep131(dt){
 if(!S||!S.trainG131)return;
 var cyc=trainCycle131(S.cityRp?S.cityRp.minutes:600);
 if(!cyc)return;
 S.trainG131.position.x=142+cyc.offset;
 S.trainG131.visible=cyc.phase!=="ARRIVED";
 if(S.trainPhase131!==cyc.phase){
  var first=S.trainPhase131==null;S.trainPhase131=cyc.phase;
  if(!first&&(S.p.zone==="hbf"||S.p.zone==="train")){
   toast("🚆 "+cyc.announcementFa+" · "+cyc.announcementDe);
   if(CityAudio131)CityAudio131.play(
    cyc.phase==="BOARDING"?"ui-notify":"train",{gain:.7});}}
}
function openHbfSchedule(){
  var mins=S.cityRp?S.cityRp.minutes:600,list=hbfSchedule118(mins);
  var rows=list.map(function(d){
    var st={boarding:"🟢 سوار شوید · Einsteigen",delayed:"🟠 تأخیر "+d.delay+" دقیقه · Verspätung "+d.delay+" Min",
      ontime:"⚪ سر وقت · pünktlich",departed:"⚫ حرکت کرده · abgefahren"}[d.status];
    return "<div style='border:1px solid rgba(255,255,255,.25);border-radius:12px;padding:8px;margin:6px 0'>"+
     "<b dir='ltr'>"+clockText(d.effective)+" · "+d.train+" → "+d.destDe+"</b><br>"+
     d.destFa+" · سکوی "+d.gleis+" · <span dir='ltr'>Gleis "+d.gleis+"</span> · "+st+
     (d.inMin>=0?" · "+d.inMin+" دقیقه دیگر · in "+d.inMin+" Min":"")+"</div>";}).join("");
  var nx=nextDeparture118(mins);
  panel118("<h3>🚉 تابلوی حرکت Hbf · Abfahrtstafel</h3>"+
   "<p>ساعت شهر <b dir='ltr'>"+clockText(mins)+"</b> · برنامه آموزشی خیالی، اطلاعات زنده DB نیست.<br><small>Stadtzeit "+clockText(mins)+" · Fiktiver Trainingsfahrplan, keine DB-Livedaten.</small></p>"+
   (nx?"<p>قطار بعدی: <b dir='ltr'>"+nx.train+" "+clockText(nx.effective)+" Gleis "+nx.gleis+"</b> · "+nx.destFa+"</p>":"")+
   rows+"<p>قطار قابل سوار شدن روی سکوی ۲ است؛ ACT کنار قطار.<br><small>Einsteigbarer Zug an Gleis 2; ACT am Zug.</small></p>");
}
function openZugMissions(where){
  var list=HBF118.missions.concat(ZUG_MISSIONS131)
   .filter(function(m){return !where||m.place===where;});
  var cyc=trainCycle131(S.cityRp?S.cityRp.minutes:600);
  var p=panel118("<h3>👮 Zugbegleiter · مأموریت قطار و سکو</h3>"+
   "<p>با Zugbegleiterin Julia کار کن؛ جواب غلط XP کم نمی‌کند.<br><small>Mit Zugbegleiterin Julia; falsche Antwort kostet kein XP.</small></p>"+
   (cyc?"<p>🚆 <b dir='ltr'>"+cyc.train+" · Gleis "+cyc.gleis+" · "+cyc.phase+
    "</b><br>"+cyc.announcementFa+"<br><small>"+cyc.announcementDe+
    "<br>وظیفه Julia: "+zugbegleiterDuty131(cyc.phase)+"</small></p>":"")+
   list.map(function(m){return "<button type='button' class='t3d-chip' data-zug='"+m.id+
     "' style='display:block;width:100%;text-align:start;margin:8px 0'>"+m.icon+" "+m.fa+"<br><small>"+m.de+" · "+m.legal+"</small></button>";}).join(""));
  p.querySelectorAll("[data-zug]").forEach(function(b){b.addEventListener("click",function(){openZugMission(b.dataset.zug);});});
}
function openZugMission(id){
  var m=zugMission131(id);if(!m)return;
  var p=panel118("<h3>"+m.icon+" "+m.fa+"</h3><p><small>"+m.de+" · "+m.legal+"</small></p>"+
   "<p>"+m.sFa+"<br><small>"+m.sDe+"</small></p><p><b>"+m.qFa+"</b><br><small>"+m.qDe+"</small></p>"+
   opts118(m)+"<div class='t3d-res118'></div>");
  quiz118(p,m,"zug-"+m.id,m.xp,m.euro,m.domain);
}
function openHbfPassengers(where){
  var list=HBF118.passengers.filter(function(x){return where==="train"?x.train:!x.train;});
  var p=panel118("<h3>🧳 مسافران · Fahrgäste</h3>"+
   list.map(function(x){return "<div style='border:1px solid rgba(255,255,255,.25);border-radius:12px;padding:8px;margin:6px 0'>"+
     "<b>"+x.fa+" · "+x.name+"</b> · سکوی "+x.gleis+" · Gleis "+x.gleis+"<br>«"+x.needFa+"»<br><small>„"+x.needDe+"“</small>"+
     "<button type='button' class='t3d-chip' data-pass='"+x.id+"' style='display:block;margin-top:6px'>کمک کن · Helfen</button>"+
     "<div class='t3d-pass-res' id='pass-"+x.id+"'></div></div>";}).join(""));
  p.querySelectorAll("[data-pass]").forEach(function(b){b.addEventListener("click",function(){
    var x=hbfPassengerById118(b.dataset.pass);
    var rw=claimWorldReward("hbf-pass-"+x.id,5,100,"kunde","کمک به مسافر Hbf: "+x.fa,"Fahrgast im Hbf geholfen: "+x.name);
    p.querySelector("#pass-"+x.id).innerHTML="<p>✅ "+x.helpFa+"<br><small>"+x.helpDe+"</small>"+rw.msg+"</p>";
    refreshHudStats();});});
}
function openPoliceDesk(){
  var c=POLICE118.caseFile;
  var p=panel118("<h3>🚔 میز نگهبانی پلیس · Wachhabender</h3>"+
   personCard127(POLICE_CHIEF127)+moraleCard127()+mafiaCard127()+extremistCard127()+
   "<p>پرونده کیفری شبیه‌سازی <b dir='ltr'>"+c.aktenzeichen+"</b> · متهم خیالی: "+c.beschuldigter+"<br>"+
   c.vorwurfFa+"<br><small>"+c.vorwurfDe+"<br>"+c.paragraphen+"</small></p>"+
   "<p>دلیل‌ها: "+c.beweiseFa+"<br><small>Beweise: "+c.beweiseDe+"</small></p>"+
   "<p>مراحل بازداشت قانونی را انجام بده؛ غلط XP کم نمی‌کند.<br><small>Rechtmäßige Festnahme-Schritte; falsch kostet kein XP.</small></p>"+
   POLICE118.detentionSteps.map(function(s){return "<button type='button' class='t3d-chip' data-det='"+s.id+
     "' style='display:block;width:100%;text-align:start;margin:8px 0'>"+s.fa+"<br><small>"+s.de+"</small></button>";}).join(""));
  p.querySelectorAll("[data-det]").forEach(function(b){b.addEventListener("click",function(){
    var s=POLICE118.detentionSteps.filter(function(x){return x.id===b.dataset.det;})[0];
    var pp=panel118("<h3>🚔 "+s.fa+"</h3><p><small>"+s.de+"</small></p><p><b>"+s.qFa+"</b><br><small>"+s.qDe+"</small></p>"+
      opts118(s)+"<div class='t3d-res118'></div>");
    quiz118(pp,s,"detention-"+s.id,15,300,"recht");});});
  bindCity127(p);
}
function openStgbAcademy(){
  var p=panel118("<h3>📚 آکادمی StGB · Strafgesetzbuch</h3>"+
   "<p>قانون کیفری برای نگهبان: حد اختیار خودت را بشناس.<br><small>Strafrecht für Sicherheit: eigene Befugnisse kennen.</small></p>"+
   POLICE118.stgb.map(function(s){return "<button type='button' class='t3d-chip' data-stgb='"+s.id+
     "' style='display:block;width:100%;text-align:start;margin:8px 0'><b dir='ltr'>"+s.para+"</b> "+s.fa+"<br><small>"+s.de+"</small></button>";}).join(""));
  p.querySelectorAll("[data-stgb]").forEach(function(b){b.addEventListener("click",function(){
    var s=stgbById118(b.dataset.stgb);
    var pp=panel118("<h3>📚 <span dir='ltr'>"+s.para+"</span> "+s.fa+"</h3><p><small>"+s.de+"</small></p>"+
      "<p>"+s.lessonFa+"<br><small>"+s.lessonDe+"</small></p><p><b>"+s.qFa+"</b><br><small>"+s.qDe+"</small></p>"+
      opts118(s)+"<div class='t3d-res118'></div>");
    quiz118(pp,s,"stgb-"+s.id,s.xp,s.euro,"recht");});});
}
function docTools118(p,text,filename){
  var pre=p.querySelector(".t3d-doc118");
  p.querySelector("[data-doc-copy]").addEventListener("click",function(){
    try{navigator.clipboard.writeText(pre.textContent);toast("سند کپی شد · Dokument kopiert");}catch(e){toast("کپی نشد؛ متن را دستی انتخاب کن · Bitte manuell kopieren");}});
  p.querySelector("[data-doc-dl]").addEventListener("click",function(){
    var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([pre.textContent],{type:"text/plain;charset=utf-8"}));
    a.download=filename;a.click();setTimeout(function(){URL.revokeObjectURL(a.href);},1000);});
  p.querySelector("[data-doc-print]").addEventListener("click",function(){
    var w2=window.open("","_blank");if(!w2){toast("پنجره چاپ باز نشد · Druckfenster blockiert");return;}
    w2.document.write("<pre style='font-family:sans-serif;white-space:pre-wrap'>"+pre.textContent.replace(/</g,"&lt;")+"</pre>");
    w2.document.close();w2.print();});
}
function openReleaseDoc(){
  var saved={};try{saved=JSON.parse(localStorage.getItem("ihk-release-sim-v118")||"{}");}catch(e){}
  var p=panel118("<h3>📄 سند آزادی شبیه‌سازی · Entlassungsprotokoll (Simulation)</h3>"+
   "<p>آموزش است، سند رسمی نیست. زمان‌ها را وارد کن و سند بساز.<br><small>Training, kein amtliches Dokument. Zeiten eintragen und erstellen.</small></p>"+
   "<label>زمان دستگیری · Festnahme <input class='t3d-in118' data-f='festnahme' value='"+(saved.festnahme||"")+"' placeholder='2026-12-26 10:00'></label>"+
   "<label>زمان آزادی · Entlassung <input class='t3d-in118' data-f='entlassung' value='"+(saved.entlassung||"")+"' placeholder='2026-12-26 14:30'></label>"+
   "<label>اموال برگشتی · Sachen <input class='t3d-in118' data-f='sachen' value='"+(saved.sachen||"")+"' placeholder='Handy, Schlüssel / با رسید'></label>"+
   "<button type='button' class='t3d-chip' data-doc-make style='display:block;width:100%;margin:8px 0'>ساخت سند · Dokument erstellen</button>"+
   "<pre class='t3d-doc118' dir='auto' style='white-space:pre-wrap;background:rgba(0,0,0,.35);padding:10px;border-radius:12px'>"+releaseDocument118(saved)+"</pre>"+
   "<div class='t3d-row'><button type='button' class='t3d-chip' data-doc-copy>کپی · Kopieren</button>"+
   "<button type='button' class='t3d-chip' data-doc-dl>دانلود TXT</button>"+
   "<button type='button' class='t3d-chip' data-doc-print>چاپ · Drucken</button></div>");
  p.querySelector("[data-doc-make]").addEventListener("click",function(){
    var d={};p.querySelectorAll(".t3d-in118").forEach(function(i){d[i.dataset.f]=i.value;});
    try{localStorage.setItem("ihk-release-sim-v118",JSON.stringify(d));}catch(e){}
    p.querySelector(".t3d-doc118").textContent=releaseDocument118(d);
    var rw=claimWorldReward("release-doc",10,200,"recht","سند آزادی شبیه‌سازی کامل شد","Entlassungsprotokoll (Simulation) erstellt");
    if(rw.msg)toast("سند ساخته شد"+rw.msg);refreshHudStats();});
  docTools118(p,null,"entlassung-simulation-v118.txt");
}
function openCourtDecision(id){
  var d=COURT118.decisions.filter(function(x){return x.id===id;})[0];if(!d)return;
  var p=panel118("<h3>⚖️ "+d.fa+"</h3>"+
   rows127(COURT_PEOPLE127.map(function(x){return personCard127(x);}))+
   "<p><small>"+d.de+"</small></p><p><b>"+d.qFa+"</b><br><small>"+d.qDe+"</small></p>"+
    opts118(d)+"<div class='t3d-res118'></div>");
  quiz118(p,d,"court-"+d.id,15,300,"recht");
}
function openGeldstrafe(){
  var p=panel118("<h3>💶 جریمه روزانه · Geldstrafe in Tagessätzen</h3>"+
   personCard127(courtPerson127("thomas-reiner"))+
   "<p>تعداد روز = شدت جرم؛ مبلغ روز = درآمد خالص روزانه.<br><small>Tagessätze nach Schuld, Höhe nach Nettoeinkommen.</small></p>"+
   "<label>تعداد Tagessätze <input class='t3d-in118' data-g='days' type='number' value='30' min='5' max='360'></label>"+
   "<label>درآمد خالص ماهانه € · Monatsnetto <input class='t3d-in118' data-g='net' type='number' value='1200' min='0'></label>"+
   "<button type='button' class='t3d-chip' data-g-calc style='display:block;width:100%;margin:8px 0'>محاسبه · Berechnen</button>"+
   "<div class='t3d-g-res'></div>");
  function calc(){var g=geldstrafe118(+p.querySelector("[data-g='days']").value,+p.querySelector("[data-g='net']").value);
    p.querySelector(".t3d-g-res").innerHTML="<p><b dir='ltr'>"+g.tagessaetze+" Tagessätze × "+g.rate+" € = "+g.total.toLocaleString("de-DE")+" €</b></p>"+
     "<p>"+g.noteFa+"<br><small>"+g.noteDe+"</small></p>";}
  p.querySelector("[data-g-calc]").addEventListener("click",function(){calc();
    var rw=claimWorldReward("geldstrafe-calc",10,200,"recht","محاسبه Geldstrafe Tagessätze","Geldstrafe in Tagessätzen berechnet");
    if(rw.msg)toast("محاسبه شد"+rw.msg);refreshHudStats();});
  calc();
}
function openEinspruch(){
  var today=new Date().toISOString().slice(0,10);
  var p=panel118("<h3>✉️ اعتراض Einspruch · Strafbefehl</h3>"+
   personCard127(courtPerson127("julian-krueger"))+
   "<p>مهلت: <b>۲ هفته پس از ابلاغ</b> (§410 StPO). بدون اعتراض، حکم قطعی می‌شود.<br><small>Frist: 2 Wochen nach Zustellung (§410 StPO). Ohne Einspruch rechtskräftig.</small></p>"+
   "<label>تاریخ ابلاغ · Zustellung <input class='t3d-in118' data-e='date' type='date' value='"+today+"'></label>"+
   "<button type='button' class='t3d-chip' data-e-calc style='display:block;width:100%;margin:8px 0'>مهلت را حساب کن · Frist berechnen</button>"+
   "<div class='t3d-e-res'></div>");
  p.querySelector("[data-e-calc]").addEventListener("click",function(){
    var f=einspruchFrist118(p.querySelector("[data-e='date']").value);
    p.querySelector(".t3d-e-res").innerHTML=f?("<p>"+f.fa+"<br><small>"+f.de+"</small><br><b dir='ltr'>"+f.start+" → "+f.end+"</b></p>"):"<p>تاریخ درست وارد کن · Gültiges Datum eingeben</p>";
    var rw=claimWorldReward("einspruch-frist",10,200,"recht","مهلت Einspruch محاسبه شد","Einspruchsfrist berechnet");
    if(rw.msg)toast("مهلت حساب شد"+rw.msg);refreshHudStats();});
}
function openCaseProfile(){
  var p=panel118("<h3>🗂️ پروفایل پرونده · Fallprofil</h3>"+
   rows127(COURT_PEOPLE127.map(function(x){return personCard127(x);}))+
   personCard127(POLICE_CHIEF127)+mafiaCard127()+
   "<pre class='t3d-doc118' dir='auto' style='white-space:pre-wrap;background:rgba(0,0,0,.35);padding:10px;border-radius:12px'>"+caseProfileText118()+"</pre>"+
   "<div class='t3d-row'><button type='button' class='t3d-chip' data-doc-copy>کپی · Kopieren</button>"+
   "<button type='button' class='t3d-chip' data-doc-dl>دانلود TXT</button>"+
   "<button type='button' class='t3d-chip' data-doc-print>چاپ · Drucken</button></div>");
  docTools118(p,null,"fallprofil-simulation-v118.txt");bindCity127(p);
  var rw=claimWorldReward("case-profile",5,100,"recht","پروفایل پرونده خوانده شد","Fallprofil gelesen");
  if(rw.msg)toast("پروفایل پرونده"+rw.msg);
}

function openLivingDistrict(id){
  var d=livingById118(id);if(!d)return;
  var extra126="";
  if(id==="rathaus")extra126=familyCard126()+
   "<button type='button' class='t3d-chip' data-rathaus126='registry' style='display:block;width:100%;margin:8px 0'>🪪 ثبت مشخصات شهروندان · Melderegister</button>"+
   "<button type='button' class='t3d-chip' data-rathaus126='ceremony' style='display:block;width:100%;margin:8px 0'>🏛️💍 مراسم ازدواج در شهرداری · Trauung im Standesamt</button>";
  if(id==="rotlicht")extra126="<div class='t3d-rotlicht126 t3d-golden127'><b>🔞✨ خانه طلایی · Golden House — مکان مجاز فقط بزرگسالان · Lizenzierter 18+-Betrieb</b>"+
   "<p class='t3d-price127'><b>💶 قیمت: ۵۰ یوروی بازی · Preis: 50 € Spielgeld</b></p>"+
   "<p><b>۶ کارگر بزرگسال مجاز · 6 lizenzierte erwachsene Mitarbeitende</b> — رضایت، حق رد کردن، حریم خصوصی، دکمه هشدار و معاینه منظم نزد <b>دکتر سارا لیندنر</b> در بیمارستان."+
   "<br><small>Einwilligung, Recht auf Ablehnung, Privatsphäre, Alarmknopf und regelmäßiger Gesundheitscheck bei <b>Dr. Sara Lindner</b> im Krankenhaus.</small></p>"+
   "<div class='t3d-workers127'>"+GOLDEN_HOUSE_WORKERS127.map(function(w){
     var health=goldenHouseHealth127(w,S.cityRp&&S.cityRp.families126?
       S.cityRp.families126.day:0);
     return "<button type='button' class='t3d-worker127' data-golden-worker127='"+w.id+"'>"+
      "<b>"+w.fa+" · "+w.name+"</b><span>"+w.age+" ساله · "+w.age+" Jahre</span>"+
      "<span>"+w.shiftFa+" · "+w.shiftDe+"</span><span>💶 ۵۰ یوروی بازی · 50 € Spielgeld</span>"+
      "<span>🩺 "+health.statusFa+"<br><small>"+health.statusDe+"</small></span>"+
      "<span>💶 درآمد ماهانه "+money127(w.income)+" · مالیات ۱۹٪ "+money127(workerTax127(w))+
      "<br><small>Einkommen "+money127(w.income)+" · 19% Steuer "+money127(workerTax127(w))+"</small></span></button>";}).join("")+"</div>"+
   "<div class='t3d-supplies127'><b>🧼 بهداشت و وسایل سلامت · Hygiene & Gesundheitsmaterial</b>"+
   "<p>کاندوم و ژل فقط سالم، پلمب‌شده و در تاریخ؛ وسایل یک‌بارمصرف هرگز دوباره استفاده نمی‌شوند. دکتر سارا لیندنر در معاینه منظم موجودی و تاریخ‌ها را هم کنترل می‌کند."+
   "<br><small>Kondome und Gleitgel nur intakt, versiegelt und haltbar; Einwegmaterial nie wiederverwenden. Dr. Sara Lindner prüft beim Gesundheitscheck auch Bestand und Haltbarkeit.</small></p>"+
   "<div class='t3d-supply-grid127'>"+GOLDEN_HOUSE_SUPPLIES127.map(function(x){
     return "<div class='t3d-supply127'><b>"+x.icon+" "+x.fa+"</b><span>"+x.de+"</span>"+
      "<span>موجودی: "+x.stock+" "+x.unitFa+" · Bestand: "+x.stock+" "+x.unitDe+"</span>"+
      "<span>✓ "+x.expiryFa+" · "+x.expiryDe+"</span></div>";}).join("")+"</div></div>"+
   "<p>فقط نمای بیرونی و مأموریت امنیتی: کنترل سن، حریم خصوصی، تنش‌زدایی، ایمنی کارکنان و خروجی اضطراری. بدون محتوای صریح."+
   "<br><small>Nur Außensicherheit: Alterskontrolle, Privatsphäre, Deeskalation, Mitarbeitenden-Sicherheit, Notausgang. Keine expliziten Inhalte.</small></p>"+
   ROTLICHT_MISSIONS126.map(function(m){
     return "<button type='button' class='t3d-chip' data-rot126='"+m.id+
      "' style='display:block;width:100%;text-align:start;margin:6px 0'>"+m.icon+" "+
      m.fa+"<br><small>"+m.de+"</small></button>";}).join("")+"</div>";
  if(id==="hospital")extra126="<div class='t3d-doctor127'><b>🩺 دکتر سارا لیندنر · Dr. Sara Lindner</b>"+
   "<p>"+DOCTOR_SARA127.roleFa+" · "+DOCTOR_SARA127.roleDe+"<br>👕 "+DOCTOR_SARA127.clothingFa+
   "<br><small>"+DOCTOR_SARA127.clothingDe+"</small></p>"+
   "<p>معاینه منظم هر ۳۰ روز شهر برای هر ۶ کارگر بزرگسال خانه طلایی؛ نتیجه پزشکی محرمانه می‌ماند و نگهبان فقط رسیدن امن و نوبت را بررسی می‌کند."+
   "<br><small>Gesundheitscheck alle 30 Stadttage für alle 6 erwachsenen Golden-House-Mitarbeitenden; medizinische Ergebnisse bleiben vertraulich, Sicherheit prüft nur Termin und sichere Ankunft.</small></p></div>"+
   "<h4>🏥 پزشکان و پرستاران بیمارستان · Ärzte und Pflegekräfte</h4>"+
   rows127(HOSPITAL_STAFF127.doctors.concat(HOSPITAL_STAFF127.nurses).map(function(x){return personCard127(x);}));
  if(id==="fire")extra126=fireCard127()+
   rows127(FIRE_STATION127.crew.map(function(c){return personCard127({icon:"🧑‍🚒",fa:c.fa,name:c.name,roleFa:c.roleFa,roleDe:c.roleDe});}));
  if(id==="harbor")extra126="<div class='t3d-card127'><b>🌊 دریا و بندر · Meer &amp; Hafen</b><p>"+
   HARBOR127.fa+"<br><small>"+HARBOR127.de+"</small></p>"+
   "<button type='button' class='t3d-chip' data-city127='harbor127'>⛵ قایق‌ها و کشتی‌ها · Boote &amp; Schiffe</button></div>"+mafiaCard127();
  if(id==="airport")extra126="<div class='t3d-card127'><b>✈️ فرودگاه و باند 09/27 · Flughafen &amp; Startbahn 09/27</b>"+
   "<p>هواپیماها در آسمان شهر طلا پرواز می‌کنند.<br><small>Flugzeuge fliegen über Goldstadt.</small></p>"+
   "<button type='button' class='t3d-chip' data-city127='airport127'>✈️ پروازها و باند · Flüge &amp; Startbahn</button></div>";
  if(id==="refugee")extra126="<div class='t3d-card127'><b>🏠 اقامتگاه انسانی پناهندگان · Humane Flüchtlingsunterkunft</b>"+
   "<p>۶ خانواده، ۲۵ ساکن، مدرسه، پزشک، زبان و مشاوره حقوقی.<br><small>6 Familien, 25 Bewohner, Schule, Arzt, Sprache, Rechtsberatung.</small></p>"+
   "<button type='button' class='t3d-chip' data-city127='refugee127'>👨‍👩‍👧‍👦 خانواده‌های ساکن · Bewohnerfamilien</button></div>";
  if(id==="cinema")extra126=personCard127(CINEMA127.manager)+
   rows127(CINEMA127.films.map(function(f){
     return card127("🎓",f.fa,f.de,"<p>ساعت "+f.time+" · بلیت "+money127(f.price)+
      "<br><small>"+f.time+" Uhr · Ticket "+money127(f.price)+"</small></p>");
   }))+"<p>🛡️ "+esc126(CINEMA127.safetyFa)+"<br><small>"+esc126(CINEMA127.safetyDe)+"</small></p>";
  if(id==="disco")extra126=rows127([personCard127(DISCO127.doorman),personCard127(DISCO127.dj)])+
   "<p>🎟️ ورودی: "+money127(DISCO127.entryPrice)+" · فقط بزرگسالان"+
   "<br>🛡️ "+esc126(DISCO127.safetyFa)+"<br><small>Eintritt "+money127(DISCO127.entryPrice)+
   " · nur Erwachsene · "+esc126(DISCO127.safetyDe)+"</small></p>"+
   "<button type='button' class='t3d-chip' data-city127='taxi127'>🚕 تاکسی زرد امن · Sicheres gelbes Taxi</button>";
  if(id==="kirche")extra126="<div class='t3d-priest126'><b>⛪ پدر ماتیاس · Father Matthias</b>"+
   "<p>👕 "+PRIEST126.clothingFa+"<br><small>"+PRIEST126.clothingDe+"</small></p></div>"+
   familyCard126()+
   "<button type='button' class='t3d-chip' data-rathaus126='ceremony' style='display:block;width:100%;margin:8px 0'>⛪💍 مراسم ازدواج کلیسا با پدر ماتیاس · Trauung mit Pfarrer Matthias</button>";
  var p=panel118("<h3>"+d.icon+" "+d.fa+" · "+d.de+"</h3>"+
   "<p><b>"+d.npcFa+" · "+d.npcDe+"</b><br>«"+d.lineFa+"»<br><small>„"+d.lineDe+"“</small></p>"+
   extra126+
   "<p><b>"+d.qFa+"</b><br><small>"+d.qDe+"</small></p>"+opts118(d)+"<div class='t3d-res118'></div>");
  bindFamilyCard126(p);bindCity127(p);
  p.querySelectorAll("[data-rot126]").forEach(function(b){
    b.addEventListener("click",function(){
      var m=rotlichtMission126(b.dataset.rot126);if(!m)return;
      var mp=panel118("<h3>"+m.icon+" "+m.fa+" · "+m.de+"</h3>"+
       "<p><b>"+m.qFa+"</b><br><small>"+m.qDe+"</small></p>"+opts118(m)+
       "<div class='t3d-res118'></div>"+
       "<button type='button' class='t3d-chip' data-rot-back='1' style='width:100%'>همه مأموریت‌های Rotlicht · Alle Missionen</button>");
      quiz118(mp,m,"rotlicht-"+m.id,15,300,"recht");
      mp.querySelector("[data-rot-back]").addEventListener("click",function(){
        openLivingDistrict("rotlicht");});});});
  p.querySelectorAll("[data-golden-worker127]").forEach(function(b){
    b.addEventListener("click",function(){
      var w=goldenHouseWorker127(b.dataset.goldenWorker127);if(!w)return;
      var health=goldenHouseHealth127(w,S.cityRp&&S.cityRp.families126?
        S.cityRp.families126.day:0);
      var wp=panel118("<h3>✨ "+w.fa+" · "+w.name+"</h3>"+
       "<p><b>"+w.age+" ساله · "+w.age+" Jahre</b> · "+w.shiftFa+" · "+w.shiftDe+
       "<br>زبان‌ها · Sprachen: "+w.languages+"<br><b>💶 قیمت: ۵۰ یوروی بازی · Preis: 50 € Spielgeld</b></p>"+
       "<p>کارگر بزرگسال و مجاز خانه طلایی؛ رضایت و حق رد کردن همیشه محترم است، عکس/فیلم بدون اجازه ممنوع و دکمه هشدار در دسترس است."+
       "<br><small>Lizenzierte erwachsene Mitarbeitende im Golden House; Einwilligung und Ablehnungsrecht gelten immer, Foto/Film ohne Erlaubnis verboten, Alarmknopf verfügbar.</small></p>"+
       "<div class='t3d-doctor127'><b>🩺 "+health.statusFa+"</b><br><small>"+health.statusDe+
       " · alle "+health.intervalDays+" Stadttage</small></div>"+
       (function(){var a=workerAccount127(w,cityDay127());return "<div class='t3d-card127'><b>🏦 حساب بانکی و مالیات · Bankkonto &amp; Steuer</b>"+
        "<p><small dir='ltr'>"+a.account+"</small><br>درآمد ماهانه: "+money127(a.income)+
        " · مالیات درآمد ۱۹٪: "+money127(a.tax)+" · خالص: "+money127(a.net)+
        "<br>حساب جاری: "+money127(a.checking)+" · پس‌انداز: "+money127(a.savings)+
        "<br><small>Einkommen "+money127(a.income)+" · Steuer "+money127(a.tax)+
        " · Giro "+money127(a.checking)+" · Sparen "+money127(a.savings)+"</small></p></div>";})()+
       "<button type='button' class='t3d-chip' data-golden-back127='1' style='width:100%'>بازگشت به خانه طلایی · Zurück zum Golden House</button>");
      wp.querySelector("[data-golden-back127]").addEventListener("click",function(){
        openLivingDistrict("rotlicht");});});});
  p.querySelectorAll("[data-rathaus126]").forEach(function(b){
    b.addEventListener("click",function(){
      if(b.dataset.rathaus126==="registry")openRegistry126();
      else openCeremony126(id==="kirche"?"kirche":"rathaus");});});
  quiz118(p,d,"living-"+d.id,15,300,d.domain);
  companionSay("city",true);
}
function act(){
  if(S.wanted&&S.wanted.phase==="prison"){toast("در زندان هستی؛ صبر کن یا جریمه 50 € بده · Im Gefängnis: warten oder 50 € zahlen");return;}
  S.p.interacting=true;setTimeout(function(){if(S)S.p.interacting=false;},650);
  var it=nearestInteract(S.p.x,S.p.z);
  if(S.p.zone==="city"){
    var ciNear=nearestCitizen(2.4);
    var itDist=it?Math.hypot(it.x-S.p.x,it.z-S.p.z):999;
    if(ciNear&&Math.hypot(ciNear.x-S.p.x,ciNear.z-S.p.z)<itDist){talkCitizen(ciNear);return;}
  }
  if(!it){toast("نزدیک یک وسیله یا شهروند برو و ACT بزن · Gehe zu einem Objekt oder Bürger und drücke ACT");return;}
  if(it.id.indexOf("city-exit-")===0){
    var bx=buildingById(it.id.slice(10));
    if(bx){doorSound(false);var bd=buildingDoor(bx);teleport("city",bd.x,bd.z+0.6);
      toast("از "+bx.fa+" بیرون آمدید · Ausgang: "+bx.de);}return;}
  if(it.id.indexOf("city-")===0){enterCityBuilding(buildingById(it.id.slice(5)));return;}
  if(it.id==="door"){exitToCity();return;}
  if(it.id==="homedoor"){doorSound(false);teleport("apartment",0,4.4);if(S.exit107)S.exit107.close();var rw2=claimWorldReward("patrol-return",5,100,"verhalten","پایان گشت و برگشت خانه","Streife beendet");toast("برگشتی خانه · Zurück zu Hause"+rw2.msg);return;}
  if(it.id==="wardrobe"){doorSound(true);var rw3=claimWorldReward("wardrobe",0,50,"kunde","یونیفرم مرتب و آماده خدمت","Uniform einsatzbereit");if(rw3.euro)toast("یونیفرم مرتب شد"+rw3.msg);togglePanel(true);return;}
  if(it.id==="armory"){doorSound(true);companionSay("range",true);openArmory();return;}
  if(it.id==="toilet129"){sitDown();useHome129("toilet");return;}
  if(it.id==="bathroom129"){useHome129("bathroom");return;}
  if(it.id==="gym129"){openLife129();return;}
  if(it.id==="bed"){sitDown();useHome129("sleep");return;}
  if(it.id==="desk"){sitDown();var rw5=claimWorldReward("desk-study",10,200,"recht","مطالعه IHK در خانه","IHK-Lernen zu Hause");toast("مطالعه IHK: §32 Notwehr = دفاع مشروع · Lernen: §32 Notwehr"+rw5.msg);return;}
  if(it.id==="fridge"){energyAdd(25);var rw6=claimWorldReward("fridge",0,50,"wiso","غذای سالم شیفت","Gesundes Schichtessen");refreshHudStats();toast("غذا و نوشیدنی خوردی، انرژی +۲۵ · Gegessen, Energie +25"+rw6.msg);return;}
  if(it.id==="sofa"){sitDown();var rw7=claimWorldReward("sofa-rest",0,50,"wiso","استراحت کوتاه روی مبل","Kurze Ruhepause");if(rw7.euro)toast("استراحت کردی"+rw7.msg);return;}
  if(it.id==="office"){
    if(S.rewards.claimed["mall-mission"]){toast("مأموریت امروز انجام شده؛ فردا مأموریت جدید · Mission heute erledigt");return;}
    S.rewards.missionActive=true;saveRewards();
    toast("مأموریت گرفتی: برو مرکز خرید، مشتری عصبانی را آرام کن و حادثه را گزارش بده · Mission: Einkaufszentrum, deeskalieren, melden");return;}
  if(it.id==="mall"){
    if(!S.rewards.missionActive){toast("اول از دفتر امنیت مأموریت بگیر · Hole zuerst die Mission im Sicherheitsbüro");return;}
    openMallMission();return;}
  if(it.id==="supermarket"){doorSound(true);energyAdd(40);var rwS=claimWorldReward("supermarket",5,100,"wiso","خرید سالم از سوپرمارکت","Gesunder Einkauf im Supermarkt");refreshHudStats();if(S.carDamage>0){toast("ماشین تعمیر شد، خسارت صفر شد · Auto repariert");S.carDamage=0;if(S.patrolCar)S.patrolCar.rotation.x=0;}
    toast("از سوپرمارکت غذا و نوشیدنی خریدی، انرژی +۴۰ · Im Supermarkt eingekauft, Energie +40"+rwS.msg);return;}
  if(it.id==="weaponshop"){doorSound(true);companionSay("range",true);openArmory();toast("مغازه اسلحه: فقط اسلحه تمرینی خریده‌شده · Waffengeschäft: nur gekaufte Trainingswaffe");return;}
  if(it.id==="academy"){doorSound(true);teleport("academy",106,4.6);toast("با هم وارد آکادمی Fachkraft شدید؛ به کلاس‌ها بروید و ACT بزنید · Zusammen in der Fachkraft-Akademie");return;}
  if(it.id==="academy-exit"){doorSound(false);teleport("city",51.5,-3.4);toast("از آکادمی برگشتید به خیابان شهر · Zurück auf der Straße");return;}
  if(ACADEMY_CLASSES[it.id]){sitDown();openAcademyClass(it.id);return;}
  if(it.id==="academy-mission"){openAcademyMission();return;}
  if(it.id==="citizens"){openCitizenTraining();return;}
  if(CITIZEN_SCENARIOS[it.id]){openCitizenScenario(it.id,0);return;}
  /* v118 Hbf / train / police / court */
  if(it.id==="hbf-exit"){doorSound(false);teleport("city",92,17.8);toast("از Hbf برگشتید به خیابان شهر · Zurück auf der Straße");return;}
  if(it.id==="hbf-board"){openHbfSchedule();return;}
  if(it.id==="hbf-zugbegleiter"){openZugMissions("hbf");return;}
  if(it.id==="hbf-passengers"){openHbfPassengers("hbf");return;}
  if(it.id==="train-enter"){doorSound(true);teleport("train",165,0);toast("🚆 با هم سوار قطار شدید؛ مسافران، Zugbegleiter و کنترل بلیت داخل قطار · Zusammen im Zug: Fahrgäste und Ticketkontrolle");return;}
  if(it.id==="train-exit"){doorSound(false);teleport("hbf",144,-1.5);toast("از قطار پیاده شدید، سکوی ۲ Hbf · Ausgestiegen an Gleis 2");return;}
  if(it.id==="train-passengers"){openHbfPassengers("train");return;}
  if(it.id==="train-zugbegleiter"){openZugMissions("train");return;}
  if(it.id==="gericht-enter-city"||it.id==="polizei-gericht"){doorSound(true);teleport("gericht",205,4.6);toast("⚖️ با هم وارد دادگاه و دادستانی شدید · Zusammen in Gericht und Staatsanwaltschaft");return;}
  if(it.id==="polizei-exit"){doorSound(false);teleport("city",34,-18.8);toast("از پاسگاه پلیس برگشتید به خیابان · Zurück auf der Straße");return;}
  if(it.id==="polizei-desk"||it.id==="polizei-cells"){openPoliceDesk();return;}
  if(it.id==="polizei-stgb"){openStgbAcademy();return;}
  if(it.id==="polizei-release"){openReleaseDoc();return;}
  if(it.id==="gericht-exit"){doorSound(false);teleport("polizei",185,4.6);toast("برگشتید به پاسگاه پلیس · Zurück zur Polizeiwache");return;}
  if(it.id==="gericht-staatsanwalt"){openCourtDecision("anklage");return;}
  if(it.id==="gericht-saal"){openCourtDecision("tagessatz");return;}
  if(it.id==="gericht-geldstrafe"){openGeldstrafe();return;}
  if(it.id==="gericht-einspruch"){openEinspruch();return;}
  if(it.id==="gericht-case"){openCaseProfile();return;}
  if(["bank127","amusement127","school127","university127","market127","army127",
      "refugee127","taxi127","cleaning127","stadium127","restaurant127","fire127",
      "harbor127","airport127","cemetery127","mosque127","jobcenter127","library127","museum127","post127","mechanic127","carshop127","bikeshop127"].indexOf(it.id)>=0){openPlace127(it.id);return;} /* v131 city services */
  if(it.id==="mafia127"){openMafia127();return;} /* v131 mafia panel at warehouse */
  if(it.id==="living-hospital"){enterCityBuilding(buildingById("hospital"));return;} /* v131 enter hospital */
  if(it.id.indexOf("living-")===0){openLivingDistrict(it.id.slice(7));return;} /* v118 living districts */
  if(it.id.indexOf("police-car-")===0){stealPoliceCar(parseInt(it.id.slice(11),10));return;}
  if(it.id==="car"){
    if(S.driving){exitCarCommon();toast("هر دو پیاده شدید · Beide ausgestiegen");return;}
    /* starter car owned from the beginning: officer drives, partner passenger */
    S.carX=S.carX||64;S.carZ=S.carZ||2.6;S.carHeading=S.carHeading||Math.PI/2;
    enterCarCommon(null);
    var rw9=claimWorldReward("car-patrol",5,100,"konzept","گشت با ماشین و بررسی خودرو","Fahrzeugkontrolle und Streife");
    toast("ماشین خودتان است! هر دو سوار شدید، موتور روشن؛ دکمه‌های گاز/ترمز/چپ/راست/استارت/آژیر پایین صفحه · Euer Auto! Beide eingestiegen, Motor an, Tasten unten"+rw9.msg);return;
  }
}
function startEngine(){
  if(S.engine)return;
  try{
    var ctx=ensureAudio();if(!ctx)return;
    var osc=ctx.createOscillator(),osc2=ctx.createOscillator(),gain=ctx.createGain(),filt=ctx.createBiquadFilter();
    osc.type="sawtooth";osc.frequency.setValueAtTime(48,ctx.currentTime);
    osc.frequency.linearRampToValueAtTime(150,ctx.currentTime+0.55);   /* starter crank + rev */
    osc.frequency.linearRampToValueAtTime(82,ctx.currentTime+1.15);   /* idle */
    osc2.type="square";osc2.frequency.value=41;
    filt.type="lowpass";filt.frequency.value=520;
    gain.gain.setValueAtTime(0.0001,ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.055,ctx.currentTime+0.2);
    osc.connect(filt);osc2.connect(filt);filt.connect(gain);gain.connect(ctx.destination);
    osc.start();osc2.start();
    S.engine={osc:osc,osc2:osc2,gain:gain,ctx:ctx,stop:function(){
      try{var t=ctx.currentTime;gain.gain.cancelScheduledValues(t);
        gain.gain.setValueAtTime(Math.max(0.0001,gain.gain.value),t);
        gain.gain.exponentialRampToValueAtTime(0.0001,t+0.25);
        osc.stop(t+0.3);osc2.stop(t+0.3);}catch(e){}}};
  }catch(e){}
}
/* tap floor to walk (uploaded prototype), joystick/keys override */
function tapFloor(e){
  if(!S||S.uiOpen||!S.panel.hidden)return;
  var tx,tz,b=BOUNDS[S.p.zone]||BOUNDS.apartment;
  if(S.mode==="3d"&&S.camera&&window.THREE){
    var T=window.THREE,r=S.stage.getBoundingClientRect();
    var ray=new T.Raycaster();
    ray.setFromCamera(new T.Vector2(((e.clientX-r.left)/r.width)*2-1,1-((e.clientY-r.top)/r.height)*2),S.camera);
    var q=ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),0),new T.Vector3());
    if(!q)return;tx=q.x;tz=q.z;
  }else{
    var w=S.stage.clientWidth||innerWidth,h=S.stage.clientHeight||innerHeight,scale=Math.min(w,h)/9.5; /* v112 matches render2D scale */
    tx=S.p.x+(e.clientX-w/2)/scale;tz=S.p.z+(e.clientY-h/2)/scale;
  }
  if(S.p.sitting)standUp();
  S.faceView=false;var fb=S.ov.querySelector(".t3d-face-btn");
  if(fb){fb.classList.remove("on");fb.textContent="🙂 دیدن چهره · Gesicht";}
  S.tapTarget={x:Math.max(b.minX,Math.min(b.maxX,tx)),z:Math.max(b.minZ,Math.min(b.maxZ,tz))};
}
function applyTapTarget(){
  if(!S.tapTarget)return;
  var k=S.keys;
  if(k["w"]||k["a"]||k["s"]||k["d"]||k["arrowup"]||k["arrowdown"]||k["arrowleft"]||k["arrowright"]){S.tapTarget=null;return;}
  var dx=S.tapTarget.x-S.p.x,dz=S.tapTarget.z-S.p.z,d=Math.hypot(dx,dz);
  if(d<0.28){S.tapTarget=null;S.input.x=0;S.input.z=0;return;}
  var wx=dx/d,wz=dz/d,sin=Math.sin(S.p.camYaw),cos=Math.cos(S.p.camYaw),mag=Math.min(0.85,d);
  S.input.x=(-wx*cos+wz*sin)*mag;S.input.z=(-wx*sin-wz*cos)*mag; /* v107 inverse of corrected movement */
}
/* ---------- customization ---------- */
function togglePanel(force){
  var p=S.panel,show=force===true?true:p.hidden;
  p.hidden=!show;if(!show)return;
  var av=S.avatar;
  function swatches(list,key){return list.map(function(c){return '<button type="button" class="t3d-sw'+(av[key]===c?" on":"")+'" data-key="'+key+'" data-val="'+c+'" style="background:'+c+'" aria-label="'+c+'"></button>';}).join("");}
  p.innerHTML="<h3>👤 ساخت شخصیت · Charakter erstellen</h3>"+
   "<p>مدل مو · Frisur</p><div class='t3d-row'>"+HAIR_STYLES.map(function(h){return '<button type="button" class="t3d-chip'+(av.hair===h?" on":"")+'" data-key="hair" data-val="'+h+'">'+({short:"کوتاه · Kurz",buzz:"خیلی کوتاه · Buzz",mohawk:"موهاوک · Mohawk",bald:"بدون مو · Glatze"})[h]+"</button>";}).join("")+"</div>"+
   "<p>رنگ مو · Haarfarbe</p><div class='t3d-row'>"+swatches(["#14100c","#2b2118","#5a4028","#8a8a8a","#c9a227"],"hairColor")+"</div>"+
   "<p>ریش · Bart</p><div class='t3d-row'><button type='button' class='t3d-chip"+(av.beard?" on":"")+"' data-key='beard' data-val='1'>با ریش · Mit Bart</button><button type='button' class='t3d-chip"+(!av.beard?" on":"")+"' data-key='beard' data-val='0'>بدون ریش · Ohne Bart</button></div>"+
   "<p>رنگ پوست · Hautton</p><div class='t3d-row'>"+swatches(SKINS,"skin")+"</div>"+
   "<p>یونیفرم · Uniform</p><div class='t3d-row'>"+swatches(UNIFORMS,"uniform")+"</div>"+
   "<p>جلیقه · Weste</p><div class='t3d-row'>"+swatches(VESTS,"vest")+"</div>"+
   "<p>قد · Größe</p><div class='t3d-row'>"+[0.92,1,1.08].map(function(h){return '<button type="button" class="t3d-chip'+(av.height===h?" on":"")+'" data-key="height" data-val="'+h+'">'+h+"</button>";}).join("")+"</div>"+
   "<p>ذخیره ظاهر · Aussehen speichern</p><div class='t3d-row'>"+[1,2,3].map(function(n){return '<button type="button" class="t3d-chip" data-save="'+n+'">ذخیره '+n+" · Slot "+n+'</button><button type="button" class="t3d-chip" data-load="'+n+'">بارگذاری '+n+"</button>";}).join("")+"</div>"+
   "<h3 style='margin-top:18px'>"+COMPANION_NAME_FA+" · "+COMPANION_NAME_DE+"</h3>"+
   companionHtml()+
   "<div class='t3d-row'><button type='button' class='t3d-chip t3d-companion-talk'>صحبت کن · Sprich mit ihr</button></div>"+
   "<button type='button' class='t3d-chip t3d-done'>تمام · Fertig</button>";
  p.querySelectorAll("[data-key]").forEach(function(b){b.addEventListener("click",function(){
    var k=b.dataset.key,v=b.dataset.val;
    if(k==="beard")v=v==="1";if(k==="height")v=parseFloat(v);
    S.avatar[k]=v;saveAvatar(S.avatar);applyAvatar();togglePanel(true);
  });});
  p.querySelectorAll("[data-save]").forEach(function(b){b.addEventListener("click",function(){saveAvatar(S.avatar,b.dataset.save);toast("ظاهر ذخیره شد · Aussehen gespeichert");});});
  p.querySelectorAll("[data-load]").forEach(function(b){b.addEventListener("click",function(){var a=loadSlot(b.dataset.load);if(a){S.avatar=a;saveAvatar(a);applyAvatar();togglePanel(true);}else toast("این خانه خالی است · Slot leer");});});
  var talkBtn=p.querySelector(".t3d-companion-talk");
  if(talkBtn)talkBtn.addEventListener("click",companionTalk);
  p.querySelector(".t3d-done").addEventListener("click",function(){p.hidden=true;});
}
function applyAvatar(){if(S&&S.mode==="3d"&&S.rebuildChar)S.rebuildChar();}

function crashSound(big){
  if(CityAudio131&&CityAudio131.play("crash",{gain:big?1:.7}))return;
  try{var ctx=ensureAudio();if(!ctx)return;
    noiseBurst(ctx,big?220:420,big?0.5:0.28,big?0.5:0.32);
    noiseBurst(ctx,2600,0.18,0.18,"highpass");
    var o=ctx.createOscillator(),g=ctx.createGain();o.type="square";
    o.frequency.setValueAtTime(620,ctx.currentTime);
    o.frequency.exponentialRampToValueAtTime(180,ctx.currentTime+0.35);
    g.gain.setValueAtTime(0.10,ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001,ctx.currentTime+0.4);
    o.connect(g);g.connect(ctx.destination);o.start();o.stop(ctx.currentTime+0.42);
  }catch(e){}
}
function driveStep(dt){
  var p=S.p;
  S.carX=S.carX||64;S.carZ=S.carZ||2.6;S.carHeading=S.carHeading||Math.PI/2;
  S.carSpeed=S.carSpeed||0;
  var cc=S.carControls||{gas:0,brake:0,left:0,right:0};
  var gas=-S.input.z,steer=S.input.x;
  if(cc.gas)gas=1;
  if(cc.left)steer=-1;if(cc.right)steer=1;
  if(S.keys["w"]||S.keys["arrowup"])gas=1;
  if(S.keys["s"]||S.keys["arrowdown"])gas=-1;
  if(S.keys["a"]||S.keys["arrowleft"])steer=-1;
  if(S.keys["d"]||S.keys["arrowright"])steer=1;
  var accel=S.engineOn?gas*(S.input.run?14:9):0; /* no gas with engine off */
  if(cc.brake&&S.engineOn)accel=S.carSpeed>0.6?-16:-5; /* brake, then reverse */
  else if(cc.brake)accel=S.carSpeed>0.6?-16:0;
  S.carSpeed+=accel*dt;
  S.carSpeed*=Math.pow(S.engineOn?0.35:0.12,dt); /* rolling friction */
  S.carSpeed=Math.max(-6,Math.min(15,S.carSpeed));
  if(Math.abs(S.carSpeed)>0.15)
    S.carHeading-=steer*dt*1.15*Math.sign(S.carSpeed)*Math.min(1,Math.abs(S.carSpeed)/4);
  var nx=S.carX+Math.sin(S.carHeading)*S.carSpeed*dt;
  var nz=S.carZ+Math.cos(S.carHeading)*S.carSpeed*dt;
  /* funny crash: buildings, trees, traffic cars, bounds -> bounce, damage,
     repair cost in game money, NO injury to officer or partner */
  var hit=null;
  if(nx<CITY_BOUNDS.minX+0.8||nx>CITY_BOUNDS.maxX-0.8||nz<CITY_BOUNDS.minZ+0.8||nz>CITY_BOUNDS.maxZ-0.8)hit="دیوار/مرز شهر";
  /* v131 traffic-car collisions are physical accidents (damage, police,
     ambulance, insurance, report), handled by detectCollisions129. */
  if(!hit&&S.colliders)S.colliders.forEach(function(c){
    if(c.maxX<20)return; /* city colliders only */
    if(nx>c.minX-0.7&&nx<c.maxX+0.7&&nz>c.minZ-0.7&&nz<c.maxZ+0.7)hit="ساختمان";});
  if(hit&&Math.abs(S.carSpeed)>1.2){
    var impact=Math.abs(S.carSpeed);
    S.carDamage=Math.min(100,(S.carDamage||0)+Math.round(impact*2.2));
    var repair=Math.round(impact*35);
    crashSound(impact>7);
    S.carSpeed=-S.carSpeed*0.45; /* bounce back */
    S.carHeading+=(Math.random()<0.5?-1:1)*0.35; /* funny spin */
    nx=S.carX+Math.sin(S.carHeading)*S.carSpeed*dt*3;
    nz=S.carZ+Math.cos(S.carHeading)*S.carSpeed*dt*3;
    try{if(window.GameWallet)GameWallet.spend(repair,"تعمیر ماشین بعد از تصادف","Autoreparatur nach Crash");}catch(e){}
    toast("💥 تصادف خنده‌دار با "+hit+"! خسارت ماشین "+S.carDamage+"٪، تعمیر "+repair+" € پول بازی؛ هر دو سالم‌اید، هیچ آسیبی نیست · Lustiger Crash, Schaden "+S.carDamage+"%, Reparatur "+repair+" €, niemand verletzt");
    if(S.stolenCar!=null&&performance.now()-(S.crashStarT||0)>6000){
      S.crashStarT=performance.now();commitOffense("crash-stolen-police-car");
      toast("⭐ تصادف با ماشین پلیس دزدی! یک ستاره تعقیب بیشتر · Crash mit gestohlenem Polizeiauto, ein Stern mehr");}
    companionSay("general",true);
  }else if(hit){S.carSpeed=0;nx=S.carX;nz=S.carZ;}
  S.carX=Math.max(CITY_BOUNDS.minX+0.8,Math.min(CITY_BOUNDS.maxX-0.8,nx));
  S.carZ=Math.max(CITY_BOUNDS.minZ+0.8,Math.min(CITY_BOUNDS.maxZ-0.8,nz));
  /* engine sound follows gas + speed */
  if(S.engine&&S.engine.osc){
    var rpm=S.engineOn?82+Math.abs(S.carSpeed)*13+(cc.gas?55:0):40;
    try{S.engine.osc.frequency.setTargetAtTime(rpm,S.engine.ctx.currentTime,0.08);
        S.engine.osc2.frequency.setTargetAtTime(rpm*0.5,S.engine.ctx.currentTime,0.08);}catch(e){}}
  var driveMesh=S.patrolCar;
  if(S.stolenCar!=null&&S.wanted3d&&S.wanted3d.parkedCars&&S.wanted3d.parkedCars[S.stolenCar]){
    driveMesh=S.wanted3d.parkedCars[S.stolenCar].g;      /* drive the stolen blue police car itself */
    if(S.patrolCar)S.patrolCar.visible=false;
    driveMesh.visible=true;
    driveMesh.wheels&&0;
  }else if(S.patrolCar)S.patrolCar.visible=true;
  if(driveMesh){
    driveMesh.position.set(S.carX,Math.abs(Math.sin(performance.now()/90))*Math.min(0.05,Math.abs(S.carSpeed)*0.004),S.carZ);
    driveMesh.rotation.y=S.carHeading-Math.PI/2;
    driveMesh.rotation.z=Math.sin(performance.now()/140)*Math.min(0.03,Math.abs(S.carSpeed)*0.003);
    if(S.carDamage>60)driveMesh.rotation.x=0.03;
  }
  /* officer driver seat + partner passenger seat, always together */
  var fx=Math.sin(S.carHeading),fz=Math.cos(S.carHeading);
  var rx=Math.cos(S.carHeading),rz=-Math.sin(S.carHeading);
  p.x=S.carX-rx*0.42;p.z=S.carZ-rz*0.42;p.heading=S.carHeading;
  p.zone="city";p.sitting=true;p.pose="sit";p.seatY=0.72;p.moving=Math.abs(S.carSpeed)>0.4;
  p.camYaw=S.carHeading+Math.PI;
  if(S.comp){S.comp.x=S.carX+rx*0.42;S.comp.z=S.carZ+rz*0.42;
    S.comp.heading=S.carHeading;S.comp.zone="city";
    S.comp.sitting=true;S.comp.pose="sit";S.comp.moving=p.moving;}
  p.state=p.moving?"walk":"sit";
}
/* ---------- main loop ---------- */
function loop(ts){
  if(!S)return;
  S.raf=requestAnimationFrame(loop);
  var dt=Math.min(0.05,(ts-(S.last||ts))/1000||0.016);S.last=ts;
  var k=S.keys,ki119=keyInput119(k); /* v119 arrows + WASD, diagonals normalized */
  if(ki119.active){S.input.x=ki119.x;S.input.z=ki119.z;S.keyMoved=true;S.tapTarget=null;}
  else if(S.keyMoved){S.input.x=0;S.input.z=0;S.keyMoved=false;}
  S.input.run=S.input.run||!!k["shift"];
  if(S.p.moving&&S.p.sitting)standUp();
  if(S.uiOpen||S.officerInjured130){S.input.x=0;S.input.z=0;S.input.jump=false;} /* v131 injured officer cannot walk */
  else applyTapTarget();
  if(S.cityRp&&S.cityRp.autoTime){
    var w130=worldNow130(); /* v131 server-authoritative world time */
    if(w130&&S.worldDaySeen130!==w130.worldDay){
      var first130=S.worldDaySeen130==null;
      S.worldDaySeen130=w130.worldDay;
      if(!first130){ /* new world day: families, budget, season */
        var adv126=advanceFamilies126(ensureFamilies126(),1);
        S.cityRp.families126=adv126.state;
        S.cityRp.budget127=advanceCityBudget127(ensureCityBudget127(),1).state;
        saveCityRp();refreshHudStats();
        if(S.rebuildChildren126)S.rebuildChildren126();
        toast(w130.season.icon+" روز جدید شهر طلا: "+w130.labelFa+" · Neuer Tag: "+w130.labelDe);}}
    if((S.envTick=(S.envTick||0)+dt)>2){S.envTick=0;refreshEnvHud();saveCityRp();}
    if((S.worldSyncTick130=(S.worldSyncTick130||0)+dt)>WORLD_TIME130.resyncSeconds){
      S.worldSyncTick130=0;syncWorldTime130();}}
  recoverPlayer(S.p,false); /* watchdog: floor/grounded recovery every frame */
  if(S.activeSceneId!=="city"&&S.exit107)S.exit107.update(dt); /* apartment-only update */
  if(S.p.zone==="apartment"&&S.exit107&&S.exit107.crossed(S.p)&&!S.exitOpening)exitToCity();
  if(S.loveT>0)S.loveT-=dt;if(S.punchT>0)S.punchT-=dt;
  if(S.driving){driveStep(dt);}else stepPhysics(S.p,S.input,dt);
  trainStep131(dt);
  lifeTick129(dt);updateCompanion(dt);companionLifeTick129(dt);
  if(S.activeSceneId==="city"){updateWanted(dt);livingWorldTick(dt);stepDynamic130(dt);
    if(S.buildingGlb&&(S.buildingGlbTick=(S.buildingGlbTick||0)+dt)>0.35){
      S.buildingGlbTick=0;
      var activeMission=S.cityRp&&S.cityRp.active?missionById(S.cityRp.active):null;
      S.buildingGlb.update(S.p,{keepEnterable:true,
        missionBuilding:activeMission?activeMission.building:null});
    }} /* city-only updates + v115 building GLB LOD */
  /* v107 footsteps synced to gait: one step per half phase cycle */
  if(S.p.moving&&S.p.grounded&&!S.p.sitting&&!S.uiOpen){
    var stepIdx=Math.floor(S.p.phase/Math.PI);
    if(S.stepIdx==null)S.stepIdx=stepIdx;
    else if(stepIdx!==S.stepIdx){S.stepIdx=stepIdx;
      S.stepLeft=!S.stepLeft;
      footstepSound(!!(S.input.run||S.p.sprint),S.stepLeft);}
  }else S.stepIdx=null;
  S.p.state=nextState(S.p,S.input);if(S.stateEl)S.stateEl.textContent=STATE_FA[S.p.state]||S.p.state;if((S.saveTick=(S.saveTick||0)+dt)>1){S.saveTick=0;saveProgress();}
  if(S.mode==="3d")render3D(dt);
  else if(S.mode==="2d"){if(S.activeSceneId==="city")stepCityLife2D126(dt);render2D();}
  if((S.mapTick=(S.mapTick||0)+dt)>0.2){S.mapTick=0;drawMinimap();refreshCarUi();refreshHudStats(); /* v118 balances never stale */
    var nl=S.ov.querySelector(".t3d-nav-label");
    if(nl){var ni2=navInfo();
      nl.textContent=ni2.route.arrived?("رسیدی: "+ni2.target.fa+" ✓ · Angekommen"):
        ("🧭 "+ni2.target.fa+" · "+ni2.dist+" m — "+ni2.route.stepFa+
         " · "+ni2.target.de+" · "+ni2.route.stepDe);}}
  S.input.jump=false;if(!k["shift"]&&S.input.run&&S.runKeyOnly)S.input.run=false;
  var it=nearestInteract(S.p.x,S.p.z);
  S.promptEl.textContent=(!S.uiOpen&&it)?bidiSafe117("ACT · "+it.fa+" · "+it.de):"";
  S.promptEl.classList.toggle("show",!!it&&!S.uiOpen);
  var eb=S.ov.querySelector(".t3d-enter-btn"); /* v117 enter button follows nearest interact */
  if(eb){var showEnter=!!it&&!S.uiOpen&&!S.driving&&S.wanted.phase!=="prison";
    eb.hidden=!showEnter;
    if(showEnter)eb.textContent=(it.id.indexOf("city-exit-")===0||it.id==="door"||it.id==="academy-exit"||it.id==="hbf-exit"||it.id==="train-exit"||it.id==="polizei-exit"||it.id==="gericht-exit")
      ?"🚪 خروج · Ausgang":"🚪 ورود · Eintreten";}
}
/* ---------- Three.js scene ---------- */

function applyEnv3D(){
  if(!S||!S.scene||!window.THREE)return;
  var T=window.THREE;
  if(S.activeSceneId!=="city"){ /* apartment: fixed bright interior */
    S.scene.background=new T.Color(0xf3e3c8);
    if(S.scene.fog){S.scene.fog.color.copy(S.scene.background);S.scene.fog.near=30;S.scene.fog.far=80;}
    if(S.sun)S.sun.intensity=1.15;if(S.hemi)S.hemi.intensity=2.45;
    if(S.amb)S.amb.intensity=1.15;
    if(S.renderer&&S.renderer.toneMappingExposure!=null)S.renderer.toneMappingExposure=1.85;
    if(S.rain)S.rain.visible=false;return;
  }
  var e=cityEnv();
  S.scene.background=new T.Color(e.sky[0],e.sky[1],e.sky[2]);
  if(S.scene.fog){S.scene.fog.color.copy(S.scene.background);
    S.scene.fog.near=e.fogNear;S.scene.fog.far=e.fogFar;}
  if(S.sun)S.sun.intensity=Math.max(1.9,e.sun); /* v112 bright city */
  if(S.hemi)S.hemi.intensity=Math.max(2.1,0.9+e.ambient*1.1);
  if(S.amb)S.amb.intensity=Math.max(1.0,e.ambient); /* faces readable */
  if(S.renderer&&S.renderer.toneMappingExposure!=null)
    S.renderer.toneMappingExposure=Math.max(1.8,1.35+e.dayF*0.5);
  (S.cityLamps||[]).forEach(function(m){m.emissiveIntensity=0.25+e.lamp*1.8;});
  if(S.rain){S.rain.visible=!!e.rain&&S.p.zone==="city";
    if(S.rain.visible){S.rain.position.set(S.p.x,0,S.p.z);
      var pos=S.rain.geometry.attributes.position;
      for(var i=0;i<pos.count;i++){var y=pos.getY(i)-0.55;
        if(y<0)y=14;pos.setY(i,y);}
      pos.needsUpdate=true;}}
}
/* Optional GLB characters: only replaces procedural meshes when the
   model file exists AND a GLTFLoader is present AND it loads cleanly.
   Any failure keeps the big procedural officer/partner/police/citizens. */
function loadGlbCharacters(scene){
  if(!S||S.glbTried)return;S.glbTried=true;
  var T=window.THREE;
  if(!T||!T.GLTFLoader)return; /* no loader bundled: procedural fallback */
  var loader;
  try{loader=new T.GLTFLoader();}catch(e){return;}
  [["officer",function(){return S.char;}],["partner",function(){return S.compChar;}]].forEach(function(pair){
    try{
      loader.load(GLB_MODELS[pair[0]],function(gltf){
        try{
          var model=gltf.scene;if(!model)return;
          model.scale.setScalar(SECURITY103.scale);
          model.traverse(function(o){if(o.isMesh){o.castShadow=true;o.frustumCulled=false;}});
          var host=pair[1]();
          if(host&&host.g){host.g.children.forEach(function(c){c.visible=false;});
            host.g.add(model);host.glb=model;
            if(gltf.animations&&gltf.animations.length){
              host.mixer=new T.AnimationMixer(model);
              var clip=T.AnimationClip.findByName(gltf.animations,"idle")||gltf.animations[0];
              if(clip)host.mixer.clipAction(clip).play();}}
        }catch(e){/* keep procedural */}
      },undefined,function(){/* missing file: procedural fallback */});
    }catch(e){}
  });
}

function init3D(){
  var T=window.THREE;
  var renderer=new T.WebGLRenderer({antialias:!S.safe3d,powerPreference:S.safe3d?"low-power":"high-performance",failIfMajorPerformanceCaveat:false});
  var pr=S.safe3d?1:Math.min(window.devicePixelRatio||1,1.75);
  renderer.setPixelRatio(pr);renderer.shadowMap.enabled=!S.safe3d;renderer.shadowMap.type=T.PCFSoftShadowMap;
  renderer.outputEncoding=T.sRGBEncoding;if(T.ACESFilmicToneMapping){renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.85;}
  S.stage.appendChild(renderer.domElement);S.renderer=renderer;
  /* v112: two independent scenes, ONE renderer (created above).
     `scene` is only the current build target; S.scene is the active
     scene and is the only one passed to renderer.render(). */
  var apartmentScene=new T.Scene();apartmentScene.name="ApartmentScene";
  apartmentScene.background=new T.Color(0xf3e3c8);apartmentScene.fog=new T.Fog(0xf3e3c8,30,80);
  var cityScene=new T.Scene();cityScene.name="CityScene";
  cityScene.background=new T.Color(0x8fb8dd);cityScene.fog=new T.Fog(0x8fb8dd,70,160);
  var scene=apartmentScene;
  S.scenes={apartment:apartmentScene,city:cityScene};
  S.apartmentScene=apartmentScene;S.cityScene=cityScene;
  var camera=new T.PerspectiveCamera(50,1,0.05,200);camera.position.set(0,2.6,7.5);
  function sceneLights(target,interior){
    var hemi=new T.HemisphereLight(0xffffff,0x9a8a76,2.45);target.add(hemi);
    var amb=new T.AmbientLight(0xffffff,1.15);target.add(amb);
    var sun=new T.DirectionalLight(0xfff2dd,interior?1.15:2.2);
    sun.position.set(18,26,12);sun.castShadow=!S.safe3d;
    sun.shadow.mapSize.set(1024,1024);sun.shadow.camera.left=-30;sun.shadow.camera.right=30;
    sun.shadow.camera.top=30;sun.shadow.camera.bottom=-30;target.add(sun);target.add(sun.target);
    var winFill=new T.DirectionalLight(0xbcd8ff,0.65);winFill.position.set(-8,6,-14);target.add(winFill);
    var charLight=new T.PointLight(0xffe2b0,1.15,9,1.4);target.add(charLight);
    return {hemi:hemi,amb:amb,sun:sun,charLight:charLight};
  }
  S.sceneLights={apartment:sceneLights(apartmentScene,true),city:sceneLights(cityScene,false)};
  S.hemi=S.sceneLights.apartment.hemi;S.amb=S.sceneLights.apartment.amb;
  S.sun=S.sceneLights.apartment.sun;S.charLight=S.sceneLights.apartment.charLight;
  var ceil=new T.PointLight(0xffd9a0,1.35,20,1.3);ceil.position.set(0,2.75,0.6);apartmentScene.add(ceil);
  var deskLamp=new T.PointLight(0xffe6b8,0.9,9,1.5);deskLamp.position.set(4.4,1.9,-3.2);apartmentScene.add(deskLamp);
  var colliders=[];
  function mat(c,r){return new T.MeshStandardMaterial({color:c,roughness:r==null?0.85:r,metalness:0.05});}
  function box(x,y,z,w,h,d,c,parent,collide){
    var m=new T.Mesh(new T.BoxGeometry(w,h,d),mat(c));m.position.set(x,y,z);
    m.castShadow=true;m.receiveShadow=true;(parent||scene).add(m);
    if(collide)colliders.push({minX:x-w/2,maxX:x+w/2,minZ:z-d/2,maxZ:z+d/2});
    return m;
  }
  function cyl(x,y,z,r,h,c,parent){var m=new T.Mesh(new T.CylinderGeometry(r,r,h,14),mat(c));m.position.set(x,y,z);m.castShadow=true;(parent||scene).add(m);return m;}
  /* v112 realistic car: shaped body, sloped hood/trunk, glass cabin with
     pillars + windshield, 4 real wheels (tire+hub+spokes) in arches,
     bumpers, grille, headlights, taillights, mirrors, door seams/handles,
     plates, exhaust. Forward = +x. Returns spinning wheel groups. */
  function realCar111(g,len,wid,color,opts){
    opts=opts||{};var big=!!opts.big,hub=opts.hub||0xd8dde3;
    var bodyY=big?0.78:0.54,bodyH=big?1.18:0.58;
    var body=box(0,bodyY,0,len,bodyH,wid,color,g);body.name=opts.bodyName||"v112-real-car-body";
    box(0,bodyY-bodyH/2+0.07,0,len-0.15,0.16,wid-0.08,0x1a1d22,g); /* dark lower skirt */
    if(!big){
      var hood=box(len/2-0.55,0.86,0,1.15,0.10,wid-0.18,color,g);hood.rotation.z=-0.13;hood.name="v112-car-hood";
      var trunk=box(-len/2+0.45,0.88,0,0.85,0.10,wid-0.16,color,g);trunk.rotation.z=0.10;
      /* glass cabin: dark glass, roof panel, pillars, sloped windshield */
      box(-0.18,1.12,0,len*0.50,0.54,wid-0.24,0x16283a,g).name="v112-car-glass-cabin";
      box(-0.18,1.42,0,len*0.46,0.09,wid-0.30,color,g).name="v112-car-roof";
      var ws=box(len*0.10,1.13,0,0.06,0.62,wid-0.34,0x2a4a63,g);ws.rotation.z=-0.48;ws.name="v112-car-windshield";
      var rw=box(-len*0.34,1.13,0,0.06,0.58,wid-0.34,0x223e55,g);rw.rotation.z=0.52;
      [-1,1].forEach(function(sd){
        var z=sd*(wid/2-0.115);
        var ap=box(len*0.09,1.14,z,0.09,0.60,0.07,color,g);ap.rotation.z=-0.48; /* A pillar */
        box(-0.18,1.13,z,0.08,0.56,0.07,color,g);                              /* B pillar */
        var cp=box(-len*0.33,1.14,z,0.10,0.58,0.07,color,g);cp.rotation.z=0.52; /* C pillar */
        box(-0.18,0.88,sd*(wid/2+0.005),len*0.52,0.045,0.03,0xd8dde3,g);       /* chrome window trim */
        /* door seams + handles + side trim */
        [0.42,-0.78].forEach(function(dx){box(dx,0.62,sd*(wid/2+0.006),0.025,0.52,0.02,0x14171c,g);});
        [0.18,-0.52].forEach(function(dx){box(dx,0.80,sd*(wid/2+0.02),0.20,0.045,0.035,0xd8dde3,g);});
        box(0,0.46,sd*(wid/2+0.008),len-0.7,0.05,0.025,0xd8dde3,g);
        /* mirrors on stalks */
        box(len*0.13,1.06,sd*(wid/2+0.09),0.05,0.05,0.16,0x14171c,g);
        box(len*0.13,1.12,sd*(wid/2+0.18),0.07,0.17,0.11,color,g).name="v112-car-mirror";
      });
    }else{
      box(len/2-0.75,1.28,0,1.35,0.55,wid-0.24,0x16283a,g).name="v112-car-glass-cabin"; /* van cab glass */
      box(0,1.42,0,len-0.2,0.10,wid-0.12,color,g).name="v112-car-roof";
      [-1,1].forEach(function(sd){
        box(-0.4,1.05,sd*(wid/2+0.006),len*0.55,0.42,0.02,0x9fc6e8,g); /* side windows */
        box(len*0.28,1.02,sd*(wid/2+0.18),0.07,0.17,0.11,color,g).name="v112-car-mirror";});
      if(opts.type==="fire"){box(-0.5,1.62,0,2.6,0.10,0.55,0xd8dde3,g);
        for(var li=0;li<6;li++)box(-1.6+li*0.45,1.62,0,0.08,0.12,0.6,0x8a929c,g);} /* ladder */
      if(opts.type==="ambulance")[-1,1].forEach(function(sd){
        box(-0.5,0.85,sd*(wid/2+0.01),1.5,0.22,0.02,0xd42a2a,g);
        box(-0.5,0.85,sd*(wid/2+0.02),0.22,0.62,0.02,0xd42a2a,g);}); /* red cross */
    }
    /* bumpers, grille, lights, plates, exhaust */
    box(len/2+0.06,0.42,0,0.18,0.30,wid-0.06,0x232830,g).name="v112-car-front-bumper";
    box(-len/2-0.06,0.44,0,0.18,0.32,wid-0.06,0x232830,g).name="v112-car-rear-bumper";
    box(len/2+0.02,0.66,0,0.08,0.24,wid*0.52,0x11151a,g).name="v112-car-grille";
    [-0.08,0,0.08].forEach(function(dy){box(len/2+0.07,0.66+dy,0,0.03,0.035,wid*0.48,0xd8dde3,g);});
    [-1,1].forEach(function(sd){
      var hl=new T.Mesh(new T.SphereGeometry(0.13,12,10),
        new T.MeshStandardMaterial({color:0xfff6cc,emissive:0xffedb0,emissiveIntensity:1.6,roughness:0.25}));
      hl.position.set(len/2+0.05,0.68,sd*(wid/2-0.28));hl.scale.set(0.55,0.85,1.25);
      hl.name="v112-car-headlight";g.add(hl);
      box(len/2+0.05,0.50,sd*(wid/2-0.24),0.06,0.09,0.30,0xff9a1f,g); /* indicator */
      var tl=new T.Mesh(new T.BoxGeometry(0.07,0.15,0.42),
        new T.MeshStandardMaterial({color:0xcc1122,emissive:0xcc1122,emissiveIntensity:1.0,roughness:0.3}));
      tl.position.set(-len/2-0.05,0.68,sd*(wid/2-0.30));tl.name="v112-car-taillight";g.add(tl);});
    box(len/2+0.16,0.42,0,0.03,0.17,0.62,0xffffff,g).name="v112-car-plate-front";
    box(-len/2-0.16,0.46,0,0.03,0.17,0.62,0xffffff,g).name="v112-car-plate-rear";
    var ex=cyl(-len/2-0.10,0.24,wid/2-0.35,0.05,0.22,0x8a929c,g);ex.rotation.z=Math.PI/2;
    /* wheels: arch disc + tire + hub + spokes, protruding from body */
    var wheels=[],wr=big?0.42:0.36,wx=len/2-(big?1.05:0.95);
    [[-wx,-1],[wx,-1],[-wx,1],[wx,1]].forEach(function(w){
      var arch=new T.Mesh(new T.CylinderGeometry(wr+0.09,wr+0.09,0.06,20),mat(0x0b0d10));
      arch.rotation.x=Math.PI/2;arch.position.set(w[0],wr,w[1]*(wid/2-0.03));
      arch.name="v112-car-wheel-arch";g.add(arch);
      var wg=new T.Group();wg.position.set(w[0],wr,w[1]*(wid/2-0.01));wg.name="v112-car-wheel";g.add(wg);
      var tire=new T.Mesh(new T.CylinderGeometry(wr,wr,0.26,22),mat(0x0b0d10));
      tire.rotation.x=Math.PI/2;tire.castShadow=true;wg.add(tire);
      var hubm=new T.Mesh(new T.CylinderGeometry(wr*0.55,wr*0.55,0.28,18),mat(hub));
      hubm.rotation.x=Math.PI/2;hubm.name="v112-car-hubcap";wg.add(hubm);
      for(var sp=0;sp<5;sp++){var a=sp/5*Math.PI*2;
        var spoke=box(Math.sin(a)*wr*0.34,Math.cos(a)*wr*0.34,w[1]*0.145,0.07,wr*0.62,0.03,0x2a2f36,wg);
        spoke.rotation.z=-a;}
      var lug=new T.Mesh(new T.SphereGeometry(0.055,10,8),mat(0x2a2f36));
      lug.position.z=w[1]*0.15;wg.add(lug);
      wheels.push(wg);});
    g.traverse(function(o){if(o.isMesh)o.frustumCulled=false;});
    return wheels;
  }
  function canvasTex(draw,rx,ry){
    try{var cv=document.createElement("canvas");cv.width=cv.height=256;draw(cv.getContext("2d"),256);
      var tx=new T.CanvasTexture(cv);tx.wrapS=tx.wrapT=T.RepeatWrapping;tx.repeat.set(rx||1,ry||1);
      tx.encoding=T.sRGBEncoding;tx.anisotropy=4;return tx;}catch(e){return null;}
  }
  function texBox(x,y,z,w,h,d,tex,rough){
    var m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshStandardMaterial({map:tex,roughness:rough==null?0.85:rough,metalness:0.02}));
    m.position.set(x,y,z);m.receiveShadow=true;m.castShadow=true;scene.add(m);return m;
  }
  var woodTex=canvasTex(function(c,n){c.fillStyle="#9a6b43";c.fillRect(0,0,n,n);
    for(var r=0;r<4;r++){c.fillStyle=["#543b26","#402c1a","#4e3722","#46301e"][r];c.fillRect(0,r*64,n,62);
      c.strokeStyle="rgba(60,40,20,.55)";c.lineWidth=2;c.beginPath();c.moveTo(0,r*64);c.lineTo(n,r*64);c.stroke();
      c.strokeStyle="rgba(90,60,30,.35)";for(var i=0;i<7;i++){c.beginPath();var yy=r*64+8+i*8;c.moveTo(0,yy);
        c.bezierCurveTo(70,yy+3,170,yy-3,n,yy+2);c.stroke();}
      c.fillStyle="rgba(60,40,20,.6)";c.fillRect((r*97)%n,r*64,2,64);}},5,4);
  var wallTex=canvasTex(function(c,n){c.fillStyle="#8d99ae";c.fillRect(0,0,n,n);
    for(var i=0;i<2600;i++){c.fillStyle="rgba(201,162,39,"+(Math.random()*0.05)+")";
      c.fillRect(Math.random()*n,Math.random()*n,2,2);}
    c.fillStyle="rgba(255,255,255,.045)";for(var x=0;x<n;x+=64)c.fillRect(x,0,30,n);c.fillStyle="rgba(201,162,39,.5)";for(var gx=0;gx<=n;gx+=64)c.fillRect(gx,0,2,n);},4,1);
  var rugTex=canvasTex(function(c,n){c.fillStyle="#101014";c.fillRect(0,0,n,n);
    c.strokeStyle="#c9a227";c.lineWidth=6;c.strokeRect(14,14,n-28,n-28);
    c.strokeStyle="rgba(245,215,110,.5)";c.lineWidth=2;c.strokeRect(30,30,n-60,n-60);
    c.fillStyle="rgba(201,162,39,.55)";for(var i=0;i<5;i++)for(var j=0;j<5;j++){
      c.save();c.translate(48+i*40,48+j*40);c.rotate(Math.PI/4);c.fillRect(-7,-7,14,14);c.restore();}},1,1);
  /* apartment */
  texBox(0,-0.06,0.6,14,0.12,12,woodTex,0.7);                  /* wood floor */
  texBox(0,1.5,-5.1,14,3,0.25,wallTex,0.95);texBox(-7,1.5,0.6,0.25,3,12,wallTex,0.95);texBox(7,1.5,0.6,0.25,3,12,wallTex,0.95);
  box(-3.825,1.5,APT107.exit.z,6.35,3,0.25,0x2b2f38);box(3.825,1.5,APT107.exit.z,6.35,3,0.25,0x2b2f38); /* v107 south wall: gap = door width exactly */
  box(-4.6,0.35,-3.4,2.2,0.5,3.4,0x1c1c22,null,true);box(-4.6,0.68,-4.6,2.0,0.22,1.0,0xf2ead8);box(-4.6,0.62,-2.6,2.1,0.14,2.2,0x3a2c14); /* bed */
  box(4.4,0.75,-3.9,2.4,0.1,1.1,0x4a3826,null,true);box(4.4,1.25,-4.25,1.5,0.85,0.08,0x101820);box(4.4,1.25,-4.2,1.35,0.72,0.03,0x2e7fb8); /* desk+monitor */
  box(4.4,0.45,-2.7,0.7,0.12,0.7,0x222222);box(4.4,0.95,-2.35,0.7,0.9,0.1,0x222222); /* chair */
  colliders.push({minX:-6.85,maxX:-5.95,minZ:0.1,maxZ:2.2}); /* v131 wardrobe ends before toilet: WC path free */
  box(5.9,0.95,2.2,1.3,1.9,1.2,0xb9c4cc,null,true);box(5.22,1.3,2.2,0.05,0.7,0.08,0x666666); /* fridge */
  box(6.35,1.0,-0.8,0.9,2.0,1.5,0x3d4a55,null,true);box(5.88,1.35,-0.8,0.05,0.55,0.9,0xe8a317); /* training armory cabinet */
  cyl(5.86,1.35,-0.8,0.30,0.04,0xf4f1e8).rotation.z=Math.PI/2;cyl(5.84,1.35,-0.8,0.19,0.04,0x1d1d1d).rotation.z=Math.PI/2;cyl(5.82,1.35,-0.8,0.09,0.04,0xc0392b).rotation.z=Math.PI/2; /* target rings */
  box(0.4,0.45,3.7,3.2,0.7,1.2,0x191920,null,true);box(0.4,0.95,4.15,3.2,0.7,0.35,0x191920); /* sofa */
  box(0.4,0.35,2.2,1.8,0.08,0.9,0x4a3826); /* coffee table; window built once in beautifulHouse */
  cyl(-6,0.5,5.2,0.32,1.0,0x7a4a2a);var plant=new T.Mesh(new T.SphereGeometry(0.55,12,10),mat(0x2e7d46));plant.position.set(-6,1.45,5.2);plant.castShadow=true;scene.add(plant);
  cyl(0,2.92,0.6,0.34,0.10,0x2a2f36);var shade=new T.Mesh(new T.CylinderGeometry(0.20,0.42,0.34,20,1,true),
    new T.MeshStandardMaterial({color:0xf5d76e,emissive:0xffc46b,emissiveIntensity:0.55,side:T.DoubleSide,roughness:0.6}));
  shade.position.set(0,2.72,0.6);scene.add(shade);                 /* ceiling lamp */
  box(0,0.09,-4.94,13.8,0.18,0.06,0x6b5638);box(-6.84,0.09,0.6,0.06,0.18,11.8,0x6b5638);box(6.84,0.09,0.6,0.06,0.18,11.8,0x6b5638); /* skirting */
  box(2.6,1.85,-4.94,1.5,1.0,0.06,0x3a2c14);box(2.6,1.85,-4.90,1.32,0.84,0.03,0x274156); /* picture */
  box(-6.84,1.8,-1.6,0.06,1.1,1.6,0x3a2c14);box(-6.80,1.8,-1.6,0.03,0.94,1.44,0x0e3b2e);
  box(4.4,1.02,-4.55,0.5,0.06,0.35,0x22262c);cyl(4.4,1.45,-4.45,0.035,0.8,0x22262c); /* desk lamp stand */
  var dlShade=new T.Mesh(new T.CylinderGeometry(0.10,0.20,0.22,16,1,true),
    new T.MeshStandardMaterial({color:0xffe6b8,emissive:0xffd9a0,emissiveIntensity:0.7,side:T.DoubleSide,roughness:0.6}));
  dlShade.position.set(4.4,1.9,-4.35);scene.add(dlShade);
  /* city (CityScene build target) */
  scene=cityScene;
  box(65,-0.06,1,34,0.12,16,0x2e3440);box(65,0.0,4.2,34,0.05,4.6,0x2c2f33); /* ground+road */
  for(var i=0;i<9;i++)box(50+i*3.8,0.04,4.2,1.8,0.02,0.22,0xf5d76e);
  var bcols=[0x2c3242,0x3a2f33,0x27313d,0x3d3428,0x33291f,0x2a2c4a];
  for(i=0;i<6;i++){var bh=7+((i*37)%9);box(52+i*5.4,bh/2,-9.5,4.6,bh,4,bcols[i],null,true);
    for(var wy=1.6;wy<bh-0.8;wy+=1.7)for(var wx=-1.4;wx<=1.4;wx+=1.4)box(52+i*5.4+wx,wy,-7.45,0.8,1.0,0.06,0xffe9a8);}
  box(56,1.6,-6.2,5,3.2,0.3,0x14161e);box(72,1.6,-6.2,6,3.2,0.3,0x191920); /* office/mall fronts */
  for(i=0;i<5;i++){cyl(52+i*6.5,1.7,7.6,0.09,3.4,0x333333);var lamp=new T.Mesh(new T.SphereGeometry(0.22,10,8),mat(0xffedb0));lamp.position.set(52+i*6.5,3.5,7.6);scene.add(lamp);
    cyl(54+i*6.5,0.7,-2.5,0.16,1.4,0x5a4632);var tree=new T.Mesh(new T.SphereGeometry(0.95,12,10),mat(0x2e7d46));tree.position.set(54+i*6.5,2.1,-2.5);tree.castShadow=true;scene.add(tree);}

  scene=apartmentScene;
  /* ---- chic black-gold apartment detailing (v107) ---- */
  (function chic(){
    var gold=0xc9a227,black=0x141419,charcoal=0x23262e,cream=0xf2ead8;
    function emissiveBox(x,y,z,w,h,d,col,inten){
      var m=new T.Mesh(new T.BoxGeometry(w,h,d),
        new T.MeshStandardMaterial({color:col,emissive:col,emissiveIntensity:inten||0.7,roughness:0.5}));
      m.position.set(x,y,z);scene.add(m);return m;
    }
    /* gold wall trim lines + panel frames */
    [-4.2,0,4.2].forEach(function(x){box(x,1.55,-4.94,3.4,2.3,0.04,charcoal);
      box(x,2.72,-4.91,3.4,0.045,0.03,gold);box(x,0.38,-4.91,3.4,0.045,0.03,gold);});
    box(0,2.86,0.6,13.8,0.07,0.08,gold);box(0,2.86,-4.94,13.8,0.07,0.08,gold);
    /* ceiling gold ring light */
    var ring=new T.Mesh(new T.TorusGeometry(0.85,0.035,10,48),
      new T.MeshStandardMaterial({color:gold,emissive:0xffc46b,emissiveIntensity:0.9,roughness:0.35,metalness:0.6}));
    ring.rotation.x=Math.PI/2;ring.position.set(0,2.88,0.6);scene.add(ring);
    /* wall sconces with warm glow */
    [[-6.8,-1.6],[6.8,-1.6],[-6.8,4.4],[6.8,4.4]].forEach(function(w){
      box(w[0],2.05,w[1],0.10,0.34,0.16,gold);
      emissiveBox(w[0]>0?w[0]-0.09:w[0]+0.09,2.12,w[1],0.07,0.20,0.12,0xffd9a0,1.0);});
    /* v107: window built once (beautifulHouse), no duplicate night window */
    /* bed: headboard, gold trim, pillows, folded throw */
    box(-4.6,1.05,-5.0,2.3,1.5,0.16,black);box(-4.6,1.82,-4.95,2.3,0.06,0.06,gold);
    box(-5.15,0.78,-4.55,0.85,0.20,0.55,cream);box(-4.05,0.78,-4.55,0.85,0.20,0.55,cream);
    box(-4.6,0.72,-1.95,2.15,0.10,0.55,gold);
    /* sofa cushions + gold pillows, coffee table books/vase */
    [-0.75,0.4,1.55].forEach(function(x){box(x,0.86,4.02,1.0,0.55,0.22,0x22222b);});
    box(-0.55,0.82,3.85,0.42,0.42,0.16,gold);box(1.35,0.82,3.85,0.42,0.42,0.16,0x6b5510);
    box(0.05,0.43,2.2,0.5,0.07,0.36,0x7a2e35);box(0.08,0.50,2.2,0.44,0.06,0.32,0x274156);
    cyl(0.85,0.58,2.2,0.09,0.34,gold);
    /* desk: keyboard, gold lamp arm already, monitor glow strip */
    box(4.4,0.84,-3.55,1.1,0.035,0.38,black);emissiveBox(4.4,0.87,-3.55,1.02,0.012,0.30,0xc9a227,0.35);
    box(5.35,0.92,-3.9,0.34,0.24,0.05,black);
    /* v107: wardrobe is the open equipment wall; no duplicate mirror wardrobe */
    /* fridge steel + gold handle */
    box(5.22,1.3,2.2,0.05,0.7,0.08,gold);
    /* floor lamp arc by sofa */
    cyl(2.6,0.85,4.5,0.035,1.7,black);
    var fl=new T.Mesh(new T.CylinderGeometry(0.16,0.30,0.36,18,1,true),
      new T.MeshStandardMaterial({color:0xf5d76e,emissive:0xffc46b,emissiveIntensity:0.65,side:T.DoubleSide,roughness:0.6}));
    fl.position.set(2.6,1.82,4.5);scene.add(fl);
    /* v107: entrance door/frame owned by apartment-exit-v107.js */
    scene=cityScene; /* city signs/sidewalk belong to CityScene */
    /* city signs: gold SECURITY / MALL boards */
    function sign(x,y,z,text){
      try{var cv=document.createElement("canvas");cv.width=512;cv.height=96;
        var c=cv.getContext("2d");c.fillStyle="#101014";c.fillRect(0,0,512,96);
        c.strokeStyle="#c9a227";c.lineWidth=5;c.strokeRect(5,5,502,86);
        c.fillStyle="#f5d76e";c.font="bold 52px Arial";c.textAlign="center";c.textBaseline="middle";
        c.fillText(text,256,50);
        var tx=new T.CanvasTexture(cv);tx.encoding=T.sRGBEncoding;
        var m=new T.Mesh(new T.PlaneGeometry(4.4,0.82),
          new T.MeshStandardMaterial({map:tx,emissive:0xffffff,emissiveMap:tx,emissiveIntensity:0.55,roughness:0.6}));
        m.position.set(x,y,z);scene.add(m);}catch(e){}
    }
    sign(56,3.55,-6.0,"SECURITY");sign(72,3.55,-6.0,"MALL · مرکز خرید");
    /* sidewalk gold edge + planters */
    box(65,0.03,6.65,34,0.06,0.18,gold);
    for(var pi=0;pi<4;pi++){box(54+pi*7,0.32,6.9,1.1,0.55,0.7,charcoal);
      var bush=new T.Mesh(new T.SphereGeometry(0.48,12,10),mat(0x1e4d33));
      bush.position.set(54+pi*7,0.85,6.9);bush.castShadow=true;scene.add(bush);}
  })();


  scene=apartmentScene;
  /* ---- v107 beautiful bright house: living room, bedroom, kitchen,
     bathroom/toilet, entrance, TV, vases, windows, rugs and tables.
     Fixtures stay on the perimeter so both characters remain visible
     together in the clear centre of the room. ---- */
  (function beautifulHouse(){
    var cream=0xf7ead2,white=0xffffff,gold=0xc9a227,walnut=0x6b4a2f,
        sage=0x9fbf9a,blue=0x7fb6d9,rose=0xd96c85,teal=0x2e8b8b;
    function glow(x,y,z,w,h,d,col,inten){
      var m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshStandardMaterial({
        color:col,emissive:col,emissiveIntensity:inten==null?0.55:inten,roughness:0.45}));
      m.position.set(x,y,z);scene.add(m);return m;
    }
    function ball(x,y,z,r,col,sy){
      var m=new T.Mesh(new T.SphereGeometry(r,16,12),mat(col,0.65));
      m.position.set(x,y,z);m.scale.y=sy||1;m.castShadow=true;scene.add(m);return m;
    }
    function label(x,y,z,text,w,ry){
      try{var cv=document.createElement("canvas");cv.width=640;cv.height=96;
        var c=cv.getContext("2d");c.fillStyle="#fff8ea";c.fillRect(0,0,640,96);
        c.strokeStyle="#c9a227";c.lineWidth=6;c.strokeRect(5,5,630,86);
        c.fillStyle="#3b2c18";c.font="bold 42px Arial";c.textAlign="center";
        c.textBaseline="middle";c.fillText(text,320,50);
        var tx=new T.CanvasTexture(cv);tx.encoding=T.sRGBEncoding;
        var m=new T.Mesh(new T.PlaneGeometry(w||2.2,0.33),
          new T.MeshStandardMaterial({map:tx,emissive:0xffffff,emissiveMap:tx,emissiveIntensity:0.35,roughness:0.7}));
        m.position.set(x,y,z);if(ry)m.rotation.y=ry;scene.add(m);}catch(e){}
    }
    function vase(x,y,z,scale){
      var k=scale||1;
      cyl(x,y+0.16*k,z,0.11*k,0.32*k,0x2e6f8e);
      cyl(x,y+0.34*k,z,0.065*k,0.08*k,gold);
      [[-0.13,0.58,0,rose],[0,0.68,0.05,0xf2c14e],[0.13,0.58,-0.02,0xe88ca0],
       [-0.06,0.62,-0.10,0xffffff],[0.07,0.64,0.10,0xc95d8f]].forEach(function(f){
        cyl(x+f[0]*k/2,y+0.43*k,z+f[2]*k/2,0.012*k,0.28*k,0x2e7d46);
        ball(x+f[0]*k,y+f[1]*k,z+f[2]*k,0.085*k,f[3],0.82);
      });
      ball(x-0.14*k,y+0.48*k,z+0.05*k,0.09*k,sage,0.45);
      ball(x+0.14*k,y+0.50*k,z-0.04*k,0.09*k,sage,0.45);
    }
    /* bright cream walls, gold trim and room signs */
    box(0,1.52,-4.96,13.7,2.86,0.05,cream);box(-6.86,1.52,0.6,0.05,2.86,11.7,0xf3e3c8);
    box(6.86,1.52,0.6,0.05,2.86,11.7,0xeaf2f5);
    box(0,2.92,-4.90,13.7,0.07,0.07,gold);box(-6.82,2.92,0.6,0.07,0.07,11.7,gold);
    box(6.82,2.92,0.6,0.07,0.07,11.7,gold);
    /* low room dividers with wide openings; centre stays open */
    box(-2.55,0.55,-1.55,0.12,1.1,3.2,0xe8dcc4,null,true);
    box(2.85,0.55,-1.55,0.12,1.1,3.2,0xe8dcc4,null,true);
    box(-2.55,1.14,-1.55,0.16,0.07,3.2,gold);box(2.85,1.14,-1.55,0.16,0.07,3.2,gold);
    /* living-room rug, wall TV, media console and vase */
    box(0,0.055,0.7,5.6,0.035,3.7,0x8f2f3f);box(0,0.078,0.7,5.15,0.018,3.25,0xf3dfba);
    box(0,0.09,0.7,4.55,0.014,2.7,0xb84a5b);
    box(0,1.72,-4.88,3.15,1.72,0.10,0x11151c);glow(0,1.72,-4.81,2.92,1.50,0.035,0x63b7e8,0.75);
    glow(-0.75,1.95,-4.79,1.15,0.55,0.02,0xbfe9ff,0.65);
    ball(0.78,1.48,-4.78,0.24,0xffd166,0.72);box(0,1.05,-4.79,2.2,0.16,0.025,0x1d5f7a);
    box(0,0.48,-4.55,3.5,0.62,0.55,walnut,null,true);box(0,0.82,-4.55,3.65,0.07,0.65,cream);
    [-1.15,0,1.15].forEach(function(x){box(x,0.48,-4.25,0.92,0.42,0.035,0x8a6544);
      cyl(x,0.48,-4.21,0.035,0.05,gold).rotation.x=Math.PI/2;});
    vase(-1.45,0.86,-4.55,0.82);vase(0.85,0.39,2.2,0.9);
    /* bright daylight window, frame, curtains, sill and flowers */
    glow(-2.8,1.72,-4.93,2.35,1.45,0.04,0xbfe6ff,0.9);
    box(-2.8,2.50,-4.88,2.65,0.10,0.10,white);box(-2.8,0.94,-4.88,2.65,0.10,0.10,white);
    box(-4.08,1.72,-4.88,0.10,1.65,0.10,white);box(-1.52,1.72,-4.88,0.10,1.65,0.10,white);
    box(-2.8,1.72,-4.87,0.055,1.45,0.06,white);box(-2.8,1.72,-4.87,2.35,0.055,0.06,white);
    box(-4.28,1.72,-4.82,0.34,1.85,0.12,0xf2c9d4);box(-1.32,1.72,-4.82,0.34,1.85,0.12,0xf2c9d4);
    box(-2.8,0.88,-4.72,2.75,0.08,0.34,white);vase(-3.55,0.92,-4.70,0.72);vase(-2.05,0.92,-4.70,0.72);
    /* dining table and four chairs */
    cyl(4.35,0.78,0.85,0.82,0.09,cream);cyl(4.35,0.39,0.85,0.10,0.72,walnut);
    cyl(4.35,0.04,0.85,0.42,0.07,gold);vase(4.35,0.83,0.85,0.78);
    [[3.35,0.85,Math.PI/2],[5.35,0.85,-Math.PI/2],[4.35,-0.15,0],[4.35,1.85,Math.PI]].forEach(function(ch){
      box(ch[0],0.46,ch[1],0.52,0.09,0.52,teal);box(ch[0],0.82,ch[1]+(ch[2]===0?-0.25:ch[2]===Math.PI?0.25:0),
        ch[2]===0||ch[2]===Math.PI?0.52:0.09,0.72,ch[2]===0||ch[2]===Math.PI?0.09:0.52,teal);
      cyl(ch[0],0.22,ch[1],0.045,0.44,walnut);
    });
    /* kitchen: cabinets, worktop, sink, stove, fridge details */
    box(6.35,0.48,0.55,0.95,0.96,1.9,0xffffff,null,true);
    box(6.30,1.01,0.55,1.05,0.09,2.0,0xd9c7a7);
    box(6.35,2.18,0.15,0.82,0.95,1.1,sage);box(6.35,2.18,1.05,0.82,0.95,0.7,0xb9d2b2);
    [-0.15,0.45,1.05].forEach(function(z){box(5.86,0.52,z,0.04,0.68,0.62,0xe9f2e7);
      cyl(5.82,0.52,z+0.22,0.028,0.24,gold);});
    box(6.28,1.07,0.15,0.72,0.035,0.85,0x9fb6c2);box(6.28,1.09,0.15,0.58,0.025,0.68,0xd7e8ef);
    cyl(6.62,1.28,-0.18,0.035,0.42,0x8a97a3);box(6.45,1.48,-0.18,0.38,0.05,0.06,0x8a97a3);
    box(6.28,1.07,1.05,0.74,0.04,0.8,0x20242a);
    [[6.08,0.85],[6.50,0.85],[6.08,1.25],[6.50,1.25]].forEach(function(b){
      cyl(b[0],1.105,b[1],0.14,0.025,0x3a4149);cyl(b[0],1.12,b[1],0.075,0.02,0x11151c);});
    cyl(6.28,1.20,1.05,0.17,0.20,0xc0ccd4);box(6.28,1.33,1.05,0.36,0.035,0.36,0x8a97a3);
    /* fridge front, freezer line, handles, magnets and food colours */
    box(5.20,0.98,2.2,0.06,1.86,1.14,0xe8f1f5);box(5.16,1.48,2.2,0.035,0.035,1.05,0x9fb6c2);
    cyl(5.13,1.08,1.78,0.032,0.72,gold);cyl(5.13,1.68,1.78,0.032,0.34,gold);
    [[0.72,2.0,rose],[0.95,2.35,teal],[1.22,2.05,0xf2c14e],[1.75,2.42,blue]].forEach(function(m){
      cyl(5.15,m[0],m[1],0.055,0.025,m[2]).rotation.z=Math.PI/2;});
    /* bathroom: tile floor/wall, tub, shower, sink, mirror, toilet */
    box(-5.85,0.045,4.55,2.15,0.035,3.7,0xbfe3ea);
    for(var tx=-6.7;tx<=-5.0;tx+=0.42)box(tx,0.068,4.55,0.025,0.012,3.65,white);
    for(var tz=2.85;tz<=6.25;tz+=0.42)box(-5.85,0.07,tz,2.1,0.012,0.025,white);
    box(-6.82,1.45,4.55,0.06,2.75,3.7,0xd9f0f4);
    box(-6.25,0.42,5.45,1.05,0.62,1.85,white,null,true);
    box(-6.25,0.76,5.45,0.88,0.10,1.66,0x9fd8ef);ball(-6.35,0.84,5.05,0.16,white,0.45);
    ball(-6.05,0.86,5.75,0.19,white,0.45);cyl(-6.55,1.15,6.18,0.035,0.75,0x9fb6c2);
    cyl(-6.55,1.58,6.18,0.16,0.05,0xc0ccd4);
    box(-5.68,1.25,5.45,0.035,1.75,1.75,0xbfe6ff); /* shower glass */
    box(-6.35,0.48,3.55,0.82,0.72,0.62,white,null,true); /* sink cabinet */
    cyl(-6.35,0.90,3.55,0.34,0.13,white);cyl(-6.35,0.98,3.55,0.25,0.05,0xd7e8ef);
    cyl(-6.62,1.12,3.55,0.03,0.34,0x9fb6c2);box(-6.48,1.28,3.55,0.30,0.045,0.055,0x9fb6c2);
    box(-6.80,1.72,3.55,0.05,0.92,0.78,gold);glow(-6.76,1.72,3.55,0.03,0.80,0.66,0xcfeaf7,0.45);
    /* toilet: tank, seat, bowl and paper */
    box(-6.55,0.92,2.72,0.48,0.72,0.24,white,null,true);
    cyl(-6.18,0.48,2.72,0.30,0.48,white);cyl(-6.18,0.75,2.72,0.34,0.09,white);
    cyl(-6.18,0.81,2.72,0.25,0.035,0xd7e8ef);cyl(-6.72,0.92,3.12,0.09,0.22,white).rotation.x=Math.PI/2;
    vase(-6.35,0.86,4.25,0.62);
    /* v131 bathroom/toilet clearly visible: blue tile sign, towels,
       shower water, toilet seat up, paper, hygiene bottles */
    label(-6.80,2.55,4.55,"🚿 حمام و دوش · Bad & Dusche",2.5,Math.PI/2);
    label(-6.80,1.55,2.72,"🚽 توالت · WC",1.7,Math.PI/2);
    box(-6.72,1.25,4.15,0.05,0.85,0.42,0x7fc6e8); /* towel */
    box(-6.72,1.25,4.62,0.05,0.85,0.42,0xf2c9d4);
    for(var shw=0;shw<7;shw++)cyl(-6.55+(shw%3-1)*0.12,1.05,6.05+Math.floor(shw/3)*0.13,0.012,0.85,0x9fd8ef);
    cyl(-6.18,0.86,2.72,0.36,0.05,0x2a7fff); /* blue toilet seat */
    box(-6.45,1.32,2.72,0.42,0.08,0.28,gold);
    [[-6.55,3.25,0x2e9e57],[-6.55,3.42,0xd96c85],[-6.55,3.85,0x2a7fff]].forEach(function(b){
      cyl(b[0],1.02,b[1],0.055,0.24,b[2]);});
    /* v131 apartment gym: bench, dumbbells, barbell, punching bag, bike */
    box(3.05,0.06,-3.35,2.5,0.05,1.9,0x243d66);
    box(3.05,0.09,-3.35,2.25,0.03,1.65,0x33526b);
    label(3.05,2.62,-4.86,"🏋️ باشگاه آپارتمان · Gym",2.5,0);
    box(2.55,0.48,-3.55,1.35,0.16,0.42,0x8a2432,null,true); /* bench */
    box(2.05,0.24,-3.55,0.12,0.48,0.36,0x333a42);box(3.05,0.24,-3.55,0.12,0.48,0.36,0x333a42);
    cyl(2.55,0.92,-3.55,0.035,1.7,0xb9c4cc).rotation.z=Math.PI/2; /* barbell */
    [-0.78,0.78].forEach(function(off){
      cyl(2.55+off,0.92,-3.55,0.30,0.14,0x14171c).rotation.z=Math.PI/2;
      cyl(2.55+off*0.88,0.92,-3.55,0.22,0.12,0xc9a227).rotation.z=Math.PI/2;});
    [[3.65,-4.05],[3.95,-4.05],[3.65,-3.72],[3.95,-3.72]].forEach(function(d,i){
      cyl(d[0],0.18,d[1],0.16,0.16,i%2?0xc9a227:0x14171c).rotation.z=Math.PI/2;
      cyl(d[0],0.18,d[1],0.035,0.42,0xb9c4cc).rotation.z=Math.PI/2;});
    cyl(4.35,1.05,-2.75,0.30,1.45,0xb03030); /* punching bag */
    cyl(4.35,1.92,-2.75,0.025,0.45,0x333a42);
    box(4.35,0.42,-2.75,0.62,0.10,0.62,gold);
    cyl(1.85,0.42,-2.72,0.34,0.08,0x333a42).rotation.x=Math.PI/2; /* bike wheel */
    box(1.85,0.72,-2.72,0.55,0.10,0.18,0x2a7fff);
    /* entrance/exit door, open panel, mat, hooks, shoe cabinet, vase */
    box(0,0.045,6.05,2.3,0.035,1.15,0x7a2e35);box(0,0.07,6.05,1.9,0.018,0.82,0xf3dfba);
    /* v107: animated door panel from apartment-exit-v107.js (aligned x=0,z=6.6) */
    box(1.65,0.48,6.25,1.45,0.82,0.45,walnut,null,true);box(1.65,0.93,6.25,1.55,0.07,0.52,cream);
    vase(1.25,0.97,6.25,0.72);
    [-0.45,0,0.45].forEach(function(x){ball(2.75+x,1.78,6.48,0.055,gold,1);});
    box(2.75,1.28,6.42,0.58,0.82,0.10,teal);box(3.25,1.22,6.42,0.48,0.72,0.10,rose);
    /* bedroom rug and bedside lamps */
    box(-4.6,0.045,-3.25,2.7,0.03,3.8,0xd9b8c9);box(-4.6,0.065,-3.25,2.3,0.016,3.35,0xfff3df);
    [-6.05,-3.15].forEach(function(x){box(x,0.42,-4.55,0.48,0.72,0.48,walnut);
      cyl(x,0.98,-4.55,0.035,0.42,gold);ball(x,1.28,-4.55,0.19,0xffe6b8,0.82);});
    vase(-6.05,0.79,-4.35,0.58);
  })();
  /* v107 apartment module: bilingual fixture labels from the single
     registry + animated exit + wall/door colliders (gap = door). */
  (function apartmentV107(){
    function label107(x,y,z,text,w,ry){
      try{var cv=document.createElement("canvas");cv.width=640;cv.height=96;
        var c=cv.getContext("2d");c.fillStyle="#fff8ea";c.fillRect(0,0,640,96);
        c.strokeStyle="#c9a227";c.lineWidth=6;c.strokeRect(5,5,630,86);
        c.fillStyle="#3b2c18";c.font="bold 40px Arial";c.textAlign="center";
        c.textBaseline="middle";c.fillText(text,320,50);
        var tx=new T.CanvasTexture(cv);tx.encoding=T.sRGBEncoding;
        var m=new T.Mesh(new T.PlaneGeometry(w||2.2,0.33),
          new T.MeshStandardMaterial({map:tx,emissive:0xffffff,emissiveMap:tx,emissiveIntensity:0.35,roughness:0.7}));
        m.position.set(x,y,z);if(ry)m.rotation.y=ry;m.name="v107-fixture-label";scene.add(m);}catch(e){}
    }
    if(ApartmentV107)ApartmentV107.createApartmentV107(T,{label:label107});
    if(ApartmentExitV107){
      S.exit107=ApartmentExitV107.createApartmentExit(T,scene,
        {apartment:ApartmentV107,label:label107});
      S.exitCollider=S.exit107.collider();colliders.push(S.exitCollider);
    }
    if(ApartmentV107)ApartmentV107.wallColliders().forEach(function(c){colliders.push(c);});
  })();

  scene=cityScene; /* everything below is CityScene until wardrobe */
  function sign2(x,y,z,text,w){
    try{var cv=document.createElement("canvas");cv.width=640;cv.height=110;
      var c=cv.getContext("2d");c.fillStyle="#101014";c.fillRect(0,0,640,110);
      c.strokeStyle="#c9a227";c.lineWidth=6;c.strokeRect(6,6,628,98);
      c.fillStyle="#f5d76e";c.font="bold 54px Arial";c.textAlign="center";c.textBaseline="middle";c.direction="ltr"; /* v117 sign text never mirrored */
      c.fillText(text,320,58);
      var tx=new T.CanvasTexture(cv);tx.encoding=T.sRGBEncoding;
      var m=new T.Mesh(new T.PlaneGeometry(w||5,0.86),
        new T.MeshStandardMaterial({map:tx,emissive:0xffffff,emissiveMap:tx,emissiveIntensity:0.6,roughness:0.6}));
      m.position.set(x,y,z);scene.add(m);}catch(e){}
  }
  /* ---- v107 living city: streets, supermarket, weapon shop, houses,
     trees, citizens socializing, traffic lights, moving cars ---- */
  (function cityLife(){
    var L={t:0,cars:[],citizens:[],lights:[]};S.cityLife=L;
    function sign2(x,y,z,text,w){
      try{var cv=document.createElement("canvas");cv.width=640;cv.height=110;
        var c=cv.getContext("2d");c.fillStyle="#101014";c.fillRect(0,0,640,110);
        c.strokeStyle="#c9a227";c.lineWidth=6;c.strokeRect(6,6,628,98);
        c.fillStyle="#f5d76e";c.font="bold 54px Arial";c.textAlign="center";c.textBaseline="middle";c.direction="ltr"; /* v117 sign text never mirrored */
        c.fillText(text,320,58);
        var tx=new T.CanvasTexture(cv);tx.encoding=T.sRGBEncoding;
        var m=new T.Mesh(new T.PlaneGeometry(w||5,0.86),
          new T.MeshStandardMaterial({map:tx,emissive:0xffffff,emissiveMap:tx,emissiveIntensity:0.6,roughness:0.6}));
        m.position.set(x,y,z);scene.add(m);}catch(e){}
    }
    /* cross street + sidewalks + crosswalk */
    box(65,0.01,1,3.2,0.05,17,0x2c2f33);
    box(65,0.04,-1.4,34,0.04,1.6,0x4a5058);box(65,0.04,7.0,34,0.04,1.4,0x4a5058);
    for(var cw=0;cw<5;cw++)box(63.9+cw*0.55,0.06,4.2,0.32,0.02,4.2,0xf2ead8);
    /* supermarket + weapon shop fronts */
    box(64,1.7,-6.3,5.6,3.4,0.35,0x17301f,null,true);
    box(64,0.95,-6.05,4.6,1.7,0.08,0x9fc6e8);
    box(64,2.25,-5.95,5.8,0.18,0.9,0x2e7d46);
    sign2(64,3.75,-6.0,"SUPERMARKT · سوپرمارکت",5.6);
    box(77,1.7,-6.3,5.0,3.4,0.35,0x1c1a14,null,true);
    box(77,0.95,-6.05,3.8,1.7,0.08,0x6b7c8c);
    box(77,2.25,-5.95,5.2,0.18,0.9,0xc9a227);
    sign2(77,3.75,-6.0,"WAFFEN · مغازه اسلحه",5.2);
    sign2(60,3.9,7.9,"✨ OFFICER VILLA · ویلای افسر",5.2);
    /* houses south side with roofs, windows, doors */
    [53,59,70,76].forEach(function(x,i){
      var cols=[0x4a3a2c,0x3a4452,0x51383a,0x2f4a3e];
      box(x,1.5,10.2,4.2,3.0,3.2,cols[i],null,true);
      var roof=new T.Mesh(new T.ConeGeometry(3.1,1.5,4),mat(0x6b2f2f));
      roof.position.set(x,3.75,10.2);roof.rotation.y=Math.PI/4;roof.scale.z=0.78;
      roof.castShadow=true;scene.add(roof);
      box(x-0.9,1.0,8.55,0.8,2.0,0.08,0x241a12);
      box(x+0.9,1.8,8.55,1.0,1.0,0.08,0xffe9a8);
      box(x+0.9,0.7,8.55,1.0,0.7,0.08,0xffe9a8);});
    /* extra trees both sidewalks */
    [51,57,62,68,74,79].forEach(function(x){
      cyl(x,0.8,7.3,0.15,1.6,0x5a4632);
      var tr=new T.Mesh(new T.SphereGeometry(1.05,12,10),mat(0x2e7d46));
      tr.position.set(x,2.35,7.3);tr.castShadow=true;scene.add(tr);
      var tr2=new T.Mesh(new T.SphereGeometry(0.7,10,8),mat(0x3f9e5f));
      tr2.position.set(x+0.55,2.9,7.3);scene.add(tr2);});
    /* traffic lights at cross street */
    [[63.2,1.5],[66.8,6.9]].forEach(function(pos){
      cyl(pos[0],1.7,pos[1],0.07,3.4,0x22262e);
      box(pos[0],3.55,pos[1],0.42,1.05,0.32,0x111318);
      var mats={};
      [["red",0xff2a2a,3.88],["yellow",0xffc400,3.55],["green",0x2eff6a,3.22]].forEach(function(l){
        var mm=new T.MeshStandardMaterial({color:l[1],emissive:l[1],emissiveIntensity:0.1,roughness:0.4});
        var bulb=new T.Mesh(new T.SphereGeometry(0.13,12,10),mm);
        bulb.position.set(pos[0],l[2],pos[1]+(pos[1]<4?0.19:-0.19));scene.add(bulb);
        mats[l[0]]=mm;});
      L.lights.push(mats);});
    /* moving cars, two lanes, headlights */
    [[52,3.25,1,0xb03030,5.2],[70,3.25,1,0x2a5a9e,4.4],[78,5.15,-1,0xd8d8d8,5.6],[58,5.15,-1,0x2e7d46,4.8]].forEach(function(cd){
      var g=new T.Group();g.position.set(cd[0],0,cd[1]);g.rotation.y=cd[2]>0?0:Math.PI;scene.add(g);
      var wheels=realCar111(g,3.9,1.75,cd[3],{});
      L.cars.push({g:g,dir:cd[2],speed:cd[4],wheels:wheels});});
    /* citizens: walkers + socializing pairs with speech gestures */
    var skins=[0xf2c9a4,0xe0ac7e,0xc98e64,0xa06a42],clothes=[0x7a2e35,0x274156,0x2e5a44,0x6b5510,0x4a2e5a,0x8a8a8a,0x9e5a2a,0x33526b];
    function citizen(x,z,walk,dir,i){
      var g=new T.Group();g.position.set(x,0,z);scene.add(g);
      var body=cyl(0,1.05,0,0.21,0.26,0.85,clothes[i%clothes.length],g);
      var head=new T.Mesh(new T.SphereGeometry(0.21,14,12),mat(skins[i%skins.length]));
      head.position.y=1.72;head.castShadow=true;g.add(head);
      var hair=new T.Mesh(new T.SphereGeometry(0.22,14,10),mat(i%3?0x241a12:0x8a8a8a));
      hair.position.set(0,1.82,-0.03);hair.scale.y=0.72;g.add(hair);
      function limb(x,y,len,col){
        var piv=new T.Group();piv.position.set(x,y,0);g.add(piv);
        cyl(0,-len/2,0,0.07,0.055,len,col,piv);return piv;}
      var armL=limb(-0.30,1.38,0.62,clothes[i%clothes.length]);
      var armR=limb(0.30,1.38,0.62,clothes[i%clothes.length]);
      var legL=limb(-0.13,0.68,0.68,0x23262e),legR=limb(0.13,0.68,0.68,0x23262e);
      var ci={g:g,walk:walk,dir:dir||1,speed:1.1+(i%3)*0.25,phase:i*1.3,
        baseYaw:walk?Math.PI/2:(i%2?2.4:-2.4),armL:armL,armR:armR,legL:legL,legR:legR};
      g.rotation.y=ci.baseYaw;L.citizens.push(ci);return ci;}
    citizen(53,-1.6,true,1,0);citizen(74,-1.6,true,-1,1);
    citizen(58,7.0,true,1,2);citizen(72,7.0,true,-1,3);
    citizen(67.6,-1.9,false,1,4);citizen(68.5,-1.7,false,-1,5); /* social pair */
    citizen(61.6,-1.9,false,1,6);citizen(62.5,-1.7,false,-1,7); /* social pair */
  })();

  /* v107 Fachkraft academy building in city + interior classrooms */
  (function academyBuilding(){
    box(51.5,2.1,-6.3,4.2,4.2,0.35,0x14283d,null,true);
    box(51.5,1.0,-6.05,2.2,2.0,0.08,0x9fc6e8);
    box(51.5,2.55,-5.95,4.4,0.2,0.9,0xc9a227);
    sign2(51.5,4.35,-6.0,"FACHKRAFT AKADEMIE · آکادمی",5.4);
    /* interior centred x=106: lobby + 3 classrooms */
    box(106,-0.06,0.6,14,0.12,12,0x2c3442);
    box(106,0.02,0.6,7,0.04,4,0x14283d);
    box(106,1.5,-5.1,14,3,0.25,0x243447);box(99,1.5,0.6,0.25,3,12,0x243447);box(113,1.5,0.6,0.25,3,12,0x243447);
    box(102.7,1.5,6.6,7.4,3,0.25,0x243447);box(109.3,1.5,6.6,7.4,3,0.25,0x243447);
    box(103.7,1.5,-2.2,0.18,3,5.6,0x1b2735);box(108.3,1.5,-2.2,0.18,3,5.6,0x1b2735);
    sign2(106,2.75,-4.9,"Fachkraft für Schutz und Sicherheit",7);
    [[101.5,"RECHT · قانون"],[106,"VERHALTEN · رفتار"],[110.5,"KONZEPT · مفهوم"]].forEach(function(cl){
      box(cl[0],1.65,-4.88,3.4,1.5,0.07,0xf2ead8);
      box(cl[0],1.65,-4.82,3.15,1.28,0.03,0x0e3b2e);
      sign2(cl[0],2.62,-4.8,cl[1],3.2);
      for(var r=0;r<2;r++)for(var dsk=-1;dsk<=1;dsk++){
        box(cl[0]+dsk*1.05,0.72,-2.7+r*1.25,0.9,0.08,0.55,0x4a3826,null,true);
        box(cl[0]+dsk*1.05,0.45,-2.25+r*1.25,0.55,0.1,0.45,0x22262c);
      }
      /* teacher at whiteboard */
      cyl(cl[0]-1.25,0.95,-4.15,0.20,0.9,0x14283d);
      var th=new T.Mesh(new T.SphereGeometry(0.21,14,12),mat(0xe0ac7e));th.position.set(cl[0]-1.25,1.68,-4.15);scene.add(th);
    });
    /* mission board in lobby */
    box(106,1.45,1.95,3.2,1.7,0.12,0x3a2c14,null,true);
    sign2(106,2.55,1.86,"MISSIONEN · مأموریت‌ها",3.4);
    box(105.2,1.45,1.86,0.7,0.9,0.04,0xf2ead8);box(106.8,1.45,1.86,0.7,0.9,0.04,0xffe9a8);
    var al=new T.PointLight(0xffe6b8,0.9,18,1.5);al.position.set(106,2.75,0.6);scene.add(al);
  })();

  /* v107 Wanted RP world: smart police officers with equipment, patrol and
     armoured cars with flashing sirens, helicopter + spotlight, prison cell
     with bars and a sliding door. Built once, shown by wanted level. */
  (function wantedWorld(){
    var W={officers:[],cars:[],heli:null,rotor:null,spot:null,prisonDoor:null};
    S.wanted3d=W;
    function policeOfficer(i){
      if(CharactersV113){ /* v113 stylized police, royal blue + big cap */
        var skins113=[0xf2c9a4,0xe0ac7e,0xc98e64,0xa06a42];
        var po=CharactersV113.buildCharacter113(T,mat,"police",{
          skin:skins113[i%skins113.length],
          profile:{gender:i%3===2?"female":"male",
            hairStyle:i%3===2?"ponytail":"short",skirt:false},
          expression:"serious"});
        var pg=po.g;pg.visible=false;pg.scale.setScalar(1.24); /* v118 +17% */
        scene.add(pg);
        var pauto=new T.Group();pauto.position.set(0.12,1.12,0.36);
        pauto.rotation.x=0.12;pg.add(pauto);
        box(0,0,0,0.09,0.14,0.78,0x14171c,pauto);
        var pbarrel=cyl(0,0.02,0.55,0.025,0.42,0x22262e,pauto);
        pbarrel.rotation.x=Math.PI/2;
        box(0,-0.16,0.08,0.07,0.24,0.10,0x22262e,pauto);
        pauto.visible=false;
        var plabel=null;
        try{var pcv=document.createElement("canvas");pcv.width=512;pcv.height=96;
          var pcc=pcv.getContext("2d");pcc.fillStyle="rgba(10,25,60,.92)";
          pcc.fillRect(0,0,512,96);pcc.strokeStyle="#f5d76e";pcc.lineWidth=6;
          pcc.strokeRect(4,4,504,88);pcc.fillStyle="#fff";
          pcc.font="bold 52px Arial";pcc.textAlign="center";
          pcc.textBaseline="middle";pcc.fillText("POLIZEI · پلیس",256,50);
          var ptx=new T.CanvasTexture(pcv);ptx.encoding=T.sRGBEncoding;
          plabel=new T.Sprite(new T.SpriteMaterial({map:ptx,depthTest:false,
            transparent:true}));
          plabel.scale.set(1.05,0.20,1);plabel.position.y=2.45;
          plabel.renderOrder=998;pg.add(plabel);}catch(e){}
        return {g:pg,armL:po.armL,armR:po.armR,legL:po.legL,legR:po.legR,
          auto:pauto,char113:po};}
      var g=new T.Group();g.visible=false;scene.add(g);
      var skins=[0xf2c9a4,0xe0ac7e,0xc98e64,0xa06a42];
      var BLUE=0x1246c8,GOLD=0xf2b705;
      g.scale.setScalar(1.66); /* v118 +17% */                              /* big, clearly visible police */
      box(0,1.08,0,0.56,0.74,0.32,BLUE,g);                  /* royal-blue uniform shirt */
      box(-0.15,1.02,0.18,0.20,0.24,0.04,0x0e3aa8,g);       /* chest pockets */
      box(0.15,1.02,0.18,0.20,0.24,0.04,0x0e3aa8,g);
      box(-0.15,1.30,0.19,0.20,0.055,0.03,GOLD,g);          /* gold name plate */
      var chestBadge=new T.Mesh(new T.SphereGeometry(0.115,10,8),mat(GOLD));
      chestBadge.position.set(0.17,1.29,0.20);chestBadge.scale.set(1,1,0.38);g.add(chestBadge);
      for(var bi=0;bi<5;bi++){var ba=bi/5*Math.PI*2;
        box(0.17+Math.sin(ba)*0.115,1.29+Math.cos(ba)*0.115,0.20,0.055,0.055,0.035,GOLD,g);} /* star points */
      [-0.15,0.15].forEach(function(bx){var btn=new T.Mesh(new T.SphereGeometry(0.028,8,6),mat(GOLD));
        btn.position.set(bx,1.13,0.21);g.add(btn);});
      box(0,1.08,0.175,0.055,0.68,0.025,0x0a2f86,g);        /* tie/placket */
      box(-0.31,1.43,0,0.22,0.06,0.30,GOLD,g);              /* gold epaulettes */
      box(0.31,1.43,0,0.22,0.06,0.30,GOLD,g);
      box(0.24,1.34,0.19,0.09,0.15,0.04,0x22262e,g);        /* radio */
      cyl(0.24,1.54,0.19,0.012,0.32,0x111111,g);            /* antenna */
      box(0,0.70,0,0.54,0.15,0.32,0x11151a,g);               /* black duty belt */
      box(0,0.70,0.18,0.17,0.11,0.035,GOLD,g);              /* gold belt buckle */
      box(0.30,0.62,0,0.13,0.30,0.18,0x1a1d22,g);            /* holstered pistol */
      var cuff=new T.Mesh(new T.TorusGeometry(0.09,0.018,8,20),mat(0xb9c4cc));
      cuff.position.set(-0.30,0.62,0.05);g.add(cuff);        /* handcuffs */
      var head=new T.Mesh(new T.SphereGeometry(0.21,16,12),mat(skins[i%skins.length]));
      head.position.y=1.72;head.castShadow=true;g.add(head);
      cyl(0,1.94,0,0.30,0.24,BLUE,g);                       /* big royal-blue peaked cap */
      cyl(0,1.845,0,0.305,0.075,GOLD,g);                    /* gold cap band */
      box(0,1.80,0.30,0.44,0.045,0.26,0x11151a,g);          /* black brim */
      var capBadge=new T.Mesh(new T.SphereGeometry(0.13,10,8),mat(GOLD));
      capBadge.position.set(0,1.98,0.285);capBadge.scale.set(1,1.15,0.38);g.add(capBadge);
      for(var ci2=0;ci2<5;ci2++){var ca=ci2/5*Math.PI*2;
        box(Math.sin(ca)*0.13,1.98+Math.cos(ca)*0.14,0.285,0.06,0.06,0.04,GOLD,g);} /* cap star */
      function limb(x,y,len,col,wdt){
        var piv=new T.Group();piv.position.set(x,y,0);g.add(piv);
        box(0,-len/2,0,wdt||0.15,len,wdt||0.15,col,piv);return piv;}
      var armL=limb(-0.36,1.38,0.64,BLUE,0.17),armR=limb(0.36,1.38,0.64,BLUE,0.17);
      box(0.10,-0.22,0,0.05,0.20,0.20,GOLD,armR); /* gold sleeve patch */
      var legL=limb(-0.15,0.68,0.68,BLUE,0.19),legR=limb(0.15,0.68,0.68,BLUE,0.19);
      box(-0.12,-0.34,0,0.05,0.24,0.20,0x0e3aa8,legL); /* cargo pocket */
      box(0,-0.66,0.07,0.21,0.12,0.34,0x0b0d10,legL);box(0,-0.66,0.07,0.21,0.12,0.34,0x0b0d10,legR); /* black shoes */
      /* automatic training weapon, shown at 3+ stars */
      var auto=new T.Group();auto.position.set(0.12,1.12,0.34);auto.rotation.x=0.12;g.add(auto);
      box(0,0,0,0.09,0.14,0.78,0x14171c,auto);
      var barrel=cyl(0,0.02,0.55,0.025,0.42,0x22262e,auto);barrel.rotation.x=Math.PI/2;
      box(0,-0.16,0.08,0.07,0.24,0.10,0x22262e,auto);
      box(0,0.10,-0.05,0.05,0.08,0.28,0x2c3138,auto);
      auto.visible=false;
      sign2(0,0,0,"",0.01); /* no-op keep sign helper warm */
      var label=null;
      try{var cv=document.createElement("canvas");cv.width=512;cv.height=96;
        var c=cv.getContext("2d");c.fillStyle="rgba(10,25,60,.92)";c.fillRect(0,0,512,96);
        c.strokeStyle="#f5d76e";c.lineWidth=6;c.strokeRect(4,4,504,88);
        c.fillStyle="#fff";c.font="bold 52px Arial";c.textAlign="center";c.textBaseline="middle";
        c.fillText("POLIZEI · پلیس",256,50);
        var tx=new T.CanvasTexture(cv);tx.encoding=T.sRGBEncoding;
        label=new T.Sprite(new T.SpriteMaterial({map:tx,depthTest:false,transparent:true}));
        label.scale.set(1.05,0.20,1);label.position.y=2.38;label.renderOrder=998;g.add(label);}catch(e){}
      return {g:g,armL:armL,armR:armR,legL:legL,legR:legR,auto:auto};
    }
    for(var i=0;i<10;i++)W.officers.push(policeOfficer(i));
    /* v107 police cars in the street, like the blue uniform image:
       slate-blue body, gold stripe + gold star badge on doors and hood,
       big red/blue light bar and front/rear strobes, POLIZEI in white. */
    function policeCar(armored){
      var g=new T.Group();g.visible=false;scene.add(g);
      var BLUE=SECURITY103.blue,DARK=SECURITY103.darkBlue,GOLD=SECURITY103.gold;
      var bodyCol=armored?DARK:BLUE, len=armored?4.8:4.3, wid=armored?2.15:1.85;
      var wheels=realCar111(g,len,wid,bodyCol,{big:armored,hub:GOLD,
        bodyName:"v107-police-car-blue-body"}); /* v112 realistic police car */
      box(0,0.70,0,len-0.4,0.13,wid+0.04,GOLD,g).name="v107-police-car-gold-stripe";
      box(0,0.86,0,len-0.5,0.06,wid+0.03,0xf5d76e,g);         /* thin gold line */
      if(armored){box(0,1.25,0,3.4,0.16,wid+0.04,GOLD,g);}    /* armoured gold band */
      var redMat=new T.MeshStandardMaterial({color:0xff2a2a,emissive:0xff2a2a,emissiveIntensity:1.8,roughness:0.3});
      var blueMat=new T.MeshStandardMaterial({color:0x2255ff,emissive:0x2255ff,emissiveIntensity:1.8,roughness:0.3});
      var lbY=armored?1.62:1.58;
      box(-0.15,lbY,0,1.15,0.14,0.46,0x111318,g);                           /* light-bar base */
      var rl=new T.Mesh(new T.BoxGeometry(0.52,0.20,0.40),redMat);
      rl.position.set(-0.44,lbY+0.05,0);rl.name="v107-police-red-light";g.add(rl);
      var bl=new T.Mesh(new T.BoxGeometry(0.52,0.20,0.40),blueMat);
      bl.position.set(0.14,lbY+0.05,0);bl.name="v107-police-blue-light";g.add(bl);
      /* front + rear red/blue strobes */
      [-0.62,0.62].forEach(function(z){
        var fs=new T.Mesh(new T.BoxGeometry(0.08,0.13,0.30),z<0?redMat:blueMat);
        fs.position.set(len/2+0.03,0.78,z);fs.name="v107-police-front-strobe";g.add(fs);
        var rs=new T.Mesh(new T.BoxGeometry(0.08,0.13,0.30),z<0?blueMat:redMat);
        rs.position.set(-len/2-0.03,0.78,z);rs.name="v107-police-rear-strobe";g.add(rs);});
      /* headlights/taillights from realCar111 */
      /* gold star badge on both doors + hood, like the uniform badge */
      function goldBadge(x,y,z,ry,flat){
        var bg=new T.Group();bg.position.set(x,y,z);bg.rotation.y=ry||0;
        if(flat)bg.rotation.x=-Math.PI/2;
        var disc=new T.Mesh(new T.CylinderGeometry(0.21,0.21,0.035,24),mat(GOLD));
        disc.rotation.x=Math.PI/2;disc.name="v107-police-car-gold-badge";bg.add(disc);
        for(var bi=0;bi<5;bi++){var ba=bi/5*Math.PI*2;
          var pt=box(Math.sin(ba)*0.20,Math.cos(ba)*0.20,0,0.11,0.11,0.035,GOLD,bg);
          pt.rotation.z=-ba;}
        var ctr=new T.Mesh(new T.SphereGeometry(0.09,12,10),mat(0x8a6d1f));
        ctr.scale.z=0.45;ctr.position.z=0.03;bg.add(ctr);
        g.add(bg);return bg;}
      goldBadge(0.55,0.72,wid/2+0.03,0,false);
      goldBadge(0.55,0.72,-wid/2-0.03,Math.PI,false);
      goldBadge(1.55,armored?1.27:0.94,0,0,true);                           /* hood badge */
      try{var cv=document.createElement("canvas");cv.width=640;cv.height=110;
        var c=cv.getContext("2d");c.fillStyle=armored?"#243d66":"#2f4d7d";c.fillRect(0,0,640,110);
        c.strokeStyle="#d9a441";c.lineWidth=6;c.strokeRect(4,4,632,102);
        c.fillStyle="#ffffff";c.font="bold 62px Arial";c.textAlign="center";c.textBaseline="middle";
        c.fillText(armored?"POLIZEI · زرهی":"POLIZEI · پلیس",320,58);
        var tx=new T.CanvasTexture(cv);tx.encoding=T.sRGBEncoding;
        [wid/2+0.015,-wid/2-0.015].forEach(function(z){
          var m=new T.Mesh(new T.PlaneGeometry(2.6,0.45),
            new T.MeshStandardMaterial({map:tx,emissive:0xffffff,emissiveMap:tx,emissiveIntensity:0.35,roughness:0.6}));
          m.position.set(-0.55,0.72,z);if(z<0)m.rotation.y=Math.PI;g.add(m);});}catch(e){}
      g.traverse(function(o){if(o.isMesh)o.frustumCulled=false;});
      return {g:g,wheels:wheels,redMat:redMat,blueMat:blueMat,armored:armored};
    }
    W.cars=[policeCar(false),policeCar(false),policeCar(true),policeCar(true)];
    /* v107 parked blue police cars always in the street (lights flashing),
       separate from the wanted-chase cars */
    W.parkedCars=[policeCar(false),policeCar(false)];
    W.parkedCars[0].g.position.set(58.5,0,-3.4);W.parkedCars[0].g.rotation.y=0;
    W.parkedCars[1].g.position.set(73.5,0,5.6);W.parkedCars[1].g.rotation.y=Math.PI;
    W.parkedCars.forEach(function(car){car.g.visible=true;car.g.name="v107-parked-police-car";});
    /* police helicopter with search spotlight */
    (function heli(){
      var g=new T.Group();g.visible=false;scene.add(g);
      var body=new T.Mesh(new T.SphereGeometry(1,20,14),mat(0x173a7a));
      body.scale.set(1.55,0.72,0.78);body.castShadow=true;g.add(body);
      var cockpit=new T.Mesh(new T.SphereGeometry(0.62,16,12),mat(0x9fc6e8));
      cockpit.position.set(0.85,0.12,0);cockpit.scale.set(1,0.8,0.9);g.add(cockpit);
      box(-1.9,0.18,0,1.9,0.22,0.22,0x102a5c,g);
      box(-2.85,0.45,0,0.16,0.75,0.10,0x102a5c,g);
      var rotor=new T.Group();rotor.position.y=0.82;g.add(rotor);
      box(0,0,0,5.6,0.05,0.28,0x111318,rotor);box(0,0,0,0.28,0.05,5.6,0x111318,rotor);
      cyl(0,0.62,0,0.09,0.42,0x22262e,g);
      [-0.55,0.55].forEach(function(z){
        var skid=cyl(0.15,-0.95,z,0.045,2.6,0x22262e,g);skid.rotation.z=Math.PI/2;
        cyl(0.75,-0.62,z,0.035,0.65,0x22262e,g);cyl(-0.55,-0.62,z,0.035,0.65,0x22262e,g);});
      var cone=new T.Mesh(new T.ConeGeometry(2.6,9.5,24,1,true),
        new T.MeshBasicMaterial({color:0xfff2b0,transparent:true,opacity:0.16,depthWrite:false,side:T.DoubleSide}));
      cone.position.y=-5.2;g.add(cone);
      var spot=new T.SpotLight(0xfff2b0,1.6,30,0.32,0.45,1);
      spot.position.set(0,-0.4,0);g.add(spot);scene.add(spot.target);
      W.heli=g;W.rotor=rotor;W.spot=spot;
    })();
    /* prison cell centred x=120: behind bars, sliding door, bed/toilet/sink */
    (function prison(){
      box(120,-0.06,0.6,8.4,0.12,12,0x4a5058);
      box(120,0.02,0.6,5.5,0.04,7,0x3a3f47);
      box(120,1.6,-5.1,8.4,3.2,0.25,0x6b7280);
      box(115.9,1.6,0.6,0.25,3.2,12,0x6b7280);box(124.1,1.6,0.6,0.25,3.2,12,0x6b7280);
      box(117.4,1.6,6.6,3.2,3.2,0.25,0x6b7280);box(122.6,1.6,6.6,3.2,3.2,0.25,0x6b7280);
      sign2(120,2.85,-4.9,"GEFÄNGNIS · زندان پلیس",5.6);
      /* fixed bars left/right + sliding barred door in the middle */
      for(var x=116.4;x<=118.35;x+=0.42)cyl(x,1.45,3.8,0.045,2.9,0xd8dde3);
      for(var x2=121.65;x2<=123.6;x2+=0.42)cyl(x2,1.45,3.8,0.045,2.9,0xd8dde3);
      box(117.4,2.92,3.8,2.4,0.12,0.12,0x9aa3ad);box(122.6,2.92,3.8,2.4,0.12,0.12,0x9aa3ad);
      box(117.4,0.08,3.8,2.4,0.12,0.12,0x9aa3ad);box(122.6,0.08,3.8,2.4,0.12,0.12,0x9aa3ad);
      var door=new T.Group();door.position.set(120,0,3.8);scene.add(door);
      for(var dx=-1.35;dx<=1.36;dx+=0.42)cyl(dx,1.45,0,0.045,2.9,0xf0f3f6,door);
      box(0,2.92,0,3.0,0.14,0.14,0x9aa3ad,door);box(0,0.08,0,3.0,0.14,0.14,0x9aa3ad,door);
      box(0,1.45,0,3.0,0.10,0.10,0x9aa3ad,door);
      box(1.18,1.45,0.12,0.34,0.42,0.10,0xc9a227,door); /* lock */
      W.prisonDoor=door;
      /* bed, toilet, sink, small barred window */
      box(117.2,0.42,-3.7,2.3,0.35,1.05,0x2c4a6b);box(116.45,0.72,-3.7,0.55,0.22,0.85,0xf2ead8);
      box(117.2,0.18,-3.7,2.3,0.18,1.05,0x3a3f47);
      cyl(122.9,0.42,-4.15,0.34,0.72,0xf2f2f2);box(122.9,0.95,-4.55,0.72,0.55,0.28,0xe8e8e8);
      box(121.4,0.82,-4.55,0.85,0.14,0.55,0xdfe6ec);cyl(121.4,0.42,-4.55,0.10,0.8,0x9aa3ad);
      box(120,2.25,-4.95,1.5,0.95,0.06,0x9fc6e8);
      for(var wx=119.45;wx<=120.56;wx+=0.28)cyl(wx,2.25,-4.88,0.03,0.95,0xd8dde3);
      var pl=new T.PointLight(0xfff2dd,1.15,16,1.4);pl.position.set(120,2.75,0.6);scene.add(pl);
    })();
  })();
  /* patrol car */
  var car=new T.Group();car.position.set(64,0,2.6);scene.add(car);S.patrolCar=car;S.carHeading=Math.PI/2;S.carDamage=S.carDamage||0;
  S.patrolWheels=realCar111(car,4.4,1.9,0x1d3a5f,{hub:0xc9a227,bodyName:"v112-patrol-car-body"});
  box(0,0.72,0,3.9,0.14,1.94,0xc9a227,car); /* gold patrol stripe */
  box(-0.18,1.56,0,1.05,0.15,0.46,0x111318,car);
  box(-0.45,1.62,0,0.48,0.18,0.40,0xff2a2a,car);box(0.09,1.62,0,0.48,0.18,0.40,0x2255ff,car);
  colliders.push({minX:61.7,maxX:66.3,minZ:1.6,maxZ:3.6});

  /* ===== v107 OPEN WORLD RP CITY (modern realistic minimalism, PBR) =====
     One registry (CITY_BUILDINGS) drives 3D, colliders, minimap,
     navigation and missions. Muted palette, shared materials, clean
     signs. GLB models are optional with procedural fallback. */
  (function openWorldCity(){
    var MATC={};
    function pbr(c,rough,metal){
      var k=c+"/"+rough+"/"+metal;
      if(!MATC[k])MATC[k]=new T.MeshStandardMaterial({color:c,
        roughness:rough==null?0.85:rough,metalness:metal||0.04});
      return MATC[k];
    }
    function pbox(x,y,z,w,h,d,c,rough,metal,parent){
      var m=new T.Mesh(new T.BoxGeometry(w,h,d),pbr(c,rough,metal));
      m.position.set(x,y,z);m.castShadow=h>0.3;m.receiveShadow=true;
      (parent||scene).add(m);return m;
    }
    function pcyl(x,y,z,r,h,c,parent){
      var m=new T.Mesh(new T.CylinderGeometry(r,r,h,14),pbr(c,0.8,0.05));
      m.position.set(x,y,z);m.castShadow=true;(parent||scene).add(m);return m;
    }
    function glowBox(x,y,z,w,h,d,c,inten){
      var m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshStandardMaterial({
        color:c,emissive:c,emissiveIntensity:inten==null?0.7:inten,roughness:0.4}));
      m.position.set(x,y,z);scene.add(m);return m;
    }
    S.cityLamps=[];
    /* district ground slabs (muted, readable) */
    CITY_DISTRICTS.forEach(function(d){
      pbox((d.x1+d.x2)/2,-0.03,(d.z1+d.z2)/2,d.x2-d.x1,0.06,d.z2-d.z1,parseInt(String(d.color).slice(1),16),0.95,0);
    });
    /* road grid + sidewalks + lane dashes + crosswalks */
    CITY_ROADS.forEach(function(r){
      if(r.axis==="x"){
        pbox((r.from+r.to)/2,0.02,r.at,r.to-r.from,0.05,r.width,0x33373d,0.95,0);
        pbox((r.from+r.to)/2,0.035,r.at-r.width/2-0.55,r.to-r.from,0.04,1.1,0x9aa0a6,0.9,0);
        pbox((r.from+r.to)/2,0.035,r.at+r.width/2+0.55,r.to-r.from,0.04,1.1,0x9aa0a6,0.9,0);
        for(var x=r.from+2;x<r.to-1;x+=4)pbox(x,0.055,r.at,1.8,0.015,0.14,0xf2ead8,0.8,0);
      }else{
        pbox(r.at,0.02,(r.from+r.to)/2,r.width,0.05,r.to-r.from,0x33373d,0.95,0);
        pbox(r.at-r.width/2-0.55,0.035,(r.from+r.to)/2,1.1,0.04,r.to-r.from,0x9aa0a6,0.9,0);
        pbox(r.at+r.width/2+0.55,0.035,(r.from+r.to)/2,1.1,0.04,r.to-r.from,0x9aa0a6,0.9,0);
        for(var z=r.from+2;z<r.to-1;z+=4)pbox(r.at,0.055,z,0.14,0.015,1.8,0xf2ead8,0.8,0);
      }
    });
    CITY_INTERSECTIONS.forEach(function(it){
      for(var i=0;i<5;i++){
        pbox(it.x-1.6+i*0.8,0.06,it.z-3.1,0.45,0.015,1.4,0xffffff,0.8,0);
        pbox(it.x-1.6+i*0.8,0.06,it.z+3.1,0.45,0.015,1.4,0xffffff,0.8,0);
      }
      /* traffic light pole per intersection */
      pcyl(it.x+3.1,1.7,it.z-3.1,0.07,3.4,0x22262e);
      pbox(it.x+3.1,3.55,it.z-3.1,0.42,1.05,0.32,0x111318,0.6,0.2);
      var mats={};
      [["red",0xff2a2a,3.88],["yellow",0xffc400,3.55],["green",0x2eff6a,3.22]].forEach(function(l){
        var mm=new T.MeshStandardMaterial({color:l[1],emissive:l[1],emissiveIntensity:0.1,roughness:0.4});
        var bulb=new T.Mesh(new T.SphereGeometry(0.13,12,10),mm);
        bulb.position.set(it.x+3.1,l[2],it.z-2.9);scene.add(bulb);mats[l[0]]=mm;});
      if(S.cityLife)S.cityLife.lights.push({mats:mats,phase:it.phase});
    });
    /* street lamps (emissive at dusk/night via applyEnv3D) */
    for(var lx=34;lx<=94;lx+=10){[-13,1,19].forEach(function(lz){
      pcyl(lx,1.9,lz,0.06,3.8,0x2a2f36);
      var lm=new T.MeshStandardMaterial({color:0xfff2c8,emissive:0xffe9a8,emissiveIntensity:0.25,roughness:0.4});
      var lamp=new T.Mesh(new T.SphereGeometry(0.17,12,10),lm);
      lamp.position.set(lx,3.9,lz);scene.add(lamp);S.cityLamps.push(lm);});}
    /* registry buildings */
    function windows(b){
      var cols=Math.max(2,Math.floor(b.w/1.6)),rows=Math.max(1,Math.floor((b.h-1.4)/1.5));
      for(var r=0;r<rows;r++)for(var cix=0;cix<cols;cix++){
        var wx=b.x-b.w/2+0.9+cix*(b.w-1.8)/Math.max(1,cols-1);
        var wy=1.7+r*1.5;if(wy>b.h-0.5)continue;
        pbox(wx,wy,b.z+b.d/2+0.02,1.0,1.1,0.05,0x232830,0.6,0.2);   /* v112 dark window frame */
        pbox(wx,wy,b.z+b.d/2+0.05,0.85,0.95,0.05,0x7fc6e8,0.12,0.4); /* bright glass */
        pbox(wx,wy,b.z+b.d/2+0.09,0.06,0.95,0.03,0x232830,0.6,0.2);  /* mullion V */
        pbox(wx,wy,b.z+b.d/2+0.09,0.85,0.06,0.03,0x232830,0.6,0.2);  /* mullion H */
        pbox(wx,wy-0.58,b.z+b.d/2+0.07,1.06,0.09,0.12,0xf2ead8,0.8,0); /* sill */
      }
    }
    function interior(b){
      var zf=b.z+b.d/2,zb=b.z-b.d/2;
      pbox(b.x,0.04,b.z,b.w-0.3,0.08,b.d-0.3,0xd8cfc0,0.9,0); /* floor */
      /* walls with south door gap, matching cityColliders */
      pbox(b.x,b.h/2,zb+0.12,b.w,b.h,0.24,b.color,0.85,0.03);
      pbox(b.x-b.w/2+0.12,b.h/2,b.z,0.24,b.h,b.d,b.color,0.85,0.03);
      pbox(b.x+b.w/2-0.12,b.h/2,b.z,0.24,b.h,b.d,b.color,0.85,0.03);
      var seg=(b.w-1.8)/2;
      pbox(b.x-b.w/2+seg/2,b.h/2,zf-0.12,seg,b.h,0.24,b.color,0.85,0.03);
      pbox(b.x+b.w/2-seg/2,b.h/2,zf-0.12,seg,b.h,0.24,b.color,0.85,0.03);
      pbox(b.x,b.h-0.35,zf-0.12,1.8,0.7,0.24,b.color,0.85,0.03);
      pbox(b.x,b.h+0.12,b.z,b.w+0.5,0.24,b.d+0.5,0x3a3f47,0.8,0.1); /* roof slab */
      glowBox(b.x,b.h-0.5,zf+0.05,2.0,0.14,0.06,0x2eff6a,0.9); /* entrance light */
      sign2(b.x,b.h+0.75,zf+0.1,b.sign,Math.min(7,b.w));
      /* simple furniture by type, centre kept clear for the couple */
      var fx=b.x-b.w/2+1.3,fz=b.z-b.d/2+1.2;
      if(b.id==="police"){pbox(fx,0.55,fz,2.2,1.1,0.8,0x2f4d7d,0.7,0.1);
        for(var i=0;i<5;i++)pcyl(b.x+b.w/2-1.6,1.1,zb+0.7+i*0.01,0.035,2.2,0xb9c4cc);
        for(var j=0;j<4;j++)pcyl(b.x+b.w/2-2.4+j*0.55,1.1,zb+0.7,0.035,2.2,0xb9c4cc);}
      else if(b.id==="hospital"){ /* v131 decorated hospital interior */
        pbox(fx,0.55,fz,2.4,1.1,0.9,0xffffff,0.6,0.05); /* reception/triage */
        sign2(fx,1.75,zb+0.35,"پذیرش · Empfang / Triage",2.6);
        pbox(b.x+b.w/2-1.6,0.45,zb+1.4,1.1,0.9,2.4,0xe8f2f8,0.7,0); /* emergency bed */
        sign2(b.x+b.w/2-1.6,1.75,zb+0.35,"اورژانس · Notaufnahme",2.6);
        pbox(b.x-1.8,0.45,zb+1.4,1.1,0.9,2.4,0xd8f3dc,0.7,0); /* ward bed */
        sign2(b.x-1.8,1.75,zb+0.35,"بخش بستری · Station",2.4);
        for(var sh130=0;sh130<4;sh130++) /* pharmacy shelves */
          pbox(b.x-b.w/2+0.55,0.55+sh130*0.55,b.z+0.8,0.5,0.08,2.2,0x2e9e57,0.6,0.1);
        sign2(b.x-b.w/2+1.15,2.85,b.z+0.8,"داروخانه · Apotheke",2.2);
        pbox(b.x+b.w/2-0.85,1.15,b.z+1.9,1.3,2.3,0.9,0xb9c4cc,0.35,0.5); /* elevator */
        sign2(b.x+b.w/2-0.85,2.65,b.z+1.9,"🛗 آسانسور · Aufzug EG/OG1/OG2",2.4);
        pbox(b.x+0.4,0.55,b.z+2.2,2.0,1.1,0.8,0x33526b,0.6,0.2); /* security desk */
        sign2(b.x+0.4,1.75,b.z+2.2,"امنیت · Sicherheit",2.0);
        sign2(b.x-2.6,2.9,zb+0.35,"اتاق عمل · OP · زایمان · Geburt · دندان · Zahn",3.4);
        glowBox(b.x,b.h-1.0,zb+0.3,0.9,0.28,0.06,0xff2a2a,1.0);
        glowBox(b.x,b.h-1.0,zb+0.3,0.28,0.9,0.06,0xff2a2a,1.0);
        /* outside: ambulance bay, wheelchair route, assembly point */
        pbox(b.x+3.4,0.06,b.z+b.d/2+1.7,3.6,0.1,2.2,0xd92323,0.8,0);
        sign2(b.x+3.4,1.5,b.z+b.d/2+2.9,"🚑 آمبولانس · Rettungswagen",2.8);
        pbox(b.x-3.4,0.06,b.z+b.d/2+1.7,2.6,0.1,1.4,0x2a7fff,0.8,0);
        sign2(b.x-3.4,1.5,b.z+b.d/2+2.9,"♿ بدون مانع · Barrierefrei",2.6);}
      else if(b.id==="cafe"||b.id==="restaurant"){
        [[-2.2,-1.2],[2.2,-1.2],[-2.2,1.4],[2.2,1.4]].forEach(function(t){
          pcyl(b.x+t[0],0.45,b.z+t[1],0.55,0.08,0x8a6a4a);
          pcyl(b.x+t[0],0.22,b.z+t[1],0.06,0.45,0x333333);});
        pbox(fx,0.6,fz,2.6,1.2,0.9,0x6b4a2f,0.75,0.05);}
      else if(b.id==="fire"){pbox(b.x+1.8,0.85,zb+1.8,4.6,1.7,2.0,0xb03030,0.45,0.25);
        pbox(b.x+1.8,1.85,zb+1.8,2.2,0.5,1.9,0xd8dde3,0.4,0.3);
        glowBox(b.x+1.8,2.2,zb+1.8,1.4,0.22,0.5,0x2255ff,1.2);}
      else if(b.id==="warehouse"){
        for(var s2=0;s2<3;s2++){pbox(b.x-b.w/2+1.2,1.1,zb+1.2+s2*1.9,0.7,2.2,1.6,0x5a6b7d,0.6,0.3);
          pbox(b.x-b.w/2+1.2,0.6,zb+1.2+s2*1.9,0.75,0.6,1.2,0xb08a5a,0.9,0);}
        pbox(b.x+b.w/2-1.7,0.7,zb+1.8,1.4,1.4,2.2,0xe8a317,0.55,0.25);}
      else if(b.id==="bus"){pbox(b.x-2.4,0.5,zb+1.2,3.4,0.14,0.7,0x3d6b8b,0.7,0.1);
        pbox(b.x+2.4,0.5,zb+1.2,3.4,0.14,0.7,0x3d6b8b,0.7,0.1);
        glowBox(b.x,b.h-0.9,zb+0.3,2.6,0.8,0.06,0x9fc6e8,0.7);}
    }
    CITY_BUILDINGS.slice().sort(function(a,b2){return a.z-b2.z;}) /* v116 painter order */
      .forEach(function(b){
      if(b.existing)return;
      if(b.open){
        pbox(b.x,0.05,b.z,b.w,0.1,b.d,b.id==="park"?0x5f9e6e:(b.id==="plaza"?0xcfc4ae:0x4a5058),0.95,0);
        sign2(b.x,2.6,b.z+b.d/2+0.2,b.sign,Math.min(6,b.w));
        if(b.id==="park"){
          for(var i=0;i<6;i++){var tx=b.x-b.w/2+1.2+i*1.8;
            pcyl(tx,0.8,b.z-1.6,0.14,1.6,0x5a4632);
            var tr=new T.Mesh(new T.SphereGeometry(0.95,12,10),pbr(0x2e7d46,0.9,0));
            tr.position.set(tx,2.2,b.z-1.6);tr.castShadow=true;scene.add(tr);}
          pbox(b.x+2.6,0.5,b.z+1.5,2.4,0.14,0.6,0x8a6a4a,0.85,0);
          pbox(b.x-3.0,0.9,b.z+1.5,0.14,1.8,0.14,0xe8a317,0.5,0.3);
          pbox(b.x-1.4,0.9,b.z+1.5,0.14,1.8,0.14,0xe8a317,0.5,0.3);
          pbox(b.x-2.2,1.85,b.z+1.5,1.9,0.12,0.12,0xe8a317,0.5,0.3); /* playground swing bar */
        }else if(b.id==="plaza"){
          pcyl(b.x,0.35,b.z,1.5,0.7,0xb9c4cc);
          pcyl(b.x,1.0,b.z,0.22,1.3,0x9fc6e8);
          var water=new T.Mesh(new T.SphereGeometry(0.55,14,10),
            new T.MeshStandardMaterial({color:0x7fc6e8,roughness:0.15,metalness:0.1,transparent:true,opacity:0.85}));
          water.position.set(b.x,1.85,b.z);scene.add(water);
          [[-3.4,0],[3.4,0],[0,-2.2],[0,2.2]].forEach(function(t){
            pbox(b.x+t[0],0.45,b.z+t[1],1.9,0.14,0.55,0x8a6a4a,0.85,0);});
        }else{ /* parking markings */
          for(var pk=0;pk<5;pk++)pbox(b.x-b.w/2+1.1+pk*2.1,0.12,b.z,0.12,0.02,b.d-1,0xffffff,0.8,0);
        }
        return;
      }
      if(b.enterable){interior(b);windows(b);return;}
      /* solid modern-minimal building */
      pbox(b.x,b.h/2,b.z,b.w,b.h,b.d,b.color,0.82,0.04);
      pbox(b.x,b.h+0.14,b.z,b.w+0.5,0.28,b.d+0.5,0x3a3f47,0.8,0.1);
      pbox(b.x,1.05,b.z+b.d/2+0.04,1.7,2.1,0.08,0x2a2f36,0.35,0.35); /* glass door */
      glowBox(b.x,2.3,b.z+b.d/2+0.06,2.0,0.14,0.06,b.accent||0xc9a227,0.8);
      windows(b);
      sign2(b.x,b.h+0.8,b.z+b.d/2+0.15,b.sign,Math.min(7,b.w));
      if(b.id==="gas"){
        pbox(b.x,b.h+0.9,b.z+3.4,7,0.22,3.4,0xe8e8e8,0.5,0.2); /* canopy */
        [-2.2,0,2.2].forEach(function(dx){
          pbox(b.x+dx,0.75,b.z+3.4,0.65,1.5,0.55,0xd8dde3,0.4,0.3);
          glowBox(b.x+dx,1.25,b.z+3.72,0.45,0.4,0.05,0x63b7e8,0.8);});
      }
      if(b.id==="factory"){
        pcyl(b.x+3.2,b.h+1.8,b.z-1,0.55,3.6,0x8a8f96);
        pcyl(b.x+3.2,b.h+3.7,b.z-1,0.62,0.25,0xb03030);
      }
      if(b.id==="apartments"||b.id==="houses"){
        for(var bl=0;bl<3;bl++)pbox(b.x-b.w/2+1.6+bl*2.8,2.6+bl*0,b.z+b.d/2+0.45,2.0,0.14,0.9,0x9aa0a6,0.8,0.1);
      }
    });
    /* v112 physical buildings: dark plinth, corner pillars, accent
       parapet, framed glass entrance + canopy, side windows, big sign —
       every registry building reads as a solid physical building. */
    CITY_BUILDINGS.slice().sort(function(a,b2){return a.z-b2.z;}) /* v116 painter order */
      .forEach(function(b){
      if(b.open)return;
      var acc=b.accent||0xc9a227,zf=b.z+b.d/2;
      pbox(b.x,0.22,b.z,b.w+0.7,0.44,b.d+0.7,0x2e333b,0.9,0.05); /* plinth */
      [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(function(cn){
        pbox(b.x+cn[0]*(b.w/2-0.14),b.h/2,b.z+cn[1]*(b.d/2-0.14),0.34,b.h,0.34,0x232830,0.75,0.15);});
      pbox(b.x,b.h+0.32,b.z,b.w+0.75,0.22,b.d+0.75,acc,0.55,0.2); /* parapet */
      pbox(b.x,2.42,zf+0.32,2.7,0.16,0.85,acc,0.5,0.25);          /* canopy */
      pbox(b.x-1.05,1.15,zf+0.1,0.18,2.3,0.18,0x232830,0.6,0.3);
      pbox(b.x+1.05,1.15,zf+0.1,0.18,2.3,0.18,0x232830,0.6,0.3);
      glowBox(b.x,1.15,zf+0.08,1.75,2.15,0.07,0x7fc6e8,0.35);    /* glass door */
      for(var sw2=0;sw2<2;sw2++)for(var sr=0;sr<2;sr++){
        var sy=1.8+sr*1.6;if(sy>b.h-0.6)continue;
        pbox(b.x-b.w/2-0.04,sy,b.z-1+sw2*2,0.06,0.95,0.85,0x9fc6e8,0.15,0.35);
        pbox(b.x+b.w/2+0.04,sy,b.z-1+sw2*2,0.06,0.95,0.85,0x9fc6e8,0.15,0.35);}
      if(b.existing)sign2(b.x,b.h+0.95,zf+0.2,(b.de+" · "+b.fa),Math.min(7.5,b.w+1));
      /* v112 street life: trees, planters, bench, awning stripes */
      [-1,1].forEach(function(sd){
        var tx=b.x+sd*(b.w/2+0.9);
        pcyl(tx,0.75,zf+1.5,0.13,1.5,0x5a4632);
        var crown=new T.Mesh(new T.SphereGeometry(0.85,14,11),pbr(0x2e7d46,0.9,0));
        crown.position.set(tx,2.05,zf+1.5);crown.castShadow=true;scene.add(crown);
        pbox(b.x+sd*2.1,0.32,zf+0.85,1.15,0.64,0.55,0x6b4a2f,0.85,0);
        glowBox(b.x+sd*2.1,0.72,zf+0.85,1.0,0.22,0.42,0x3f9e57,0.25);
      });
      pbox(b.x-b.w/2+1.2,0.48,zf+1.7,1.9,0.13,0.55,0x8a6a4a,0.85,0);
      pbox(b.x-b.w/2+0.45,0.24,zf+1.7,0.14,0.48,0.5,0x333333,0.7,0.2);
      pbox(b.x-b.w/2+1.95,0.24,zf+1.7,0.14,0.48,0.5,0x333333,0.7,0.2);
      for(var aw=0;aw<5;aw++)pbox(b.x-1.6+aw*0.8,2.62,zf+0.55,0.72,0.08,1.0,aw%2?0xffffff:acc,0.8,0);
    });
    /* v112 solid building bodies: main-street buildings were thin 0.35 m
       facades (mall + security HQ had NO body at all) — now every registry
       building is a full physical block with saturated facade colour,
       roof slab, upper window grid, storefront mullions and floor bands,
       clearly visible from street, side and above. */
    var FACADE111={academy:0x2a4a73,"security-hq":0x33526b,supermarket:0x2e6b46,
      mall:0xa85a32,weaponshop:0x5a4632,home:0x9e5a44};
    var THIN111={academy:1,supermarket:1,weaponshop:1}; /* facade already built */
    CITY_BUILDINGS.slice().sort(function(a,b2){return a.z-b2.z;}) /* v116 painter order */
      .forEach(function(b){
      if(b.open||b.id==="home")return;
      var acc=b.accent||0xc9a227,zf=b.z+b.d/2;
      /* floor bands across the front, every storey */
      for(var fb=1;fb*1.55<b.h-0.3;fb++)
        pbox(b.x,fb*1.55+0.55,zf+0.045,b.w+0.06,0.13,0.06,acc,0.55,0.2);
      /* ground-floor accent band so the base reads against the street */
      pbox(b.x,0.62,zf+0.04,b.w+0.05,0.85,0.05,acc,0.7,0.1);
      if(!b.existing)return;
      var col=FACADE111[b.id]||b.color;
      var front=THIN111[b.id]?zf-0.38:zf,back=b.z-b.d/2,dep=front-back;
      pbox(b.x,b.h/2,back+dep/2,b.w,b.h,dep,col,0.82,0.04).name="v112-solid-building-"+b.id;
      pbox(b.x,b.h+0.16,b.z,b.w+0.55,0.30,b.d+0.55,0x2e333b,0.8,0.1); /* dark roof slab */
      pbox(b.x- b.w/4,b.h+0.55,b.z-0.5,1.1,0.5,0.9,0x8a929c,0.7,0.3); /* rooftop unit */
      /* upper window grid on the front, framed + bright */
      var cols=Math.max(2,Math.floor(b.w/1.5));
      for(var wy=2.95;wy<b.h-0.45;wy+=1.45)for(var ci=0;ci<cols;ci++){
        var wx=b.x-b.w/2+0.85+ci*(b.w-1.7)/Math.max(1,cols-1);
        pbox(wx,wy,zf+0.03,0.95,1.05,0.06,0x1c2129,0.6,0.2);
        pbox(wx,wy,zf+0.07,0.80,0.90,0.05,0x9fd8f2,0.12,0.4);
        pbox(wx,wy,zf+0.11,0.06,0.90,0.03,0x1c2129,0.6,0.2);}
      if(!THIN111[b.id]){ /* mall / security HQ: build the missing storefront */
        pbox(b.x,1.05,zf+0.04,b.w-1.2,1.9,0.07,0x7fc6e8,0.15,0.35);
        for(var mu=-2;mu<=2;mu++)pbox(b.x+mu*(b.w-1.4)/4,1.05,zf+0.09,0.09,1.9,0.05,0x232830,0.6,0.2);
        pbox(b.x,1.02,zf+0.10,1.5,2.0,0.06,0x2a4a63,0.2,0.35); /* double glass door */
        pbox(b.x,1.02,zf+0.14,0.07,2.0,0.04,0xd9a441,0.4,0.5);}
      else{ /* storefront mullions over existing glass */
        for(var mu2=-2;mu2<=2;mu2++)
          pbox(b.x+mu2*(b.w-1.6)/4,0.98,zf+0.10,0.09,1.85,0.05,0x1c2129,0.6,0.2);}
    });
    /* v112 prison annex at the police station: barred front + big sign in
       the city, so the prison is findable before any arrest. */
    (function prisonAnnex(){
      var px=37.6,pz=-20.35;
      pbox(px,1.35,pz-0.18,3.2,2.7,0.3,0x4a5058,0.85,0.05).name="v112-prison-annex";
      for(var bx=-1.35;bx<=1.36;bx+=0.34)pcyl(px+bx,1.25,pz+0.05,0.04,2.5,0xd8dde3);
      pbox(px,2.55,pz+0.05,3.1,0.14,0.1,0x9aa3ad,0.6,0.3);
      pbox(px,0.08,pz+0.05,3.1,0.14,0.1,0x9aa3ad,0.6,0.3);
      sign2(px,3.25,pz+0.15,"⛓️ GEFÄNGNIS · زندان پلیس",3.6);
    })();

    /* ===== v118 3D: Hbf platforms/train, police detention/StGB,
       prosecutor/court, living district props (CityScene) ===== */
    (function v118Zones(){
      function fig118(x,z,color,female,cap){
        var g=new T.Group();g.position.set(x,0,z);scene.add(g);
        function part(m){g.add(m);return m;}
        var legs=new T.Mesh(new T.BoxGeometry(0.52,0.85,0.34),pbr(0x232830,0.9,0));
        legs.position.y=0.45;part(legs);
        if(female){var skirt=new T.Mesh(new T.CylinderGeometry(0.34,0.55,0.55,14),pbr(color,0.9,0));
          skirt.position.y=0.95;part(skirt);}
        var torso=new T.Mesh(new T.BoxGeometry(0.72,0.85,0.42),pbr(color,0.85,0.05));
        torso.position.y=1.28;torso.castShadow=true;part(torso);
        var stripe=new T.Mesh(new T.BoxGeometry(0.74,0.10,0.44),pbr(0xf5d76e,0.6,0.2));
        stripe.position.y=1.35;part(stripe);
        var head=new T.Mesh(new T.SphereGeometry(0.34,18,14),pbr(0xe0ac7e,0.75,0));
        head.position.y=2.02;head.castShadow=true;part(head); /* v118 bigger natural head */
        var hair=new T.Mesh(new T.SphereGeometry(0.36,18,12,0,Math.PI*2,0,Math.PI*0.55),pbr(0x241a12,0.95,0));
        hair.position.y=2.08;part(hair);
        if(female){var long=new T.Mesh(new T.BoxGeometry(0.55,1.05,0.16),pbr(0x241a12,0.95,0));
          long.position.set(0,1.55,-0.28);part(long);} /* long hair behind */
        if(cap){var cp=new T.Mesh(new T.CylinderGeometry(0.38,0.40,0.18,16),pbr(cap,0.8,0.05));
          cp.position.y=2.34;part(cp);
          var band=new T.Mesh(new T.CylinderGeometry(0.405,0.405,0.06,16),pbr(0xd9a441,0.5,0.4));
          band.position.y=2.27;part(band);}
        g.scale.setScalar(1.17); /* v118 characters +17% */
        return g;
      }
      /* --- Hbf hall, platforms Gleis 1-4, tracks, board, train --- */
      pbox(140,0.03,0,18,0.06,12,0xd8dde3,0.9,0).name="v118-hbf-floor";
      pbox(140,3.6,-5.9,18,0.25,0.3,0x33526b,0.8,0.1);
      for(var pil=0;pil<6;pil++)pcyl(132.5+pil*3,1.8,-5.6,0.14,3.6,0x8a929c);
      sign2(140,3.15,-5.7,"🚉 HAUPTBAHNHOF Hbf · ایستگاه مرکزی",7);
      HBF118.platforms.forEach(function(pl){
        pbox(140,0.22,pl.z,17,0.44,1.7,0xb9c4cc,0.9,0).name="v118-platform-gleis-"+pl.gleis;
        glowBox(140,0.46,pl.z-0.72,17,0.04,0.16,0xf2c14e,0.5); /* safety line */
        pbox(140,0.05,pl.z+1.05,17,0.1,0.55,0x3a3f47,0.95,0); /* track bed */
        [-0.16,0.16].forEach(function(off){pbox(140,0.16,pl.z+1.05+off,17,0.07,0.07,0xd8dde3,0.35,0.7);});
        for(var sl2=0;sl2<16;sl2++)pbox(132.2+sl2*1.05,0.11,pl.z+1.05,0.22,0.05,0.5,0x5a4632,0.95,0);
        sign2(133.2,2.5,pl.z,"Gleis "+pl.gleis+" · "+pl.fa,2.6);
        pbox(137,0.65,pl.z,1.6,0.12,0.45,0x8a6a42,0.85,0); /* bench */
        pbox(146,0.65,pl.z,1.6,0.12,0.45,0x8a6a42,0.85,0);
        pcyl(140,1.6,pl.z,0.06,3.2,0x2a2f36);});
      /* departure board + clock + ticket machines */
      pbox(140,1.9,-5.0,4.8,1.5,0.18,0x14181d,0.5,0.3).name="v118-departure-board";
      sign2(140,2.15,-4.88,"Abfahrt · حرکت قطارها",4.2);
      sign2(140,1.55,-4.88,"RE7 Düsseldorf Gleis 2",4.2);
      var clock=new T.Mesh(new T.CylinderGeometry(0.42,0.42,0.08,24),pbr(0xffffff,0.5,0.1));
      clock.rotation.x=Math.PI/2;clock.position.set(136,2.9,-5.6);scene.add(clock);
      [134,146].forEach(function(tx){pbox(tx,0.95,-5.2,0.8,1.9,0.5,0xc0392b,0.7,0.2);
        glowBox(tx,1.35,-4.93,0.55,0.6,0.04,0x7fc6e8,0.8);});
      /* train exterior at Gleis 2 */
      var trainG=new T.Group();trainG.position.set(142,0,-0.45);scene.add(trainG);S.trainG131=trainG;
      function tpart(m){trainG.add(m);return m;}
      var tbody=new T.Mesh(new T.BoxGeometry(13,2.5,1.5),pbr(0xc0392b,0.55,0.25));
      tbody.position.y=1.55;tbody.castShadow=true;tpart(tbody).name="v118-train-exterior";
      var tst=new T.Mesh(new T.BoxGeometry(13,0.35,1.54),pbr(0xf4f6f8,0.6,0.1));
      tst.position.y=1.15;tpart(tst);
      for(var tw2=0;tw2<9;tw2++){var twin=new T.Mesh(new T.BoxGeometry(0.85,0.75,0.06),pbr(0x9fd8f2,0.15,0.4));
        twin.position.set(-5.4+tw2*1.35,1.95,0.78);tpart(twin);}
      [-3.5,-0.5,2.5,5].forEach(function(dx){var door=new T.Mesh(new T.BoxGeometry(0.8,2.0,0.07),pbr(0x7a1f1f,0.6,0.2));
        door.position.set(dx,1.35,0.79);tpart(door);});
      for(var wh2=0;wh2<6;wh2++){var wheel=new T.Mesh(new T.CylinderGeometry(0.34,0.34,0.18,16),pbr(0x14181d,0.9,0.2));
        wheel.rotation.x=Math.PI/2;wheel.position.set(-5.5+wh2*2.2,0.34,0.55);tpart(wheel);}
      sign2(142,3.15,-0.45,"RE 7 → Düsseldorf Hbf",5);
      HBF118.passengers.filter(function(x){return !x.train;}).forEach(function(x,i){
        fig118(x.x,x.z,[0x7a2e35,0x274156,0x2e5a44,0x8a6a1a][i%4],x.female,null);
        pbox(x.x+0.6,0.4,x.z+0.35,0.45,0.8,0.35,0x5a4632,0.9,0);}); /* luggage */
      fig118(136,-1.5,0x1246c8,true,0x1246c8); /* Zugbegleiterin Julia */
      sign2(136,2.95,-1.5,"Zugbegleiterin Julia",3);
      /* --- train interior --- */
      pbox(165,0.03,0,19,0.06,4.8,0xdfe6ec,0.9,0).name="v118-train-interior";
      pbox(165,0.06,0,19,0.04,1.1,0xb9c4cc,0.9,0); /* aisle */
      for(var seat2=0;seat2<9;seat2++){var sx3=157.2+seat2*1.95;
        [-1.55,1.55].forEach(function(sz){
          pbox(sx3,0.55,sz,1.25,0.18,0.95,0x2a4a73,0.9,0);
          pbox(sx3,1.05,sz+(sz<0?-0.42:0.42),1.25,0.95,0.16,0x2a4a73,0.9,0);});
        glowBox(sx3,1.75,-2.32,1.25,0.85,0.05,0x9fd8f2,0.45);
        glowBox(sx3,1.75,2.32,1.25,0.85,0.05,0x9fd8f2,0.45);}
      pbox(165,2.45,-2.2,19,0.1,0.5,0x8a6a42,0.85,0); /* luggage racks */
      pbox(165,2.45,2.2,19,0.1,0.5,0x8a6a42,0.85,0);
      [159,165,171].forEach(function(dx){pbox(dx,1.35,0,0.14,2.7,4.6,0x7a8a99,0.7,0.2);});
      sign2(165,2.95,-2.35,"RE 7 · nächster Halt Düsseldorf",6);
      glowBox(172.5,1.5,2.3,0.5,0.7,0.08,0xd42a2a,0.9); /* Notruf */
      sign2(172.5,2.25,2.3,"Notruf · اضطراری",2.4);
      HBF118.passengers.filter(function(x){return x.train;}).forEach(function(x,i){
        fig118(x.x,x.z,i?0x5a4632:0x6b3a4a,x.female,null);});
      fig118(170,0,0x1246c8,true,0x1246c8);
      sign2(170,2.95,0,"Zugbegleiter · کنترل بلیت",3.4);
      /* --- police station: desk, cells, StGB academy --- */
      pbox(185,0.03,0,17,0.06,12,0xdfe5ea,0.9,0).name="v118-police-station";
      pbox(185,3.4,-5.9,17,0.25,0.3,0x2f4d7d,0.8,0.1);
      sign2(185,3.0,-5.7,"🚔 POLIZEIWACHE · پاسگاه پلیس",7);
      pbox(185,0.75,-4.6,4.4,1.1,1.0,0x33526b,0.8,0.1); /* desk */
      fig118(183.5,-3.6,0x1246c8,false,0x1246c8);
      POLICE118.cells.forEach(function(cell){
        pbox(cell.x,0.05,cell.z,3.4,0.1,2.5,0xc8cfd6,0.9,0).name="v118-cell-"+cell.id;
        pbox(cell.x-1.7,1.4,cell.z,0.18,2.8,2.5,0x5b6672,0.85,0.1);
        for(var cb3=0;cb3<7;cb3++)pcyl(cell.x+1.7,1.35,cell.z-1.2+cb3*0.4,0.045,2.7,0xd8dde3);
        pbox(cell.x+1.7,2.75,cell.z,0.1,0.14,2.6,0x9aa3ad,0.6,0.3);
        pbox(cell.x-0.8,0.4,cell.z-0.7,1.5,0.35,0.7,0x2c4a6b,0.9,0); /* bed */
        sign2(cell.x,3.05,cell.z,cell.de+" · "+cell.fa,2.6);});
      fig118(179.2,0,0x8a6a42,false,null); /* fictional detainee */
      pbox(191,1.5,-3.2,3.8,3.0,0.2,0x0e3b2e,0.85,0); /* StGB board */
      sign2(191,2.6,-3.05,"StGB-Akademie · قانون کیفری",4);
      sign2(191,1.8,-3.05,"§242 §223 §123 §303 §241",4);
      sign2(188,2.6,2.5,"Entlassung · سند آزادی",3.6);
      sign2(191,2.6,3.5,"Gericht → دادگاه",3.2);
      /* --- prosecutor + court --- */
      pbox(205,0.03,0,17,0.06,12,0xe8e2da,0.9,0).name="v118-court";
      pbox(205,3.4,-5.9,17,0.25,0.3,0x4a3826,0.8,0.1);
      sign2(205,3.0,-5.7,"⚖️ GERICHT · دادگاه و دادستانی",7);
      pbox(205,0.85,-4.2,5.2,1.3,1.1,0x5a4632,0.8,0.05); /* judge bench */
      fig118(205,-3.2,0x14181d,true,null);
      sign2(205,2.9,-4.2,"Richterin · قاضی",3);
      pbox(200,0.75,-3.5,3.4,1.1,1.4,0x4a3826,0.85,0);
      fig118(200,-2.0,0x2e333b,true,null);
      sign2(200,2.9,-3.5,"Staatsanwaltschaft · دادستانی",4.4);
      for(var bn=0;bn<3;bn++)pbox(203.2+bn*1.8,0.55,-1.6,1.4,0.5,0.55,0x8a6a42,0.9,0);
      sign2(210,2.9,-3.5,"Geldstrafe Tagessätze · جریمه",4.4);
      sign2(200,2.9,2.5,"Einspruch 2 Wochen · اعتراض",4.4);
      sign2(210,2.9,2.5,"Fallprofil · پروفایل پرونده",4.4);
      /* --- living district props + NPCs in city --- */
      LIVING118.forEach(function(d){
        sign2(d.x,3.1,d.z,d.icon+" "+d.de+" · "+d.fa,4.2);
        var fig126=fig118(d.x+0.7,d.z+0.5,
          d.id==="kirche"?0x14141a:(d.id==="rotlicht"?0x2a2f36:0x33526b),
          d.female,null);
        glowBox(d.x,0.08,d.z,2.2,0.05,2.2,0xc9a227,0.35);
        if(d.id==="kirche"){ /* church + Father Matthias priest clothing */
          pbox(d.x,1.6,d.z-2.2,6.4,3.2,3.6,0xe8e0d0,0.9,0.02); /* nave */
          pbox(d.x,3.55,d.z-2.2,6.8,0.5,4.0,0x6b2f2f,0.85,0.05); /* roof */
          pbox(d.x-2.6,2.6,d.z-2.2,1.3,5.2,1.3,0xdcd2bc,0.9,0.02); /* tower */
          var spire=new T.Mesh(new T.ConeGeometry(1.05,2.0,4),pbr(0x33526b,0.8,0.1));
          spire.position.set(d.x-2.6,6.2,d.z-2.2);spire.rotation.y=Math.PI/4;
          spire.castShadow=true;scene.add(spire);
          glowBox(d.x-2.6,7.55,d.z-2.2,0.10,0.85,0.10,0xf5d76e,1.2); /* cross */
          glowBox(d.x-2.6,7.65,d.z-2.2,0.55,0.10,0.10,0xf5d76e,1.2);
          [-1.6,0,1.6].forEach(function(off){ /* stained windows */
            glowBox(d.x+off,1.9,d.z-0.35,0.75,1.7,0.08,0x7fc6e8,0.85);});
          pbox(d.x,1.05,d.z-0.35,1.15,2.1,0.10,0x4a2e1a,0.85,0.05); /* door */
          sign2(d.x,4.35,d.z-0.3,"⛪ KIRCHE · کلیسای شهر طلا",5.2);
          /* priest clothing on Father Matthias: cassock, collar, stole, cross */
          var cassock=new T.Mesh(new T.CylinderGeometry(0.34,0.58,1.55,16),
            pbr(0x14141a,0.92,0));
          cassock.position.y=0.85;cassock.castShadow=true;fig126.add(cassock);
          var collar=new T.Mesh(new T.BoxGeometry(0.34,0.16,0.10),
            pbr(0xffffff,0.7,0));
          collar.position.set(0,1.78,0.24);fig126.add(collar);
          [-0.20,0.20].forEach(function(off){
            var stole=new T.Mesh(new T.BoxGeometry(0.17,1.25,0.05),
              pbr(0xc9a227,0.55,0.35));
            stole.position.set(off,1.12,0.34);fig126.add(stole);});
          var crossV=new T.Mesh(new T.BoxGeometry(0.07,0.42,0.05),
            pbr(0xf5d76e,0.35,0.7));
          crossV.position.set(0,1.32,0.40);fig126.add(crossV);
          var crossH=new T.Mesh(new T.BoxGeometry(0.28,0.07,0.05),
            pbr(0xf5d76e,0.35,0.7));
          crossH.position.set(0,1.42,0.40);fig126.add(crossH);
          sign2(d.x+0.7,3.0,d.z+0.5,"Pfarrer Matthias · پدر ماتیاس",3.6);}
        if(d.id==="hospital"){ /* Dr. Sara Lindner: white coat + stethoscope */
          var coat=new T.Mesh(new T.CylinderGeometry(0.40,0.58,1.25,16),
            pbr(0xffffff,0.75,0));coat.position.y=1.05;fig126.add(coat);
          var scope=new T.Mesh(new T.TorusGeometry(0.24,0.035,8,20),
            pbr(0x14181d,0.55,0.25));scope.position.set(0,1.48,0.34);fig126.add(scope);
          var badge127=new T.Mesh(new T.BoxGeometry(0.30,0.18,0.04),
            pbr(0x2a7d9e,0.55,0.2));badge127.position.set(0.28,1.28,0.38);fig126.add(badge127);
          sign2(d.x+0.7,3.25,d.z+0.5,"Dr. Sara Lindner · دکتر سارا لیندنر",4.2);}
        if(d.id==="rotlicht"){ /* Golden House licensed 18+ exterior only */
          pbox(d.x,1.8,d.z-2.4,7.2,3.6,3.8,0x23202a,0.9,0.05);
          pbox(d.x,3.85,d.z-2.4,7.6,0.5,4.2,0x14121c,0.9,0.05);
          [-2.4,-0.8,0.8,2.4].forEach(function(off){
            glowBox(d.x+off,2.2,d.z-0.45,1.0,1.3,0.08,0xff4d6d,0.55);});
          pbox(d.x,1.05,d.z-0.45,1.3,2.1,0.10,0x1c1c22,0.7,0.2);
          glowBox(d.x,2.35,d.z-0.42,2.6,0.22,0.08,0xff2a4d,1.3); /* red neon */
          sign2(d.x,3.15,d.z-0.4,"GOLDEN HOUSE 18+ · 50 € Spielgeld · خانه طلایی",5.8);
          sign2(d.x,4.55,d.z-0.4,"🔞 6 MITARBEITENDE · ۶ کارگر بزرگسال",5.4);
          GOLDEN_HOUSE_WORKERS127.forEach(function(w,wi){
            var wx=d.x-3.0+wi*1.2,wz=d.z+0.9+(wi%2)*0.55;
            var wg=fig118(wx,wz,w.color,true,null);wg.name="v129-golden-worker-"+w.id;
            sign2(wx,3.05,wz,w.name+" · "+w.age,2.2);});
          sign2(d.x,5.25,d.z-0.4,"🩺 Gesundheitscheck: Dr. Sara Lindner",5.2);
          pbox(d.x+3.65,0.85,d.z+0.75,0.85,1.7,0.55,0xf4f6f8,0.65,0.15);
          glowBox(d.x+3.65,1.25,d.z+1.05,0.55,0.12,0.05,0x2e9e6b,0.9);
          glowBox(d.x+3.65,1.25,d.z+1.06,0.12,0.55,0.05,0x2e9e6b,0.9);
          sign2(d.x+3.65,2.15,d.z+0.75,"🧼 Hygiene · بهداشت",2.8);}
      });
      /* v126 traffic-light poles at every intersection, axis phases */
      CITY_INTERSECTIONS.forEach(function(it){
        [["ew",-2.1,-2.1],["ns",2.1,2.1]].forEach(function(cfg){
          var lx=it.x+cfg[1],lz=it.z+cfg[2];
          pcyl(lx,1.7,lz,0.07,3.4,0x22262e);
          pbox(lx,3.55,lz,0.42,1.05,0.32,0x111318,0.8,0.1);
          var mats={};
          [["red",0xff2a2a,3.88],["yellow",0xffc400,3.55],
           ["green",0x2eff6a,3.22]].forEach(function(l){
            var mm=new T.MeshStandardMaterial({color:l[1],emissive:l[1],
              emissiveIntensity:0.1,roughness:0.4});
            var bulb=new T.Mesh(new T.SphereGeometry(0.13,12,10),mm);
            bulb.position.set(lx,l[2],lz+(cfg[0]==="ew"?0.19:-0.19));
            scene.add(bulb);mats[l[0]]=mm;});
          if(S.cityLife)S.cityLife.lights.push(
            {mats:mats,phase:it.phase,axis:cfg[0]});});});
      /* airport plane + harbor crane silhouettes */
      var plane=new T.Group();plane.position.set(88,1.2,25.5);plane.rotation.y=0.6;scene.add(plane);
      var fus=new T.Mesh(new T.CylinderGeometry(0.55,0.55,5.5,16),pbr(0xf4f6f8,0.5,0.3));
      fus.rotation.z=Math.PI/2;plane.add(fus);
      var wing=new T.Mesh(new T.BoxGeometry(1.4,0.08,4.6),pbr(0x2a5a9e,0.6,0.2));
      plane.add(wing);
      var tail=new T.Mesh(new T.BoxGeometry(0.9,1.1,0.08),pbr(0xc0392b,0.6,0.2));
      tail.position.set(-2.6,0.6,0);plane.add(tail);
      pcyl(82,2.6,-29,0.16,5.2,0xf2c14e); /* harbor crane */
      pbox(84,5.1,-29,4.6,0.22,0.3,0xf2c14e,0.7,0.2);
      pbox(86,3.6,-29,0.7,0.7,0.7,0x8a6a42,0.9,0); /* suspended crate */
      pcyl(86,4.5,-29,0.03,1.1,0x232830);
      /* ===== v131 Goldstadt services, people and places (3D) ===== */
      (function v127City(){
        var dyn={boats:[],planes:[],fireFlames:[]};
        if(S.cityLife)S.cityLife.v129=dyn;
        function person127(x,z,color,female,name){
          var g=fig118(x,z,color,female,null);g.name="v129-"+name;
          if(name)sign2(x,3.05,z,name,3.2);return g;
        }
        function tree127(x,z,s){
          pcyl(x,0.8,z,0.14,1.6,0x5a4632);
          var crown=new T.Mesh(new T.SphereGeometry(s||1.0,14,12),pbr(0x2e7d46,0.95,0));
          crown.position.set(x,2.0,z);crown.castShadow=true;scene.add(crown);return crown;
        }
        function car127(x,z,color,label,ry){
          var g=new T.Group();g.position.set(x,0,z);g.rotation.y=ry||0;scene.add(g);
          pbox(0,0.62,0,3.4,0.72,1.65,color,0.55,0.25,g);
          pbox(-0.15,1.12,0,1.75,0.62,1.45,0x9fd8f2,0.25,0.35,g);
          [[-1.15,-0.82],[1.15,-0.82],[-1.15,0.82],[1.15,0.82]].forEach(function(w){
            var wheel=new T.Mesh(new T.CylinderGeometry(0.36,0.36,0.20,16),pbr(0x14181d,0.9,0.2));
            wheel.rotation.x=Math.PI/2;wheel.position.set(w[0],0.36,w[1]);g.add(wheel);});
          if(label)sign2(x,2.15,z,label,3.2);
          return g;
        }
        /* Bank Sofia Klein */
        [-2.2,-0.75,0.75,2.2].forEach(function(off){pcyl(84+off,1.8,-4.9,0.18,3.6,0xe8e2d4);});
        pbox(86.8,1.0,-4.7,0.75,2.0,0.55,0x2a5a9e,0.6,0.25);
        glowBox(86.8,1.45,-4.4,0.5,0.55,0.05,0x7fc6e8,0.9);
        sign2(84,4.15,-4.7,"🏦 BANK · بانک · Sofia Klein",5.2);
        person127(82.6,-4.2,0x2a5a9e,true,"Sofia Klein · سوفیا کلاین");
        /* School + university */
        sign2(42.5,4.75,24.6,"🏫 SCHULE · مدرسه",4.6);
        person127(41.2,24.2,0xc94f7c,true,"Nora Yilmaz · مدیر مدرسه");
        [40.2,43.8].forEach(function(x,i){var kid=fig118(x,23.6,i?0x2e7d46:0xf2c14e,!!i,null);kid.scale.setScalar(0.72);});
        sign2(64,6.15,24.6,"🎓 UNIVERSITÄT · دانشگاه",6.2);
        person127(61.8,24.2,0x4a2e5a,true,"Prof. Priya Nair");
        [66.2,67.4].forEach(function(x,i){fig118(x,24.0,i?0x33526b:0x7a2e35,!!i,null);});
        /* Weekly market stalls */
        MARKET127.stalls.forEach(function(st,i){
          var x=56.5+(i%3)*3.4,z=14.7+Math.floor(i/3)*3.2;
          pbox(x,0.65,z,2.5,1.3,1.5,0x8a6a42,0.9,0);
          pbox(x,1.75,z,2.8,0.16,1.9,[0xc0392b,0x2e7d46,0xf2c14e][i%3],0.8,0);
          [-1.2,1.2].forEach(function(off){pcyl(x+off,1.0,z+0.8,0.05,2.0,0x5a4632);});
          glowBox(x,1.05,z+0.78,2.0,0.35,0.08,[0xffd166,0x7fc6e8,0xff8fab][i%3],0.45);
          sign2(x,2.45,z,st.icon+" "+st.de+" · "+st.fa,3.0);
          fig118(x+1.55,z+0.4,[0xc94f7c,0x2a6b6b,0x8a6a1a][i%3],true,null);
        });
        sign2(60,3.6,16.5,"🧺 WOCHENMARKT · بازار هفتگی",5.4);
        /* Park + amusement */
        pbox(52,0.04,16.5,11,0.08,8,0x3f8f57,0.95,0);
        tree127(47.5,13.5,1.1);tree127(56.5,13.5,1.0);tree127(47.5,19.5,0.9);tree127(56.5,19.5,1.15);
        var ferris=new T.Group();ferris.position.set(49.5,3.4,17.5);scene.add(ferris);
        var rim=new T.Mesh(new T.TorusGeometry(2.7,0.09,10,36),pbr(0xf2c14e,0.45,0.45));ferris.add(rim);
        for(var fi=0;fi<8;fi++){
          var ang=fi*Math.PI/4;
          var spoke=new T.Mesh(new T.CylinderGeometry(0.035,0.035,2.7,8),pbr(0xd8dde3,0.5,0.4));
          spoke.position.set(Math.cos(ang)*1.35,Math.sin(ang)*1.35,0);spoke.rotation.z=ang+Math.PI/2;ferris.add(spoke);
          var cab=new T.Mesh(new T.BoxGeometry(0.55,0.55,0.55),pbr([0xc0392b,0x2a5a9e,0x2e7d46,0xc94f7c][fi%4],0.7,0.1));
          cab.position.set(Math.cos(ang)*2.7,Math.sin(ang)*2.7,0);ferris.add(cab);
        }
        pcyl(48.4,1.7,17.5,0.09,3.4,0x5b6672);pcyl(50.6,1.7,17.5,0.09,3.4,0x5b6672);
        dyn.ferris=ferris;
        var carousel=new T.Group();carousel.position.set(54.8,0,18.2);scene.add(carousel);
        var cbase=new T.Mesh(new T.CylinderGeometry(1.7,1.8,0.25,24),pbr(0xc94f7c,0.8,0.05));cbase.position.y=0.15;carousel.add(cbase);
        var croof=new T.Mesh(new T.ConeGeometry(2.0,1.0,24),pbr(0xf2c14e,0.75,0.1));croof.position.y=2.75;carousel.add(croof);
        for(var ci2=0;ci2<6;ci2++){
          var ca=ci2*Math.PI/3;
          var horse=new T.Mesh(new T.BoxGeometry(0.65,0.45,0.32),pbr([0xffffff,0x8a6a42,0x2a5a9e][ci2%3],0.8,0));
          horse.position.set(Math.cos(ca)*1.25,0.85,Math.sin(ca)*1.25);carousel.add(horse);
        }
        dyn.carousel=carousel;
        sign2(52,5.4,16.5,"🎡 PARK & RUMMEL · پارک و شهربازی",6.0);
        /* Sea, harbor, boats and ships */
        pbox(84,0.02,-32.5,34,0.08,7,0x1d6fa5,0.35,0.15).name="v129-sea";
        for(var wave=0;wave<10;wave++)glowBox(70+wave*3.1,0.12,-31.2-(wave%3),1.7,0.05,0.18,0xbfe9ff,0.55);
        pbox(84,0.35,-28.6,32,0.7,1.4,0x8a929c,0.9,0);
        for(var bol=0;bol<9;bol++)pcyl(70+bol*3.5,0.85,-28.4,0.12,0.55,0x232830);
        pcyl(97,2.2,-29.5,0.55,4.4,0xffffff);pcyl(97,3.2,-29.5,0.57,0.7,0xc0392b);
        glowBox(97,4.75,-29.5,0.75,0.55,0.75,0xffe9a8,1.3);
        sign2(84,4.4,-28.2,"🌊 MEER & HAFEN · دریا و بندر",6.2);
        HARBOR127.boats.forEach(function(b,i){
          var g=new T.Group();g.position.set(b.x,0.25,b.z);scene.add(g);
          var hull=new T.Mesh(new T.BoxGeometry(b.type==="cargo"||b.type==="ferry"?4.6:2.6,0.65,1.25),
            pbr([0x8a6a42,0xffffff,0x2a5a9e,0xf4f6f8,0x33526b,0x2e7d46][i%6],0.7,0.15));
          hull.position.y=0.35;hull.castShadow=true;g.add(hull);
          var cabin=new T.Mesh(new T.BoxGeometry(1.1,0.85,0.95),pbr(0xffffff,0.7,0.05));
          cabin.position.set(-0.4,1.05,0);g.add(cabin);
          if(b.type==="sailboat"){
            var mast=new T.Mesh(new T.CylinderGeometry(0.04,0.04,2.8,8),pbr(0x5a4632,0.85,0));
            mast.position.y=1.8;g.add(mast);
            var sail=new T.Mesh(new T.ConeGeometry(0.85,2.2,3),pbr(0xffffff,0.85,0));
            sail.position.set(0.35,1.9,0);sail.scale.z=0.12;g.add(sail);
          }
          if(b.type==="cargo")[-1.4,0,1.4].forEach(function(off,j){
            var cont=new T.Mesh(new T.BoxGeometry(1.15,0.8,1.0),pbr([0xc0392b,0x2e7d46,0xf2c14e][j],0.75,0.1));
            cont.position.set(off,1.05,0);g.add(cont);});
          sign2(b.x,2.65,b.z,b.icon+" "+b.name+" · "+b.captain,3.4);
          dyn.boats.push({g:g,baseY:0.25,phase:i*1.3});
        });
        /* Airport runway, tower and flying planes */
        pbox(89,0.05,24.2,15,0.1,3.2,0x2c2f33,0.95,0).name="v129-runway";
        for(var rw=0;rw<7;rw++)pbox(83+rw*2,0.12,24.2,1.1,0.03,0.22,0xffffff,0.8,0);
        for(var rl=0;rl<8;rl++){glowBox(82.5+rl*1.9,0.18,22.55,0.18,0.18,0.18,0xffe9a8,1.1);
          glowBox(82.5+rl*1.9,0.18,25.85,0.18,0.18,0.18,0xffe9a8,1.1);}
        sign2(89,1.15,21.9,"✈️ STARTBAHN 09/27 · باند پرواز",5.4);
        pcyl(82,2.6,20.5,0.55,5.2,0xdfe6ec);pbox(82,5.45,20.5,1.7,0.9,1.7,0x7fc6e8,0.35,0.25);
        sign2(86,4.2,20.8,"✈️ FLUGHAFEN · فرودگاه",5.2);
        AIRPORT127.planes.forEach(function(pl){
          var g=new T.Group();scene.add(g);
          var fus=new T.Mesh(new T.CylinderGeometry(0.42,0.42,4.6,16),pbr(pl.color,0.45,0.3));
          fus.rotation.z=Math.PI/2;g.add(fus);
          var wing=new T.Mesh(new T.BoxGeometry(1.0,0.07,3.8),pbr(0x2a5a9e,0.6,0.2));g.add(wing);
          var tail=new T.Mesh(new T.BoxGeometry(0.75,0.95,0.08),pbr(0xc0392b,0.6,0.2));
          tail.position.set(-2.15,0.5,0);g.add(tail);
          dyn.planes.push({g:g,plane:pl});
        });
        /* Army barracks, General Markus Wolf and soldiers */
        sign2(34,4.45,-8.6,"🪖 KASERNE · پادگان",4.8);
        person127(31.8,-8.2,0x2e4a2e,false,"General Markus Wolf · ژنرال مارکوس ولف");
        ARMY127.soldiers.slice(1,8).forEach(function(sold,i){
          var g=fig118(33.2+i*0.95,-7.4,0x3d5a3d,!!sold.female,0x2e4a2e);
          g.name="v129-soldier-"+sold.name;
          if(i<4)sign2(33.2+i*0.95,3.0,-7.4,sold.rankDe+" "+sold.name,2.8);
        });
        car127(38.5,-6.8,0x3d5a3d,"Logistik · لجستیک ارتش",0);
        /* Refugee home families */
        sign2(40,5.0,21.2,"🏠 WILLKOMMEN · خوش‌آمدید",5.0);
        person127(38.2,21.0,0x2a6b6b,true,"Maryam Ahmadi · مریم احمدی");
        REFUGEE_HOME127.families.forEach(function(f,i){
          var x=39.2+(i%3)*1.35,z=20.0+Math.floor(i/3)*1.15;
          fig118(x,z,[0xc94f7c,0x33526b,0x2e7d46,0x8a6a1a][i%4],i%2===0,null);
          var kid=fig118(x+0.55,z+0.35,0xf2c14e,i%2!==0,null);kid.scale.setScalar(0.68);
        });
        pbox(42.8,0.45,19.2,1.8,0.12,0.55,0xc0392b,0.8,0); /* playground slide */
        /* Yellow taxis Murat Ali Piotr */
        TAXI127.drivers.forEach(function(d,i){
          car127(71.8+i*2.6,23.2,0xf2c14e,"🚕 "+d.car+" · "+d.name,0);
          person127(71.8+i*2.6,24.6,0x232830,false,d.name+" · "+d.fa);
        });
        sign2(74,4.3,24.8,"🚕 GELBE TAXIS · تاکسی‌های زرد",5.4);
        /* Restaurant Matteo Rossi */
        sign2(74,3.7,-19.2,"🍝 Matteo Rossi · رستوران",4.8);
        person127(72.6,-18.8,0xffffff,false,"Matteo Rossi · ماتئو روسی");
        [74.8,76.2].forEach(function(x){pcyl(x,0.45,-18.8,0.55,0.9,0xffffff);pcyl(x,0.95,-18.8,0.72,0.08,0xc0392b);});
        /* Municipal cleaning depot, bins, workers, animated sweeper */
        sign2(58,3.4,10,"🧹 STADTREINIGUNG · نظافت شهری",5.6);
        [0x2a5a9e,0x2e7d46,0xf2c14e,0x8a5a2a,0x8a929c].forEach(function(c,i){
          pbox(55.8+i*1.05,0.65,11.4,0.78,1.3,0.78,c,0.8,0.05);});
        CLEANING127.workers.slice(0,4).forEach(function(w,i){
          fig118(56.4+i*1.25,9.0,0xe67e22,!!w.female,0xe67e22);});
        var cleanTruck=new T.Group();scene.add(cleanTruck);
        pbox(0,0.75,0,3.6,1.25,1.8,0xe67e22,0.65,0.15,cleanTruck);
        pbox(1.15,1.45,0,1.15,0.75,1.55,0x9fd8f2,0.3,0.3,cleanTruck);
        [[-1.25,-0.9],[1.25,-0.9],[-1.25,0.9],[1.25,0.9]].forEach(function(w){
          var wheel=new T.Mesh(new T.CylinderGeometry(0.38,0.38,0.22,16),pbr(0x14181d,0.9,0.2));
          wheel.rotation.x=Math.PI/2;wheel.position.set(w[0],0.38,w[1]);cleanTruck.add(wheel);});
        var brush=new T.Mesh(new T.CylinderGeometry(0.55,0.55,0.35,18),pbr(0xf2c14e,0.9,0));
        brush.position.set(1.9,0.35,0);cleanTruck.add(brush);
        dyn.cleanTruck=cleanTruck;dyn.cleanBrush=brush;
        /* Stadium and Goldstadt FC */
        pbox(92,0.06,21,8.6,0.12,5.6,0x2e9e57,0.95,0).name="v129-stadium-pitch";
        pbox(92,0.14,21,0.14,0.03,5.2,0xffffff,0.8,0);
        var circle=new T.Mesh(new T.TorusGeometry(1.05,0.035,8,36),pbr(0xffffff,0.8,0));
        circle.rotation.x=Math.PI/2;circle.position.set(92,0.16,21);scene.add(circle);
        [-4.1,4.1].forEach(function(off){
          pbox(92+off,0.75,21,0.12,1.5,2.4,0xffffff,0.7,0.2);
          pbox(92+off,1.5,21,0.12,0.12,2.4,0xffffff,0.7,0.2);});
        for(var stand=0;stand<4;stand++){
          pbox(92,0.55+stand*0.55,17.6-stand*0.35,9.4,0.5,0.7,stand%2?0x14181d:0xc9a227,0.85,0.05);
          pbox(92,0.55+stand*0.55,24.4+stand*0.35,9.4,0.5,0.7,stand%2?0xc9a227:0x14181d,0.85,0.05);
        }
        [[87.8,17.2],[96.2,17.2],[87.8,24.8],[96.2,24.8]].forEach(function(f){
          pcyl(f[0],2.6,f[1],0.09,5.2,0x5b6672);glowBox(f[0],5.35,f[1],0.85,0.45,0.25,0xfff2b0,1.25);});
        sign2(92,6.3,17.4,"🏟️ GOLDSTADT FC · ورزشگاه",6.0);
        STADIUM127.club.players.slice(0,11).forEach(function(pl,i){
          var x=89.2+(i%6)*1.05,z=19.6+Math.floor(i/6)*2.7;
          var g=fig118(x,z,i%2?0x14181d:0xc9a227,false,null);g.scale.setScalar(0.92);
          if(pl.number===9)sign2(x,3.0,z,"⚽ 9 Rayan Rashidi · کاپیتان",3.4);
        });
        /* Fire station truck and six firefighters */
        sign2(34,4.2,-1.6,"🚒 FEUERWACHE · آتش‌نشانی",5.2);
        var fireTruck=car127(36.8,-0.4,0xc0392b,"🚒 HLF 20 · Florian Goldstadt 1/46/1",0);
        pbox(0,1.55,0,2.5,0.18,0.45,0xd8dde3,0.45,0.5,fireTruck);
        glowBox(36.8,2.25,-0.4,0.9,0.22,0.5,0x2255ff,1.5);
        FIRE_STATION127.crew.forEach(function(c,i){
          var g=fig118(32.2+i*0.95,0.7,0x2b2b2b,!!c.female,0xf2c14e);
          g.name="v129-firefighter-"+c.id;
          if(i<3)sign2(32.2+i*0.95,3.05,0.7,"🧑‍🚒 "+c.name,2.8);
        });
        /* Dynamic random fire: flames, smoke, truck, crew, hose */
        var fireGroup=new T.Group();fireGroup.visible=false;scene.add(fireGroup);dyn.fireGroup=fireGroup;
        for(var fl=0;fl<7;fl++){
          var flame=new T.Mesh(new T.ConeGeometry(0.42,1.55,10),
            new T.MeshStandardMaterial({color:fl%2?0xff7b00:0xff2a00,emissive:fl%2?0xff7b00:0xff2a00,emissiveIntensity:1.5,roughness:0.5}));
          flame.position.set((fl%3-1)*0.65,1.0+Math.floor(fl/3)*0.55,(fl%2)*0.5-0.25);
          fireGroup.add(flame);dyn.fireFlames.push(flame);
          var smoke=new T.Mesh(new T.SphereGeometry(0.55,12,10),
            new T.MeshStandardMaterial({color:0x555b63,transparent:true,opacity:0.62,roughness:1}));
          smoke.position.set((fl%3-1)*0.55,2.5+fl*0.28,0);fireGroup.add(smoke);
        }
        var fireCar=new T.Group();fireCar.position.set(3.2,0,1.8);fireGroup.add(fireCar);
        pbox(0,0.7,0,3.6,1.15,1.7,0xc0392b,0.6,0.2,fireCar);
        pbox(0,1.55,0,2.4,0.16,0.4,0xd8dde3,0.45,0.5,fireCar);
        for(var fc=0;fc<4;fc++){
          var ffig=new T.Group();ffig.position.set(1.7+fc*0.65,0,0.9);fireGroup.add(ffig);
          var fbody=new T.Mesh(new T.CylinderGeometry(0.24,0.30,0.95,12),pbr(0x2b2b2b,0.9,0));
          fbody.position.y=0.95;ffig.add(fbody);
          var fhead=new T.Mesh(new T.SphereGeometry(0.27,14,12),pbr(0xe0ac7e,0.75,0));
          fhead.position.y=1.72;ffig.add(fhead);
          var helmet=new T.Mesh(new T.CylinderGeometry(0.34,0.38,0.20,14),pbr(0xf2c14e,0.65,0.15));
          helmet.position.y=1.98;ffig.add(helmet);
        }
        var hose=new T.Mesh(new T.CylinderGeometry(0.055,0.055,3.4,10),pbr(0x7fc6e8,0.45,0.1));
        hose.rotation.z=Math.PI/2.5;hose.position.set(1.35,0.85,0.55);fireGroup.add(hose);
        /* Court and police named people */
        person127(200,-2.0,0x14181d,true,"Claudia Berger · دادستان");
        person127(210,-2.0,0x2e333b,false,"Julian Krüger · وکیل");
        person127(205,-3.2,0x14181d,false,"Thomas Reiner · قاضی");
        person127(186.5,-3.6,0x1246c8,true,"Lena Meyer · رئیس پلیس");
        sign2(188,3.3,3.5,"⚠️ Extremismus-Meldestelle · گزارش افراط‌گرایی",5.2);
        /* Hospital Elias and nurses */
        person127(50.4,-18.8,0xffffff,false,"Dr. Elias Hartmann");
        HOSPITAL_STAFF127.nurses.forEach(function(n,i){
          person127(53.8+i*1.25,-18.8,0x7fc6e8,true,n.name);});
        /* Rathaus Mayor Rayan Rashidi and election poster */
        person127(65,16.0,0x14181d,false,"Rayan Rashidi · شهردار موقت");
        sign2(62.8,3.5,16.8,"🗳️ WAHL · انتخابات شهرداری",4.6);
        sign2(67.2,3.5,16.8,"🏛️ STADTKASSE 19% · صندوق شهر",4.8);
        /* Mafia Don Vito warehouse investigation scene */
        pbox(70,1.7,11.6,6.4,3.4,3.2,0x4a4038,0.92,0.02);
        pbox(70,3.6,11.6,6.8,0.45,3.6,0x2b241e,0.9,0.02);
        sign2(70,4.45,10.1,"🕵️ Don Vito · پرونده پلیس",4.8);
        person127(68.6,9.4,0x14181d,false,"Don Vito Moretti · دون ویتو");
        MAFIA127.members.slice(1,7).forEach(function(m,i){
          var g=fig118(69.6+i*0.85,9.0,0x232830,false,null);g.name="v129-mafia-"+m.id;});
        /* Cemetery, chapel, graves, funeral */
        pbox(34,0.04,27.8,9,0.08,6.4,0x5f8f6a,0.95,0);
        pbox(31.2,1.45,29.2,3.4,2.9,2.8,0xe8e0d0,0.9,0.02);
        pbox(31.2,3.15,29.2,3.8,0.5,3.2,0x6b2f2f,0.85,0.05);
        glowBox(31.2,3.85,29.2,0.10,0.75,0.10,0xf5d76e,1.1);
        glowBox(31.2,3.95,29.2,0.48,0.10,0.10,0xf5d76e,1.1);
        sign2(34,4.3,24.7,"🕊️ FRIEDHOF · گورستان",5.0);
        CEMETERY127.graves.forEach(function(gr,i){
          var x=34.6+(i%4)*1.45,z=26.4+Math.floor(i/4)*2.0;
          pbox(x,0.55,z,0.72,1.1,0.18,0xb9c4cc,0.85,0.05);
          glowBox(x,0.18,z+0.45,0.55,0.18,0.35,i%2?0xff8fab:0xffd166,0.55);
          if(i<4)sign2(x,1.65,z,"🪦 "+gr.name,2.5);
        });
        pbox(35.8,0.55,25.5,2.15,0.55,0.85,0x4a2e1a,0.85,0.05); /* coffin */
        glowBox(35.8,0.92,25.5,1.5,0.16,0.55,0xff8fab,0.65); /* flowers */
        person127(34.4,25.2,0x14141a,false,"Father Matthias · پدر ماتیاس");
        [36.9,37.7].forEach(function(x,i){fig118(x,25.2,i?0x2e333b:0x4a2e5a,!!i,null);});
        tree127(30.2,25.6,1.0);tree127(38.2,29.8,1.1);
        /* Mosque dome, minaret, Imam Karimi */
        pbox(53,1.65,28.6,6.8,3.3,4.2,0xf3ead8,0.9,0.02);
        var dome=new T.Mesh(new T.SphereGeometry(2.15,24,14,0,Math.PI*2,0,Math.PI/2),pbr(0x2a9e8f,0.55,0.25));
        dome.position.set(53,3.3,28.6);dome.castShadow=true;scene.add(dome);
        glowBox(53,5.75,28.6,0.10,0.75,0.10,0xf5d76e,1.2);
        pcyl(57.1,3.4,28.6,0.42,6.8,0xf3ead8);
        var minaretTop=new T.Mesh(new T.ConeGeometry(0.72,1.5,16),pbr(0x2a9e8f,0.6,0.2));
        minaretTop.position.set(57.1,7.55,28.6);scene.add(minaretTop);
        [-2.0,0,2.0].forEach(function(off){glowBox(53+off,1.9,26.45,0.85,1.7,0.08,0x7fc6e8,0.75);});
        sign2(53,4.65,26.35,"🕌 MOSCHEE · مسجد شهر طلا",5.6);
        person127(51.8,25.6,0xffffff,false,"Imam Karimi · امام کریمی");
        /* Cinema and disco */
        sign2(68,4.4,-19.7,"🎬 KINO · سینما · Lena",5.0);
        person127(66.8,-19.2,0xc94f7c,true,"Lena · سینما");
        sign2(80,4.4,-19.7,"🪩 DISCO · دیسکو · Deniz",5.0);
        person127(78.8,-19.2,0x14181d,false,"Deniz · درْبان دیسکو");
        glowBox(80,2.6,-19.5,2.8,0.35,0.12,0xff4d6d,1.25);
        /* Jobcenter, library, museum, post, mechanic, shops */
        sign2(58,4.2,-19.1,"💼 JOBCENTER · جاب‌سنتر",5.2);
        person127(56.8,-18.8,0x33526b,true,"Frau Schmidt · جاب‌سنتر");
        sign2(44,4.2,-19.1,"📚 BIBLIOTHEK · کتابخانه",5.2);
        person127(42.9,-18.8,0x2e7d46,true,"Greta · کتابدار");
        [43.2,44.0,44.8].forEach(function(x,i){pbox(x,1.05,-20.2,0.55,2.1,0.35,[0xc0392b,0x2a5a9e,0xf2c14e][i],0.85,0);});
        sign2(92,4.6,-11.7,"🏛️ MUSEUM · موزه",4.8);
        person127(90.9,-11.4,0x8a6a1a,true,"Dr. Lena Weber · موزه");
        pbox(93.2,0.85,-11.6,0.9,1.7,0.9,0xc9a227,0.45,0.55);
        sign2(70,4.0,24.5,"📮 POST · اداره پست",4.8);
        person127(68.9,24.4,0xf2c14e,false,"Herr Becker · پست");
        pbox(71.2,0.75,24.5,0.75,1.5,0.65,0xf2c14e,0.75,0.1);
        sign2(44,4.2,-10.7,"🔧 WERKSTATT · تعمیرگاه",5.2);
        person127(42.8,-10.4,0x33526b,false,"Meister Hassan · استاد حسن");
        car127(45.6,-9.8,0x2a5a9e,"🔧 Reparatur · تعمیر",0);
        sign2(92,4.4,-3.7,"🚗 AUTOHAUS · فروشگاه ماشین",5.4);
        car127(90.8,-2.8,0xc0392b,"🚗 Familienauto",0);
        car127(93.4,-2.8,0x2a9e8f,"⚡ Elektroauto",0);
        sign2(47,3.9,16.2,"🚲 FAHRRADLADEN · دوچرخه",5.2);
        person127(46.0,15.9,0x2a6b6b,true,"Mia · دوچرخه");
        [47.4,48.3].forEach(function(x,i){
          var wheel1=new T.Mesh(new T.TorusGeometry(0.38,0.045,8,22),pbr(0x14181d,0.8,0.2));
          wheel1.position.set(x-0.45,0.42,15.9);scene.add(wheel1);
          var wheel2=wheel1.clone();wheel2.position.x=x+0.45;scene.add(wheel2);
          pbox(x,0.78,15.9,0.95,0.09,0.09,i?0x2a9e8f:0xc0392b,0.65,0.2);
        });
      })();
    })();
    cityColliders().forEach(function(c){colliders.push(c);});
    /* ---- wardrobe & equipment clearly visible in the house ---- */
    (function wardrobeEquipment(){
      scene=apartmentScene; /* wardrobe/equipment/exit arrows: ApartmentScene */
      /* open wardrobe on west wall: frame, hanging uniforms, shelves */
      pbox(-6.55,1.35,1.8,0.55,2.7,3.4,0x4a3826,0.75,0.05);
      glowBox(-6.24,2.62,1.8,0.06,0.1,3.2,0xf5d76e,0.9);
      var uniforms=[0x2f4d7d,0x1c1c22,0x2f4d7d,0x3d2c14,0x2f4d7d];
      uniforms.forEach(function(c,i){
        var z=0.75+i*0.52;
        pbox(-6.28,1.72,z,0.16,1.15,0.42,c,0.9,0);          /* hanging jacket */
        pbox(-6.28,2.34,z,0.05,0.1,0.3,0xc9a227,0.4,0.5);   /* hanger */
        pbox(-6.28,1.05,z,0.15,0.28,0.4,0x243d66,0.9,0);    /* trousers/skirt */
      });
      /* equipment shelf: vest, radio, handcuffs, torch, first aid, boots */
      pbox(-6.3,0.42,1.8,0.5,0.08,3.0,0x6b4a2f,0.8,0);
      pbox(-6.3,0.72,0.85,0.34,0.52,0.5,0x243d66,0.85,0);     /* vest */
      pbox(-6.3,0.62,1.45,0.2,0.32,0.14,0x111318,0.5,0.3);   /* radio */
      glowBox(-6.18,0.72,1.45,0.04,0.07,0.07,0x2eff6a,1.2);
      var cuff=new T.Mesh(new T.TorusGeometry(0.11,0.025,8,20),pbr(0xd8dde3,0.25,0.8));
      cuff.position.set(-6.18,0.62,1.85);cuff.rotation.y=Math.PI/2;scene.add(cuff);
      pcyl(-6.3,0.6,2.25,0.05,0.3,0x22262e);                  /* torch */
      pbox(-6.3,0.65,2.7,0.36,0.42,0.3,0xffffff,0.6,0.05);  /* first aid */
      glowBox(-6.1,0.65,2.7,0.04,0.3,0.1,0xff2a2a,0.9);
      glowBox(-6.1,0.65,2.7,0.04,0.1,0.3,0xff2a2a,0.9);
      [-0.16,0.16].forEach(function(dz){
        pbox(-6.25,0.22,0.85+dz,0.55,0.44,0.24,0x1c1c22,0.7,0.1); /* boots */
        pbox(-6.05,0.1,0.85+dz,0.8,0.2,0.26,0x111318,0.7,0.1);});
      /* v107 wardrobe label from apartment registry */
      /* ---- exit to city clearly marked: glowing frame, sign, floor arrows ---- */
      /* v107 exit frame/sign owned by apartment-exit-v107.js; arrows stay */
      for(var ai=0;ai<4;ai++){
        var az=2.2+ai*1.05;
        var arrow=pbox(0,0.07,az,0.55,0.03,0.55,0x2eff6a,0.6,0);
        arrow.rotation.y=Math.PI/4;arrow.material=new T.MeshStandardMaterial({
          color:0x2eff6a,emissive:0x2eff6a,emissiveIntensity:0.65,roughness:0.6});
      }
      var exitLight=new T.PointLight(0x7dffb0,0.9,7,1.6);
      exitLight.position.set(APT107.exit.x,2.4,APT107.exit.interact.z);scene.add(exitLight);
      scene=cityScene; /* rain/citizens/traffic: CityScene */
    })();
    /* rain points following the player */
    try{
      var N=S.safe3d?350:900,pos=new Float32Array(N*3);
      for(var ri=0;ri<N;ri++){pos[ri*3]=(Math.random()-0.5)*36;
        pos[ri*3+1]=Math.random()*14;pos[ri*3+2]=(Math.random()-0.5)*36;}
      var rg=new T.BufferGeometry();
      rg.setAttribute("position",new T.BufferAttribute(pos,3));
      S.rain=new T.Points(rg,new T.PointsMaterial({color:0xbcd8ff,size:0.09,
        transparent:true,opacity:0.75}));
      S.rain.visible=false;S.rain.frustumCulled=false;scene.add(S.rain);
    }catch(e){S.rain=null;}
    /* ---- replace old citizens/cars with intelligent roster + traffic ---- */
    if(S.cityLife){
      var L=S.cityLife;
      L.cars.forEach(function(c){c.g.visible=false;});
      L.citizens.forEach(function(c){c.g.visible=false;});
      L.cars=[];L.citizens=[];
      var skins=[0xf2c9a4,0xe0ac7e,0xc98e64,0xa06a42,0x8a5a3a];
      var clothes=[0x7a2e35,0x274156,0x2e5a44,0x8a6a1a,0x4a2e5a,0x5a6b7d,0x9e5a2a,0x33526b,0x6b3a4a,0x2a6b6b];
      var roster=S.safe3d?CITIZEN_ROSTER.slice(0,24):CITIZEN_ROSTER; /* v126 safe mode 24 of 48 */
      roster.forEach(function(idn,i){
        var spawn125=citizenSpawn125(i); /* v126 spread along routes */
        var route=spawn125.route;
        var wp=[spawn125.x,spawn125.z];
        var female=citizenIsFemale125(idn.id);
        var g,armL,armR,legL,legR,char113=null;
        if(CharactersV113){ /* v113 stylized citizen, deterministic variety */
          var variant113=CharactersV113.citizenVariant(idn.id,
            female?"female":"male");
          char113=CharactersV113.buildCharacter113(T,mat,
            female?"citizen-female":"citizen-male",{variant:variant113,
            expression:i%3===0?"happy":"neutral"});
          g=char113.g;g.scale.setScalar(1.01*variant113.height); /* v118 citizens +17% */
          armL=char113.armL;armR=char113.armR;
          legL=char113.legL;legR=char113.legR;
        }else{ /* v107 primitive fallback */
          g=new T.Group();
          var col=clothes[i%clothes.length];
          var torso=new T.Mesh(new T.CylinderGeometry(0.20,0.24,0.78,14),pbr(col,0.88,0));
          torso.position.y=1.08;torso.castShadow=true;g.add(torso);
          var head=new T.Mesh(new T.SphereGeometry(0.21,16,12),pbr(skins[i%skins.length],0.65,0));
          head.position.y=1.74;head.castShadow=true;g.add(head);
          function limb(x,y,len,c2){
            var piv=new T.Group();piv.position.set(x,y,0);g.add(piv);
            var m=new T.Mesh(new T.CylinderGeometry(0.065,0.055,len,10),pbr(c2,0.88,0));
            m.position.y=-len/2;m.castShadow=true;piv.add(m);return piv;}
          armL=limb(-0.30,1.40,0.62,col);armR=limb(0.30,1.40,0.62,col);
          legL=limb(-0.13,0.70,0.70,0x2a2f36);legR=limb(0.13,0.70,0.70,0x2a2f36);
        }
        g.position.set(wp[0],0,wp[1]);scene.add(g);
        var label=null;
        try{var cv=document.createElement("canvas");cv.width=256;cv.height=56;
          var cc=cv.getContext("2d");cc.fillStyle="rgba(8,12,18,.78)";
          cc.beginPath();cc.roundRect?cc.roundRect(4,4,248,48,14):cc.rect(4,4,248,48);cc.fill();
          cc.fillStyle="#fff";cc.font="bold 26px Arial";cc.textAlign="center";
          cc.fillText(idn.name+" · "+idn.fa,128,38);
          var tx=new T.CanvasTexture(cv);tx.encoding=T.sRGBEncoding;
          label=new T.Sprite(new T.SpriteMaterial({map:tx,transparent:true,depthWrite:false}));
          label.scale.set(1.15,0.25,1);label.position.y=2.25;label.visible=false;g.add(label);}catch(e){}
        L.citizens.push({g:g,x:wp[0],z:wp[1],identity:idn,state:"walking",
          route:route,wpi:spawn125.wpi,seed:i,speed:1.05+(i%3)*0.22,phase:i*1.3,
          heading:0,pauseT:0,armL:armL,armR:armR,legL:legL,legR:legR,label:label,
          stunT:0,walk:true,dir:1,baseYaw:0,routineKey:"",lodTick:i%6,
          char113:char113});
      });
      /* v126 children in 3D: small figures following a parent, age-sized */
      L.childRoot=new T.Group();scene.add(L.childRoot);L.children126=[];
      S.rebuildChildren126=function(){
        if(!L.childRoot)return;
        while(L.childRoot.children.length)
          L.childRoot.remove(L.childRoot.children[0]);
        L.children126=[];
        var famState=ensureFamilies126();
        var allKids=[];
        famState.families.forEach(function(f){f.children.forEach(function(k){
          allKids.push(k);});});
        allKids.slice(0,S.safe3d?18:36).forEach(function(kid,ki){
          var age=childAge126(famState,kid),g,armL=null,armR=null,legL=null,legR=null;
          if(CharactersV113){
            var variant=CharactersV113.citizenVariant(kid.id,
              kid.female?"female":"male");
            var built=CharactersV113.buildCharacter113(T,mat,
              kid.female?"citizen-female":"citizen-male",
              {variant:variant,expression:"happy"});
            g=built.g;armL=built.armL;armR=built.armR;
            legL=built.legL;legR=built.legR;
          }else{
            g=new T.Group();
            var body=new T.Mesh(new T.CylinderGeometry(0.18,0.22,0.7,12),
              pbr(kid.female?0xc94f7c:0x2e7d46,0.9,0));
            body.position.y=0.95;g.add(body);
            var head=new T.Mesh(new T.SphereGeometry(0.24,14,12),
              pbr(0xe0ac7e,0.7,0));
            head.position.y=1.55;g.add(head);}
          g.scale.setScalar(childScale126(age)*1.35);
          try{var cv=document.createElement("canvas");cv.width=256;cv.height=56;
            var cc=cv.getContext("2d");cc.fillStyle="rgba(8,12,18,.78)";
            cc.beginPath();cc.roundRect?cc.roundRect(4,4,248,48,14):
              cc.rect(4,4,248,48);cc.fill();
            cc.fillStyle="#ffd9a0";cc.font="bold 25px Arial";
            cc.textAlign="center";
            cc.fillText(kid.name+" · "+kid.fa+" · "+Math.floor(age),128,38);
            var tx=new T.CanvasTexture(cv);tx.encoding=T.sRGBEncoding;
            var label=new T.Sprite(new T.SpriteMaterial(
              {map:tx,transparent:true,depthWrite:false}));
            label.scale.set(1.05,0.23,1);label.position.y=2.3;
            label.visible=false;g.add(label);
            g.userData.label126=label;}catch(e){}
          L.childRoot.add(g);
          L.children126.push({g:g,child:kid,parentId:kid.parents[ki%2],
            offset:0.85+(ki%3)*0.55,phase:ki*1.7,armL:armL,armR:armR,
            legL:legL,legR:legR,x:0,z:0,heading:0});});};
      S.rebuildChildren126();
      var carTypes=[
        {type:"car",color:0xb03030},{type:"car",color:0x2a5a9e},
        {type:"taxi",color:0xf2c14e},{type:"car",color:0xd8d8d8},
        {type:"ambulance",color:0xffffff},{type:"car",color:0x2e7d46},
        {type:"fire",color:0xb03030},{type:"police",color:0x2f4d7d}];
      carTypes.forEach(function(ct,i){
        var route=TRAFFIC_ROUTES[i%TRAFFIC_ROUTES.length];
        var wp=route[i%route.length];
        var g=new T.Group();g.position.set(wp[0],0,wp[1]);scene.add(g);
        var big=ct.type==="fire"||ct.type==="ambulance";
        var wheels=realCar111(g,big?4.8:4.0,big?2.0:1.78,ct.color,
          {big:big,type:ct.type,hub:ct.type==="police"?0xd9a441:0xd8dde3});
        if(ct.type==="taxi"){var ts=new T.Mesh(new T.BoxGeometry(0.85,0.28,0.4),new T.MeshStandardMaterial({color:0x111318,emissive:0xf2c14e,emissiveIntensity:0.7,roughness:0.5}));ts.position.set(-0.18,1.62,0);g.add(ts);}
        if(ct.type==="police")pbox(0,0.70,0,3.5,0.13,1.82,0xd9a441,0.4,0.3,g);
        var beacon=null;
        if(ct.type==="ambulance"||ct.type==="fire"||ct.type==="police"){
          beacon=new T.MeshStandardMaterial({color:0x2255ff,emissive:0x2255ff,emissiveIntensity:1.4,roughness:0.4});
          var bb=new T.Mesh(new T.BoxGeometry(0.9,0.2,0.5),beacon);
          bb.position.set(big?-0.4:-0.18,big?1.62:1.58,0);g.add(bb);}
        L.cars.push({g:g,x:wp[0],z:wp[1],route:route,wpi:(i+1)%route.length,
          speed:0,cruise:4.2+(i%3)*0.7,heading:0,wheels:wheels,type:ct.type,beacon:beacon});
      });
    }
    try{loadGlbCharacters(scene);}catch(e){/* procedural fallback stays */}
    /* v115 building GLB manager: nearest-first LOD loading with a
       hard budget, far unload/dispose and procedural fallback. All
       registry entries are planned/unverified today, so update() is a
       no-fetch audit/LOD pass and the procedural city stays visible. */
    try{
      if(BuildingsV115){
        S.buildingGlb=BuildingsV115.createBuildingManager({
          THREE:T,scene:cityScene,buildings:CITY_BUILDINGS,
          registry:BUILDING_GLB_REGISTRY,
          loader:BuildingsV115.createBuildingLoader({THREE:T}),
          maxLoaded:S.safe3d?5:8,maxConcurrent:2,
          thresholds:{high:28,medium:55,low:95}});
        S.buildingGlbAudit=S.buildingGlb.audit();
        S.buildingGlb.update(S.p,{keepEnterable:true});
      }
    }catch(e){S.buildingGlb=null;/* procedural buildings stay */}
  })();

  /* colliders split by scene (apartment x<20; city/academy/prison x>=20)
     so the inactive environment is never collision-checked. */
  S.collidersByScene={apartment:[],city:[]};
  colliders.forEach(function(c){
    var cx=(c.minX+c.maxX)/2;
    S.collidersByScene[cx<20?"apartment":"city"].push(c);
  });
  S.camera=camera;S.pr=pr;S.frameMs=16;
  S.scene=null;activateScene(S.p.zone); /* sets S.scene + active colliders/lights */
  function debugMarker(parent,label,color){
    try{
      var ring=new T.Mesh(new T.RingGeometry(0.34,0.46,36),
        new T.MeshBasicMaterial({color:color,side:T.DoubleSide,depthTest:false,transparent:true,opacity:0.95}));
      ring.rotation.x=-Math.PI/2;ring.position.y=0.03;ring.renderOrder=998;parent.add(ring);
      var cv=document.createElement("canvas");cv.width=512;cv.height=112;
      var c=cv.getContext("2d");c.fillStyle="rgba(8,12,18,.88)";
      c.beginPath();c.roundRect(6,6,500,100,48);c.fill();
      c.strokeStyle="#c9a227";c.lineWidth=6;c.stroke();
      c.fillStyle="#f5d76e";c.font="bold 52px sans-serif";c.textAlign="center";c.textBaseline="middle";
      c.fillText(label,256,58);
      var tex=new T.CanvasTexture(cv);tex.encoding=T.sRGBEncoding;
      var sp=new T.Sprite(new T.SpriteMaterial({map:tex,depthTest:false,transparent:true}));
      sp.scale.set(1.25,0.27,1);sp.position.y=2.18;sp.renderOrder=999;parent.add(sp);
    }catch(e){}
  }
  /* v112 equipment renderer: each equipped registry item is built
     procedurally and attached to its attach point joint, so it moves
     with walk/run/sit animation. Partner wears the same set (uniform
     torso/head kept feminine: cap + vest + belt + patch + boots). */
  function renderEquipment112(ch,isPartner){
    var api=equipmentApi();if(!api||!S.equipment||!ch)return;
    function bx(parent,x,y,z,w,h,d,c){var m=box(x,y,z,w,h,d,c,parent);m.name="v112-equipment";return m;}
    function cy(parent,x,y,z,r,h,c){var m=cyl(x,y,z,r,h,c,parent);m.name="v112-equipment";return m;}
    function sp(parent,x,y,z,r,c,sy){var m=new T.Mesh(new T.SphereGeometry(r,16,12),mat(c));
      m.position.set(x,y,z);if(sy)m.scale.y=sy;m.castShadow=true;m.frustumCulled=false;
      m.name="v112-equipment";parent.add(m);return m;}
    api.equippedItems(S.equipment).forEach(function(e){
      var it=e.item,col=it.color,acc=it.accent;
      if(isPartner&&["torso","back","hands","legs","wrist"].indexOf(e.slot)>=0)return;
      switch(it.kind){
      case "cap":
        cy(ch.headG,0,0.30,0,0.145,0.13,col);
        cy(ch.headG,0,0.245,0,0.148,0.035,acc);
        bx(ch.headG,0,0.235,0.17,0.20,0.025,0.14,0x11151a);
        sp(ch.headG,0,0.32,0.135,0.04,acc);break;
      case "helmet":
        sp(ch.headG,0,0.24,0,0.165,col,0.82);
        cy(ch.headG,0,0.20,0,0.185,0.035,col);
        bx(ch.headG,0,0.30,0,0.05,0.10,0.30,acc);break;
      case "headset":
        try{var band=new T.Mesh(new T.TorusGeometry(0.145,0.018,8,28),mat(col));
          band.position.set(0,0.24,0);band.name="v112-equipment";ch.headG.add(band);}catch(err){}
        [-1,1].forEach(function(sd){cy(ch.headG,0.145*sd,0.17,0,0.055,0.045,col).rotation.z=Math.PI/2;});
        bx(ch.headG,0.10,0.05,0.10,0.03,0.03,0.14,col);
        sp(ch.headG,0.06,0.04,0.16,0.022,acc);break;
      case "glasses":
        bx(ch.headG,0,0.185,0.125,0.21,0.055,0.03,col);
        bx(ch.headG,0,0.185,0.145,0.19,0.04,0.012,acc);break;
      case "uniform":
        if(isPartner)break;
        cy(ch.torso,0,0.34,0,0.275,0.52,col).scale.z=0.76;
        bx(ch.torso,0,0.56,0.19,0.30,0.05,0.03,acc);break;
      case "vest":
        bx(ch.torso,0,0.32,0.205,0.44,0.46,0.045,col);
        bx(ch.torso,0,0.32,-0.205,0.44,0.46,0.045,col);
        bx(ch.torso,0,0.44,0.235,0.44,0.07,0.02,acc);
        bx(ch.torso,0,0.22,0.235,0.44,0.07,0.02,acc);
        if(it.id==="vest-medic"){bx(ch.torso,0,0.34,0.24,0.07,0.22,0.02,0xd42a2a);
          bx(ch.torso,0,0.34,0.24,0.22,0.07,0.02,0xd42a2a);}break;
      case "backpack":
        bx(ch.torso,0,0.32,-0.34,0.38,0.52,0.16,col);
        bx(ch.torso,0,0.18,-0.43,0.28,0.20,0.04,acc);
        if(it.id==="backpack-medic"){bx(ch.torso,0,0.38,-0.435,0.07,0.24,0.02,0xffffff);
          bx(ch.torso,0,0.38,-0.435,0.24,0.07,0.02,0xffffff);}break;
      case "radio":
        bx(ch.hips,-0.27,0.16,0.10,0.09,0.20,0.07,col);
        cy(ch.hips,-0.27,0.36,0.10,0.008,0.22,0x111111);
        sp(ch.hips,-0.27,0.24,0.145,0.018,acc);break;
      case "torch":
        cy(ch.hips,-0.27,0.10,0.08,0.035,0.20,col);
        sp(ch.hips,-0.27,0.005,0.08,0.04,acc);break;
      case "cuffs":
        [-0.045,0.045].forEach(function(dx){
          try{var ring=new T.Mesh(new T.TorusGeometry(0.045,0.009,8,24),mat(col));
            ring.position.set(0.27+dx,0.02,0.06);ring.name="v112-equipment";
            ch.hips.add(ring);}catch(err){}});break;
      case "firstaid":
        bx(ch.hips,0.27,0.08,0.05,0.16,0.20,0.09,col);
        bx(ch.hips,0.27,0.08,0.105,0.045,0.13,0.02,acc);
        bx(ch.hips,0.27,0.08,0.105,0.13,0.045,0.02,acc);break;
      case "holster":
        bx(ch.legR,0.13,-0.28,0.03,0.09,0.26,0.12,col);
        bx(ch.legR,0.13,-0.16,0.04,0.06,0.10,0.07,acc);break;
      case "pouch":
        bx(ch.legR,0.14,-0.30,0.02,0.12,0.22,0.16,col);
        bx(ch.legR,0.14,-0.20,0.02,0.13,0.06,0.17,acc);break;
      case "gloves":
        [ch.elbowL,ch.elbowR].forEach(function(el){
          if(el)sp(el,0,-0.38,0.015,0.085,col,1.15);});break;
      case "kneepads":
        [ch.kneeL,ch.kneeR].forEach(function(kn){
          if(kn){bx(kn,0,-0.05,0.10,0.16,0.20,0.06,col);
            bx(kn,0,-0.05,0.135,0.10,0.05,0.02,acc);}});break;
      case "boots":
        [ch.kneeL,ch.kneeR].forEach(function(kn){
          if(kn){bx(kn,0,-0.47,0.07,0.19,0.13,0.34,col);
            bx(kn,0,-0.545,0.07,0.20,0.045,0.36,acc);}});break;
      case "patch":
        [[ch.armL,-1],[ch.armR,1]].forEach(function(pair){
          bx(pair[0],0.10*pair[1],-0.20,0,0.035,0.13,0.16,col);
          bx(pair[0],0.115*pair[1],-0.20,0,0.02,0.045,0.16,acc);});break;
      case "watch":
        if(ch.elbowL){cy(ch.elbowL,0,-0.20,0,0.075,0.05,col);
          sp(ch.elbowL,0,-0.20,0.07,0.032,acc);}break;
      }
    });
  }
  S.rebuildChar=function(){if(S.char&&S.char.g.parent)S.char.g.parent.remove(S.char.g);S.char=buildCharacter(T,mat);renderEquipment112(S.char,false);(S.scene||apartmentScene).add(S.char.g);
    debugMarker(S.char.g,"ایمان · Iman",0xc9a227);
    if(!S.navArrow){var ag=new T.Group();
      var cone=new T.Mesh(new T.ConeGeometry(0.16,0.48,14),
        new T.MeshBasicMaterial({color:0xf5d76e,depthTest:false,transparent:true,opacity:0.97}));
      cone.rotation.x=Math.PI/2;cone.position.z=0.42;cone.renderOrder=999;ag.add(cone);
      var shaft=new T.Mesh(new T.CylinderGeometry(0.055,0.055,0.42,10),
        new T.MeshBasicMaterial({color:0xc9a227,depthTest:false,transparent:true,opacity:0.97}));
      shaft.rotation.x=Math.PI/2;shaft.renderOrder=999;ag.add(shaft);
      ag.position.y=2.62;S.navArrow=ag;(S.scene||apartmentScene).add(ag);}
    if(S.compChar&&S.compChar.g.parent)S.compChar.g.parent.remove(S.compChar.g);
    S.compChar=buildCompanion(T,mat);renderEquipment112(S.compChar,true);(S.scene||apartmentScene).add(S.compChar.g);
    debugMarker(S.compChar.g,"همراه · Partnerin",0x2e7d46);
    if(CharactersV113){ /* v113 animation managers (registry + blending) */
      S.animMgr=CharactersV113.createAnimationManager(S.char);
      S.compAnimMgr=CharactersV113.createAnimationManager(null); /* blended manually */
      S.animMgr.setBase("idle");S.compAnimMgr.setBase("talk");}};
  S.rebuildChar();
  function resize(){var w=S.stage.clientWidth||innerWidth,h=S.stage.clientHeight||innerHeight;renderer.setSize(w,h);camera.aspect=w/h;camera.updateProjectionMatrix();}
  S.resize=resize;resize();addEventListener("resize",resize);
}

/* v107: restyle officer AND partner to the uploaded big-head blue-uniform
   reference, identical scale/proportions for both. Face photo, hair/beard
   (officer) and ponytail (partner) are kept for identity; weapons,
   holster and handcuffs keep their colours. Animator joint indices are
   untouched (parts are only added, never inserted before elbow/knee). */
function applyChibi103(T,mat,ch,isPartner){
  var BLUE=SECURITY103.blue,DARK=SECURITY103.darkBlue,GOLD=SECURITY103.gold,PALE=SECURITY103.paleHand;
  function M(c,r){var m=mat(c,r==null?0.82:r);
    try{m.emissive=new T.Color(c);m.emissiveIntensity=0.12;}catch(e){}
    m.transparent=false;m.opacity=1;m.depthTest=true;m.depthWrite=true;m.side=T.DoubleSide;return m;}
  function sph(parent,x,y,z,rx,ry,rz,c,r){var m=new T.Mesh(new T.SphereGeometry(1,20,16),M(c,r));
    m.position.set(x,y,z);m.scale.set(rx,ry,rz);m.castShadow=true;m.frustumCulled=false;parent.add(m);return m;}
  function cyl(parent,x,y,z,rt,rb,h,c,r){var m=new T.Mesh(new T.CylinderGeometry(rt,rb,h,20),M(c,r));
    m.position.set(x,y,z);m.castShadow=true;m.frustumCulled=false;parent.add(m);return m;}
  function box(parent,x,y,z,w,h,d,c,r){var m=new T.Mesh(new T.BoxGeometry(w,h,d),M(c,r));
    m.position.set(x,y,z);m.castShadow=true;m.frustumCulled=false;parent.add(m);return m;}
  /* recolour near-black uniform/vest/boots/gloves to slate blue */
  var skip={"ak-in-hands":1,"officer-holstered-training-weapon":1,"officer-handcuffs":1,
    "partner-training-weapon":1,"partner-holstered-training-weapon":1,"partner-handcuffs":1};
  ch.g.traverse(function(o){
    if(!o.isMesh||!o.material||o.material.map||!o.material.color)return;
    for(var a=o;a;a=a.parent){if(a===ch.headG||skip[a.name])return;}
    var c=o.material.color;
    if(Math.max(c.r,c.g,c.b)<0.18){c.setHex(BLUE);
      try{o.material.emissive=new T.Color(BLUE);o.material.emissiveIntensity=0.12;}catch(e){}}
  });
  /* chunky proportions, identical for officer and partner */
  ch.hips.scale.set(1.16,1,1.08);
  [ch.armL,ch.armR].forEach(function(a){a.scale.set(1.30,1,1.30);});
  [ch.legL,ch.legR].forEach(function(l){l.scale.set(1.32,1,1.32);});
  ch.headG.scale.setScalar(SECURITY103.headScale);          /* oversized egg head */
  ch.headG.position.y+=0.03; /* v112 natural head, not huge */
  if(isPartner){
    ch.torso.scale.x*=0.86; /* feminine narrower shoulders/waist vs officer */
    [ch.armL,ch.armR].forEach(function(a){a.scale.set(1.08,1,1.08);});
    [ch.legL,ch.legR].forEach(function(l){l.scale.set(1.12,1,1.12);});
    /* v107 female partner: long feminine hair flowing to the waist,
       same big scale/proportions as the officer */
    var HAIR=0x241610;
    sph(ch.headG,0,0.26,-0.03,0.125,0.10,0.12,HAIR,0.92).name="v107-female-hair-top";
    sph(ch.headG,0,-0.16,-0.125,0.125,0.42,0.06,HAIR,0.94).name="v107-female-long-hair-back"; /* to waist */
    sph(ch.headG,0,-0.52,-0.11,0.11,0.20,0.055,0x2e1c12,0.94).name="v107-female-long-hair-ends";
    [-1,1].forEach(function(sd){
      sph(ch.headG,0.125*sd,-0.14,-0.01,0.042,0.36,0.08,HAIR,0.94).name="v107-female-long-hair-side";
      sph(ch.headG,0.105*sd,0.14,0.045,0.032,0.13,0.05,0x2e1c12,0.94); /* front strands */
    });
    sph(ch.headG,0.085,0.30,-0.06,0.035,0.028,0.035,GOLD,0.4).name="v107-female-gold-hair-clip";
    /* v107 female uniform: A-line skirt panel over trousers, gold waist
       ring and collar trim, fitted blue jacket — professional, closed */
    try{var skirt=new T.Mesh(new T.CylinderGeometry(0.21,0.39,0.44,28,1,true),M(BLUE,0.85));
      skirt.position.set(0,-0.10,0);skirt.scale.z=0.86;skirt.name="v107-female-uniform-skirt";
      skirt.castShadow=true;skirt.frustumCulled=false;ch.hips.add(skirt);
      var hem=new T.Mesh(new T.TorusGeometry(0.385,0.016,8,36),M(GOLD,0.45));
      hem.position.set(0,-0.315,0);hem.rotation.x=Math.PI/2;hem.scale.set(1,0.86,1);
      hem.name="v107-female-skirt-gold-hem";hem.castShadow=true;hem.frustumCulled=false;ch.hips.add(hem);
      var waist=new T.Mesh(new T.TorusGeometry(0.205,0.016,8,36),M(GOLD,0.4));
      waist.position.set(0,0.10,0);waist.rotation.x=Math.PI/2;waist.scale.set(1,0.84,1);
      waist.name="v107-female-gold-waist";waist.castShadow=true;waist.frustumCulled=false;ch.hips.add(waist);
    }catch(e){}
    [-1,1].forEach(function(sd){
      var col=box(ch.torso,0.065*sd,0.60,0.16,0.09,0.035,0.03,GOLD,0.45);
      col.rotation.z=sd*-0.5;col.name="v107-female-collar-trim";});
  }
  /* blue head band across the big head, like the reference */
  try{var band=new T.Mesh(new T.TorusGeometry(0.128,0.024,10,36),M(DARK,0.7));
    band.position.set(0,0.205,-0.002);band.rotation.x=Math.PI/2;
    band.name="v107-head-band";band.castShadow=true;band.frustumCulled=false;ch.headG.add(band);}catch(e){}
  /* tie, chest pockets with gold trim, gold epaulettes + shoulder cord */
  box(ch.torso,0,0.565,0.195,0.07,0.07,0.03,DARK,0.8).name="v107-tie-knot";
  box(ch.torso,0,0.42,0.205,0.055,0.24,0.025,DARK,0.8).name="v107-tie";
  [-0.145,0.145].forEach(function(x){
    box(ch.torso,x,0.40,0.205,0.15,0.13,0.035,DARK,0.85).name="v107-chest-pocket";
    box(ch.torso,x,0.472,0.21,0.15,0.022,0.04,GOLD,0.4);});
  [-1,1].forEach(function(sd){
    var ep=box(ch.torso,0.27*sd,0.615,0,0.20,0.045,0.16,GOLD,0.4);
    ep.rotation.z=sd*-0.12;ep.name="v107-gold-epaulette";});
  try{var cord=new T.Mesh(new T.TorusGeometry(0.09,0.014,8,28),M(GOLD,0.4));
    cord.position.set(0.30,0.52,0.10);cord.rotation.y=0.4;cord.name="v107-gold-shoulder-cord";
    cord.castShadow=true;cord.frustumCulled=false;ch.torso.add(cord);}catch(e){}
  box(ch.hips,0,0.13,0.20,0.13,0.085,0.03,GOLD,0.35).name="v107-gold-buckle";
  /* gold cuffs + big pale C-hands */
  [[ch.armL,-1],[ch.armR,1]].forEach(function(pair){
    var elbow=pair[0].children[3],side=pair[1];if(!elbow)return;
    cyl(elbow,0,-0.235,0,0.068,0.068,0.055,GOLD,0.4).name="v107-gold-cuff";
    sph(elbow,0,-0.37,0.015,0.088,0.108,0.072,PALE,0.55).name="v107-big-pale-hand";
    var th=sph(elbow,-0.075*side,-0.34,0.045,0.038,0.062,0.04,PALE,0.55);
    th.rotation.z=side*0.5;th.name="v107-hand-thumb";});
  /* big thigh cargo pockets, segmented shin guards, big rounded shoes */
  [[ch.legL,-1],[ch.legR,1]].forEach(function(pair){
    var leg=pair[0],side=pair[1],knee=leg.children[2];if(!knee)return;
    box(leg,0.10*side,-0.22,0.01,0.05,0.19,0.15,DARK,0.85).name="v107-cargo-pocket";
    cyl(knee,0,-0.17,0,0.078,0.082,0.10,DARK,0.8).name="v107-shin-guard";
    cyl(knee,0,-0.31,0,0.072,0.076,0.09,DARK,0.8).name="v107-shin-guard-2";
    sph(knee,0,-0.465,0.075,0.098,0.062,0.175,DARK,0.6).name="v107-big-rounded-shoe";
    sph(knee,0,-0.50,0.075,0.10,0.028,0.18,0x1f3557,0.65).name="v107-shoe-sole";});
}
function buildCharacter(T,mat){
  var av=S.avatar;
  if(CharactersV113){ /* v113 stylized reference officer (male) */
    var ch113=CharactersV113.buildCharacter113(T,mat,"officer-male",{
      skin:hexNum113(av.skin,0xc98e64),hair:hexNum113(av.hairColor,0x241a12),
      uniform:hexNum113(av.uniform,SECURITY103.blue),beard:av.beard!==false,
      expression:"serious"});
    ch113.g.name="officer-character";
    ch113.g.scale.setScalar(safeHeight(av.height)*SECURITY103.scale);
    return ch113;}
  var g=new T.Group();g.name="officer-character";g.visible=true;
  function M(c,r){var m=mat(c,r==null?0.8:r);
    try{m.emissive=new T.Color(c);m.emissiveIntensity=0.10;}catch(e){} /* never pure-black invisible */
    m.transparent=false;m.opacity=1;m.depthTest=true;m.depthWrite=true;m.side=T.DoubleSide;
    return m;}
  function sph(parent,x,y,z,rx,ry,rz,c,r){
    var m=new T.Mesh(new T.SphereGeometry(1,18,14) /* v107 lighter spheres for detailed character */,M(c,r));m.position.set(x,y,z);m.scale.set(rx,ry,rz);
    m.castShadow=true;parent.add(m);return m;
  }
  function cyl(parent,x,y,z,rt,rb,h,c,r,seg){
    var m=new T.Mesh(new T.CylinderGeometry(rt,rb,h,seg||18),M(c,r));m.position.set(x,y,z);
    m.castShadow=true;parent.add(m);return m;
  }
  function box(parent,x,y,z,w,h,d,c,r){
    var m=new T.Mesh(new T.BoxGeometry(w,h,d),M(c,r));m.position.set(x,y,z);m.castShadow=true;parent.add(m);return m;
  }
  function limbSeg(parent,x,y,z,len,r1,r2,c){
    var m=cyl(parent,x,y-len/2,z,r1,r2,len,c,0.82);sph(parent,x,y,z,r1,r1*0.9,r1,c,0.82);return m;
  }
  /* v107 detail helpers: seams, cuffs, straps, stitching */
  function ring(parent,x,y,z,r,tube,c){
    try{var m=new T.Mesh(new T.TorusGeometry(r,tube,8,28),M(c,0.85));
      m.position.set(x,y,z);m.rotation.x=Math.PI/2;m.castShadow=true;parent.add(m);return m;}catch(e){return null;}
  }
  function seam(parent,x,y,z,w,h,d){return box(parent,x,y,z,w,h,d,0x2b333d,0.95);}
  function stitch(parent,x,y,z,w,h,d){return box(parent,x,y,z,w,h,d,0x8a6d1f,0.9);}
  function strap(parent,x,y,z,w,h,d,c){var m=box(parent,x,y,z,w,h,d,c||0x05070a,0.95);return m;}
  function button(parent,x,y,z){return sph(parent,x,y,z,0.011,0.011,0.006,0xc9a227,0.35);}
  /* v107 human-like skin: subtle pore/noise canvas texture, warm subsurface
     tint, lower roughness on nose/ears; procedural PWA limit, not a GLB. */
  var skinMat=null;
  try{
    var skc=document.createElement("canvas");skc.width=256;skc.height=256;
    var skx=skc.getContext("2d");skx.fillStyle=av.skin;skx.fillRect(0,0,256,256);
    for(var ski=0;ski<2600;ski++){
      var skv=Math.random();
      skx.fillStyle=skv<0.5?"rgba(90,45,25,0.10)":(skv<0.85?"rgba(255,220,190,0.10)":"rgba(150,70,45,0.13)");
      skx.beginPath();skx.arc(Math.random()*256,Math.random()*256,0.5+Math.random()*1.4,0,7);skx.fill();}
    for(var skl=0;skl<26;skl++){skx.strokeStyle="rgba(100,55,35,0.07)";skx.lineWidth=1;
      skx.beginPath();var sky=Math.random()*256;skx.moveTo(0,sky);
      skx.bezierCurveTo(80,sky+8*(Math.random()-0.5),170,sky+8*(Math.random()-0.5),256,sky);skx.stroke();}
    var sktex=new T.CanvasTexture(skc);sktex.encoding=T.sRGBEncoding;
    sktex.wrapS=sktex.wrapT=T.RepeatWrapping;sktex.repeat.set(2,2);
    skinMat=new T.MeshPhysicalMaterial({map:sktex,color:0xffffff,roughness:0.58,metalness:0,
      clearcoat:0.08,clearcoatRoughness:0.7,sheen:0.25,
      emissive:new T.Color(av.skin),emissiveIntensity:0.045});
  }catch(e){skinMat=null;}
  function sphSkin(parent,x,y,z,rx,ry,rz){
    var m=sph(parent,x,y,z,rx,ry,rz,av.skin,0.58);
    if(skinMat)m.material=skinMat;return m;
  }
  function strand(parent,x,y,z,len,rad,c,tilt,roll){
    var m=cyl(parent,x,y,z,rad*0.55,rad,len,c,0.96,5);
    m.rotation.x=tilt||0;m.rotation.z=roll||0;return m;
  }
  /* natural proportions: total ~1.82 units, head ~1/7.5 of height */
  var hips=new T.Group();hips.position.y=0.96;g.add(hips);
  sph(hips,0,0.0,0,0.20,0.13,0.14,av.uniform,0.85);                 /* pelvis */
  sph(hips,-0.095,-0.015,-0.085,0.095,0.10,0.075,av.uniform,0.88);  /* glute L */
  sph(hips,0.095,-0.015,-0.085,0.095,0.10,0.075,av.uniform,0.88);   /* glute R */
  sph(hips,-0.10,0.045,0.105,0.085,0.075,0.055,av.uniform,0.88);    /* hip flexor L */
  sph(hips,0.10,0.045,0.105,0.085,0.075,0.055,av.uniform,0.88);     /* hip flexor R */
  seam(hips,0,0.02,0.148,0.012,0.13,0.008);                          /* trouser fly seam */
  stitch(hips,-0.035,0.02,0.148,0.006,0.12,0.006);stitch(hips,0.035,0.02,0.148,0.006,0.12,0.006);
  [-0.13,0.13].forEach(function(x){                                  /* front slash pockets */
    var pk=box(hips,x,0.055,0.125,0.11,0.025,0.02,0x171d24,0.9);pk.rotation.z=x<0?0.5:-0.5;
    stitch(hips,x,0.075,0.14,0.10,0.006,0.006);});
  var belt=cyl(hips,0,0.13,0,0.21,0.195,0.095,0x14171c,0.55,28);belt.scale.z=0.82; /* duty belt */
  ring(hips,0,0.178,0,0.205,0.008,0x2b333d);ring(hips,0,0.082,0,0.20,0.008,0x2b333d);
  [-0.16,-0.08,0.08,0.16].forEach(function(x){box(hips,x,0.13,0.155,0.028,0.11,0.018,0x05070a,0.9);}); /* belt loops */
  box(hips,0,0.13,0.175,0.105,0.065,0.022,0x2b333d,0.4);            /* buckle frame */
  box(hips,0,0.13,0.188,0.075,0.04,0.012,0xc9a227,0.3);             /* buckle plate */
  box(hips,0,0.13,0.196,0.03,0.018,0.008,0x14100c,0.4);
  [-1,1].forEach(function(sd){                                       /* belt pouches + flaps */
    box(hips,0.205*sd,0.06,0.03,0.075,0.15,0.10,0x171d24,0.9);
    box(hips,0.205*sd,0.135,0.03,0.08,0.035,0.105,0x05070a,0.95);
    button(hips,0.245*sd,0.12,0.03);
    seam(hips,0.245*sd,0.05,0.03,0.006,0.10,0.07);});
  box(hips,0.215,-0.03,0.06,0.06,0.17,0.09,0x0d1116,0.7);           /* training holster R */
  strap(hips,0.215,0.045,0.06,0.065,0.025,0.095);
  box(hips,-0.21,-0.02,-0.04,0.07,0.14,0.09,0x11151a,0.92);         /* dump pouch L */
  try{var cara=new T.Mesh(new T.TorusGeometry(0.032,0.007,8,22),M(0xc9a227,0.35));
    cara.position.set(-0.20,0.10,0.12);cara.castShadow=true;hips.add(cara);}catch(e){} /* carabiner */
  var torso=new T.Group();torso.position.y=0.16;hips.add(torso);
  var chest=cyl(torso,0,0.28,0,0.265,0.19,0.56,av.uniform,0.82,24);chest.scale.z=0.74; /* muscular fitted black shirt */
  sph(torso,0,0.52,0,0.29,0.12,0.17,av.uniform,0.84);               /* broad shoulders/upper chest */
  sph(torso,-0.13,0.44,0.125,0.13,0.10,0.075,av.uniform,0.86);     /* pectoral L */
  sph(torso,0.13,0.44,0.125,0.13,0.10,0.075,av.uniform,0.86);      /* pectoral R */
  sph(torso,-0.25,0.50,0,0.11,0.10,0.10,av.uniform,0.86);          /* deltoid mass L */
  sph(torso,0.25,0.50,0,0.11,0.10,0.10,av.uniform,0.86);           /* deltoid mass R */
  sph(torso,0,0.16,0.115,0.14,0.16,0.06,av.uniform,0.9);           /* abdomen */
  seam(torso,0,0.30,0.172,0.010,0.42,0.006);                        /* shirt centre seam */
  [-0.045,0.045].forEach(function(x){stitch(torso,x,0.30,0.172,0.005,0.40,0.005);});
  var vestF=box(torso,0,0.27,0.15,0.41,0.47,0.075,av.vest,0.94);vestF.rotation.x=0.04;
  var vestB=box(torso,0,0.27,-0.15,0.41,0.47,0.075,av.vest,0.94);
  [-1,1].forEach(function(sd){                                      /* vest side panels + cummerbund */
    box(torso,0.215*sd,0.24,0,0.045,0.38,0.24,av.vest,0.94);
    [0.36,0.28,0.20,0.12].forEach(function(y){strap(torso,0.242*sd,y,0,0.012,0.026,0.20);});
    var sh=box(torso,0.145*sd,0.545,0,0.13,0.045,0.30,av.vest,0.94);sh.rotation.z=sd*-0.10; /* shoulder strap */
    box(torso,0.145*sd,0.575,0.10,0.09,0.02,0.07,0x2b333d,0.6);    /* strap buckle */
    stitch(torso,0.145*sd,0.57,0,0.10,0.006,0.24);});
  /* v107 MOLLE grid: horizontal + vertical webbing, front and back */
  [0.46,0.38,0.30,0.22].forEach(function(y){
    strap(torso,0,y,0.192,0.37,0.026,0.014);strap(torso,0,y,-0.192,0.37,0.026,0.014);});
  [-0.16,-0.08,0,0.08,0.16].forEach(function(x){
    seam(torso,x,0.34,0.193,0.014,0.28,0.008);seam(torso,x,0.34,-0.193,0.014,0.28,0.008);});
  [-0.14,0,0.14].forEach(function(x){                               /* triple mag pouches */
    box(torso,x,0.125,0.20,0.11,0.17,0.055,0x171d24,0.94);
    box(torso,x,0.205,0.205,0.11,0.035,0.06,0x05070a,0.95);         /* flap */
    strap(torso,x,0.16,0.232,0.028,0.09,0.010);
    button(torso,x,0.19,0.238);
    stitch(torso,x-0.045,0.12,0.23,0.006,0.13,0.006);stitch(torso,x+0.045,0.12,0.23,0.006,0.13,0.006);});
  box(torso,0,0.545,0.185,0.20,0.055,0.03,0x171d24,0.94);          /* admin pouch */
  seam(torso,0,0.545,0.202,0.17,0.008,0.006);
  /* backpack: shell, pockets, zips, straps, drag handle, hydration tube */
  var pack=box(torso,0,0.29,-0.25,0.37,0.50,0.13,0x0d1116,0.94);
  box(torso,0,0.16,-0.325,0.28,0.20,0.035,0x141a21,0.94);          /* lower pocket */
  box(torso,0,0.43,-0.32,0.24,0.13,0.03,0x141a21,0.94);            /* upper pocket */
  seam(torso,0,0.255,-0.345,0.26,0.010,0.008);seam(torso,0,0.49,-0.338,0.22,0.010,0.008);
  [-0.10,0.10].forEach(function(x){strap(torso,x,0.29,-0.322,0.035,0.46,0.014);
    box(torso,x,0.29,-0.335,0.05,0.045,0.016,0x2b333d,0.55);});
  box(torso,0,0.42,-0.345,0.20,0.045,0.012,0xc9a227,0.45);         /* gold back emblem strip */
  try{var drag=new T.Mesh(new T.TorusGeometry(0.055,0.011,8,22,Math.PI),M(0x05070a,0.9));
    drag.position.set(0,0.545,-0.25);drag.castShadow=true;torso.add(drag);}catch(e){}
  var tube=cyl(torso,0.20,0.42,-0.10,0.012,0.012,0.34,0x2b333d,0.7,10);tube.rotation.x=0.5;tube.rotation.z=0.25;
  [-0.13,0.13].forEach(function(x){                                 /* chest pockets, flaps, buttons */
    box(torso,x,0.36,0.195,0.125,0.105,0.022,av.vest,0.94);
    box(torso,x,0.415,0.20,0.13,0.032,0.026,0x05070a,0.95);
    button(torso,x,0.40,0.216);
    stitch(torso,x-0.055,0.36,0.208,0.006,0.09,0.006);stitch(torso,x+0.055,0.36,0.208,0.006,0.09,0.006);});
  box(torso,0,0.30,0.196,0.020,0.44,0.010,0xc9a227,0.35);          /* gold zipper */
  for(var zi=0;zi<11;zi++)box(torso,0,0.11+zi*0.038,0.204,0.032,0.010,0.006,0x8a6d1f,0.5); /* zip teeth */
  [-0.24,0.24].forEach(function(x){var ep=box(torso,x,0.60,0,0.17,0.035,0.13,av.uniform,0.85);ep.rotation.z=x<0?0.16:-0.16;
    box(torso,x,0.625,0,0.10,0.012,0.05,0xc9a227,0.4);});          /* epaulettes */
  /* SECURITY patch (canvas texture, original) */
  try{
    var pc=document.createElement("canvas");pc.width=256;pc.height=64;var px=pc.getContext("2d");
    px.fillStyle="#10151d";px.fillRect(0,0,256,64);px.strokeStyle="#c9a227";px.lineWidth=5;px.strokeRect(4,4,248,56);
    px.fillStyle="#f5d76e";px.font="bold 34px Arial";px.textAlign="center";px.textBaseline="middle";px.fillText("SECURITY",128,34);
    var ptex=new T.CanvasTexture(pc);ptex.encoding=T.sRGBEncoding;
    var patch=new T.Mesh(new T.PlaneGeometry(0.24,0.06),new T.MeshStandardMaterial({map:ptex,roughness:0.8}));
    patch.position.set(0,0.475,0.188);torso.add(patch);
  }catch(e){}
  box(torso,0.15,0.42,0.19,0.10,0.035,0.015,0xd8d8d8,0.35);        /* name tag */
  try{var badge=new T.Mesh(new T.CylinderGeometry(0.045,0.052,0.014,24),M(0xc9a227,0.28));
   badge.position.set(0.16,0.50,0.205);badge.rotation.x=Math.PI/2;badge.name="officer-gold-badge";torso.add(badge);
   sph(torso,0.16,0.50,0.215,0.026,0.032,0.008,0x8a6d1f,0.3);}catch(e){} /* gold chest badge */
  box(torso,-0.27,0.40,0.10,0.075,0.20,0.06,0x111417,0.55);        /* radio */
  cyl(torso,-0.27,0.60,0.10,0.008,0.008,0.22,0x111417,0.5,8);      /* antenna */
  sph(torso,-0.27,0.515,0.135,0.018,0.018,0.012,0x2e7d46,0.4);     /* radio light */
  /* neck + head */
  var neck=cyl(torso,0,0.66,0,0.062,0.078,0.15,av.skin,0.6);if(skinMat)neck.material=skinMat;
  sphSkin(torso,0,0.625,0.055,0.028,0.035,0.028); /* Adam apple / throat */
  [-1,1].forEach(function(sd){var trap=sph(torso,0.105*sd,0.60,-0.02,0.085,0.045,0.075,av.uniform,0.88);trap.rotation.z=sd*-0.35;}); /* trapezius */
  var collar=cyl(torso,0,0.615,0,0.115,0.135,0.07,av.uniform,0.85,20);collar.scale.z=0.85;
  var headG=new T.Group();headG.position.y=0.70;torso.add(headG);
  sphSkin(headG,0,0.17,-0.004,0.112,0.142,0.118);                 /* skull, adult proportion */
  sphSkin(headG,0,0.055,0.016,0.092,0.084,0.098);                 /* jaw/cheeks */
  sphSkin(headG,-0.072,0.045,0.045,0.038,0.052,0.045);            /* jaw angle L */
  sphSkin(headG,0.072,0.045,0.045,0.038,0.052,0.045);             /* jaw angle R */
  sphSkin(headG,0,0.005,0.075,0.045,0.032,0.04);                  /* chin */
  sphSkin(headG,0,0.238,0.088,0.082,0.026,0.045);                 /* brow ridge */
  sphSkin(headG,-0.062,0.10,0.082,0.044,0.038,0.038);             /* cheekbones */
  sphSkin(headG,0.062,0.10,0.082,0.044,0.038,0.038);
  sphSkin(headG,-0.115,0.16,-0.002,0.020,0.042,0.030);            /* ears */
  sphSkin(headG,-0.128,0.16,0.004,0.008,0.024,0.016);
  sphSkin(headG,0.115,0.16,-0.002,0.020,0.042,0.030);
  sphSkin(headG,0.128,0.16,0.004,0.008,0.024,0.016);
  /* v107 range headset: ear cups + head band + mic boom */
  if(false)[-0.125,0.125].forEach(function(x){var cup=cyl(headG,x,0.165,0,0.052,0.052,0.035,0x0a0c0f,0.55,20);
    cup.rotation.z=Math.PI/2;sph(headG,x*1.04,0.165,0,0.012,0.032,0.032,0xc9a227,0.45);});
  try{if(false){var band=new T.Mesh(new T.TorusGeometry(0.128,0.016,10,28,Math.PI),M(0x0a0c0f,0.55));
    band.position.set(0,0.175,-0.005);band.castShadow=true;headG.add(band);}}catch(e){}
  var mic=null;if(false)mic=cyl(headG,-0.105,0.075,0.075,0.007,0.007,0.14,0x0a0c0f,0.5,8);if(mic){mic.rotation.x=1.15;mic.rotation.z=0.35;}

  /* Real face photo (window.FACE, 280x294) on a curved head shell.
     Source UV mapping preserved from uploaded prototype: centre (130,135),
     x scale 115, y scale 145 -> correct aspect, no stretched sticker.
     Canvas feathering blends edges into procedural skin; fallback = procedural face. */
  var procFace=new T.Group();headG.add(procFace);
  if(CharacterFaceV107)CharacterFaceV107.enhanceFace(T,procFace,"male",{sph:sph,box:box});
  var nose=sphSkin(procFace,0,0.14,0.118,0.022,0.052,0.034);nose.rotation.x=0.22; /* nose bridge */
  sphSkin(procFace,0,0.098,0.126,0.032,0.020,0.022);                   /* nose tip/base */
  sphSkin(procFace,-0.026,0.092,0.116,0.016,0.013,0.014);              /* nostril wing L */
  sphSkin(procFace,0.026,0.092,0.116,0.016,0.013,0.014);               /* nostril wing R */
  sph(procFace,-0.013,0.084,0.132,0.007,0.005,0.004,0x4a2c20,0.8);
  sph(procFace,0.013,0.084,0.132,0.007,0.005,0.004,0x4a2c20,0.8);
  sphSkin(procFace,0,0.066,0.108,0.014,0.018,0.012);                   /* philtrum */
  var lips=sph(procFace,0,0.046,0.106,0.040,0.013,0.017,0x8f5048,0.52);
  sph(procFace,0,0.032,0.104,0.034,0.011,0.015,0xa36458,0.55);         /* lower lip */
  [-0.048,0.048].forEach(function(x){
    sph(procFace,x,0.205,0.108,0.030,0.020,0.016,0xf4f1ea,0.35);       /* eye white */
    sph(procFace,x,0.205,0.121,0.0145,0.0145,0.008,0x3a2415,0.3);      /* iris */
    sph(procFace,x,0.205,0.128,0.007,0.007,0.004,0x0a0a0a,0.25);       /* pupil */
    sph(procFace,x+0.005,0.212,0.131,0.0035,0.0035,0.002,0xffffff,0.2);/* highlight */
    var lid=sph(procFace,x,0.222,0.106,0.032,0.010,0.014,av.skin,0.65);/* upper lid */
    var brow=box(procFace,x,0.252,0.112,0.062,0.013,0.016,av.hairColor,0.9);brow.rotation.z=x<0?-0.10:0.10;
  });
  if(av.hair!=="bald"){
    var hair=sph(headG,0,0.235,-0.018,0.122,0.115,0.126,av.hairColor,0.92);
    hair.scale.y*=av.hair==="buzz"?0.72:0.92; /* v107 fix: was =1, unit-sphere cone head */
    sph(headG,0,0.20,-0.075,0.115,0.13,0.07,av.hairColor,0.92);     /* back hair */
    if(av.hair==="short"||av.hair==="mohawk"){
      sph(headG,-0.105,0.19,-0.01,0.035,0.085,0.09,av.hairColor,0.92); /* sides */
      sph(headG,0.105,0.19,-0.01,0.035,0.085,0.09,av.hairColor,0.92);
      var pomp=sph(headG,0,0.325,0.035,0.115,0.062,0.095,0x14100c,0.9);pomp.rotation.x=-0.22;pomp.name="pompadour"; /* slick pompadour */
      sph(headG,0,0.30,0.055,0.095,0.035,0.06,0x1d1712,0.9);
    }
    if(av.hair==="mohawk")box(headG,0,0.34,-0.01,0.045,0.07,0.20,av.hairColor,0.92);
  }
  if(av.beard){
    /* salt-and-pepper jaw beard: layered spheres along jaw, mouth left visible */
    sph(procFace,0,0.005,0.055,0.095,0.075,0.085,av.beardColor,0.97);
    sph(procFace,-0.075,0.055,0.045,0.045,0.075,0.06,av.beardColor,0.97);
    sph(procFace,0.075,0.055,0.045,0.045,0.075,0.06,av.beardColor,0.97);
    sph(procFace,0,-0.035,0.075,0.065,0.05,0.055,av.beardColor,0.97);  /* chin */
    sph(procFace,-0.035,0.075,0.105,0.045,0.016,0.025,av.beardColor,0.97); /* moustache */
    sph(procFace,0.035,0.075,0.105,0.045,0.016,0.025,av.beardColor,0.97);
    sph(procFace,-0.045,-0.01,0.105,0.04,0.045,0.03,0x8a8a8a,0.97);    /* grey patches */
    sph(procFace,0.05,0.0,0.10,0.035,0.04,0.028,0x9a9a9a,0.97);
    sph(procFace,0,-0.055,0.085,0.045,0.03,0.03,0x7d7d7d,0.97);
  }

  /* v107 human hair/beard strands: layered clumps, irregular hairline,
     sideburns and grey-mixed beard strands (not a smooth cartoon cap). */
  if(av.hair!=="bald"){
    var hairShades=[av.hairColor,0x241a12,0x2e2118,0x17120e,0x3a2a1c];
    for(var hi=0;hi<54;hi++){
      var ha=(hi/54)*Math.PI*2,hr=0.085+((hi*37)%10)/10*0.032;
      var hx=Math.sin(ha)*hr,hz=Math.cos(ha)*hr*0.92-0.018;
      var hy=0.285-Math.abs(Math.sin(ha))*0.055-((hi*13)%7)*0.006;
      if(hz>0.075&&Math.abs(hx)<0.055)continue; /* keep forehead/hairline open */
      strand(headG,hx,hy,hz,0.075+((hi*17)%6)*0.012,0.0075,
        hairShades[hi%hairShades.length],Math.cos(ha)*0.55,-Math.sin(ha)*0.55);
    }
    [-1,1].forEach(function(sd){ /* sideburns into beard */
      for(var si=0;si<7;si++)strand(headG,0.104*sd,0.145-si*0.012,0.035-si*0.004,
        0.045,0.006,hairShades[si%hairShades.length],0.08,sd*0.10);
    });
  }
  if(av.beard){
    var beardShades=[av.beardColor,0x2e2118,0x4a3a2c,0x8a8a8a,0x6f6f6f,0x9a9a9a];
    for(var bi2=0;bi2<64;bi2++){
      var ba=-1.15+(bi2/63)*2.3;
      var bx=Math.sin(ba)*0.088,bz=0.035+Math.cos(ba)*0.062;
      var by=0.035-Math.cos(ba)*0.045-((bi2*11)%5)*0.007;
      if(Math.abs(bx)<0.038&&by>0.015)continue; /* mouth stays visible */
      strand(procFace,bx,by,bz,0.052+((bi2*19)%6)*0.009,0.0058,
        beardShades[bi2%beardShades.length],0.18+Math.cos(ba)*0.12,-Math.sin(ba)*0.22);
    }
  }

  (function addPhotoFace(){
    var faceSrc=(typeof window!=="undefined"&&(window.OFFICER_FACE||window.FACE))||"assets/officer-couple-face.webp";
    try{
      var fg=new T.SphereGeometry(1,48,36,0.12,Math.PI-0.24,Math.PI*0.20,Math.PI*0.80);
      var P=fg.attributes.position,U=fg.attributes.uv;
      for(var i=0;i<P.count;i++)U.setXY(i,0.5+P.getX(i)*0.42,0.5+P.getY(i)*0.46);
      var cv=document.createElement("canvas");cv.width=520;cv.height=520;
      var tex=new T.CanvasTexture(cv);tex.encoding=T.sRGBEncoding;tex.anisotropy=8;
      var fm=new T.MeshStandardMaterial({map:tex,transparent:true,roughness:0.62,metalness:0,
        emissive:0x2a2a2a,emissiveMap:tex,polygonOffset:true,polygonOffsetFactor:-2,depthWrite:false});
      var shell=new T.Mesh(fg,fm);shell.position.set(0,0.17,0.0015);shell.scale.set(0.1165,0.1465,0.1235);
      shell.visible=false;shell.renderOrder=3;shell.name="photo-face-shell";headG.add(shell);
      var img=new Image();
      img.onload=function(){
        var c=cv.getContext("2d");c.clearRect(0,0,520,520);
        try{c.filter="contrast(1.04) saturate(1.03) brightness(1.01)";}catch(e){}
        c.drawImage(img,0,0,520,520); /* couple-reference officer face crop */
        try{c.filter="none";}catch(e){}
        /* feather elliptical edges into skin underneath (no hard sticker rim) */
        c.globalCompositeOperation="destination-in";
        var gr=c.createRadialGradient(260,262,110,260,268,268);
        gr.addColorStop(0,"rgba(0,0,0,1)");gr.addColorStop(0.72,"rgba(0,0,0,1)");
        gr.addColorStop(0.90,"rgba(0,0,0,0.55)");gr.addColorStop(1,"rgba(0,0,0,0)");
        c.fillStyle=gr;c.save();c.translate(260,268);c.scale(0.90,1);c.translate(-260,-268);
        c.fillRect(0,0,520,520);c.restore();
        c.globalCompositeOperation="source-over";
        tex.needsUpdate=true;shell.visible=true;procFace.visible=true; /* v107 base face stays under photo */
        if(S)S.facePhotoReady=true;
      };
      img.onerror=function(){shell.visible=false;procFace.visible=true;};
      img.src=faceSrc;
    }catch(e){procFace.visible=true;}
  })();
  function arm(side){
    var pivot=new T.Group();pivot.position.set(0.27*side,0.54,0);torso.add(pivot);
    sph(pivot,0,0,0,0.105,0.105,0.10,av.uniform,0.84);              /* muscular shoulder */
    limbSeg(pivot,0.015*side,0,0,0.30,0.082,0.064,av.uniform);      /* muscular upper arm, fitted sleeve */
    var elbow=new T.Group();elbow.position.set(0.02*side,-0.30,0);elbow.rotation.x=-0.18;pivot.add(elbow);
    limbSeg(elbow,0,0,0,0.27,0.058,0.045,av.skin);                  /* bare muscular forearm */
    /* v107 arm anatomy + sleeve detail (after elbow: animator index safe) */
    sph(pivot,0.03*side,-0.045,0,0.075,0.085,0.075,av.uniform,0.88);/* deltoid cap */
    sph(pivot,0.015*side,-0.14,0.04,0.072,0.11,0.06,av.uniform,0.86); /* large bicep */
    sph(pivot,0.015*side,-0.16,-0.04,0.055,0.10,0.045,av.uniform,0.9);  /* tricep */
    ring(pivot,0.015*side,-0.055,0,0.070,0.007,0x2b333d);           /* sleeve seam */
    ring(pivot,0.018*side,-0.27,0,0.057,0.007,0x2b333d);            /* sleeve cuff seam */
    seam(pivot,0.082*side,-0.16,0,0.007,0.20,0.010);                /* outer sleeve seam */
    box(pivot,0.02*side,-0.235,0.052,0.085,0.07,0.018,0x171d24,0.92); /* sleeve pocket */
    stitch(pivot,0.02*side,-0.205,0.063,0.075,0.006,0.006);
    sph(elbow,0,-0.01,-0.045,0.045,0.055,0.03,0x0a0c0f,0.75);       /* elbow pad */
    strap(elbow,0,-0.055,0,0.105,0.022,0.105);
    sph(elbow,0,-0.10,0.025,0.056,0.095,0.05,av.skin,0.62);          /* forearm flexors */
    sph(elbow,0,-0.13,-0.03,0.052,0.10,0.045,av.skin,0.62);          /* forearm extensors */
    ring(elbow,0,-0.235,0,0.047,0.008,0x05070a);                    /* glove wrist strap */
    /* v107 tactical glove: palm, knuckle pad, fingers, thumb */
    sph(elbow,0,-0.295,0.012,0.047,0.062,0.038,0x0a0c0f,0.72);
    box(elbow,0,-0.265,0.045,0.075,0.035,0.018,0x171d24,0.65);      /* knuckle guard */
    [-0.033,-0.011,0.011,0.033].forEach(function(fx,fi){
      var fl=[0.062,0.075,0.072,0.055][fi];
      var fg=cyl(elbow,fx,-0.345-fl/2,0.018,0.0105,0.009,fl,0x0a0c0f,0.72,10);
      sph(elbow,fx,-0.345-fl,0.018,0.010,0.012,0.010,0x0a0c0f,0.72);});
    var th=cyl(elbow,-0.05*side,-0.325,0.03,0.012,0.010,0.065,0x0a0c0f,0.72,10);
    th.rotation.z=0.55*side;th.rotation.x=-0.3;
    if(side<0){var watch=cyl(elbow,0,-0.215,0,0.054,0.054,0.032,0x14181f,0.4);
      box(elbow,0,-0.215,0.052,0.045,0.045,0.014,0x0b0f14,0.3);     /* watch face */
      box(elbow,0,-0.215,0.061,0.034,0.034,0.004,0x9fd8e8,0.2);}
    /* German flag patch on the upper arm (v107, per reference image):
       curved black-red-gold sleeve patch with gold border, wrapped on the
       outer upper arm so it follows arm swing; added last so the elbow
       child index used by the animator stays unchanged. */
    try{
      var fc=document.createElement("canvas");fc.width=256;fc.height=144;
      var fx=fc.getContext("2d");
      fx.fillStyle="#0a0a0a";fx.fillRect(0,0,256,48);
      fx.fillStyle="#dd0000";fx.fillRect(0,48,256,48);
      fx.fillStyle="#ffcc00";fx.fillRect(0,96,256,48);
      /* Iran flag patch below German patch (v107, per reference) */
      var ic=document.createElement("canvas");ic.width=256;ic.height=144;
      var ix=ic.getContext("2d");
      ix.fillStyle="#239f40";ix.fillRect(0,0,256,48);
      ix.fillStyle="#ffffff";ix.fillRect(0,48,256,48);
      ix.fillStyle="#da0000";ix.fillRect(0,96,256,48);
      ix.fillStyle="#c9a227";ix.beginPath();ix.arc(128,72,13,0,7);ix.fill();
      ix.strokeStyle="#c9a227";ix.lineWidth=10;ix.strokeRect(5,5,246,134);
      var itex=new T.CanvasTexture(ic);itex.encoding=T.sRGBEncoding;itex.anisotropy=8;
      fx.fillStyle="rgba(0,0,0,0.16)";for(var fy=6;fy<144;fy+=10)fx.fillRect(0,fy,256,2); /* fabric weave */
      fx.strokeStyle="#c9a227";fx.lineWidth=10;fx.strokeRect(5,5,246,134);
      var ftex=new T.CanvasTexture(fc);ftex.encoding=T.sRGBEncoding;ftex.anisotropy=8;
      var thetaC=side>0?Math.PI/2:-Math.PI/2,thetaLen=1.6;
      var flag=new T.Mesh(
        new T.CylinderGeometry(0.068,0.066,0.062,24,1,true,thetaC-thetaLen/2,thetaLen),
        new T.MeshStandardMaterial({map:ftex,roughness:0.85,metalness:0,
          polygonOffset:true,polygonOffsetFactor:-2}));
      flag.position.set(0.015*side,-0.10,0);flag.castShadow=true;
      flag.name="german-flag-patch";pivot.add(flag);
      var iflag=new T.Mesh(
        new T.CylinderGeometry(0.064,0.062,0.056,24,1,true,thetaC-thetaLen/2,thetaLen),
        new T.MeshStandardMaterial({map:itex,roughness:0.85,metalness:0,
          polygonOffset:true,polygonOffsetFactor:-2}));
      iflag.position.set(0.015*side,-0.175,0);iflag.castShadow=true;
      iflag.name="iran-flag-patch";pivot.add(iflag);
    }catch(e){}
    return pivot;
  }
  function leg(side){
    var pivot=new T.Group();pivot.position.set(0.105*side,-0.06,0);hips.add(pivot);
    limbSeg(pivot,0,0,0,0.42,0.085,0.062,av.uniform);               /* thigh */
    var knee=new T.Group();knee.position.y=-0.42;pivot.add(knee);
    limbSeg(knee,0,0,0,0.40,0.058,0.042,av.uniform);                /* shin */
    /* v107 leg anatomy + cargo trousers (after knee: animator index safe) */
    sph(pivot,0,-0.16,0.045,0.078,0.16,0.06,av.uniform,0.88);       /* quadriceps */
    sph(pivot,0,-0.18,-0.05,0.075,0.15,0.055,av.uniform,0.9);       /* hamstrings */
    sph(pivot,-0.055*side,-0.14,0.01,0.045,0.13,0.06,av.uniform,0.9); /* adductors */
    seam(pivot,0.088*side,-0.20,0,0.007,0.34,0.010);                /* outer trouser seam */
    stitch(pivot,0.088*side,-0.20,0.012,0.005,0.32,0.005);
    box(pivot,0.085*side,-0.20,0.01,0.035,0.16,0.13,0x141a21,0.92); /* cargo pocket */
    box(pivot,0.10*side,-0.135,0.01,0.02,0.045,0.135,0x05070a,0.95);/* cargo flap */
    button(pivot,0.112*side,-0.15,0.01);
    stitch(pivot,0.104*side,-0.20,0.07,0.006,0.13,0.006);
    stitch(pivot,0.104*side,-0.20,-0.05,0.006,0.13,0.006);
    ring(pivot,0,-0.395,0,0.064,0.007,0x2b333d);                    /* above-knee seam */
    sph(knee,0,-0.14,-0.045,0.055,0.11,0.05,av.uniform,0.9);        /* calf */
    sph(knee,0,-0.16,0.04,0.045,0.12,0.04,av.uniform,0.9);          /* shin front */
    /* segmented knee pad + straps */
    box(knee,0,-0.015,0.062,0.115,0.07,0.04,0x0a0c0f,0.7);
    box(knee,0,-0.085,0.058,0.105,0.06,0.035,0x11151a,0.72);
    seam(knee,0,-0.05,0.085,0.10,0.008,0.006);
    [-0.02,-0.09].forEach(function(y){strap(knee,0,y,-0.01,0.125,0.024,0.11);});
    ring(knee,0,-0.335,0,0.052,0.009,0x05070a);                     /* bloused trouser cuff */
    /* v107 tactical boot: sole, tread, heel, toe cap, shaft, tongue, laces */
    box(knee,0,-0.472,0.055,0.115,0.032,0.30,0x0a0c0f,0.6);         /* outsole */
    for(var li=0;li<6;li++)box(knee,0,-0.49,-0.055+li*0.045,0.12,0.014,0.028,0x05070a,0.7); /* tread lugs */
    box(knee,0,-0.462,-0.065,0.11,0.055,0.07,0x111417,0.6);         /* heel block */
    sph(knee,0,-0.448,0.165,0.058,0.042,0.075,0x15181c,0.5);        /* toe cap */
    var vamp=box(knee,0,-0.435,0.10,0.105,0.045,0.16,0x111417,0.55);vamp.rotation.x=0.18;
    var shaft=cyl(knee,0,-0.375,0,0.064,0.058,0.17,0x111417,0.6,20);shaft.scale.z=1.18; /* ankle shaft */
    ring(knee,0,-0.295,0,0.066,0.010,0x1c2129);                     /* padded collar */
    box(knee,0,-0.375,0.068,0.062,0.15,0.018,0x1c2129,0.75);        /* tongue */
    for(var bi=0;bi<5;bi++){                                        /* criss-cross laces + eyelets */
      var by=-0.315-bi*0.032;
      [-1,1].forEach(function(sd){
        var lace=cyl(knee,0,by,0.082,0.0045,0.0045,0.085,0x05070a,0.85,6);
        lace.rotation.z=sd*0.72;
        sph(knee,0.036*sd,by+0.012,0.078,0.006,0.006,0.004,0xc9a227,0.35);});}
    stitch(knee,-0.052,-0.44,0.10,0.005,0.006,0.18);stitch(knee,0.052,-0.44,0.10,0.005,0.006,0.18);
    try{var pull=new T.Mesh(new T.TorusGeometry(0.022,0.006,8,18,Math.PI),M(0x05070a,0.85));
      pull.position.set(0,-0.29,-0.07);pull.castShadow=true;knee.add(pull);}catch(e){} /* pull loop */
    return pivot;
  }
  var armL=arm(-1),armR=arm(1),legL=leg(-1),legR=leg(1);
  /* v107 AK held in hands at the armory/range (low-poly, original) */
  var ak=new T.Group();ak.name="ak-in-hands";ak.visible=false;
  box(ak,0,0,0,0.62,0.075,0.055,0x15181c,0.5);                     /* receiver */
  box(ak,-0.42,0.01,0,0.24,0.09,0.05,0x3a2a1a,0.8);               /* stock */
  cyl(ak,0.48,0.015,0,0.016,0.016,0.34,0x22262c,0.45,10).rotation.z=Math.PI/2; /* barrel */
  box(ak,0.30,-0.01,0,0.20,0.065,0.06,0x4a3420,0.85);             /* handguard */
  var mag1=box(ak,0.08,-0.13,0,0.07,0.20,0.045,0x101216,0.55);mag1.rotation.z=0.28;
  var mag2=box(ak,0.15,-0.24,0,0.065,0.14,0.045,0x101216,0.55);mag2.rotation.z=0.5;
  var grip=box(ak,-0.14,-0.10,0,0.055,0.15,0.05,0x1c2129,0.7);grip.rotation.z=0.35;
  box(ak,0.60,0.06,0,0.025,0.07,0.02,0x0a0c0f,0.5);               /* front sight */
  box(ak,-0.05,0.065,0,0.09,0.035,0.03,0x0a0c0f,0.5);             /* rear sight */
  ak.position.set(0.02,0.30,0.30);ak.rotation.set(0.06,-0.12,-0.10);
  torso.add(ak);
  /* v107 normal mode: holstered training pistol + handcuffs on belt */
  var holster=new T.Group();holster.name="officer-holstered-training-weapon";
  box(holster,0,0,0,0.075,0.24,0.11,0x111417,0.65);
  box(holster,0,0.10,0.01,0.055,0.16,0.07,0x2b333d,0.45);
  box(holster,0.01,0.20,0.01,0.045,0.07,0.055,0x15181c,0.5);
  box(holster,0,0.02,0.065,0.08,0.035,0.018,0xc9a227,0.4);
  holster.position.set(0.255,-0.02,0.03);holster.rotation.z=-0.10;hips.add(holster);
  var cuffs=new T.Group();cuffs.name="officer-handcuffs";
  [-0.045,0.045].forEach(function(x){
    try{var ringM=new T.Mesh(new T.TorusGeometry(0.045,0.009,8,24),M(0xc0ccd4,0.3));
      ringM.position.set(x,0,0);ringM.castShadow=true;cuffs.add(ringM);}catch(e){}});
  box(cuffs,0,0.055,0,0.035,0.035,0.025,0x8a97a3,0.35);
  cuffs.position.set(-0.255,0.02,0.04);cuffs.rotation.y=0.35;hips.add(cuffs);
  applyChibi103(T,mat,{g:g,hips:hips,torso:torso,headG:headG,armL:armL,armR:armR,legL:legL,legR:legR},false);
  g.scale.setScalar(safeHeight(av.height)*SECURITY103.scale); /* v107 big officer, same scale as partner */
  /* v107 visibility: no frustum culling on animated scaled parts, every
     mesh opaque + double-sided (except the feathered photo face shell),
     plus a soft gold rim light so the officer is always readable. */
  g.traverse(function(o){
    if(o.name!=="photo-face-shell"&&o.name!=="ak-in-hands")o.visible=true;
    if(o.isMesh){o.frustumCulled=false;o.castShadow=true;
      if(o.material&&o.renderOrder!==3){o.material.transparent=false;o.material.opacity=1;
        o.material.depthTest=true;o.material.depthWrite=true;o.material.side=T.DoubleSide;}}
  });
  try{var rim=new T.PointLight(0xffd9a0,0.55,4.5,1.6);rim.position.set(0,2.25,0.7);g.add(rim);}catch(e){}
  return {g:g,hips:hips,torso:torso,headG:headG,armL:armL,armR:armR,legL:legL,legR:legR,ak:ak,holster:holster,cuffs:cuffs,elbowL:armL.children[3],elbowR:armR.children[3],kneeL:legL.children[2],kneeR:legR.children[2]};
}
/* v107 companion character: same face/hair as the uploaded reference photo
   (assets/companion-face.webp crop, or window.COMPANION_FACE standalone),
   long dark-brown wavy hair, professional closed black security shirt,
   vest, trousers and boots — inspired by the photo, not sexualised.
   German + Iran flag patches on both upper arms, SECURITY patch, radio. */
function buildCompanion(T,mat){
  if(CharactersV113){ /* v113 stylized reference officer (female) */
    var cp113=CharactersV113.buildCharacter113(T,mat,"officer-female",
      {expression:"happy"});
    cp113.g.name="companion-character";
    cp113.g.scale.setScalar(SECURITY103.scale);
    return cp113;}
  var g=new T.Group();g.name="companion-character";g.visible=true;
  var skin=0xe0ac7e,hairC=0x11100f,uni=SECURITY103.blue,vest=SECURITY103.darkBlue,gold=SECURITY103.gold; /* v107 blue uniform like officer */
  function M(c,r){var m=mat(c,r==null?0.82:r);
    try{m.emissive=new T.Color(c);m.emissiveIntensity=0.10;}catch(e){}
    m.transparent=false;m.opacity=1;m.depthTest=true;m.depthWrite=true;m.side=T.DoubleSide;
    return m;}
  function sph(parent,x,y,z,rx,ry,rz,c,r){
    var m=new T.Mesh(new T.SphereGeometry(1,18,14),M(c,r));
    m.position.set(x,y,z);m.scale.set(rx,ry,rz);m.castShadow=true;parent.add(m);return m;}
  function cyl(parent,x,y,z,rt,rb,h,c,r,seg){
    var m=new T.Mesh(new T.CylinderGeometry(rt,rb,h,seg||18),M(c,r));
    m.position.set(x,y,z);m.castShadow=true;parent.add(m);return m;}
  function box(parent,x,y,z,w,h,d,c,r){
    var m=new T.Mesh(new T.BoxGeometry(w,h,d),M(c,r));
    m.position.set(x,y,z);m.castShadow=true;parent.add(m);return m;}
  function limb(parent,x,y,z,len,r1,r2,c){
    cyl(parent,x,y-len/2,z,r1,r2,len,c,0.85);sph(parent,x,y,z,r1,r1*0.9,r1,c,0.85);}
  function flagPatch(parent,side,y,cols){
    try{
      var cv=document.createElement("canvas");cv.width=256;cv.height=144;
      var x=cv.getContext("2d");
      cols.forEach(function(col,i){x.fillStyle=col;x.fillRect(0,i*48,256,48);});
      x.fillStyle="rgba(0,0,0,0.14)";for(var fy=6;fy<144;fy+=10)x.fillRect(0,fy,256,2);
      x.strokeStyle="#c9a227";x.lineWidth=10;x.strokeRect(5,5,246,134);
      var tex=new T.CanvasTexture(cv);tex.encoding=T.sRGBEncoding;tex.anisotropy=8;
      var thetaC=side>0?Math.PI/2:-Math.PI/2,thetaLen=1.6;
      var m=new T.Mesh(new T.CylinderGeometry(0.060,0.058,0.056,24,1,true,thetaC-thetaLen/2,thetaLen),
        new T.MeshStandardMaterial({map:tex,roughness:0.85,metalness:0,
          polygonOffset:true,polygonOffsetFactor:-2}));
      m.position.set(0.012*side,y,0);m.castShadow=true;
      m.name=cols[0]==="#0a0a0a"?"companion-german-flag":"companion-iran-flag";
      parent.add(m);
    }catch(e){}
  }
  var hips=new T.Group();hips.position.y=0.94;g.add(hips);
  sph(hips,0,0,0,0.19,0.125,0.135,uni,0.88);
  sph(hips,-0.09,-0.02,-0.08,0.09,0.095,0.07,uni,0.9);
  sph(hips,0.09,-0.02,-0.08,0.09,0.095,0.07,uni,0.9);
  var belt=cyl(hips,0,0.125,0,0.20,0.185,0.09,0x14171c,0.55,28);belt.scale.z=0.82;
  box(hips,0,0.125,0.168,0.10,0.06,0.022,0x2b333d,0.4);
  box(hips,0,0.125,0.18,0.07,0.038,0.012,gold,0.3);
  [-1,1].forEach(function(sd){
    box(hips,0.195*sd,0.05,0.03,0.07,0.14,0.095,0x171d24,0.92);
    box(hips,0.195*sd,0.125,0.03,0.075,0.032,0.10,0x05070a,0.95);});
  var torso=new T.Group();torso.position.y=0.155;hips.add(torso);
  var chest=cyl(torso,0,0.27,0,0.215,0.165,0.54,uni,0.86,24);chest.scale.z=0.70;
  sph(torso,0,0.50,0,0.23,0.105,0.15,uni,0.86);
  sph(torso,-0.095,0.42,0.10,0.095,0.085,0.06,uni,0.9);
  sph(torso,0.095,0.42,0.10,0.095,0.085,0.06,uni,0.9);
  sph(torso,0,0.15,0.10,0.125,0.15,0.055,uni,0.9);
  box(torso,0,0.30,0.155,0.012,0.42,0.008,0x2b333d,0.95);       /* closed shirt seam */
  for(var bi=0;bi<6;bi++)sph(torso,0,0.13+bi*0.07,0.162,0.010,0.010,0.006,gold,0.35); /* buttons */
  var vestF=box(torso,0,0.26,0.135,0.38,0.44,0.07,vest,0.94);vestF.rotation.x=0.04;
  box(torso,0,0.26,-0.135,0.38,0.44,0.07,vest,0.94);
  [0.44,0.36,0.28,0.20].forEach(function(y){
    box(torso,0,y,0.175,0.34,0.024,0.014,0x05070a,0.95);
    box(torso,0,y,-0.175,0.34,0.024,0.014,0x05070a,0.95);});    /* MOLLE */
  [-0.12,0,0.12].forEach(function(x){
    box(torso,x,0.12,0.185,0.10,0.15,0.05,0x171d24,0.94);
    box(torso,x,0.19,0.19,0.10,0.032,0.055,0x05070a,0.95);});
  box(torso,0,0.29,0.182,0.018,0.40,0.010,gold,0.35);           /* gold zip */
  [-0.22,0.22].forEach(function(x){
    var ep=box(torso,x,0.575,0,0.16,0.032,0.12,uni,0.86);ep.rotation.z=x<0?0.16:-0.16;
    box(torso,x,0.60,0,0.095,0.012,0.05,gold,0.4);});           /* epaulettes */
  try{
    var pc=document.createElement("canvas");pc.width=256;pc.height=64;
    var px=pc.getContext("2d");
    px.fillStyle="#10151d";px.fillRect(0,0,256,64);
    px.strokeStyle="#c9a227";px.lineWidth=5;px.strokeRect(4,4,248,56);
    px.fillStyle="#f5d76e";px.font="bold 34px Arial";px.textAlign="center";
    px.textBaseline="middle";px.fillText("SECURITY",128,34);
    var ptex=new T.CanvasTexture(pc);ptex.encoding=T.sRGBEncoding;
    var patch=new T.Mesh(new T.PlaneGeometry(0.22,0.055),
      new T.MeshStandardMaterial({map:ptex,roughness:0.8}));
    patch.position.set(0,0.475,0.172);torso.add(patch);
  }catch(e){}
  box(torso,0.14,0.42,0.175,0.095,0.032,0.014,0xd8d8d8,0.35);  /* name tag */
  box(torso,-0.25,0.39,0.09,0.07,0.19,0.055,0x111417,0.55);     /* radio */
  cyl(torso,-0.25,0.585,0.09,0.007,0.007,0.20,0x111417,0.5,8);
  sph(torso,-0.25,0.50,0.122,0.016,0.016,0.011,0x2e7d46,0.4);
  var neck=cyl(torso,0,0.635,0,0.055,0.07,0.14,skin,0.6);
  var collar=cyl(torso,0,0.59,0,0.105,0.125,0.065,uni,0.86,20);collar.scale.z=0.85;
  var headG=new T.Group();headG.position.y=0.675;torso.add(headG);
  sph(headG,0,0.165,-0.004,0.105,0.135,0.112,skin,0.58);
  sph(headG,0,0.055,0.014,0.086,0.08,0.092,skin,0.58);
  sph(headG,0,0.008,0.068,0.042,0.03,0.038,skin,0.58);
  sph(headG,-0.108,0.155,0,0.018,0.04,0.028,skin,0.6);
  sph(headG,0.108,0.155,0,0.018,0.04,0.028,skin,0.6);
  var procFace=new T.Group();headG.add(procFace);
  if(CharacterFaceV107)CharacterFaceV107.enhanceFace(T,procFace,"female",{sph:sph,box:box});
  sph(procFace,0,0.135,0.11,0.02,0.048,0.032,skin,0.55);
  sph(procFace,0,0.048,0.10,0.038,0.013,0.016,0xa8504c,0.5);
  sph(procFace,0,0.034,0.098,0.032,0.011,0.014,0xb96a5e,0.52);
  [-0.045,0.045].forEach(function(x){
    sph(procFace,x,0.20,0.102,0.028,0.019,0.015,0xf4f1ea,0.35);
    sph(procFace,x,0.20,0.115,0.014,0.014,0.008,0x2a1a10,0.3);
    sph(procFace,x,0.20,0.122,0.0065,0.0065,0.004,0x0a0a0a,0.25);
    var brow=box(procFace,x,0.245,0.106,0.06,0.012,0.015,0x241610,0.9);
    brow.rotation.z=x<0?-0.12:0.12;
    var lash=box(procFace,x,0.222,0.108,0.058,0.007,0.01,0x14100c,0.85);
    lash.rotation.z=x<0?0.08:-0.08;});
  /* black high ponytail like the couple reference: crown, swept front
     strands, tied ponytail falling behind the shoulder. Professional. */
  sph(headG,0,0.235,-0.02,0.118,0.105,0.12,0x11100f,0.92);
  sph(headG,0,0.29,0.03,0.09,0.035,0.065,0x171412,0.92);
  sph(headG,0.075,0.30,-0.085,0.055,0.055,0.055,0x11100f,0.94);      /* ponytail tie */
  var pony=box(headG,0.13,-0.02,-0.14,0.11,0.62,0.075,0x11100f,0.94);
  pony.rotation.z=-0.10;pony.rotation.x=0.05;pony.name="companion-ponytail";pony.scale.set(0.72,1,0.72);for(var py=0;py<7;py++)sph(headG,0.125+py*0.008,0.22-py*0.085,-0.14-py*0.004,0.052-py*0.003,0.075,0.042,py%2?0x171412:0x11100f,0.94);
  sph(headG,0.16,-0.33,-0.15,0.055,0.09,0.045,0x171412,0.94);
  [-1,1].forEach(function(sd){
    sph(headG,0.105*sd,0.16,-0.01,0.035,0.10,0.08,0x11100f,0.92);
    var strand2=box(headG,0.105*sd,-0.02,0.035,0.035,0.28,0.045,0x171412,0.94);
    strand2.rotation.z=sd*0.06;
    for(var wi=0;wi<5;wi++){
      var strand=cyl(headG,(0.10+wi*0.014),0.12-wi*0.09,-0.15+wi*0.008,
        0.006,0.009,0.24,wi%2?0x241d18:0x0d0c0b,0.95,5);
      strand.rotation.z=-0.10;strand.rotation.x=0.05;}
  });
  /* same face photo on a curved shell; procedural fallback */
  (function addCompanionFace(){
    try{
      var src=(typeof window!=="undefined"&&window.COMPANION_FACE)||"assets/companion-face.webp";
      var fg=new T.SphereGeometry(1,48,36,0.12,Math.PI-0.24,Math.PI*0.20,Math.PI*0.80);
      var cv=document.createElement("canvas");cv.width=520;cv.height=520;
      var tex=new T.CanvasTexture(cv);tex.encoding=T.sRGBEncoding;tex.anisotropy=8;
      var fm=new T.MeshStandardMaterial({map:tex,transparent:true,roughness:0.6,metalness:0,
        emissive:0x2a2a2a,emissiveMap:tex,polygonOffset:true,polygonOffsetFactor:-2,depthWrite:false});
      var shell=new T.Mesh(fg,fm);
      shell.position.set(0,0.165,0.0015);shell.scale.set(0.1095,0.1395,0.1165);
      shell.visible=false;shell.renderOrder=3;shell.name="companion-photo-face";
      headG.add(shell);
      var img=new Image();
      img.onload=function(){
        var c=cv.getContext("2d");c.clearRect(0,0,520,520);
        try{c.filter="contrast(1.04) saturate(1.03) brightness(1.01)";}catch(e){}
        c.drawImage(img,0,0,520,520);
        try{c.filter="none";}catch(e){}
        c.globalCompositeOperation="destination-in";
        var gr=c.createRadialGradient(260,262,110,260,268,268);
        gr.addColorStop(0,"rgba(0,0,0,1)");gr.addColorStop(0.70,"rgba(0,0,0,1)");
        gr.addColorStop(0.90,"rgba(0,0,0,0.55)");gr.addColorStop(1,"rgba(0,0,0,0)");
        c.fillStyle=gr;c.save();c.translate(260,268);c.scale(0.90,1);c.translate(-260,-268);
        c.fillRect(0,0,520,520);c.restore();
        c.globalCompositeOperation="source-over";
        tex.needsUpdate=true;shell.visible=true;procFace.visible=true; /* v107 base face stays under photo */
        if(S)S.companionFaceReady=true;
      };
      img.onerror=function(){shell.visible=false;procFace.visible=true;};
      img.src=src;
    }catch(e){procFace.visible=true;}
  })();
  function arm(side){
    var pivot=new T.Group();pivot.position.set(0.25*side,0.52,0);torso.add(pivot);
    sph(pivot,0,0,0,0.08,0.085,0.08,uni,0.86);
    limb(pivot,0.012*side,0,0,0.28,0.06,0.05,uni);
    var elbow=new T.Group();elbow.position.set(0.018*side,-0.28,0);
    elbow.rotation.x=-0.16;pivot.add(elbow);
    limb(elbow,0,0,0,0.25,0.047,0.038,uni);
    sph(elbow,0,-0.275,0.01,0.043,0.058,0.035,0x0a0c0f,0.72);   /* glove */
    box(elbow,0,-0.248,0.04,0.068,0.032,0.016,0x171d24,0.65);
    [-0.03,-0.01,0.01,0.03].forEach(function(fx,fi){
      var fl=[0.055,0.068,0.065,0.05][fi];
      cyl(elbow,fx,-0.32-fl/2,0.016,0.0095,0.008,fl,0x0a0c0f,0.72,10);});
    flagPatch(pivot,side,-0.095,["#0a0a0a","#dd0000","#ffcc00"]); /* Germany */
    flagPatch(pivot,side,-0.165,["#239f40","#ffffff","#da0000"]); /* Iran */
    return pivot;
  }
  function leg(side){
    var pivot=new T.Group();pivot.position.set(0.098*side,-0.055,0);hips.add(pivot);
    limb(pivot,0,0,0,0.40,0.078,0.058,uni);                      /* trousers */
    var knee=new T.Group();knee.position.y=-0.40;pivot.add(knee);
    limb(knee,0,0,0,0.38,0.054,0.04,uni);
    box(pivot,0.078*side,-0.19,0.01,0.032,0.15,0.12,0x141a21,0.92); /* cargo pocket */
    box(knee,0,-0.02,0.055,0.105,0.065,0.036,0x0a0c0f,0.7);     /* knee pad */
    box(knee,0,-0.445,0.05,0.105,0.03,0.28,0x0a0c0f,0.6);       /* boot sole */
    sph(knee,0,-0.425,0.15,0.053,0.038,0.068,0x15181c,0.5);     /* toe */
    var shaft=cyl(knee,0,-0.355,0,0.058,0.053,0.16,0x111417,0.6,20);shaft.scale.z=1.18;
    for(var li=0;li<4;li++)[-1,1].forEach(function(sd){
      var lace=cyl(knee,0,-0.30-li*0.03,0.075,0.004,0.004,0.075,0x05070a,0.85,6);
      lace.rotation.z=sd*0.72;});
    return pivot;
  }
  var armL=arm(-1),armR=arm(1),legL=leg(-1),legR=leg(1);
  /* v107 partner training weapon: holstered in normal mode, in hands
     at armory/range; handcuffs on belt for legal §127 missions. */
  var trainingGun=new T.Group();trainingGun.name="partner-training-weapon";trainingGun.visible=false;
  box(trainingGun,0,0,0,0.58,0.07,0.052,0x15181c,0.5);
  box(trainingGun,-0.39,0.01,0,0.22,0.085,0.048,0x3a2a1a,0.8);
  cyl(trainingGun,0.45,0.015,0,0.015,0.015,0.32,0x22262c,0.45,10).rotation.z=Math.PI/2;
  box(trainingGun,0.28,-0.01,0,0.19,0.06,0.056,0x4a3420,0.85);
  var pmag=box(trainingGun,0.07,-0.12,0,0.065,0.19,0.042,0x101216,0.55);pmag.rotation.z=0.28;
  var pgrip=box(trainingGun,-0.13,-0.095,0,0.052,0.14,0.048,0x1c2129,0.7);pgrip.rotation.z=0.35;
  box(trainingGun,0.56,0.055,0,0.022,0.065,0.018,0x0a0c0f,0.5);
  box(trainingGun,-0.04,0.06,0,0.085,0.032,0.028,0x0a0c0f,0.5);
  trainingGun.position.set(0.02,0.30,0.29);trainingGun.rotation.set(0.06,-0.12,-0.10);
  torso.add(trainingGun);
  var holster=new T.Group();holster.name="partner-holstered-training-weapon";
  box(holster,0,0,0,0.07,0.23,0.105,0x111417,0.65);
  box(holster,0,0.095,0.01,0.052,0.15,0.066,0x2b333d,0.45);
  box(holster,0.01,0.19,0.01,0.042,0.065,0.052,0x15181c,0.5);
  box(holster,0,0.02,0.062,0.075,0.032,0.016,gold,0.4);
  holster.position.set(0.24,-0.01,0.03);holster.rotation.z=-0.10;hips.add(holster);
  var cuffs=new T.Group();cuffs.name="partner-handcuffs";
  [-0.042,0.042].forEach(function(x){
    try{var ringM=new T.Mesh(new T.TorusGeometry(0.042,0.008,8,24),M(0xc0ccd4,0.3));
      ringM.position.set(x,0,0);ringM.castShadow=true;cuffs.add(ringM);}catch(e){}});
  box(cuffs,0,0.05,0,0.032,0.032,0.022,0x8a97a3,0.35);
  cuffs.position.set(-0.24,0.03,0.04);cuffs.rotation.y=0.35;hips.add(cuffs);
  applyChibi103(T,mat,{g:g,hips:hips,torso:torso,headG:headG,armL:armL,armR:armR,legL:legL,legR:legR},true);
  g.scale.setScalar(SECURITY103.scale); /* v107 partner exactly officer scale */
  g.traverse(function(o){
    if(o.name!=="companion-photo-face"&&o.name!=="partner-training-weapon")o.visible=true;
    if(o.isMesh){o.frustumCulled=false;o.castShadow=true;
      if(o.material&&o.renderOrder!==3){o.material.transparent=false;o.material.opacity=1;
        o.material.depthTest=true;o.material.depthWrite=true;o.material.side=T.DoubleSide;}}
  });
  try{var rim=new T.PointLight(0xffd9a0,0.45,4,1.6);rim.position.set(0,2.15,0.65);g.add(rim);}catch(e){}
  return {g:g,hips:hips,torso:torso,headG:headG,armL:armL,armR:armR,legL:legL,legR:legR,
    trainingGun:trainingGun,holster:holster,cuffs:cuffs,
    elbowL:armL.children[3],elbowR:armR.children[3],kneeL:legL.children[2],kneeR:legR.children[2]};
}
function animateCompanion(dt){
  if(!S||!S.compChar||!S.comp)return;
  var ch=S.compChar,c=S.comp,p=S.p;
  if(!isFinite(c.x)||!isFinite(c.z)){var t=companionTarget(p);c.x=t.x;c.z=t.z;c.zone=p.zone;}
  ch.g.visible=true;
  ch.g.scale.setScalar(SECURITY103.scale); /* v107 partner same scale */
  var baseY=c.sitting?(p.seatY||0.55)-0.98*0.95+0.42:0;
  ch.g.position.set(c.x,Math.max(0,finiteOr(baseY,0)),c.z);
  ch.g.rotation.y=finiteOr(c.heading,p.heading);
  ch.g.rotation.x=0;
  var A=S.compAnim||(S.compAnim={move:0});
  var damp=function(cur,target,rate){return cur+(target-cur)*(1-Math.exp(-dt*(rate||10)));};
  A.move=damp(A.move,c.moving&&!c.sitting?1:0,7);
  var ph=c.phase||0,gait=Math.sin(ph),gait2=Math.sin(ph+Math.PI);
  var breathe=Math.sin(performance.now()/1700)+0.3*Math.sin(performance.now()/850+0.6);
  breathe/=1.3;
  var amp=0.40*A.move;
  ch.hips.position.y=0.94+A.move*Math.abs(Math.cos(ph))*0.018+(1-A.move)*breathe*0.005;
  ch.hips.rotation.z=damp(ch.hips.rotation.z,A.move*gait*0.06,10);
  ch.hips.rotation.y=damp(ch.hips.rotation.y,A.move*gait*0.07,10);
  ch.torso.rotation.y=damp(ch.torso.rotation.y,-A.move*gait*0.10+(1-A.move)*Math.sin(performance.now()/3600)*0.03,9);
  ch.torso.scale.set(1.02+breathe*0.009,1+breathe*0.009,1.05+breathe*0.014); /* v107 feminine fitted torso */
  var legLx,legRx,armLx,armRx,kneeLx,kneeRx,elbLx,elbRx,torsoX,armSpread=0.10;
  if(c.sitting){
    legLx=legRx=-1.42;kneeLx=kneeRx=1.38;
    armLx=armRx=-0.40+breathe*0.02;elbLx=elbRx=-0.55;torsoX=0.05+breathe*0.014;
  }else{
    legLx=gait*amp;legRx=gait2*amp;
    kneeLx=Math.max(0,Math.sin(ph-0.7))*0.55*A.move;
    kneeRx=Math.max(0,Math.sin(ph+Math.PI-0.7))*0.55*A.move;
    armLx=gait2*0.32*A.move+breathe*0.016*(1-A.move);
    armRx=gait*0.32*A.move-breathe*0.016*(1-A.move);
    elbLx=-0.30-Math.max(0,gait2)*0.16*A.move;
    elbRx=-0.30-Math.max(0,gait)*0.16*A.move;
    torsoX=0.03*(1-A.move)+A.move*0.05;
  }
  if(S.loveT>0){armLx=-1.15;armRx=-1.15;elbLx=-0.5;elbRx=-0.5;armSpread=0.55;}
  if(S.punchT>0){armRx=-1.55;elbRx=-0.05;torsoX=0.22;}
  var nearArmory=p.zone==="apartment"&&Math.hypot(p.x-5.4,p.z+0.8)<2.4;
  if(ch.trainingGun)ch.trainingGun.visible=nearArmory||!!S.range||S.weaponT>0;
  if(ch.holster)ch.holster.visible=equipmentEquipped("holster-training");
  if(ch.cuffs)ch.cuffs.visible=equipmentEquipped("handcuffs");
  if(ch.trainingGun&&ch.trainingGun.visible&&!c.moving&&!c.sitting){
    armLx=-0.95;armRx=-0.75;elbLx=-0.45;elbRx=-0.85;torsoX=0.08;}
  ch.legL.rotation.x=damp(ch.legL.rotation.x,legLx,14);
  ch.legR.rotation.x=damp(ch.legR.rotation.x,legRx,14);
  ch.armL.rotation.x=damp(ch.armL.rotation.x,armLx,12);
  ch.armR.rotation.x=damp(ch.armR.rotation.x,armRx,12);
  if(ch.kneeL)ch.kneeL.rotation.x=damp(ch.kneeL.rotation.x,kneeLx,14);
  if(ch.kneeR)ch.kneeR.rotation.x=damp(ch.kneeR.rotation.x,kneeRx,14);
  if(ch.elbowL)ch.elbowL.rotation.x=damp(ch.elbowL.rotation.x,elbLx,12);
  if(ch.elbowR)ch.elbowR.rotation.x=damp(ch.elbowR.rotation.x,elbRx,12);
  ch.torso.rotation.x=damp(ch.torso.rotation.x,torsoX,9);
  if(S.loveT>0){ /* hug: both arms forward around officer, head tilt kiss */
    ch.armL.rotation.x=damp(ch.armL.rotation.x,-1.15,8);
    ch.armR.rotation.x=damp(ch.armR.rotation.x,-1.15,8);
    ch.armL.rotation.z=damp(ch.armL.rotation.z,0.55,8);
    ch.armR.rotation.z=damp(ch.armR.rotation.z,-0.55,8);
    ch.headG.rotation.z=damp(ch.headG.rotation.z,0.22,6);
    ch.headG.rotation.x=damp(ch.headG.rotation.x,0.12,6);
  }else{
  ch.armL.rotation.z=damp(ch.armL.rotation.z,0.10,8);
  ch.armR.rotation.z=damp(ch.armR.rotation.z,-0.10,8);}
  ch.headG.rotation.y=damp(ch.headG.rotation.y,
    c.moving?0:Math.sin(performance.now()/2800)*0.16,5);
  ch.headG.rotation.z=damp(ch.headG.rotation.z,-ch.hips.rotation.z*0.7,8);
  if(CharactersV113&&ch.face){ /* v113 talk via manager + speech face */
    var talking113=!c.moving&&!c.sitting&&S.loveT<=0&&S.punchT<=0;
    if(talking113&&S.compAnimMgr){
      if(S.compAnimMgr.current()!=="talk")
        S.compAnimMgr.play("talk",{fade:0.3});
      var talkState=S.compAnimMgr.update(dt);
      CharactersV113.applyPose(ch,talkState.pose,0.35);}
    var blinkC=CharactersV113.blinkAt(performance.now()/1000+1.3);
    var speech113=CharactersV113.speechWeights(
      performance.now()/1000,talking113);
    CharactersV113.retargetFace(ch,Object.assign(speech113,
      {eyeOpenL:1-blinkC*0.92,eyeOpenR:1-blinkC*0.92}));}
}


var DESTS=[
 {id:"citizens",fa:"مردم شهر · آموزش Fachkraft",de:"Bürger-Training",zone:"city",x:68,z:-1.8},
 {id:"academy",fa:"آکادمی Fachkraft",de:"Fachkraft-Akademie",zone:"city",x:51.5,z:-4.6},
 {id:"supermarket",fa:"سوپرمارکت",de:"Supermarkt",zone:"city",x:64,z:-4.6},
 {id:"weaponshop",fa:"مغازه اسلحه",de:"Waffengeschäft",zone:"city",x:77,z:-4.6},
 {id:"mall",fa:"مرکز خرید",de:"Einkaufszentrum",zone:"city",x:72,z:-4.6},
 {id:"office",fa:"دفتر امنیت",de:"Sicherheitsbüro",zone:"city",x:56,z:-4.6},
 {id:"home",fa:"ویلای افسر",de:"Officer Villa",zone:"apartment",x:60,z:5.8},
 {id:"hbf",fa:"ایستگاه مرکزی Hbf · سکو و قطار",de:"Hauptbahnhof Hbf · Gleise und Zug",zone:"city",x:92,z:17.1},
 {id:"polizei",fa:"پاسگاه پلیس · بازداشت و StGB",de:"Polizeiwache · Gewahrsam und StGB",zone:"city",x:34,z:-19.4},
 {id:"gericht",fa:"دادگاه و دادستانی · جریمه و اعتراض",de:"Gericht & Staatsanwaltschaft · Geldstrafe/Einspruch",zone:"city",x:38.5,z:-19.4},
 {id:"living-hospital",fa:"بیمارستان",de:"Krankenhaus",zone:"city",x:52,z:-19.6},
 {id:"living-rathaus",fa:"شهرداری",de:"Rathaus",zone:"city",x:65,z:16.8},
 {id:"living-fire",fa:"آتش‌نشانی",de:"Feuerwache",zone:"city",x:34,z:-1.8},
 {id:"living-cinema",fa:"سینما",de:"Kino",zone:"city",x:68,z:-20},
 {id:"living-disco",fa:"دیسکو",de:"Disco",zone:"city",x:80,z:-20},
 {id:"living-airport",fa:"فرودگاه",de:"Flughafen",zone:"city",x:86,z:22},
 {id:"living-harbor",fa:"بندر",de:"Hafen",zone:"city",x:84,z:-29},
 {id:"living-refugee",fa:"اقامتگاه پناهجویان",de:"Flüchtlingsunterkunft",zone:"city",x:40,z:22},
 {id:"living-kirche",fa:"کلیسای شهر طلا · پدر ماتیاس",de:"Goldstadt-Kirche · Pfarrer Matthias",zone:"city",x:47,z:22},
 {id:"living-rotlicht",fa:"خانه طلایی مجاز ۱۸+ · ۶ کارگر بزرگسال",de:"Golden House 18+ · 6 erwachsene Mitarbeitende",zone:"city",x:84,z:28.5},
 {id:"living-stadthalle",fa:"سالن شهر",de:"Stadthalle",zone:"city",x:58,z:16.8},
 {id:"bank127",fa:"بانک شهر طلا",de:"Goldstadt Bank",zone:"city",x:84,z:-4.6},
 {id:"amusement127",fa:"پارک و شهربازی",de:"Park & Rummel",zone:"city",x:52,z:16.5},
 {id:"school127",fa:"مدرسه شهر طلا",de:"Goldstadt-Schule",zone:"city",x:42.5,z:24.8},
 {id:"university127",fa:"دانشگاه شهر طلا",de:"Universität Goldstadt",zone:"city",x:64,z:24.8},
 {id:"market127",fa:"بازار هفتگی",de:"Wochenmarkt",zone:"city",x:60,z:16.5},
 {id:"army127",fa:"پادگان شهر طلا",de:"Kaserne Goldstadt",zone:"city",x:34,z:-8.8},
 {id:"refugee127",fa:"اقامتگاه انسانی پناهجویان",de:"Humane Flüchtlingsunterkunft",zone:"city",x:40,z:21.4},
 {id:"taxi127",fa:"تاکسی‌های زرد",de:"Gelbe Taxis",zone:"city",x:74,z:24.8},
 {id:"cleaning127",fa:"نظافت شهری شهرداری",de:"Städtische Stadtreinigung",zone:"city",x:58,z:10},
 {id:"stadium127",fa:"ورزشگاه شهر طلا",de:"Goldstadt-Stadion",zone:"city",x:92,z:17.5},
 {id:"restaurant127",fa:"رستوران Matteo Rossi",de:"Restaurant Matteo Rossi",zone:"city",x:74,z:-19.4},
 {id:"cemetery127",fa:"گورستان شهر طلا",de:"Friedhof Goldstadt",zone:"city",x:34,z:24.8},
 {id:"mosque127",fa:"مسجد شهر طلا",de:"Moschee Goldstadt",zone:"city",x:53,z:24.8},
 {id:"jobcenter127",fa:"جاب‌سنتر شهر طلا",de:"Jobcenter Goldstadt",zone:"city",x:58,z:-19.4},
 {id:"library127",fa:"کتابخانه شهر طلا",de:"Stadtbibliothek Goldstadt",zone:"city",x:44,z:-19.4},
 {id:"museum127",fa:"موزه شهر طلا",de:"Museum Goldstadt",zone:"city",x:83.5,z:17.1},
 {id:"post127",fa:"اداره پست شهر طلا",de:"Postamt Goldstadt",zone:"city",x:70,z:24.8},
 {id:"mechanic127",fa:"تعمیرگاه مکانیکی شهر طلا",de:"Autowerkstatt Goldstadt",zone:"city",x:44,z:-11},
 {id:"carshop127",fa:"فروشگاه ماشین شهر طلا",de:"Autohaus Goldstadt",zone:"city",x:92,z:-4},
 {id:"bikeshop127",fa:"فروشگاه دوچرخه شهر طلا",de:"Fahrradladen Goldstadt",zone:"city",x:47,z:16.5},
 MAFIA_DEST128];
/* v107 navigation destinations: every district building is a real,
   walkable destination (door coordinates from the registry). */
CITY_BUILDINGS.forEach(function(b){
  var d=buildingDoor(b);
  var cand={id:"dest-"+b.id,fa:b.fa,de:b.de,zone:"city",x:d.x,z:d.z};
  /* v122 duplicate destination cards removed: a building already in
     DESTS by name (academy/supermarket/mall/home/…) is not added again;
     mission code resolves dest-<building> via destIndex122 fallback. */
  if(dedupeCards122(DESTS.concat([cand])).length===DESTS.length)return;
  DESTS.push(cand);
});
function destIndex122(id){
  for(var i=0;i<DESTS.length;i++)if(DESTS[i].id===id)return i;
  var bare=destKey122(id);
  for(var j=0;j<DESTS.length;j++)
    if(destKey122(DESTS[j].id)===bare)return j;
  return -1;}
function currentDest(){return DESTS[(S&&S.destIdx)||0];}
function navTarget(){
  if(S.p.zone==="prison")return {x:120,z:3.8,fa:"در زندان",de:"Gefängnistür",final:currentDest()};
  var d=currentDest();
  if(S.p.zone==="apartment"&&d.zone==="city")return {x:0,z:5.6,fa:"در خروج به خیابان",de:"Ausgang zur Straße",final:d};
  if(S.p.zone==="city"&&d.zone==="apartment")return {x:60,z:5.8,fa:"در خانه",de:"Haustür",final:d};
  if(S.p.zone==="academy")return {x:106,z:5.6,fa:"خروج آکادمی به خیابان",de:"Akademie-Ausgang",final:d};
  if(S.p.zone==="hbf")return {x:140,z:5.2,fa:"خروج Hbf",de:"Hbf-Ausgang",final:d};
  if(S.p.zone==="train")return {x:165,z:1.7,fa:"در قطار · خروج",de:"Zugtür · Aussteigen",final:d};
  if(S.p.zone==="polizei")return {x:185,z:5.2,fa:"خروج پاسگاه پلیس",de:"Polizeiwache-Ausgang",final:d};
  if(S.p.zone==="gericht")return {x:205,z:5.2,fa:"خروج دادگاه",de:"Gericht-Ausgang",final:d};
  return {x:d.x,z:d.z,fa:d.fa,de:d.de,final:d};
}
function navInfo(){
  var t=navTarget(),dx=t.x-S.p.x,dz=t.z-S.p.z;
  var route=routeNext120(S.p,t); /* v121 visible two-leg route */
  return {target:t,dist:route.remaining,straight:Math.hypot(dx,dz),
    angle:Math.atan2(route.point.x-S.p.x,route.point.z-S.p.z),
    route:route};
}

var LOVE_LINES=[
 {fa:"دوستت دارم؛ با تو حتی گشت شهر هم قشنگ است.",de:"Ich liebe dich; mit dir ist sogar die Streife schön."},
 {fa:"تو آرامش منی، همیشه کنارت می‌مانم.",de:"Du bist meine Ruhe, ich bleibe immer bei dir."},
 {fa:"لبخندت بهترین پاداش بعد از هر شیفت است.",de:"Dein Lächeln ist die beste Belohnung nach jeder Schicht."},
 {fa:"با هم خانه می‌سازیم، با هم تا قبولی می‌رویم.",de:"Zusammen bauen wir unser Zuhause und schaffen die Prüfung."},
 {fa:"عشق من، مراقب خودت باش؛ من همیشه اینجام.",de:"Meine Liebe, pass auf dich auf; ich bin immer da."}];

/* ===== v131 runtime: daily life, gym, combat, arrest/search, driving ===== */
function ensureLife129(){
 if(!S.cityRp)S.cityRp=loadCityRp();
 S.cityRp.life129=sanitizeLife129(S.cityRp.life129);
 S.cityRp.driving129=sanitizeDriving129(S.cityRp.driving129);
 S.cityRp.accidents129=sanitizeAccidents129(S.cityRp.accidents129);
 return S.cityRp.life129;}
function saveLife129(){ensureLife129();saveCityRp();refreshHudStats();}
function lifeTick129(dt){
 if(!S||!S.cityRp||S.uiOpen)return;
 var life=ensureLife129();
 var activity=S.driving?"drive":(S.p.moving?(S.input.run?"run":"walk"):"idle");
 var next=needs129(life,dt,activity);
 next.toiletUses=life.toiletUses;next.showers=life.showers;
 next.sleeps=life.sleeps;next.gymSessions=life.gymSessions;
 next.lastGymDay=life.lastGymDay;next.arrests=life.arrests;
 next.searches=life.searches;next.guardBlocks=life.guardBlocks;
 next.kicks=life.kicks;next.strength=life.strength;next.level=life.level;
 S.cityRp.life129=sanitizeLife129(next);
 S.lifeTick129=(S.lifeTick129||0)+dt;
 if(S.lifeTick129>20){S.lifeTick129=0;saveCityRp();
  var n=S.cityRp.life129;
  if(n.energy<25&&S.needToast129!=="tired"){S.needToast129="tired";
   toast("😴 خسته‌ای؛ برو خانه روی تخت بخواب · Müde; zu Hause schlafen");}
  else if(n.bladder>82&&S.needToast129!=="toilet"){S.needToast129="toilet";
   toast("🚽 نیاز به توالت؛ توالت خانه سمت چپ حمام است · WC zu Hause links im Bad");}
  else if(n.hygiene<30&&S.needToast129!=="shower"){S.needToast129="shower";
   toast("🚿 نیاز به حمام و دوش داری · Dusche nötig");}
  else if(n.energy>45&&n.bladder<65&&n.hygiene>45)S.needToast129="";}
}
function needsHtml129(){
 var life=ensureLife129(),lv=strengthLevel129(life.strength);
 function bar(icon,fa,de,val,color){
  return "<div class='t3d-need129'><span>"+icon+" "+fa+" · <small dir='ltr'>"+de+
   "</small></span><b>"+Math.round(val)+"%</b><div class='t3d-progress127'><i style='width:"+
   Math.max(2,Math.min(100,val))+"%;background:"+color+"'></i></div></div>";}
 return bar("⚡","انرژی","Energie",life.energy,"linear-gradient(90deg,#2e9e57,#b6ffc9)")+
  bar("🚽","نیاز توالت","WC-Bedarf",life.bladder,"linear-gradient(90deg,#c9a227,#ff7b00)")+
  bar("🚿","تمیزی بدن","Hygiene",life.hygiene,"linear-gradient(90deg,#2a7fff,#9fd8ef)")+
  "<p>💪 قدرت افسر: <b>"+lv.strength+"</b> · سطح "+lv.level+" · "+lv.fa+
  " · <span dir='ltr'>Kraft "+lv.strength+" · Stufe "+lv.level+" "+lv.de+"</span>"+
  "<br><small>تمرین باشگاه آپارتمان هر روز قدرت را بیشتر می‌کند؛ بعد از تمرین دوش بگیر و بخواب.</small></p>";}
function openLife129(){
 var life=ensureLife129(),drv=S.cityRp.driving129;
 var exBtns=LIFE129.exercises.map(function(e){
  return "<button type='button' class='t3d-chip' data-gym129='"+e.id+"'>"+
   e.icon+" "+e.fa+" "+e.reps+"<br><small dir='ltr'>"+e.de+"</small></button>";}).join("");
 var laws=DRIVING129.laws.map(function(l){
  return "<div class='t3d-card127'><b>"+l.icon+" <span dir='ltr'>"+l.law+"</span></b>"+
   "<p>"+l.fa+"<br><small dir='ltr'>"+l.de+"</small></p></div>";}).join("");
 var p=panel118("<h3>🏠 زندگی روزانه افسر · Alltag des Offiziers</h3>"+
  needsHtml129()+
  "<div class='t3d-row'>"+
  "<button type='button' class='t3d-chip' data-home129='toilet'>🚽 توالت خانه<br><small dir='ltr'>WC benutzen</small></button>"+
  "<button type='button' class='t3d-chip' data-home129='bathroom'>🚿 حمام و دوش<br><small dir='ltr'>Duschen</small></button>"+
  "<button type='button' class='t3d-chip' data-home129='sleep'>😴 خواب روی تخت<br><small dir='ltr'>Schlafen</small></button></div>"+
  "<h3>🏋️ باشگاه آپارتمان · Wohnungs-Gym</h3><p>هر روز تمرین کن تا افسر قوی‌تر شود؛ تمرین روزانه جایزه و قدرت اضافه دارد.</p>"+
  "<div class='t3d-grid127'>"+exBtns+"</div>"+
  "<h3>🚦 قوانین رانندگی و جریمه‌ها · Verkehrsregeln &amp; Bußgelder</h3>"+
  "<p>سرعت شهر ۵۰ km/h · چراغ قرمز توقف کامل · موبایل ممنوع · کمربند اجباری · عابر حق تقدم دارد."+
  "<br><small dir='ltr'>Innerorts 50 km/h · Rot = stoppen · Handy verboten · Gurtpflicht · Fußgänger-Vorrang</small></p>"+
  "<div class='t3d-card127'><b>🧾 سابقه رانندگی تو · Deine Verkehrsakte</b>"+
  "<p>جریمه‌ها: "+money127(drv.finesEur)+" · امتیاز Flensburg: "+drv.points+"/8 · تخلف: "+
  drv.offences+(drv.banMonths?" · ممنوعیت رانندگی: "+drv.banMonths+" ماه":"")+
  "<br><small>مبالغ آموزشی و ساده‌شده‌اند، کاتالوگ رسمی روز نیستند · Trainingswerte, kein amtlicher Katalog</small></p></div>"+
  "<div class='t3d-grid127'>"+laws+"</div>");
 if(!p)return;
 p.querySelectorAll("[data-home129]").forEach(function(b){
  b.addEventListener("click",function(){useHome129(b.dataset.home129);});});
 p.querySelectorAll("[data-gym129]").forEach(function(b){
  b.addEventListener("click",function(){gymTrainRuntime129(b.dataset.gym129);});});
}
function useHome129(kind){
 var life=ensureLife129(),res=null;
 if(kind==="toilet")res=useToilet129(life);
 else if(kind==="bathroom")res=useBathroom129(life);
 else if(kind==="sleep")res=sleep129(life,8);
 if(!res)return;
 S.cityRp.life129=res.state;
 if(kind==="sleep"){energyAdd(100);
  var rw=claimWorldReward("sleep129",0,100,"wiso","خواب کافی افسر","Ausreichend geschlafen");
  toast(res.fa+" · "+res.de+rw.msg);}
 else if(kind==="bathroom"){energyAdd(12);
  var rw2=claimWorldReward("shower129",0,50,"wiso","حمام و بهداشت روزانه","Dusche und Hygiene");
  toast(res.fa+" · "+res.de+rw2.msg);}
 else toast(res.fa+" · "+res.de);
 saveLife129();openLife129();}
function gymTrainRuntime129(exerciseId){
 var life=ensureLife129();
 var res=gymTrain129(life,exerciseId,berlinDay());
 S.cityRp.life129=res.state;
 if(res.ok){energyUse(res.exercise.energy);
  var rw=claimWorldReward("gym129-"+exerciseId,5,100,"verhalten",
   "تمرین روزانه باشگاه آپارتمان: "+res.exercise.fa,
   "Tägliches Wohnungs-Gym: "+res.exercise.de);
  toast(res.fa+" · "+res.de+rw.msg);companionSay("general",true);}
 else toast(res.fa+" · "+res.de);
 saveLife129();openLife129();}
function recordDrivingOffence129(kind,ctx,charge){
 ensureLife129();
 var off=trafficOffence129(kind,ctx||{});
 if(off.fineEur<=0)return off;
 S.cityRp.driving129=drivingRecord129(S.cityRp.driving129,off,
  clockText(S.cityRp?S.cityRp.minutes:600));
 saveCityRp();
 toast("🚔 "+off.fa+" · "+off.de+" ("+off.law+")");
 if(charge!==false){
  var paid=walletSpend(off.fineEur,"جریمه رانندگی آموزشی: "+kind,
   "Trainings-Bußgeld: "+kind);
  if(!paid)toast("جریمه در پرونده ثبت شد؛ پول بازی کافی برای پرداخت فوری نیست · Bußgeld aktenkundig, Spielgeld reicht nicht");}
 refreshHudStats();return off;}
function drivingLawTick129(dt){
 if(!S||!S.driving||S.p.zone!=="city")return;
 var kmh=Math.abs(S.carSpeed||0)*3.6;
 S.speedTick129=(S.speedTick129||0)+dt;
 if(kmh>DRIVING129.cityLimitKmh+5){
  if(S.speedTick129>4){S.speedTick129=0;
   recordDrivingOffence129("speed",{speedKmh:kmh,
    limitKmh:DRIVING129.cityLimitKmh});}}
 else if(S.speedTick129>4)S.speedTick129=0;
 /* red-light crossing: entering an intersection box on red */
 var L=S.cityLife,t=L?L.t:0;
 CITY_INTERSECTIONS.forEach(function(it){
  var d=Math.hypot(S.carX-it.x,S.carZ-it.z);
  var axis=Math.abs(Math.sin(S.carHeading||0))>=
   Math.abs(Math.cos(S.carHeading||0))?"ew":"ns";
  var light=trafficLightFor126(t,axis,it.phase);
  var key="red129-"+it.x+"-"+it.z;
  if(d<2.2&&light==="red"&&Math.abs(S.carSpeed||0)>2&&!S[key]){
   S[key]=true;
   recordDrivingOffence129("red-light",{secondsRed:1.4,danger:true});
   commitOffense("red-light129");}
  if(d>7)S[key]=false;});
}
function combatRuntime129(action){
 if(!S||S.p.zone!=="city"){toast("مشت/لگد/گارد در شهر یا باشگاه آپارتمان · Kampf/Deckung in Stadt oder Gym");return;}
 if(S.driving){toast("از ماشین پیاده شو · Steig aus");return;}
 var life=ensureLife129();
 var best=nearestCitizen(2.6);
 var attacked=!!(best&&(best.state==="emergency"||best.attack129));
 var res=combat129(action,{strength:life.strength,attacked:attacked});
 S.punchT=action==="guard"?0.7:0.5;S.combatAction129=action;
 try{var ctx=ensureAudio();if(ctx){var o=ctx.createOscillator(),g=ctx.createGain();
  o.type="sine";o.frequency.setValueAtTime(action==="guard"?520:300,ctx.currentTime);
  o.frequency.exponentialRampToValueAtTime(action==="guard"?760:70,ctx.currentTime+0.22);
  g.gain.setValueAtTime(0.14,ctx.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001,ctx.currentTime+0.25);
  o.connect(g);g.connect(ctx.destination);o.start();o.stop(ctx.currentTime+0.27);}}catch(e){}
 if(action==="guard"){
  life.guardBlocks++;S.cityRp.life129=life;saveLife129();
  if(best){best.state="talking";best.timer=4;best.attack129=false;}
  bumpReputation("help");
  var rw=claimWorldReward("guard-defense129",10,200,"recht",
   "گارد و دفاع مشروع متناسب §32","Deckung und verhältnismäßige Notwehr §32");
  toast(res.fa+" · "+res.de+" "+res.legalFa+rw.msg);return;}
 if(action==="kick"){life.kicks++;S.cityRp.life129=life;saveLife129();}
 if(!best){toast(action==="kick"?"🦵 لگد به هوا خورد؛ کسی نزدیک نیست · Tritt ins Leere":
  "👊 مشت به هوا خورد؛ کسی نزدیک نیست · Schlag ins Leere");return;}
 best.stunT=action==="kick"?2.8:2.2;best.attack129=false;
 if(best.g)best.g.rotation.x=action==="kick"?-1.15:-0.9;
 reactCitizens("punch");bumpReputation("punch");
 if(res.offense)commitOffense(action==="kick"?"kick129":"punch");
 toast(res.fa+" · "+res.de+" "+res.legalFa);
 companionSay("city",true);}
function arrestRuntime129(ci){
 ci=ci||nearestCitizen(2.8);
 if(!ci){toast("نزدیک شهروند برو · Gehe zu einem Bürger");return;}
 var fresh=!!(ci.crime129||ci.state==="emergency");
 var res=arrestSearch129({freshCrime:fresh,identityUnknown:!ci.identity,
  flightRisk:ci.state==="emergency"});
 var life=ensureLife129();
 if(res.canArrest){life.arrests++;S.cityRp.life129=life;
  ci.arrested129=true;ci.state="talking";ci.timer=8;ci.stunT=0;
  if(ci.g)ci.g.rotation.x=0;
  var rw=claimWorldReward("arrest129-"+ci.identity.id,15,300,"recht",
   "دستگیری موقت قانونی §127 و تحویل پلیس","Vorläufige Festnahme §127, Polizei übergeben");
  toast(res.arrestFa+" · "+res.arrestDe+rw.msg);bumpReputation("mission");}
 else toast(res.arrestFa+" · "+res.arrestDe);
 saveLife129();}
function luggageSearchRuntime129(ci){
 ci=ci||nearestCitizen(2.8);
 if(!ci){toast("نزدیک شهروند و چمدانش برو · Gehe zu Bürger und Gepäck");return;}
 var consent=ci.personality129!=="refuse"&&
  !(ci.identity&&ci.identity.personality==="nervous");
 var res=arrestSearch129({consent:consent,danger:!!ci.crime129,
  policePresent:!!(S.wanted&&S.wanted.stars)});
 var life=ensureLife129();
 if(res.canSearchLuggage){life.searches++;S.cityRp.life129=life;
  var found=ci.crime129?"ابزار سرقت پیدا و به پلیس تحویل شد":"چیز خطرناکی نبود؛ چمدان مرتب برگشت";
  var foundDe=ci.crime129?"Diebeswerkzeug gefunden, Polizei übergeben":
   "Nichts Gefährliches; Gepäck ordentlich zurückgegeben";
  var rw=claimWorldReward("luggage129-"+ci.identity.id,10,200,"recht",
   "بازرسی قانونی چمدان با رضایت و صورت‌جلسه",
   "Rechtmäßige Gepäckkontrolle mit Einwilligung und Protokoll");
  toast(res.searchFa+" نتیجه: "+found+" · "+foundDe+rw.msg);
  bumpReputation("mission");}
 else toast(res.searchFa+" · "+res.searchDe);
 saveLife129();}



function citizenLifeTick129(ci,dt,minutes){
 if(!ci||ci.injured129||ci.crossing129)return;
 if(!ci.needs129)ci.needs129={energy:55+((ci.seed||0)*13)%45,
  bladder:((ci.seed||0)*29)%80,hygiene:45+((ci.seed||0)*17)%55,timer:0};
 var n=ci.needs129,m=dt/60;
 n.energy=Math.max(0,n.energy-0.45*m);n.bladder=Math.min(100,n.bladder+0.8*m);
 n.hygiene=Math.max(0,n.hygiene-0.3*m);
 var night=minutes>=1320||minutes<360;
 if(n.timer>0){n.timer-=dt;ci.moving=false;
  if(n.timer<=0){ci.state="walking";ci.lifeLabel129="";}
  return;}
 if(night&&n.energy<38){ci.state="sleeping";ci.lifeLabel129="😴 خواب · Schlaf";
  n.timer=18;n.energy=92;ci.moving=false;return;}
 if(n.bladder>88){ci.state="toilet";ci.lifeLabel129="🚽 توالت · WC";
  n.timer=7;n.bladder=0;n.hygiene=Math.min(100,n.hygiene+8);ci.moving=false;return;}
 if(n.hygiene<28){ci.state="shower";ci.lifeLabel129="🚿 حمام · Dusche";
  n.timer=10;n.hygiene=100;ci.moving=false;return;}
 if(n.energy<24){ci.state="sleeping";ci.lifeLabel129="😴 خسته، خواب · Müde, Schlaf";
  n.timer=16;n.energy=90;ci.moving=false;return;}
 ci.lifeLabel129="";}
function companionLifeTick129(dt){
 if(!S||!S.comp||S.driving||S.uiOpen)return;
 if(S.p.zone!=="apartment"){S.compLife129=null;return;}
 S.compLifeNext129=(S.compLifeNext129||35)-dt;
 if(!S.compLife129&&S.compLifeNext129<=0){
  var acts=[{id:"toilet",x:-5.55,z:2.72,fa:"همراه به توالت خانه رفت",de:"Partnerin geht ins WC"},
   {id:"bathroom",x:-5.55,z:4.65,fa:"همراه حمام و دوش گرفت",de:"Partnerin duscht"},
   {id:"gym",x:3.05,z:-2.8,fa:"همراه در باشگاه آپارتمان تمرین می‌کند",de:"Partnerin trainiert im Gym"},
   {id:"sleep",x:-4.6,z:-3.4,fa:"همراه خسته است و روی تخت خوابید",de:"Partnerin schläft im Bett"}];
  S.compLife129=acts[Math.floor(Math.random()*acts.length)];
  S.compLife129.timer=9;S.compLifeNext129=55+Math.random()*35;
  toast("🏠 "+S.compLife129.fa+" · "+S.compLife129.de);}
 if(S.compLife129){
  var a=S.compLife129,dx=a.x-S.comp.x,dz=a.z-S.comp.z,d=Math.hypot(dx,dz);
  if(d>0.35){S.comp.x+=dx/d*Math.min(d,2.2*dt);S.comp.z+=dz/d*Math.min(d,2.2*dt);
   S.comp.heading=Math.atan2(dx,dz);S.comp.moving=true;S.comp.sitting=false;}
  else{S.comp.moving=false;S.comp.sitting=a.id==="toilet"||a.id==="sleep";
   S.comp.pose=a.id==="sleep"?"lie":(a.id==="toilet"?"sit":null);
   a.timer-=dt;if(a.timer<=0){S.compLife129=null;S.comp.sitting=false;S.comp.pose=null;}}}}
function ensureAccident129(){
 ensureLife129();
 if(!S.accident129)S.accident129={active:null,responders:[],
  distractedNext:25,pedestrianNext:16,crossing:null,seq:0,
  cooldown:{},helpStep:0};
 return S.accident129;}
function honkSound129(){
 if(CityAudio131&&CityAudio131.play("honk"))return;
 try{var ctx=ensureAudio();if(!ctx)return;
  [370,466].forEach(function(f){var o=ctx.createOscillator(),g=ctx.createGain();
   o.type="square";o.frequency.value=f;
   g.gain.setValueAtTime(0.0001,ctx.currentTime);
   g.gain.exponentialRampToValueAtTime(0.055,ctx.currentTime+0.03);
   g.gain.setValueAtTime(0.055,ctx.currentTime+0.28);
   g.gain.exponentialRampToValueAtTime(0.0001,ctx.currentTime+0.38);
   o.connect(g);g.connect(ctx.destination);o.start();o.stop(ctx.currentTime+0.4);});
 }catch(e){}}
function playerHonk129(){
 if(!S||!S.driving){toast("بوق فقط داخل ماشین؛ اول سوار شو · Hupe nur im Auto");return;}
 honkSound129();
 var car={x:S.carX,z:S.carZ,heading:S.carHeading,speed:S.carSpeed};
 var moved=0;
 if(S.cityLife)S.cityLife.citizens.forEach(function(ci){
  var d=honkDecision129(car,ci);
  if(d.ahead){moved++;var side=ci.x>=S.carX?1:-1;
   ci.x+=side*0.8;ci.state="walking";ci.timer=2;}});
 toast(moved?"📯 بوق هشدار؛ عابر کنار رفت · Hupe: Fußgänger macht Platz":
  "📯 بوق · Hupe — مسیر آزاد است");}
function carLabel129(car,index,isPlayer){
 var pr=vehicleProfile129(isPlayer?"player":car.type);
 return {labelFa:pr.fa,labelDe:pr.de,
  plate:vehiclePlate129(isPlayer?"player":car.type,index),
  driver:isPlayer?"ایمان رشیدی · Iman Rashidi":
   (car.type==="taxi"?"مورات · Murat":(car.type==="police"?"پلیس لنا مایر · Lena Meyer":
   (car.type==="ambulance"?"دکتر سارا · Dr. Sara":
   (car.type==="fire"?"مارکو آتش‌نشان · Marco":"شهروند شهر طلا · Bürger"))))};}
function placeName129(x,z){
 var d=districtAt(x,z);
 return {fa:d?d.fa:"خیابان شهر طلا",de:d?d.de:"Straße in Goldstadt"};}
function buildResponderMesh129(kind){
 if(!window.THREE||!S.cityScene)return null;
 var T=window.THREE,g=new T.Group();
 var col=kind==="police"?0x2f4d7d:(kind==="ambulance"?0xffffff:
  (kind==="fire"?0xb03030:0xf2c14e));
 function bx(x,y,z,w,h,d,c){var m=new T.Mesh(new T.BoxGeometry(w,h,d),
  new T.MeshStandardMaterial({color:c,roughness:0.55,metalness:0.15}));
  m.position.set(x,y,z);m.castShadow=true;g.add(m);return m;}
 bx(0,0.55,0,4.4,0.75,1.9,col);bx(-0.25,1.18,0,2.2,0.65,1.7,0x16283a);
 bx(1.75,0.62,0,0.75,0.55,1.8,col);
 if(kind==="ambulance")bx(-0.4,0.95,0.97,1.4,0.28,0.04,0xd92323);
 if(kind==="police")bx(0,0.72,0.97,3.6,0.18,0.04,0xd9a441);
 if(kind==="fire")bx(-0.6,1.05,0,2.6,0.35,1.5,0xd8dde3);
 if(kind==="tow")bx(-0.8,1.05,0,2.4,0.25,0.35,0x333a42);
 [[-1.45,-0.82],[1.45,-0.82],[-1.45,0.82],[1.45,0.82]].forEach(function(w){
  var wh=new T.Mesh(new T.CylinderGeometry(0.38,0.38,0.28,16),
   new T.MeshStandardMaterial({color:0x111318,roughness:0.8}));
  wh.rotation.x=Math.PI/2;wh.position.set(w[0],0.38,w[1]);g.add(wh);});
 var beacon=new T.MeshStandardMaterial({color:0x2255ff,emissive:0x2255ff,
  emissiveIntensity:2,roughness:0.35});
 var bb=new T.Mesh(new T.BoxGeometry(1.0,0.22,0.55),beacon);
 bb.position.set(-0.25,1.62,0);g.add(bb);g.userData.beacon129=beacon;
 g.visible=false;S.cityScene.add(g);return g;}
function spawnResponders129(acc){
 var A=ensureAccident129();
 A.responders.forEach(function(r){if(r.mesh)r.mesh.visible=false;});
 A.responders=acc.units.map(function(u,i){
  var s=ACCIDENT129.services[u.kind];
  var r={kind:u.kind,x:s.x,z:s.z,heading:0,speed:0,state:"drive",
   workT:0,etaSec:u.etaSec,mesh:buildResponderMesh129(u.kind),
   targetX:acc.x+(i%2?3.4:-3.4),targetZ:acc.z+(i<2?2.6:-2.6)};
  if(r.mesh){r.mesh.position.set(r.x,0,r.z);r.mesh.visible=true;}
  return r;});}
function finishAccident129(cleared){
 var A=ensureAccident129(),acc=A.active;if(!acc)return;
 var hist=S.cityRp.accidents129;
 hist.total++;hist.claims++;hist.totalDamageEur+=acc.totalEur||0;
 if(acc.pedestrian)hist.pedestrian++;
 if(acc.helped)hist.helped++;
 hist.list.push({id:acc.id,time:acc.time,placeFa:acc.placeFa,
  placeDe:acc.placeDe,totalEur:acc.totalEur||0,
  pedestrian:!!acc.pedestrian,helped:!!acc.helped});
 S.cityRp.accidents129=sanitizeAccidents129(hist);saveCityRp();
 A.responders.forEach(function(r){if(r.mesh)r.mesh.visible=false;});
 A.responders=[];A.active=null;A.helpStep=0;
 toast(cleared?"✅ صحنه تصادف باز شد؛ گزارش و بیمه ثبت شد · Unfallstelle frei, Bericht und Versicherung gespeichert":
  "🧾 پرونده تصادف ثبت شد · Unfallakte gespeichert");
 refreshHudStats();}
function createAccident129(a,b,ctx){
 ctx=ctx||{};var A=ensureAccident129();
 if(A.active)return A.active;
 var imp=impact129(a,b);
 var zoneA=impactZone129(a,imp.nx,imp.nz,false);
 var zoneB=impactZone129(b,imp.nx,imp.nz,true);
 var dmgA=damage129(a,imp.deltaVKmhA,zoneA);
 var dmgB=damage129(b,imp.deltaVKmhB,zoneB);
 var injA=occupantInjury129(imp.deltaVKmhA,true);
 var injB=occupantInjury129(imp.deltaVKmhB,true);
 var fault=fault129(a,b,ctx);
 var ins=insurance129(dmgA,dmgB,fault);
 var x=(a.x+b.x)/2,z=(a.z+b.z)/2,place=placeName129(x,z);
 A.seq++;
 var la=carLabel129(a,ctx.indexA||0,!!ctx.playerA);
 var lb=carLabel129(b,ctx.indexB||1,!!ctx.playerB);
 var acc={id:"GOLD-UNFALL-"+(1000+A.seq),claimId:"SCHADEN-"+(7000+A.seq),
  kind:"car-car",x:x,z:z,time:clockText(S.cityRp?S.cityRp.minutes:600),
  placeFa:place.fa,placeDe:place.de,
  vehicles:[
   {labelFa:la.labelFa,labelDe:la.labelDe,plate:la.plate,driver:la.driver,
    speedKmh:imp.speedKmhA,damagePct:dmgA.pct,damageEur:dmgA.costEur,
    partsFa:dmgA.parts.map(function(p){return p.fa;}).join("، "),
    partsDe:dmgA.parts.map(function(p){return p.de;}).join(", "),
    injuryFa:injA.fa,injuryDe:injA.de,zoneFa:zoneA.fa,zoneDe:zoneA.de},
   {labelFa:lb.labelFa,labelDe:lb.labelDe,plate:lb.plate,driver:lb.driver,
    speedKmh:imp.speedKmhB,damagePct:dmgB.pct,damageEur:dmgB.costEur,
    partsFa:dmgB.parts.map(function(p){return p.fa;}).join("، "),
    partsDe:dmgB.parts.map(function(p){return p.de;}).join(", "),
    injuryFa:injB.fa,injuryDe:injB.de,zoneFa:zoneB.fa,zoneDe:zoneB.de}],
  faultFa:"ماشین ۱ "+fault.aPct+"٪ · ماشین ۲ "+fault.bPct+"٪ — "+fault.reasonFa,
  faultDe:"Fahrzeug 1 "+fault.aPct+"% · Fahrzeug 2 "+fault.bPct+"% — "+fault.reasonDe,
  law:fault.law,totalEur:ins.totalEur,insurance:ins,
  ambulance:injA.ambulance||injB.ambulance,
  smoke:dmgA.smoke||dmgB.smoke,fuelLeak:dmgA.fuelLeak||dmgB.fuelLeak,
  fire:dmgA.fuelLeak||dmgB.fuelLeak,tow:!dmgA.drivable||!dmgB.drivable,
  playerInvolved:!!(ctx.playerA||ctx.playerB),
  playerSide130:ctx.playerA?"a":(ctx.playerB?"b":null),
  playerFaultPct:ctx.playerA?fault.aPct:(ctx.playerB?fault.bPct:0),
  closingKmh:imp.closingKmh,helped:false,age:0,reported:false};
 acc.units=dispatch129(acc);
 acc.unitsFa=acc.units.map(function(u){return u.icon+" "+u.fa;}).join("، ");
 acc.unitsDe=acc.units.map(function(u){return u.icon+" "+u.de;}).join(", ");
 acc.report=accidentReport129(acc);
 A.active=acc;A.helpStep=0;
 [a,b].forEach(function(car,i){
  var dmg=i?dmgB:dmgA;
  car.crashed129=true;car.hazard129=true;car.speed=0;car.stopped=true;
  car.damage129=Math.min(100,(car.damage129||0)+dmg.pct);
  car.smoke129=dmg.smoke;car.fuelLeak129=dmg.fuelLeak;
  car.drivable129=dmg.drivable;car.distractedT129=0;});
 if(ctx.playerA||ctx.playerB){
  S.carSpeed=0;S.carDamage=Math.min(100,(S.carDamage||0)+
   (ctx.playerA?dmgA.pct:dmgB.pct));}
 spawnResponders129(acc);crashSound(imp.closingKmh>28);
 reactCitizens("accident");
 toast("💥 تصادف واقعی در "+place.fa+"! خسارت "+acc.totalEur.toLocaleString("de-DE")+
  " € · پلیس"+(acc.ambulance?"، آمبولانس":"")+(acc.fire?"، آتش‌نشانی":"")+
  " در راه‌اند · Echter Unfall, Schaden "+acc.totalEur.toLocaleString("de-DE")+" €");
 companionSay("city",true);refreshHudStats();
 return acc;}
function createPedestrianAccident129(car,person,ctx){
 ctx=ctx||{};var A=ensureAccident129();
 if(A.active||person.injured129)return A.active;
 var speedKmh=Math.abs(car.speed||0)*3.6;
 var inj=pedestrianInjury129(speedKmh);
 var dmg=damage129(car,Math.max(6,speedKmh*0.35),
  {id:"front",fa:"جلو",de:"Front"});
 var place=placeName129(person.x,person.z);A.seq++;
 var lc=carLabel129(car,ctx.index||0,!!ctx.player);
 var faultFa=ctx.distracted?"راننده حواس‌پرت بود و عابر را ندید":
  (ctx.pedestrianPhone?"عابر با موبایل ناگهان وارد خیابان شد؛ راننده ترمز کرد ولی دیر شد":
   "بررسی پلیس: سرعت، دید و حق تقدم عابر");
 var faultDe=ctx.distracted?"Fahrer abgelenkt, Fußgänger übersehen":
  (ctx.pedestrianPhone?"Fußgänger mit Handy plötzlich auf der Straße; Fahrer bremste zu spät":
   "Polizei prüft Tempo, Sicht und Fußgänger-Vorrang");
 var acc={id:"GOLD-UNFALL-"+(1000+A.seq),claimId:"SCHADEN-"+(7000+A.seq),
  kind:"pedestrian",x:person.x,z:person.z,
  time:clockText(S.cityRp?S.cityRp.minutes:600),
  placeFa:place.fa,placeDe:place.de,
  vehicles:[{labelFa:lc.labelFa,labelDe:lc.labelDe,plate:lc.plate,
   driver:lc.driver,speedKmh:Math.round(speedKmh),damagePct:dmg.pct,
   damageEur:dmg.costEur,partsFa:dmg.parts.map(function(p){return p.fa;}).join("، "),
   partsDe:dmg.parts.map(function(p){return p.de;}).join(", "),
   injuryFa:"راننده سالم، شوکه",injuryDe:"Fahrer unverletzt, geschockt",
   zoneFa:"جلو",zoneDe:"Front"}],
  pedestrian:{name:person.identity?(person.identity.fa+" · "+person.identity.name):"عابر",
   injuryFa:inj.fa,injuryDe:inj.de,bloodScale:inj.bloodScale,
   bleeding:inj.bleeding,level:inj.level},
  faultFa:faultFa,faultDe:faultDe,law:"StVO §1, §3, §26, §34",
  totalEur:dmg.costEur+inj.level*1800,ambulance:true,smoke:false,
  fuelLeak:false,fire:false,tow:false,playerInvolved:!!ctx.player,
  playerFaultPct:ctx.player?(ctx.pedestrianPhone?35:100):0,
  closingKmh:Math.round(speedKmh),helped:false,age:0,reported:false};
 acc.insurance={aPct:ctx.pedestrianPhone?65:100,bPct:ctx.pedestrianPhone?35:0,
  aDeductibleEur:Math.min(300,dmg.costEur),totalEur:acc.totalEur,
  fa:"بیمه ماشین هزینه درمان و خسارت را بررسی می‌کند؛ فرانشیز کاسکو تا ۳۰۰ €",
  de:"Kfz-Versicherung prüft Behandlung und Schaden; Kasko-Selbstbeteiligung bis 300 €"};
 acc.units=dispatch129(acc);
 acc.unitsFa=acc.units.map(function(u){return u.icon+" "+u.fa;}).join("، ");
 acc.unitsDe=acc.units.map(function(u){return u.icon+" "+u.de;}).join(", ");
 acc.report=accidentReport129(acc);A.active=acc;A.helpStep=0;
 car.crashed129=true;car.hazard129=true;car.speed=0;car.stopped=true;
 car.damage129=Math.min(100,(car.damage129||0)+dmg.pct);
 if(ctx.player){S.carSpeed=0;S.carDamage=Math.min(100,(S.carDamage||0)+dmg.pct);}
 person.injured129=true;person.injury129=inj;person.state="injured";
 person.moving=false;person.stunT=999;person.blood129=inj.bloodScale;
 if(person.g){person.g.rotation.x=-1.35;person.g.position.y=0.12;}
 spawnResponders129(acc);crashSound(speedKmh>25);reactCitizens("medical");
 toast("🚑 عابر زمین افتاد و خون‌ریزی دارد! بانداژ فشاری، گرم نگه دار، ۱۱۲ · Fußgänger gestürzt und blutet! Druckverband, warm halten, 112");
 companionSay("city",true);refreshHudStats();return acc;}
function openAccident129(){
 var A=ensureAccident129(),acc=A.active,hist=S.cityRp.accidents129;
 if(!acc){
  var rows=hist.list.slice().reverse().map(function(x){
   return "<div class='t3d-card127'><b>💥 "+esc126(x.id)+"</b><p>"+esc126(x.time)+
    " · "+esc126(x.placeFa)+" · "+money127(x.totalEur)+
    (x.pedestrian?" · 🚶 عابر":"")+(x.helped?" · ✅ کمک کردی":"")+"</p></div>";}).join("");
  panel118("<h3>🚑 حادثه و بیمه · Unfall &amp; Versicherung</h3>"+
   "<p>الان تصادف فعالی نیست. مجموع پرونده‌ها: "+hist.total+" · خسارت ثبت‌شده: "+
   money127(hist.totalDamageEur)+" · کمک‌های تو: "+hist.helped+"</p>"+
   (rows||"<p>هنوز گزارشی ثبت نشده است.</p>")+
   "<p><small>قانون: توقف، فلاشر و مثلث، کمک به مصدوم، ۱۱۲/۱۱۰، عکس و شاهد، بیمه و گزارش. فرار جرم است.</small></p>");
  return;}
 var steps=accidentSteps129(acc).map(function(s,i){
  var done=i<A.helpStep,current=i===A.helpStep;
  return "<button type='button' class='t3d-chip' data-acc-step129='"+i+"' "+
   (current?"":"disabled")+">"+(done?"✅":s.icon)+" "+(i+1)+". "+s.fa+
   "<br><small dir='ltr'>"+s.de+"</small></button>";}).join("");
 var units=A.responders.map(function(r){
  var u=acc.units.filter(function(x){return x.kind===r.kind;})[0]||{};
  return "<div class='t3d-card127'><b>"+u.icon+" "+esc126(u.fa)+"</b>"+
   "<p>"+esc126(u.taskFa)+"<br><small dir='ltr'>"+esc126(u.de)+" · "+esc126(u.taskDe)+
   "</small><br>"+(r.state==="work"?"✅ در صحنه، در حال کار · Vor Ort":
    "🚨 در راه، حدود "+Math.max(1,Math.round(r.etaSec))+" ثانیه · Unterwegs")+"</p></div>";}).join("");
 var vehicles=acc.vehicles.map(function(v){
  return "<div class='t3d-card127'><b>🚗 "+esc126(v.labelFa)+" · <span dir='ltr'>"+
   esc126(v.plate)+"</span></b><p>راننده: "+esc126(v.driver)+" · سرعت "+v.speedKmh+
   " km/h · ضربه "+esc126(v.zoneFa)+"<br>خسارت <b>"+v.damagePct+"٪</b> · تعمیر "+
   money127(v.damageEur)+" · "+esc126(v.partsFa)+"<br>سرنشین: "+esc126(v.injuryFa)+
   "<br><small dir='ltr'>"+esc126(v.labelDe)+" · "+v.speedKmh+" km/h · Schaden "+
   v.damagePct+"% · "+esc126(v.partsDe)+"</small></p></div>";}).join("");
 var ped=acc.pedestrian?"<div class='t3d-card127'><b>🚶 عابر مصدوم: "+
  esc126(acc.pedestrian.name)+"</b><p>"+esc126(acc.pedestrian.injuryFa)+
  "<br><small dir='ltr'>"+esc126(acc.pedestrian.injuryDe)+"</small></p></div>":"";
 var p=panel118("<h3>💥 تصادف واقعی · Echter Unfall — "+esc126(acc.id)+"</h3>"+
  "<p>📍 "+esc126(acc.placeFa)+" · "+esc126(acc.time)+" · سرعت برخورد "+
  acc.closingKmh+" km/h<br><small dir='ltr'>"+esc126(acc.placeDe)+"</small></p>"+
  vehicles+ped+
  "<div class='t3d-card127'><b>⚖️ تقصیر · Schuld</b><p>"+esc126(acc.faultFa)+
  "<br><small dir='ltr'>"+esc126(acc.faultDe)+" ("+esc126(acc.law)+")</small></p></div>"+
  "<div class='t3d-card127'><b>🛡️ بیمه · Versicherung</b><p>مجموع خسارت "+
  money127(acc.totalEur)+" · شماره خسارت "+esc126(acc.claimId)+"<br>"+
  esc126(acc.insurance.fa)+"<br><small dir='ltr'>"+esc126(acc.insurance.de)+
  "</small></p></div>"+
  "<h3>🚔🚑🚒 نیروهای در راه · Einsatzkräfte</h3><div class='t3d-grid127'>"+units+"</div>"+
  "<h3>✅ قدم‌های درست کمک · Richtige Hilfeschritte</h3>"+
  "<div class='t3d-grid127'>"+steps+"</div>"+
  "<details class='t3d-report129'><summary>🧾 گزارش کامل تصادف · Unfallbericht</summary>"+
  "<pre>"+esc126(acc.report)+"</pre></details>");
 if(!p)return;
 p.querySelectorAll("[data-acc-step129]").forEach(function(b){
  b.addEventListener("click",function(){
   accidentHelpStep129(parseInt(b.dataset.accStep129,10));});});}
function accidentHelpStep129(i){
 var A=ensureAccident129(),acc=A.active;if(!acc||i!==A.helpStep)return;
 var steps=accidentSteps129(acc),step=steps[i];
 A.helpStep++;
 if(step.id==="firstaid"&&S.cityLife){
  S.cityLife.citizens.forEach(function(ci){
   if(ci.injured129){ci.bandaged129=true;ci.blood129=
    Math.max(0.12,(ci.blood129||0.5)*0.45);}});}
 if(step.id==="insurance"&&acc.playerInvolved&&acc.playerFaultPct>0&&
   !acc.deductiblePaid129){
  var ded=(acc.playerSide130==="b"?acc.insurance.bDeductibleEur:
    acc.insurance.aDeductibleEur)||0; /* v131 correct player side */
  acc.deductiblePaid129=true;
  if(ded>0){var paid=walletSpend(ded,"فرانشیز بیمه تصادف","Kasko-Selbstbeteiligung Unfall");
   toast(paid?"🛡️ فرانشیز بیمه "+ded+" € پول بازی پرداخت شد · Selbstbeteiligung bezahlt":
    "🛡️ فرانشیز "+ded+" € در پرونده ماند؛ پول بازی کافی نیست · Selbstbeteiligung offen");}}
 if(A.helpStep>=steps.length){
  acc.helped=true;acc.reported=true;
  var rw=claimWorldReward("accident-help129-"+acc.id,15,300,"verhalten",
   "کمک درست در تصادف: امن‌کردن، کمک اولیه، پلیس، بیمه و گزارش",
   "Richtige Unfallhilfe: sichern, Erste Hilfe, Polizei, Versicherung, Bericht");
  toast("✅ همه قدم‌های کمک انجام شد"+rw.msg);bumpReputation("help");}
 else toast(step.icon+" "+step.fa+" · "+step.de);
 saveCityRp();openAccident129();}
function stepResponders129(dt){
 var A=ensureAccident129(),acc=A.active;if(!acc)return;
 acc.age+=dt;
 A.responders.forEach(function(r){
  if(r.state==="drive"){
   var dx=r.targetX-r.x,dz=r.targetZ-r.z,d=Math.hypot(dx,dz);
   r.etaSec=Math.max(0,d/7.5); /* v131 ETA matches actual drive speed */
   if(d<0.7){r.state="work";r.workT=0;r.speed=0;}
   else{var sp=Math.min(8.5,2.2+d*0.35);r.speed=sp;
    r.x+=dx/d*sp*dt;r.z+=dz/d*sp*dt;r.heading=Math.atan2(dx,dz);}}
  else{r.workT+=dt;r.speed=0;}
  if(r.mesh){r.mesh.position.set(r.x,0,r.z);
   r.mesh.rotation.y=r.heading-Math.PI/2;r.mesh.visible=S.p.zone==="city";
   if(r.mesh.userData.beacon129)r.mesh.userData.beacon129.emissiveIntensity=
    Math.floor(performance.now()/180)%2?2.4:0.25;}});
 var allWork=A.responders.length&&A.responders.every(function(r){
  return r.state==="work";});
 if(acc.playerInvolved&&!acc.reported&&S.p.zone==="city"){
  var pd=Math.hypot(S.p.x-acc.x,S.p.z-acc.z);
  if(pd>28&&!acc.fled129){acc.fled129=true;
   recordDrivingOffence129("hit-and-run",{},false);
   commitOffense("hit-and-run129");
   toast("🚔 فرار از صحنه تصادف! پلیس دنبالت است · Unfallflucht! Polizei verfolgt dich");}}
 if(allWork&&(acc.helped||acc.age>55)){ /* v131 never erase help/injury early */
  if(S.cityLife){
   S.cityLife.cars.forEach(function(car){
    if(car.crashed129){
     if(car.drivable129===false){car.towed129=true;car.crashed129=false;
      car.hazard129=false;car.smoke129=false;car.fuelLeak129=false;
      car.x=88;car.z=18;car.speed=0;car.damage129=0;car.drivable129=true;
      setTimeout(function(){if(car)car.towed129=false;},4000);}
     else{car.crashed129=false;car.hazard129=false;car.smoke129=false;
      car.fuelLeak129=false;}}});
   S.cityLife.citizens.forEach(function(ci){
    if(ci.injured129){ci.injured129=false;ci.state="walking";ci.timer=5;
     ci.stunT=0;ci.blood129=0;ci.bandaged129=false;
     if(ci.g){ci.g.rotation.x=0;ci.g.position.y=0;}
     ci.x=52;ci.z=-17;}});}
  finishAccident129(true);}}
function scheduleAccidentEvents129(dt){
 var A=ensureAccident129();
 if(S.p.zone!=="city"||A.active||!S.cityLife)return;
 A.distractedNext-=dt;A.pedestrianNext-=dt;
 if(A.distractedNext<=0){
  A.distractedNext=100+Math.random()*80;
  var candidates=S.cityLife.cars.filter(function(c){
   return !c.crashed129&&!c.towed129&&Math.abs(c.speed||0)>1.5;});
  if(candidates.length){
   var car=candidates[Math.floor(Math.random()*candidates.length)];
   var ev=distractedDriver129(Math.floor(Math.random()*1000));
   car.distractedT129=Math.max(3,ev.seconds);
   toast("📱 "+ev.fa+" · "+ev.de);}}
 if(A.pedestrianNext<=0&&!A.crossing){
  A.pedestrianNext=55+Math.random()*45;
  var free=S.cityLife.citizens.filter(function(ci){
   return !ci.injured129&&ci.state!=="emergency";});
  if(free.length){
   var ci=free[Math.floor(Math.random()*free.length)];
   ci.crossing129={phase:"to-road",t:0,phone:Math.random()<0.28};
   ci.x=65;ci.z=1.2;ci.heading=0;ci.state="crossing"; /* v131 cross main road lanes z=3.25/5.15 */
   A.crossing=ci;
   toast(ci.crossing129.phone?
    "🚶📱 عابر با موبایل به خط عابر نزدیک می‌شود؛ ماشین‌ها باید بایستند و بوق بزنند":
    "🚶 عابر از خط عابر رد می‌شود؛ ماشین‌ها می‌ایستند و بوق هشدار می‌زنند");}}
 if(A.crossing){
  var p=A.crossing;
  if(p.injured129){A.crossing=null;return;}
  p.crossing129.t+=dt;
  var speed=p.crossing129.phone?1.65:1.15;
  p.z+=speed*dt;p.heading=0;p.moving=true; /* v131 south across both lanes */
  p.phase=(p.phase||0)+dt*7;
  if(p.z>7.4){p.state="walking";p.crossing129=null;A.crossing=null;
   toast("✅ عابر سالم از خیابان رد شد · Fußgänger sicher über die Straße");}}}
function detectCollisions129(){
 var A=ensureAccident129();
 if(A.active||S.p.zone!=="city"||!S.cityLife)return;
 var cars=S.cityLife.cars;
 for(var i=0;i<cars.length;i++)for(var j=i+1;j<cars.length;j++){
  var a=cars[i],b=cars[j];
  if(a.towed129||b.towed129||a.crashed129||b.crashed129)continue;
  if(Math.hypot(a.x-b.x,a.z-b.z)>7)continue;
  var imp=impact129(a,b);
  if(imp.hit&&imp.closingMs>0.55){
   createAccident129(a,b,{indexA:i,indexB:j,
    aDistracted:(a.distractedT129||0)>0,
    bDistracted:(b.distractedT129||0)>0,
    aRedLight:a.light126==="red"&&Math.abs(a.speed||0)>2,
    bRedLight:b.light126==="red"&&Math.abs(b.speed||0)>2});
   return;}
  if(imp.hit&&imp.closingMs<=0.55){
   a.speed=Math.min(a.speed||0,0.4);b.speed=Math.min(b.speed||0,0.4);
   var push=Math.max(0.02,imp.depth/2);
   a.x-=imp.nx*push;a.z-=imp.nz*push;b.x+=imp.nx*push;b.z+=imp.nz*push;}}
 /* player car vs traffic: only while driving is it player fault;
    a parked car hit while the officer is on foot is property damage */
 if(S.driving){
  var player={x:S.carX||64,z:S.carZ||2.6,heading:S.carHeading||Math.PI/2,
   speed:S.driving?(S.carSpeed||0):0,type:"player"};
  for(var k=0;k<cars.length;k++){
   var c=cars[k];if(c.towed129||c.crashed129)continue;
   if(Math.hypot(player.x-c.x,player.z-c.z)>7)continue;
   var pi=impact129(player,c);
   if(pi.hit&&pi.closingMs>0.55){
    createAccident129(player,c,{playerA:true,indexA:99,indexB:k,
     bDistracted:(c.distractedT129||0)>0});
    return;}}}
 /* car vs pedestrian: normal drivers brake in trafficStep; distracted
    or very fast cars can still hit, then help/ambulance/report. */
 var people=S.cityLife.citizens.slice();
 if(S.comp)people.push({x:S.comp.x,z:S.comp.z,identity:null,companion129:true});
 people.push({x:S.p.x,z:S.p.z,identity:null,player129:true});
 for(var ci2=0;ci2<people.length;ci2++){
  var person=people[ci2];
  if(person.injured129)continue;
  for(var cj=0;cj<cars.length;cj++){
   var car=cars[cj];
   if(car.towed129||car.crashed129)continue;
   var d=Math.hypot(car.x-person.x,car.z-person.z);
   var hd=honkDecision129({x:car.x,z:car.z,heading:car.heading,
     speed:car.speed},person); /* v131 ahead/lateral geometry */
   if(d<1.55&&hd.ahead&&Math.abs(car.speed||0)>1.15&&
      ((car.distractedT129||0)>0||Math.abs(car.speed||0)>7)){
    if(person.player129&&!S.officerInjured130){
     createOfficerAccident130(car,{index:cj,
       distracted:(car.distractedT129||0)>0});return;}
    if(person.companion129){
     car.speed=0;car.hazard129=true;
     toast("🚶 ماشین نزدیک همراهت ترمز کرد و بوق زد؛ سالم ماند · Auto bremste und hupte, Partnerin sicher");
     honkSound129();return;}
    if(person.player129)return;
    createPedestrianAccident129(car,person,{index:cj,
     distracted:(car.distractedT129||0)>0,
     pedestrianPhone:!!(person.crossing129&&person.crossing129.phone)});
    return;}}
  if(S.driving){
   var pd2=Math.hypot((S.carX||64)-person.x,(S.carZ||2.6)-person.z);
   if(pd2<1.55&&Math.abs(S.carSpeed||0)>1.15&&
      !person.player129&&!person.companion129){
    var pcar={x:S.carX,z:S.carZ,heading:S.carHeading,speed:S.carSpeed,
     type:"player"};
    createPedestrianAccident129(pcar,person,{player:true,
     pedestrianPhone:!!(person.crossing129&&person.crossing129.phone)});
    return;}}}}
function stepAccidents129(dt){
 if(!S||S.p.zone!=="city")return;
 ensureAccident129();
 scheduleAccidentEvents129(dt);
 detectCollisions129();
 stepResponders129(dt);
 drivingLawTick129(dt);}


/* ===== v131 runtime: world time/seasons, officer injury, car theft,
   hospital/interiors, dynamic incidents, faction war, appearance ===== */
function worldNow130(){
 /* Server-authoritative: if a Supabase config is present the offset
    comes from world_time_v1; offline the last server time continues
    locally (monotonic) and is honestly marked offline. */
 if(!S.worldSync130){
   var saved=null;
   try{saved=JSON.parse(localStorage.getItem("ihk-world-time-v131")||"null");}catch(e){}
   var base=saved&&isFinite(saved.serverMs)?saved.serverMs:
     (S.cityRp&&S.cityRp.worldMs130)||(600/1440)*600000;
   S.worldSync130={serverMsAtSync:base,monoAtSync:performance.now(),
     offsetMs:0,online:false};}
 var w=interpolate130(S.worldSync130,performance.now());
 if(w&&S.cityRp){S.cityRp.worldMs130=w.serverMs;
   S.cityRp.minutes=w.minutes;S.cityRp.weather=w.weather;
   S.cityRp.season130=w.season.id;S.cityRp.worldDay130=w.worldDay;}
 return w;}
function syncWorldTime130(){
 /* One resync attempt; failure keeps offline interpolation. The anon
    key/config is injected by the host page, never hard-coded here. */
 try{
  var cfg=window.__SUPABASE__||window.SUPABASE_CONFIG||null;
  if(!cfg||!cfg.url||!cfg.anonKey||!window.fetch)return;
  var sent=Date.now();
  fetch(cfg.url.replace(/\/$/,"")+"/rest/v1/rpc/world_time_v1",{
    method:"POST",headers:{"Content-Type":"application/json",
      apikey:cfg.anonKey,Authorization:"Bearer "+cfg.anonKey},
    body:"{}"}).then(function(r){return r.json();}).then(function(j){
    var recv=Date.now();
    var serverMs=j&&(j.server_ms||j.serverMs);
    if(!isFinite(serverMs))return;
    var off=syncOffset130([{sentMs:sent,serverMs:serverMs,recvMs:recv}]);
    S.worldSync130={serverMsAtSync:serverMs,monoAtSync:performance.now(),
      offsetMs:off||0,online:true};
    try{localStorage.setItem("ihk-world-time-v131",
      JSON.stringify({serverMs:serverMs,at:recv}));}catch(e){}
    refreshEnvHud();
  }).catch(function(){});
 }catch(e){}}
function openWorldTime130(){
 var w=worldNow130();if(!w)return;
 var s=w.season;
 var p130=panel118("<h3>🌍 زمان جهانی سرور و فصل‌ها · Server-Weltzeit &amp; Jahreszeiten</h3>"+
  "<p><b>"+esc126(w.labelFa)+"</b><br><small dir='ltr'>"+esc126(w.labelDe)+"</small></p>"+
  "<p>"+s.icon+" فصل: <b>"+s.fa+" · "+s.de+"</b> · دما "+w.tempC+"°C · هوا: "+
   w.weather+"<br>لباس فصل: "+s.clothingFa+"<br><small dir='ltr'>"+
   s.clothingDe+"</small><br>خطر فصل: "+s.incidentFa+
   "<br><small dir='ltr'>"+s.incidentDe+"</small></p>"+
  "<p>🛰️ "+(w.online?"متصل به سرور: زمان از سرور می‌آید و ساعت گوشی ملاک نیست.":
    "آفلاین: آخرین زمان سرور محلی ادامه دارد؛ با اتصال، زمان سرور برنده است.")+
   "<br><small dir='ltr'>"+WORLD_TIME130.epochDe+" RPC: "+
   WORLD_TIME130.rpc+" · Resync "+WORLD_TIME130.resyncSeconds+"s</small></p>"+
  "<button type='button' class='t3d-chip' data-civic130='1' style='display:block;width:100%;margin:8px 0'>🗳️ انتخابات، تظاهرات، جشنواره و کریسمس · Wahlen, Protest, Festivals, Weihnachten</button>"+
  "<p><small>یک روز شهر = ۱۰ دقیقهٔ واقعی · یک سال جهان = ۳۶۰ روز شهر · هر فصل ۹۰ روز · "+
   "Ein Stadttag = 10 echte Minuten, ein Weltjahr = 360 Stadttage.</small></p>");wireCivic130(p130);}
function wireCivic130(p){if(p)p.querySelectorAll("[data-civic130]").forEach(function(b){b.addEventListener("click",openCivic130);});}
function openHospital130(floor){
 var f=floor==null?(S.hospitalFloor130||0):floor;
 S.hospitalFloor130=f;
 var depts=HOSPITAL130.departments.filter(function(d){
   return d.floor===f||d.id==="elevator";});
 var cards=depts.map(function(d){
  return "<div class='t3d-card127'><b>"+d.icon+" "+d.fa+" · "+
   "<span dir='ltr'>"+d.de+"</span></b><p>"+d.staffFa+
   "<br><small dir='ltr'>"+d.staffDe+"</small><br><small>"+
   d.props.join(" · ")+"</small></p></div>";}).join("");
 var outside=HOSPITAL130.outside.map(function(o){
  return "<div class='t3d-card127'><b>🏥 "+o.fa+"</b><p><small dir='ltr'>"+
   o.de+"</small></p></div>";}).join("");
 var missions=HOSPITAL130.missions.map(function(m){
  return "<button type='button' class='t3d-chip' data-hosp130='"+m.id+
   "' style='display:block;width:100%;text-align:start;margin:6px 0'>"+
   "🛡️ "+m.fa+"<br><small dir='ltr'>"+m.de+" · +"+m.xp+" XP</small></button>";}).join("");
 var p=panel118("<h3>🏥 بیمارستان شهر طلا · Krankenhaus Goldstadt — "+
  HOSPITAL130.floors[f].fa+"</h3>"+
  "<p><small dir='ltr'>"+HOSPITAL130.floors[f].de+"</small></p>"+
  "<div class='t3d-grid127'>"+cards+"</div>"+
  "<h3>🛗 آسانسور تخت‌بر · Bettenaufzug</h3>"+
  HOSPITAL130.floors.map(function(fl,i){
   return "<button type='button' class='t3d-chip' data-floor130='"+i+
    "'>"+(i===f?"✅ ":"")+"طبقه "+i+" · "+fl.fa+"</button>";}).join(" ")+
  "<h3>🚑 بیرون بیمارستان · Außenbereich</h3>"+
  "<div class='t3d-grid127'>"+outside+"</div>"+
  "<h3>🛡️ مأموریت‌های امنیت بیمارستان · Krankenhaus-Sicherheitsmissionen</h3>"+
  missions+
  "<p><small>"+HOSPITAL130.glb.fa+" · "+HOSPITAL130.lod.fa+"</small></p>");
 if(!p)return;
 p.querySelectorAll("[data-floor130]").forEach(function(b){
  b.addEventListener("click",function(){
   doorSound(true);openHospital130(parseInt(b.dataset.floor130,10));
   toast("🛗 آسانسور: "+HOSPITAL130.floors[S.hospitalFloor130].fa+
    " · Aufzug: "+HOSPITAL130.floors[S.hospitalFloor130].de);});});
 p.querySelectorAll("[data-hosp130]").forEach(function(b){
  b.addEventListener("click",function(){
   var m=HOSPITAL130.missions.filter(function(x){
     return x.id===b.dataset.hosp130;})[0];if(!m)return;
   var rw=claimWorldReward("hospital130-"+m.id,m.xp,m.euro,"verhalten",m.fa,m.de);
   toast("🏥 "+m.fa+rw.msg);bumpReputation("help");});});}

function updateAudio131(){
 if(!CityAudio131||!S)return;
 var e=cityEnv();var now=new Date();
 var xmas=christmasEvent130(now.getMonth()+1,now.getDate());
 var fw=fireworks130(now.getMonth()+1,now.getDate(),now.getHours());
 var zone=S.audioZone131||S.p.zone;
 var district=S.p.zone==="city"?districtAt(S.p.x,S.p.z).id:null;
 CityAudio131.setAmbience(zone,district,e.weather,
  xmas.active?"christmas":null,
  {panelOpen:!!S.uiOpen,night:e.minutes<360||e.minutes>1320});
 if(fw.show&&(!S.fwAudio131||Date.now()-S.fwAudio131>45000)){
  S.fwAudio131=Date.now();CityAudio131.play("silvester-fireworks");}
}
function openInterior131(b){
 var it=interior131(b.id);if(!it)return false;
 S.audioZone131=b.id;updateAudio131();
 if(CityAudio131)CityAudio131.play("ui-confirm");
 var rooms=it.rooms.map(function(r){
  return "<div class='t3d-card127'><b>🚪 "+esc126(r.fa)+" · <span dir='ltr'>"+
   esc126(r.de)+"</span></b><p>"+esc126(r.staffFa)+"<br><small dir='ltr'>"+
   r.props.join(" · ")+"</small></p></div>";}).join("");
 var missions=it.missions.map(function(m){
  return "<button type='button' class='t3d-chip' data-int131='"+b.id+":"+m.id+
   "' style='display:block;width:100%;text-align:start;margin:6px 0'>🛡️ "+
   esc126(m.fa)+"<br><small dir='ltr'>"+esc126(m.de)+" · +"+m.xp+
   " XP / "+m.euro+" €</small></button>";}).join("");
 var p=panel118("<h3>"+it.icon+" داخل "+esc126(it.fa)+" · <span dir='ltr'>Innen "+
  esc126(it.de)+"</span> (Issue #18)</h3>"+
  "<p>با همراه وارد شدید؛ در و مسیر خروج جنوب ساختمان باز است.<br><small>"+
  esc126(it.accessFa)+"</small><br><small dir='ltr'>"+esc126(it.accessDe)+
  "</small></p><div class='t3d-grid127'>"+rooms+"</div>"+
  "<h3>🛡️ مأموریت‌های داخل ساختمان · Innenmissionen</h3>"+missions+
  (b.id==="hospital"?"<button type='button' class='t3d-chip' data-hosp131='1' "+
   "style='display:block;width:100%;margin:8px 0'>🏥 طبقات بیمارستان و آسانسور · "+
   "Krankenhaus-Etagen &amp; Aufzug</button>":"")+
  "<button type='button' class='t3d-chip' data-audio131='1' "+
  "style='display:block;width:100%;margin:8px 0'>🔊 صدای شهر و تنظیمات · Audio</button>");
 if(!p)return true;
 p.querySelectorAll("[data-int131]").forEach(function(btn){
  btn.addEventListener("click",function(){
   var parts=btn.dataset.int131.split(":");
   var m=INTERIORS131[parts[0]].missions.filter(function(x){
    return x.id===parts[1];})[0];if(!m)return;
   var rw=claimWorldReward("interior131-"+parts[0]+"-"+m.id,m.xp,m.euro,
    m.domain,m.fa,m.de);
   if(CityAudio131)CityAudio131.play("ui-reward");
   toast("🛡️ "+m.fa+rw.msg);bumpReputation("help");});});
 var hb=p.querySelector("[data-hosp131]");
 if(hb)hb.addEventListener("click",function(){openHospital130(0);});
 var ab=p.querySelector("[data-audio131]");
 if(ab&&CityAudio131)ab.addEventListener("click",function(){
  CityAudio131.openAudio131();});
 return true;
}
function openInterior130(b){
 if(openInterior131(b))return;
 var it=interiorFor130(b);if(!it)return;
 var rooms=it.rooms.map(function(r){
  return "<div class='t3d-card127'><b>🚪 "+esc126(r)+"</b></div>";}).join("");
 panel118("<h3>🏢 داخل "+esc126(b.fa)+" · <span dir='ltr'>Innen "+
  esc126(b.de)+"</span></h3>"+
  "<p>با همراه وارد شدید؛ مسیر ورود و خروج باز است و در جنوب ساختمان است."+
  "<br><small dir='ltr'>Zusammen eingetreten; Eingang und Ausgang an der Südseite sind frei.</small></p>"+
  "<div class='t3d-grid127'>"+rooms+"</div>"+
  "<p><small>"+esc126(it.fa2)+"</small></p>");}
function openIncident130(){
 var w=worldNow130();
 var inc=incidentFor130(w?w.worldDay:0,w?w.season.id:"spring",
   w?w.weather:"clear",S.incidentSlot130||0);
 var steps=inc.steps.map(function(s,i){
  return "<button type='button' class='t3d-chip' data-inc130='"+i+
   "' style='display:block;width:100%;text-align:start;margin:6px 0'>"+
   (i+1)+". "+s.fa+"<br><small dir='ltr'>"+s.de+"</small></button>";}).join("");
 var p=panel118("<h3>"+inc.icon+" حادثهٔ پویای اضطراری · Dynamischer Notfall</h3>"+
  "<p><b>"+inc.fa+" · <span dir='ltr'>"+inc.de+"</span></b><br>"+
  "نیروها: "+inc.services.join("، ")+" · فصل و هوای سرور: "+
  (w?w.season.fa+"، "+w.weather:"—")+
  "<br><small dir='ltr'>Einsatzkräfte: "+inc.services.join(", ")+"</small></p>"+
  steps+
  "<p><small>قدم‌ها به ترتیب: امن‌کردن، اعلام، کمک، مستندسازی، تحویل. "+
  "Sichern, melden, helfen, dokumentieren, übergeben.</small></p>");
 if(!p)return;
 var done=0;
 p.querySelectorAll("[data-inc130]").forEach(function(b){
  b.addEventListener("click",function(){
   var i=parseInt(b.dataset.inc130,10);
   if(i!==done){toast("اول قدم "+(done+1)+" را انجام بده · Zuerst Schritt "+(done+1));return;}
   done++;b.disabled=true;b.innerHTML="✅ "+b.innerHTML;
   if(done>=inc.steps.length){
    var r=incidentReward130(done,inc.steps.length);
    var rw=claimWorldReward("incident130-"+inc.worldDay+"-"+inc.id+"-"+
      (S.incidentSlot130||0),r.xp,r.euro,"verhalten",
      "حادثهٔ پویا: "+inc.fa,"Dynamischer Vorfall: "+inc.de);
    S.incidentSlot130=(S.incidentSlot130||0)+1;
    toast(inc.icon+" حادثه درست مدیریت شد"+rw.msg);
    bumpReputation("help");}});});}
function openFactionWar130(){
 var w=worldNow130();
 var fw=factionWar130(w?w.worldDay:0,S.cityRp.factionPressure130||0);
 var facs=FACTIONS130.map(function(f){
  return "<div class='t3d-card127'><b>🕵️ "+f.fa+" · <span dir='ltr'>"+
   f.de+"</span></b><p>رئیس: "+f.boss+" · "+f.members+" نفر · قلمرو: "+
   f.territoryFa+"<br>جرم: "+f.crimeFa+
   "<br><small dir='ltr'>"+f.territoryDe+" · "+f.crimeDe+"</small></p></div>";}).join("");
 var missions=fw.missions.map(function(m){
  return "<button type='button' class='t3d-chip' data-fac130='"+m.id+
   "' style='display:block;width:100%;text-align:start;margin:6px 0'>"+
   "🛡️ "+m.fa+"<br><small dir='ltr'>"+m.de+" · +"+m.xp+" XP</small></button>";}).join("");
 var p=panel118("<h3>⚔️ جنگ گروه‌های تبهکار شهر · Bandenkrieg Goldstadt (Issue #13)</h3>"+
  "<p><b>تنش: "+fw.tension+"٪ · "+fw.level+"</b><br>"+fw.fa+
  "<br><small dir='ltr'>"+fw.de+"</small></p>"+
  "<div class='t3d-grid127'>"+facs+"</div>"+
  "<p>🚫 افسر عضو هیچ گروهی نمی‌شود و رشوه نمی‌گیرد؛ کار او حفاظت از مردم، "+
  "مشاهدهٔ امن، گزارش به پلیس و دادستانی است."+
  "<br><small dir='ltr'>Der Offizier tritt keiner Bande bei und nimmt kein Bestechungsgeld; "+
  "er schützt Menschen, beobachtet sicher und meldet Polizei und Staatsanwaltschaft.</small></p>"+
  missions);
 if(!p)return;
 p.querySelectorAll("[data-fac130]").forEach(function(b){
  b.addEventListener("click",function(){
   var m=fw.missions.filter(function(x){return x.id===b.dataset.fac130;})[0];
   if(!m)return;
   var rw=claimWorldReward("faction130-"+fw.worldDay+"-"+m.id,m.xp,m.euro,
     "recht",m.fa,m.de);
   S.cityRp.factionPressure130=Math.min(60,
     (S.cityRp.factionPressure130||0)+8);saveCityRp();
   toast("🛡️ "+m.fa+rw.msg+" · تنش گروه‌ها کمتر شد");
   bumpReputation("help");});});}
function createOfficerAccident130(car,ctx){
 ctx=ctx||{};var A=ensureAccident129();if(A.active)return A.active;
 var speedKmh=Math.abs(car.speed||0)*3.6;
 var hit=officerHit130(speedKmh,ctx);
 var person={x:S.p.x,z:S.p.z,identity:{fa:"افسر ایمان رشیدی",name:"Iman Rashidi"},
   injured129:false};
 var acc=createPedestrianAccident129(car,person,ctx);
 if(!acc)return acc;
 acc.officerInvolved=true;acc.pedestrian.name="افسر ایمان رشیدی · Offizier Iman Rashidi";
 acc.pedestrian.injuryFa=hit.injury.fa;acc.pedestrian.injuryDe=hit.injury.de;
 acc.report=accidentReport129(acc);
 S.officerInjured130={t:0,recovery:hit.recoverySeconds,hit:hit,
   bloodScale:hit.bloodScale};
 S.p.sitting=true;S.p.pose="lie";S.p.moving=false;
 S.input.x=0;S.input.z=0;S.tapTarget=null;
 if(S.comp){S.comp.x=S.p.x+0.9;S.comp.z=S.p.z+0.4;
   S.comp.heading=Math.atan2(S.p.x-S.comp.x,S.p.z-S.comp.z);
   S.comp.moving=false;}
 energyAdd(-hit.energyLoss);
 toast("🚑 "+hit.fa+" · "+hit.de);
 companionSay("city",true);refreshHudStats();
 return acc;}
function stepOfficerInjury130(dt){
 var o=S.officerInjured130;if(!o)return;
 o.t+=dt;S.input.x=0;S.input.z=0;S.p.moving=false;
 S.p.sitting=true;S.p.pose="lie";
 var A=ensureAccident129();
 var amb=A.responders.filter(function(r){return r.kind==="ambulance";})[0];
 var helped=A.active&&A.helpStep>=3;
 if((amb&&amb.state==="work"&&o.t>6)||o.t>o.recovery+18){
   S.officerInjured130=null;S.p.sitting=false;S.p.pose=null;
   teleport("city",52,-17.2); /* hospital emergency entrance */
   energyAdd(35);
   toast("🏥 آمبولانس افسر را به اورژانس بیمارستان رساند؛ دکتر سارا لیندنر معاینه کرد و افسر با انرژی کمتر سر پا شد · Rettungswagen brachte den Offizier in die Notaufnahme; Dr. Sara Lindner untersuchte ihn");
   if(A.active&&!A.active.helped){A.active.helped=helped;}
   refreshHudStats();}}
function citizenStealCar130(){
 var L=S.cityLife;if(!L||S.citizenTheft130)return;
 var free=L.citizens.filter(function(ci){return !ci.injured129;});
 var cars=L.cars.filter(function(c){return !c.crashed129&&!c.towed129;});
 if(!free.length||!cars.length)return;
 var thief=free[Math.floor(Math.random()*free.length)];
 var car=cars[Math.floor(Math.random()*cars.length)];
 var info=carTheft130({actor:"citizen",policeCar:car.type==="police"});
 S.citizenTheft130={thief:thief,car:car,t:0,info:info,reported:false};
 car.stolen130=true;car.hazard129=true;car.speed=Math.max(4,car.speed||0);
 thief.state="stealing";thief.moving=true;
 toast("🚗🕵️ "+info.fa+" · "+info.de);
 companionSay("city",true);}
function stepCitizenTheft130(dt){
 var th=S.citizenTheft130;if(!th)return;
 th.t+=dt;
 th.thief.x=th.car.x;th.thief.z=th.car.z;th.thief.heading=th.car.heading;
 if(th.t>16&&!th.reported){
   th.reported=true;
   var rw=claimWorldReward("citizen-theft130-"+Math.floor(performance.now()/60000),
     10,200,"recht","مشاهده و گزارش دزدی ماشین شهروند به پلیس",
     "Autodiebstahl beobachtet und der Polizei gemeldet");
   toast("🚔 پلیس ماشین دزدیده‌شده را متوقف و شهروند را دستگیر کرد؛ ماشین به صاحبش برگشت"+rw.msg+
     " · Polizei stoppte das Auto, Täter festgenommen, Auto zurück beim Besitzer");
   th.car.stolen130=false;th.car.hazard129=false;th.car.speed=0;
   th.thief.state="arrested";th.thief.moving=false;
   S.citizenTheft130=null;bumpReputation("help");}}
function stealCivilianCar130(){
 if(!S||S.driving||S.p.zone!=="city"||S.wanted.phase==="prison")return false;
 var L=S.cityLife;if(!L)return false;
 var best=null,bd=6;
 L.cars.forEach(function(c){
   if(c.crashed129||c.towed129||Math.abs(c.speed||0)>2.5)return;
   var d=Math.hypot(c.x-S.p.x,c.z-S.p.z);
   if(d<bd){bd=d;best=c;}});
 if(!best)return false;
 var info=carTheft130({actor:"officer",policeCar:best.type==="police"});
 S.carX=best.x;S.carZ=best.z;S.carHeading=best.heading;
 best.stolen130=true;best.hazard129=true;
 enterCarCommon(null);S.stolenCivilian130=best;
 bumpReputation("steal");commitOffense("steal-police-car");
 toast("🚗 "+info.fa+" · "+info.de);
 companionSay("city",true);refreshCarUi();
 return true;}
function stepDynamic130(dt){
 if(!S||S.p.zone!=="city")return;
 stepOfficerInjury130(dt);
 stepCitizenTheft130(dt);
 S.dynamic130T=(S.dynamic130T||0)+dt;
 if(S.dynamic130T>75){
   S.dynamic130T=0;
   var w=worldNow130();
   var fw=factionWar130(w?w.worldDay:0,S.cityRp.factionPressure130||0);
   if(fw.level==="war"||fw.level==="clashes")
     toast("⚔️ "+fw.fa+" · "+fw.de);
   else if(Math.random()<0.4)citizenStealCar130();
   else{
     var inc=incidentFor130(w?w.worldDay:0,w?w.season.id:"spring",
       w?w.weather:"clear",S.incidentSlot130||0);
     toast(inc.icon+" "+inc.fa2+" · "+inc.de2);}}}


function openCivic130(){
 var w=worldNow130();var el=election130(w?w.worldDay:0,S.cityRp.vote130);
 var fes=festival130(w?w.season.id:"spring");
 var now=new Date();var xmas=christmasEvent130(now.getMonth()+1,now.getDate());
 var fw=fireworks130(now.getMonth()+1,now.getDate(),now.getHours());
 var cands=el.candidates.map(function(c){
  return "<button type='button' class='t3d-chip' data-vote130='"+c.name+
   "' style='display:block;width:100%;text-align:start;margin:6px 0'>🗳️ "+c.fa+
   "<br><small dir='ltr'>"+c.de+"</small></button>";}).join("");
 var results=el.results.map(function(r){
  return "<div class='t3d-card127'><b>"+r.fa+"</b><p>"+r.votes+" رأی · Stimmen</p></div>";}).join("");
 function missionBtns(list,attr){
  return list.map(function(m){
   return "<button type='button' class='t3d-chip' data-"+attr+"='"+m.id+
    "' style='display:block;width:100%;text-align:start;margin:6px 0'>🛡️ "+m.fa+
    "<br><small dir='ltr'>"+m.de+" · +"+m.xp+" XP</small></button>";}).join("");}
 var p=panel118("<h3>🗳️ انتخابات، تظاهرات و جشنواره · Wahlen, Protest, Festivals (Issue #15)</h3>"+
  "<p>"+el.fa+"<br><small dir='ltr'>"+el.de+"</small><br>"+
  (el.electionDay?"✅ امروز روز انتخابات است":"تا انتخابات بعدی: "+el.daysLeft+" روز جهان")+"</p>"+
  cands+"<div class='t3d-grid127'>"+results+"</div>"+
  "<h3>✊ تظاهرات صلح‌آمیز · Friedliche Versammlung</h3><p>"+PROTEST130.rightFa+
  "<br><small dir='ltr'>"+PROTEST130.rightDe+"</small></p>"+
  missionBtns(PROTEST130.missions,"protest130")+
  "<h3>🎪 جشنوارهٔ فصل · Saisonfestival: "+fes.fa+"</h3>"+
  "<p><small dir='ltr'>"+fes.de+"</small></p>"+
  missionBtns(FESTIVAL_MISSIONS130,"fest130")+
  "<h3>🎄 کریسمس و سیلوستر · Weihnachten &amp; Silvester (Issue #16)</h3>"+
  "<p>"+xmas.fa+"<br><small dir='ltr'>"+xmas.de+"</small><br>"+
  xmas.greetingFa+"<br>"+fw.fa+"<br><small dir='ltr'>"+fw.de+"</small></p>"+
  (xmas.active?missionBtns(CHRISTMAS130.missions,"xmas130"):""));
 if(!p)return;
 p.querySelectorAll("[data-vote130]").forEach(function(b){
  b.addEventListener("click",function(){
   S.cityRp.vote130=b.dataset.vote130;saveCityRp();
   toast("🗳️ رأی مخفی ثبت شد: "+b.dataset.vote130+" · Geheime Stimme gespeichert");
   openCivic130();});});
 function wire(attr,list,prefix){
  p.querySelectorAll("[data-"+attr+"]").forEach(function(b){
   b.addEventListener("click",function(){
    var m=list.filter(function(x){return x.id===b.dataset[attr];})[0];if(!m)return;
    var rw=claimWorldReward(prefix+"-"+m.id,m.xp,m.euro,"verhalten",m.fa,m.de);
    toast("🛡️ "+m.fa+rw.msg);bumpReputation("help");});});}
 wire("protest130",PROTEST130.missions,"protest130");
 wire("fest130",FESTIVAL_MISSIONS130,"festival130");
 wire("xmas130",CHRISTMAS130.missions,"christmas130");}

function loveMoment(){
  if(!S||S.driving){toast("اول از ماشین پیاده شوید · Steigt zuerst aus");return;}
  S.loveT=2.6;S.loveIdx=((S.loveIdx||0)+1)%LOVE_LINES.length;
  var line=LOVE_LINES[S.loveIdx];
  /* face each other, partner steps close in front of officer */
  var fx=Math.sin(S.p.heading),fz=Math.cos(S.p.heading);
  if(S.comp){S.comp.x=S.p.x+fx*0.55;S.comp.z=S.p.z+fz*0.55;
    S.comp.heading=S.p.heading+Math.PI;S.comp.moving=false;S.comp.sitting=false;S.comp.pose=null;}
  S.p.sitting=false;S.p.pose=null;
  var hearts=S.ov.querySelector(".t3d-hearts");
  if(hearts){hearts.innerHTML="";
    for(var i=0;i<14;i++){var h=document.createElement("span");h.textContent="❤️";
      h.style.left=(38+Math.random()*24)+"%";
      h.style.animationDelay=(Math.random()*0.7)+"s";
      h.style.fontSize=(20+Math.random()*22)+"px";hearts.appendChild(h);}
    hearts.classList.remove("show");void hearts.offsetWidth;hearts.classList.add("show");}
  toast("❤️ "+line.fa+" · "+line.de);
  companionSay("general",true);
  try{var ctx=ensureAudio();if(ctx){[523,659,784].forEach(function(f,i){
    var o=ctx.createOscillator(),g=ctx.createGain();o.type="sine";o.frequency.value=f;
    var t=ctx.currentTime+i*0.16;g.gain.setValueAtTime(0.0001,t);
    g.gain.exponentialRampToValueAtTime(0.07,t+0.04);
    g.gain.exponentialRampToValueAtTime(0.001,t+0.5);
    o.connect(g);g.connect(ctx.destination);o.start(t);o.stop(t+0.55);});}}catch(e){}
}

function punchCitizen(){
  if(!S||S.p.zone!=="city"){toast("مشت فقط در تمرین شهر؛ اول از خانه برو خیابان · Nur in der Stadt");return;}
  if(S.driving){toast("از ماشین پیاده شو · Steig aus");return;}
  S.punchT=0.45;
  var policeTargetHit=null,pd=2.6;
  if(S.policeSim)S.policeSim.officers.forEach(function(o){
    var d=Math.hypot(o.x-S.p.x,o.z-S.p.z);
    if(d<pd){pd=d;policeTargetHit=o;}});
  if(policeTargetHit){
    policeTargetHit.stun=2.0;policeTargetHit.vx=0;policeTargetHit.vz=0;
    S.reputation=(S.reputation==null?100:S.reputation)-15;
    commitOffense("police-fight");
    toast("👊🚔 با پلیس درگیر شدی! یک پلیس گیج شد ولی بقیه محاصره می‌کنند و ستاره بیشتر شد · Kampf mit Polizei, mehr Sterne");
    return;
  }
  var best=null,bd=2.4;
  if(S.cityLife)S.cityLife.citizens.forEach(function(ci){
    var d=Math.hypot(ci.g.position.x-S.p.x,ci.g.position.z-S.p.z);
    if(d<bd){bd=d;best=ci;}});
  try{var ctx=ensureAudio();if(ctx){var o=ctx.createOscillator(),g=ctx.createGain();
    o.type="sine";o.frequency.setValueAtTime(300,ctx.currentTime);
    o.frequency.exponentialRampToValueAtTime(70,ctx.currentTime+0.22);
    g.gain.setValueAtTime(0.16,ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001,ctx.currentTime+0.25);
    o.connect(g);g.connect(ctx.destination);o.start();o.stop(ctx.currentTime+0.27);}}catch(e){}
  if(!best){toast("کسی نزدیک نیست؛ مشت به هوا خورد 😄 · Niemand in der Nähe");return;}
  /* funny non-graphic: citizen sits down dizzy with stars, gets up fine */
  best.stunT=2.2;best.g.rotation.x=-0.9;
  var hearts=S.ov.querySelector(".t3d-hearts");
  if(hearts){hearts.innerHTML="";
    for(var i=0;i<8;i++){var st=document.createElement("span");st.textContent="⭐";
      st.style.left=(42+Math.random()*16)+"%";st.style.animationDelay=(Math.random()*0.4)+"s";
      st.style.fontSize="26px";hearts.appendChild(st);}
    hearts.classList.remove("show");void hearts.offsetWidth;hearts.classList.add("show");}
  S.reputation=(S.reputation==null?100:S.reputation)-10;
  reactCitizens("punch");bumpReputation("punch");commitOffense("punch");
  toast("👊💫 شهروند گیج روی زمین نشست و سالم بلند می‌شود؛ پلیس RP با آژیر می‌آید، امتیاز رفتار -۱۰ (حالا "+S.reputation+") · Polizei kommt mit Sirene, Verhalten -10. درس §32: مشت فقط دفاع مشروع در برابر حمله فعلی و غیرقانونی، نه بی‌دلیل! · Notwehr nur bei gegenwärtigem rechtswidrigem Angriff");
  companionSay("city",true);
}
function drawMinimap(){
  if(!S||!S.ov)return;
  var cv=S.ov.querySelector(".t3d-minimap");if(!cv)return;
  var c=cv.getContext("2d"),W=cv.width,H=cv.height;
  c.clearRect(0,0,W,H);
  c.fillStyle="rgba(10,16,24,.92)";c.beginPath();c.arc(W/2,H/2,W/2-3,0,7);c.fill();
  c.strokeStyle="#c9a227";c.lineWidth=5;c.stroke();
  c.save();c.beginPath();c.arc(W/2,H/2,W/2-6,0,7);c.clip();
  var city=S.p.zone==="city",academy=S.p.zone==="academy",prison=S.p.zone==="prison",hbf=S.p.zone==="hbf",train=S.p.zone==="train",polizei=S.p.zone==="polizei",gericht=S.p.zone==="gericht"; /* v118 */
  var view={zoom:S.cityRp?S.cityRp.zoom||1:1,cx:S.p.x,cz:S.p.z};
  function mp(x,z){
    if(city)return mapProject(x,z,view,W,H);
    if(prison)return {x:(x-115)/10*W,y:(z+6)/13*H}; /* prison cell mapping */
    if(hbf)return {x:(x-130)/20*W,y:(z+6)/12*H}; /* v118 Hbf mapping */
    if(train)return {x:(x-154)/22*W,y:(z+3)/6*H};
    if(polizei)return {x:(x-175)/20*W,y:(z+6)/12*H};
    if(gericht)return {x:(x-195)/20*W,y:(z+6)/12*H};
    if(academy)return {x:(x-99)/14*W,y:(z+5.5)/12*H};
    return {x:(x+7)/14*W,y:(z+5.5)/12*H};
  }
  function mx(x){return mp(x,S.p.z).x;}
  function mz(z){return mp(S.p.x,z).y;}
  c.fillStyle="#243447";c.fillRect(0,0,W,H);
  if(city){
    /* districts */
    CITY_DISTRICTS.forEach(function(d){
      var a=mp(d.x1,d.z1),b=mp(d.x2,d.z2);
      c.fillStyle=d.color;c.globalAlpha=0.55;
      c.fillRect(a.x,a.y,b.x-a.x,b.y-a.y);c.globalAlpha=1;});
    /* roads */
    c.fillStyle="#33373d";
    CITY_ROADS.forEach(function(r){
      var a,b;
      if(r.axis==="x"){a=mp(r.from,r.at-r.width/2);b=mp(r.to,r.at+r.width/2);}
      else{a=mp(r.at-r.width/2,r.from);b=mp(r.at+r.width/2,r.to);}
      c.fillRect(a.x,a.y,Math.max(2,b.x-a.x),Math.max(2,b.y-a.y));});
    /* buildings; labels laid out v121: clamped pills, no overlap/clip */
    var mapLabels120=[];
    CITY_BUILDINGS.slice().sort(function(a,b2){return a.z-b2.z;})
      .forEach(function(b){
      var a=mp(b.x-b.w/2,b.z-b.d/2),bb=mp(b.x+b.w/2,b.z+b.d/2);
      c.fillStyle=b.open?"#5f9e6e":"#5a6b7d";
      c.fillRect(a.x,a.y,Math.max(3,bb.x-a.x),Math.max(3,bb.y-a.y));
      var ctr=mp(b.x,b.z);
      if((view.zoom>=2||b.enterable||b.id==="academy"||b.id==="home")&&
         ctr.x>-20&&ctr.x<W+20&&ctr.y>-10&&ctr.y<H+10)
        mapLabels120.push({id:b.id,text:b.fa,x:ctr.x,y:ctr.y,
          w:Math.min(118,Math.max(44,b.fa.length*8))});
    });
    c.font="bold 12px sans-serif";c.textAlign="center";c.direction="ltr"; /* v122 canvas labels never mirrored by RTL page */
    /* v121: measured widths, destination label in the same layout
       pass (priority), unplaceable labels hidden, never stacked */
    mapLabels120.forEach(function(l){
      l.w=Math.min(150,Math.max(44,c.measureText(l.text).width+16));});
    var mq128=mp(70,9.4);mapLabels120.push({id:"mafia128",text:"🕵️ مافیا · Don Vito",x:mq128.x,y:mq128.y-20,priority:8,w:150}); /* v131 mafia always labelled */
    var ni0=navInfo(),dq0=mp(ni0.target.x,ni0.target.z);
    mapLabels120.push({id:"dest",text:"🧭 "+ni0.target.fa,x:dq0.x,
      y:dq0.y-18,priority:10,
      w:Math.min(170,Math.max(60,c.measureText("🧭 "+ni0.target.fa).width+16))});
    mapLabelLayout121(dedupeLabels122(mapLabels120),W,H).forEach(function(l){ /* v122 no duplicate destination/building label */
      if(l.hidden)return;
      c.fillStyle=l.id==="dest"?"rgba(123,29,18,.92)":(l.id==="mafia128"?"rgba(60,10,24,.95)":"rgba(8,12,18,.78)");
      c.fillRect(l.x-l.w/2,l.y-9,l.w,18);
      c.strokeStyle="rgba(255,215,94,.8)";c.lineWidth=1;
      c.strokeRect(l.x-l.w/2,l.y-9,l.w,18);
      c.fillStyle="#fff";c.fillText(l.text,l.x,l.y+4,l.w-6);});
    /* v121 gold route line: player -> corner -> destination pin */
    (function(){
      var ni=navInfo(),pts=ni.route.plan.points;
      c.save();c.lineCap="round";c.lineJoin="round";
      c.strokeStyle="rgba(255,255,255,.9)";c.lineWidth=7;
      c.beginPath();pts.forEach(function(p,i){var q=mp(p.x,p.z);
        if(i)c.lineTo(q.x,q.y);else c.moveTo(q.x,q.y);});c.stroke();
      c.strokeStyle="#ffd75e";c.lineWidth=4;c.setLineDash([8,6]);
      c.beginPath();pts.forEach(function(p,i){var q=mp(p.x,p.z);
        if(i)c.lineTo(q.x,q.y);else c.moveTo(q.x,q.y);});c.stroke();
      c.setLineDash([]);
      var dq=mp(ni.target.x,ni.target.z);
      c.fillStyle="#c0392b";c.beginPath();c.arc(dq.x,dq.y,9,0,7);c.fill();
      c.strokeStyle="#fff";c.lineWidth=2;c.stroke();
      c.fillStyle="#fff";c.font="bold 12px sans-serif";c.textAlign="center";
      c.fillText("🧭",dq.x,dq.y+4);
      /* v121 dest label drawn in the shared layout pass above */
      c.restore();})();
    /* v112 prison marker at police station — prison is findable on map */
    var pq2=mp(37.6,-20.3);
    c.fillStyle="#3a3f47";c.fillRect(pq2.x-13,pq2.y-10,26,20);
    c.strokeStyle="#fff";c.lineWidth=2;c.strokeRect(pq2.x-13,pq2.y-10,26,20);
    c.fillStyle="#fff";c.font="bold 11px sans-serif";c.textAlign="center";
    c.fillText("⛓️ زندان",pq2.x,pq2.y+4);
    /* v131: no fixed Hbf box duplicating the building/destination label; edge marker below stays */
    /* v119 Hbf + police stay findable: edge marker when off-view */
    [["🚉 Hbf",92,17.1,"#c0392b"],["🚔 Polizei",34,-19.4,"#2f4d7d"],["🕵️ Mafia",70,9.4,"#5c1622"]].forEach(function(mk){
      var q=mp(mk[1],mk[2]),em=edgeMarker119(q.x,q.y,W,H,30);
      if(!em.edge)return;
      c.save();c.translate(em.x,em.y);c.rotate(em.angle);
      c.fillStyle=mk[3];c.beginPath();c.moveTo(12,0);c.lineTo(-6,-8);c.lineTo(-6,8);
      c.closePath();c.fill();c.restore();
      c.fillStyle="#fff";c.font="bold 12px sans-serif";c.textAlign="center";
      c.fillText(mk[0],Math.max(34,Math.min(W-34,em.x)),Math.max(16,Math.min(H-8,em.y+16)));});
    /* v131: no fixed Gericht box duplicating its label */
    LIVING118.forEach(function(d){var q=mp(d.x,d.z);
      c.fillStyle="#c9a227";c.beginPath();c.arc(q.x,q.y,7,0,7);c.fill();
      c.fillStyle="#14100c";c.font="bold 10px sans-serif";c.fillText(d.icon,q.x,q.y+3);});
    /* active mission / event marker */
    var mark=null;
    if(S.cityRp&&S.cityRp.active){var m=missionById(S.cityRp.active);
      if(m)mark=missionLocation(m);}
    if(S.cityRp&&S.cityRp.activeEvent){var ev=buildingById(S.cityRp.activeEvent.building);
      if(ev)mark=buildingDoor(ev);}
    if(mark){var mm=mp(mark.x,mark.z);
      c.fillStyle="#ff2a2a";c.beginPath();c.arc(mm.x,mm.y,10,0,7);c.fill();
      c.strokeStyle="#fff";c.lineWidth=3;c.stroke();
      c.fillStyle="#fff";c.font="bold 14px sans-serif";c.textAlign="center";
      c.fillText("!",mm.x,mm.y+5);}
    if(S.cityLife){
      S.cityLife.cars.forEach(function(car){
        var q=mp(car.x!=null?car.x:car.g.position.x,car.z!=null?car.z:car.g.position.z);
        c.fillStyle=car.type==="taxi"?"#f2c14e":(car.type==="police"?"#2f4d7d":"#e8e8e8");
        c.fillRect(q.x-6,q.y-3,12,6);});
      S.cityLife.citizens.forEach(function(ci){
        var q=mp(ci.x,ci.z);
        c.fillStyle="#ffd9a0";c.beginPath();c.arc(q.x,q.y,3.5,0,7);c.fill();});}
  }else if(hbf||train||polizei||gericht){ /* v118 minimap interiors */
    c.fillStyle="#243447";c.fillRect(0,0,W,H);
    c.fillStyle="#fff";c.font="bold 16px sans-serif";c.textAlign="center";
    c.fillText(hbf?"🚉 Hbf · Gleis 1–4":(train?"🚆 Im Zug · داخل قطار":(polizei?"🚔 Polizeiwache · پاسگاه":"⚖️ Gericht · دادگاه")),W/2,34);
    c.font="bold 13px sans-serif";
    if(hbf)HBF118.platforms.forEach(function(pl){var q=mp(140,pl.z);
      c.fillStyle="#f2c14e";c.fillRect(18,q.y-3,W-36,6);
      c.fillStyle="#fff";c.fillText(pl.de+" · "+pl.fa,W/2,q.y-8);});
    if(train){c.fillStyle="#c0392b";c.fillRect(16,H/2-26,W-32,52);
      c.fillStyle="#fff";c.fillText("RE 7 · Zugbegleiter · کنترل بلیت",W/2,H/2+5);}
    if(polizei)POLICE118.cells.forEach(function(cell){var q=mp(cell.x,cell.z);
      c.strokeStyle="#fff";c.lineWidth=2;c.strokeRect(q.x-24,q.y-16,48,32);
      c.fillStyle="#fff";c.fillText(cell.de,q.x,q.y+4);});
    if(gericht){c.fillStyle="#fff";
      c.fillText("Staatsanwaltschaft · دادستانی",W/2,H*0.38);
      c.fillText("Geldstrafe Tagessätze · جریمه",W/2,H*0.55);
      c.fillText("Einspruch 2 Wochen · اعتراض",W/2,H*0.72);}
    c.fillStyle="#2eff6a";c.fillRect(W/2-28,H-30,56,10);
    c.fillStyle="#fff";c.fillText("🚪 خروج ↓",W/2,H-36);
  }else if(academy){
    c.fillStyle="#1d2a3a";c.fillRect(mx(99.2),mz(-5),mx(112.8)-mx(99.2),mz(6.4)-mz(-5));
    c.fillStyle="#fff";c.font="bold 17px sans-serif";c.textAlign="center";
    c.fillText("🎓 آکادمی Fachkraft",W/2,34);
    c.font="bold 14px sans-serif";
    c.fillText("Recht",mx(101.5),mz(-3.2));c.fillText("Verhalten",mx(106),mz(-3.2));c.fillText("Konzept",mx(110.5),mz(-3.2));
    c.fillText("🚪 خروج ↓ شهر",W/2,H-24);
    c.fillStyle="#2eff6a";c.fillRect(mx(105.3),mz(5.4),mx(106.7)-mx(105.3),8);
  }else{
    c.fillStyle="#9a6b43";c.fillRect(mx(-6.8),mz(-5),mx(6.8)-mx(-6.8),mz(6.4)-mz(-5));
    /* wardrobe/equipment west, exit south — clearly marked */
    c.fillStyle="#4a3826";c.fillRect(mx(-6.8),mz(0.1),mx(-5.6)-mx(-6.8),mz(3.6)-mz(0.1));
    c.fillStyle="#fff";c.font="bold 15px sans-serif";c.textAlign="center";
    c.fillText("👔 کمد",mx(-6.1),mz(1.9));
    c.fillText("خانه · Wohnung",W/2,34);
    c.fillStyle="#2eff6a";c.fillRect(mx(-0.9),mz(5.3),mx(0.9)-mx(-0.9),10);
    c.fillStyle="#fff";c.font="bold 17px sans-serif";
    c.fillText("🚪 خروج ↓ شهر",W/2,H-26);
  }
  if(S.policeSim&&city){
    S.policeSim.cars.forEach(function(car){var q=mp(car.x,car.z);
      c.fillStyle=car.armored?"#243d66":"#2f4d7d";c.fillRect(q.x-9,q.y-5,18,10);
      c.fillStyle=Math.floor(performance.now()/180)%2?"#ff2a2a":"#2255ff";
      c.beginPath();c.arc(q.x,q.y-2,3,0,7);c.fill();});
    S.policeSim.officers.forEach(function(o){var q=mp(o.x,o.z);
      c.fillStyle="#2255cc";c.beginPath();c.arc(q.x,q.y,6,0,7);c.fill();
      c.fillStyle="#fff";c.font="bold 9px sans-serif";c.textAlign="center";
      c.fillText("P",q.x,q.y+3);});
    if(S.policeSim.heli.active){var hq=mp(S.policeSim.heli.x,S.policeSim.heli.z);
      c.font="bold 18px sans-serif";c.textAlign="center";c.fillText("🚁",hq.x,hq.y);}
  }
  if(S.p.zone==="prison"){c.fillStyle="#3a3f47";c.fillRect(mx(116.2),mz(-5),mx(123.8)-mx(116.2),mz(6.4)-mz(-5));
    c.strokeStyle="#d8d8d8";c.lineWidth=3;
    for(var bx=117;bx<=123;bx+=0.75){c.beginPath();c.moveTo(mx(bx),mz(3.8));c.lineTo(mx(bx),mz(6.2));c.stroke();}
    c.fillStyle="#fff";c.font="bold 17px sans-serif";c.textAlign="center";
    c.fillText("⛓️ زندان · Gefängnis",W/2,34);}
  if(S.comp){var cq=mp(S.comp.x,S.comp.z);
    c.fillStyle="#2ecc71";c.beginPath();c.arc(cq.x,cq.y,8,0,7);c.fill();
    c.strokeStyle="#fff";c.lineWidth=3;c.stroke();}
  var pq=mp(S.p.x,S.p.z);
  c.fillStyle="#f5d76e";c.beginPath();c.arc(pq.x,pq.y,10,0,7);c.fill();
  c.strokeStyle="#14100c";c.lineWidth=3;c.stroke();
  try{var ni=navInfo(),tq=mp(ni.target.x,ni.target.z);
    var aa=Math.atan2(tq.y-pq.y,tq.x-pq.x);
    c.strokeStyle="#f5d76e";c.lineWidth=6;c.beginPath();c.moveTo(pq.x,pq.y);
    c.lineTo(pq.x+Math.cos(aa)*52,pq.y+Math.sin(aa)*52);c.stroke();
    c.fillStyle="#f5d76e";c.beginPath();
    c.moveTo(pq.x+Math.cos(aa)*70,pq.y+Math.sin(aa)*70);
    c.lineTo(pq.x+Math.cos(aa+2.6)*44,pq.y+Math.sin(aa+2.6)*44);
    c.lineTo(pq.x+Math.cos(aa-2.6)*44,pq.y+Math.sin(aa-2.6)*44);c.closePath();c.fill();
    c.fillStyle="#ff2a2a";c.beginPath();c.arc(tq.x,tq.y,9,0,7);c.fill();
    c.strokeStyle="#fff";c.lineWidth=3;c.stroke();
  }catch(e){}
  c.fillStyle="#fff";c.font="bold 20px sans-serif";c.textAlign="center";c.fillText("N ↑",W/2,26);
  c.restore();
}
function animateCityLife(dt){
  if(!S||!S.cityLife)return;
  var L=S.cityLife;L.t+=dt;
  if(L.v129){ /* v131 dynamic city */
    var dyn127=L.v129;
    if(dyn127.ferris)dyn127.ferris.rotation.z+=dt*0.28;
    if(dyn127.carousel)dyn127.carousel.rotation.y+=dt*0.65;
    dyn127.boats.forEach(function(b){
      b.g.position.y=b.baseY+Math.sin(L.t*1.4+b.phase)*0.09;
      b.g.rotation.z=Math.sin(L.t+b.phase)*0.035;});
    dyn127.planes.forEach(function(o){
      var pos=planePosition127(o.plane,L.t);
      o.g.position.set(pos.x,pos.y,pos.z);o.g.rotation.y=pos.heading;});
    if(dyn127.cleanTruck){
      var cp=cleaningTruckPosition127(L.t);
      dyn127.cleanTruck.position.set(cp.x,0,cp.z);
      dyn127.cleanTruck.rotation.y=cp.heading-Math.PI/2;
      if(dyn127.cleanBrush)dyn127.cleanBrush.rotation.y+=dt*9;}
    if(dyn127.fireGroup&&S.cityRp){
      var fe=fireEvent127(cityDay127(),S.cityRp.minutes);
      dyn127.fireGroup.visible=!!fe.active&&S.p.zone==="city";
      if(fe.active){
        dyn127.fireGroup.position.set(fe.location.x,0,fe.location.z);
        var scale127=Math.max(0.35,1-fe.progress/130);
        dyn127.fireGroup.scale.setScalar(scale127);
        dyn127.fireFlames.forEach(function(f,i){
          f.scale.y=0.85+Math.sin(L.t*9+i*1.7)*0.22;});
        var fireKey127=fe.day+"-"+fe.location.id;
        if(S.fireToast127!==fireKey127){S.fireToast127=fireKey127;
          toast("🔥 آتش تصادفی در "+fe.location.fa+"؛ آتش‌نشان‌ها با HLF 20 در حال خاموش‌کردن‌اند · Brand in "+fe.location.de+"; Feuerwehr löscht");}
      }else if(fe.extinguished&&S.fireToast127!=="done-"+fe.day+"-"+fe.location.id){
        S.fireToast127="done-"+fe.day+"-"+fe.location.id;
        toast("✅ آتش در "+fe.location.fa+" خاموش شد · Brand in "+fe.location.de+" gelöscht");}
    }
  }
  applyEnv3D();
  /* traffic lights, each intersection by its phase */
  L.lights.forEach(function(li){
    var mats=li.mats||li,state=li.axis?
      trafficLightFor126(L.t,li.axis,li.phase||0):
      trafficLightState(L.t,li.phase||0);
    if(mats.red)mats.red.emissiveIntensity=state==="red"?1.7:0.08;
    if(mats.yellow)mats.yellow.emissiveIntensity=state==="yellow"?1.7:0.08;
    if(mats.green)mats.green.emissiveIntensity=state==="green"?1.7:0.08;});
  var people=[{x:S.p.x,z:S.p.z}];
  if(S.comp)people.push({x:S.comp.x,z:S.comp.z});
  L.citizens.forEach(function(ci){people.push({x:ci.x,z:ci.z});});
  L.cars.forEach(function(car){
    if(!car.route)return;
    trafficStep(car,dt,{t:L.t,people:people,vehicles:L.cars,grip130:(worldNow130()||{}).grip});
    if(!car.g)return; /* v126 2D traffic state has no mesh */
    car.g.position.set(car.x,0,car.z);
    car.g.rotation.y=car.heading-Math.PI/2;
    car.g.rotation.z=car.crashed129?0.045:0;
    car.wheels.forEach(function(w){w.rotation.z-=car.speed*dt*2.4;});
    if(car.beacon)car.beacon.emissiveIntensity=
      Math.floor(performance.now()/220)%2?2.0:0.25;
    car.g.visible=S.p.zone==="city"&&!car.towed129;
  });
  stepAccidents129(dt);
  var danger=(S.wanted&&S.wanted.stars>0)?{x:S.p.x,z:S.p.z}:null;
  var minutes=S.cityRp?S.cityRp.minutes:600;
  L.citizens.forEach(function(ci,i){
    if(!ci.g){npcStep(ci,dt,{danger:danger,others:L.citizens});return;}
    citizenLifeTick129(ci,dt,minutes);
    if(ci.injured129){ci.g.rotation.x=-1.35;ci.g.position.set(ci.x,0.12,ci.z);
      ci.g.visible=S.p.zone==="city";return;}
    if(ci.crossing129){ci.g.position.set(ci.x,Math.abs(Math.sin(ci.phase||0))*0.04,ci.z);
      ci.g.rotation.y=ci.heading;ci.g.visible=S.p.zone==="city";return;}
    if(ci.state==="sleeping"||ci.state==="toilet"||ci.state==="shower"){
      ci.g.position.set(ci.x,0,ci.z);ci.g.rotation.x=ci.state==="sleeping"?-0.55:0;
      ci.g.visible=S.p.zone==="city"&&Math.hypot(ci.x-S.p.x,ci.z-S.p.z)<CITIZEN_CULL125;
      if(ci.label)ci.label.visible=Math.hypot(ci.x-S.p.x,ci.z-S.p.z)<14;return;}
    if(ci.stunT>0){ci.stunT-=dt;ci.g.rotation.x=-0.9*Math.min(1,ci.stunT);
      ci.g.position.set(ci.x,0,ci.z);
      if(ci.stunT<=0)ci.g.rotation.x=0;return;}
    var dist=Math.hypot(ci.x-S.p.x,ci.z-S.p.z);
    var lod=lodLevel(dist);
    ci.lodTick=(ci.lodTick||0)+1;
    if(ci.label)ci.label.visible=lod.label&&S.p.zone==="city";
    if(ci.lodTick%lod.updateEvery===0||dist<16){
      /* routine: pause states near home/work/lunch places */
      var routine=ci.identity?citizenRoutine(ci.identity,minutes):null;
      if(routine&&(routine.place+"/"+routine.state)!==ci.routineKey){
        ci.routineKey=routine.place+"/"+routine.state;
        if(routine.state==="sitting"||routine.state==="shopping"||routine.state==="talking"){
          ci.pauseState=routine.state;ci.pauseAt=ci.wpi;}
      }
      npcStep(ci,dt*lod.updateEvery,{danger:danger,others:L.citizens});
    }
    ci.g.position.set(ci.x,ci.moving?Math.abs(Math.sin(ci.phase||0))*0.04:0,ci.z);
    ci.g.rotation.y=ci.heading||0;
    ci.g.visible=S.p.zone==="city"&&dist<CITIZEN_CULL125; /* v126 far-citizen culling */
    if(lod.anim){
      var sw=Math.sin(ci.phase||0)*(ci.moving?0.55:0.10);
      if(ci.armL)ci.armL.rotation.x=sw;if(ci.armR)ci.armR.rotation.x=-sw;
      if(ci.legL)ci.legL.rotation.x=-sw*0.85;if(ci.legR)ci.legR.rotation.x=sw*0.85;
      if(ci.char113&&CharactersV113){ /* v113 talk pose + blinking */
        if(ci.pauseState==="talking"&&!ci.moving)
          CharactersV113.applyPose(ci.char113,
            CharactersV113.poseAt("talk",L.t+ci.seed),0.55);
        var blink=CharactersV113.blinkAt(L.t+ci.seed*0.7);
        (ci.char113.face.eyes||[]).forEach(function(eye){
          eye.scale.y=eye.userData.baseY*(1-blink*0.88);});
      }
    }
  });
  /* v126 children follow their parent through Goldstadt */
  if(L.children126)L.children126.forEach(function(kid){
    var parent=null;
    for(var pi=0;pi<L.citizens.length;pi++)
      if(L.citizens[pi].identity&&L.citizens[pi].identity.id===kid.parentId)
        parent=L.citizens[pi];
    if(!parent)for(var pj=0;pj<L.citizens.length;pj++)
      if(L.citizens[pj].identity&&
         kid.child.parents.indexOf(L.citizens[pj].identity.id)>=0)
        parent=L.citizens[pj];
    if(!parent){kid.g.visible=false;return;}
    var tx=parent.x+Math.cos(parent.heading||0)*kid.offset,
        tz=parent.z-Math.sin(parent.heading||0)*kid.offset+0.35;
    kid.x+=(tx-kid.x)*Math.min(1,dt*3.2);
    kid.z+=(tz-kid.z)*Math.min(1,dt*3.2);
    if(!kid.x&&!kid.z){kid.x=tx;kid.z=tz;}
    kid.heading=parent.heading||0;kid.phase+=dt*7;
    kid.g.position.set(kid.x,Math.abs(Math.sin(kid.phase))*0.035,kid.z);
    kid.g.rotation.y=kid.heading;
    var kdist=Math.hypot(kid.x-S.p.x,kid.z-S.p.z);
    kid.g.visible=S.p.zone==="city"&&kdist<CITIZEN_CULL125;
    if(kid.g.userData.label126)
      kid.g.userData.label126.visible=kdist<14&&S.p.zone==="city";
    var ksw=Math.sin(kid.phase)*0.5;
    if(kid.armL)kid.armL.rotation.x=ksw;
    if(kid.armR)kid.armR.rotation.x=-ksw;
    if(kid.legL)kid.legL.rotation.x=-ksw*0.85;
    if(kid.legR)kid.legR.rotation.x=ksw*0.85;});
  /* building visit for contracts when standing at a door */
  if(S.p.zone==="city"){
    S.visitTick=(S.visitTick||0)+dt;
    if(S.visitTick>1){S.visitTick=0;
      CITY_BUILDINGS.slice().sort(function(a,b2){return a.z-b2.z;}) /* v116 painter order */
      .forEach(function(b){
        var d=buildingDoor(b);
        if(Math.hypot(S.p.x-d.x,S.p.z-d.z)<3.2)recordBuildingVisit(b.id);});
    }
  }
}

function syncWanted3D(dt){
  if(!S||!S.wanted3d)return;
  var W=S.wanted3d,w=S.wanted||createWantedState(),lv=wantedLevel(w.stars);
  var sim=S.policeSim;
  W.officers.forEach(function(o,i){
    var on=!!sim&&i<lv.police&&i<sim.officers.length&&S.p.zone==="city";
    o.g.visible=on;if(!on)return;
    var so=sim.officers[i];
    o.g.position.set(so.x,so.stun>0?0:Math.abs(Math.sin(so.phase))*0.035,so.z);
    o.g.rotation.y=so.heading;o.g.rotation.x=so.stun>0?-0.55:0;
    var sw=Math.sin(so.phase)*0.55;
    o.armL.rotation.x=sw;o.armR.rotation.x=-sw;
    o.legL.rotation.x=-sw;o.legR.rotation.x=sw;
    o.auto.visible=lv.autoWeapons&&i%2===0;
    if(o.auto.visible){o.armL.rotation.x=-0.95;o.armR.rotation.x=-0.75;}
  });
  var visibleCars=[];
  if(lv.cars===1)visibleCars=[0];
  else if(lv.cars===2)visibleCars=lv.armored?[0,2]:[0,1];
  else if(lv.cars===3)visibleCars=[0,2,3];
  else if(lv.cars>=4)visibleCars=[0,1,2,3];
  var flash=Math.floor(performance.now()/180)%2===0;
  W.cars.forEach(function(car,i){
    var vi=visibleCars.indexOf(i);
    var on=!!sim&&vi>=0&&vi<sim.cars.length&&S.p.zone==="city";
    car.g.visible=on;if(!on)return;
    var sc=sim.cars[vi];
    car.g.position.set(sc.x,0,sc.z);
    car.g.rotation.y=sc.heading-Math.PI/2;
    car.wheels.forEach(function(wh){wh.rotation.z-=sc.speed*dt*2.2;});
    car.redMat.emissiveIntensity=flash?2.4:0.15;
    car.blueMat.emissiveIntensity=flash?0.15:2.4;
  });
  if(W.parkedCars)W.parkedCars.forEach(function(car,i){
    car.g.visible=S.p.zone==="city";
    var ph=(Math.floor(performance.now()/180)+i)%2===0;
    car.redMat.emissiveIntensity=ph?2.2:0.25;
    car.blueMat.emissiveIntensity=ph?0.25:2.2;});
  if(W.heli){
    var heliOn=!!sim&&lv.helicopter&&sim.heli.active&&S.p.zone==="city";
    W.heli.visible=heliOn;
    if(heliOn){
      W.heli.position.set(sim.heli.x,sim.heli.y,sim.heli.z);
      W.heli.rotation.y=sim.heli.heading-Math.PI/2;
      if(W.rotor)W.rotor.rotation.y=sim.heli.rotor||0;
      if(W.spot){W.spot.target.position.set(S.p.x,0,S.p.z);W.spot.target.updateMatrixWorld();}
    }
  }
  if(W.prisonDoor){
    var open=0;
    if(S.releaseT>0)open=Math.min(1,(1.9-S.releaseT)/1.9);
    W.prisonDoor.position.x=120+open*2.55;
  }
}
function render3D(dt){
  var p=S.p,T=window.THREE;
  /* collision push-out (skip while sitting on furniture) */
  if(S.exitCollider&&S.exit107)S.exitCollider.enabled=!S.exit107.isOpen;
  if(!p.sitting&&S.colliders)S.colliders.forEach(function(c){
    if(c.dynamic&&c.enabled===false)return;
    if(p.x>c.minX-0.37&&p.x<c.maxX+0.37&&p.z>c.minZ-0.37&&p.z<c.maxZ+0.37 /* v118 collision radius +17% */){
      var dl=p.x-(c.minX-0.37),dr=(c.maxX+0.37)-p.x,dn=p.z-(c.minZ-0.37),df=(c.maxZ+0.37)-p.z;
      var m=Math.min(dl,dr,dn,df);
      if(m===dl)p.x=c.minX-0.37;else if(m===dr)p.x=c.maxX+0.37;else if(m===dn)p.z=c.minZ-0.37;else p.z=c.maxZ+0.37;
    }});
  var ch=S.char,crouch=S.input.crouch&&!p.sitting;
  if(!ch||!ch.g){if(S.rebuildChar)S.rebuildChar();ch=S.char;if(!ch)return;}
  recoverPlayer(p,false);
  ch.g.visible=true; /* officer must always be visible, never shadow-only */
  ch.g.scale.setScalar(safeHeight(S.avatar.height)*SECURITY103.scale);
  var baseY=p.sitting?(p.seatY||0.55)-0.98*safeHeight(S.avatar.height)+0.42:p.y;
  var renderY=Math.max(0,finiteOr(p.sitting?baseY:p.y,0))+(crouch?-0.34:0);
  ch.g.position.set(p.x,Math.max(crouch?-0.34:0,renderY),p.z);
  if(!isFinite(ch.g.position.x)||!isFinite(ch.g.position.y)||!isFinite(ch.g.position.z)){
    recoverPlayer(p,true);ch.g.position.set(p.x,0,p.z);ch.g.visible=true;}
  ch.g.rotation.y=p.heading;
  ch.g.rotation.x=p.pose==="lie"&&p.sitting?-Math.PI/2.15:0;
  /* Mature realistic animation (v107): blended walk/run/sprint gait with
     knee lift in swing-through, elbow drive, hip roll/yaw, counter-rotating
     torso, head stabilisation, landing dip, jump/fall pose, idle weight
     shift and breathing. All joints damped — no snapping, not childish. */
  var A=S.anim||(S.anim={move:0,run:0,prevHeading:p.heading,turn:0});
  var damp=function(cur,target,rate){return cur+(target-cur)*(1-Math.exp(-dt*(rate||10)));};
  A.move=damp(A.move,p.moving&&!p.sitting?1:0,7);
  A.run=damp(A.run,(S.input.run||p.sprint)&&p.moving?1:0,5);
  var dHead=Math.atan2(Math.sin(p.heading-A.prevHeading),Math.cos(p.heading-A.prevHeading));
  A.turn=damp(A.turn,Math.max(-1,Math.min(1,dHead/Math.max(dt,0.001)*0.12)),6);A.prevHeading=p.heading;
  var ph=p.phase,gait=Math.sin(ph),gait2=Math.sin(ph+Math.PI);
  var amp=(0.42+0.32*A.run)*A.move;                 /* mature leg swing, not marching */
  var breathT=performance.now()/1650;
  var breathe=Math.sin(breathT)+0.32*Math.sin(breathT*2+0.6); /* uneven human breath */
  breathe/=1.32;
  var idleShift=Math.sin(performance.now()/4600)+0.4*Math.sin(performance.now()/1900);
  idleShift/=1.4;
  var bob=A.move*Math.abs(Math.cos(ph))*(0.018+0.026*A.run);
  var landDip=p.landT>0?Math.sin((p.landT/0.28)*Math.PI)*0.07:0;
  ch.hips.position.y=0.96+bob-landDip+(1-A.move)*breathe*0.005-(crouch?0.10:0);
  ch.hips.position.x=(1-A.move)*idleShift*0.018;
  ch.hips.rotation.z=damp(ch.hips.rotation.z,A.move*gait*0.055+(1-A.move)*idleShift*0.02-A.turn*0.06*A.move,10);
  ch.hips.rotation.y=damp(ch.hips.rotation.y,A.move*gait*0.07,10);
  ch.torso.rotation.y=damp(ch.torso.rotation.y,-A.move*gait*0.11+(1-A.move)*Math.sin(performance.now()/3400)*0.035,9);
  ch.torso.scale.set(1.22+breathe*0.010,1+breathe*0.010,1.15+breathe*0.016); /* v107 chunky chest */
  ch.armL.position.y=0.54+breathe*0.006*(1-A.move*0.5); /* shoulders rise with breath */
  ch.armR.position.y=0.54+breathe*0.006*(1-A.move*0.5);
  ch.headG.position.y=0.80+breathe*0.0035*(1-A.move); /* v107 big head raised */
  var legLx,legRx,armLx,armRx,kneeLx,kneeRx,elbLx,elbRx,torsoX,armSpread=0.09;
  if(p.sitting&&p.pose!=="lie"){
    legLx=legRx=-1.42;kneeLx=kneeRx=1.38;armLx=armRx=-0.42+breathe*0.02;
    elbLx=elbRx=-0.55;torsoX=0.06+breathe*0.015;
  }else if(!p.grounded){
    var rising=p.vy>0.4;
    legLx=rising?-0.55:0.35;legRx=rising?0.30:-0.25;
    kneeLx=rising?0.85:0.35;kneeRx=rising?0.45:0.70;
    armLx=rising?-0.9:-0.35;armRx=rising?-0.7:-0.5;elbLx=elbRx=-0.5;
    torsoX=rising?0.10:0.20;armSpread=rising?0.28:0.42;
  }else if(crouch){
    legLx=-1.05+A.move*gait*0.35;legRx=0.45-A.move*gait*0.35;
    kneeLx=1.25;kneeRx=0.85;
    armLx=-0.35+A.move*gait2*0.3;armRx=-0.35+A.move*gait*0.3;
    elbLx=elbRx=-0.65;torsoX=0.38;
  }else{
    legLx=gait*amp;legRx=gait2*amp;
    /* knee bends mainly while the leg swings through, straight at stance */
    kneeLx=Math.max(0,Math.sin(ph-0.7))*(0.55+0.65*A.run)*A.move+landDip*4;
    kneeRx=Math.max(0,Math.sin(ph+Math.PI-0.7))*(0.55+0.65*A.run)*A.move+landDip*4;
    var armAmp=(0.34+0.30*A.run)*A.move;
    armLx=gait2*armAmp+breathe*0.018*(1-A.move);
    armRx=gait*armAmp-breathe*0.018*(1-A.move);
    elbLx=-(0.28+0.55*A.run)-Math.max(0,gait2)*0.18*A.move;
    elbRx=-(0.28+0.55*A.run)-Math.max(0,gait)*0.18*A.move;
    torsoX=0.028*(1-A.move)+A.move*(0.045+0.12*A.run)+landDip*1.4; /* natural slight forward posture */
  }
  var nearArmory=p.zone==="apartment"&&Math.hypot(p.x-5.4,p.z+0.8)<2.4;
  if(ch.ak)ch.ak.visible=nearArmory||!!S.range||S.weaponT>0;if(ch.holster)ch.holster.visible=equipmentEquipped("holster-training");if(ch.cuffs)ch.cuffs.visible=equipmentEquipped("handcuffs");
  if(ch.ak&&ch.ak.visible&&(!p.moving||S.weaponT>0)&&!p.sitting){armLx=-0.95;armRx=-0.75;elbLx=-0.45;elbRx=-0.85;torsoX=0.08;}
  ch.legL.rotation.x=damp(ch.legL.rotation.x,legLx,14);
  ch.legR.rotation.x=damp(ch.legR.rotation.x,legRx,14);
  ch.armL.rotation.x=damp(ch.armL.rotation.x,armLx,12);
  ch.armR.rotation.x=damp(ch.armR.rotation.x,armRx,12);
  if(ch.kneeL)ch.kneeL.rotation.x=damp(ch.kneeL.rotation.x,kneeLx,14);
  if(ch.kneeR)ch.kneeR.rotation.x=damp(ch.kneeR.rotation.x,kneeRx,14);
  if(ch.elbowL)ch.elbowL.rotation.x=damp(ch.elbowL.rotation.x,elbLx,12);
  if(ch.elbowR)ch.elbowR.rotation.x=damp(ch.elbowR.rotation.x,elbRx,12);
  ch.torso.rotation.x=damp(ch.torso.rotation.x,torsoX,9);
  ch.armL.rotation.z=damp(ch.armL.rotation.z,armSpread+0.018,8); /* slight human asymmetry */
  ch.armR.rotation.z=damp(ch.armR.rotation.z,-(armSpread-0.012),8);
  ch.legL.rotation.z=damp(ch.legL.rotation.z,A.move*gait*0.025,10); /* pelvis/leg sway */
  ch.legR.rotation.z=damp(ch.legR.rotation.z,A.move*gait2*0.025,10);
  /* head stabilised against hip roll; slow look-around only at idle */
  ch.headG.rotation.z=damp(ch.headG.rotation.z,-ch.hips.rotation.z*0.7,8);
  ch.headG.rotation.y=damp(ch.headG.rotation.y,
    p.moving?A.turn*0.25:Math.sin(performance.now()/2600)*0.20,5);
  ch.headG.rotation.x=damp(ch.headG.rotation.x,0.035*(1-A.move)+A.move*(0.045+0.05*A.run)+breathe*0.008,8);
  if(CharactersV113&&ch.face){ /* v113 punch via animation manager */
    if(S.punchT>0&&S.animMgr){
      if(S.animMgr.current()!=="punch")S.animMgr.play("punch",{fade:0.05});
      S.animMgr.update(dt);}
    var blink113=CharactersV113.blinkAt(performance.now()/1000);
    CharactersV113.retargetFace(ch,{eyeOpenL:1-blink113*0.92,
      eyeOpenR:1-blink113*0.92});}
  animateCompanion(dt);if(S.activeSceneId==="city"){animateCityLife(dt);syncWanted3D(dt);}
  if(S.navArrow){var ni3=navInfo();
    S.navArrow.position.set(p.x,3.35+Math.sin(performance.now()/320)*0.07,p.z);
    S.navArrow.rotation.y=ni3.angle;
    S.navArrow.visible=ni3.dist>=2.2;} /* partner + living city */
  /* third-person camera v107: safe solver, look at midpoint of both */
  var camTarget,lookX=p.x,lookZ=p.z;
  if(S.comp&&isFinite(S.comp.x)){lookX=(p.x+S.comp.x)/2;lookZ=(p.z+S.comp.z)/2;}
  if(S.faceView){
    camTarget=new T.Vector3(p.x+Math.sin(p.heading)*1.55,2.05,p.z+Math.cos(p.heading)*1.55);
  }else{
    var sc=safeCamera(p);
    camTarget=new T.Vector3(sc.x,sc.y,sc.z);
    S.effCamYaw=sc.yaw;
  }
  if(!S.camSnap){S.camera.position.copy(camTarget);S.camSnap=true;}
  else S.camera.position.lerp(camTarget,S.faceView?0.35:0.22);
  var lookY=S.faceView?1.95:1.55+Math.min(0.85,Math.max(0,p.y||0))+(p.sitting?-0.35:0);
  S.camera.lookAt(lookX,lookY,lookZ);
  if(S.charLight)S.charLight.position.set(p.x+1.6,3.1,p.z+2.2);S.sun.position.set(p.x+18,26,p.z+12);S.sun.target.position.set(p.x,0,p.z);S.sun.target.updateMatrixWorld();
  var t0=performance.now();
  tickSceneState(S.sceneState,true);S.renderer.render(S.scene,S.camera); /* ONE renderer, active scene only */
  /* v107 watchdog: if either character projects outside/behind camera,
     snap camera to safe framing. */
  try{
    function inFrame(x,z){
      var v=new T.Vector3(x,1.0,z).project(S.camera);
      return v.z<1&&Math.abs(v.x)<0.96&&Math.abs(v.y)<0.98;}
    var okF=inFrame(p.x,p.z)&&(!S.comp||inFrame(S.comp.x,S.comp.z));
    if(!okF){S.badFrames=(S.badFrames||0)+1;S.goodFrames=0;
      if(S.badFrames>20&&!S.faceView){S.camSnap=false;S.badFrames=0;}}
    else{S.goodFrames=(S.goodFrames||0)+1;S.badFrames=0;}
  }catch(e){}
  S.frameMs=S.frameMs*0.95+(performance.now()-t0)*0.05;
  if(S.frameMs>26&&S.pr>1){S.pr=Math.max(1,S.pr-0.25);S.renderer.setPixelRatio(S.pr);S.resize();S.frameMs=16;if(S.pr<=1.25&&S.sun)S.sun.castShadow=false;}
}
/* ---------- 2D offline fallback (same controls) ---------- */
function ensureCityLife2D126(){
  if(S.cityLife&&S.cityLife.citizens&&S.cityLife.citizens.length)return S.cityLife;
  var citizens=CITIZEN_ROSTER.map(function(idn,i){
    var sp=citizenSpawn125(i);
    return {x:sp.x,z:sp.z,identity:idn,state:"walking",route:sp.route,
     wpi:sp.wpi,seed:i,speed:1.05+(i%3)*0.22,phase:i*1.3,heading:0,
     pauseT:0,stunT:0,walk:true,dir:1,baseYaw:0,routineKey:"",lodTick:i%6};});
  var types=["car","car","taxi","car","ambulance","car","fire","police",
   "car","taxi","car","car"];
  var cars=types.map(function(type,i){
    var route=TRAFFIC_ROUTES[i%TRAFFIC_ROUTES.length];
    var seg=i%route.length,a=route[seg],b=route[(seg+1)%route.length];
    var t=0.12+((i*37)%70)/100;
    return {x:a[0]+(b[0]-a[0])*t,z:a[1]+(b[1]-a[1])*t,route:route,
     wpi:(seg+1)%route.length,speed:2.5+(i%3),cruise:4.4+(i%3)*0.7,
     heading:Math.atan2(b[0]-a[0],b[1]-a[1]),type:type,wheels:[]};});
  S.cityLife={t:0,cars:cars,citizens:citizens,lights:[],is2D126:true};
  return S.cityLife;}
function stepCityLife2D126(dt){
  var L=ensureCityLife2D126();L.t+=dt;
  var people=[{x:S.p.x,z:S.p.z}];
  if(S.comp)people.push({x:S.comp.x,z:S.comp.z});
  L.citizens.forEach(function(ci){people.push({x:ci.x,z:ci.z});});
  L.cars.forEach(function(car){trafficStep(car,dt,{t:L.t,people:people,vehicles:L.cars,grip130:(worldNow130()||{}).grip});});
  stepAccidents129(dt);
  L.citizens.forEach(function(ci){
    citizenLifeTick129(ci,dt,S.cityRp?S.cityRp.minutes:600);
    if(ci.injured129||ci.crossing129||ci.state==="sleeping"||
       ci.state==="toilet"||ci.state==="shower")return;
    npcStep(ci,dt,{others:L.citizens});});
}
function init2D(){
  ensureCityLife2D126(); /* v126 cloud: citizens + traffic exist in 2D too */
  var cv=document.createElement("canvas");cv.className="t3d-canvas2d";cv.style.cssText="position:absolute;inset:0;width:100%;height:100%;background:#c9a87c";S.stage.style.background="linear-gradient(#bfe3ff,#eef7ff)";S.stage.appendChild(cv);S.cv=cv;try{render2D();}catch(e){}
}
function render2D(){
  var cv=S.cv;if(!cv)return;
  var w=S.stage.clientWidth||innerWidth,h=S.stage.clientHeight||innerHeight;
  var dpr=Math.min(2,window.devicePixelRatio||1); /* v116 crisp cloud/phone canvas */
  if(cv.width!==Math.round(w*dpr)||cv.height!==Math.round(h*dpr)){
    cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr);}
  var c=cv.getContext("2d");c.setTransform(dpr,0,0,dpr,0,0);
  var p=S.p,aspect=w/Math.max(1,h);
  /* v116 responsive 2D scale: desktop/cloud sees a whole street (not giant
     fragments), phone portrait stays readable. */
  var scale=aspect>1.25?Math.min(54,w/26,h/15.5):
    Math.max(30,Math.min(46,w/10.5,h/19));
  if(p.zone!=="city")scale=Math.max(scale,Math.min(76,w/11.5,h/13.5)); /* v117 interior zoom prison/apartment/academy */
  var ox=w/2-p.x*scale,oy=h/2-p.z*scale;
  c.fillStyle=p.zone==="city"?"#a8c69a":"#d9b98a";c.fillRect(0,0,w,h); /* v112 bright city */
  function rect(x,z,rw,rd,col){c.fillStyle=col;c.fillRect(ox+(x-rw/2)*scale,oy+(z-rd/2)*scale,rw*scale,rd*scale);}
  function labelPill118(text,sx,sy,fg){ /* v118 labels clamped on screen, never clipped/mirrored */
    c.save();c.direction="ltr";c.textAlign="center";c.textBaseline="middle";
    var fs=text.length>34?9:(text.length>24?10:11);
    c.font="bold "+fs+"px Tahoma,sans-serif";
    var tw=c.measureText(text).width+16,pos=clampLabel118(sx,sy,tw,w,h);
    c.fillStyle="rgba(10,14,20,.9)";c.beginPath();
    if(c.roundRect)c.roundRect(pos.x-pos.w/2,pos.y-10,pos.w,20,10);
    else c.rect(pos.x-pos.w/2,pos.y-10,pos.w,20);c.fill();
    c.strokeStyle="#c9a227";c.lineWidth=1.5;c.stroke();
    c.fillStyle=fg||"#f5d76e";c.fillText(text,pos.x,pos.y,pos.w-8);c.restore();
  }
  /* v112 top-down car that reads as a car: rounded body, glass cabin,
     4 wheels, headlights/taillights, stripe/badge for police. */
  function drawCar2D(x,z,heading,color,police,kind){ /* v115 kind: police/taxi/ambulance/fire/car */
    var sx=ox+x*scale,sy=oy+z*scale;
    if(sx<-90||sx>w+90||sy<-90||sy>h+90)return; /* v115 offscreen cull */
    c.save();c.translate(ox+x*scale,oy+z*scale);c.rotate(heading);
    var L=scale*2.95,Wd=scale*1.42; /* v118 car reads as car */ /* v117 cars read as cars */
    c.fillStyle="rgba(0,0,0,.28)";c.beginPath();
    c.ellipse(scale*0.06,scale*0.10,L*0.52,Wd*0.55,0,0,7);c.fill(); /* shadow */
    c.fillStyle="#111318";
    [[-0.98,-0.62],[0.98,-0.62],[-0.98,0.62],[0.98,0.62]] /* v118 wheels at body edge */.forEach(function(wh){
      c.beginPath();c.ellipse(wh[0]*scale,wh[1]*scale,scale*0.24,scale*0.15,0,0,7);c.fill();
      c.fillStyle="#d8dde3";c.beginPath();
      c.arc(wh[0]*scale,wh[1]*scale,scale*0.075,0,7);c.fill();c.fillStyle="#111318";});
    c.fillStyle=color;c.strokeStyle="rgba(0,0,0,.55)";c.lineWidth=2;
    c.beginPath();
    if(c.roundRect)c.roundRect(-L/2,-Wd/2,L,Wd,scale*0.30);else c.rect(-L/2,-Wd/2,L,Wd);
    c.fill();c.stroke();
    c.fillStyle="#16283a"; /* glass cabin + windshield */
    c.beginPath();
    if(c.roundRect)c.roundRect(-L*0.30,-Wd*0.38,L*0.52,Wd*0.76,scale*0.16);
    else c.rect(-L*0.30,-Wd*0.38,L*0.52,Wd*0.76);
    c.fill();
    c.fillStyle="#7fc6e8";c.fillRect(L*0.16,-Wd*0.34,scale*0.10,Wd*0.68);
    c.fillStyle=color;c.fillRect(-L*0.16,-Wd*0.34,L*0.24,Wd*0.68); /* roof */
    if(police){c.fillStyle="#d9a441";c.fillRect(-L/2,Wd*0.18,L,scale*0.09);
      c.beginPath();c.arc(L*0.30,0,scale*0.11,0,7);c.fill();
      var fl=Math.floor(performance.now()/180)%2;
      c.fillStyle=fl?"#ff2a2a":"#7a1010";c.fillRect(-scale*0.20,-scale*0.15,scale*0.18,scale*0.30);
      c.fillStyle=fl?"#102a7a":"#2255ff";c.fillRect(-scale*0.01,-scale*0.15,scale*0.18,scale*0.30);}
    c.fillStyle="#fff6cc"; /* headlights */
    [-0.32,0.32].forEach(function(dy){c.beginPath();
      c.arc(L/2-scale*0.05,dy*scale,scale*0.085,0,7);c.fill();});
    c.fillStyle="#cc1122"; /* taillights */
    [-0.32,0.32].forEach(function(dy){c.fillRect(-L/2,dy*scale-scale*0.07,scale*0.07,scale*0.14);});
    /* v115 mirrors, door seams, plate — reads as a car, not a rectangle */
    c.fillStyle="#14181d";
    [-1,1].forEach(function(sd){c.beginPath();
      c.ellipse(L*0.24,sd*(Wd/2+scale*0.07),scale*0.10,scale*0.06,0,0,7);c.fill();});
    c.strokeStyle="rgba(0,0,0,.45)";c.lineWidth=1.5;
    [-0.05,0.22].forEach(function(dx){c.beginPath();
      c.moveTo(dx*scale,-Wd*0.40);c.lineTo(dx*scale,Wd*0.40);c.stroke();});
    c.fillStyle="#f4f6f8";c.fillRect(L/2-scale*0.16,-scale*0.16,scale*0.13,scale*0.32); /* plate */
    c.fillStyle="#14181d";c.fillRect(L/2-scale*0.05,-Wd*0.30,scale*0.07,Wd*0.60); /* grille */
    c.fillRect(L/2,-Wd/2,scale*0.09,Wd);c.fillRect(-L/2-scale*0.09,-Wd/2,scale*0.09,Wd); /* bumpers */
    c.fillStyle="#7fc6e8";c.fillRect(-L*0.34,-Wd*0.32,scale*0.09,Wd*0.64); /* rear window */
    c.fillStyle="#14100c";c.font="bold "+Math.max(8,scale*0.20)+"px sans-serif";
    c.textAlign="center";c.textBaseline="middle";c.direction="ltr";
    /* v117 car text upright, never mirrored/upside-down */
    c.save();c.rotate(carTextAngle118(heading)); /* v118 text along body, readable, never mirrored */
    if(police||kind==="police")c.fillText("POLIZEI",0,0);
    else if(kind==="taxi"){c.fillStyle="#14100c";
      c.fillRect(-scale*0.22,-scale*0.16,scale*0.44,scale*0.32);
      c.fillStyle="#f2c14e";c.fillText("TAXI",0,0);}
    else if(kind==="ambulance"){c.fillStyle="#d42a2a";
      c.fillRect(-L*0.36,-scale*0.07,scale*0.42,scale*0.14);
      c.fillRect(-L*0.36+scale*0.14,-scale*0.21,scale*0.14,scale*0.42);}
    else if(kind==="fire"){c.strokeStyle="#d8dde3";c.lineWidth=3;
      c.beginPath();c.moveTo(-L*0.42,-scale*0.14);c.lineTo(L*0.30,-scale*0.14);
      c.moveTo(-L*0.42,scale*0.14);c.lineTo(L*0.30,scale*0.14);c.stroke();
      for(var rung=0;rung<5;rung++){c.beginPath();
        c.moveTo(-L*0.36+rung*scale*0.30,-scale*0.14);
        c.lineTo(-L*0.36+rung*scale*0.30,scale*0.14);c.stroke();}}
    c.restore(); /* v117 upright car text */
    c.restore();
  }
  /* v112 small full figure (head/torso/legs/arms), not a huge circle */
  function drawPerson2D(x,z,heading,uniform,skin,hair,female,label,opts){ /* v116 detailed figure */
    var bob=Math.sin(performance.now()/180)*scale*0.02;
    /* v117 characters always upright (heading PI no longer flips/mirrors figure) */
    c.save();c.translate(ox+x*scale,oy+z*scale-bob);
    var u=scale*0.49*((opts&&opts.scaleFactor)||1); /* v118 characters +17% in 2D too; v126 child size by age */
    c.fillStyle="rgba(0,0,0,.25)";c.beginPath();c.ellipse(0,u*0.55,u*0.85,u*0.35,0,0,7);c.fill();
    c.fillStyle="#f5d76e";c.beginPath(); /* v117 heading arrow at feet */
    var ha=(heading||0)-Math.PI/2;
    c.moveTo(Math.cos(ha)*u*1.15,u*0.55+Math.sin(ha)*u*0.55);
    c.lineTo(Math.cos(ha+2.5)*u*0.55,u*0.55+Math.sin(ha+2.5)*u*0.30);
    c.lineTo(Math.cos(ha-2.5)*u*0.55,u*0.55+Math.sin(ha-2.5)*u*0.30);
    c.closePath();c.fill();
    if(female){c.fillStyle=hair;c.beginPath(); /* v118 long hair BEHIND torso/vest */
      c.ellipse(0,-u*0.55,u*0.46,u*0.95,0,0,7);c.fill();}
    c.strokeStyle="#232830";c.lineWidth=u*0.34;c.lineCap="round";
    c.beginPath();c.moveTo(-u*0.28,u*0.25);c.lineTo(-u*0.34,u*0.95);c.stroke(); /* legs */
    c.beginPath();c.moveTo(u*0.28,u*0.25);c.lineTo(u*0.34,u*0.95);c.stroke();
    if(female){c.fillStyle=uniform;c.beginPath();
      c.moveTo(-u*0.55,-u*0.1);c.lineTo(u*0.55,-u*0.1);
      c.lineTo(u*0.85,u*0.62);c.lineTo(-u*0.85,u*0.62);c.closePath();c.fill();
      c.strokeStyle="#c9a227";c.lineWidth=2;
      c.beginPath();c.moveTo(-u*0.85,u*0.62);c.lineTo(u*0.85,u*0.62);c.stroke();}
    c.fillStyle=uniform;c.beginPath(); /* torso */
    if(c.roundRect)c.roundRect(-u*0.62,-u*0.95,u*1.24,u*1.25,u*0.35);
    else c.rect(-u*0.62,-u*0.95,u*1.24,u*1.25);
    c.fill();c.strokeStyle="rgba(0,0,0,.4)";c.lineWidth=1.5;c.stroke();
    c.strokeStyle=uniform;c.lineWidth=u*0.30; /* arms */
    c.beginPath();c.moveTo(-u*0.62,-u*0.75);c.lineTo(-u*0.95,u*0.15);c.stroke();
    c.beginPath();c.moveTo(u*0.62,-u*0.75);c.lineTo(u*0.95,u*0.15);c.stroke();
    /* v116 vest stripes, belt, radio, bodycam, handcuffs, shoes */
    c.fillStyle="rgba(245,215,110,.92)";
    c.fillRect(-u*0.58,-u*0.48,u*1.16,u*0.13);
    c.fillRect(-u*0.58,-u*0.12,u*1.16,u*0.13);
    c.fillStyle="#14181d";c.fillRect(-u*0.62,u*0.18,u*1.24,u*0.20);
    c.fillStyle="#c9a227";c.fillRect(-u*0.13,u*0.20,u*0.26,u*0.16);
    c.fillStyle="#20262e";c.fillRect(-u*0.55,-u*0.88,u*0.24,u*0.34); /* radio */
    c.strokeStyle="#20262e";c.lineWidth=2;c.beginPath();
    c.moveTo(-u*0.48,-u*0.88);c.lineTo(-u*0.62,-u*1.28);c.stroke();
    c.fillStyle="#111";c.fillRect(u*0.18,-u*0.86,u*0.24,u*0.20); /* bodycam */
    c.fillStyle="#ff3b30";c.beginPath();c.arc(u*0.30,-u*0.76,u*0.055,0,7);c.fill();
    c.strokeStyle="#d8dde3";c.lineWidth=2;
    c.beginPath();c.arc(-u*0.72,u*0.30,u*0.14,0,7);c.stroke(); /* handcuffs */
    c.beginPath();c.arc(-u*0.50,u*0.42,u*0.14,0,7);c.stroke();
    c.fillStyle="#14181d";
    [-1,1].forEach(function(sd){c.beginPath();
      c.ellipse(sd*u*0.34,u*1.00,u*0.24,u*0.13,0,0,7);c.fill();
      c.fillStyle="#f4f6f8";c.fillRect(sd*u*0.34-u*0.24,u*1.06,u*0.48,u*0.07);
      c.fillStyle="#14181d";});
    c.fillStyle="#c9a227";c.beginPath();c.arc(u*0.30,-u*0.55,u*0.14,0,7);c.fill(); /* badge */
    if(opts&&opts.umbrella){c.fillStyle="#2a4a9e";c.beginPath(); /* v131 rain */
      c.ellipse(0,-u*1.85,u*1.05,u*0.42,0,Math.PI,0);c.fill();
      c.strokeStyle="#333";c.lineWidth=2;c.beginPath();
      c.moveTo(u*0.55,-u*1.85);c.lineTo(u*0.55,-u*0.7);c.stroke();}
    if(opts&&opts.cane){c.strokeStyle="#5a4632";c.lineWidth=3;c.beginPath();
      c.moveTo(u*0.95,-u*0.2);c.lineTo(u*1.05,u*1.0);c.stroke();}
    if(opts&&opts.backpack){c.fillStyle="#c94f7c";
      c.fillRect(-u*0.95,-u*0.85,u*0.34,u*0.85);}
    if(opts&&opts.priest){ /* v126 Father Matthias clothing */
      c.fillStyle="#14141a";c.beginPath(); /* black cassock/Talar */
      c.moveTo(-u*0.62,-u*0.95);c.lineTo(u*0.62,-u*0.95);
      c.lineTo(u*0.88,u*0.95);c.lineTo(-u*0.88,u*0.95);c.closePath();c.fill();
      c.fillStyle="#ffffff";c.fillRect(-u*0.20,-u*1.02,u*0.40,u*0.20); /* white collar */
      c.fillStyle="#c9a227"; /* gold stole */
      c.fillRect(-u*0.42,-u*0.92,u*0.20,u*1.55);
      c.fillRect(u*0.22,-u*0.92,u*0.20,u*1.55);
      c.fillStyle="#f5d76e"; /* cross */
      c.fillRect(-u*0.045,-u*0.55,u*0.09,u*0.42);
      c.fillRect(-u*0.16,-u*0.42,u*0.32,u*0.09);}
    c.fillStyle=skin;c.beginPath();c.arc(0,-u*1.22,u*HEAD118.radius,0,7);c.fill(); /* v118 readable head */
    c.strokeStyle="rgba(0,0,0,.35)";c.lineWidth=1.5;c.stroke();
    c.fillStyle=hair;c.beginPath();c.arc(0,-u*1.34,u*HEAD118.radius,Math.PI,0);c.fill();
    if(opts&&opts.cap){c.fillStyle=opts.cap;c.beginPath();
      c.ellipse(0,-u*1.48,u*0.58,u*0.30,0,Math.PI,0);c.fill();
      c.fillRect(-u*0.58,-u*1.50,u*1.16,u*0.14);
      c.fillStyle="#c9a227";c.fillRect(-u*0.58,-u*1.38,u*1.16,u*0.07);
      c.beginPath();c.arc(0,-u*1.55,u*0.11,0,7);c.fill();}
    /* v116 readable face: eyes, brows, nose, smile, blush */
    c.fillStyle="#fff";[-0.17,0.17].forEach(function(ex){
      c.beginPath();c.ellipse(ex*u,-u*1.22,u*0.11,u*0.14,0,0,7);c.fill();});
    c.fillStyle="#241a12";[-0.17,0.17].forEach(function(ex){
      c.beginPath();c.arc(ex*u,-u*1.21,u*0.055,0,7);c.fill();
      c.fillStyle="#fff";c.beginPath();c.arc(ex*u+u*0.02,-u*1.25,u*0.02,0,7);c.fill();
      c.fillStyle="#241a12";});
    c.strokeStyle=hair;c.lineWidth=2;[-0.17,0.17].forEach(function(ex){
      c.beginPath();c.moveTo((ex-0.10)*u,-u*1.40);c.lineTo((ex+0.10)*u,-u*1.42);c.stroke();});
    if(female){c.strokeStyle="#241a12";c.lineWidth=1.5;
      [-0.28,0.28].forEach(function(ex){c.beginPath();
        c.moveTo(ex*u,-u*1.30);c.lineTo((ex+(ex<0?-0.07:0.07))*u,-u*1.36);c.stroke();});}
    c.strokeStyle="rgba(120,70,40,.8)";c.lineWidth=1.5;c.beginPath();
    c.moveTo(0,-u*1.18);c.lineTo(u*0.04,-u*1.08);c.stroke();
    c.strokeStyle="#8a3b3b";c.lineWidth=2;c.beginPath();
    c.arc(0,-u*1.02,u*0.16,0.15*Math.PI,0.85*Math.PI);c.stroke();
    c.fillStyle="rgba(255,130,150,.45)";[-0.30,0.30].forEach(function(ex){
      c.beginPath();c.ellipse(ex*u,-u*1.05,u*0.10,u*0.06,0,0,7);c.fill();});
    c.restore();
    if(label)labelPill118(label,ox+x*scale,oy+z*scale-scale*1.05,"#fff"); /* v118 clamped person label */
  }
  if(p.zone==="prison"){ /* v115 cell first; characters + bars drawn after */
    rect(120,0.6,8.4,12,"#8a929c");rect(120,0.6,6.8,9.6,"#c8cfd6");
    rect(118.3,-3.7,2.3,1.05,"#2c4a6b"); /* bed */
    c.fillStyle="#f2ead8";c.fillRect(ox+117.35*scale,oy-4.05*scale,0.55*scale,0.7*scale);
    c.fillStyle="#ffffff";c.beginPath();
    c.arc(ox+122.9*scale,oy-4.1*scale,scale*0.34,0,7);c.fill(); /* toilet */
    rect(121.4,-4.55,0.85,0.55,"#dfe6ec"); /* sink */
    /* v116 prison interior: tiled floor, wall, barred window, door */
    c.strokeStyle="rgba(70,80,90,.45)";c.lineWidth=1;
    for(var pf=0;pf<8;pf++){c.beginPath();
      c.moveTo(ox+(116.8+pf*0.85)*scale,oy-4.2*scale);
      c.lineTo(ox+(116.8+pf*0.85)*scale,oy+5.4*scale);c.stroke();}
    c.fillStyle="#5b6672";c.fillRect(ox+116.6*scale,oy-5.1*scale,6.8*scale,0.55*scale);
    c.fillStyle="#bfe3ff";c.fillRect(ox+119.2*scale,oy-5.0*scale,1.6*scale,0.38*scale);
    c.strokeStyle="#232830";c.lineWidth=3;
    for(var pw=0;pw<5;pw++){c.beginPath();
      c.moveTo(ox+(119.35+pw*0.32)*scale,oy-5.0*scale);
      c.lineTo(ox+(119.35+pw*0.32)*scale,oy-4.62*scale);c.stroke();}
    c.fillStyle="#39424c";c.fillRect(ox+122.55*scale,oy+1.2*scale,0.75*scale,2.2*scale);
    c.fillStyle="#c9a227";c.beginPath();
    c.arc(ox+122.75*scale,oy+2.3*scale,4,0,7);c.fill();
    c.font="bold 11px sans-serif";c.textAlign="center";c.textBaseline="middle";
    [["🛏️ تخت · Bett",118.3,-2.9],["🚽 توالت · WC",122.9,-3.3],
     ["⛓️ زندان پلیس · Gefängnis — پشت میله‌ها",120,-5.35]].forEach(function(L){
      var tw2=c.measureText(L[0]).width+16;
      c.fillStyle="rgba(10,14,20,.9)";c.beginPath();
      if(c.roundRect)c.roundRect(ox+L[1]*scale-tw2/2,oy+L[2]*scale-10,tw2,20,10);
      else c.rect(ox+L[1]*scale-tw2/2,oy+L[2]*scale-10,tw2,20);c.fill();
      c.strokeStyle="#c9a227";c.stroke();c.fillStyle="#f5d76e";
      c.fillText(L[0],ox+L[1]*scale,oy+L[2]*scale);});}
  else if(p.zone==="academy"){rect(106,0.6,14,12,"#1d2a3a");
    /* v116 academy interior: floor, boards, desks, chairs, signs */
    c.strokeStyle="rgba(255,255,255,.14)";c.lineWidth=1;
    for(var af=0;af<13;af++){c.beginPath();
      c.moveTo(ox+(99.6+af)*scale,oy-5.2*scale);
      c.lineTo(ox+(99.6+af)*scale,oy+6.4*scale);c.stroke();}
    [[101.5,"Recht"],["106","Verhalten"],[110.5,"Konzept"]].forEach(function(cl){
      c.fillStyle="#0e3b2e";c.fillRect(ox+(+cl[0]-1.55)*scale,oy-4.75*scale,3.1*scale,0.75*scale);
      c.strokeStyle="#c9a227";c.lineWidth=2;
      c.strokeRect(ox+(+cl[0]-1.55)*scale,oy-4.75*scale,3.1*scale,0.75*scale);
      c.fillStyle="#fff";c.font="bold 12px sans-serif";c.textAlign="center";
      c.fillText(cl[1],ox+(+cl[0])*scale,oy-4.28*scale);
      for(var dk=0;dk<3;dk++){rect(+cl[0]-1+dk,-1.7,0.72,0.42,"#8a6a42");
        rect(+cl[0]-1+dk,-1.05,0.48,0.36,"#33526b");}});
    c.fillStyle="#f5d76e";c.font="bold 14px sans-serif";c.textAlign="center";
    c.fillText("🎓 آکادمی Fachkraft · Akademie",ox+106*scale,oy+5.55*scale);rect(101.5,-3.4,3.6,3,"#0e3b2e");rect(106,-3.4,3.6,3,"#274156");rect(110.5,-3.4,3.6,3,"#3a2c14");rect(106,1.9,3.2,0.4,"#c9a227");rect(106,6.4,2.4,0.5,"#c9a227");}
  else if(p.zone==="apartment"){rect(0,0.6,14,12,"#c9a87c");rect(0,0.6,6,4,"#8a2f3b");rect(-4.6,-3.4,2.2,3.4,"#33455e");rect(4.4,-3.9,2.4,1.1,"#4a3826");
    rect(-6.1,1.15,1.5,2.1,"#4a3826"); /* v131 wardrobe clear of toilet */
    [0.75,1.27,1.79,2.31].forEach(function(z){rect(-6.1,z,1.1,0.42,"#2f4d7d");});
    rect(-6.1,3.7,1.1,0.9,"#243d66");rect(-6.1,4.45,0.7,0.5,"#ffffff");
    c.fillStyle="#fff";c.font="bold 13px sans-serif";c.textAlign="center";
    c.fillText("👔 کمد و تجهیزات",ox-6.1*scale,oy+0.05*scale);
    rect(5.9,2.2,1.3,1.2,"#b9c4cc");rect(6.35,-0.8,0.9,1.5,"#3d4a55");rect(0.4,3.7,3.2,1.2,"#2e4a3a");
    /* v116 apartment interior: plank floor, rug pattern, sofa/TV/kitchen/bath */
    c.strokeStyle="rgba(120,80,40,.35)";c.lineWidth=1;
    for(var apf=0;apf<13;apf++){c.beginPath();
      c.moveTo(ox+(-6.5+apf)*scale,oy-5.2*scale);
      c.lineTo(ox+(-6.5+apf)*scale,oy+6.4*scale);c.stroke();}
    c.strokeStyle="#c9a227";c.lineWidth=3;
    c.strokeRect(ox-2.7*scale,oy-1.1*scale,5.4*scale,3.4*scale);
    rect(-1.8,2.6,2.6,0.9,"#2e4a3a");rect(-1.8,2.05,2.6,0.35,"#3d6b52");
    rect(3.9,-4.55,2.8,0.45,"#14181d"); /* TV */
    c.fillStyle="#7fc6e8";c.fillRect(ox+2.65*scale,oy-4.68*scale,2.5*scale,0.30*scale);
    rect(5.7,-2.4,1.7,2.2,"#dfe6ec");rect(5.7,-1.1,1.7,0.5,"#9fb3c4");
    c.fillStyle="#fff";c.font="bold 11px sans-serif";c.textAlign="center";
    c.fillText("📺 تلویزیون",ox+3.9*scale,oy-4.95*scale);
    c.fillText("🍳 آشپزخانه",ox+5.7*scale,oy-3.75*scale);
    c.fillText("🛋️ نشیمن",ox-1.8*scale,oy+3.45*scale);
    /* v131 apartment bathroom/toilet/gym clearly visible in 2D/cloud */
    rect(-5.85,4.55,2.15,3.7,"#bfe3ea"); /* bathroom tile */
    rect(-6.25,5.45,1.05,1.85,"#ffffff");rect(-6.25,5.45,0.85,1.6,"#9fd8ef");
    rect(-6.35,3.55,0.82,0.62,"#ffffff"); /* sink */
    c.fillStyle="#ffffff";c.beginPath();c.ellipse(ox-6.18*scale,oy+2.72*scale,scale*0.34,scale*0.42,0,0,7);c.fill();
    c.strokeStyle="#2a7fff";c.lineWidth=3;c.stroke();
    rect(-6.55,2.72,0.48,0.30,"#dfe6ec"); /* toilet tank */
    labelPill118("🚿 حمام و دوش · Bad & Dusche",ox-5.75*scale,oy+6.15*scale,"#bfe9ff");
    labelPill118("🚽 توالت · WC",ox-5.55*scale,oy+2.05*scale,"#bfe9ff");
    rect(3.05,-3.35,2.5,1.9,"#243d66"); /* gym mat */
    rect(2.55,-3.55,1.35,0.42,"#8a2432"); /* bench */
    c.fillStyle="#14171c";[[1.8,-3.55],[3.3,-3.55],[3.65,-4.0],[3.95,-3.7]].forEach(function(d){
      c.beginPath();c.arc(ox+d[0]*scale,oy+d[1]*scale,scale*0.18,0,7);c.fill();});
    c.fillStyle="#b03030";c.beginPath();c.ellipse(ox+4.35*scale,oy-2.75*scale,scale*0.30,scale*0.48,0,0,7);c.fill();
    labelPill118("🏋️ باشگاه آپارتمان · Gym",ox+3.05*scale,oy-4.55*scale,"#ffe58a");
    labelPill118("🛏️ تخت · Bett — خواب",ox-4.6*scale,oy-1.55*scale,"#ffd9a0");
    rect(0,6.4,2.2,0.55,"#2eff6a"); /* exit to city, clearly marked */
    c.fillStyle="#0b3d20";c.font="bold 15px sans-serif";
    c.fillText("🚪 خروج به شهر ↓",ox,oy+6.45*scale);}
  else if(p.zone==="hbf"){ /* v118 platforms, tracks, train, passengers */
    rect(140,0,18,12,"#d8dde3");
    HBF118.platforms.forEach(function(pl){
      rect(140,pl.z,17,1.7,"#b9c4cc"); /* platform */
      rect(140,pl.z-0.95,17,0.18,"#f2c14e"); /* yellow safety line */
      rect(140,pl.z+1.05,17,0.55,"#3a3f47"); /* track bed */
      c.strokeStyle="#8a929c";c.lineWidth=3;
      [-0.16,0.16].forEach(function(off){c.beginPath();
        c.moveTo(ox+131.5*scale,oy+(pl.z+1.05+off)*scale);
        c.lineTo(ox+148.5*scale,oy+(pl.z+1.05+off)*scale);c.stroke();});
      for(var sl=0;sl<16;sl++)rect(132.2+sl*1.05,pl.z+1.05,0.22,0.5,"#5a4632");
      labelPill118("🚉 "+pl.fa+" · "+pl.de,ox+133.2*scale,oy+(pl.z-0.55)*scale);
      rect(137,pl.z,1.6,0.45,"#8a6a42");rect(146,pl.z,1.6,0.45,"#8a6a42");}); /* benches */
    /* train at Gleis 2 */
    rect(142,-0.45,13,1.15,"#c0392b");rect(142,-0.45,13,0.28,"#f4f6f8");
    for(var twd=0;twd<9;twd++)rect(136.6+twd*1.35,-0.45,0.85,0.55,"#9fd8f2");
    [138.5,141.5,144.5,147].forEach(function(dx){rect(dx,-0.45,0.65,1.0,"#7a1f1f");});
    labelPill118("🚆 RE 7 Düsseldorf · قطار سکوی ۲ — ACT سوار شوید",ox+142*scale,oy-1.35*scale);
    rect(140,-5.0,4.6,0.7,"#14181d");
    labelPill118("🕐 Abfahrtstafel · تابلوی حرکت",ox+140*scale,oy-5.0*scale,"#7fc6e8");
    HBF118.passengers.filter(function(x){return !x.train;}).forEach(function(x,i){
      drawPerson2D(x.x,x.z,Math.PI,["#7a2e35","#274156","#2e5a44","#8a6a1a"][i%4],
        "#e0ac7e","#241a12",x.female,x.fa+" · "+x.name);
      rect(x.x+0.55,x.z+0.35,0.42,0.55,"#5a4632");}); /* luggage */
    drawPerson2D(136,-1.5,Math.PI/2,"#1246c8","#f2c9a4","#4a2e1a",true,
      "Zugbegleiterin Julia · مأمور قطار",{cap:"#1246c8"});
    rect(140,5.55,2.4,0.5,"#2eff6a");
    labelPill118("🚪 خروج Hbf · Ausgang",ox+140*scale,oy+5.55*scale,"#b6ffc9");}
  else if(p.zone==="train"){ /* v118 train interior */
    rect(165,0,19,4.6,"#dfe6ec");rect(165,0,19,1.1,"#b9c4cc"); /* aisle */
    for(var seat=0;seat<9;seat++){var sx2=157.2+seat*1.95;
      rect(sx2,-1.55,1.25,0.95,"#2a4a73");rect(sx2,1.55,1.25,0.95,"#2a4a73");
      rect(sx2,-2.25,1.25,0.32,"#9fd8f2");rect(sx2,2.25,1.25,0.32,"#9fd8f2");} /* seats+windows */
    rect(165,-2.45,19,0.22,"#8a6a42");rect(165,2.45,19,0.22,"#8a6a42"); /* luggage racks */
    [159,165,171].forEach(function(dx){rect(dx,0,0.18,4.4,"#7a8a99");}); /* doors/partitions */
    labelPill118("🚆 داخل قطار RE 7 · Im Zug — راهرو آزاد · Gang freihalten",ox+165*scale,oy-2.85*scale);
    labelPill118("🆘 Notruf · اینترکام اضطراری",ox+172.5*scale,oy+1.9*scale,"#ffb3ab");
    HBF118.passengers.filter(function(x){return x.train;}).forEach(function(x,i){
      drawPerson2D(x.x,x.z,i?Math.PI:0,i?"#5a4632":"#6b3a4a","#e0ac7e","#241a12",x.female,x.fa+" · "+x.name);});
    drawPerson2D(170,0,-Math.PI/2,"#1246c8","#f2c9a4","#4a2e1a",true,
      "Zugbegleiter · کنترل بلیت",{cap:"#1246c8"});
    rect(165,2.05,2.2,0.45,"#2eff6a");
    labelPill118("🚪 خروج از قطار · Aussteigen",ox+165*scale,oy+2.05*scale,"#b6ffc9");}
  else if(p.zone==="polizei"){ /* v118 police station + detention cells */
    rect(185,0,17,12,"#dfe5ea");
    POLICE118.cells.forEach(function(cell){
      rect(cell.x,cell.z,3.4,2.5,"#c8cfd6");
      c.strokeStyle="#232830";c.lineWidth=4;
      for(var cb2=0;cb2<7;cb2++){c.beginPath();
        c.moveTo(ox+(cell.x+1.7)*scale,oy+(cell.z-1.2+cb2*0.4)*scale);
        c.lineTo(ox+(cell.x+1.7)*scale,oy+(cell.z-1.2+cb2*0.4)*scale+8);c.stroke();}
      rect(cell.x-0.8,cell.z-0.7,1.5,0.7,"#2c4a6b"); /* bed */
      labelPill118("⛓️ "+cell.fa+" · "+cell.de,ox+cell.x*scale,oy+(cell.z+1.45)*scale);});
    drawPerson2D(179.2,0,Math.PI/2,"#8a6a42","#e0ac7e","#241a12",false,"متهم خیالی · Beschuldigter (fiktiv)");
    rect(185,-4.6,4.4,1.0,"#33526b");
    labelPill118("🚔 میز نگهبانی · Wachhabender — پرونده "+POLICE118.caseFile.aktenzeichen,ox+185*scale,oy-4.6*scale,"#bcd8ff");
    rect(191,-1.5,3.6,2.6,"#0e3b2e");
    labelPill118("📚 آکادمی StGB · Strafgesetzbuch",ox+191*scale,oy-1.5*scale,"#b6ffc9");
    labelPill118("📄 سند آزادی · Entlassungsprotokoll",ox+188*scale,oy+2.5*scale);
    labelPill118("⚖️ دادگاه و دادستانی · Gericht",ox+191*scale,oy+3.5*scale);
    drawPerson2D(183.5,-3.6,0,"#1246c8","#f2c9a4","#241a12",false,"POLIZEI",{cap:"#1246c8"});
    rect(185,5.55,2.4,0.5,"#2eff6a");
    labelPill118("🚪 خروج پاسگاه · Ausgang",ox+185*scale,oy+5.55*scale,"#b6ffc9");}
  else if(p.zone==="gericht"){ /* v118 prosecutor + court */
    rect(205,0,17,12,"#e8e2da");
    rect(200,-3.5,4.2,2.6,"#4a3826");
    labelPill118("⚖️ دادستانی · Staatsanwaltschaft",ox+200*scale,oy-3.5*scale);
    rect(205,-4.2,5.2,1.1,"#5a4632"); /* judge bench */
    labelPill118("👩‍⚖️ قاضی · Richterin — سالن دادگاه · Gerichtssaal",ox+205*scale,oy-4.2*scale);
    for(var bench=0;bench<3;bench++)rect(203.2+bench*1.8,-1.6,1.4,0.55,"#8a6a42");
    rect(210,-3.5,3.8,2.4,"#274156");
    labelPill118("💶 جریمه Tagessätze · Geldstrafe",ox+210*scale,oy-3.5*scale,"#bcd8ff");
    labelPill118("✉️ Einspruch · اعتراض ۲ هفته",ox+200*scale,oy+2.5*scale);
    labelPill118("🗂️ پروفایل پرونده · Fallprofil "+COURT118.profile.aktenzeichen,ox+210*scale,oy+2.5*scale);
    drawPerson2D(200,-2.0,0,"#2e333b","#f2c9a4","#4a2e1a",true,"Staatsanwältin · دادستان");
    drawPerson2D(205,-3.2,0,"#14181d","#e0ac7e","#5a5a5a",true,"Richterin · قاضی");
    rect(205,5.55,2.4,0.5,"#2eff6a");
    labelPill118("🚪 خروج دادگاه · Ausgang",ox+205*scale,oy+5.55*scale,"#b6ffc9");}
  else{ /* open-world city: districts, roads, registry buildings */
    CITY_DISTRICTS.forEach(function(d){rect((d.x1+d.x2)/2,(d.z1+d.z2)/2,d.x2-d.x1,d.z2-d.z1,d.color);});
    CITY_ROADS.forEach(function(r){
      if(r.axis==="x")rect((r.from+r.to)/2,r.at,r.to-r.from,r.width,"#33373d");
      else rect(r.at,(r.from+r.to)/2,r.width,r.to-r.from,"#33373d");
      /* v116 lane dashes + edge lines: roads read as roads in cloud */
      c.strokeStyle="#f5d76e";c.lineWidth=2;c.setLineDash([10,9]);
      c.beginPath();
      if(r.axis==="x"){c.moveTo(ox+r.from*scale,oy+r.at*scale);
        c.lineTo(ox+r.to*scale,oy+r.at*scale);}
      else{c.moveTo(ox+r.at*scale,oy+r.from*scale);
        c.lineTo(ox+r.at*scale,oy+r.to*scale);}
      c.stroke();c.setLineDash([]);
      c.strokeStyle="rgba(255,255,255,.75)";c.lineWidth=2;
      [-r.width/2+0.18,r.width/2-0.18].forEach(function(off){
        c.beginPath();
        if(r.axis==="x"){c.moveTo(ox+r.from*scale,oy+(r.at+off)*scale);
          c.lineTo(ox+r.to*scale,oy+(r.at+off)*scale);}
        else{c.moveTo(ox+(r.at+off)*scale,oy+r.from*scale);
          c.lineTo(ox+(r.at+off)*scale,oy+r.to*scale);}
        c.stroke();});});
    /* v116 crosswalks + traffic lights at intersections */
    (CITY_INTERSECTIONS||[]).forEach(function(ix){
      var sx=ox+ix.x*scale,sy=oy+ix.z*scale;
      if(sx<-70||sx>w+70||sy<-70||sy>h+70)return;
      c.fillStyle="rgba(255,255,255,.88)";
      for(var cw=0;cw<5;cw++){
        c.fillRect(sx-scale*1.15,sy-scale*1.55+cw*scale*0.22,scale*2.3,scale*0.12);
        c.fillRect(sx-scale*1.55+cw*scale*0.22,sy-scale*1.15,scale*0.12,scale*2.3);}
      var tl=trafficLightState(performance.now()/1000,ix.phase||0);
      c.fillStyle="#20262e";c.fillRect(sx+scale*1.55,sy-scale*1.9,14,40);
      [["#ff3b30",tl==="red"],["#f2c14e",tl==="yellow"],["#2ecc71",tl==="green"]]
        .forEach(function(L,i){c.fillStyle=L[1]?L[0]:"#3a3f47";
          c.beginPath();c.arc(sx+scale*1.55+7,sy-scale*1.9+8+i*13,5,0,7);c.fill();});});
    /* v112 pseudo-3D facades: side wall, front wall, roof, windows,
       door and sign — buildings read as buildings in 2D/cloud too. */
    var FAC2={academy:"#2a4a73","security-hq":"#33526b",supermarket:"#2e6b46",
      mall:"#a85a32",weaponshop:"#5a4632",home:"#9e5a44",police:"#dfe5ea",
      fire:"#e8e2da",hospital:"#eef1f2",cafe:"#e6dccb",restaurant:"#e2d8cc"};
    CITY_BUILDINGS.slice().sort(function(a,b2){return a.z-b2.z;}) /* v116 painter order */
      .forEach(function(b){
      var bx=ox+(b.x-b.w/2)*scale,bz=oy+(b.z-b.d/2)*scale,
          bw=b.w*scale,bd=b.d*scale,lift=Math.min(scale*1.5,b.h*scale*0.42);
      if(bx+bw<-40||bx>w+40||bz+bd<-40||bz>h+60)return; /* v115 cull offscreen */
      /* sidewalk in front of every building */
      c.fillStyle="#c9c2b2";c.fillRect(bx-6,bz+bd,bw+12,Math.max(6,scale*0.35));
      if(b.open){rect(b.x,b.z,b.w,b.d,b.id==="park"?"#6fae7e":"#cfc4ae");
        c.strokeStyle="rgba(0,0,0,.35)";c.lineWidth=2;c.strokeRect(bx,bz,bw,bd);
        if(b.id==="park")for(var tr=0;tr<5;tr++){var tx=bx+bw*(0.14+tr*0.18),ty=bz+bd*0.42;
          c.fillStyle="#5a4632";c.fillRect(tx-2,ty,4,scale*0.4);
          c.fillStyle="#3e7d46";c.beginPath();c.arc(tx,ty-scale*0.18,scale*0.34,0,7);c.fill();}}
      else{
        /* v117 full building footprint: body fills plot, roof inset, door south */
        c.fillStyle=FAC2[b.id]||"#b8c2cc";c.fillRect(bx,bz,bw,bd);
        c.strokeStyle="rgba(0,0,0,.55)";c.lineWidth=2.5;c.strokeRect(bx,bz,bw,bd);
        c.fillStyle="rgba(0,0,0,.25)";c.fillRect(bx+8,bz+8,bw,bd); /* v118 shadow behind body */
        c.fillStyle=FAC2[b.id]||"#b8c2cc";c.fillRect(bx,bz,bw,bd);
        c.strokeStyle="rgba(0,0,0,.55)";c.lineWidth=2.5;c.strokeRect(bx,bz,bw,bd);
        c.fillStyle="#2e333b";c.fillRect(bx+bw*0.14,bz+6,Math.max(8,bw*0.72),Math.max(8,bd*0.30)); /* smaller roof inset */
        c.strokeStyle="#c9a227";c.lineWidth=2;
        c.strokeRect(bx+bw*0.14,bz+6,Math.max(8,bw*0.72),Math.max(8,bd*0.30));
        /* v118 no side-wall/roof polygon above footprint (was overlapping neighbours) */
        c.fillStyle=FAC2[b.id]||"#b8c2cc"; /* front facade */
        c.fillRect(bx,bz+bd-lift,bw,lift);
        c.strokeStyle="rgba(0,0,0,.5)";c.lineWidth=2;c.strokeRect(bx,bz+bd-lift,bw,lift);
        c.fillStyle="rgba(0,0,0,.28)"; /* v118 corner pillars inside footprint */
        c.fillRect(bx,bz+bd-lift,6,lift);c.fillRect(bx+bw-6,bz+bd-lift,6,lift);
        c.fillStyle="#2e333b"; /* roof */
        c.beginPath();c.moveTo(bx,bz+bd-lift);c.lineTo(bx+lift*0.45,bz+bd-lift*1.7);
        c.lineTo(bx+bw+lift*0.45,bz+bd-lift*1.7);c.lineTo(bx+bw,bz+bd-lift);c.closePath();c.fill();
        var cols=Math.max(2,Math.floor(b.w/1.6)),rows=Math.max(1,Math.floor(lift/(scale*0.85)));
        for(var r2=0;r2<rows;r2++)for(var c2=0;c2<cols;c2++){
          var wx=bx+8+c2*(bw-16)/Math.max(1,cols-1)-scale*0.22,
              wy=bz+bd-lift+8+r2*(lift-16)/Math.max(1,rows);
          if(wy+scale*0.52>bz+bd-scale*0.55)continue; /* keep door row clear */
          c.fillStyle="#232830";c.fillRect(wx-2,wy-2,scale*0.44+4,scale*0.52+4);
          c.fillStyle="#9fd8f2";c.fillRect(wx,wy,scale*0.44,scale*0.52);}
        /* v116 floor bands, side windows, storefront glass, entrance steps */
        c.strokeStyle="rgba(255,255,255,.45)";c.lineWidth=2;
        for(var fb=1;fb<rows;fb++){var fy=bz+bd-lift+fb*lift/Math.max(1,rows);
          c.beginPath();c.moveTo(bx,fy);c.lineTo(bx+bw,fy);c.stroke();}
        c.fillStyle="#9fd8f2";
        for(var sw2=0;sw2<Math.max(1,rows);sw2++){
          var sy2=bz+bd-lift+10+sw2*(lift-20)/Math.max(1,rows);
          if(sy2+scale*0.4<bz+bd-scale*0.55)
            c.fillRect(bx+bw+lift*0.16,sy2,scale*0.26,scale*0.40);}
        c.fillStyle="rgba(127,198,232,.92)"; /* storefront */
        c.fillRect(bx+8,bz+bd-scale*0.92,Math.max(10,bw/2-scale*0.55),scale*0.78);
        c.fillRect(bx+bw/2+scale*0.42,bz+bd-scale*0.92,
          Math.max(10,bw/2-scale*0.55),scale*0.78);
        c.strokeStyle="#232830";c.lineWidth=2;
        c.strokeRect(bx+8,bz+bd-scale*0.92,Math.max(10,bw/2-scale*0.55),scale*0.78);
        c.strokeRect(bx+bw/2+scale*0.42,bz+bd-scale*0.92,
          Math.max(10,bw/2-scale*0.55),scale*0.78);
        c.fillStyle="#e8e2da";
        c.fillRect(bx+bw/2-scale*0.55,bz+bd,scale*1.1,5);
        c.fillRect(bx+bw/2-scale*0.70,bz+bd+5,scale*1.4,5);
        /* awning + framed glass door on the facade base */
        c.fillStyle="#c9a227";c.fillRect(bx+bw/2-scale*0.62,bz+bd-scale*1.08,scale*1.24,scale*0.16);
        c.fillStyle="#2a4a63";
        c.fillRect(bx+bw/2-scale*0.32,bz+bd-scale*0.92,scale*0.64,scale*0.92);
        c.strokeStyle="#c9a227";c.lineWidth=2;
        c.strokeRect(bx+bw/2-scale*0.32,bz+bd-scale*0.92,scale*0.64,scale*0.92);
        /* street trees flanking the entrance */
        [-1,1].forEach(function(sd){var tx2=bx+bw/2+sd*(bw/2-8),ty2=bz+bd+scale*0.30;
          c.fillStyle="#5a4632";c.fillRect(tx2-2,ty2-scale*0.35,4,scale*0.35);
          c.fillStyle="#3e7d46";c.beginPath();c.arc(tx2,ty2-scale*0.55,scale*0.30,0,7);c.fill();});
      }
      /* v115 sign pill ON the building (fa · de), never loose on the road */
      var signY=b.open?bz+bd*0.72:bz+bd*0.24;
      var label=bw>150?(b.de+" · "+b.fa):b.de; /* v118 no squeezed sign */
      labelPill118(label,ox+b.x*scale,signY);});
    /* prison annex marker in 2D city */
    c.fillStyle="#3a3f47";c.fillRect(ox+36.2*scale,oy-21.6*scale,2.8*scale,1.6*scale);
    c.strokeStyle="#fff";c.lineWidth=2;
    for(var pb=0;pb<6;pb++){c.beginPath();
      c.moveTo(ox+(36.5+pb*0.45)*scale,oy-21.6*scale);
      c.lineTo(ox+(36.5+pb*0.45)*scale,oy-20.0*scale);c.stroke();}
    labelPill118("⛓️ زندان پلیس · Gefängnis",ox+37.6*scale,oy-19.9*scale); /* v118 clamped */
    LIVING118.forEach(function(d){ /* v118 living district markers + NPC */
      var sx3=ox+d.x*scale,sy3=oy+d.z*scale;
      if(sx3<-90||sx3>w+90||sy3<-90||sy3>h+90)return;
      c.fillStyle="rgba(201,162,39,.25)";c.beginPath();
      c.arc(sx3,sy3,scale*0.85,0,7);c.fill();
      c.strokeStyle="#c9a227";c.lineWidth=2;c.stroke();
      labelPill118(d.icon+" "+d.fa+" · "+d.de,sx3,sy3-scale*1.15);
      drawPerson2D(d.x+0.7,d.z+0.5,Math.PI,
        d.id==="kirche"?"#14141a":(d.id==="hospital"?"#ffffff":"#33526b"),
        "#e0ac7e","#3a3a3a",d.female,
        Math.hypot(d.x-p.x,d.z-p.z)<10?(d.id==="kirche"?
          "پدر ماتیاس · Father Matthias":(d.id==="hospital"?
          "دکتر سارا لیندنر · Dr. Sara Lindner":d.npcFa)):null,
        d.id==="kirche"?{priest:true}:null);
      if(d.id==="rotlicht")GOLDEN_HOUSE_WORKERS127.forEach(function(w,wi){
        drawPerson2D(d.x-3.0+wi*1.2,d.z+0.9+(wi%2)*0.55,Math.PI,
          "#"+w.color.toString(16).padStart(6,"0"),
          "#"+w.skin.toString(16).padStart(6,"0"),
          "#"+w.hair.toString(16).padStart(6,"0"),true,
          Math.hypot(d.x-p.x,d.z-p.z)<12?w.fa+" · "+w.age:null);});});
    /* ===== v131 2D/cloud Goldstadt services ===== */
    (function v1272D(){
      function near127(x,z,r){return Math.hypot(x-p.x,z-p.z)<(r||17);}
      function lab127(text,x,z){if(near127(x,z,19))labelPill118(text,ox+x*scale,oy+z*scale-scale*0.9);}
      function person127(x,z,color,female,label){
        drawPerson2D(x,z,Math.PI,color,"#e0ac7e","#241a12",female,near127(x,z,12)?label:null);}
      /* sea + harbor + boats */
      rect(84,-32.5,34,7,"#1d6fa5");rect(84,-28.6,32,1.4,"#8a929c");
      c.strokeStyle="rgba(255,255,255,.75)";c.lineWidth=2;
      for(var wv=0;wv<9;wv++){c.beginPath();
        c.arc(ox+(70+wv*3.4)*scale,oy+(-31-(wv%3))*scale,scale*0.55,0.15*Math.PI,0.85*Math.PI);c.stroke();}
      HARBOR127.boats.forEach(function(b,i){
        var bob=Math.sin(performance.now()/700+i)*0.08;
        rect(b.x,b.z+bob,b.type==="cargo"||b.type==="ferry"?4.4:2.5,1.15,
          ["#8a6a42","#ffffff","#2a5a9e","#f4f6f8","#33526b","#2e7d46"][i%6]);
        lab127(b.icon+" "+b.name+" · "+b.captain,b.x,b.z-0.8);});
      lab127("🌊 دریا و بندر · Meer & Hafen",84,-27.6);
      /* park + amusement */
      rect(52,16.5,11,8,"#7fbf8a");
      c.strokeStyle="#f2c14e";c.lineWidth=4;c.beginPath();
      c.arc(ox+49.5*scale,oy+16.8*scale,scale*1.65,0,7);c.stroke();
      for(var fi=0;fi<8;fi++){var fa=fi*Math.PI/4+performance.now()/4200;
        c.fillStyle=["#c0392b","#2a5a9e","#2e7d46","#c94f7c"][fi%4];c.beginPath();
        c.arc(ox+(49.5+Math.cos(fa)*1.65)*scale,oy+(16.8+Math.sin(fa)*1.65)*scale,scale*0.24,0,7);c.fill();}
      c.fillStyle="#c94f7c";c.beginPath();c.arc(ox+54.8*scale,oy+18.2*scale,scale*1.25,0,7);c.fill();
      lab127("🎡 پارک و شهربازی · Park & Rummel",52,12.8);
      /* market stalls */
      MARKET127.stalls.forEach(function(st,i){
        var x=56.5+(i%3)*3.4,z=14.7+Math.floor(i/3)*3.2;
        rect(x,z,2.5,1.5,["#c0392b","#2e7d46","#f2c14e"][i%3]);
        lab127(st.icon+" "+st.fa+" · "+st.de,x,z-1.0);});
      /* airport runway + flying plane */
      rect(89,24.2,15,3.2,"#2c2f33");
      c.fillStyle="#fff";for(var rw=0;rw<7;rw++)c.fillRect(ox+(82.6+rw*2)*scale,oy+24.1*scale,scale*1.0,scale*0.18);
      lab127("✈️ باند 09/27 · Startbahn",89,22.2);
      AIRPORT127.planes.forEach(function(pl){
        var pos=planePosition127(pl,performance.now()/1000);
        if(pos.x>20&&pos.x<110&&pos.z>-36&&pos.z<36){
          c.save();c.translate(ox+pos.x*scale,oy+pos.z*scale);c.rotate(pos.heading);
          c.fillStyle="#ffffff";c.beginPath();c.ellipse(0,0,scale*1.15,scale*0.28,0,0,7);c.fill();
          c.fillStyle="#2a5a9e";c.fillRect(-scale*0.18,-scale*0.85,scale*0.36,scale*1.7);
          c.restore();lab127("✈️ "+pl.name,pos.x,pos.z-1.0);}});
      /* places and named people */
      var places127=[
        [84,-4.6,"🏦 بانک سوفیا کلاین · Bank Sofia Klein","#2a5a9e",true,"Sofia Klein"],
        [42.5,24.8,"🏫 مدرسه · Schule","#c94f7c",true,"Nora Yilmaz"],
        [64,24.8,"🎓 دانشگاه · Universität","#4a2e5a",true,"Prof. Priya Nair"],
        [34,-8.8,"🪖 پادگان · Kaserne","#2e4a2e",false,"General Markus Wolf"],
        [40,21.4,"🏠 اقامتگاه پناهندگان · Flüchtlingsunterkunft","#2a6b6b",true,"Maryam Ahmadi"],
        [74,-19.4,"🍝 رستوران Matteo Rossi","#ffffff",false,"Matteo Rossi"],
        [58,10,"🧹 نظافت شهری · Stadtreinigung","#e67e22",false,"Stadtreinigung"],
        [65,16.8,"👑 شهردار رایان رشیدی · Bürgermeister Rayan","#14181d",false,"Rayan Rashidi"],
        [70,9.4,"🕵️ دون ویتو · Don Vito","#14181d",false,"Don Vito Moretti"],
        [53,24.8,"🕌 مسجد امام کریمی · Moschee Imam Karimi","#ffffff",false,"Imam Karimi"],
        [34,24.8,"🕊️ گورستان · Friedhof","#14141a",false,"Father Matthias"],
        [58,-19.4,"💼 جاب‌سنتر · Jobcenter","#33526b",true,"Frau Schmidt"],
        [44,-19.4,"📚 کتابخانه · Bibliothek","#2e7d46",true,"Greta"],
        [92,-12,"🏛️ موزه · Museum","#8a6a1a",true,"Dr. Lena Weber"],
        [70,24.8,"📮 اداره پست · Postamt","#f2c14e",false,"Herr Becker"],
        [44,-11,"🔧 تعمیرگاه استاد حسن · Werkstatt","#33526b",false,"Meister Hassan"],
        [92,-4,"🚗 فروشگاه ماشین · Autohaus","#c0392b",false,"Herr Weber"],
        [47,16.5,"🚲 فروشگاه دوچرخه · Fahrradladen","#2a6b6b",true,"Mia"],
        [68,-20,"🎬 سینما لنا · Kino Lena","#c94f7c",true,"Lena"],
        [80,-20,"🪩 دیسکو دنیز · Disco Deniz","#14181d",false,"Deniz"]];
      places127.forEach(function(pl){
        rect(pl[0],pl[1]-1.4,4.6,2.4,"rgba(255,248,234,.88)");
        lab127(pl[2],pl[0],pl[1]-2.4);
        person127(pl[0]-1.2,pl[1]+0.4,pl[3],pl[4],pl[5]);});
      /* mosque dome/minaret, cemetery graves */
      c.fillStyle="#2a9e8f";c.beginPath();c.arc(ox+53*scale,oy+27.4*scale,scale*1.35,Math.PI,0);c.fill();
      rect(57.1,27.2,0.65,4.8,"#f3ead8");
      rect(34,27.8,9,6.4,"rgba(95,143,106,.55)");
      CEMETERY127.graves.forEach(function(gr,i){
        rect(34.6+(i%4)*1.45,26.4+Math.floor(i/4)*2.0,0.72,1.0,"#dfe6ec");});
      /* yellow taxis + drivers */
      TAXI127.drivers.forEach(function(d,i){
        drawCar2D(71.8+i*2.6,23.2,0,"#f2c14e",false,"taxi");
        lab127("🚕 "+d.car+" · "+d.name,71.8+i*2.6,21.9);
        person127(71.8+i*2.6,24.6,"#232830",false,d.name);});
      /* cleaning truck route */
      var cp=cleaningTruckPosition127(performance.now()/1000);
      drawCar2D(cp.x,cp.z,Math.PI/2-cp.heading,"#e67e22",false,"fire");
      lab127("🧹 ماشین جاروب شهرداری · Kehrmaschine",cp.x,cp.z-1.2);
      /* stadium pitch + players */
      rect(92,21,8.6,5.6,"#2e9e57");
      c.strokeStyle="#fff";c.lineWidth=2;c.beginPath();
      c.arc(ox+92*scale,oy+21*scale,scale*1.05,0,7);c.stroke();
      lab127("🏟️ ورزشگاه Goldstadt FC",92,17.6);
      STADIUM127.club.players.slice(0,11).forEach(function(pl,i){
        person127(89.2+(i%6)*1.05,19.6+Math.floor(i/6)*2.7,
          i%2?"#14181d":"#c9a227",false,pl.number+" "+pl.name+" · "+pl.age);});
      /* fire station crew/truck + random fire */
      drawCar2D(36.8,-0.4,0,"#c0392b",false,"fire");
      lab127("🚒 HLF 20 · Florian Goldstadt 1/46/1",36.8,-1.8);
      FIRE_STATION127.crew.forEach(function(cr,i){
        person127(32.2+i*0.95,0.7,"#2b2b2b",!!cr.female,cr.name);});
      var fe=fireEvent127(cityDay127(),S.cityRp?S.cityRp.minutes:600);
      if(fe.active){
        c.fillStyle="rgba(255,90,0,.88)";c.beginPath();
        c.arc(ox+fe.location.x*scale,oy+fe.location.z*scale,scale*(1.25-fe.progress/160),0,7);c.fill();
        c.fillStyle="#ffd166";c.beginPath();
        c.arc(ox+fe.location.x*scale,oy+fe.location.z*scale,scale*0.55,0,7);c.fill();
        drawCar2D(fe.location.x+3.2,fe.location.z+1.8,0,"#c0392b",false,"fire");
        FIRE_STATION127.crew.slice(0,4).forEach(function(cr,i){
          person127(fe.location.x+1.7+i*0.65,fe.location.z+0.9,"#2b2b2b",!!cr.female,cr.name);});
        labelPill118("🔥 آتش در "+fe.location.fa+" · آتش‌نشان‌ها خاموش می‌کنند "+fe.progress+"٪",
          ox+fe.location.x*scale,oy+(fe.location.z-2.0)*scale,"#ffb3ab");
      }
      /* court/police/hospital people in city labels */
      lab127("🚔 رئیس پلیس لنا مایر · Polizeichefin Lena Meyer",34,-17.5);
      lab127("⚖️ کلودیا برگر · یولیان کروگر · توماس رای‌نر",38.5,-17.5);
      HOSPITAL_STAFF127.doctors.concat(HOSPITAL_STAFF127.nurses).forEach(function(hp,i){
        person127(49.6+i*1.25,-18.6,"#ffffff",i!==1,hp.name);});
    })();
    /* v126 traffic lights at intersections (2D): EW/NS phases, cars stop */
    CITY_INTERSECTIONS.forEach(function(it){
      var sx4=ox+it.x*scale,sy4=oy+it.z*scale;
      if(sx4<-60||sx4>w+60||sy4<-60||sy4>h+60)return;
      var t126=S.cityLife?S.cityLife.t:performance.now()/1000;
      [["ew",-1.9,-1.9],["ns",1.9,1.9]].forEach(function(cfg){
        var light=trafficLightFor126(t126,cfg[0],it.phase);
        var lx=sx4+cfg[1]*scale*0.55,ly=sy4+cfg[2]*scale*0.55;
        c.fillStyle="#14181d";c.beginPath();
        if(c.roundRect)c.roundRect(lx-scale*0.16,ly-scale*0.42,scale*0.32,scale*0.84,scale*0.08);
        else c.rect(lx-scale*0.16,ly-scale*0.42,scale*0.32,scale*0.84);
        c.fill();c.strokeStyle="#c9a227";c.lineWidth=1.5;c.stroke();
        [["red",-0.26],["yellow",0],["green",0.26]].forEach(function(bulb){
          c.fillStyle=light===bulb[0]?
            (bulb[0]==="red"?"#ff2a2a":bulb[0]==="yellow"?"#ffc400":"#2eff6a"):
            "rgba(255,255,255,.18)";
          c.beginPath();c.arc(lx,ly+bulb[1]*scale,scale*0.10,0,7);c.fill();});});
      c.fillStyle="rgba(255,255,255,.9)"; /* stop lines */
      c.fillRect(sx4-scale*1.7,sy4-scale*0.06,scale*1.1,scale*0.12);
      c.fillRect(sx4+scale*0.6,sy4-scale*0.06,scale*1.1,scale*0.12);});
    if(S.cityLife){S.cityLife.citizens.forEach(function(ci,ciIdx){
        /* v116 citizen variety: gender/skin/hair/clothes by identity */
        var cid=(ci.identity&&ci.identity.id)||("c"+ciIdx);
        var seed=0;for(var si=0;si<cid.length;si++)seed+=cid.charCodeAt(si)*(si+3);
        var fem=citizenIsFemale125(cid); /* v126 */
        var skins2=["#f2c9a4","#e0ac7e","#c98e64","#a06a42","#8a5a3a"];
        var hairs2=["#241a12","#4a2e1a","#8a6a42","#c9a227","#5a5a5a","#14100c"];
        var clothes2=["#7a2e35","#274156","#2e5a44","#8a6a1a","#4a2e5a",
          "#5a6b7d","#9e5a2a","#33526b","#6b3a4a","#2a6b6b"];
        var near126=Math.hypot(ci.x-p.x,ci.z-p.z)<9;
        var cloth130=ci.identity?civilianClothing130(ci.identity,{
          age:citizenAge126(ensureFamilies126(),ci.identity.id),
          weather:S.cityRp.weather,season:S.cityRp.season130,female:fem}):null;
        drawPerson2D(ci.x,ci.z,ci.heading||0,
          cloth130?cloth130.torso:clothes2[seed%clothes2.length],
          skins2[seed%skins2.length],hairs2[(seed>>2)%hairs2.length],fem,
          near126&&ci.identity?(ci.identity.fa+" · "+
            citizenAge126(ensureFamilies126(),ci.identity.id)+" ساله"):null,
          cloth130?{umbrella:cloth130.accessories.indexOf('umbrella')>=0,
            cane:cloth130.accessories.indexOf('cane')>=0,
            backpack:cloth130.accessories.indexOf('backpack')>=0}:null);
        /* v126 children walk beside their parent, sized by age */
        if(ci.identity&&near126){
          childrenOf126(ensureFamilies126(),ci.identity.id)
          .forEach(function(kid,ki){
            var kage=childAge126(ensureFamilies126(),kid);
            drawPerson2D(ci.x+0.75+ki*0.62,ci.z+0.45,ci.heading||0,
              kid.female?"#c94f7c":"#2e7d46",skins2[seed%skins2.length],
              hairs2[(seed>>2)%hairs2.length],kid.female,
              kid.fa+" · "+Math.floor(kage),
              {scaleFactor:childScale126(kage)});});}});
      S.cityLife.cars.forEach(function(car){
        drawCar2D(car.x,car.z,Math.PI/2-(car.heading||0), /* v115 heading: front follows travel */
          car.type==="taxi"?"#f2c14e":(car.type==="police"?"#2f4d7d":
          car.type==="fire"?"#b03030":car.type==="ambulance"?"#ffffff":
          ["#c0392b","#2471a3","#229954","#7d3c98","#ca6f1e","#148f77"][
            Math.abs(Math.round(car.x+car.z))%6]),
          car.type==="police",car.type);
        if(car.crashed129||car.hazard129){
          labelPill118(car.smoke129?"💥🚨 تصادف، دود و فلاشر · Unfall, Rauch, Warnblinker":
           "⚠️ فلاشر · Warnblinker",ox+car.x*scale,oy+(car.z-1.35)*scale,"#ffb3ab");
          if(car.smoke129){c.fillStyle="rgba(70,70,70,.55)";
            c.beginPath();c.ellipse(ox+car.x*scale,oy+(car.z-0.8)*scale,scale*0.55,scale*0.35,0,0,7);c.fill();}}
        else if(car.honk129)labelPill118("📯 بوق! عابر جلوست · Hupe! Fußgänger",
          ox+car.x*scale,oy+(car.z-1.25)*scale,"#ffe58a");});}
    if(S.officerInjured130){ /* v131 officer fallen, ambulance coming */
      c.fillStyle="rgba(150,20,30,.62)";c.beginPath();
      c.ellipse(ox+p.x*scale,oy+(p.z+0.25)*scale,scale*0.6,scale*0.32,0,0,7);c.fill();
      labelPill118("🚑 افسر افتاد و مصدوم شد؛ آمبولانس در راه است · Offizier verletzt, Rettungswagen kommt",
        ox+p.x*scale,oy+(p.z-1.0)*scale,"#ffb3ab");}
    (function(){var now130=new Date();
      var xm130=christmasEvent130(now130.getMonth()+1,now130.getDate());
      var fw130=fireworks130(now130.getMonth()+1,now130.getDate(),now130.getHours());
      if(xm130.active){ /* Christmas tree at plaza, removed 2 January */
        c.fillStyle="#1e6b3a";c.beginPath();
        c.moveTo(ox+62*scale,oy+13.2*scale);c.lineTo(ox+60.6*scale,oy+16.4*scale);
        c.lineTo(ox+63.4*scale,oy+16.4*scale);c.closePath();c.fill();
        c.fillStyle="#f5d76e";c.beginPath();c.arc(ox+62*scale,oy+13.1*scale,scale*0.22,0,7);c.fill();
        labelPill118("🎄 درخت کریسمس شهر طلا · Weihnachtsbaum",ox+62*scale,oy+12.6*scale,"#d8f3dc");}
      if(fw130.show){for(var fwI=0;fwI<26;fwI++){
        var ang=fwI*2.4+performance.now()/900,rr=scale*(1.2+(fwI%5)*0.55);
        c.fillStyle=["#ff5a5a","#f5d76e","#7fc6e8","#2eff6a","#c94f7c"][fwI%5];
        c.beginPath();c.arc(ox+62*scale+Math.cos(ang)*rr,
          oy+10*scale+Math.sin(ang)*rr*0.6,scale*0.13,0,7);c.fill();}
        labelPill118("🎆 آتش‌بازی سیلوستر · Silvester-Feuerwerk",ox+62*scale,oy+8.2*scale,"#ffe58a");}})();
    /* v131 accident scene 2D: blood pool (non-graphic), injured label,
       responders with beacons, help pill */
    if(S.cityLife)S.cityLife.citizens.forEach(function(ci){
      if(ci.injured129){
        c.fillStyle="rgba(150,20,30,.62)";c.beginPath();
        c.ellipse(ox+ci.x*scale,oy+(ci.z+0.25)*scale,
         scale*0.55*(ci.blood129||0.7),scale*0.30*(ci.blood129||0.7),0,0,7);c.fill();
        labelPill118(ci.bandaged129?"🩹 عابر مصدوم، بانداژ شد · Verletzter, Verband":
         "🚑 عابر افتاد و خون‌ریزی دارد · Fußgänger blutet",
         ox+ci.x*scale,oy+(ci.z-0.95)*scale,"#ffb3ab");}
      else if(ci.lifeLabel129&&Math.hypot(ci.x-p.x,ci.z-p.z)<12)
        labelPill118(ci.lifeLabel129,ox+ci.x*scale,oy+(ci.z-0.9)*scale,"#d8f3dc");});
    if(S.accident129&&S.accident129.active){
      var acc129=S.accident129.active;
      labelPill118("💥 تصادف · Unfall — پلیس/آمبولانس در راه · Hilfe unterwegs",
       ox+acc129.x*scale,oy+(acc129.z-2.1)*scale,"#ffb3ab");
      S.accident129.responders.forEach(function(r){
        drawCar2D(r.x,r.z,Math.PI/2-r.heading,
         r.kind==="police"?"#2f4d7d":(r.kind==="ambulance"?"#ffffff":
         (r.kind==="fire"?"#b03030":"#f2c14e")),
         r.kind==="police",r.kind==="tow"?"car":r.kind);
        labelPill118(r.kind==="police"?"🚔 پلیس · Polizei":
         (r.kind==="ambulance"?"🚑 آمبولانس · Rettungswagen":
         (r.kind==="fire"?"🚒 آتش‌نشانی · Feuerwehr":"🪝 جرثقیل · Abschlepper")),
         ox+r.x*scale,oy+(r.z-1.25)*scale,"#bcd8ff");});}
    var env2=cityEnv();
    if(env2.rain){c.strokeStyle="rgba(140,190,255,.75)";c.lineWidth=2;
      for(var ri2=0;ri2<70;ri2++){var rx=(ri2*97)%w,ry=(ri2*61+performance.now()/6)%h;
        c.beginPath();c.moveTo(rx,ry);c.lineTo(rx-6,ry+16);c.stroke();}}
    if(env2.dayF<0.4){c.fillStyle="rgba(10,16,40,"+Math.max(0,0.22-env2.dayF*0.4)+")";c.fillRect(0,0,w,h);} /* v112 never pitch dark */
  }
  var ZR118={apartment:[-8,20],city:[20,99],academy:[99,114],prison:[114,128],hbf:[128,152],train:[152,176],polizei:[176,195],gericht:[195,215]};
  INTERACTS.forEach(function(it){var zr=ZR118[p.zone]||[0,999];
    if(it.x<zr[0]||it.x>=zr[1])return; /* v118 rings only in own zone */
    c.strokeStyle="rgba(201,162,39,.8)";c.beginPath();c.arc(ox+it.x*scale,oy+it.z*scale,it.r*scale*0.55,0,7);c.stroke();});
  drawPerson2D(p.x,p.z,p.heading,S.avatar.uniform,S.avatar.skin,S.avatar.hairColor,false,"ایمان · Iman",{cap:"#2f4d7d"});
  if(S.comp)drawPerson2D(S.comp.x,S.comp.z,S.comp.heading,"#2f4d7d","#e0ac7e","#241610",true,COMPANION_NAME_FA);
  if(p.zone==="city"){ /* v107 parked/stolen blue police cars in 2D too */
    if(!S.driving){ /* v116 own patrol car visible in cloud too */
      drawCar2D(S.carX||64,S.carZ||2.6,Math.PI/2-(S.carHeading||Math.PI/2),
        "#1d3a5f",true,"police");
      labelPill118("🚔 ماشین گشت · Streife",ox+(S.carX||64)*scale,oy+(S.carZ||2.6)*scale-scale*0.95);} /* v118 clamped */
    PARKED_POLICE.forEach(function(pc,i){
      if(S.driving&&S.stolenCar===i)return;
      c.strokeStyle="rgba(245,215,110,.9)";c.lineWidth=3;c.setLineDash([7,6]);
      c.beginPath();c.ellipse(ox+pc.x*scale,oy+pc.z*scale,
        scale*1.25,scale*0.72,0,0,7);c.stroke();c.setLineDash([]);
      drawCar2D(pc.x,pc.z,Math.PI/2-pc.heading,"#2f4d7d",true,"police");});
    if(S.driving)drawCar2D(S.carX,S.carZ,Math.PI/2-S.carHeading,
      S.stolenCar!=null?"#2f4d7d":"#1d3a5f",S.stolenCar!=null,
      S.stolenCar!=null?"police":"car");
  }
  if(S.policeSim&&p.zone==="city"){
    S.policeSim.cars.forEach(function(car){
      drawCar2D(car.x,car.z,Math.PI/2-car.heading,car.armored?"#243d66":"#2f4d7d",true,"police");});
    S.policeSim.officers.forEach(function(o){
      drawPerson2D(o.x,o.z,o.heading||0,"#1246c8","#e0ac7e","#241a12",false,"POLIZEI",{cap:"#1246c8"});});
    if(S.policeSim.heli.active){c.font="34px sans-serif";c.textAlign="center";
      c.fillText("🚁",ox+S.policeSim.heli.x*scale,oy+S.policeSim.heli.z*scale-50);}
  }
  if(p.zone==="prison"){ /* v115 bars OVER characters (behind bars) */
    c.strokeStyle="#232830";c.lineWidth=6;
    for(var bx2=116.8;bx2<=123.2;bx2+=0.55){c.beginPath();
      c.moveTo(ox+bx2*scale,oy+3.8*scale);c.lineTo(ox+bx2*scale,oy+6.4*scale);c.stroke();}
    c.lineWidth=8;c.beginPath();
    c.moveTo(ox+116.5*scale,oy+3.8*scale);c.lineTo(ox+123.5*scale,oy+3.8*scale);c.stroke();
    c.beginPath();c.moveTo(ox+116.5*scale,oy+6.4*scale);
    c.lineTo(ox+123.5*scale,oy+6.4*scale);c.stroke();}
  if(S.tapTarget){c.strokeStyle="#f5d76e";c.lineWidth=3;c.beginPath();
    c.arc(ox+S.tapTarget.x*scale,oy+S.tapTarget.z*scale,14,0,7);c.stroke();}
  if(S.faceView){var fx=w/2,fy=h*0.42,fr=Math.min(w,h)*0.22;
    c.fillStyle=S.avatar.skin;c.beginPath();c.arc(fx,fy,fr,0,7);c.fill();
    c.fillStyle=S.avatar.hairColor;c.beginPath();c.arc(fx,fy-fr*0.55,fr*0.85,Math.PI,0);c.fill();
    if(S.avatar.beard){c.beginPath();c.arc(fx,fy+fr*0.45,fr*0.72,0,Math.PI);c.fill();}
    c.fillStyle="#14100c";[-0.36,0.36].forEach(function(s2){c.beginPath();c.arc(fx+s2*fr,fy-fr*0.08,fr*0.07,0,7);c.fill();});
    c.fillStyle="#fff";c.font="bold 16px sans-serif";c.textAlign="center";
    c.fillText("دیدن چهره · Gesicht",fx,fy+fr+30);}
  /* v118 state text removed from canvas top (was under minimap/HUD) */
}
/* ---------- world action rewards: XP + game money, anti-farming ----------
   Every meaningful in-world action/mission/interaction pays XP (CourseXP,
   module-capped) and fictional euros (GameWallet), HUD refreshes at once.
   Anti-farming: each action pays once per Berlin day, world XP capped at
   30/day and world euros at 1,500/day (range euros separately capped
   3,000/day); repeats give energy/info only, never duplicate rewards. */
var REWARD_KEY="ihk-3d-rewards-v79";
function berlinDay(){
  try{return new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Berlin",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());}
  catch(e){return new Date().toISOString().slice(0,10);}
}
function loadRewards(){
  var d={day:berlinDay(),claimed:{},xpToday:0,euroToday:0,rangeEuroToday:0,xpTotal:0,missionActive:false};
  try{var p=JSON.parse(localStorage.getItem(REWARD_KEY)||"null");
    if(p){d.xpTotal=p.xpTotal||0;
      if(p.day===d.day){d.claimed=p.claimed||{};d.xpToday=p.xpToday||0;d.euroToday=p.euroToday||0;
        d.rangeEuroToday=p.rangeEuroToday||0;d.missionActive=!!p.missionActive;}}}catch(e){}
  return d;
}
function saveRewards(){try{localStorage.setItem(REWARD_KEY,JSON.stringify(S.rewards));}catch(e){}}
function claimWorldReward(key,xp,euro,domain,fa,de){
  var r=S.rewards,reqXp=Math.max(0,xp||0),reqEuro=Math.max(0,euro||0);
  if(r.claimed[key]){var already={xp:0,euro:0,status:"already",
    msg:" · امروز قبلاً گرفتی، تکرار جایزه ندارد · Heute schon erhalten"};
    showReward120(already);return already;}
  xp=Math.min(reqXp,Math.max(0,30-r.xpToday));
  euro=Math.min(reqEuro,Math.max(0,1500-r.euroToday));
  var capped=xp<reqXp||euro<reqEuro;
  if(!xp&&!euro){var cap={xp:0,euro:0,status:"capped",
    msg:" · سقف جایزه امروز پر شد · Tageslimit erreicht"};
    showReward120(cap);return cap;}
  var givenXp=0;
  if(xp){
    givenXp=courseXpAward111(xp,domain); /* same course key everywhere */
    r.xpTotal=courseXpTotal111();
  }
  var givenEuro=euro?walletEarn(euro,fa,de):0;
  /* v121: never burn the daily claim when nothing was actually given */
  if(!givenXp&&!givenEuro){var none={xp:0,euro:0,status:"capped",
    msg:" · سقف جایزه امروز پر شد · Tageslimit erreicht"};
    showReward120(none);return none;}
  r.claimed[key]=1;r.xpToday+=givenXp;r.euroToday+=givenEuro;saveRewards();refreshHudStats();
  var parts=[];
  if(givenXp)parts.push("+"+givenXp+" XP");
  if(givenEuro)parts.push("+"+walletFmt(givenEuro));
  var out={xp:givenXp,euro:givenEuro,status:"given",capped:capped,
    msg:" · جایزه: "+parts.join(" · ")+
      (capped?" (سقف روزانه · Tageslimit)":"")};
  showReward120(out);return out;
}
/* ---------- training armory + optional shooting range (v107) ----------
   Integrated from the uploaded house/range prototype: armory cabinet in the
   apartment, buy/select/sell training guns, 60s moving-target canvas range
   with ADS zoom, reload, spare mags, recoil/flash/shells and sounds.
   Optional fun only: no course XP, no rank/medal/IHK-core progression,
   targets only (no people), fictional game money only. The AK stays behind
   the existing market collection lock (750 XP / 12,000 €). */
var RANGE_KEY="ihk-3d-range-v79";
function loadRangeSave(){
  var d={own:[0],gun:0,best:0,money:500,energy:85};
  try{var p=JSON.parse(localStorage.getItem(RANGE_KEY)||"null");if(p){d.own=Array.isArray(p.own)?p.own:[0];d.gun=p.gun||0;d.best=p.best||0;
    if(typeof p.money==="number")d.money=p.money;if(typeof p.energy==="number")d.energy=p.energy;}}catch(e){}
  if(d.own.indexOf(0)<0)d.own.push(0);
  return d;
}
function saveRangeSave(){try{localStorage.setItem(RANGE_KEY,JSON.stringify(S.rangeSave));}catch(e){}}
function walletBalance(){return readBalance114();} /* v115 single source */
function walletFmt(n){try{if(window.GameWallet)return GameWallet.fmt(n);}catch(e){}return Math.round(n).toLocaleString("de-DE")+" €";}
function walletSpend(amount,fa,de){
  try{if(window.GameWallet){var ok121=GameWallet.spend(amount,fa,de);refreshHudStats();return ok121;}}catch(e){}
  var bal=readBalance114();if(bal<amount)return false;
  S.rangeSave.money=bal-amount;S.rangeSave.moneyUpdatedAt=Date.now();saveRangeSave();syncWallet114();refreshHudStats();return true;
}
function walletEarn(amount,fa,de){
  try{if(window.GameWallet){var g=GameWallet.earn(amount,fa,de,true);refreshHudStats();return g;}}catch(e){}
  S.rangeSave.money=readBalance114()+amount;S.rangeSave.moneyUpdatedAt=Date.now();saveRangeSave();syncWallet114();refreshHudStats();return amount;
}
function energyNow(){return readEnergy114();} /* v115 single source */
function energyUse(amount){
  try{if(window.GameWallet){var u121=GameWallet.useEnergy(amount);refreshHudStats();return u121;}}catch(e){}
  var used=Math.min(readEnergy114(),amount);S.rangeSave.energy=readEnergy114()-used;saveRangeSave();syncWallet114();refreshHudStats();return used;
}
function energyAdd(amount){
  try{if(window.GameWallet){var a121=GameWallet.addEnergy(amount,"استراحت و غذا","Ruhe und Essen",true);refreshHudStats();return a121;}}catch(e){}
  var before=readEnergy114();S.rangeSave.energy=Math.min(100,before+amount);saveRangeSave();syncWallet114();refreshHudStats();
  return S.rangeSave.energy-before;
}
function ownsGun(i){
  if(i===0)return true;
  if(i===1){try{if(window.GameWallet&&GameWallet.state().owned.indexOf("collection-ak-kalashnikov")>=0)return true;}catch(e){}}
  return S.rangeSave.own.indexOf(i)>=0;
}
function refreshHudStats(){
  if(!S||!S.ov)return;var st=hudStats(),elx=S.ov.querySelector(".t3d-stats");
  if(elx)elx.textContent="XP "+st.xp+"/1000 · "+st.euro+" · ⚡"+st.energy+"%";
  var pop126=S.ov.querySelector(".t3d-pop126");
  if(pop126&&S.cityRp){var ps126=populationStats126(ensureFamilies126());
    pop126.textContent="👨‍👩‍👧 جمعیت شهر طلا: "+ps126.population+
      " نفر · "+ps126.families+" خانواده · "+ps126.children+" کودک";}
  var bud127=S.ov.querySelector(".t3d-budget127");
  if(bud127&&S.cityRp){var bb127=cityBudgetSummary127(ensureCityBudget127());
    var mm127=moraleCrime127(cityDay127(),S.cityRp.minutes);
    var ff127=fireEvent127(cityDay127(),S.cityRp.minutes);
    bud127.innerHTML=hudBudgetLines128(bb127.balance,mm127.morale,
      mm127.crimeRisk,ff127.active?ff127.locationFa:null,ff127.progress)
      .map(function(x){return "<span class='t3d-hud-line128'>"+esc126(x)+"</span>";}).join("");}
  var lifeEl129=S.ov.querySelector(".t3d-life129");
  if(lifeEl129&&S.cityRp){var lf129=ensureLife129(),lv129=strengthLevel129(lf129.strength);
   lifeEl129.textContent="💪 قدرت "+lv129.strength+" · سطح "+lv129.level+
    " · 🚽 "+Math.round(lf129.bladder)+"% · 🚿 "+Math.round(lf129.hygiene)+"%";}
  var accEl129=S.ov.querySelector(".t3d-accident129");
  if(accEl129){var act129=S.accident129&&S.accident129.active;
   accEl129.textContent=act129?("🚑 تصادف: "+act129.placeFa+" · خسارت "+
    act129.totalEur.toLocaleString("de-DE")+" €"):"";}
  if(S.wanted&&S.wanted.phase==="prison")updatePrisonPanel(); /* v126 never stale */
  /* v121: open panels/cards/dialogs show the same fresh balance */
  S.ov.querySelectorAll("[data-balance121]").forEach(function(n){
    n.textContent=st.euro;});
  S.ov.querySelectorAll("[data-energy121]").forEach(function(n){
    n.textContent=st.energy+"/100";});
}
function openArmory(resultMsg){
  if(!S)return;S.uiOpen=true;S.input.x=0;S.input.z=0;S.tapTarget=null;
  var box=S.ov.querySelector(".t3d-armory");box.hidden=false;
  var xp=courseXpTotal111();
  var rows=RANGE_GUNS.map(function(g,i){
    var has=ownsGun(i),sel=S.rangeSave.gun===i&&has,locked=g.need&&xp<g.need&&!has;
    var label,disabled="";
    if(sel)label=i===2?"فروش "+walletFmt(g.price/2)+" · Verkaufen":"انتخاب شده · Ausgewählt";
    else if(has)label="انتخاب · Auswählen";
    else if(i===1)label=locked?("قفل: "+g.need+" XP + بازار · Gesperrt"):("از بازار بخر "+walletFmt(g.price)+" · Im Markt kaufen");
    else label="خرید "+walletFmt(g.price)+" · Kaufen";
    if(sel&&i!==2)disabled=" disabled";
    return '<button type="button" class="t3d-gun'+(sel?" on":"")+'" data-gun="'+i+'"'+disabled+'>'+
      '<b>'+g.fa+' · <span dir="ltr">'+g.de+'</span></b>'+
      '<small>'+g.cap+' تیر · Schuss'+(g.auto?" · خودکار · Automatik":"")+(g.need?" · نیاز "+g.need+" XP":"")+'</small>'+
      '<span>'+label+'</span></button>';
  }).join("");
  box.innerHTML='<div class="t3d-armory-card" role="dialog" aria-label="اتاق اسلحه تمرینی">'+
   '<h3>🎯 اتاق اسلحه داخل خانه · Waffenkammer im Haus</h3>'+
   '<p>سرگرمی اختیاری داخل بازی؛ مجوز واقعی نیست و جای آموزش IHK را نمی‌گیرد. فقط هدف دایره‌ای، بدون آدم. پایان تمرین: پول بازی + ۵ XP روزی یک بار.<br>'+
   '<span dir="ltr">Optionaler Spielspaß; keine echte Erlaubnis, ersetzt kein IHK-Lernen. Nur runde Ziele, keine Menschen. Belohnung: Spielgeld + 5 XP einmal täglich.</span></p>'+
   companionHtml()+
   (resultMsg?'<p class="t3d-range-result">'+resultMsg+'</p>':"")+
   '<p><b>موجودی: <span dir="ltr" data-balance121>'+walletFmt(walletBalance())+'</span> · انرژی <span data-energy121>'+energyNow()+'/100</span> · بهترین امتیاز '+S.rangeSave.best+'</b></p>'+
   '<div class="t3d-gun-list">'+rows+'</div>'+
   '<button type="button" class="t3d-chip t3d-cinema-go">🎬 فیلم ۲۴ ثانیه‌ای مأمور: ورود، مجهز شدن و تیراندازی · جایزه +۱۰ XP و ۵۰۰ € روزی یک بار · <span dir="ltr">24-Sekunden-Film: Eintritt, Ausrüstung, Schießen · +10 XP, 500 €, 1×/Tag</span></button>'+
   '<button type="button" class="t3d-chip t3d-range-go">با همراه وارد اتاق تیراندازی داخل خانه شو (۶۰ ثانیه · انرژی ۱۰) · نشانه را بکش، لمس = شلیک دقیق · Zusammen in den Schießraum im Haus</button>'+
   '<button type="button" class="t3d-chip t3d-armory-out">برگشت به آپارتمان خانه · Zurück zur Wohnung</button></div>';
  box.querySelectorAll("[data-gun]").forEach(function(b){b.addEventListener("click",function(){armoryPick(parseInt(b.dataset.gun,10));});});
  box.querySelector(".t3d-cinema-go").addEventListener("click",startCinema);
  box.querySelector(".t3d-range-go").addEventListener("click",startRange);
  box.querySelector(".t3d-armory-out").addEventListener("click",closeArmory);
}
function closeArmory(){
  if(!S)return;doorSound(false);S.ov.querySelector(".t3d-armory").hidden=true;S.uiOpen=false;refreshHudStats();
}
function armoryPick(i){
  var g=RANGE_GUNS[i],has=ownsGun(i);
  if(has){
    if(S.rangeSave.gun===i&&i===2){ /* sell scoped back at half price */
      S.rangeSave.own=S.rangeSave.own.filter(function(k){return k!==i;});S.rangeSave.gun=0;
      walletEarn(g.price/2,"فروش تفنگ تمرینی","Trainingsgewehr verkauft");saveRangeSave();
      toast("فروخته شد · Verkauft");openArmory();refreshHudStats();return;
    }
    S.rangeSave.gun=i;saveRangeSave();openArmory();return;
  }
  if(i===1){toast("AK در بازار است: ۷۵۰ XP و ۱۲٬۰۰۰ € کلکسیون اختیاری · AK im Markt: 750 XP, optionale Sammlung");return;}
  if(!walletSpend(g.price,"خرید "+g.fa,g.de+" gekauft")){toast("پول بازی کافی نیست · Nicht genug Spielgeld");return;}
  S.rangeSave.own.push(i);S.rangeSave.gun=i;saveRangeSave();openArmory();refreshHudStats();
  toast("خریده و انتخاب شد · Gekauft und ausgewählt");
}
/* ----- range session ----- */
function rangeAudio(){
  try{
    if(window.ArcadeAudio&&window.ArcadeAudio.muted)return null;
    var AC=window.AudioContext||window.webkitAudioContext;if(!AC)return null;
    var ctx=S.audioCtx||(S.audioCtx=new AC());
    if(ctx.resume&&ctx.state==="suspended")ctx.resume();
    if(!S.rangeMaster){
      var comp=ctx.createDynamicsCompressor();
      comp.threshold.value=-14;comp.ratio.value=12;comp.attack.value=0.002;comp.release.value=0.18;
      comp.connect(ctx.destination);
      var verb=ctx.createConvolver(),len=Math.floor(ctx.sampleRate*0.42);
      var ir=ctx.createBuffer(2,len,ctx.sampleRate);
      for(var ch=0;ch<2;ch++){var dd=ir.getChannelData(ch);
        for(var i=0;i<len;i++)dd[i]=(Math.random()*2-1)*Math.pow(1-i/len,2.6);}
      verb.buffer=ir;
      var vg=ctx.createGain();vg.gain.value=0.38;verb.connect(vg);vg.connect(comp);
      S.rangeMaster={comp:comp,verb:verb};
    }
    return ctx;
  }catch(e){return null;}
}
function rangeSound(kind,gunIdx){
  var ctx=rangeAudio();if(!ctx)return;
  var k=(typeof gunIdx==="number")?gunIdx:S.rangeSave.gun,t=ctx.currentTime;
  var master=S.rangeMaster.comp,verb=S.rangeMaster.verb;
  function noiseAt(at,freqFrom,freqTo,dur,vol,type,wet){
    var buf=ctx.createBuffer(1,Math.max(1,Math.floor(ctx.sampleRate*dur)),ctx.sampleRate),d=buf.getChannelData(0);
    for(var i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/d.length,1.35);
    var src=ctx.createBufferSource();src.buffer=buf;
    var f=ctx.createBiquadFilter();f.type=type||"lowpass";
    f.frequency.setValueAtTime(freqFrom,at);
    f.frequency.exponentialRampToValueAtTime(Math.max(40,freqTo),at+dur);
    var gn=ctx.createGain();gn.gain.setValueAtTime(vol,at);
    gn.gain.exponentialRampToValueAtTime(0.001,at+dur);
    src.connect(f);f.connect(gn);gn.connect(master);
    if(wet){var wg=ctx.createGain();wg.gain.value=wet;gn.connect(wg);wg.connect(verb);}
    src.start(at);
  }
  function toneAt(at,freqFrom,freqTo,dur,vol,type){
    var o=ctx.createOscillator(),gn=ctx.createGain();o.type=type||"sine";
    o.frequency.setValueAtTime(freqFrom,at);
    o.frequency.exponentialRampToValueAtTime(Math.max(30,freqTo),at+dur);
    gn.gain.setValueAtTime(vol,at);gn.gain.exponentialRampToValueAtTime(0.001,at+dur);
    o.connect(gn);gn.connect(master);o.start(at);o.stop(at+dur+0.02);
  }
  function clickAt(at,freq,vol){noiseAt(at,freq,freq*0.55,0.045,vol,"bandpass",0.15);}
  if(kind==="shot"){
    /* v107 realistic layered shot: supersonic crack + muzzle blast body +
       chest thump + indoor reverb + action cycle + ejected shell tink.
       Pistol = sharp/short, AK = deeper/metallic, scoped = long boom. */
    var dur=k===2?0.55:(k===1?0.30:0.20);
    noiseAt(t,9000,5000,0.035,k===0?0.85:0.7,"highpass",0.25);            /* crack */
    noiseAt(t,k===2?2600:(k===1?3400:4200),k===2?160:260,dur,0.95,"lowpass",0.55); /* blast */
    toneAt(t,k===2?120:(k===1?140:165),42,k===2?0.4:0.22,0.65,"sine");    /* thump */
    noiseAt(t+0.012,1800,700,0.09,0.35,"bandpass",0.4);                   /* room slap */
    clickAt(t+(k===1?0.09:0.07),k===1?2400:3100,0.28);                    /* slide/bolt cycle */
    clickAt(t+(k===1?0.16:0.13),k===1?1900:2600,0.20);                    /* action closes */
    if(k!==2){ /* brass shell hits the floor */
      toneAt(t+0.42,5200+Math.random()*900,4300,0.07,0.10,"triangle");
      toneAt(t+0.55,6100+Math.random()*700,5000,0.05,0.06,"triangle");
    }
  }
  else if(kind==="hit"){noiseAt(t,1500,500,0.09,0.4,"bandpass",0.3);toneAt(t,1900,1500,0.12,0.10,"triangle");}
  else if(kind==="miss"){noiseAt(t,900,350,0.12,0.22,"bandpass",0.35);}
  else if(kind==="empty"){clickAt(t,2200,0.3);clickAt(t+0.05,1500,0.18);}
  else if(kind==="magout"){clickAt(t,1700,0.35);noiseAt(t+0.06,800,300,0.12,0.3,"bandpass",0.2);}
  else if(kind==="magin"){noiseAt(t,650,220,0.1,0.5,"lowpass",0.25);clickAt(t+0.08,2100,0.4);}
  else if(kind==="rack"){noiseAt(t,2600,1200,0.09,0.4,"bandpass",0.2);
    clickAt(t+0.12,1800,0.35);noiseAt(t+0.2,3200,1600,0.07,0.45,"bandpass",0.25);clickAt(t+0.27,2400,0.4);}
  else if(kind==="equip"){clickAt(t,1300,0.3);noiseAt(t+0.07,500,220,0.14,0.28,"lowpass",0.15);clickAt(t+0.2,1900,0.25);}
  else if(kind==="reload"){ /* full sequence, synced with the animation */
    rangeSound("magout",k);
    setTimeout(function(){rangeSound("magin",k);},620);
    setTimeout(function(){rangeSound("rack",k);},1050);
  }
}
function newTarget(){return {x:0.2+Math.random()*0.6,y:0.2+Math.random()*0.25,
  v:(Math.random()<0.5?-1:1)*(0.06+Math.random()*0.1),holes:[]};}
function startRange(){
  if(!S||S.range)return;
  if(energyNow()<10){toast("انرژی کافی نیست؛ بخواب یا غذا بخور · Nicht genug Energie");return;}
  rangeAudio(); /* unlock audio inside the tap gesture */
  energyUse(10);
  S.ov.querySelector(".t3d-armory").hidden=true;
  var box=S.ov.querySelector(".t3d-range");box.hidden=false;S.uiOpen=true;
  var g=RANGE_GUNS[S.rangeSave.gun];
  S.range={time:60,ammo:g.cap,mags:3,score:0,hits:0,shots:0,partnerScore:0,partnerHits:0,partnerShots:0,partnerT:1.4,partnerFlash:0,partnerTracer:null,q:newTarget(),fx:[],smoke:[],cool:0,flash:0,
    back:0,slide:0,rel:0,ads:false,hold:false,ax:0,ay:0,hx:0,hy:0,aimSet:false,w:0,H:0,last:0,pop:null,raf:0,
    tracer:null,swing:0,swingV:0,geom:null};
  bindRange(box);refreshHudStats();companionSay("range",true);
  toast("نشانه را روی هدف بکش؛ لمس = شلیک دقیق همان نقطه · Zielen ziehen, Tippen schießt genau dorthin");
  S.range.raf=requestAnimationFrame(drawRange);
}
function bindRange(box){
  if(box.dataset.bound)return;box.dataset.bound="1";
  var cv=box.querySelector("canvas"),drag=null,tap=null;
  function setAim(e){
    var G=S.range;if(!G)return;
    var r=cv.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;
    if(G.ads){var z=RANGE_GUNS[S.rangeSave.gun].zoom;
      G.ax=G.ax+(x-G.w/2)/z;G.ay=G.ay+(y-G.H*0.45)/z;}
    else{var a=exactAim(x,y,G.w||r.width,G.H||r.height);G.ax=a.x;G.ay=a.y;}
    G.aimSet=true;
  }
  cv.addEventListener("pointerdown",function(e){drag=[e.clientX,e.clientY];tap=[e.clientX,e.clientY,Date.now()];
    try{cv.setPointerCapture(e.pointerId);}catch(err){}
    if(S&&S.range)setAim(e); /* hand + weapon start moving to this point */});
  cv.addEventListener("pointermove",function(e){
    if(!S||!S.range||!drag)return;
    setAim(e);drag=[e.clientX,e.clientY];
  });
  cv.addEventListener("pointercancel",function(){drag=null;tap=null;});
  cv.addEventListener("pointerup",function(e){
    drag=null;if(!S||!S.range||!tap)return;
    var wasTap=Math.hypot(e.clientX-tap[0],e.clientY-tap[1])<=10&&Date.now()-tap[2]<=400;
    tap=null;setAim(e);
    if(wasTap)rangeFire(); /* click/tap shoots exactly at the aim point */
  });
  var fireBtn=box.querySelector(".t3d-fire");
  fireBtn.addEventListener("pointerdown",function(e){e.preventDefault();
    try{fireBtn.setPointerCapture(e.pointerId);}catch(err){}
    if(S&&S.range){S.range.hold=true;rangeFire();}});
  ["pointerup","pointercancel","pointerleave"].forEach(function(ev){
    fireBtn.addEventListener(ev,function(){if(S&&S.range)S.range.hold=false;});});
  box.querySelector(".t3d-ads").addEventListener("click",function(){
    if(S&&S.range&&S.range.rel<=0){S.range.ads=!S.range.ads;this.classList.toggle("on",S.range.ads);}});
  box.querySelector(".t3d-reload").addEventListener("click",rangeReload);
  box.querySelector(".t3d-range-quit").addEventListener("click",function(){endRange();});
}
function gunGeometry(G,w,H){
  var k=S.rangeSave.gun,sc=Math.min(1.15,Math.max(0.72,w/430));
  var len=[150,238,268][k]*sc;
  var grip={x:w*0.84,y:H*0.82};
  var aim={x:G.hx||G.ax,y:G.hy||G.ay};
  var ang=Math.atan2(aim.y-grip.y,aim.x-grip.x);
  var relP=G.rel>0?1-G.rel/1.6:0,relArc=G.rel>0?Math.sin(Math.PI*relP):0;
  grip.x-=Math.cos(ang)*G.back*16;grip.y-=Math.sin(ang)*G.back*16;
  grip.y+=G.back*5+relArc*44;
  ang-=G.back*(k===0?0.07:0.04);ang+=relArc*0.38; /* recoil muzzle-rise / reload tilt */
  var dir={x:Math.cos(ang),y:Math.sin(ang)};
  return {k:k,sc:sc,len:len,grip:grip,ang:ang,dir:dir,relP:relP,relArc:relArc,
    muzzle:{x:grip.x+dir.x*len,y:grip.y+dir.y*len},
    support:{x:grip.x+dir.x*len*0.58,y:grip.y+dir.y*len*0.58+8},
    eject:{x:grip.x+dir.x*len*0.3,y:grip.y+dir.y*len*0.3-14}};
}
function rangeFire(){
  var G=S&&S.range;if(!G||G.cool>0||G.rel>0)return;
  var g=RANGE_GUNS[S.rangeSave.gun];
  if(!G.ammo){rangeSound("empty");G.cool=0.3;
    if(G.mags)setTimeout(rangeReload,260);return;}
  G.ammo--;G.shots++;G.cool=g.rate;G.flash=0.075;G.back=1;G.slide=1;rangeSound("shot");
  var geo=G.geom||gunGeometry(G,G.w,G.H);
  var ex=G.ax,ey=G.ay; /* exact aim point: no spread, no drift */
  G.tracer={x1:geo.muzzle.x,y1:geo.muzzle.y,x2:ex,y2:ey,t:0.07};
  var q=G.q,dx=ex-q.x*G.w,dy=ey-q.y*G.H,d=Math.hypot(dx,dy),pts=rangeHitPoints(d);
  if(pts){G.hits++;G.score+=pts;q.holes.push([dx,dy]);rangeSound("hit");
    G.pop={t:0.8,s:"+"+pts};G.swingV+=(dx<0?-1:1)*1.6;
    for(var i=0;i<12;i++)G.fx.push({x:ex,y:ey,vx:(Math.random()-0.5)*340,vy:(Math.random()-0.7)*340,t:0.4,c:"#ffd34d",s:3});
    for(var p2=0;p2<5;p2++)G.smoke.push({x:ex,y:ey,vx:(Math.random()-0.5)*40,vy:-26-Math.random()*30,t:0.7,r:4+Math.random()*5});
    if(q.holes.length>2)G.q=newTarget();
  }else{rangeSound("miss");
    for(var j=0;j<6;j++)G.fx.push({x:ex,y:ey,vx:(Math.random()-0.5)*220,vy:(Math.random()-0.7)*220,t:0.35,c:"#aab",s:3});
    for(var p3=0;p3<4;p3++)G.smoke.push({x:ex,y:ey,vx:(Math.random()-0.5)*36,vy:-20-Math.random()*24,t:0.6,r:4+Math.random()*4});
  }
  /* muzzle smoke drifts up from the barrel */
  for(var m=0;m<4;m++)G.smoke.push({x:geo.muzzle.x,y:geo.muzzle.y,
    vx:geo.dir.x*46+(Math.random()-0.5)*26,vy:geo.dir.y*46-34-Math.random()*22,t:0.85,r:5+Math.random()*6});
  /* ejected brass shell: up and to the right, spinning, bouncing */
  if(S.rangeSave.gun!==2)G.fx.push({x:geo.eject.x,y:geo.eject.y,
    vx:150+Math.random()*110,vy:-300-Math.random()*90,t:1.5,c:"#d9a441",s:10,shell:true,
    rot:Math.random()*6,vr:14+Math.random()*16});
  G.ay-=g.kick*0.5;G.ax+=(Math.random()-0.5)*g.kick*0.15; /* recoil climb after the shot */
}
function rangeReload(){
  var G=S&&S.range;if(!G||G.rel>0||!G.mags||G.ammo===RANGE_GUNS[S.rangeSave.gun].cap)return;
  G.rel=1.6;G.mags--;G.ads=false;G.hold=false;rangeSound("reload");
  var geo=G.geom||gunGeometry(G,G.w,G.H);
  G.fx.push({x:geo.grip.x+18,y:geo.grip.y+34,vx:-24,vy:30,t:1.2,c:"#22262c",s:20,mag:true,rot:0.3,vr:2.4});
  var adsBtn=S.ov.querySelector(".t3d-ads");if(adsBtn)adsBtn.classList.remove("on");
}
function drawRangeGun(c,G,w,H){
  var geo=gunGeometry(G,w,H);G.geom=geo;
  var k=geo.k,L=geo.len,sc=geo.sc;
  /* arms: shoulder -> elbow -> grip / support hand (hand follows the aim) */
  var sh={x:w*0.93,y:H*0.60};
  function arm(to,bend){
    var el={x:(sh.x+to.x)/2+10,y:(sh.y+to.y)/2+bend};
    c.strokeStyle="#0b0d10";c.lineCap="round";c.lineWidth=30*sc;
    c.beginPath();c.moveTo(sh.x,sh.y);c.lineTo(el.x,el.y);c.stroke();
    c.lineWidth=24*sc;c.beginPath();c.moveTo(el.x,el.y);c.lineTo(to.x,to.y);c.stroke();
    c.strokeStyle="rgba(201,162,39,.55)";c.lineWidth=3;
    c.beginPath();c.moveTo(el.x,el.y+12*sc);c.lineTo(to.x,to.y+10*sc);c.stroke();
  }
  arm(geo.support,54*sc);arm({x:geo.grip.x,y:geo.grip.y+16*sc},70*sc);
  c.save();c.translate(geo.grip.x,geo.grip.y);c.rotate(geo.ang);
  if(Math.cos(geo.ang)<0)c.scale(1,-1);
  c.scale(sc,sc);var LL=L/sc;
  function rect(col,x,y,rw,rh){c.fillStyle=col;c.fillRect(x,y,rw,rh);}
  function poly(col,pts){c.fillStyle=col;c.beginPath();pts.forEach(function(p,i){c[i?"lineTo":"moveTo"](p[0],p[1]);});c.closePath();c.fill();}
  var dk="#22262c",st="#4a515a",wd="#8a5a30",slide=G.slide*11;
  if(k===0){ /* pistol: cycling slide, serrations, sights, trigger guard */
    rect(st,26-slide,-24,LL-26,19);rect(dk,26,-5,LL-42,13);
    c.fillStyle="#111";for(var sr=0;sr<5;sr++)c.fillRect(34-slide+sr*7,-23,3,17);
    rect("#111",LL-16-slide,-31,6,8);rect("#111",34-slide,-31,12,8);
    c.fillStyle="#ff8a00";c.beginPath();c.arc(LL-13-slide,-27,2.6,0,7);c.fill();
    poly(dk,[[32,2],[76,2],[54,86],[12,86]]);
    c.strokeStyle=dk;c.lineWidth=6;c.beginPath();c.arc(88,16,15,0,Math.PI);c.stroke();
    c.fillStyle="#171d24";for(var gr=0;gr<4;gr++)c.fillRect(30-gr*4,24+gr*15,34,4);
    if(geo.relP>0&&geo.relP<0.72){var mp=geo.relP<0.36?geo.relP/0.36:(0.72-geo.relP)/0.36;
      rect("#15181c",26,70+mp*66,30,42);}
  }else{
    poly(k===1?wd:"#3b4a35",[[-88,2],[18,-15],[18,15],[-88,44]]);      /* stock */
    rect(dk,14,-20,LL*0.45,29);rect(k===1?wd:"#3b4a35",LL*0.5,-13,LL*0.22,20);
    rect(st,LL*0.72,-8,LL*0.28,8);                                      /* barrel */
    poly(dk,[[28,8],[54,8],[40,54],[16,54]]);                           /* grip */
    c.strokeStyle=dk;c.lineWidth=6;c.beginPath();c.arc(66,18,14,0,Math.PI);c.stroke();
    var magDrop=geo.relP>0&&geo.relP<0.72?(geo.relP<0.36?geo.relP/0.36:(0.72-geo.relP)/0.36)*70:0;
    if(k===1)poly("#15181c",[[LL*0.28,8+magDrop],[LL*0.4,8+magDrop],[LL*0.5,72+magDrop],[LL*0.4,78+magDrop]]);
    else rect("#15181c",LL*0.28,8+magDrop,26,30);
    if(k===1){rect("#111",LL-16,-30,6,22);rect("#111",LL*0.4,-28,14,9);
      rect(st,LL*0.2-slide*0.7,-24,LL*0.22,7);}                        /* bolt carrier */
    else{rect("#111",LL*0.12,-45,LL*0.38,17);rect("#111",LL*0.1,-49,20,24);
      rect("#111",LL*0.48,-51,22,28);rect(st,LL*0.25,-30,13,11);}
  }
  c.restore();
  /* gloved hands on grip + forend */
  [geo.grip,geo.support].forEach(function(hp){
    c.fillStyle="#0a0c0f";c.beginPath();c.arc(hp.x,hp.y+14*sc,17*sc,0,7);c.fill();
    c.fillStyle="#171d24";c.beginPath();c.arc(hp.x-4*sc,hp.y+8*sc,9*sc,0,7);c.fill();});
  if(G.flash>0){ /* star muzzle flash + glow at the barrel tip */
    var mx=geo.muzzle.x,my=geo.muzzle.y,a=geo.ang;
    var grd=c.createRadialGradient(mx,my,2,mx,my,64*sc);
    grd.addColorStop(0,"rgba(255,246,192,.95)");grd.addColorStop(0.35,"rgba(255,179,26,.75)");
    grd.addColorStop(1,"rgba(255,120,0,0)");
    c.fillStyle=grd;c.beginPath();c.arc(mx,my,64*sc,0,7);c.fill();
    c.fillStyle="#ffb31a";c.beginPath();
    for(var sp=0;sp<8;sp++){var sa=a+sp*Math.PI/4,rr=(sp%2?20:52)*sc;
      var px=mx+Math.cos(sa)*rr,py=my+Math.sin(sa)*rr;
      if(sp===0)c.moveTo(px,py);else c.lineTo(px,py);}
    c.closePath();c.fill();
    c.fillStyle="#fff6c0";c.beginPath();c.arc(mx,my,9*sc,0,7);c.fill();
  }
}
function drawRangeOfficer(c,G,w,H){
  /* v107: officer at the range — black tactical uniform, headset, German+Iran
     sleeve patches, side profile facing the target (original canvas art) */
  var x=w*0.90,y=H*0.60,s=Math.min(w,H)/420;
  c.save();c.translate(x,y);c.scale(s,s);
  c.fillStyle="#0b0d10";c.beginPath(); /* torso/vest */
  c.moveTo(-52,190);c.lineTo(-58,40);c.quadraticCurveTo(-58,-6,-18,-18);
  c.lineTo(28,-14);c.quadraticCurveTo(52,0,48,60);c.lineTo(42,190);c.closePath();c.fill();
  c.fillStyle="#171d24";c.fillRect(-46,34,84,104);                 /* vest plate */
  c.fillStyle="#05070a";[52,76,100].forEach(function(yy){c.fillRect(-46,yy,84,7);}); /* MOLLE */
  c.fillStyle="#c9a227";c.fillRect(-46,30,84,3);
  c.fillStyle="#0d1116";c.beginPath();c.arc(-6,-62,34,0,7);c.fill(); /* hair/head back */
  c.fillStyle="#c98e64";c.beginPath();c.arc(8,-58,27,0,7);c.fill();  /* face profile */
  c.fillStyle="#17120e";c.beginPath();c.arc(2,-72,28,Math.PI*0.95,Math.PI*1.95);c.fill(); /* hair */
  c.fillStyle="#241a12";c.beginPath();c.arc(18,-38,17,0,Math.PI);c.fill(); /* beard */
  c.fillStyle="#0a0c0f";c.beginPath();c.arc(-8,-60,17,0,7);c.fill(); /* headset cup */
  c.strokeStyle="#0a0c0f";c.lineWidth=8;c.beginPath();c.arc(2,-62,34,Math.PI*1.05,Math.PI*1.9);c.stroke();
  c.fillStyle="#c9a227";c.beginPath();c.arc(-8,-60,5,0,7);c.fill();
  /* v107 legs, cargo trousers, knee pad, laced boot, belt, backpack */
  c.fillStyle="#0d1116";c.fillRect(-58,20,26,150);                 /* backpack */
  c.fillStyle="#171d24";c.fillRect(-58,80,26,52);
  c.strokeStyle="#c9a227";c.lineWidth=2;c.strokeRect(-58,80,26,52);
  c.fillStyle="#05070a";c.fillRect(-52,168,96,20);                 /* duty belt */
  c.fillStyle="#c9a227";c.fillRect(-8,172,18,12);                  /* buckle */
  c.fillStyle="#171d24";c.fillRect(-48,188,30,42);c.fillRect(16,188,28,42); /* belt pouches */
  c.fillStyle="#0b0d10";c.fillRect(-40,190,34,120);c.fillRect(6,190,34,120); /* trouser legs */
  c.fillStyle="#141a21";c.fillRect(-44,226,38,48);                 /* cargo pocket */
  c.strokeStyle="#8a6d1f";c.lineWidth=2;c.strokeRect(-44,226,38,48);
  c.fillStyle="#05070a";c.fillRect(-38,286,30,34);c.fillRect(8,286,30,34); /* knee pads */
  c.fillStyle="#111417";c.fillRect(-40,318,34,44);c.fillRect(6,318,34,44); /* boot shafts */
  c.fillStyle="#0a0c0f";c.fillRect(-42,360,58,16);c.fillRect(4,360,58,16); /* boot soles */
  c.strokeStyle="#05070a";c.lineWidth=3;
  for(var bl=0;bl<4;bl++){c.beginPath();c.moveTo(-34,326+bl*9);c.lineTo(-12,334+bl*9);c.stroke();
    c.beginPath();c.moveTo(-12,326+bl*9);c.lineTo(-34,334+bl*9);c.stroke();
    c.beginPath();c.moveTo(12,326+bl*9);c.lineTo(34,334+bl*9);c.stroke();
    c.beginPath();c.moveTo(34,326+bl*9);c.lineTo(12,334+bl*9);c.stroke();}
  c.fillStyle="#171d24";[58,92,126].forEach(function(yy){c.fillRect(-40,yy,26,28);}); /* mag pouches */
  /* upper arm toward gun + flag patches */
  c.save();c.translate(30,8);c.rotate(0.5);
  c.fillStyle="#0b0d10";c.fillRect(-16,0,32,86);
  [["#0a0a0a","#dd0000","#ffcc00",8],["#239f40","#ffffff","#da0000",34]].forEach(function(f){
    c.fillStyle=f[0];c.fillRect(-14,f[3],28,7);c.fillStyle=f[1];c.fillRect(-14,f[3]+7,28,7);
    c.fillStyle=f[2];c.fillRect(-14,f[3]+14,28,7);
    c.strokeStyle="#c9a227";c.lineWidth=2;c.strokeRect(-14,f[3],28,21);});
  c.restore();
  c.restore();
}

function drawRangeCompanion(c,G,w,H){
  /* v107: partner beside the officer at the range — long dark-brown hair,
     professional closed black uniform/trousers, headset, German+Iran
     sleeve patches; she watches the target and encourages, never a target. */
  var x=w*0.765,y=H*0.615,s=Math.min(w,H)/470;
  c.save();c.translate(x,y);c.scale(s,s);
  c.fillStyle="#11100f";c.fillRect(18,-104,34,210);                 /* black ponytail */
  c.beginPath();c.arc(-8,94,27,0,7);c.fill();
  c.fillStyle="#0b0d10";c.beginPath();                              /* torso/vest */
  c.moveTo(-44,178);c.lineTo(-48,34);c.quadraticCurveTo(-48,-8,-14,-18);
  c.lineTo(24,-14);c.quadraticCurveTo(46,0,42,54);c.lineTo(36,178);c.closePath();c.fill();
  c.fillStyle="#171d24";c.fillRect(-38,30,72,96);
  c.fillStyle="#05070a";[48,70,92].forEach(function(yy){c.fillRect(-38,yy,72,6);});
  c.fillStyle="#c9a227";c.fillRect(-38,26,72,3);
  c.fillStyle="#e0ac7e";c.beginPath();c.arc(6,-56,26,0,7);c.fill(); /* face */
  c.fillStyle="#11100f";c.beginPath();c.arc(0,-70,27,Math.PI*0.92,Math.PI*1.98);c.fill();
  c.fillRect(-30,-78,16,120);                                       /* side lock */
  c.fillStyle="#0a0c0f";c.beginPath();c.arc(-8,-58,16,0,7);c.fill();/* headset */
  c.strokeStyle="#0a0c0f";c.lineWidth=7;c.beginPath();c.arc(2,-60,32,Math.PI*1.05,Math.PI*1.9);c.stroke();
  c.fillStyle="#c9a227";c.beginPath();c.arc(-8,-58,4.5,0,7);c.fill();
  c.fillStyle="#05070a";c.fillRect(-44,156,84,18);                  /* belt */
  c.fillStyle="#c9a227";c.fillRect(-6,160,16,11);
  c.fillStyle="#0b0d10";c.fillRect(-34,176,30,112);c.fillRect(4,176,30,112); /* trousers */
  c.fillStyle="#05070a";c.fillRect(-32,266,27,30);c.fillRect(6,266,27,30);   /* knee pads */
  c.fillStyle="#111417";c.fillRect(-34,296,30,42);c.fillRect(4,296,30,42);   /* boots */
  c.fillStyle="#0a0c0f";c.fillRect(-36,336,52,15);c.fillRect(2,336,52,15);
  c.save();c.translate(26,4);c.rotate(0.42);                        /* upper arm + patches */
  c.fillStyle="#0b0d10";c.fillRect(-14,0,28,78);
  [["#0a0a0a","#dd0000","#ffcc00",6],["#239f40","#ffffff","#da0000",30]].forEach(function(f){
    c.fillStyle=f[0];c.fillRect(-12,f[3],24,6);c.fillStyle=f[1];c.fillRect(-12,f[3]+6,24,6);
    c.fillStyle=f[2];c.fillRect(-12,f[3]+12,24,6);
    c.strokeStyle="#c9a227";c.lineWidth=2;c.strokeRect(-12,f[3],24,18);});
  c.restore();
  /* partner training weapon aimed at the target (targets only) */
  c.save();c.translate(34,34);c.rotate(-0.10-(G.partnerFlash>0?0.05:0));
  c.fillStyle="#15181c";c.fillRect(-18,-7,118,14);c.fillRect(88,-4,42,7);
  c.fillStyle="#4a3420";c.fillRect(38,-6,42,12);
  c.fillStyle="#101216";c.save();c.translate(18,8);c.rotate(0.28);c.fillRect(-6,0,13,38);c.restore();
  c.save();c.translate(-8,7);c.rotate(0.35);c.fillRect(-6,0,12,30);c.restore();
  c.fillStyle="#0a0c0f";c.fillRect(118,-16,6,14);c.fillRect(-2,-14,20,7);
  if(G.partnerFlash>0){c.fillStyle="rgba(255,211,77,.9)";c.beginPath();c.arc(142,-2,24,0,7);c.fill();
    c.fillStyle="#fff6c0";c.beginPath();c.arc(142,-2,9,0,7);c.fill();}
  c.restore();
  c.fillStyle="#f5d76e";c.font="bold 17px Tahoma,sans-serif";c.textAlign="center";
  c.fillText(COMPANION_NAME_FA,-4,-104);
  c.restore();
  /* same-face photo thumb + short encouragement, top corner */
  if(!S.compImg){S.compImg=new Image();S.compImg.src=companionImgSrc();}
  if(S.compImg.complete&&S.compImg.naturalWidth){
    c.save();c.beginPath();c.arc(w-42,54,30,0,7);c.clip();
    c.drawImage(S.compImg,w-72,24,60,60);c.restore();
    c.strokeStyle="#c9a227";c.lineWidth=3;c.beginPath();c.arc(w-42,54,30,0,7);c.stroke();
  }
  var line=companionLine("range",S.comp?S.comp.line:0);
  c.fillStyle="rgba(8,12,18,.78)";c.fillRect(Math.max(8,w-330),88,Math.min(322,w-16),34);
  c.strokeStyle="rgba(201,162,39,.8)";c.strokeRect(Math.max(8,w-330),88,Math.min(322,w-16),34);
  c.fillStyle="#fff";c.font="bold 12.5px Tahoma,sans-serif";c.textAlign="right";
  c.fillText(line.fa,w-18,109);
}
function drawRange(ts){
  if(!S||!S.range)return;
  var G=S.range,box=S.ov.querySelector(".t3d-range"),cv=box.querySelector("canvas"),c=cv.getContext("2d");
  var dt=G.last?Math.min(0.05,(ts-G.last)/1000):0.016;G.last=ts;
  G.time-=dt;G.cool-=dt;G.flash-=dt;G.back=Math.max(0,G.back-dt*7);G.slide=Math.max(0,G.slide-dt*9);
  if(G.rel>0){G.rel-=dt;if(G.rel<=0)G.ammo=RANGE_GUNS[S.rangeSave.gun].cap;}
  var w=cv.clientWidth||innerWidth,H=cv.clientHeight||innerHeight;
  if(cv.width!==w||cv.height!==H){cv.width=w;cv.height=H;}
  G.w=w;G.H=H;
  if(!G.aimSet){G.ax=G.q.x*w;G.ay=G.q.y*H;G.hx=G.ax;G.hy=G.ay;G.aimSet=true;}
  var g=RANGE_GUNS[S.rangeSave.gun];
  if(G.hold&&g.auto)rangeFire();
  /* exact aim: crosshair never drifts; the hand/weapon smoothly follow it */
  G.ax=Math.max(8,Math.min(w-8,G.ax));G.ay=Math.max(8,Math.min(H*0.86,G.ay));
  var follow=Math.min(1,dt*16);
  G.hx+=(G.ax-G.hx)*follow;G.hy+=(G.ay-G.hy)*follow;
  G.swingV+=(-G.swing*22-G.swingV*3.2)*dt;G.swing+=G.swingV*dt;
  var q=G.q;q.x+=q.v*dt;
  if(q.x<0.15||q.x>0.85){q.v*=-1;q.x=Math.max(0.15,Math.min(0.85,q.x));}
  G.partnerT-=dt;G.partnerFlash-=dt;
  if(G.partnerT<=0&&G.time>1){
    G.partnerT=2.3;G.partnerShots++;G.partnerFlash=0.09;
    var ptx=q.x*w,pty=q.y*H,phit=Math.random()<0.78;
    var pix=ptx+(phit?(Math.random()-0.5)*34:(Math.random()-0.5)*120);
    var piy=pty+(phit?(Math.random()-0.5)*34:(Math.random()-0.5)*90);
    var ppts=rangeHitPoints(Math.hypot(pix-ptx,piy-pty));
    if(ppts){G.partnerHits++;G.partnerScore+=ppts;q.holes.push([pix-ptx,piy-pty]);}
    G.partnerTracer={x1:w*0.70,y1:H*0.55,x2:pix,y2:piy,t:0.16};
    rangeSound("shot",0);
  }
  var z=G.ads?g.zoom:1,cx=w/2,cy=H*0.45;
  c.save();
  if(G.ads){c.translate(cx,cy);c.scale(z,z);c.translate(-G.ax,-G.ay);}
  var sky=c.createLinearGradient(0,-H,0,H*0.55);sky.addColorStop(0,"#0c0f14");sky.addColorStop(1,"#1a2027");
  c.fillStyle=sky;c.fillRect(-w,-H,w*3,H*1.55);                    /* indoor black-gold range */
  c.fillStyle="rgba(201,162,39,.55)";for(var gi=0;gi<5;gi++)c.fillRect(-w,H*(0.08+gi*0.1),w*3,2);
  c.fillStyle="#14181e";for(var pi2=0;pi2<6;pi2++)c.fillRect(w*(pi2*0.2-0.05),-H*0.2,w*0.09,H*0.75);
  c.fillStyle="#232a32";c.fillRect(-w,H*0.55,w*3,H);
  c.fillStyle="#c9a227";for(var i=0;i<6;i++)c.fillRect(-w,H*0.58+i*i*13,w*3,2);
  c.strokeStyle="rgba(255,255,255,.35)";c.lineWidth=2;
  for(var lane=0;lane<5;lane++){c.beginPath();c.moveTo(w*(0.1+lane*0.2),H*0.55);c.lineTo(w*(0.02+lane*0.24),H);c.stroke();}
  var tx=q.x*w+Math.sin(G.swing)*14,ty=q.y*H+Math.abs(Math.sin(G.swing))*5;
  c.fillStyle="#4a3a2a";c.fillRect(tx-4,ty,8,H*0.62-ty);
  [[ "#f4f1e8",38],["#1d1d1d",29],["#f4f1e8",20],["#c0392b",8]].forEach(function(r){
    c.fillStyle=r[0];c.beginPath();c.arc(tx,ty,r[1],0,7);c.fill();});
  q.holes.forEach(function(h){ /* torn paper hole exactly where the shot hit */
    c.fillStyle="#fff8ea";c.beginPath();c.arc(tx+h[0],ty+h[1],5,0,7);c.fill();
    c.fillStyle="#0a0a0a";c.beginPath();c.arc(tx+h[0],ty+h[1],3,0,7);c.fill();});
  c.restore();
  var sx=G.ads?cx:G.ax,sy=G.ads?cy:G.ay;
  if(G.partnerTracer&&(G.partnerTracer.t-=dt)>0&&!G.ads){
    c.strokeStyle="rgba(160,225,255,.9)";c.lineWidth=2;
    c.beginPath();c.moveTo(G.partnerTracer.x1,G.partnerTracer.y1);
    c.lineTo(G.partnerTracer.x2,G.partnerTracer.y2);c.stroke();}
  if(G.tracer&&(G.tracer.t-=dt)>0&&!G.ads){
    c.strokeStyle="rgba(255,220,130,.85)";c.lineWidth=2;
    c.beginPath();c.moveTo(G.tracer.x1,G.tracer.y1);c.lineTo(G.tracer.x2,G.tracer.y2);c.stroke();}
  if(!G.ads){
    drawRangeCompanion(c,G,w,H);
    drawRangeOfficer(c,G,w,H);
    drawRangeGun(c,G,w,H);
    c.strokeStyle="#fff";c.lineWidth=2;c.beginPath();c.arc(sx,sy,9,0,7);
    c.moveTo(sx-18,sy);c.lineTo(sx-5,sy);c.moveTo(sx+5,sy);c.lineTo(sx+18,sy);
    c.moveTo(sx,sy-18);c.lineTo(sx,sy-5);c.moveTo(sx,sy+5);c.lineTo(sx,sy+18);c.stroke();
    c.fillStyle="#ffd34d";c.beginPath();c.arc(sx,sy,2.2,0,7);c.fill(); /* exact shot point */
  }else if(S.rangeSave.gun===2){
    var r=w*0.44;c.fillStyle="#000";c.beginPath();c.rect(0,0,w,H);c.arc(cx,cy,r,0,7,true);c.fill();
    c.fillRect(cx-r,cy-1,r*2,2);c.fillRect(cx-1,cy-r,2,r*2);
    c.fillStyle="#e11";c.beginPath();c.arc(cx,cy,3,0,7);c.fill();
  }else{
    var yy=cy+G.back*12;c.fillStyle="#111";c.fillRect(cx-4,yy,8,44);
    c.fillStyle="#ff8a00";c.beginPath();c.arc(cx,yy+3,3,0,7);c.fill();
    c.fillStyle="#1b1e22";c.fillRect(cx-48,yy+38,37,25);c.fillRect(cx+11,yy+38,37,25);
    if(G.flash>0){c.fillStyle="rgba(255,211,77,.65)";c.beginPath();c.arc(cx,yy-6,28,0,7);c.fill();}
  }
  G.smoke=G.smoke.filter(function(p){return (p.t-=dt)>0;});
  G.smoke.forEach(function(p){p.x+=p.vx*dt;p.y+=p.vy*dt;p.r+=dt*16;
    c.fillStyle="rgba(200,205,215,"+Math.max(0,p.t*0.32)+")";
    c.beginPath();c.arc(p.x,p.y,p.r,0,7);c.fill();});
  G.fx=G.fx.filter(function(p){return (p.t-=dt)>0;});
  G.fx.forEach(function(p){p.vy+=900*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;
    if(p.rot!==undefined)p.rot+=p.vr*dt;
    if(p.shell&&p.y>H-12&&p.vy>0){p.y=H-12;p.vy*=-0.42;p.vx*=0.55;p.vr*=0.5;}
    c.save();c.translate(p.x,p.y);if(p.rot!==undefined)c.rotate(p.rot);
    c.fillStyle=p.c;
    if(p.shell){c.fillRect(-p.s/2,-3,p.s,6);c.fillStyle="#8a5a1d";c.fillRect(-p.s/2,-3,3,6);}
    else c.fillRect(-p.s/2,-p.s/2,p.mag?p.s:p.s,p.mag?44:p.s);
    c.restore();});
  if(G.pop&&(G.pop.t-=dt)>0){c.fillStyle="#fff";c.font="bold 19px Tahoma,sans-serif";c.textAlign="center";
    c.fillText(G.pop.s,sx,sy-42-(0.8-G.pop.t)*30);}
  for(var a=0;a<g.cap;a++){c.fillStyle=a<G.ammo?"#e8a317":"rgba(0,0,0,.4)";
    c.fillRect(10+(a%15)*9,10+Math.floor(a/15)*20,6,15);}
  box.querySelector(".t3d-range-info").textContent=
    g.fa+" · زمان "+Math.ceil(Math.max(0,G.time))+" · امتیاز "+G.score+" · اصابت "+G.hits+"/"+G.shots+
    " · همراه: اصابت "+G.partnerHits+"/"+G.partnerShots+" · امتیاز "+G.partnerScore+" · تیر "+G.ammo+"/"+g.cap+" · خشاب یدک "+G.mags+(G.rel>0?" · تعویض خشاب…":"")+
    " · Zeit "+Math.ceil(Math.max(0,G.time))+" · Punkte "+G.score+" · Reserve "+G.mags;
  if(G.time<=0){endRange();return;}
  G.raf=requestAnimationFrame(drawRange);
}
/* ---------- v107 cinematic: 24s officer enters, equips, shoots ---------- */
var CINEMA_CUES=[
 {t:0.15,kind:"door"},{t:0.6,kind:"step"},{t:1.15,kind:"step"},{t:1.7,kind:"step"},{t:2.25,kind:"step"},
 {t:3.8,kind:"equip"},{t:4.7,kind:"equip"},{t:5.5,kind:"equip"},
 {t:7.0,kind:"equip"},{t:7.9,kind:"magin"},{t:8.6,kind:"rack"},
 {t:16.6,kind:"magout"},{t:17.9,kind:"magin"},{t:18.6,kind:"rack"},
 {t:22.4,kind:"equip"},{t:23.2,kind:"equip"}];
function startCinema(){
  if(!S||S.cinema||S.range)return;
  rangeAudio();
  S.ov.querySelector(".t3d-armory").hidden=true;
  var box=S.ov.querySelector(".t3d-cinema");box.hidden=false;S.uiOpen=true;
  S.cinema={t0:performance.now(),raf:0,last:0,fired:{},cued:{},fx:[],smoke:[],holes:[],
    flash:0,back:0,slide:0,phaseId:"",rewarded:false,gun:S.rangeSave.gun};
  var skip=box.querySelector(".t3d-cinema-skip");
  if(!skip.dataset.bound){skip.dataset.bound="1";
    skip.addEventListener("click",function(){finishCinema(true);});}
  S.cinema.raf=requestAnimationFrame(drawCinema);
}
function cinemaShot(c,w,H,tx,ty){
  var C=S.cinema;C.flash=0.075;C.back=1;C.slide=1;rangeSound("shot",C.gun);
  var hx=tx+(Math.random()-0.5)*26,hy=ty+(Math.random()-0.5)*26;
  C.holes.push([hx-tx,hy-ty]);
  setTimeout(function(){rangeSound("hit",C.gun);},90);
  for(var i=0;i<8;i++)C.fx.push({x:hx,y:hy,vx:(Math.random()-0.5)*300,vy:(Math.random()-0.7)*300,t:0.4,c:"#ffd34d",s:3});
  for(var m=0;m<4;m++)C.smoke.push({x:w*0.52,y:H*0.42,vx:40+(Math.random()-0.5)*26,vy:-36-Math.random()*22,t:0.85,r:5+Math.random()*6});
  if(C.gun!==2)C.fx.push({x:w*0.44,y:H*0.40,vx:170+Math.random()*110,vy:-320-Math.random()*90,
    t:1.5,c:"#d9a441",s:10,shell:true,rot:Math.random()*6,vr:16+Math.random()*14});
}
function drawCinema(ts){
  if(!S||!S.cinema)return;
  var C=S.cinema,box=S.ov.querySelector(".t3d-cinema"),cv=box.querySelector("canvas"),c=cv.getContext("2d");
  var dt=C.last?Math.min(0.05,(ts-C.last)/1000):0.016;C.last=ts;
  var t=(ts-C.t0)/1000;
  if(t>=CINEMA_DURATION){finishCinema(false);return;}
  var w=cv.clientWidth||innerWidth,H=cv.clientHeight||innerHeight;
  if(cv.width!==w||cv.height!==H){cv.width=w;cv.height=H;}
  C.flash-=dt;C.back=Math.max(0,C.back-dt*7);C.slide=Math.max(0,C.slide-dt*9);
  var phase=cinemaPhase(t);
  if(phase.id!==C.phaseId){C.phaseId=phase.id;
    box.querySelector(".t3d-cinema-cap").innerHTML=
      "<b>"+phase.fa+"</b><span dir=\"ltr\">"+phase.de+"</span>";}
  box.querySelector(".t3d-cinema-bar i").style.width=(t/CINEMA_DURATION*100)+"%";
  var tx=w*0.74,ty=H*0.36;
  CINEMA_CUES.forEach(function(cue,i){
    if(t>=cue.t&&!C.cued[i]){C.cued[i]=1;
      if(cue.kind==="door")doorSound(true);
      else if(cue.kind==="step")footstepSound(false,i%2===0);
      else rangeSound(cue.kind,C.gun);}});
  CINEMA_SHOTS.forEach(function(st,i){
    if(t>=st&&!C.fired[i]){C.fired[i]=1;cinemaShot(c,w,H,tx,ty);}});
  /* indoor range backdrop: lanes, lights, target paper */
  var bg=c.createLinearGradient(0,0,0,H);bg.addColorStop(0,"#0b0f14");bg.addColorStop(0.6,"#18202a");bg.addColorStop(1,"#232a32");
  c.fillStyle=bg;c.fillRect(0,0,w,H);
  c.fillStyle="rgba(255,240,200,.9)";
  for(var li=0;li<4;li++)c.fillRect(w*(0.12+li*0.24),H*0.06,w*0.13,7);
  c.fillStyle="rgba(201,162,39,.6)";for(var gi=0;gi<4;gi++)c.fillRect(0,H*(0.16+gi*0.13),w,2);
  c.strokeStyle="rgba(255,255,255,.3)";c.lineWidth=2;
  for(var lane=0;lane<5;lane++){c.beginPath();c.moveTo(w*(0.08+lane*0.22),H*0.62);c.lineTo(w*(0.0+lane*0.26),H);c.stroke();}
  c.fillStyle="#10151c";c.fillRect(w*0.03,H*0.2,w*0.13,H*0.46);       /* entry door */
  c.strokeStyle="#c9a227";c.strokeRect(w*0.03,H*0.2,w*0.13,H*0.46);
  var doorOpen=t<3?Math.min(1,t/1.2):Math.max(0,1-(t-3)/0.8);
  c.fillStyle="#1d2733";c.fillRect(w*0.03,H*0.2,w*0.13*(1-doorOpen*0.85),H*0.46);
  c.fillStyle="#141a21";c.fillRect(w*0.3,H*0.62,w*0.3,H*0.05);        /* bench/table */
  c.fillStyle="#0d1116";c.fillRect(w*0.32,H*0.67,10,H*0.2);c.fillRect(w*0.56,H*0.67,10,H*0.2);
  c.fillStyle="#4a3a2a";c.fillRect(tx-4,ty,8,H*0.66-ty);
  [["#f4f1e8",46],["#1d1d1d",35],["#f4f1e8",24],["#c0392b",10]].forEach(function(r){
    c.fillStyle=r[0];c.beginPath();c.arc(tx,ty,r[1],0,7);c.fill();});
  C.holes.forEach(function(h){c.fillStyle="#0a0a0a";c.beginPath();c.arc(tx+h[0],ty+h[1],3.4,0,7);c.fill();});
  c.fillStyle="#f5d76e";c.font="bold 15px Tahoma,sans-serif";c.textAlign="center";
  c.fillText("میدان تیر · Schießstand · LANE 03",w/2,H*0.13);
  /* companion: enters beside the officer, equips headset, stays at his
     side through aiming/reload and salutes with him at the end */
  (function drawCinemaCompanion(){
    var ep=Math.min(1,t/3),cx2=w*(0.10+0.24*ep)-Math.min(w,H)*0.16,cy2=H*0.66;
    var cs=Math.min(w,H)/470,walk2=t<3?Math.sin(t*7+0.6)*22:0;
    c.save();c.translate(cx2,cy2);c.scale(cs,cs);
    c.strokeStyle="#0b0d10";c.lineCap="round";c.lineWidth=27;
    c.beginPath();c.moveTo(-10,56);c.lineTo(-14+walk2,178);c.stroke();
    c.beginPath();c.moveTo(12,56);c.lineTo(16-walk2,178);c.stroke();
    c.fillStyle="#0a0c0f";c.fillRect(-32+walk2,174,48,14);c.fillRect(0-walk2,174,48,14);
    c.fillStyle="#11100f";c.fillRect(20,-112,32,196);c.beginPath();c.arc(36,84,22,0,7);c.fill(); /* ponytail */
    c.fillStyle="#0b0d10";c.beginPath();
    c.moveTo(-42,66);c.lineTo(-46,-34);c.quadraticCurveTo(-46,-66,-12,-74);
    c.lineTo(26,-70);c.quadraticCurveTo(48,-58,44,-6);c.lineTo(38,66);c.closePath();c.fill();
    if(t>=4.7){c.fillStyle="#171d24";c.fillRect(-36,-30,74,84);
      c.fillStyle="#05070a";[-8,14,36].forEach(function(yy){c.fillRect(-36,yy,74,6);});
      c.fillStyle="#c9a227";c.fillRect(-36,-34,74,3);
      [["#0a0a0a","#dd0000","#ffcc00"],["#239f40","#ffffff","#da0000"]].forEach(function(f,fi){
        c.fillStyle=f[0];c.fillRect(26,-60+fi*24,23,5);c.fillStyle=f[1];c.fillRect(26,-55+fi*24,23,5);
        c.fillStyle=f[2];c.fillRect(26,-50+fi*24,23,5);});}
    c.fillStyle="#e0ac7e";c.beginPath();c.arc(5,-104,28,0,7);c.fill();
    c.fillStyle="#11100f";c.beginPath();c.arc(-1,-118,28,Math.PI*0.92,Math.PI*1.98);c.fill();
    c.fillRect(-30,-112,14,104);
    if(t>=3.8){c.fillStyle="#0a0c0f";c.beginPath();c.arc(-6,-106,17,0,7);c.fill();
      c.strokeStyle="#0a0c0f";c.lineWidth=7;c.beginPath();c.arc(3,-108,33,Math.PI*1.05,Math.PI*1.9);c.stroke();
      c.fillStyle="#c9a227";c.beginPath();c.arc(-6,-106,4.5,0,7);c.fill();}
    var salute2=t>=22.4;
    var hand2=salute2?{x:40,y:-128}:{x:46,y:36+walk2*0.4};
    c.strokeStyle="#0b0d10";c.lineWidth=24;
    c.beginPath();c.moveTo(30,-48);c.lineTo((30+hand2.x)/2+7,(-48+hand2.y)/2+26);c.stroke();
    c.lineWidth=20;c.beginPath();c.moveTo((30+hand2.x)/2+7,(-48+hand2.y)/2+26);c.lineTo(hand2.x,hand2.y);c.stroke();
    c.fillStyle="#0a0c0f";c.beginPath();c.arc(hand2.x,hand2.y,14,0,7);c.fill();
    c.fillStyle="#f5d76e";c.font="bold 16px Tahoma,sans-serif";c.textAlign="center";
    c.fillText(COMPANION_NAME_FA,0,-146);
    c.restore();
  })();
  /* officer: enters, equips, loads, aims, shoots, reloads, salutes */
  var enterP=Math.min(1,t/3),ox=w*(0.10+0.24*enterP),oy=H*0.66;
  var walking=t<3,legSwing=walking?Math.sin(t*7)*26:0;
  var s=Math.min(w,H)/430;
  c.save();c.translate(ox,oy);c.scale(s,s);
  c.strokeStyle="#0b0d10";c.lineCap="round";c.lineWidth=30;
  c.beginPath();c.moveTo(-12,60);c.lineTo(-16+legSwing,190);c.stroke();   /* legs */
  c.beginPath();c.moveTo(14,60);c.lineTo(18-legSwing,190);c.stroke();
  c.fillStyle="#0a0c0f";c.fillRect(-34+legSwing,186,52,15);c.fillRect(2-legSwing,186,52,15); /* boots */
  c.fillStyle="#0b0d10";c.beginPath();                                     /* torso */
  c.moveTo(-48,72);c.lineTo(-52,-38);c.quadraticCurveTo(-52,-72,-14,-80);
  c.lineTo(30,-76);c.quadraticCurveTo(54,-64,50,-8);c.lineTo(44,72);c.closePath();c.fill();
  if(t>=4.7){c.fillStyle="#171d24";c.fillRect(-42,-34,84,92);              /* vest on */
    c.fillStyle="#05070a";[ -12,12,36].forEach(function(yy){c.fillRect(-42,yy,84,7);});
    c.fillStyle="#c9a227";c.fillRect(-42,-38,84,3);
    [["#0a0a0a","#dd0000","#ffcc00"],["#239f40","#ffffff","#da0000"]].forEach(function(f,fi){
      c.fillStyle=f[0];c.fillRect(30,-66+fi*26,26,6);c.fillStyle=f[1];c.fillRect(30,-60+fi*26,26,6);
      c.fillStyle=f[2];c.fillRect(30,-54+fi*26,26,6);});}
  c.fillStyle="#c98e64";c.beginPath();c.arc(6,-112,30,0,7);c.fill();       /* head */
  c.fillStyle="#17120e";c.beginPath();c.arc(0,-126,30,Math.PI*0.95,Math.PI*1.98);c.fill();
  c.fillStyle="#241a12";c.beginPath();c.arc(18,-92,18,0,Math.PI);c.fill();  /* beard */
  if(t>=3.8){c.fillStyle="#0a0c0f";c.beginPath();c.arc(-6,-114,18,0,7);c.fill(); /* headset */
    c.strokeStyle="#0a0c0f";c.lineWidth=8;c.beginPath();c.arc(4,-116,35,Math.PI*1.05,Math.PI*1.9);c.stroke();
    c.fillStyle="#c9a227";c.beginPath();c.arc(-6,-114,5,0,7);c.fill();}
  var aiming=(t>=9&&t<16)||(t>=19&&t<22);
  var raising=t>=9&&t<12?(t-9)/3:1;
  var salute=t>=22.4;
  var shoulder={x:34,y:-52};
  var hand;
  if(salute)hand={x:44,y:-138};
  else if(aiming)hand={x:34+120*raising,y:-52-26*raising+C.back*8};
  else if(t>=6)hand={x:96,y:6};                                            /* holding, lowered */
  else hand={x:52,y:44+legSwing*0.5};                                      /* walking swing */
  c.strokeStyle="#0b0d10";c.lineWidth=27;
  c.beginPath();c.moveTo(shoulder.x,shoulder.y);
  c.lineTo((shoulder.x+hand.x)/2+8,(shoulder.y+hand.y)/2+30);c.stroke();
  c.lineWidth=22;c.beginPath();
  c.moveTo((shoulder.x+hand.x)/2+8,(shoulder.y+hand.y)/2+30);c.lineTo(hand.x,hand.y);c.stroke();
  c.fillStyle="#0a0c0f";c.beginPath();c.arc(hand.x,hand.y,16,0,7);c.fill(); /* glove */
  if(t>=7&&!salute){ /* weapon in hand, barrel toward the target when aiming */
    var gunAng=aiming?Math.atan2((ty-oy)/s-hand.y,(tx-ox)/s-hand.x)-C.back*0.06:0.5;
    var relArc=(t>=16&&t<19)?Math.sin(Math.PI*(t-16)/3):0;
    c.save();c.translate(hand.x,hand.y);c.rotate(gunAng+relArc*0.4);
    var LL=C.gun===0?118:196;
    c.fillStyle="#22262c";c.fillRect(0,-13,LL,17);
    c.fillStyle="#4a515a";c.fillRect(0,-17,LL*0.82,8);
    if(C.gun!==0){c.fillStyle="#8a5a30";c.fillRect(LL*0.45,-10,LL*0.3,15);
      c.fillStyle="#15181c";c.beginPath();
      var md=relArc*54;c.moveTo(LL*0.3,4+md);c.lineTo(LL*0.44,4+md);c.lineTo(LL*0.52,58+md);c.lineTo(LL*0.42,62+md);c.closePath();c.fill();}
    else{c.fillStyle="#15181c";c.fillRect(6,4,26,44+relArc*40);}
    c.fillStyle="#111";c.fillRect(LL-10,-22,6,9);
    c.restore();
    if(C.flash>0){var mx=ox+(hand.x+Math.cos(gunAng)*LL)*s,my=oy+(hand.y+Math.sin(gunAng)*LL)*s;
      c.save();c.setTransform(1,0,0,1,0,0);
      var grd=c.createRadialGradient(mx,my,2,mx,my,58);
      grd.addColorStop(0,"rgba(255,246,192,.95)");grd.addColorStop(0.4,"rgba(255,179,26,.75)");grd.addColorStop(1,"rgba(255,120,0,0)");
      c.fillStyle=grd;c.beginPath();c.arc(mx,my,58,0,7);c.fill();
      c.fillStyle="#ffb31a";c.beginPath();
      for(var sp=0;sp<8;sp++){var sa=gunAng+sp*Math.PI/4,rr=sp%2?18:48;
        var px=mx+Math.cos(sa)*rr,py=my+Math.sin(sa)*rr;
        if(sp===0)c.moveTo(px,py);else c.lineTo(px,py);}
      c.closePath();c.fill();c.restore();}
  }
  c.restore();
  C.smoke=C.smoke.filter(function(p){return (p.t-=dt)>0;});
  C.smoke.forEach(function(p){p.x+=p.vx*dt;p.y+=p.vy*dt;p.r+=dt*16;
    c.fillStyle="rgba(200,205,215,"+Math.max(0,p.t*0.32)+")";
    c.beginPath();c.arc(p.x,p.y,p.r,0,7);c.fill();});
  C.fx=C.fx.filter(function(p){return (p.t-=dt)>0;});
  C.fx.forEach(function(p){p.vy+=900*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;
    if(p.rot!==undefined)p.rot+=p.vr*dt;
    if(p.shell&&p.y>H-12&&p.vy>0){p.y=H-12;p.vy*=-0.42;p.vx*=0.55;p.vr*=0.5;}
    c.save();c.translate(p.x,p.y);if(p.rot!==undefined)c.rotate(p.rot);
    c.fillStyle=p.c;
    if(p.shell){c.fillRect(-p.s/2,-3,p.s,6);c.fillStyle="#8a5a1d";c.fillRect(-p.s/2,-3,3,6);}
    else c.fillRect(-p.s/2,-p.s/2,p.s,p.s);
    c.restore();});
  if(t>=22){c.fillStyle="#f5d76e";c.font="bold 22px Tahoma,sans-serif";c.textAlign="center";
    c.fillText("⭐ تمرین تمام شد · Training beendet ⭐",w/2,H*0.2);}
  C.raf=requestAnimationFrame(drawCinema);
}
function finishCinema(skipped){
  if(!S||!S.cinema)return;
  var C=S.cinema;cancelAnimationFrame(C.raf);S.cinema=null;
  S.ov.querySelector(".t3d-cinema").hidden=true;
  var reward=C.rewarded?{xp:0,euro:0,msg:""}:
    claimWorldReward("range-cinema",CINEMA_REWARD.xp,CINEMA_REWARD.euro,"verhalten",
      "فیلم تمرین میدان تیر","Schießstand-Trainingsfilm");
  refreshHudStats();
  openArmory((skipped?"فیلم رد شد":"فیلم ۲۴ ثانیه‌ای تمام شد")+
    " · ورود، مجهز شدن، تعویض خشاب و تیراندازی مأمور"+reward.msg+
    "<br><span dir=\"ltr\">"+(skipped?"Film übersprungen":"24-Sekunden-Film beendet")+
    " · Eintritt, Ausrüstung, Nachladen und Schießen</span>");
}
function endRange(){
  if(!S||!S.range)return;
  var G=S.range;cancelAnimationFrame(G.raf);S.range=null;
  S.ov.querySelector(".t3d-range").hidden=true;
  var reward=Math.min(rangeReward(G.score),Math.max(0,3000-S.rewards.rangeEuroToday));
  S.rewards.rangeEuroToday+=reward;saveRewards();
  var rangeXp=claimWorldReward("range-training",5,0,"verhalten","تمرین میدان تیر اختیاری","Optionales Schießstand-Training");
  if(G.score>S.rangeSave.best)S.rangeSave.best=G.score;
  saveRangeSave();
  if(reward)walletEarn(reward,"جایزه میدان تیر اختیاری","Optionaler Schießstand-Bonus");
  refreshHudStats();
  openArmory("تمرین تمام شد · امتیاز "+G.score+" · اصابت "+G.hits+"/"+G.shots+
    " · جایزه پول بازی +"+walletFmt(reward)+(rangeXp.xp?" · +"+rangeXp.xp+" XP (روزی یک بار)":"")+
    "<br><span dir=\"ltr\">Training beendet · Punkte "+G.score+" · Treffer "+G.hits+"/"+G.shots+
    " · Spielgeld +"+walletFmt(reward)+(rangeXp.xp?" · +"+rangeXp.xp+" XP (1×/Tag)":"")+"</span>");
}
function homeHtml(){
  return '<button class="act home-mission-main" onclick="openThree3D()">🎮 دنیای سه‌بعدی v131 · شهر طلا · Goldstadt · مرد و زن همیشه با هم · آموزش Fachkraft با شهروندان · پلیس RP و ستاره تعقیب · 3D-Welt · Third-Person</button>'+companionHtml();
}
window.Three3D={open:open,close:close,homeHtml:homeHtml,stepPhysics:stepPhysics,recoverPlayer:recoverPlayer,nearestInteract:nearestInteract,RANGE_GUNS:RANGE_GUNS,rangeHitPoints:rangeHitPoints,rangeReward:rangeReward,exactAim:exactAim,CINEMA_DURATION:CINEMA_DURATION,cinemaPhase:cinemaPhase,startCinema:startCinema,openArmory:openArmory,companionHtml:companionHtml,companionTalk:companionTalk,companionStep:companionStep,companionLine:companionLine,COMPANION_KEY:COMPANION_KEY};
window.openThree3D=open;
})();

