/* IHK Security Life Sim v105 — Three.js third-person prototype.
   Playable officer, apartment + city street, PUBG-style touch controls.
   Three.js loads lazily from CDN; if offline / no WebGL, a playable 2D
   fallback with the same controls runs instead. Original code/assets only. */
(function(){
"use strict";
var AVATAR_KEY="ihk-3d-avatar-v75";var PROGRESS_KEY="ihk-3d-progress-v75";
var DEFAULT_AVATAR={hair:"short",hairColor:"#17120e",beard:true,beardColor:"#241a12",skin:"#c98e64",uniform:"#2f4d7d",vest:"#243d66",height:1};
/* v105 security officer + partner, same big scale/proportions as the
   uploaded reference (1000306774): oversized egg head with blue band,
   slate-blue uniform, gold epaulettes/cuffs/buckle, chest pockets + tie,
   big pale C-hands, segmented shin guards, big rounded blue shoes. */
var SECURITY103={scale:1.45,headScale:1.85,blue:0x2f4d7d,darkBlue:0x243d66,gold:0xd9a441,paleHand:0xf3e3d3,partnerSameScale:true};
var HAIR_STYLES=["short","buzz","mohawk","bald"];
var SKINS=["#f2c9a4","#e0ac7e","#c98e64","#a06a42","#6f4527"];
var UNIFORMS=["#2f4d7d","#243d66","#37598c","#1f3557","#2b4a73"]; /* v105 blue uniform shades */
var VESTS=["#243d66","#2f4d7d","#1f3557","#37598c"];
var PARKED_POLICE=[{x:58.5,z:-3.4,heading:Math.PI/2},{x:73.5,z:5.6,heading:-Math.PI/2}]; /* v105 stealable blue police cars in the street */
var INTERACTS=[
 {id:"police-car-0",fa:"ماشین پلیس آبی را با پارتنر بدزد و فرار کن (ستاره تعقیب +۲)",de:"Blaues Polizeiauto mit Partnerin stehlen und fliehen (+2 Sterne)",x:58.5,z:-3.4,r:3.4},
 {id:"police-car-1",fa:"ماشین پلیس آبی را با پارتنر بدزد و فرار کن (ستاره تعقیب +۲)",de:"Blaues Polizeiauto mit Partnerin stehlen und fliehen (+2 Sterne)",x:73.5,z:5.6,r:3.4},
 {id:"bed",fa:"تخت‌خواب · بخواب و انرژی بگیر",de:"Bett · Schlafen, Energie 100%",x:-4.6,z:-3.4,r:1.7,seat:[-4.6,0.62,-3.4],pose:"lie"},
 {id:"desk",fa:"میز کامپیوتر · مطالعه IHK",de:"Schreibtisch · IHK lernen",x:4.4,z:-3.6,r:1.6,seat:[4.4,0.55,-2.7],pose:"sit"},
 {id:"wardrobe",fa:"کمد لباس · تغییر ظاهر و یونیفرم",de:"Kleiderschrank · Aussehen ändern",x:-5.2,z:1.8,r:1.6},
 {id:"fridge",fa:"یخچال · غذا و نوشیدنی، انرژی",de:"Kühlschrank · Essen und Trinken",x:5.2,z:2.2,r:1.6},
 {id:"armory",fa:"اتاق اسلحه داخل خانه · انتخاب اسلحه خریده‌شده، بعد اتاق تیراندازی",de:"Waffenkammer im Haus · gekaufte Waffe wählen, dann Schießraum",x:5.4,z:-0.8,r:1.8},
 {id:"sofa",fa:"مبل · بنشین و استراحت کن",de:"Sofa · Sitzen und ruhen",x:0.4,z:3.4,r:1.7,seat:[0.4,0.55,3.4],pose:"sit"},
 {id:"door",fa:"در خروجی · برو به خیابان شهر",de:"Tür · Auf die Straße gehen",x:0,z:5.6,r:1.7},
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
 {id:"homedoor",fa:"در خانه · برگرد به آپارتمان",de:"Haustür · Zurück zur Wohnung",x:60,z:5.8,r:1.8},
 {id:"academy",fa:"آکادمی آموزشی Fachkraft · با هم وارد کلاس شوید",de:"Fachkraft-Akademie · Zusammen in den Unterricht",x:51.5,z:-4.6,r:2.0},
 {id:"academy-exit",fa:"خروج آکادمی · برگرد به خیابان شهر",de:"Akademie-Ausgang · Zurück auf die Straße",x:106,z:5.6,r:1.8},
 {id:"class-recht",fa:"کلاس Recht · درس و سؤال §32 و §127",de:"Klasse Recht · §32 und §127 lernen",x:101.5,z:-3.4,r:2.0,seat:[101.5,0.55,-1.8],pose:"sit"},
 {id:"class-verhalten",fa:"کلاس Verhalten · تنش‌زدایی و رفتار حرفه‌ای",de:"Klasse Verhalten · Deeskalation",x:106,z:-3.4,r:2.0,seat:[106,0.55,-1.8],pose:"sit"},
 {id:"class-konzept",fa:"کلاس Konzept/WiSo/Kunde · مفهوم امنیت و مشتری",de:"Klasse Konzept/WiSo/Kunde",x:110.5,z:-3.4,r:2.0,seat:[110.5,0.55,-1.8],pose:"sit"},
 {id:"academy-mission",fa:"تابلوی مأموریت آکادمی · مأموریت امروز",de:"Missionsbrett der Akademie",x:106,z:1.8,r:1.9}
];
/* v105 Fachkraft academy: attend class together, officer answers, earns XP/money */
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

/* v105 citizen Fachkraft training: officer + girlfriend together run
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
var BOUNDS={apartment:{minX:-6.2,maxX:6.2,minZ:-4.6,maxZ:5.8},city:{minX:50,maxX:80,minZ:-5.4,maxZ:7.5},academy:{minX:99.8,maxX:112.2,minZ:-4.6,maxZ:5.8},prison:{minX:116.4,maxX:123.6,minZ:-4.6,maxZ:5.8}};
/* Pure movement physics (unit-testable without a browser).
   v105 urgent visibility fix: a corrupt/NaN y, vy, dt, heading or camera
   yaw must never leave the officer below the floor, invisible with only
   a shadow, or stuck in Fallen. Every frame is sanitised, gravity is
   clamped, airborne time is capped and the character auto-recovers to
   the floor (y=0, grounded) whenever anything is impossible. */
var SPAWN={apartment:{x:0,z:1.5,heading:Math.PI},city:{x:60,z:4.6,heading:Math.PI},academy:{x:106,z:4.6,heading:Math.PI},prison:{x:120,z:1.2,heading:Math.PI}};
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
/* v105 exact aim: a tap/click shoots exactly at this point (no spread/drift) */
/* v105 visibility guard: a corrupt/negative stored height must never
   scale-flip the character invisible (only its shadow would remain). */
function safeHeight(h){h=parseFloat(h);return isFinite(h)?Math.max(0.9,Math.min(1.12,h)):1;}
function exactAim(x,y,w,H){return {x:Math.max(0,Math.min(w||0,x||0)),y:Math.max(0,Math.min(H||0,y||0))};}
/* v105 cinematic: 24-second officer sequence (enter, equip, load, aim,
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


/* v105 ROOT-CAUSE FIX (both characters invisible in v85 screenshot):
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
    var d0=5.3; /* v105 close camera: characters fill the phone screen */return {x:p.x-Math.sin(yaw0)*Math.cos(pitch)*d0,
      y:1.7+Math.sin(pitch)*d0,z:p.z-Math.cos(yaw0)*Math.cos(pitch)*d0,
      yaw:yaw0,pitch:pitch,dist:d0};}
  var offs=[0,0.35,-0.35,0.7,-0.7,1.05,-1.05,1.4,-1.4,1.75,-1.75,2.1,-2.1,2.45,-2.45,2.8,-2.8,Math.PI];
  var dists=[3.6,3.2,2.8,2.45];
  for(var di=0;di<dists.length;di++){
    var dist=dists[di],horiz=dist*Math.cos(pitch);
    for(var oi=0;oi<offs.length;oi++){
      var yaw=yaw0+offs[oi];
      var cx=p.x-Math.sin(yaw)*horiz,cz=p.z-Math.cos(yaw)*horiz;
      var cb=BOUNDS[p.zone]||BOUNDS.apartment;if(cx>=cb.minX-0.15&&cx<=cb.maxX+0.15&&cz>=-4.45&&cz<=6.05){
        return {x:cx,y:Math.min(2.75,1.75+Math.sin(pitch)*dist),z:cz,
          yaw:yaw,pitch:pitch,dist:dist,horiz:horiz};}
    }
  }
  var fb=BOUNDS[p.zone]||BOUNDS.apartment;return {x:(fb.minX+fb.maxX)/2,y:2.6,z:6.0,yaw:0,pitch:pitch,dist:4.5,horiz:4.1};
}
/* v105 companion: the officer's partner is always beside him — apartment,
   city, armory and range. Same face/hair/black uniform as the uploaded
   reference photo, worn professionally (closed shirt, trousers, vest).
   Pure follow/sit/dialogue logic, unit-testable without a browser. */
var COMPANION_KEY="ihk-companion-v105";var OLD_COMPANION_KEY="ihk-companion-v104";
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
  var side=p.sitting?0.78:0.88,back=p.sitting?0.05:0.28;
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

/* v105 Wanted RP: misuse of the training weapon or fighting citizens/police
   raises wanted stars. Police AI escalates 2 -> 4 -> 6 -> 8 -> 10 officers
   with patrol cars, armoured cars, automatic training weapons and a police
   helicopter. Escape by breaking line of sight; otherwise arrest, prison
   behind bars for two minutes, or pay a $50 game fine. Pure + testable. */
var WANTED_KEY="ihk-wanted-rp-v105";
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

if(typeof document==="undefined"){if(typeof module!=="undefined")module.exports={stepPhysics:stepPhysics,recoverPlayer:recoverPlayer,SPAWN:SPAWN,nextState:nextState,nearestInteract:nearestInteract,INTERACTS:INTERACTS,BOUNDS:BOUNDS,DEFAULT_AVATAR:DEFAULT_AVATAR,RANGE_GUNS:RANGE_GUNS,rangeHitPoints:rangeHitPoints,rangeReward:rangeReward,exactAim:exactAim,safeHeight:safeHeight,CINEMA_DURATION:CINEMA_DURATION,CINEMA_PHASES:CINEMA_PHASES,CINEMA_SHOTS:CINEMA_SHOTS,CINEMA_REWARD:CINEMA_REWARD,cinemaPhase:cinemaPhase,COMPANION_KEY:COMPANION_KEY,COMPANION_LINES:COMPANION_LINES,companionLine:companionLine,companionTarget:companionTarget,companionStep:companionStep,safeCamera:safeCamera,ACADEMY_CLASSES:ACADEMY_CLASSES,CITIZEN_SCENARIOS:CITIZEN_SCENARIOS,citizenMissionToday:citizenMissionToday,WANTED_KEY:WANTED_KEY,WANTED_FINE:WANTED_FINE,WANTED_PRISON_SECONDS:WANTED_PRISON_SECONDS,WANTED_LEVELS:WANTED_LEVELS,wantedLevel:wantedLevel,createWantedState:createWantedState,sanitizeWanted:sanitizeWanted,wantedOffense:wantedOffense,wantedStep:wantedStep,wantedRelease:wantedRelease,policeRole:policeRole,policeTarget:policeTarget,SECURITY103:SECURITY103,PARKED_POLICE:PARKED_POLICE};return;}

function sanitizeAvatar(av){av=Object.assign({},DEFAULT_AVATAR,av||{});
  /* v105: old blue/green childish colours and mohawk migrate to black tactical */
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
  /* v105 REVERT: v83 autosave restored saved position/camera beside the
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
  S.compBubbleT=6.5;saveCompanion();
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
    if(S.compBubbleT<=0){var b=S.ov.querySelector(".t3d-companion-bubble");
      if(b)b.classList.remove("show");}}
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
function hudStats(){
  var xp=0,euro="500 €",energy=100;
  try{var rs=loadRangeSave();euro=Math.round(rs.money).toLocaleString("de-DE")+" €";energy=rs.energy;xp=loadRewards().xpTotal||0;}catch(e){}
  try{if(window.CourseXP)xp=CourseXP.state().total||0;}catch(e){}
  try{if(window.GameWallet){euro=GameWallet.fmt(GameWallet.balance());energy=GameWallet.energy().energy;}}catch(e){}
  return {xp:xp,euro:euro,energy:energy};
}

var COUPLE_FALLBACK_IMG=window.__COUPLE_FB="data:image/webp;base64,UklGRqoWAABXRUJQVlA4IJ4WAABwbACdASoEAZsAPpVAm0qlo6IhpZEucLASiUAYR4+Fd/IT5vn33fvlB9bXX/I9fO4R8a31XXK0s3dK/1eaNcf1ieIfzK1DoBbi5PdWtuEX2HwQDmRJiAts5z0QYNngLsRxNx4jPt5O9KCf/z8bj25I/oC4lnRuKFH64eYdadCKPqBOyDNjNN4EHubA437g1W6Jbn0tdhWng78SYZegBzZN4s6ifyLuMEIQVI9A9+GbhURvGdleRcpTkRYcs1Z4Mqe1XlxLZAbEbmO+QRCmx7F4/XlsZf26SXUbi16qLk3yFvz9PcbphqWcodpTkd6FBHSlnoovrX2UoQ/Z6TgZknHJiIbaDxj7OTczMbK3nbEVYeyXTCpw9yf78DZTyTcy2PNU3c/bK6uxiTEaauThznPhCfGoqkb3aSE7iF/xulxP7Hl8QeMryZcPhfCOyl3nsf5acc2m9cWMGPS4+kOuMbVK+CABWlfU13puO93WYompbIw1NdcsRO4rTjlBZi2Qpc5d2RdHoYKCVec/8Ns+pcmsdD0Ze3Qit+/7PQShpJ77vYMNeUo9dRsu3F5Thtohdgy7ThnS9YyCEWaS3eXr5VWiXxO68VzkZPJYcKpsb9Rl5H5oJDi1aFW0DFhpyYk1RW4lQ1jUMwQIzLZRMTmPDIm/pHZAuIiKgn6xcW33L7+cDuv1QAFoET47ebwlXjkH1tJc+CKooCnRIIJuvyOphziGpdBczKIhhc8tsx2GGIC/it7j75fN8JR9+jod8duSs6NGoaLU3z8rF9Gr6Gm0OlDlXeuhnicMBK3yx6I6JcnQhytOv+lBWJse7OUAKZ1r0ZpmmGfJmJgGjn1HosFFbfe9mdja4SHpk0Dw1jOEEnnq6kLylghD6OZBzgYPc8+qKjDY3Z1MFwW+kziWZnx9OF64+JYry0eFxtNHBWqzdySfBsZnAxjSuHA5LLUlrNoQbjlGcsLbZPSh/3F9hv7dDhIvR73J+vqFm9s4FNyBAns2XhtWPcO9Vh4y6ZAeofOMpBzzKbGFrUcg86xMLKxU664q0sTgmClb85Y+vGNzIZchFImksMtfty9Ipf9WSu4bU40m6T9F6wb0vEnUTCTkSxFVk2LBHO7CBepl9Xdkz41Zu8fTV32lvIGmhO3XmqIPPG4H2ujjg53tOyuM9GgA+XMlP9uqqk3M8tBFlPP8/nv/uP+f+owx2J+V8nwjf5Zfn+9H2/Y0p8YxefkmsdWPSs8tefvGkPh5+XbV0mNhzblUiVAO+b40frL5EJSK+G7choplyWC4NF9sTzRWWpp9K9EcGbeRan4Sv+26QZUN+gCf1TIhOArCIILfI+AKrFd8idwM6qwt8FspjVfqDzNFDQN550FHAnRILO3wEg995ghXKfBqutj9SiExxY8vXnkkrStjRmarQEr2jrNRNHGuIGQR27l8pZ1h0wtbh23p4Q+yxCnjam1y9aKQVPbd58V894cX81jpRq4ips4VojC6k0oS+d94NsZQDcQ1hK4eJDpe2GY/OzjJH3FUd2xFn+3dLlCW1Z0fndccRs1CvAHVmLtu8eMaIWAvkotdY9c1iZ3/V+Soj2B0TMqFxsWCChttAbd5FAo3k5AfXqRyDr5qN3JwSYQoDZRFjIPcaGqARak6WDPo83OfpXH60vvxEIHimm9vuzoSh1AQCRcCG1voHwwq3ZbDmLBp6aoP/uJR3dIJOKfVPk+CvxoT+DKMDCLd8flBWqtlx3hx8vcanLv3kBIFq6AABctq3sXtIPhuxbEdp4RWzI511ZfzCdcd5Nqu0lraZr0EKnVMus7VkYRWMTncog1famMpcWDpKE211l3m7O8WTz98Tm/Qyrt7+FfpYdspGjblPL+H3FbApZppSjTMd4gxq535m9DcyUk93kmKkms0OK9bjLotE8kJ8lmoI+V0VzXDyc/L2OagNrjfmudcYo2Z2ou7/lnfaIMjRrz2Mte1N/5mCGY1/lg/vwg1a0F4V6nexeqKF5NnwJSAYBRn0nk05q5PfGprkwOyw36yhMHz3EPht8dKnDoK4VYO7XPEIlluXE+lBQuDpV5yv3Ik8xIdqlLKZycsoyMynuTf2u9pnDexB32m05DH/H2lxhu4YrecEcw62YafDfq0x6t7FkoAG96ecKtYwizsT67+aFPQlZK94ra9UTEfDvpMTi57Gt3fAZwKDxzQASuNkpDGE1Bl/lFT4ruLh0YGJQCeYB4y2h/5AlLZrkd2cKS1jx3wp/WeC14A/MHqmyWzKbF/TN9YyChCBc0yL7U0DTyEZCNkqS8vqa0ffrcsL+T4poLlWZcZ/bVZHHUAF7GlmSWFPO4mG3PBwZssCPOakvafUGP5HDrPjx04xfMOzpeHWREWS/4h5YFhv0LcZUOR+qe/upv181mdVZGbkMBDyjgZtUA8AXvGwR+tkbdNTRmVeCgMBcQBU/t9kNjv7dFfy9WK1QquPGIGQIXzZ8o8oqr8BkebAqyA+U0YxLgN0ntffFq4opROWx7l3oVZadYySf6zrSCjKUclRdcCs7wAoBrV8Bdky47YWv+5LEaTgd3Mcu+qO6k9zCqnXdWoXiAFA/Ns0Nxcvc7bP0HQctSig6VJe/EuOVjmdJ5y33AeaRflaXgw9lub7DdmyUEVLjX3KlfOrEyolL2X7m/4TOsuRCTJp0LHgrhIlJqsv/U7owvEc3pUREdCK4Vg7+SKz7QAaGgknG/kLca2E4tRLJ4J//LKskgCoAwVeim9a246LvtuPG/V5XgWV0sKtOI7lpcoKdPOsiRfs/Rez+GOflHl7zHHgOFPSLj8zOSewdCZDw5f4890CEUJLZ+1KstmGk6nb2DwGkRACASu6J+GctqpGLjIC1FA1zaO3mTKYg2Ue/Za+PsdVxTeenag531Z7m8M3sW7bRwo0D+knkHz7guq5k5VxaPgnessr8AEZpv5e5rn8WtaippewOnM0uQqFzRGjaEB3IyX6ssLMIdQDVe4I/wLzQYZfi3l3LMKWh0CM+A6rHh87p8lejRWoSPxK/6omyMyEC3a7Xi0hAq3SmFgt76afLwZQhUX75iJM2FjLrSJlkfo/3Z2AzzKqo9oJRXKsnQmt3CZ8Csl4Cm+CtZ15tJXHdeslCPLLtEAomG+qeoV7NL74mVu6wIdq30b2+jjlCeH3qEH8PI08zXyjfdEPUt5G7Pzp8JPAFX7ewbbv2DyRG8drppCSm0+/royic8IsnJIisJiUzkmcnhXn0jJ29zl6vxHPMPjO4uM+YnO2Vm1BZ2mqY7BornoCu+sq8LycvWuWaTDfqy/tiuzBL7scfK3RfFKITDnLa/jdk9ToLlyXD8zmbC229/D2Tzdt/fYlYcb8pfZdmjxOZNwr1XINwBSw9IU/Kn7Nq03pGqPgaOjI0TRHxYKq7Cj3AuYNszERpOXLXKWXb2RrasA5H5Vuh8eAJZ0qWHN7pibpBQWNlYAv9NLi+0/GtkeDKUwC0mvCC/bVXKdIILYS1oA4NDq/2a/Q68WyQfz5f+bED2hQUtMHSVQaUhImATalBIOtrEuQ83cCSqCOKV6BG3R2w2x1OPcjAGs5IkyfF6hRozPbCM4lefdX2i0RasKh7A1mSeV6v4GZl/vdmv1ZbOBy2aFeN/SKoaG3ua1fKye4hfmcRKoadB9Xgj1qBVbZWvESMVj4wjx8ixYXszhybjoNhP2Bxe/hcuwpmyClVGCRKpOJUMgufaD5OmKTPg+WN7R93xO8QHD4svkueEJgkNvvuzxITzewq9GIf83OzG0bIE5Czj4LLk9o/GVIKks0QLEEmKOLyplVW5Kilwmw58xXrkeGa8nk683zeGG8QHTJWWMfl94CeW+0TYSOzygeTzxYT2L0/AFN+Asf/5rlxIckB4+L3auLuLow69QxyYRWf468DpOZE2LLEDt6Znv2BBo7YfFRmc3aLpF7iBeMBuWtuFiwFB/gllR4v6FyUD/fZCf6wjnMkV55aFeHe/EijDJvgMYPaLM8hN8k6YtMvbt2elJtNU+JTwjpROpxiFngPvI64kEBqCozB4rvNnrSq2FSaHxukliIRWirf35My8fFQa3802Rs4WY2nizjW5/rb0uc+WCSyB+Gx+/YGdu/vmgtvpQ5g9Umcu3ux2wOF0975X9x/EP1m/DimR6CDQN0LavbIShcmtJO6LtfJd4lC/ED3x0DaprRyAxLrhFIKA5jWaDWM+Mpce37K3bfKrnCnkXG9oLaS6jWrous3Y7hG/O2iQrNHSdpN3u97JXQdQClVdWojHOJodiOKUHMx3N5vJNNrvJhzxNnaURg1CAGY1XQFiWWL8KfLmy1B2v/MLD8w2CY3tyheOHDHaGN8NJ0fq/WxEEkwxCH2LjUpaqVAVOt3MN3Bmg42LDkWEg7kQlCtLGi/+qLy81TLtQCY5L8W7kWBE/zJPjyK2yP6zIl3QViGImc9JKWDdbhvh1ShcGIBVjGTdrCgG/im1lUWw45DAqGkjy/4lf1Mxnf3bXEhCgAiGIBB6ECC4lHqwDWCWKztuAvJwKi+U54i31gL7Vm050TW47OKnreLptI5r8dboOOY4Hq2FXuuIpDqrkbb4JEgSJDf2nTAJFqencTmcjIyCp/ht/CSzNamz7A9nyYrbuwLOLTXD6g/neysHDv2INbpOuJVfqvW4wUThz46XLSA40c0Ikagya5D/jNr0oKqEI8r3BWd4AUBJteewPbEvUqAHHlR2naBYbnUdJwHqruLboXop3l9u3oLETOTs2iR7MFN3INV68d8ChxE62huxRliXSIoWBJy7hqKJra6fy+14TU83eCEsIu3ClzCLqPw0E3WkITKjITGQ0YXQEzV0DcxTh75wIONd/+1FykQNM+tEOBHwM+koy+asf3yd/o8pnq56Votglk5mm9W7Ow9MoW0/+f6s65IsBzZtaDPCN42afl8USOz0PDm+jV7tkhqOZbqTSgg1EWsJrkmm/ihEPbluRx/ccVOlvCoWtTnYOdn941bMcuIHfHNZBqiwqKoPp5WFsDHLj+2f/1Rb6cMD05V5CdxeKRLTwo+Eb1hGD8hye9vjLKRAPXJZd2xgqxJUQnY9wEKyFFRNUzYkbEAShcCr2CI2Z5Uy628NYR4uHr82RAJnInDKakGeW76Erd7KwVHNvFNZYwB9a06ZNTvL8n+3il0gz57vtmBfxOH0QCWQoocSWcmi6oV8dYdd63UrgB8xNz2uhfumnpm4+cnb5QxbcfL0wtqisDWW92/7Kb+G+c0MdSABIdSu+kQ4ozLzNzJB4tmTBoN0v2SQSje2A0rPi88fQeZV1cLhQ8FwpdM9Dj8ORM6wiJvI1OmUENc3WFtcW7l5wfJ62J70ruLvSWf9/pRSGt698Uwq84an2Td5oSOmPCB0GZrfapEerhUS8SoyHszokva95jF7WwT326GTkCabhrmN8nt5OAIO/RX+V/Vgqz0v/6r1/kmIunEAgEMCgczaEpHPCOq7fsUDIz/MO2jrxVDf8m15gEIm24vLKM/o37/SyxxDdLgnhoWAOTySZEnTfTlnG7Wom22RyKzFvP+zLmrOxMEq5TugqCIMdhWbCXssd7iFPRZSK2Z5/kXB7h+6I4KaoBxUZFqknFNm87MTVSWKXuJ2y19l9tjupBjJj86m/aGL7dLNHGpG7vSQlKB6a501d+4LhB8H7sFkLoTWbEL61hCfVJfpz6x5Go8snUMiDr1iBnsZZ62oEpqg5Bv4NAy98R9spJ0wu741G8ddFY/4yvcKsbJPNNYeu+iBqwLWRkq8JaACa89XD2LBXWn48/CXI9bXgxcSJu0rX+hK97JGp8s6u7hpjw5mHivogdnz8J2gV/y2FfBbL303Oh55IYLR9iWCq7U7ma+gZVcC/wpWhWwLG2G+QxtyrM+yrS//sfQ6ymSQ/Rt97FAH/aifDK5QrLK2QVRkAOGQDETcE82I646H0twfIxCPZCHEsPYaGWMQceKqIsg4JHvntQIl/UbNX43himS/NSPYosvg9R1QOytuQNioT++VhDC9wKeuWP2kaZ3gbx2NjAltaul83AOkiDaQg4H49vzHyELij5DiQYKzturXpLfmOD/jk060WFIOWDlWlEw7pGQlotLGw7VwT/FX/qKMkJ4+m0gOxoyKuZmOri1FgaNvFyszt/lMpoAii9nDF6ie5qvnnbKEc4ecrPmzD8J9slo0pE5NsuVQgBfTr+FKLz2Kl6LY6/nNLHfJ9UuruOk8Dn34qljDNJs+M70EKlziMbpo9rynsW0XmnVgRCzz2M0Q0/ivpWizIt/mgcjG39bqTTuY4u6F2S/vZxHV8pZqXiLLTeYJHZZ4s205D/GPjsuTMGqgm1i3RyUGcDp7PErkKITN0r+dFXo9lgKtKvYNYk9iNMrigqWHqky4v4rxuWILjGYIopAK1cprBAMhykzCdOjFR8Zqwtr1hZp3+2Y39+gmodWokJiGeBRW434CueEGchfmE1htKfb25G2/dZn8R9mlbxv1uBooynLLQ7e5qgRwcKWTCVQCk0XMQilt2hA4WsDrEOtTC63lR0TXjaKO9HLtSWmEg/+JTI81ZjVHoVdnXdvqJU3BKQ1e4Pvv4gFFQMlq7N+Jkjm2CALj+a4wI3MCt/QBV5EvMXz8lPBfdp3w7t3gdRY7kx01QFzMh09xKTicgKiMR+VPcbmakluRdXJNVIltdzVFaCEYgnlk/pdDUiLaFBBdrQ7FOIcj0aw4BoybR+SCrV5nj/hMw5ZVtNRmH7ShzfScSMAb1zUY4gbnQ+DTxyq/zMi7YQlXelxhAE488bnDR019/wpm8j+aaGVJ5e6W0fSagY4DzPw2MD+1psRglhpJxVJKe1EYXgwUoTzA111MiG7GxTA7cC40PeCxO+Y2TLgCzaLG4dE50pWuAmz2zdgJYn4qNk45PCTo/OClRyDhtmTB+66tAKug/quwJ4o3OSQj18dnaXsZpuvnp31C2Lt3FOet38h9VJZwv9Um3wQu87hK/FoXpaI9V1C/iViHqoAPHMGOkGjUXlQsqdVlYGoUp2XHXp6moGFit8MAJ8UpH4EZ4jqq92siF0uvHVg+PWbNC+G+G2zqYWC3BfCXnizs+ySWdutwcx5OGW05nD0xpdFE4zsNKTltYLmV1dlNf/PK9jt1iadVcQbAnYJMzT/YZ8+1dUuz4zIXEehhvccSzXnQL68zzyCwjSUiYRAuF8udacsY0MzwEz8Bqrfl65w7S444wB7YKFEfu62ZXrar6XtwJkU8NZ09TSDe8xxDpw7vcCdDFkpbdyZD/GEUgRJQGRrcsM2R64n5vgaY+S/rkzl1SirveVLcbBXi4QmkwxdHD0b7I7Tbq8OkLnu+HFVlLHBwt1CQIDAvNuhM4XSK3e9DqPW0mwrI5KawU8+BvBWRhW+sptMNZhqOaq3E7rVqJ78t6tWoT3TACqxX+nCPgRIj8kuUO0kA6DWZCQDAAZia4Y2XDnXa1g6TriEvSV8dZ3IYhdkDNT3w8KXSViJT5X8XijpCQNYgNjhlPG21nCstiFev56I+UeVfI/OxMRzjE+/2fHBVJ180dT9yI9wsdyT7FS+/Aqt0UntcRDYjTbEQDXbpRDs5YEk6BxNXiiM7BGkejgojz2MFfbjvYZQ9nmUTXnbJM5tidIddtEqfroxHtrBv73KRWz+lSMrqbCwV0ptXrVfUmW1VcAvsc7WCdt35lnjzKYrHlrPoj5gamUx+HwTwz4dhZ1h38GAA=";
var S=null; /* session state */
function el(html){var d=document.createElement("div");d.innerHTML=html;return d.firstElementChild;}
function toast(msg){if(!S)return;S.toastEl.textContent=msg;S.toastEl.classList.add("show");clearTimeout(S.toastT);S.toastT=setTimeout(function(){S.toastEl.classList.remove("show");},3400);}

/* ---------- v105 sounds: footsteps + door (WebAudio, original) ---------- */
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

/* ---------- v105 Wanted RP runtime: smart police AI, sirens, prison ---------- */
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
  b.innerHTML="<b>🚨 تحت تعقیب "+wantedStarsText(w.stars)+" · <span dir='ltr'>Gesucht "+w.stars+"/5</span></b>"+
   "<small>"+lv.equipmentFa+"<br><span dir='ltr'>"+lv.equipmentDe+"</span></small>"+
   "<span class='t3d-wanted-bars'><i class='escape' style='width:"+escapePct+"%'></i></span>"+
   "<small>فرار/مخفی شدن "+escapePct+"٪ · Flucht "+escapePct+"% · دستگیری "+catchPct+"٪ · Festnahme "+catchPct+"%</small>";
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

/* v105 steal a parked blue police car with the partner, drive and escape
   through the city; wanted stars increase (+2). Full car controls:
   enter/exit, START/STOP engine, GAS, BRAKE, LEFT, RIGHT, SIREN. */
function refreshCarUi(){
  if(!S||!S.ov)return;
  var panel=S.ov.querySelector(".t3d-car-controls");
  var steal=S.ov.querySelector(".t3d-steal-btn");
  if(panel)panel.hidden=!S.driving;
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
  commitOffense("steal-police-car"); /* wanted +2 stars, police chase starts */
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
}
function misuseWeapon(){
  if(!S||S.wanted.phase==="prison"){toast("در زندان هستی · Du bist im Gefängnis");return;}
  if(S.p.zone!=="city"){toast("اسلحه تمرینی فقط در میدان تیر خانه مجاز است؛ در شهر استفاده اشتباه = پلیس · Trainingswaffe nur am Schießstand");return;}
  if(S.driving){toast("از ماشین پیاده شو · Steig aus");return;}
  S.weaponT=1.25;
  try{rangeSound("shot");}catch(e){}
  commitOffense("weapon");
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
  if(bal)bal.textContent="موجودی پول بازی: "+walletFmt(walletBalance())+" · Spielgeld: "+walletFmt(walletBalance());
}
function enterPrison(){
  if(!S)return;
  stopSiren();stopCarSiren();S.driving=false;S.stolenCar=null;S.engineOn=false;S.uiOpen=true;refreshCarUi();S.input.x=0;S.input.z=0;S.tapTarget=null;
  if(S.engine){try{S.engine.stop();}catch(e){}S.engine=null;}
  teleport("prison",120,1.2);
  showPrisonPanel();updateWantedBanner();saveWanted();
  toast("⛓️ دستگیر شدید! پشت میله‌های زندان هستید؛ ۲ دقیقه بمانید یا جریمه $50 پول بازی بدهید · Festgenommen! 2 Minuten Gefängnis oder $50 Spielgeld zahlen");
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
  toast(paid?"💵 جریمه $50 پرداخت شد؛ آزاد شدید · $50 bezahlt, ihr seid frei":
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
    o.x=Math.max(50.4,Math.min(79.6,o.x+o.vx*dt));
    o.z=Math.max(-5.1,Math.min(7.3,o.z+o.vz*dt));
    var os=Math.hypot(o.vx,o.vz);
    if(os>0.25){o.heading=Math.atan2(o.vx,o.vz);o.phase+=dt*os*2.35;}
  });
  /* Patrol/armoured cars: intercept on lanes, roadblocks at 3+ stars. */
  sim.cars.forEach(function(car,i){
    var tx,tz,wantHeading;
    car.roadblock=S.wanted.stars>=3&&i>=2;
    if(car.roadblock){
      tx=Math.max(52,Math.min(78,base.x+(i%2?8:-8)));tz=4.2;wantHeading=0;
    }else{
      tx=Math.max(51.5,Math.min(78.5,base.x+sim.velX*0.8+(i%2?3.5:-3.5)));
      tz=i%2?5.15:3.25;wantHeading=tx>=car.x?Math.PI/2:-Math.PI/2;
    }
    var dx=tx-car.x,dz=tz-car.z,dist=Math.hypot(dx,dz);
    var maxSpeed=car.armored?7.5:9.5;
    var want=dist>2.2?Math.min(maxSpeed,2+dist*0.75):0;
    car.speed+=Math.max(-8*dt,Math.min(5*dt,want-car.speed));
    if(dist>0.05){car.x+=dx/dist*car.speed*dt;car.z+=dz/dist*car.speed*dt;}
    var dh=Math.atan2(Math.sin(wantHeading-car.heading),Math.cos(wantHeading-car.heading));
    car.heading+=dh*Math.min(1,dt*2.2);
    car.x=Math.max(50.8,Math.min(79.2,car.x));car.z=Math.max(1.8,Math.min(6.6,car.z));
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
    saveWanted();updateWantedBanner();enterPrison();return;
  }
  if(S.wanted.stars!==beforeStars)spawnPolice();
  if(S.p.zone==="city")startSiren();else stopSiren();
  if(S.siren){
    var vol=Math.max(0.008,Math.min(0.075,0.09-nearest*0.0025));
    try{S.siren.gain.gain.setTargetAtTime(vol,S.siren.ctx.currentTime,0.15);}catch(e){}
  }
  if((S.wantedTick=(S.wantedTick||0)+dt)>0.25){S.wantedTick=0;updateWantedBanner();saveWanted();}
}

function open(){
  if(S)return;
  var av=loadAvatar(),st=hudStats();
  var ov=el('<div class="t3d-overlay" role="dialog" aria-label="IHK Security Life Sim 3D">'+
   '<div class="t3d-stage"></div>'+
   '<div class="t3d-hud"><b>🎮 IHK SECURITY LIFE SIM · v105</b><span class="t3d-stats">XP '+st.xp+'/1000 · '+st.euro+' · ⚡'+st.energy+'%</span>'+
   '<span class="t3d-zone">🏠 آپارتمان · Wohnung</span><span class="t3d-state">ایستاده · Idle</span>'+
   '<button type="button" class="t3d-companion-chip" aria-label="صحبت با همراه افسر · Mit der Partnerin sprechen">'+
   '<img src="'+((typeof window!=="undefined"&&window.COUPLE_THUMB)||COUPLE_FALLBACK_IMG)+'" alt="افسر و همراه همیشه کنار هم" onerror=\'this.onerror=null;this.src=window.__COUPLE_FB\'><span><b>همیشه با هم · Zusammen</b>'+
   '<small class="t3d-companion-state">کنارت ایستاده · Steht neben dir</small></span></button></div>'+
   '<div class="t3d-companion-bubble" role="status"><img src="'+companionImgSrc()+'" alt="">'+
   '<div class="t3d-companion-text"></div></div>'+
   '<button type="button" class="t3d-close" aria-label="بستن · Schließen">✕ بستن · Zu</button>'+
   '<button type="button" class="t3d-custom-btn">👤 ظاهر · Aussehen</button>'+
   '<button type="button" class="t3d-face-btn">🙂 دیدن چهره · Gesicht</button>'+
    '<button type="button" class="t3d-citizens-btn">👥 آموزش با شهروندان · Bürger-Training</button>'+
   '<button type="button" class="t3d-punch-btn">👊 مشت تمرینی · Schlag</button>'+
   '<button type="button" class="t3d-love-btn">❤️ بغل و بوسه · Umarmung</button>'+
   '<button type="button" class="t3d-weapon-btn">🔫 اسلحه تمرینی · Waffe</button>'+
   '<button type="button" class="t3d-steal-btn" hidden>🚔 سوار ماشین پلیس با پارتنر · Polizeiauto mit Partnerin stehlen</button>' +
   '<div class="t3d-car-controls" hidden role="group" aria-label="کنترل ماشین · Autosteuerung">' +
   '<button type="button" data-car="left">◀ چپ<small>Links</small></button>' +
   '<button type="button" data-car="gas" class="t3d-car-gas">▲ گاز<small>Gas</small></button>' +
   '<button type="button" data-car="brake" class="t3d-car-brake">▼ ترمز<small>Bremse</small></button>' +
   '<button type="button" data-car="right">راست ▶<small>Rechts</small></button>' +
   '<button type="button" data-car="start">🔑 استارت<small>Start</small></button>' +
   '<button type="button" data-car="stop">⏹ خاموش<small>Stopp</small></button>' +
   '<button type="button" data-car="siren">🚨 آژیر<small>Sirene</small></button>' +
   '<button type="button" data-car="exit">🚪 پیاده شو<small>Aussteigen</small></button></div>' +
   '<div class="t3d-wanted" hidden role="status" aria-label="ستاره تحت تعقیب پلیس"></div>'+
   '<div class="t3d-prison" hidden role="dialog" aria-label="زندان پلیس RP"><b>⛓️ زندان پلیس RP · <span dir="ltr">RP-Gefängnis</span></b>'+
   '<p>شما و همراهتان پشت میله‌ها هستید. دست‌ها بسته است تا زمان تمام شود یا جریمه بدهید.<br><small>Ihr seid hinter Gittern. Warten oder Strafe zahlen.</small></p>'+
   '<p class="t3d-prison-time"></p><p class="t3d-prison-balance"></p>'+
   '<button type="button" class="t3d-prison-pay">💵 پرداخت جریمه $50 و آزادی · $50 zahlen und frei</button></div>'+
   '<div class="t3d-hearts" aria-hidden="true"></div>'+
   '<button type="button" class="t3d-dest-btn">🧭 هدف · Ziel</button>'+
   '<div class="t3d-nav-label"></div>'+
   '<canvas class="t3d-minimap" width="260" height="260" aria-label="نقشه شهر · Stadtkarte"></canvas>'+
   '<div class="t3d-prompt"></div><div class="t3d-toast" role="status"></div>'+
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
     input:{x:0,z:0,run:false,crouch:false,jump:false},keys:{},raf:0,last:0,mode:"loading",engine:null,tapTarget:null,faceView:false,uiOpen:false,rangeSave:loadRangeSave(),range:null,audioCtx:null,rewards:loadRewards(),anim:{move:0,run:0,prevHeading:0,turn:0},wanted:loadWanted(),policeSim:null,siren:null,weaponT:0,releaseT:0};
  S.comp=restoreCompanion(S.p);
  ov.querySelector(".t3d-close").addEventListener("click",close);
  ov.querySelector(".t3d-companion-chip").addEventListener("click",companionTalk);
  ov.querySelector(".t3d-love-btn").addEventListener("click",loveMoment);
  ov.querySelector(".t3d-punch-btn").addEventListener("click",punchCitizen);
  ov.querySelector(".t3d-weapon-btn").addEventListener("click",misuseWeapon);
  ov.querySelector(".t3d-steal-btn").addEventListener("click",function(){ensureAudio();carButton("enter",true);});
  ov.querySelectorAll("[data-car]").forEach(function(b){
    var act=b.dataset.car;
    b.addEventListener("pointerdown",function(e){ensureAudio();b.setPointerCapture&&e.pointerId!=null&&b.setPointerCapture(e.pointerId);carButton(act,true);e.preventDefault();});
    ["pointerup","pointercancel","pointerleave"].forEach(function(ev){
      b.addEventListener(ev,function(){carButton(act,false);});});
  });
  ov.querySelector(".t3d-prison-pay").addEventListener("click",payWantedFine);
  ov.querySelector(".t3d-citizens-btn").addEventListener("click",openCitizenTraining);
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
  window.addEventListener("pagehide",S.saveHide);
  document.addEventListener("visibilitychange",S.saveVis);
  toast("در حال بارگذاری دنیای سه‌بعدی… · 3D-Welt lädt…");
  companionSay(companionContext(),false);
  updateWantedBanner();
  if(S.wanted.phase==="prison")enterPrison();
  loadThree(function(ok){
    if(!S)return;
    if(ok&&window.THREE){for(var attempt=0;attempt<2;attempt++){try{S.safe3d=attempt>0;init3D();S.mode="3d";toast("با جوی‌استیک راه برو، دوربین را بکش · Gehe mit dem Joystick, wische für die Kamera");return;}catch(e){window.__T3D_ERR=String(e&&e.message||e);console.warn("3D init failed",e);try{if(S.renderer){S.renderer.dispose();if(S.renderer.forceContextLoss)S.renderer.forceContextLoss();S.renderer.domElement.remove();S.renderer=null;}}catch(_e){}}}}
    init2D();S.mode="2d";toast(window.THREE?"حالت روشن دوبعدی (WebGL در این مرورگر نیست) · Heller 2D-Modus (kein WebGL)":"حالت روشن دوبعدی · Heller 2D-Modus");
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
    S.p=restoreProgress();S.comp=restoreCompanion(S.p);S.tapTarget=null;S.faceView=false;S.wanted=createWantedState();S.policeSim=null;S.releaseT=0;stopSiren();saveWanted();updateWantedBanner();var pp=S.ov.querySelector(".t3d-prison");if(pp)pp.hidden=true;
    companionSay("home",true);
    var fb=S.ov.querySelector(".t3d-face-btn");if(fb){fb.classList.remove("on");fb.textContent="🙂 دیدن چهره · Gesicht";}
    toast("از اول شروع شد · Neustart");return;
  }
  saveProgress();saveWanted();stopSiren();cancelAnimationFrame(S.raf);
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
  var urls=["three.min.js?v=105","./three.min.js?v=105","https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js","https://cdn.jsdelivr.net/npm/three@0.128.0/build/three.min.js","https://unpkg.com/three@0.128.0/build/three.min.js"];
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
    if(k===" "){S.input.jump=true;e.preventDefault();}
    if(k==="c")press("crouch");if(k==="e")press("act");if(k==="x")press("sit");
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
function teleport(zone,x,z){
  S.p.zone=zone;S.p.x=x;S.p.z=z;S.p.sitting=false;S.p.pose=null;
  recoverPlayer(S.p,true);
  if(S.comp){var t=companionTarget(S.p);S.comp.x=t.x;S.comp.z=t.z;S.comp.zone=zone;
    S.comp.heading=S.p.heading;S.comp.sitting=false;S.comp.pose=null;saveCompanion();}
  S.zoneEl.textContent=zone==="city"?"🏙️ خیابان شهر · Stadtstraße":(zone==="academy"?"🎓 آکادمی Fachkraft · Akademie":(zone==="prison"?"⛓️ زندان پلیس RP · Gefängnis":"🏠 آپارتمان · Wohnung"));
  companionSay(zone==="city"?"city":(zone==="academy"?"study":"home"),true);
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


var CITIZEN_MISSION_KEY="ihk-citizen-missions-v105";
function citizenMissionState(){
  var d={date:"",queue:[],index:0,score:0,done:false};
  try{var x=JSON.parse(localStorage.getItem(CITIZEN_MISSION_KEY)||localStorage.getItem("ihk-citizen-missions-v104")||"null");if(x&&Array.isArray(x.queue))d=Object.assign(d,x);}catch(e){}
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
function openCitizenTraining(){
  if(!S)return;S.uiOpen=true;S.input.x=0;S.input.z=0;S.tapTarget=null;
  var p=S.panel;p.hidden=false;
  p.innerHTML="<h3>👥 آموزش Fachkraft با مردم شهر · <span dir='ltr'>Bürger-Training</span></h3>"+
   "<p>افسر و دوست‌دخترش با هم در شهر با شهروندان تمرین می‌کنند: تنش‌زدایی، Hausrecht، سرقت و §127، کودک گمشده، خروجی اضطراری و کمک‌های اولیه.</p>"+
   "<p><small>Zusammen mit Bürgern üben: Deeskalation, Hausrecht, Diebstahl/§127, verlorenes Kind, Notausgang, Erste Hilfe. Falsch = Erklärung und erneut versuchen, kein XP-Abzug.</small></p>"+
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
function openMallMission(){
  if(!S)return;
  S.uiOpen=true;S.input.x=0;S.input.z=0;S.tapTarget=null;
  var p=S.panel;p.hidden=false;
  p.innerHTML="<h3>🛡️ مأموریت مرکز خرید · Einkaufszentrum</h3>"+
    "<p><b>وضعیت:</b> مشتری عصبانی با کارکنان مشاجره می‌کند. وظیفه شما به‌عنوان نیروی امنیتی، کاهش تنش، حفظ فاصله ایمن و اطلاع‌رسانی به مسئول مربوط است.</p>"+
    "<p><small>Ein Kunde streitet mit Mitarbeitern. Deeskalieren, Sicherheitsabstand halten und zuständige Stelle informieren.</small></p>"+
    "<p><b>اقدام اول را انتخاب کن:</b></p>"+
    "<button type='button' class='t3d-chip t3d-mall-choice' data-correct='1' style='display:block;width:100%;margin:8px 0;text-align:start'>با آرامش نزدیک می‌شوم، فاصله ایمن را حفظ می‌کنم، خودم را معرفی می‌کنم و با گفت‌وگوی محترمانه تنش را کاهش می‌دهم.</button>"+
    "<button type='button' class='t3d-chip t3d-mall-choice' data-correct='0' style='display:block;width:100%;margin:8px 0;text-align:start'>مشتری را تهدید می‌کنم و بدون بررسی او را به زور بیرون می‌کنم.</button>"+
    "<button type='button' class='t3d-chip t3d-mall-choice' data-correct='0' style='display:block;width:100%;margin:8px 0;text-align:start'>بدون ارزیابی خطر، مشتری را لمس می‌کنم و با او درگیر می‌شوم.</button>"+
    "<div class='t3d-mall-result' aria-live='polite'></div>"+
    "<button type='button' class='t3d-chip t3d-done'>بستن · Schließen</button>";
  p.querySelectorAll(".t3d-mall-choice").forEach(function(b){
    b.addEventListener("click",function(){
      var res=p.querySelector(".t3d-mall-result");
      if(b.dataset.correct!=="1"){
        res.innerHTML="<p>❌ این اقدام تشدیدکننده و از نظر حرفه‌ای نامناسب است. دوباره انتخاب کن؛ امتیازی کم نمی‌شود.</p>";
        return;
      }
      res.innerHTML="<p>✅ تنش کاهش یافت. اکنون گزارش حادثه را تکمیل کن.</p>"+
        "<label style='display:block;margin:10px 0'>شرح کوتاه واقعه و اقدامات انجام‌شده"+
        "<textarea class='t3d-mall-report' rows='4' maxlength='1200' style='display:block;width:100%;box-sizing:border-box;margin-top:6px' placeholder='چه اتفاقی افتاد؟ کجا؟ چه اقدامی انجام دادی؟ نتیجه چه بود؟'></textarea></label>"+
        "<button type='button' class='t3d-chip t3d-mall-submit' style='width:100%'>ثبت گزارش و پایان مأموریت · Bericht absenden</button>";
      p.querySelector(".t3d-mall-submit").addEventListener("click",function(){
        var field=p.querySelector(".t3d-mall-report"),report=(field&&field.value||"").trim();
        if(report.length<20){
          res.insertAdjacentHTML("beforeend","<p>⚠️ گزارش باید حداقل ۲۰ نویسه و شامل شرح واقعه و اقدام باشد.</p>");
          return;
        }
        S.rewards.missionActive=false;saveRewards();
        var rw=claimWorldReward("mall-mission",20,500,"verhalten","مأموریت مرکز خرید: تنش‌زدایی و گزارش","Mission Einkaufszentrum: Deeskalation und Bericht");
        p.innerHTML="<h3>✅ مأموریت تکمیل شد · Mission abgeschlossen</h3>"+
          "<p>گزارش ثبت شد و مأموریت پایان یافت.</p><p>"+rw.msg+"</p>"+
          "<button type='button' class='t3d-chip t3d-done'>بستن · Schließen</button>";
        p.querySelector(".t3d-done").addEventListener("click",function(){p.hidden=true;S.uiOpen=false;});
      });
    });
  });
  p.querySelector(".t3d-done").addEventListener("click",function(){p.hidden=true;S.uiOpen=false;});
}
function act(){
  if(S.wanted&&S.wanted.phase==="prison"){toast("در زندان هستی؛ صبر کن یا جریمه $50 بده · Im Gefängnis: warten oder $50 zahlen");return;}
  S.p.interacting=true;setTimeout(function(){if(S)S.p.interacting=false;},650);
  var it=nearestInteract(S.p.x,S.p.z);
  if(!it){toast("نزدیک یک وسیله برو و ACT بزن · Gehe zu einem Objekt und drücke ACT");return;}
  if(it.id==="door"){doorSound(true);teleport("city",60,4.6);var rw=claimWorldReward("patrol-start",5,100,"verhalten","شروع گشت شهر","Stadtstreife begonnen");toast("در خیابان شهر هستی · Du bist auf der Straße"+rw.msg);return;}
  if(it.id==="homedoor"){doorSound(false);teleport("apartment",0,4.4);var rw2=claimWorldReward("patrol-return",5,100,"verhalten","پایان گشت و برگشت خانه","Streife beendet");toast("برگشتی خانه · Zurück zu Hause"+rw2.msg);return;}
  if(it.id==="wardrobe"){doorSound(true);var rw3=claimWorldReward("wardrobe",0,50,"kunde","یونیفرم مرتب و آماده خدمت","Uniform einsatzbereit");if(rw3.euro)toast("یونیفرم مرتب شد"+rw3.msg);togglePanel(true);return;}
  if(it.id==="armory"){doorSound(true);companionSay("range",true);openArmory();return;}
  if(it.id==="bed"){sitDown();energyAdd(100);var rw4=claimWorldReward("sleep",0,100,"wiso","استراحت و خواب کافی","Ausreichend geschlafen");refreshHudStats();toast("خوابیدی، انرژی ۱۰۰٪ · Geschlafen, Energie 100%"+rw4.msg);return;}
  if(it.id==="desk"){sitDown();var rw5=claimWorldReward("desk-study",10,200,"recht","مطالعه IHK در خانه","IHK-Lernen zu Hause");toast("مطالعه IHK: §32 Notwehr = دفاع مشروع · Lernen: §32 Notwehr"+rw5.msg);return;}
  if(it.id==="fridge"){energyAdd(25);var rw6=claimWorldReward("fridge",0,50,"wiso","غذای سالم شیفت","Gesundes Schichtessen");refreshHudStats();toast("غذا و نوشیدنی خوردی، انرژی +۲۵ · Gegessen, Energie +25"+rw6.msg);return;}
  if(it.id==="sofa"){sitDown();var rw7=claimWorldReward("sofa-rest",0,50,"wiso","استراحت کوتاه روی مبل","Kurze Ruhepause");if(rw7.euro)toast("استراحت کردی"+rw7.msg);return;}
  if(it.id==="office"){
    if(S.rewards.claimed["mall-mission"]){toast("مأموریت امروز انجام شده؛ فردا مأموریت جدید · Mission heute erledigt");return;}
    S.rewards.missionActive=true;saveRewards();
    toast("مأموریت پذیرفته شد: به مرکز خرید برو، تنش‌زدایی کن و گزارش حادثه را تکمیل کن · Mission angenommen");return;}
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
    var w=S.stage.clientWidth||innerWidth,h=S.stage.clientHeight||innerHeight,scale=Math.min(w,h)/6.1; /* v105 2D characters much larger */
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
  S.input.x=(-wx*cos+wz*sin)*mag;S.input.z=(-wx*sin-wz*cos)*mag; /* v105 inverse of corrected movement */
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
  if(nx<50.8||nx>79.2||nz<-4.9||nz>7.1)hit="دیوار/مرز شهر";
  if(!hit&&S.cityLife)S.cityLife.cars.forEach(function(c){
    if(Math.hypot(c.g.position.x-nx,c.g.position.z-nz)<2.5)hit="ماشین دیگر";});
  if(!hit)[[56,-6],[64,-6],[72,-6],[77,-6]].forEach(function(b){
    if(Math.abs(nx-b[0])<3&&nz<b[1]+1.6)hit="ساختمان";});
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
  S.carX=Math.max(50.8,Math.min(79.2,nx));
  S.carZ=Math.max(-4.9,Math.min(7.1,nz));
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
  var k=S.keys;
  if(k["w"]||k["arrowup"])S.input.z=-1;else if(k["s"]||k["arrowdown"])S.input.z=1;else if(!k["a"]&&!k["d"]&&S.input.z&&Math.abs(S.input.x)<0.01&&document.activeElement===document.body){/* keep joystick */}
  if(k["a"]||k["arrowleft"])S.input.x=-1;else if(k["d"]||k["arrowright"])S.input.x=1;
  if(!k["w"]&&!k["s"]&&!k["arrowup"]&&!k["arrowdown"]&&!k["a"]&&!k["d"]&&!k["arrowleft"]&&!k["arrowright"]&&S.keyMoved){S.input.x=0;S.input.z=0;S.keyMoved=false;}
  if(k["w"]||k["a"]||k["s"]||k["d"]||k["arrowup"]||k["arrowdown"]||k["arrowleft"]||k["arrowright"])S.keyMoved=true;
  S.input.run=S.input.run||!!k["shift"];
  if(S.p.moving&&S.p.sitting)standUp();
  if(S.uiOpen){S.input.x=0;S.input.z=0;S.input.jump=false;}
  else applyTapTarget();
  recoverPlayer(S.p,false); /* watchdog: floor/grounded recovery every frame */
  if(S.loveT>0)S.loveT-=dt;if(S.punchT>0)S.punchT-=dt;
  if(S.driving){driveStep(dt);}else stepPhysics(S.p,S.input,dt);
  updateCompanion(dt);
  updateWanted(dt);
  /* v105 footsteps synced to gait: one step per half phase cycle */
  if(S.p.moving&&S.p.grounded&&!S.p.sitting&&!S.uiOpen){
    var stepIdx=Math.floor(S.p.phase/Math.PI);
    if(S.stepIdx==null)S.stepIdx=stepIdx;
    else if(stepIdx!==S.stepIdx){S.stepIdx=stepIdx;
      S.stepLeft=!S.stepLeft;
      footstepSound(!!(S.input.run||S.p.sprint),S.stepLeft);}
  }else S.stepIdx=null;
  S.p.state=nextState(S.p,S.input);if(S.stateEl)S.stateEl.textContent=STATE_FA[S.p.state]||S.p.state;if((S.saveTick=(S.saveTick||0)+dt)>1){S.saveTick=0;saveProgress();}
  if(S.mode==="3d")render3D(dt);else if(S.mode==="2d")render2D();
  if((S.mapTick=(S.mapTick||0)+dt)>0.2){S.mapTick=0;drawMinimap();refreshCarUi();
    var nl=S.ov.querySelector(".t3d-nav-label");
    if(nl){var ni2=navInfo();
      nl.textContent=ni2.dist<2.2?("رسیدی: "+ni2.target.fa+" ✓ · Angekommen"):
        ("🧭 "+ni2.target.fa+" · "+Math.round(ni2.dist)+" m · "+ni2.target.de);}}
  S.input.jump=false;if(!k["shift"]&&S.input.run&&S.runKeyOnly)S.input.run=false;
  var it=nearestInteract(S.p.x,S.p.z);
  S.promptEl.textContent=(!S.uiOpen&&it)?("ACT · "+it.fa+" · "+it.de):"";
  S.promptEl.classList.toggle("show",!!it&&!S.uiOpen);
}
/* ---------- Three.js scene ---------- */
function init3D(){
  var T=window.THREE;
  var renderer=new T.WebGLRenderer({antialias:!S.safe3d,powerPreference:S.safe3d?"low-power":"high-performance",failIfMajorPerformanceCaveat:false});
  var pr=S.safe3d?1:Math.min(window.devicePixelRatio||1,1.75);
  renderer.setPixelRatio(pr);renderer.shadowMap.enabled=!S.safe3d;renderer.shadowMap.type=T.PCFSoftShadowMap;
  renderer.outputEncoding=T.sRGBEncoding;if(T.ACESFilmicToneMapping){renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.85;}
  S.stage.appendChild(renderer.domElement);S.renderer=renderer;
  var scene=new T.Scene();scene.background=new T.Color(0x8fb8dd);scene.fog=new T.Fog(0x8fb8dd,70,160);
  var camera=new T.PerspectiveCamera(50,1,0.05,200);camera.position.set(0,2.6,7.5); /* v105: start outside the character */
  scene.add(new T.HemisphereLight(0xffffff,0x9a8a76,2.45));scene.add(new T.AmbientLight(0xffffff,1.15)); /* v105: black uniform stays readable */
  var sun=new T.DirectionalLight(0xfff2dd,2.2);sun.position.set(18,26,12);sun.castShadow=!S.safe3d;
  sun.shadow.mapSize.set(1024,1024);sun.shadow.camera.left=-30;sun.shadow.camera.right=30;sun.shadow.camera.top=30;sun.shadow.camera.bottom=-30;
  scene.add(sun);S.sun=sun;
  var ceil=new T.PointLight(0xffd9a0,1.35,20,1.3);ceil.position.set(0,2.75,0.6);scene.add(ceil);
  var deskLamp=new T.PointLight(0xffe6b8,0.9,9,1.5);deskLamp.position.set(4.4,1.9,-3.2);scene.add(deskLamp);
  var winFill=new T.DirectionalLight(0xbcd8ff,0.65);var charLight=new T.PointLight(0xffe2b0,1.15,9,1.4);scene.add(charLight);S.charLight=charLight;winFill.position.set(-8,6,-14);scene.add(winFill);
  var colliders=[];
  function mat(c,r){return new T.MeshStandardMaterial({color:c,roughness:r==null?0.85:r,metalness:0.05});}
  function box(x,y,z,w,h,d,c,parent,collide){
    var m=new T.Mesh(new T.BoxGeometry(w,h,d),mat(c));m.position.set(x,y,z);
    m.castShadow=true;m.receiveShadow=true;(parent||scene).add(m);
    if(collide)colliders.push({minX:x-w/2,maxX:x+w/2,minZ:z-d/2,maxZ:z+d/2});
    return m;
  }
  function cyl(x,y,z,r,h,c,parent){var m=new T.Mesh(new T.CylinderGeometry(r,r,h,14),mat(c));m.position.set(x,y,z);m.castShadow=true;(parent||scene).add(m);return m;}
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
  texBox(0,0.02,0.6,6,0.04,4,rugTex,0.98);                     /* patterned rug */
  texBox(0,1.5,-5.1,14,3,0.25,wallTex,0.95);texBox(-7,1.5,0.6,0.25,3,12,wallTex,0.95);texBox(7,1.5,0.6,0.25,3,12,wallTex,0.95);
  box(-3.4,1.5,6.6,7.2,3,0.25,0x2b2f38);box(3.4,1.5,6.6,7.2,3,0.25,0x2b2f38); /* front wall with door gap */
  box(-4.6,0.35,-3.4,2.2,0.5,3.4,0x1c1c22,null,true);box(-4.6,0.68,-4.6,2.0,0.22,1.0,0xf2ead8);box(-4.6,0.62,-2.6,2.1,0.14,2.2,0x3a2c14); /* bed */
  box(4.4,0.75,-3.9,2.4,0.1,1.1,0x4a3826,null,true);box(4.4,1.25,-4.25,1.5,0.85,0.08,0x101820);box(4.4,1.25,-4.2,1.35,0.72,0.03,0x2e7fb8); /* desk+monitor */
  box(4.4,0.45,-2.7,0.7,0.12,0.7,0x222222);box(4.4,0.95,-2.35,0.7,0.9,0.1,0x222222); /* chair */
  box(-5.6,1.15,1.8,1.4,2.3,2.6,0x5a4632,null,true);box(-4.88,1.15,1.8,0.06,2.0,0.08,0xc9a227); /* wardrobe */
  box(5.9,0.95,2.2,1.3,1.9,1.2,0xb9c4cc,null,true);box(5.22,1.3,2.2,0.05,0.7,0.08,0x666666); /* fridge */
  box(6.35,1.0,-0.8,0.9,2.0,1.5,0x3d4a55,null,true);box(5.88,1.35,-0.8,0.05,0.55,0.9,0xe8a317); /* training armory cabinet */
  cyl(5.86,1.35,-0.8,0.30,0.04,0xf4f1e8).rotation.z=Math.PI/2;cyl(5.84,1.35,-0.8,0.19,0.04,0x1d1d1d).rotation.z=Math.PI/2;cyl(5.82,1.35,-0.8,0.09,0.04,0xc0392b).rotation.z=Math.PI/2; /* target rings */
  box(0.4,0.45,3.7,3.2,0.7,1.2,0x191920,null,true);box(0.4,0.95,4.15,3.2,0.7,0.35,0x191920); /* sofa */
  box(0.4,0.35,2.2,1.8,0.08,0.9,0x4a3826);box(-2.8,1.7,-4.95,2.2,1.3,0.06,0x9fc6e8); /* table + window */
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
  /* city */
  box(65,-0.06,1,34,0.12,16,0x2e3440);box(65,0.0,4.2,34,0.05,4.6,0x2c2f33); /* ground+road */
  for(var i=0;i<9;i++)box(50+i*3.8,0.04,4.2,1.8,0.02,0.22,0xf5d76e);
  var bcols=[0x2c3242,0x3a2f33,0x27313d,0x3d3428,0x33291f,0x2a2c4a];
  for(i=0;i<6;i++){var bh=7+((i*37)%9);box(52+i*5.4,bh/2,-9.5,4.6,bh,4,bcols[i],null,true);
    for(var wy=1.6;wy<bh-0.8;wy+=1.7)for(var wx=-1.4;wx<=1.4;wx+=1.4)box(52+i*5.4+wx,wy,-7.45,0.8,1.0,0.06,0xffe9a8);}
  box(56,1.6,-6.2,5,3.2,0.3,0x14161e);box(72,1.6,-6.2,6,3.2,0.3,0x191920); /* office/mall fronts */
  for(i=0;i<5;i++){cyl(52+i*6.5,1.7,7.6,0.09,3.4,0x333333);var lamp=new T.Mesh(new T.SphereGeometry(0.22,10,8),mat(0xffedb0));lamp.position.set(52+i*6.5,3.5,7.6);scene.add(lamp);
    cyl(54+i*6.5,0.7,-2.5,0.16,1.4,0x5a4632);var tree=new T.Mesh(new T.SphereGeometry(0.95,12,10),mat(0x2e7d46));tree.position.set(54+i*6.5,2.1,-2.5);tree.castShadow=true;scene.add(tree);}

  /* ---- chic black-gold apartment detailing (v105) ---- */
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
    /* window: night city glow, gold frame, curtains */
    emissiveBox(-2.8,1.7,-4.97,2.3,1.4,0.04,0x35507a,0.55);
    [[-3.95],[ -1.65]].forEach(function(x){box(x[0],1.7,-4.90,0.34,1.75,0.10,0x2a1f3d);});
    box(-2.8,2.48,-4.90,2.7,0.06,0.06,gold);
    for(var wi=0;wi<14;wi++)emissiveBox(-3.75+(wi%7)*0.32,1.25+Math.floor(wi/7)*0.55,-4.94,0.10,0.14,0.02,0xffe9a8,0.9);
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
    /* wardrobe mirror with gold frame */
    box(-4.86,1.2,1.8,0.05,1.9,1.7,gold);emissiveBox(-4.83,1.2,1.8,0.03,1.78,1.58,0x8fa9bd,0.25);
    /* fridge steel + gold handle */
    box(5.22,1.3,2.2,0.05,0.7,0.08,gold);
    /* floor lamp arc by sofa */
    cyl(2.6,0.85,4.5,0.035,1.7,black);
    var fl=new T.Mesh(new T.CylinderGeometry(0.16,0.30,0.36,18,1,true),
      new T.MeshStandardMaterial({color:0xf5d76e,emissive:0xffc46b,emissiveIntensity:0.65,side:T.DoubleSide,roughness:0.6}));
    fl.position.set(2.6,1.82,4.5);scene.add(fl);
    /* entrance door: black with gold frame/handle (gap centre south) */
    box(-0.72,1.5,6.55,0.10,3.0,0.12,gold);box(0.72,1.5,6.55,0.10,3.0,0.12,gold);
    box(0,2.98,6.55,1.55,0.10,0.12,gold);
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


  /* ---- v105 beautiful bright house: living room, bedroom, kitchen,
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
    label(0,2.72,-4.90,"نشیمن · Wohnzimmer",2.5);
    label(-4.6,2.72,-4.90,"خواب · Schlafzimmer",2.2);
    label(6.82,2.72,1.0,"آشپزخانه · Küche",2.3,-Math.PI/2);
    label(-6.82,2.72,4.4,"حمام و توالت · Bad & WC",2.6,Math.PI/2);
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
    box(6.35,0.48,1.05,0.95,0.96,3.3,0xffffff,null,true);
    box(6.30,1.01,1.05,1.05,0.09,3.45,0xd9c7a7);
    box(6.35,2.18,0.15,0.82,0.95,1.55,sage);box(6.35,2.18,2.0,0.82,0.95,1.35,0xb9d2b2);
    [-0.15,0.65,1.45,2.25].forEach(function(z){box(5.86,0.52,z,0.04,0.68,0.62,0xe9f2e7);
      cyl(5.82,0.52,z+0.22,0.028,0.24,gold);});
    box(6.28,1.07,0.15,0.72,0.035,0.85,0x9fb6c2);box(6.28,1.09,0.15,0.58,0.025,0.68,0xd7e8ef);
    cyl(6.62,1.28,-0.18,0.035,0.42,0x8a97a3);box(6.45,1.48,-0.18,0.38,0.05,0.06,0x8a97a3);
    box(6.28,1.07,1.55,0.74,0.04,0.92,0x20242a);
    [[6.08,1.32],[6.50,1.32],[6.08,1.78],[6.50,1.78]].forEach(function(b){
      cyl(b[0],1.105,b[1],0.14,0.025,0x3a4149);cyl(b[0],1.12,b[1],0.075,0.02,0x11151c);});
    cyl(6.28,1.20,1.55,0.17,0.20,0xc0ccd4);box(6.28,1.33,1.55,0.36,0.035,0.36,0x8a97a3);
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
    /* entrance/exit door, open panel, mat, hooks, shoe cabinet, vase */
    box(0,0.045,6.05,2.3,0.035,1.15,0x7a2e35);box(0,0.07,6.05,1.9,0.018,0.82,0xf3dfba);
    var door=box(-0.88,1.42,6.18,1.28,2.72,0.10,0x7a4a2a);door.rotation.y=-0.62;
    box(-0.88,1.95,6.11,0.92,0.92,0.035,0x9a6b43).rotation.y=-0.62;
    ball(-0.38,1.35,5.91,0.065,gold,1);
    box(1.65,0.48,6.25,1.45,0.82,0.45,walnut,null,true);box(1.65,0.93,6.25,1.55,0.07,0.52,cream);
    vase(1.25,0.97,6.25,0.72);
    [-0.45,0,0.45].forEach(function(x){ball(2.75+x,1.78,6.48,0.055,gold,1);});
    box(2.75,1.28,6.42,0.58,0.82,0.10,teal);box(3.25,1.22,6.42,0.48,0.72,0.10,rose);
    label(0,2.72,6.48,"ورود و خروج · Eingang / Ausgang",2.7,Math.PI);
    /* bedroom rug and bedside lamps */
    box(-4.6,0.045,-3.25,2.7,0.03,3.8,0xd9b8c9);box(-4.6,0.065,-3.25,2.3,0.016,3.35,0xfff3df);
    [-6.05,-3.15].forEach(function(x){box(x,0.42,-4.55,0.48,0.72,0.48,walnut);
      cyl(x,0.98,-4.55,0.035,0.42,gold);ball(x,1.28,-4.55,0.19,0xffe6b8,0.82);});
    vase(-6.05,0.79,-4.35,0.58);
  })();


  function sign2(x,y,z,text,w){
    try{var cv=document.createElement("canvas");cv.width=640;cv.height=110;
      var c=cv.getContext("2d");c.fillStyle="#101014";c.fillRect(0,0,640,110);
      c.strokeStyle="#c9a227";c.lineWidth=6;c.strokeRect(6,6,628,98);
      c.fillStyle="#f5d76e";c.font="bold 54px Arial";c.textAlign="center";c.textBaseline="middle";
      c.fillText(text,320,58);
      var tx=new T.CanvasTexture(cv);tx.encoding=T.sRGBEncoding;
      var m=new T.Mesh(new T.PlaneGeometry(w||5,0.86),
        new T.MeshStandardMaterial({map:tx,emissive:0xffffff,emissiveMap:tx,emissiveIntensity:0.6,roughness:0.6}));
      m.position.set(x,y,z);scene.add(m);}catch(e){}
  }
  /* ---- v105 living city: streets, supermarket, weapon shop, houses,
     trees, citizens socializing, traffic lights, moving cars ---- */
  (function cityLife(){
    var L={t:0,cars:[],citizens:[],lights:[]};S.cityLife=L;
    function sign2(x,y,z,text,w){
      try{var cv=document.createElement("canvas");cv.width=640;cv.height=110;
        var c=cv.getContext("2d");c.fillStyle="#101014";c.fillRect(0,0,640,110);
        c.strokeStyle="#c9a227";c.lineWidth=6;c.strokeRect(6,6,628,98);
        c.fillStyle="#f5d76e";c.font="bold 54px Arial";c.textAlign="center";c.textBaseline="middle";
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
    sign2(60,3.9,7.9,"HAUS · خانه ایمان",4.2);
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
      box(0,0.52,0,3.6,0.68,1.65,cd[3],g);
      box(-0.15,1.08,0,1.9,0.58,1.5,0x9fc6e8,g);
      var wheels=[];
      [[-1.25,-0.82],[1.25,-0.82],[-1.25,0.82],[1.25,0.82]].forEach(function(w){
        var wh=cyl(w[0],0.34,w[1],0.34,0.22,0x111111,g);wh.rotation.x=Math.PI/2;wheels.push(wh);});
      [-0.55,0.55].forEach(function(z){
        var hl=new T.Mesh(new T.SphereGeometry(0.11,10,8),
          new T.MeshStandardMaterial({color:0xfff2b0,emissive:0xffedb0,emissiveIntensity:1.4}));
        hl.position.set(1.82,0.55,z);g.add(hl);});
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

  /* v105 Fachkraft academy building in city + interior classrooms */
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

  /* v105 Wanted RP world: smart police officers with equipment, patrol and
     armoured cars with flashing sirens, helicopter + spotlight, prison cell
     with bars and a sliding door. Built once, shown by wanted level. */
  (function wantedWorld(){
    var W={officers:[],cars:[],heli:null,rotor:null,spot:null,prisonDoor:null};
    S.wanted3d=W;
    function policeOfficer(i){
      var g=new T.Group();g.visible=false;scene.add(g);
      var skins=[0xf2c9a4,0xe0ac7e,0xc98e64,0xa06a42];
      var BLUE=0x1246c8,GOLD=0xf2b705;
      g.scale.setScalar(1.28);                              /* big, clearly visible police */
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
    /* v105 police cars in the street, like the blue uniform image:
       slate-blue body, gold stripe + gold star badge on doors and hood,
       big red/blue light bar and front/rear strobes, POLIZEI in white. */
    function policeCar(armored){
      var g=new T.Group();g.visible=false;scene.add(g);
      var BLUE=SECURITY103.blue,DARK=SECURITY103.darkBlue,GOLD=SECURITY103.gold;
      var bodyCol=armored?DARK:BLUE, len=armored?4.8:4.3, wid=armored?2.15:1.85;
      box(0,armored?0.72:0.55,0,len,armored?1.05:0.72,wid,bodyCol,g).name="v105-police-car-blue-body";
      box(-0.15,armored?1.48:1.12,0,2.2,armored?0.62:0.58,1.65,0x9fc6e8,g); /* glass cabin */
      box(-0.15,armored?1.82:1.44,0,2.3,0.09,1.72,DARK,g);                  /* blue roof */
      box(0,armored?0.42:0.34,0,len+0.05,0.13,wid+0.03,GOLD,g).name="v105-police-car-gold-stripe";
      box(0,armored?1.02:0.86,0,len+0.03,0.07,wid+0.02,0xf5d76e,g);         /* thin gold line */
      if(armored){box(1.95,0.95,0,0.55,0.75,2.0,DARK,g);box(-1.95,0.95,0,0.45,0.75,2.0,DARK,g);
        box(0,1.25,0,3.4,0.16,wid+0.04,GOLD,g);}                            /* armoured gold band */
      var wheels=[];
      [[-1.5,-0.95],[1.5,-0.95],[-1.5,0.95],[1.5,0.95]].forEach(function(w){
        var wh=cyl(w[0],0.38,w[1],0.38,0.26,0x0b0d10,g);wh.rotation.x=Math.PI/2;wheels.push(wh);
        var hub=cyl(w[0],0.38,w[1]*1.02,0.16,0.28,GOLD,g);hub.rotation.x=Math.PI/2;
        hub.name="v105-police-car-gold-hubcap";});
      var redMat=new T.MeshStandardMaterial({color:0xff2a2a,emissive:0xff2a2a,emissiveIntensity:1.8,roughness:0.3});
      var blueMat=new T.MeshStandardMaterial({color:0x2255ff,emissive:0x2255ff,emissiveIntensity:1.8,roughness:0.3});
      var lbY=armored?1.98:1.58;
      box(-0.15,lbY,0,1.15,0.14,0.46,0x111318,g);                           /* light-bar base */
      var rl=new T.Mesh(new T.BoxGeometry(0.52,0.20,0.40),redMat);
      rl.position.set(-0.44,lbY+0.05,0);rl.name="v105-police-red-light";g.add(rl);
      var bl=new T.Mesh(new T.BoxGeometry(0.52,0.20,0.40),blueMat);
      bl.position.set(0.14,lbY+0.05,0);bl.name="v105-police-blue-light";g.add(bl);
      /* front + rear red/blue strobes */
      [-0.62,0.62].forEach(function(z){
        var fs=new T.Mesh(new T.BoxGeometry(0.08,0.13,0.30),z<0?redMat:blueMat);
        fs.position.set(len/2+0.03,0.78,z);fs.name="v105-police-front-strobe";g.add(fs);
        var rs=new T.Mesh(new T.BoxGeometry(0.08,0.13,0.30),z<0?blueMat:redMat);
        rs.position.set(-len/2-0.03,0.78,z);rs.name="v105-police-rear-strobe";g.add(rs);});
      [-0.6,0.6].forEach(function(z){
        var hl=new T.Mesh(new T.SphereGeometry(0.11,10,8),
          new T.MeshStandardMaterial({color:0xfff2b0,emissive:0xffedb0,emissiveIntensity:1.5}));
        hl.position.set(len/2+0.02,0.58,z);g.add(hl);
        var tl=new T.Mesh(new T.BoxGeometry(0.07,0.12,0.34),
          new T.MeshStandardMaterial({color:0xcc1122,emissive:0xcc1122,emissiveIntensity:0.9}));
        tl.position.set(-len/2-0.02,0.60,z);g.add(tl);});
      /* gold star badge on both doors + hood, like the uniform badge */
      function goldBadge(x,y,z,ry,flat){
        var bg=new T.Group();bg.position.set(x,y,z);bg.rotation.y=ry||0;
        if(flat)bg.rotation.x=-Math.PI/2;
        var disc=new T.Mesh(new T.CylinderGeometry(0.21,0.21,0.035,24),mat(GOLD));
        disc.rotation.x=Math.PI/2;disc.name="v105-police-car-gold-badge";bg.add(disc);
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
    /* v105 parked blue police cars always in the street (lights flashing),
       separate from the wanted-chase cars */
    W.parkedCars=[policeCar(false),policeCar(false)];
    W.parkedCars[0].g.position.set(58.5,0,-3.4);W.parkedCars[0].g.rotation.y=0;
    W.parkedCars[1].g.position.set(73.5,0,5.6);W.parkedCars[1].g.rotation.y=Math.PI;
    W.parkedCars.forEach(function(car){car.g.visible=true;car.g.name="v105-parked-police-car";});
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
  box(0,0.55,0,4.4,0.75,1.9,0x16283f,car);box(-0.2,1.15,0,2.3,0.65,1.7,0x9fc6e8,car);box(0,0.98,0,4.45,0.16,1.95,0xc9a227,car);
  [[-1.5,-0.95],[1.5,-0.95],[-1.5,0.95],[1.5,0.95]].forEach(function(w){var wh=cyl(w[0],0.36,w[1],0.36,0.24,0x111111,car);wh.rotation.x=Math.PI/2;});
  box(-0.2,1.58,0,0.9,0.16,0.4,0x2255cc,car);
  colliders.push({minX:61.7,maxX:66.3,minZ:1.6,maxZ:3.6});
  S.colliders=colliders;S.scene=scene;S.camera=camera;S.pr=pr;S.frameMs=16;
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
  S.rebuildChar=function(){if(S.char)scene.remove(S.char.g);S.char=buildCharacter(T,mat);scene.add(S.char.g);
    debugMarker(S.char.g,"ایمان · Iman",0xc9a227);
    if(!S.navArrow){var ag=new T.Group();
      var cone=new T.Mesh(new T.ConeGeometry(0.16,0.48,14),
        new T.MeshBasicMaterial({color:0xf5d76e,depthTest:false,transparent:true,opacity:0.97}));
      cone.rotation.x=Math.PI/2;cone.position.z=0.42;cone.renderOrder=999;ag.add(cone);
      var shaft=new T.Mesh(new T.CylinderGeometry(0.055,0.055,0.42,10),
        new T.MeshBasicMaterial({color:0xc9a227,depthTest:false,transparent:true,opacity:0.97}));
      shaft.rotation.x=Math.PI/2;shaft.renderOrder=999;ag.add(shaft);
      ag.position.y=2.62;S.navArrow=ag;scene.add(ag);}
    if(!S.compChar){S.compChar=buildCompanion(T,mat);scene.add(S.compChar.g);
      debugMarker(S.compChar.g,"همراه · Partnerin",0x2e7d46);}};
  S.rebuildChar();
  function resize(){var w=S.stage.clientWidth||innerWidth,h=S.stage.clientHeight||innerHeight;renderer.setSize(w,h);camera.aspect=w/h;camera.updateProjectionMatrix();}
  S.resize=resize;resize();addEventListener("resize",resize);
}

/* v105: restyle officer AND partner to the uploaded big-head blue-uniform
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
  ch.headG.position.y+=0.10;
  if(isPartner){
    ch.g.traverse(function(o){
      if(o.name==="companion-ponytail")o.scale.y*=0.55;});  /* ponytail not giant */
    /* v105 female partner: long feminine hair flowing to the waist,
       same big scale/proportions as the officer */
    var HAIR=0x241610;
    sph(ch.headG,0,0.26,-0.03,0.125,0.10,0.12,HAIR,0.92).name="v105-female-hair-top";
    sph(ch.headG,0,-0.10,-0.115,0.115,0.30,0.055,HAIR,0.94).name="v105-female-long-hair-back";
    sph(ch.headG,0,-0.34,-0.10,0.10,0.14,0.05,0x2e1c12,0.94).name="v105-female-long-hair-ends";
    [-1,1].forEach(function(sd){
      sph(ch.headG,0.118*sd,-0.06,-0.01,0.038,0.24,0.075,HAIR,0.94).name="v105-female-long-hair-side";
      sph(ch.headG,0.105*sd,0.14,0.045,0.032,0.13,0.05,0x2e1c12,0.94); /* front strands */
    });
    sph(ch.headG,0.085,0.30,-0.06,0.035,0.028,0.035,GOLD,0.4).name="v105-female-gold-hair-clip";
    /* v105 female uniform: A-line skirt panel over trousers, gold waist
       ring and collar trim, fitted blue jacket — professional, closed */
    try{var skirt=new T.Mesh(new T.CylinderGeometry(0.205,0.305,0.30,28,1,true),M(BLUE,0.85));
      skirt.position.set(0,-0.03,0);skirt.scale.z=0.86;skirt.name="v105-female-uniform-skirt";
      skirt.castShadow=true;skirt.frustumCulled=false;ch.hips.add(skirt);
      var hem=new T.Mesh(new T.TorusGeometry(0.30,0.014,8,36),M(GOLD,0.45));
      hem.position.set(0,-0.175,0);hem.rotation.x=Math.PI/2;hem.scale.set(1,0.86,1);
      hem.name="v105-female-skirt-gold-hem";hem.castShadow=true;hem.frustumCulled=false;ch.hips.add(hem);
      var waist=new T.Mesh(new T.TorusGeometry(0.205,0.016,8,36),M(GOLD,0.4));
      waist.position.set(0,0.10,0);waist.rotation.x=Math.PI/2;waist.scale.set(1,0.84,1);
      waist.name="v105-female-gold-waist";waist.castShadow=true;waist.frustumCulled=false;ch.hips.add(waist);
    }catch(e){}
    [-1,1].forEach(function(sd){
      var col=box(ch.torso,0.065*sd,0.60,0.16,0.09,0.035,0.03,GOLD,0.45);
      col.rotation.z=sd*-0.5;col.name="v105-female-collar-trim";});
  }
  /* blue head band across the big head, like the reference */
  try{var band=new T.Mesh(new T.TorusGeometry(0.128,0.024,10,36),M(DARK,0.7));
    band.position.set(0,0.205,-0.002);band.rotation.x=Math.PI/2;
    band.name="v105-head-band";band.castShadow=true;band.frustumCulled=false;ch.headG.add(band);}catch(e){}
  /* tie, chest pockets with gold trim, gold epaulettes + shoulder cord */
  box(ch.torso,0,0.565,0.195,0.07,0.07,0.03,DARK,0.8).name="v105-tie-knot";
  box(ch.torso,0,0.42,0.205,0.055,0.24,0.025,DARK,0.8).name="v105-tie";
  [-0.145,0.145].forEach(function(x){
    box(ch.torso,x,0.40,0.205,0.15,0.13,0.035,DARK,0.85).name="v105-chest-pocket";
    box(ch.torso,x,0.472,0.21,0.15,0.022,0.04,GOLD,0.4);});
  [-1,1].forEach(function(sd){
    var ep=box(ch.torso,0.27*sd,0.615,0,0.20,0.045,0.16,GOLD,0.4);
    ep.rotation.z=sd*-0.12;ep.name="v105-gold-epaulette";});
  try{var cord=new T.Mesh(new T.TorusGeometry(0.09,0.014,8,28),M(GOLD,0.4));
    cord.position.set(0.30,0.52,0.10);cord.rotation.y=0.4;cord.name="v105-gold-shoulder-cord";
    cord.castShadow=true;cord.frustumCulled=false;ch.torso.add(cord);}catch(e){}
  box(ch.hips,0,0.13,0.20,0.13,0.085,0.03,GOLD,0.35).name="v105-gold-buckle";
  /* gold cuffs + big pale C-hands */
  [[ch.armL,-1],[ch.armR,1]].forEach(function(pair){
    var elbow=pair[0].children[3],side=pair[1];if(!elbow)return;
    cyl(elbow,0,-0.235,0,0.068,0.068,0.055,GOLD,0.4).name="v105-gold-cuff";
    sph(elbow,0,-0.37,0.015,0.088,0.108,0.072,PALE,0.55).name="v105-big-pale-hand";
    var th=sph(elbow,-0.075*side,-0.34,0.045,0.038,0.062,0.04,PALE,0.55);
    th.rotation.z=side*0.5;th.name="v105-hand-thumb";});
  /* big thigh cargo pockets, segmented shin guards, big rounded shoes */
  [[ch.legL,-1],[ch.legR,1]].forEach(function(pair){
    var leg=pair[0],side=pair[1],knee=leg.children[2];if(!knee)return;
    box(leg,0.10*side,-0.22,0.01,0.05,0.19,0.15,DARK,0.85).name="v105-cargo-pocket";
    cyl(knee,0,-0.17,0,0.078,0.082,0.10,DARK,0.8).name="v105-shin-guard";
    cyl(knee,0,-0.31,0,0.072,0.076,0.09,DARK,0.8).name="v105-shin-guard-2";
    sph(knee,0,-0.465,0.075,0.098,0.062,0.175,DARK,0.6).name="v105-big-rounded-shoe";
    sph(knee,0,-0.50,0.075,0.10,0.028,0.18,0x1f3557,0.65).name="v105-shoe-sole";});
}
function buildCharacter(T,mat){
  var av=S.avatar,g=new T.Group();g.name="officer-character";g.visible=true;
  function M(c,r){var m=mat(c,r==null?0.8:r);
    try{m.emissive=new T.Color(c);m.emissiveIntensity=0.10;}catch(e){} /* never pure-black invisible */
    m.transparent=false;m.opacity=1;m.depthTest=true;m.depthWrite=true;m.side=T.DoubleSide;
    return m;}
  function sph(parent,x,y,z,rx,ry,rz,c,r){
    var m=new T.Mesh(new T.SphereGeometry(1,18,14) /* v105 lighter spheres for detailed character */,M(c,r));m.position.set(x,y,z);m.scale.set(rx,ry,rz);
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
  /* v105 detail helpers: seams, cuffs, straps, stitching */
  function ring(parent,x,y,z,r,tube,c){
    try{var m=new T.Mesh(new T.TorusGeometry(r,tube,8,28),M(c,0.85));
      m.position.set(x,y,z);m.rotation.x=Math.PI/2;m.castShadow=true;parent.add(m);return m;}catch(e){return null;}
  }
  function seam(parent,x,y,z,w,h,d){return box(parent,x,y,z,w,h,d,0x2b333d,0.95);}
  function stitch(parent,x,y,z,w,h,d){return box(parent,x,y,z,w,h,d,0x8a6d1f,0.9);}
  function strap(parent,x,y,z,w,h,d,c){var m=box(parent,x,y,z,w,h,d,c||0x05070a,0.95);return m;}
  function button(parent,x,y,z){return sph(parent,x,y,z,0.011,0.011,0.006,0xc9a227,0.35);}
  /* v105 human-like skin: subtle pore/noise canvas texture, warm subsurface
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
  /* v105 MOLLE grid: horizontal + vertical webbing, front and back */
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
  /* v105 range headset: ear cups + head band + mic boom */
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
    hair.scale.y*=av.hair==="buzz"?0.72:0.92; /* v105 fix: was =1, unit-sphere cone head */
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

  /* v105 human hair/beard strands: layered clumps, irregular hairline,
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
        tex.needsUpdate=true;shell.visible=true;procFace.visible=false;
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
    /* v105 arm anatomy + sleeve detail (after elbow: animator index safe) */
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
    /* v105 tactical glove: palm, knuckle pad, fingers, thumb */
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
    /* German flag patch on the upper arm (v105, per reference image):
       curved black-red-gold sleeve patch with gold border, wrapped on the
       outer upper arm so it follows arm swing; added last so the elbow
       child index used by the animator stays unchanged. */
    try{
      var fc=document.createElement("canvas");fc.width=256;fc.height=144;
      var fx=fc.getContext("2d");
      fx.fillStyle="#0a0a0a";fx.fillRect(0,0,256,48);
      fx.fillStyle="#dd0000";fx.fillRect(0,48,256,48);
      fx.fillStyle="#ffcc00";fx.fillRect(0,96,256,48);
      /* Iran flag patch below German patch (v105, per reference) */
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
    /* v105 leg anatomy + cargo trousers (after knee: animator index safe) */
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
    /* v105 tactical boot: sole, tread, heel, toe cap, shaft, tongue, laces */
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
  /* v105 AK held in hands at the armory/range (low-poly, original) */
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
  /* v105 normal mode: holstered training pistol + handcuffs on belt */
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
  g.scale.setScalar(safeHeight(av.height)*SECURITY103.scale); /* v105 big officer, same scale as partner */
  /* v105 visibility: no frustum culling on animated scaled parts, every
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
/* v105 companion character: same face/hair as the uploaded reference photo
   (assets/companion-face.webp crop, or window.COMPANION_FACE standalone),
   long dark-brown wavy hair, professional closed black security shirt,
   vest, trousers and boots — inspired by the photo, not sexualised.
   German + Iran flag patches on both upper arms, SECURITY patch, radio. */
function buildCompanion(T,mat){
  var g=new T.Group();g.name="companion-character";g.visible=true;
  var skin=0xe0ac7e,hairC=0x11100f,uni=SECURITY103.blue,vest=SECURITY103.darkBlue,gold=SECURITY103.gold; /* v105 blue uniform like officer */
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
        tex.needsUpdate=true;shell.visible=true;procFace.visible=false;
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
  /* v105 partner training weapon: holstered in normal mode, in hands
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
  g.scale.setScalar(SECURITY103.scale); /* v105 partner exactly officer scale */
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
  ch.g.scale.setScalar(SECURITY103.scale); /* v105 partner same scale */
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
  ch.torso.scale.set(1.22+breathe*0.009,1+breathe*0.009,1.15+breathe*0.014); /* v105 chunky torso */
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
  if(ch.holster)ch.holster.visible=true; /* holstered training weapon in normal mode */
  if(ch.cuffs)ch.cuffs.visible=true;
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
}


var DESTS=[
 {id:"citizens",fa:"مردم شهر · آموزش Fachkraft",de:"Bürger-Training",zone:"city",x:68,z:-1.8},
 {id:"academy",fa:"آکادمی Fachkraft",de:"Fachkraft-Akademie",zone:"city",x:51.5,z:-4.6},
 {id:"supermarket",fa:"سوپرمارکت",de:"Supermarkt",zone:"city",x:64,z:-4.6},
 {id:"weaponshop",fa:"مغازه اسلحه",de:"Waffengeschäft",zone:"city",x:77,z:-4.6},
 {id:"mall",fa:"مرکز خرید",de:"Einkaufszentrum",zone:"city",x:72,z:-4.6},
 {id:"office",fa:"دفتر امنیت",de:"Sicherheitsbüro",zone:"city",x:56,z:-4.6},
 {id:"home",fa:"خانه",de:"Zuhause",zone:"apartment",x:60,z:5.8}];
function currentDest(){return DESTS[(S&&S.destIdx)||0];}
function navTarget(){
  if(S.p.zone==="prison")return {x:120,z:3.8,fa:"در زندان",de:"Gefängnistür",final:currentDest()};
  var d=currentDest();
  if(S.p.zone==="apartment"&&d.zone==="city")return {x:0,z:5.6,fa:"در خروج به خیابان",de:"Ausgang zur Straße",final:d};
  if(S.p.zone==="city"&&d.zone==="apartment")return {x:60,z:5.8,fa:"در خانه",de:"Haustür",final:d};
  if(S.p.zone==="academy")return {x:106,z:5.6,fa:"خروج آکادمی به خیابان",de:"Akademie-Ausgang",final:d};
  return {x:d.x,z:d.z,fa:d.fa,de:d.de,final:d};
}
function navInfo(){
  var t=navTarget(),dx=t.x-S.p.x,dz=t.z-S.p.z;
  return {target:t,dist:Math.hypot(dx,dz),angle:Math.atan2(dx,dz)};
}

var LOVE_LINES=[
 {fa:"دوستت دارم؛ با تو حتی گشت شهر هم قشنگ است.",de:"Ich liebe dich; mit dir ist sogar die Streife schön."},
 {fa:"تو آرامش منی، همیشه کنارت می‌مانم.",de:"Du bist meine Ruhe, ich bleibe immer bei dir."},
 {fa:"لبخندت بهترین پاداش بعد از هر شیفت است.",de:"Dein Lächeln ist die beste Belohnung nach jeder Schicht."},
 {fa:"با هم خانه می‌سازیم، با هم تا قبولی می‌رویم.",de:"Zusammen bauen wir unser Zuhause und schaffen die Prüfung."},
 {fa:"عشق من، مراقب خودت باش؛ من همیشه اینجام.",de:"Meine Liebe, pass auf dich auf; ich bin immer da."}];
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
  commitOffense("punch");
  toast("👊💫 شهروند گیج روی زمین نشست و سالم بلند می‌شود؛ پلیس RP با آژیر می‌آید، امتیاز رفتار -۱۰ (حالا "+S.reputation+") · Polizei kommt mit Sirene, Verhalten -10. درس §32: مشت فقط دفاع مشروع در برابر حمله فعلی و غیرقانونی، نه بی‌دلیل! · Notwehr nur bei gegenwärtigem rechtswidrigem Angriff");
  companionSay("city",true);
}
function drawMinimap(){
  if(!S||!S.ov)return;
  var cv=S.ov.querySelector(".t3d-minimap");if(!cv)return;
  var c=cv.getContext("2d"),W=cv.width,H=cv.height;
  c.clearRect(0,0,W,H);
  c.fillStyle="rgba(10,16,24,.88)";c.beginPath();c.arc(W/2,H/2,W/2-3,0,7);c.fill();
  c.strokeStyle="#c9a227";c.lineWidth=5;c.stroke();
  c.save();c.beginPath();c.arc(W/2,H/2,W/2-6,0,7);c.clip();
  var city=S.p.zone==="city",academy=S.p.zone==="academy";
  function mx(x){return city?(x-50)/30*W:(academy?(x-99)/14*W:(x+7)/14*W);}
  function mz(z){return city?(z+7)/16*H:(z+5.5)/12*H;}
  c.fillStyle="#243447";c.fillRect(0,0,W,H);
  if(city){
    c.fillStyle="#3a3f47";c.fillRect(0,mz(1.9),W,mz(6.5)-mz(1.9)); /* main street */
    c.fillRect(mx(63.6),0,mx(66.4)-mx(63.6),H); /* cross street */
    c.fillStyle="#f5d76e";for(var i=0;i<8;i++)c.fillRect(8+i*32,mz(4.2)-2,18,4);
    c.fillStyle="#5a6b7d";
    [[51.5,-6,"آکادمی"],[56,-6,"دفتر"],[64,-6,"سوپر"],[72,-6,"مرکز"],[77,-6,"اسلحه"]].forEach(function(b){
      c.fillRect(mx(b[0]-2.2),mz(-7),mx(b[0]+2.2)-mx(b[0]-2.2),mz(-4.2)-mz(-7));
      c.fillStyle="#fff";c.font="bold 17px sans-serif";c.textAlign="center";
      c.fillText(b[2],mx(b[0]),mz(-5.4));c.fillStyle="#5a6b7d";});
    c.fillStyle="#7a5a3a";[53,59,70,76].forEach(function(x){c.fillRect(mx(x-1.6),mz(8),34,26);});
    c.fillStyle="#2e7d46";[54,60,68,74,79].forEach(function(x){c.beginPath();c.arc(mx(x),mz(-2.5),9,0,7);c.fill();});
    if(S.cityLife){S.cityLife.cars.forEach(function(car){
      c.fillStyle="#e8e8e8";c.fillRect(mx(car.g.position.x)-8,mz(car.g.position.z)-4,16,8);});
      S.cityLife.citizens.forEach(function(ci){
      c.fillStyle="#ffd9a0";c.beginPath();c.arc(mx(ci.g.position.x),mz(ci.g.position.z),4,0,7);c.fill();});}
    c.fillStyle="#ff4444";c.beginPath();c.arc(mx(65),mz(1.6),6,0,7);c.fill();
  }else if(academy){
    c.fillStyle="#1d2a3a";c.fillRect(mx(99.2),mz(-5),mx(112.8)-mx(99.2),mz(6.4)-mz(-5));
    c.fillStyle="#fff";c.font="bold 17px sans-serif";c.textAlign="center";
    c.fillText("🎓 آکادمی Fachkraft",W/2,34);
    c.font="bold 14px sans-serif";
    c.fillText("Recht",mx(101.5),mz(-3.2));c.fillText("Verhalten",mx(106),mz(-3.2));c.fillText("Konzept",mx(110.5),mz(-3.2));
    c.fillText("خروج ↓ شهر",W/2,H-24);
    c.fillStyle="#c9a227";c.fillRect(mx(105.3),mz(5.4),mx(106.7)-mx(105.3),8);
  }else{
    c.fillStyle="#9a6b43";c.fillRect(mx(-6.8),mz(-5),mx(6.8)-mx(-6.8),mz(6.4)-mz(-5));
    c.fillStyle="#fff";c.font="bold 18px sans-serif";c.textAlign="center";
    c.fillText("خانه · Wohnung",W/2,34);c.fillText("در خروج ↓ شهر",W/2,H-24);
    c.fillStyle="#c9a227";c.fillRect(mx(-0.7),mz(5.4),mx(0.7)-mx(-0.7),8);
  }
  if(S.policeSim&&city){
    S.policeSim.cars.forEach(function(car){c.fillStyle=car.armored?"#243d66":"#2f4d7d";c.fillRect(mx(car.x)-9,mz(car.z)-5,18,10);
      c.fillStyle="#d9a441";c.fillRect(mx(car.x)-9,mz(car.z)+2,18,2);
      c.fillStyle=Math.floor(performance.now()/180)%2?"#ff2a2a":"#2255ff";
      c.beginPath();c.arc(mx(car.x),mz(car.z)-2,3,0,7);c.fill();});
    S.policeSim.officers.forEach(function(o){c.fillStyle="#2255cc";c.beginPath();c.arc(mx(o.x),mz(o.z),6,0,7);c.fill();
      c.fillStyle="#fff";c.font="bold 9px sans-serif";c.textAlign="center";c.fillText("P",mx(o.x),mz(o.z)+3);});
    if(S.policeSim.heli.active){c.fillStyle="#f5d76e";c.font="bold 18px sans-serif";c.textAlign="center";
      c.fillText("🚁",mx(S.policeSim.heli.x),mz(S.policeSim.heli.z));}
  }
  if(S.p.zone==="prison"){c.fillStyle="#3a3f47";c.fillRect(mx(116.2),mz(-5),mx(123.8)-mx(116.2),mz(6.4)-mz(-5));
    c.strokeStyle="#d8d8d8";c.lineWidth=3;for(var bx=117;bx<=123;bx+=0.75){c.beginPath();c.moveTo(mx(bx),mz(3.8));c.lineTo(mx(bx),mz(6.2));c.stroke();}
    c.fillStyle="#fff";c.font="bold 17px sans-serif";c.textAlign="center";c.fillText("⛓️ زندان · Gefängnis",W/2,34);}
  if(S.comp){c.fillStyle="#2ecc71";c.beginPath();c.arc(mx(S.comp.x),mz(S.comp.z),8,0,7);c.fill();
    c.strokeStyle="#fff";c.lineWidth=3;c.stroke();}
  c.fillStyle="#f5d76e";c.beginPath();c.arc(mx(S.p.x),mz(S.p.z),10,0,7);c.fill();
  c.strokeStyle="#14100c";c.lineWidth=3;c.stroke();
  /* gold direction arrow to destination */
  try{var ni=navInfo(),ax=mx(S.p.x),ay=mz(S.p.z);
    var tx2=mx(ni.target.x),ty2=mz(ni.target.z);
    var aa=Math.atan2(ty2-ay,tx2-ax);
    c.strokeStyle="#f5d76e";c.lineWidth=6;c.beginPath();c.moveTo(ax,ay);
    c.lineTo(ax+Math.cos(aa)*52,ay+Math.sin(aa)*52);c.stroke();
    c.fillStyle="#f5d76e";c.beginPath();
    c.moveTo(ax+Math.cos(aa)*70,ay+Math.sin(aa)*70);
    c.lineTo(ax+Math.cos(aa+2.6)*44,ay+Math.sin(aa+2.6)*44);
    c.lineTo(ax+Math.cos(aa-2.6)*44,ay+Math.sin(aa-2.6)*44);c.closePath();c.fill();
    c.fillStyle="#ff2a2a";c.beginPath();c.arc(tx2,ty2,9,0,7);c.fill();
    c.strokeStyle="#fff";c.lineWidth=3;c.stroke();
  }catch(e){}
  c.fillStyle="#fff";c.font="bold 20px sans-serif";c.textAlign="center";c.fillText("N ↑",W/2,26);
  c.restore();
}
function animateCityLife(dt){
  if(!S||!S.cityLife)return;
  var L=S.cityLife;L.t+=dt;
  var phase=L.t%12,state=phase<5?"green":(phase<6?"yellow":(phase<11?"red":"yellow"));
  L.lights.forEach(function(li){
    li.red.emissiveIntensity=state==="red"?1.6:0.08;
    li.yellow.emissiveIntensity=state==="yellow"?1.6:0.08;
    li.green.emissiveIntensity=state==="green"?1.6:0.08;});
  L.cars.forEach(function(car){
    var stop=state!=="green"&&Math.abs(car.g.position.x-65)<7&&
      ((car.dir>0&&car.g.position.x<65)||(car.dir<0&&car.g.position.x>65));
    var sp=stop?0:car.speed;
    car.g.position.x+=car.dir*sp*dt;
    car.wheels.forEach(function(w){w.rotation.z-=car.dir*sp*dt*2.4;});
    if(car.g.position.x>83)car.g.position.x=47;
    if(car.g.position.x<47)car.g.position.x=83;});
  L.citizens.forEach(function(ci,i){
    if(ci.stunT>0){ci.stunT-=dt;ci.g.rotation.x=-0.9*Math.min(1,ci.stunT);
      if(ci.stunT<=0)ci.g.rotation.x=0;return;}
    if(ci.walk){
      ci.g.position.x+=ci.dir*ci.speed*dt;
      if(ci.g.position.x>79){ci.dir=-1;}if(ci.g.position.x<51){ci.dir=1;}
      ci.g.rotation.y=ci.dir>0?Math.PI/2:-Math.PI/2;
      ci.phase+=dt*7;
    }else{
      ci.phase+=dt*1.6;
      ci.g.rotation.y=ci.baseYaw+Math.sin(L.t*0.7+i)*0.25; /* socializing */
    }
    var sw=Math.sin(ci.phase)*(ci.walk?0.55:0.12);
    if(ci.armL)ci.armL.rotation.x=sw;if(ci.armR)ci.armR.rotation.x=-sw;
    if(ci.legL)ci.legL.rotation.x=-sw*0.8;if(ci.legR)ci.legR.rotation.x=sw*0.8;
    ci.g.position.y=Math.abs(Math.sin(ci.phase))*(ci.walk?0.035:0.008);});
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
  if(!p.sitting&&S.colliders)S.colliders.forEach(function(c){
    if(p.x>c.minX-0.32&&p.x<c.maxX+0.32&&p.z>c.minZ-0.32&&p.z<c.maxZ+0.32){
      var dl=p.x-(c.minX-0.32),dr=(c.maxX+0.32)-p.x,dn=p.z-(c.minZ-0.32),df=(c.maxZ+0.32)-p.z;
      var m=Math.min(dl,dr,dn,df);
      if(m===dl)p.x=c.minX-0.32;else if(m===dr)p.x=c.maxX+0.32;else if(m===dn)p.z=c.minZ-0.32;else p.z=c.maxZ+0.32;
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
  /* Mature realistic animation (v105): blended walk/run/sprint gait with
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
  ch.torso.scale.set(1.22+breathe*0.010,1+breathe*0.010,1.15+breathe*0.016); /* v105 chunky chest */
  ch.armL.position.y=0.54+breathe*0.006*(1-A.move*0.5); /* shoulders rise with breath */
  ch.armR.position.y=0.54+breathe*0.006*(1-A.move*0.5);
  ch.headG.position.y=0.80+breathe*0.0035*(1-A.move); /* v105 big head raised */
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
  if(ch.ak)ch.ak.visible=nearArmory||!!S.range||S.weaponT>0;if(ch.holster)ch.holster.visible=true;if(ch.cuffs)ch.cuffs.visible=true;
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
  animateCompanion(dt);animateCityLife(dt);syncWanted3D(dt);
  if(S.navArrow){var ni3=navInfo();
    S.navArrow.position.set(p.x,3.35+Math.sin(performance.now()/320)*0.07,p.z);
    S.navArrow.rotation.y=ni3.angle;
    S.navArrow.visible=ni3.dist>=2.2;} /* partner + living city */
  /* third-person camera v105: safe solver, look at midpoint of both */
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
  S.renderer.render(S.scene,S.camera);
  /* v105 watchdog: if either character projects outside/behind camera,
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
function init2D(){
  var cv=document.createElement("canvas");cv.className="t3d-canvas2d";cv.style.cssText="position:absolute;inset:0;width:100%;height:100%;background:#c9a87c";S.stage.style.background="linear-gradient(#bfe3ff,#eef7ff)";S.stage.appendChild(cv);S.cv=cv;try{render2D();}catch(e){}
}
function render2D(){
  var cv=S.cv;if(!cv)return;
  var w=S.stage.clientWidth||innerWidth,h=S.stage.clientHeight||innerHeight;
  if(cv.width!==w){cv.width=w;cv.height=h;}
  var c=cv.getContext("2d"),p=S.p,scale=Math.min(w,h)/6.1; /* v105 2D characters much larger */
  var ox=w/2-p.x*scale,oy=h/2-p.z*scale;
  c.fillStyle=p.zone==="city"?"#7fb069":"#c9a87c";c.fillRect(0,0,w,h);
  function rect(x,z,rw,rd,col){c.fillStyle=col;c.fillRect(ox+(x-rw/2)*scale,oy+(z-rd/2)*scale,rw*scale,rd*scale);}
  if(p.zone==="academy"){rect(106,0.6,14,12,"#1d2a3a");rect(101.5,-3.4,3.6,3,"#0e3b2e");rect(106,-3.4,3.6,3,"#274156");rect(110.5,-3.4,3.6,3,"#3a2c14");rect(106,1.9,3.2,0.4,"#c9a227");rect(106,6.4,2.4,0.5,"#c9a227");}
  else if(p.zone==="apartment"){rect(0,0.6,14,12,"#c9a87c");rect(0,0.6,6,4,"#8a2f3b");rect(-4.6,-3.4,2.2,3.4,"#33455e");rect(4.4,-3.9,2.4,1.1,"#4a3826");rect(-5.6,1.8,1.4,2.6,"#5a4632");rect(5.9,2.2,1.3,1.2,"#b9c4cc");rect(6.35,-0.8,0.9,1.5,"#3d4a55");rect(0.4,3.7,3.2,1.2,"#2e4a3a");rect(0,6.4,2.4,0.5,"#c9a227");}
  else{rect(65,1,34,16,"#5c6658");rect(65,4.2,34,4.6,"#2c2f33");rect(64,2.6,4.4,1.9,"#16283f");rect(56,-7,5,4,"#8d99ae");rect(72,-7,6,4,"#a26769");rect(60,6.2,2.4,0.5,"#c9a227");}
  INTERACTS.forEach(function(it){if(p.zone==="city"&&!(it.x>40&&it.x<90))return;if(p.zone==="academy"&&it.x<90)return;if(p.zone==="apartment"&&it.x>40)return;
    c.strokeStyle="rgba(201,162,39,.8)";c.beginPath();c.arc(ox+it.x*scale,oy+it.z*scale,it.r*scale*0.55,0,7);c.stroke();});
  var bob=p.moving?Math.sin(p.phase*2)*3:0;
  c.save();c.translate(ox+p.x*scale,oy+p.z*scale-bob-p.y*scale*0.5);c.rotate(p.heading);
  c.fillStyle=S.avatar.uniform;c.beginPath();c.arc(0,0,scale*0.34,0,7);c.fill();
  c.fillStyle=S.avatar.skin;c.beginPath();c.arc(0,scale*0.1,scale*0.2,0,7);c.fill();
  c.fillStyle=S.avatar.hairColor;c.beginPath();c.arc(0,-scale*0.05,scale*0.2,Math.PI,0);c.fill();
  /* German flag sleeve patches (v105) on both upper arms, 2D fallback */
  [-1,1].forEach(function(sd){var px2=sd*scale*0.30,py2=-scale*0.10,pw=scale*0.13,ph=scale*0.045;
    c.fillStyle="#0a0a0a";c.fillRect(px2-pw/2,py2,pw,ph);
    c.fillStyle="#dd0000";c.fillRect(px2-pw/2,py2+ph,pw,ph);
    c.fillStyle="#ffcc00";c.fillRect(px2-pw/2,py2+ph*2,pw,ph);
    c.strokeStyle="#c9a227";c.lineWidth=1;c.strokeRect(px2-pw/2,py2,pw,ph*3);
    var iy2=py2+ph*3+2;
    c.fillStyle="#239f40";c.fillRect(px2-pw/2,iy2,pw,ph);
    c.fillStyle="#ffffff";c.fillRect(px2-pw/2,iy2+ph,pw,ph);
    c.fillStyle="#da0000";c.fillRect(px2-pw/2,iy2+ph*2,pw,ph);
    c.strokeRect(px2-pw/2,iy2,pw,ph*3);});
  c.restore();
  if(S.comp){var cc=S.comp,cbob=cc.moving?Math.sin((cc.phase||0)*2)*3:0;
    c.save();c.translate(ox+cc.x*scale,oy+cc.z*scale-cbob);c.rotate(cc.heading);
    c.fillStyle="#3a2417";c.beginPath();c.arc(0,-scale*0.10,scale*0.30,0,7);c.fill(); /* long hair */
    c.fillStyle="#2f4d7d";c.beginPath();c.arc(0,0,scale*0.32,0,7);c.fill();          /* v105 blue uniform */
    c.fillStyle="#e0ac7e";c.beginPath();c.arc(0,scale*0.09,scale*0.19,0,7);c.fill(); /* face */
    c.fillStyle="#3a2417";c.beginPath();c.arc(0,-scale*0.06,scale*0.20,Math.PI,0);c.fill();
    [-1,1].forEach(function(sd){var px2=sd*scale*0.28,py2=-scale*0.10,pw=scale*0.12,ph=scale*0.042;
      c.fillStyle="#0a0a0a";c.fillRect(px2-pw/2,py2,pw,ph);
      c.fillStyle="#dd0000";c.fillRect(px2-pw/2,py2+ph,pw,ph);
      c.fillStyle="#ffcc00";c.fillRect(px2-pw/2,py2+ph*2,pw,ph);
      c.strokeStyle="#c9a227";c.lineWidth=1;c.strokeRect(px2-pw/2,py2,pw,ph*3);
      var iy2=py2+ph*3+2;
      c.fillStyle="#239f40";c.fillRect(px2-pw/2,iy2,pw,ph);
      c.fillStyle="#ffffff";c.fillRect(px2-pw/2,iy2+ph,pw,ph);
      c.fillStyle="#da0000";c.fillRect(px2-pw/2,iy2+ph*2,pw,ph);
      c.strokeRect(px2-pw/2,iy2,pw,ph*3);});
    c.restore();
    c.fillStyle="#f5d76e";c.font="bold 12px Tahoma,sans-serif";c.textAlign="center";
    c.fillText(COMPANION_NAME_FA,ox+cc.x*scale,oy+cc.z*scale-scale*0.48);}
  if(p.zone==="city"){ /* v105 parked/stolen blue police cars in 2D too */
    PARKED_POLICE.forEach(function(pc,i){
      if(S.driving&&S.stolenCar===i)return;
      c.save();c.translate(ox+pc.x*scale,oy+pc.z*scale);c.rotate(pc.heading);
      c.fillStyle="#2f4d7d";c.fillRect(-scale*0.9,-scale*0.42,scale*1.8,scale*0.84);
      c.fillStyle="#d9a441";c.fillRect(-scale*0.9,scale*0.18,scale*1.8,scale*0.10);
      c.beginPath();c.arc(scale*0.35,0,scale*0.13,0,7);c.fill();
      var fl3=Math.floor(performance.now()/180)%2;
      c.fillStyle=fl3?"#ff2a2a":"#7a1010";c.fillRect(-scale*0.32,-scale*0.16,scale*0.28,scale*0.32);
      c.fillStyle=fl3?"#102a7a":"#2255ff";c.fillRect(-scale*0.02,-scale*0.16,scale*0.28,scale*0.32);
      c.restore();});
    if(S.driving){c.save();c.translate(ox+S.carX*scale,oy+S.carZ*scale);c.rotate(S.carHeading);
      c.fillStyle=S.stolenCar!=null?"#2f4d7d":"#16283f";
      c.fillRect(-scale*0.95,-scale*0.45,scale*1.9,scale*0.9);
      c.fillStyle="#d9a441";c.fillRect(-scale*0.95,scale*0.20,scale*1.9,scale*0.10);
      if(S.stolenCar!=null){c.beginPath();c.arc(scale*0.35,0,scale*0.14,0,7);c.fill();
        var fl4=Math.floor(performance.now()/180)%2;
        c.fillStyle=fl4?"#ff2a2a":"#7a1010";c.fillRect(-scale*0.34,-scale*0.17,scale*0.30,scale*0.34);
        c.fillStyle=fl4?"#102a7a":"#2255ff";c.fillRect(-scale*0.02,-scale*0.17,scale*0.30,scale*0.34);}
      c.restore();}
  }
  if(S.policeSim&&p.zone==="city"){
    S.policeSim.cars.forEach(function(car){c.save();c.translate(ox+car.x*scale,oy+car.z*scale);c.rotate(car.heading);
      c.fillStyle=car.armored?"#243d66":"#2f4d7d";c.fillRect(-scale*0.9,-scale*0.42,scale*1.8,scale*0.84);
      c.fillStyle="#d9a441";c.fillRect(-scale*0.9,scale*0.18,scale*1.8,scale*0.10); /* gold stripe */
      c.beginPath();c.arc(scale*0.35,0,scale*0.13,0,7);c.fill();                      /* gold badge */
      var fl2=Math.floor(performance.now()/180)%2;
      c.fillStyle=fl2?"#ff2a2a":"#7a1010";c.fillRect(-scale*0.32,-scale*0.16,scale*0.28,scale*0.32);
      c.fillStyle=fl2?"#102a7a":"#2255ff";c.fillRect(-scale*0.02,-scale*0.16,scale*0.28,scale*0.32);
      c.restore();});
    S.policeSim.officers.forEach(function(o){c.fillStyle="#173a7a";c.beginPath();c.arc(ox+o.x*scale,oy+o.z*scale,scale*0.30,0,7);c.fill();
      c.fillStyle="#e0ac7e";c.beginPath();c.arc(ox+o.x*scale,oy+o.z*scale-scale*0.05,scale*0.17,0,7);c.fill();
      c.fillStyle="#fff";c.font="bold 11px sans-serif";c.textAlign="center";c.fillText("POLIZEI",ox+o.x*scale,oy+o.z*scale+scale*0.48);});
    if(S.policeSim.heli.active){c.font="34px sans-serif";c.textAlign="center";
      c.fillText("🚁",ox+S.policeSim.heli.x*scale,oy+S.policeSim.heli.z*scale-50);}
  }
  if(p.zone==="prison"){
    c.fillStyle="#4a5058";c.fillRect(ox+116.2*scale,oy-5*scale,7.6*scale,11.4*scale);
    c.strokeStyle="#e8e8e8";c.lineWidth=5;
    for(var bx2=117;bx2<=123;bx2+=0.65){c.beginPath();c.moveTo(ox+bx2*scale,oy+3.7*scale);c.lineTo(ox+bx2*scale,oy+6.3*scale);c.stroke();}
    c.fillStyle="#fff";c.font="bold 20px sans-serif";c.textAlign="center";
    c.fillText("⛓️ زندان · Gefängnis",w/2,74);
  }
  if(S.tapTarget){c.strokeStyle="#f5d76e";c.lineWidth=3;c.beginPath();
    c.arc(ox+S.tapTarget.x*scale,oy+S.tapTarget.z*scale,14,0,7);c.stroke();}
  if(S.faceView){var fx=w/2,fy=h*0.42,fr=Math.min(w,h)*0.22;
    c.fillStyle=S.avatar.skin;c.beginPath();c.arc(fx,fy,fr,0,7);c.fill();
    c.fillStyle=S.avatar.hairColor;c.beginPath();c.arc(fx,fy-fr*0.55,fr*0.85,Math.PI,0);c.fill();
    if(S.avatar.beard){c.beginPath();c.arc(fx,fy+fr*0.45,fr*0.72,0,Math.PI);c.fill();}
    c.fillStyle="#14100c";[-0.36,0.36].forEach(function(s2){c.beginPath();c.arc(fx+s2*fr,fy-fr*0.08,fr*0.07,0,7);c.fill();});
    c.fillStyle="#fff";c.font="bold 16px sans-serif";c.textAlign="center";
    c.fillText("دیدن چهره · Gesicht",fx,fy+fr+30);}
  c.fillStyle="#fff";c.font="bold 15px sans-serif";c.textAlign="center";
  c.fillText(p.sitting?"نشسته · Sitzen":(S.input.crouch?"چمباتمه · Hocken":S.input.run?"دویدن · Laufen":"راه رفتن · Gehen"),w/2,44);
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
  var r=S.rewards;
  if(r.claimed[key])return {xp:0,euro:0,msg:" · امروز قبلاً گرفتی، تکرار جایزه ندارد · Heute schon erhalten"};
  xp=Math.min(xp||0,Math.max(0,30-r.xpToday));
  euro=Math.min(euro||0,Math.max(0,1500-r.euroToday));
  if(!xp&&!euro)return {xp:0,euro:0,msg:" · سقف جایزه امروز پر شد · Tageslimit erreicht"};
  var givenXp=0;
  if(xp){
    try{if(window.CourseXP)givenXp=CourseXP.award(xp,domain);}catch(e){}
    if(!window.CourseXP){givenXp=xp;r.xpTotal+=xp;}
  }
  var givenEuro=euro?walletEarn(euro,fa,de):0;
  r.claimed[key]=1;r.xpToday+=givenXp;r.euroToday+=givenEuro;saveRewards();refreshHudStats();
  var parts=[];
  if(givenXp)parts.push("+"+givenXp+" XP");
  if(givenEuro)parts.push("+"+walletFmt(givenEuro));
  return {xp:givenXp,euro:givenEuro,msg:parts.length?(" · جایزه: "+parts.join(" · ")):""};
}
/* ---------- training armory + optional shooting range (v105) ----------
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
function walletBalance(){try{if(window.GameWallet)return GameWallet.balance();}catch(e){}return S.rangeSave.money;}
function walletFmt(n){try{if(window.GameWallet)return GameWallet.fmt(n);}catch(e){}return Math.round(n).toLocaleString("de-DE")+" €";}
function walletSpend(amount,fa,de){
  try{if(window.GameWallet)return GameWallet.spend(amount,fa,de);}catch(e){}
  if(S.rangeSave.money<amount)return false;S.rangeSave.money-=amount;saveRangeSave();return true;
}
function walletEarn(amount,fa,de){
  try{if(window.GameWallet)return GameWallet.earn(amount,fa,de,true);}catch(e){}
  S.rangeSave.money+=amount;saveRangeSave();return amount;
}
function energyNow(){try{if(window.GameWallet)return GameWallet.energy().energy;}catch(e){}return S.rangeSave.energy;}
function energyUse(amount){
  try{if(window.GameWallet)return GameWallet.useEnergy(amount);}catch(e){}
  var used=Math.min(S.rangeSave.energy,amount);S.rangeSave.energy-=used;saveRangeSave();return used;
}
function energyAdd(amount){
  try{if(window.GameWallet)return GameWallet.addEnergy(amount,"استراحت و غذا","Ruhe und Essen",true);}catch(e){}
  var before=S.rangeSave.energy;S.rangeSave.energy=Math.min(100,S.rangeSave.energy+amount);saveRangeSave();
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
}
function openArmory(resultMsg){
  if(!S)return;S.uiOpen=true;S.input.x=0;S.input.z=0;S.tapTarget=null;
  var box=S.ov.querySelector(".t3d-armory");box.hidden=false;
  var xp=0;try{if(window.CourseXP)xp=CourseXP.state().total||0;}catch(e){}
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
   '<p><b>موجودی: <span dir="ltr">'+walletFmt(walletBalance())+'</span> · انرژی '+energyNow()+'/۱۰۰ · بهترین امتیاز '+S.rangeSave.best+'</b></p>'+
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
    /* v105 realistic layered shot: supersonic crack + muzzle blast body +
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
  /* v105: officer at the range — black tactical uniform, headset, German+Iran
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
  /* v105 legs, cargo trousers, knee pad, laced boot, belt, backpack */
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
  /* v105: partner beside the officer at the range — long dark-brown hair,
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
/* ---------- v105 cinematic: 24s officer enters, equips, shoots ---------- */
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
  return '<button class="act home-mission-main" onclick="openThree3D()">🎮 دنیای سه‌بعدی v105 · مرد و زن همیشه با هم · آموزش Fachkraft با شهروندان شهر · پلیس RP و ستاره تعقیب · 3D-Welt · Third-Person</button>'+companionHtml();
}
window.Three3D={open:open,close:close,homeHtml:homeHtml,stepPhysics:stepPhysics,recoverPlayer:recoverPlayer,nearestInteract:nearestInteract,RANGE_GUNS:RANGE_GUNS,rangeHitPoints:rangeHitPoints,rangeReward:rangeReward,exactAim:exactAim,CINEMA_DURATION:CINEMA_DURATION,cinemaPhase:cinemaPhase,startCinema:startCinema,openArmory:openArmory,companionHtml:companionHtml,companionTalk:companionTalk,companionStep:companionStep,companionLine:companionLine,COMPANION_KEY:COMPANION_KEY};
window.openThree3D=open;
})();

