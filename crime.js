"use strict";
/* v107 Crime Observation — security sees a crime in a realistic game
   environment and executes the response step by step:
   observe -> assess -> alarm -> de-escalate -> §127 decision ->
   handcuff decision -> macro report -> police handover. XP reward. */
(function(){
var KEY="ihk-crime-observation-v107";var OLD_KEY="ihk-crime-observation-v106";
var STEPS=[
 {id:"observe",icon:"👀",fa:"۱) مشاهده جرم",de:"1. Tat beobachten"},
 {id:"assess",icon:"🧠",fa:"۲) ارزیابی خطر و جرم",de:"2. Gefahr und Tat bewerten"},
 {id:"alarm",icon:"📞",fa:"۳) هشدار و تماس پلیس",de:"3. Alarm und Polizei rufen"},
 {id:"deescalate",icon:"🕊️",fa:"۴) آرام‌سازی و حفاظت مردم",de:"4. Deeskalieren und Menschen schützen"},
 {id:"detain",icon:"🛑",fa:"۵) تصمیم بازداشت موقت §127",de:"5. Vorläufige Festnahme §127 entscheiden"},
 {id:"handcuff",icon:"⛓️",fa:"۶) تصمیم دستبند",de:"6. Handschellen entscheiden"},
 {id:"macro",icon:"🧾",fa:"۷) ماکرو و ثبت گزارش",de:"7. Makro und Bericht registrieren"},
 {id:"handover",icon:"🚔",fa:"۸) تحویل به پلیس",de:"8. Übergabe an die Polizei"}
];
var SCENARIOS=[
 {id:"theft",icon:"🛒",fa:"دزدی تازه در سوپرمارکت",de:"Frischer Diebstahl im Supermarkt",placeFa:"سوپرمارکت",placeDe:"Supermarkt",map:[72,30],img:"assets/theft.webp",
  crimeFa:"مردی گوشی را در جیب گذاشت، از صندوق بدون پرداخت گذشت و به سمت خروجی فرار می‌کند؛ هویتش معلوم نیست.",
  crimeDe:"Ein Mann steckt ein Handy ein, passiert die Kasse ohne zu bezahlen und flüchtet zum Ausgang; seine Identität ist unbekannt.",
  para:"§242 StGB Diebstahl · §127 Abs. 1 StPO",
  observe:["از فاصله امن مشاهده کن، زمان، لباس، جهت فرار و شاهدان را به خاطر بسپار","مشاهده aus sicherer Entfernung: Zeit, Kleidung, Fluchtrichtung und Zeugen merken"],
  assess:["جرم تازه است، فرار و هویت نامعلوم وجود دارد؛ خطر برای مردم کم است","Frische Tat, Flucht und unbekannte Identität; geringe Gefahr für andere"],
  alarm:["همکار و مرکز را خبر کن و فوراً پلیس 110 را با 5W صدا بزن","Kollegen/Zentrale informieren und sofort Polizei 110 mit 5W rufen"],
  deescalate:["آرام صدا بزن: «بایستید، پلیس خبر شده» و مردم را از مسیر دور کن","Ruhig ansprechen: „Bleiben Sie stehen, Polizei ist informiert“, Menschen aus dem Weg führen"],
  detainLegal:true,detain:["بله: جرم تازه + فرار/هویت نامعلوم؛ متناسب نگه دار تا پلیس برسد","Ja: frische Tat + Flucht/unbekannte Identität; verhältnismäßig festhalten bis Polizei kommt"],
  handcuffLegal:true,handcuff:["فقط اگر برای جلوگیری از فرار لازم و متناسب است؛ بدون خشونت اضافی و کنترل مداوم","Nur wenn zur Fluchtverhinderung nötig und verhältnismäßig; ohne übermäßige Gewalt, ständig kontrollieren"],
  macro:["Am [Uhrzeit] beobachtete ich einen frischen Diebstahl. Die Person flüchtete, ihre Identität war unbekannt. Ich hielt sie verhältnismäßig fest und informierte sofort die Polizei.",
         "ساعت ... دزدی تازه را دیدم. شخص فرار می‌کرد و هویتش معلوم نبود. متناسب نگهش داشتم و فوراً پلیس را خبر کردم."],
  handover:["مظنون، گوشی به‌عنوان مدرک و شاهدان را به پلیس تحویل بده و گزارش را امضا کن","Verdächtigen, Handy als Beweismittel und Zeugen an Polizei übergeben, Bericht unterschreiben"],xp:20,euro:400},
 {id:"armed",icon:"🔫",fa:"سرقت مسلحانه در فروشگاه",de:"Bewaffneter Raub im Geschäft",placeFa:"فروشگاه / بانک",placeDe:"Geschäft / Bank",map:[50,18],img:"assets/reception-forced.webp",
  crimeFa:"فرد مسلح با تهدید پول می‌خواهد. مردم داخل‌اند و خطر جانی بالاست.",
  crimeDe:"Eine bewaffnete Person fordert unter Drohung Geld. Kunden sind im Raum, Lebensgefahr ist hoch.",
  para:"§249/§250 StGB Raub / schwerer Raub · Eigenschutz",
  observe:["پنهان و امن مشاهده کن: چهره، لباس، اسلحه، خودرو و جهت فرار؛ قهرمان‌بازی نکن","Aus sicherer Deckung beobachten: Gesicht, Kleidung, Waffe, Fahrzeug, Fluchtrichtung; kein Heldentum"],
  assess:["خطر جانی فوری؛ پول مهم نیست، جان مردم مهم است","Akute Lebensgefahr; Geld ist unwichtig, Menschenleben zählen"],
  alarm:["بی‌صدا هشدار بده، پلیس 110 و مرکز را فوراً خبر کن، مردم را دور کن","Still Alarm auslösen, sofort Polizei 110/Zentrale rufen, Menschen wegführen"],
  deescalate:["مقاومت نکن، دستورهای سارق را برای حفظ جان اجرا کن و کسی را تحریک نکن","Nicht widerstehen, Anweisungen zum Schutz des Lebens befolgen, niemanden provozieren"],
  detainLegal:false,detain:["نه: در برابر اسلحه بازداشت نکن؛ مشاهده کن و منتظر پلیس بمان","Nein: Gegen eine Waffe nicht festnehmen; beobachten und auf Polizei warten"],
  handcuffLegal:false,handcuff:["نه: دستبند نزن و نزدیک نشو؛ فقط مشخصات و مسیر فرار را ثبت کن","Nein: Keine Handschellen, nicht annähern; nur Beschreibung und Fluchtweg notieren"],
  macro:["Am [Uhrzeit] beobachtete ich einen bewaffneten Raub. Zum Schutz der Kunden leistete ich keinen Widerstand, löste still Alarm aus und informierte sofort die Polizei.",
         "ساعت ... سرقت مسلحانه را دیدم. برای حفظ جان مشتری‌ها مقاومت نکردم، بی‌صدا هشدار دادم و فوراً پلیس را خبر کردم."],
  handover:["صحنه را دست نزن، شاهدان را نگه دار، فیلم و مشخصات را به پلیس تحویل بده","Tatort nicht verändern, Zeugen halten, Video und Beschreibung an Polizei übergeben"],xp:25,euro:500},
 {id:"vandalism",icon:"🪑",fa:"تخریب صندلی در بیمارستان",de:"Sachbeschädigung im Krankenhaus",placeFa:"بیمارستان",placeDe:"Krankenhaus",map:[24,34],img:"assets/forced-entry.webp",
  crimeFa:"بیمار شناخته‌شده صندلی سالن انتظار را شکست؛ حالا آرام شده و هویتش معلوم است.",
  crimeDe:"Ein bekannter Patient zerstörte einen Stuhl im Wartebereich; jetzt ist er ruhig, seine Identität ist bekannt.",
  para:"§303 StGB Sachbeschädigung · Hausrecht",
  observe:["از فاصله امن ببین، بیماران را دور کن و زمان و شاهدان را ثبت کن","Aus sicherer Entfernung beobachten, Patienten wegführen, Zeit und Zeugen notieren"],
  assess:["تخریب مال دیگری رخ داده، ولی حمله فعلی و فرار وجود ندارد","Sachbeschädigung ist geschehen, aber kein aktueller Angriff und keine Flucht"],
  alarm:["مسئول شیفت و در صورت نیاز پلیس را خبر کن و Hausrecht را اعلام کن","Schichtleitung und bei Bedarf Polizei informieren, Hausrecht ankündigen"],
  deescalate:["آرام صحبت کن، کمک پزشکی پیشنهاد بده و از تحریک و تماس بدنی پرهیز کن","Ruhig sprechen, medizinische Hilfe anbieten, Provokation und Körperkontakt vermeiden"],
  detainLegal:false,detain:["نه: هویت معلوم و فرار نیست؛ شرایط §127 کامل نیست","Nein: Identität bekannt und keine Flucht; §127-Bedingungen nicht erfüllt"],
  handcuffLegal:false,handcuff:["نه: دستبند لازم و متناسب نیست؛ فقط گزارش و تحویل اطلاعات به پلیس","Nein: Handschellen nicht nötig/verhältnismäßig; nur Bericht und Informationen an Polizei"],
  macro:["Am [Uhrzeit] beschädigte eine bekannte Person einen Stuhl im Wartebereich. Es bestand keine Fluchtgefahr. Ich deeskalierte, informierte die Schichtleitung und dokumentierte Zeugen.",
         "ساعت ... فرد شناخته‌شده صندلی را تخریب کرد. خطر فرار نبود. آرام‌سازی کردم، مسئول شیفت را خبر کردم و شاهدان را ثبت کردم."],
  handover:["عکس خسارت، شاهدان و مشخصات معلوم را به پلیس/مدیریت تحویل بده","Schadensfoto, Zeugen und bekannte Daten an Polizei/Leitung übergeben"],xp:15,euro:300},
 {id:"assault",icon:"🥊",fa:"حمله در پارک",de:"Körperverletzung im Park",placeFa:"پارک شهر",placeDe:"Stadtpark",map:[82,62],img:"assets/notwehr.webp",
  crimeFa:"مردی همین حالا به شهروند مشت می‌زند؛ قربانی روی زمین است و مهاجم می‌خواهد فرار کند.",
  crimeDe:"Ein Mann schlägt gerade einen Bürger; das Opfer liegt am Boden, der Täter will flüchten.",
  para:"§223 StGB Körperverletzung · §32 StGB Nothilfe · §127 StPO",
  observe:["سریع صحنه، مهاجم، قربانی و شاهدان را ببین و فاصله امن بگیر","Szene, Täter, Opfer und Zeugen schnell erfassen, sicheren Abstand halten"],
  assess:["حمله فعلی و غیرقانونی است؛ کمک به قربانی و توقف حمله لازم است","Gegenwärtiger rechtswidriger Angriff; Opferhilfe und Angriff stoppen sind nötig"],
  alarm:["پلیس 110 و در صورت آسیب اورژانس 112 را با 5W خبر کن","Polizei 110 und bei Verletzung Rettungsdienst 112 mit 5W rufen"],
  deescalate:["با صدای بلند دستور توقف بده، مردم را دور کن و فقط متناسب برای دفع حمله مداخله کن","Laut Stopp rufen, Menschen wegführen und nur verhältnismäßig zur Abwehr eingreifen"],
  detainLegal:true,detain:["بله: جرم تازه و فرار؛ اگر امن و متناسب است تا رسیدن پلیس نگه دار","Ja: frische Tat und Flucht; wenn sicher und verhältnismäßig, bis Polizei festhalten"],
  handcuffLegal:true,handcuff:["فقط برای جلوگیری از فرار/حمله دوباره و متناسب؛ تنفس و وضعیتش را کنترل کن","Nur zur Verhinderung von Flucht/erneutem Angriff und verhältnismäßig; Atmung und Zustand kontrollieren"],
  macro:["Am [Uhrzeit] sah ich einen gegenwärtigen Angriff im Park. Ich rief Polizei und Rettungsdienst, leistete Nothilfe und hielt den flüchtenden Täter verhältnismäßig fest.",
         "ساعت ... حمله فعلی در پارک را دیدم. پلیس و اورژانس را خبر کردم، کمک دفاعی دادم و مهاجم در حال فرار را متناسب نگه داشتم."],
  handover:["مهاجم را به پلیس و قربانی را به اورژانس تحویل بده؛ شاهدان را معرفی کن","Täter an Polizei, Opfer an Rettungsdienst übergeben; Zeugen benennen"],xp:25,euro:500},
 {id:"burglary",icon:"🏭",fa:"ورود اجباری به انبار",de:"Einbruch ins Lager",placeFa:"انبار کارخانه",placeDe:"Werkslager",map:[18,72],img:"assets/forced-entry.webp",
  crimeFa:"در انبار شکسته شده و فرد ناشناس با جعبه بیرون می‌آید؛ تنها هستی و داخل ساختمان تاریک است.",
  crimeDe:"Die Lagertür ist aufgebrochen, eine unbekannte Person kommt mit einer Kiste heraus; du bist allein, innen ist es dunkel.",
  para:"§123 StGB Hausfriedensbruch · §243 StGB besonders schwerer Diebstahl · §127 StPO",
  observe:["بیرون و در جای امن مشاهده کن، وارد ساختمان تاریک نشو و مشخصات را ثبت کن","Draußen an sicherem Ort beobachten, dunkles Gebäude nicht betreten, Beschreibung notieren"],
  assess:["ورود اجباری و احتمال دزدی؛ خطر همدست و اسلحه نامعلوم است","Gewaltsamer Zutritt und möglicher Diebstahl; Komplizen/Waffe unbekannt"],
  alarm:["فوراً پلیس 110، مرکز و مسئول شیفت را خبر کن و خروجی‌ها را زیر نظر بگیر","Sofort Polizei 110, Zentrale und Schichtleitung rufen, Ausgänge beobachten"],
  deescalate:["از فاصله امن اعلام کن پلیس در راه است؛ درگیر نشو و راه فرار مردم را باز نگه دار","Aus sicherer Entfernung ankündigen, Polizei kommt; nicht kämpfen, Fluchtwege frei halten"],
  detainLegal:true,detain:["فقط بیرون و اگر امن است: جرم تازه + فرار/هویت نامعلوم؛ وگرنه فقط مشاهده","Nur draußen und wenn sicher: frische Tat + Flucht/unbekannt; sonst nur beobachten"],
  handcuffLegal:true,handcuff:["فقط بعد از توقف امن و برای جلوگیری از فرار؛ اگر خطر هست دستبند نزن","Nur nach sicherem Stopp zur Fluchtverhinderung; bei Gefahr keine Handschellen"],
  macro:["Am [Uhrzeit] stellte ich eine aufgebrochene Lagertür fest und sah eine unbekannte Person mit einer Kiste. Ich blieb in sicherer Entfernung, alarmierte sofort die Polizei und sicherte Zeugen.",
         "ساعت ... در شکسته انبار و فرد ناشناس با جعبه را دیدم. در فاصله امن ماندم، فوراً پلیس را خبر کردم و شاهدان را حفظ کردم."],
  handover:["کلید، عکس در، جعبه و مشخصات را به پلیس تحویل بده و صحنه را دست نزن","Schlüssel, Türfoto, Kiste und Beschreibung an Polizei übergeben, Tatort nicht verändern"],xp:20,euro:400},
 {id:"drunk",icon:"🍺",fa:"مرد مست و توهین در کلاب",de:"Betrunkener und Beleidigung im Club",placeFa:"کلاب / دیسکو",placeDe:"Club / Disco",map:[58,82],img:"assets/disco-door.webp",
  crimeFa:"مرد مست فریاد می‌زند و توهین می‌کند، ولی حمله بدنی نکرده و هویتش از کارت معلوم است.",
  crimeDe:"Ein betrunkener Mann schreit und beleidigt, greift aber körperlich nicht an; seine Identität ist durch Ausweis bekannt.",
  para:"§185 StGB Beleidigung · Hausrecht · Deeskalation",
  observe:["فاصله بگیر، رفتار و شاهدان را ببین و مهمان‌ها را از اطراف دور کن","Abstand halten, Verhalten und Zeugen beobachten, Gäste wegführen"],
  assess:["توهین و مزاحمت هست، حمله فعلی نیست؛ آرام‌سازی و Hausrecht کافی است","Beleidigung/Störung ja, aktueller Angriff nein; Deeskalation und Hausrecht genügen"],
  alarm:["همکار و مسئول را خبر کن؛ اگر خطر یا امتناع ادامه یافت پلیس را صدا بزن","Kollegen/Leitung informieren; bei Gefahr oder weiterer Weigerung Polizei rufen"],
  deescalate:["آرام و محترمانه بگو باید محل را ترک کند و تاکسی/دوستش را پیشنهاد بده","Ruhig und respektvoll zum Verlassen auffordern, Taxi/Freund anbieten"],
  detainLegal:false,detain:["نه: هویت معلوم، فرار و حمله نیست؛ §127 لازم نیست","Nein: Identität bekannt, keine Flucht/kein Angriff; §127 nicht nötig"],
  handcuffLegal:false,handcuff:["نه: دستبند متناسب نیست؛ فقط اخراج با Hausrecht و گزارش","Nein: Handschellen unverhältnismäßig; nur Hausrecht und Bericht"],
  macro:["Am [Uhrzeit] beleidigte eine betrunkene, bekannte Person Gäste im Club. Ich deeskalierte, sprach das Hausrecht aus und dokumentierte Zeugen; Zwang war nicht erforderlich.",
         "ساعت ... فرد مست و شناخته‌شده به مهمان‌ها توهین کرد. آرام‌سازی کردم، Hausrecht را اعلام کردم و شاهدان را ثبت کردم؛ زور لازم نبود."],
  handover:["اگر پلیس آمد مشخصات و شاهدان را تحویل بده؛ وگرنه گزارش را به مسئول شیفت بده","Bei Polizei Daten/Zeugen übergeben; sonst Bericht an Schichtleitung"],xp:15,euro:300}
];
function esc(s){return String(s==null?"":s).replace(/[&<>\"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}
function today(){try{return new Date().toLocaleDateString("en-CA",{timeZone:"Europe/Berlin"});}catch(e){return new Date().toISOString().slice(0,10);}}
function correctFor(sc,step){return sc[step];}
function optionsFor(sc,stepIndex){
 var step=STEPS[stepIndex].id,correct=correctFor(sc,step),wrong;
 if(step==="observe")wrong=[["فوراً بدون نگاه کردن حمله کن و مظنون را بزن","Sofort ohne Beobachtung angreifen und Verdächtigen schlagen"],["چشم‌پوشی کن و به گشت ادامه بده","Wegsehen und Streife fortsetzen"]];
 else if(step==="assess")wrong=[["بدون بررسی جرم و خطر، اول دستبند بزن","Ohne Tat/Gefahr zu prüfen zuerst Handschellen anlegen"],["فقط به احساس خودت اعتماد کن و قانون را بررسی نکن","Nur auf Gefühl vertrauen, Recht nicht prüfen"]];
 else if(step==="alarm")wrong=[["اول یک ساعت صبر کن، شاید خودش حل شود","Eine Stunde warten, vielleicht löst es sich"],["فقط در گروه خصوصی پیام بگذار و پلیس را خبر نکن","Nur private Nachricht schreiben, Polizei nicht rufen"]];
 else if(step==="deescalate")wrong=[["فریاد بزن، توهین کن و جمعیت را دور مظنون جمع کن","Schreien, beleidigen und Menge um Verdächtigen sammeln"],["مردم را به سمت خطر بفرست تا فیلم بگیرند","Menschen zur Gefahr schicken, damit sie filmen"]];
 else if(step==="detain")wrong=sc.detainLegal?
  [["هرگز نگه ندار، حتی با جرم تازه و فرار و هویت نامعلوم","Niemals festhalten, auch bei frischer Tat, Flucht und unbekannter Identität"],["بدون خبر پلیس ساعت‌ها نگهش دار و بازجویی کن","Ohne Polizei stundenlang festhalten und verhören"]]:
  [["حتماً بازداشت کن، چون هر جرمی اجازه دستگیری می‌دهد","Immer festnehmen, weil jede Straftat Festnahme erlaubt"],["برای تنبیه نگهش دار تا پشیمان شود","Zur Strafe festhalten, bis er es bereut"]];
 else if(step==="handcuff")wrong=sc.handcuffLegal?
  [["دستبند را برای تنبیه خیلی سفت ببند و رهایش کن","Handschellen zur Strafe sehr eng schließen und allein lassen"],["بدون کنترل تنفس روی شکم بخوابانش","Ohne Atemkontrolle auf den Bauch legen"]]:
  [["حتماً دستبند بزن تا اقتدارت دیده شود","Immer Handschellen anlegen, damit Autorität sichtbar wird"],["اول دستبند، بعد درباره قانون فکر کن","Erst Handschellen, dann über Recht nachdenken"]];
 else if(step==="macro")wrong=[["بنویس: «یک اتفاق افتاد، همه‌چیز خوب شد» و ثبت نکن","Schreiben: „Es passierte etwas, alles gut“ und nicht registrieren"],["اتهام و شرایط را حدس بزن و شاهد جعلی بنویس","Vorwurf/Bedingungen raten und falsche Zeugen schreiben"]];
 else wrong=[["مظنون را بدون گزارش و مدرک رها کن","Verdächtigen ohne Bericht und Beweise gehen lassen"],["مدرک را خودت نگه دار و به پلیس چیزی نگو","Beweise selbst behalten und Polizei nichts sagen"]];
 var all=[{fa:correct[0],de:correct[1],ok:true},{fa:wrong[0][0],de:wrong[0][1],ok:false},{fa:wrong[1][0],de:wrong[1][1],ok:false}];
 var shift=(sc.id.length+stepIndex)%3;
 return all.slice(shift).concat(all.slice(0,shift));
}
if(typeof document==="undefined"){
 if(typeof module!=="undefined")module.exports={STEPS:STEPS,SCENARIOS:SCENARIOS,optionsFor:optionsFor,KEY:KEY};
 return;
}
var S={scenario:"theft",step:0,attempts:0,score:0,msg:"",done:{},rewardDay:"",rewarded:{},finished:false,cuffed:false};
try{var saved=JSON.parse(localStorage.getItem(KEY)||localStorage.getItem(OLD_KEY)||"null");if(saved)S=Object.assign(S,saved);}catch(e){}
if(!S.done)S.done={};if(!S.rewarded)S.rewarded={};
function persist(){try{localStorage.setItem(KEY,JSON.stringify(S));}catch(e){}
 try{if(window.UnifiedSave)UnifiedSave.snapshot(false);}catch(e){}}
function sc(){return SCENARIOS.find(function(x){return x.id===S.scenario;})||SCENARIOS[0];}
function cityMapHtml(active){
 var places=[["🏠 خانه · استراحت/تیراندازی","Haus · Ruhe/Schießraum",14,16],["🛒 سوپرمارکت","Supermarkt",72,30],["🏦 فروشگاه/بانک","Geschäft/Bank",50,18],
 ["🏥 بیمارستان","Krankenhaus",24,34],["🌳 پارک","Park",82,62],["🏭 انبار","Lager",18,72],["🎶 کلاب","Club",58,82],
 ["🎓 آکادمی Fachkraft","Fachkraft-Akademie",42,52],["🚔 پلیس","Polizei",88,14],
 ["🚉 ایستگاه مرکزی Hbf","Hauptbahnhof Hbf",92,38],["⚖️ دادگاه","Gericht",80,24]]; /* v119 Hbf pin on city map */
 return '<section class="crime-map" aria-label="نقشه کامل شهر طلا در بالا"><b>🗺️ نقشه کامل شهر طلا · <span dir="ltr">Vollständige Goldstadt-Karte</span></b>'+
 '<svg viewBox="0 0 100 100" role="img" aria-label="Goldstadt-Karte mit Haus, Supermarkt, Bank, Krankenhaus, Park, Lager, Club, Akademie, Polizei, Hauptbahnhof Hbf und Gericht">'+
 '<rect width="100" height="100" fill="#17251c"/><path d="M0 48 H100 M48 0 V100 M0 82 H100 M78 0 V100 M0 18 H100" stroke="#3d4652" stroke-width="7"/>'+
 '<path d="M0 48 H100 M48 0 V100" stroke="#ffd75e" stroke-width=".7" stroke-dasharray="3 3"/>'+
 '<path d="M14 16 L'+active.map[0]+' '+active.map[1]+' L88 14" fill="none" stroke="#35d07f" stroke-width="1.4" stroke-dasharray="2.5 2"/>'+
 places.map(function(p){var on=Math.abs(p[2]-active.map[0])<2&&Math.abs(p[3]-active.map[1])<2;
  return '<g><circle cx="'+p[2]+'" cy="'+p[3]+'" r="'+(on?4.2:2.6)+'" fill="'+(on?"#ff2638":"#ffd75e")+'" stroke="#111" stroke-width=".7"/>'+
  (on?'<circle cx="'+p[2]+'" cy="'+p[3]+'" r="7" fill="none" stroke="#ff2638" stroke-width="1"><animate attributeName="r" values="5;9;5" dur="1.4s" repeatCount="indefinite"/></circle>':"")+
  '<text x="'+p[2]+'" y="'+(p[3]-4.5)+'" text-anchor="middle" font-size="3.1" fill="#fff" font-weight="700">'+esc(p[0])+'</text></g>';}).join("")+
 '</svg><small>مسیر سبز: خانه/محل استراحت ← محل جرم ← پلیس · <span dir="ltr">Grüne Route: Haus/Ruheort → Tatort → Polizei</span></small></section>';
}
function sceneHtml(c,step){
 var labels=["👀 مشاهده","🧠 ارزیابی","📞 هشدار","🕊️ آرام‌سازی","🛑 §127","⛓️ دستبند","🧾 گزارش","🚔 پلیس"];
 return '<section class="crime-scene" style="background-image:linear-gradient(rgba(0,0,0,.18),rgba(0,0,0,.72)),url('+c.img+')" aria-label="محیط واقعی بازی: '+esc(c.fa)+'">'+
 '<div class="crime-live">🔴 LIVE · '+esc(c.placeFa)+' · <span dir="ltr">'+esc(c.placeDe)+'</span></div>'+
 '<div class="crime-actors"><img src="assets/couple-poster.webp" alt="افسر و دوست‌دخترش با یونیفرم مشکی کنار هم"><div><b>ایمان و همراه · همیشه با هم</b><span dir="ltr">Offizier & Partnerin zusammen</span></div></div>'+
 '<div class="crime-suspect step-'+step+(S.cuffed?" cuffed":"")+'"><span>'+c.icon+'</span><b>مظنون · Verdächtiger</b>'+
 (S.cuffed?'<em>⛓️ دستبند قانونی §127 · Handschellen legal</em>':'<em>بدون دستبند · Keine Handschellen</em>')+'</div>'+
 '<div class="crime-action">'+labels[step]+'<small dir="ltr">'+esc(STEPS[step].de)+'</small></div>'+
 '<div class="crime-speech">'+esc(c.crimeFa)+'<small dir="ltr">'+esc(c.crimeDe)+'</small></div></section>';
}
function render(){
 var c=sc(),step=STEPS[S.step],opts=optionsFor(c,S.step);
 var cards=SCENARIOS.map(function(x){return '<button class="crime-card '+(x.id===c.id?"on":"")+'" onclick="CrimeObservation.start(\''+x.id+'\')">'+
 '<img src="'+x.img+'" alt="'+esc(x.fa)+'"><b>'+x.icon+' '+esc(x.fa)+(S.done[x.id]?" ✅":"")+'</b><small dir="ltr">'+esc(x.de)+'</small><span>'+esc(x.para)+'</span></button>';}).join("");
 var body=S.finished?
  '<section class="crime-finish"><h3>🏆 مأموریت کامل شد · <span dir="ltr">Mission abgeschlossen</span></h3>'+
  '<p>'+esc(S.msg)+'</p><p>حالا افسر و دوست‌دخترش به <b>خانه، محل استراحتشان</b> برمی‌گردند؛ استراحت، غذا و تمرین تیراندازی در اتاق تیراندازی خانه.</p>'+
  '<p dir="ltr">Jetzt zurück ins Haus, ihren Ruheort: Erholung, Essen und Schießtraining im Schießraum zu Hause.</p>'+
  '<div class="crime-actions"><button class="crime-main" onclick="CrimeObservation.rest()">🏠 خانه و استراحت · Haus & Ruhe</button>'+
  '<button onclick="CrimeObservation.shooting()">🎯 تمرین تیراندازی خانه · Schießtraining</button>'+
  '<button onclick="CrimeObservation.report()">🧾 باز کردن گزارش · Bericht öffnen</button>'+
  '<button onclick="CrimeObservation.start(\''+c.id+'\')">🔁 اجرای دوباره · Wiederholen</button></div></section>'
  :
  '<section class="crime-step"><div class="crime-progress"><i style="width:'+Math.round(S.step/STEPS.length*100)+'%"></i></div>'+
  '<h3>'+step.icon+' '+esc(step.fa)+' · <span dir="ltr">'+esc(step.de)+'</span></h3>'+
  '<p class="crime-para" dir="ltr">'+esc(c.para)+'</p>'+
  '<p>در محیط واقعی بازی چه کار می‌کنی؟ گزینه درست را انتخاب و اجرا کن.<br><span dir="ltr">Was tust du in der realistischen Spielumgebung? Richtige Handlung wählen und ausführen.</span></p>'+
  (S.msg?'<p class="crime-msg" role="status">'+esc(S.msg)+'</p>':"")+
  '<div class="crime-options">'+opts.map(function(o,i){return '<button onclick="CrimeObservation.answer('+i+')"><b dir="ltr">'+esc(o.de)+'</b><span>'+esc(o.fa)+'</span></button>';}).join("")+'</div>'+
  '<small>امتیاز مرحله‌ها: '+S.score+'/80 · تلاش‌ها: '+S.attempts+' · جواب غلط XP کم نمی‌کند؛ توضیح را بخوان و دوباره تلاش کن.</small></section>';
 document.getElementById("crimeObservation").innerHTML=
 '<div class="crime-back"><div class="crime-box" dir="rtl" role="dialog" aria-label="مشاهده جرم و اجرای مرحله‌به‌مرحله">'+
 '<div class="crime-top"><b>👀 مشاهده جرم و اجرای امنیت v127<br><small dir="ltr">Tat beobachten & Schritt für Schritt handeln</small></b>'+
 '<button onclick="CrimeObservation.close()">✕ بستن · Zu</button></div>'+
 cityMapHtml(c)+sceneHtml(c,Math.min(S.step,7))+
 '<div class="crime-steps">'+STEPS.map(function(x,i){return '<span class="'+(i<S.step||S.finished?"done":i===S.step?"on":"")+'">'+x.icon+' '+esc(x.fa)+'</span>';}).join("")+'</div>'+
 body+
 '<h3>🎮 انتخاب جرم در شهر طلا · <span dir="ltr">Straftat in Goldstadt wählen</span></h3><div class="crime-cards">'+cards+'</div>'+
 '<small>قانون طلایی: اول مشاهده و امنیت مردم، بعد هشدار و آرام‌سازی؛ بازداشت و دستبند فقط با شرایط قانونی و متناسب. در سرقت مسلحانه مقاومت نکن.</small>'+
 '</div></div>';
}
function open(){if(!document.getElementById("crimeObservation")){var d=document.createElement("div");d.id="crimeObservation";document.body.appendChild(d);}render();}
function close(){persist();var el=document.getElementById("crimeObservation");if(el)el.innerHTML="";}
function start(id){S.scenario=id;S.step=0;S.attempts=0;S.score=0;S.finished=false;S.cuffed=false;S.msg="";persist();render();}
function saveMacroToReport(c){
 try{
  var key="ihk-incident-reports-v107",old="ihk-incident-reports-v105";
  var data=JSON.parse(localStorage.getItem(key)||localStorage.getItem(old)||"null")||{reports:[],rewardDay:"",rewarded:{},draft:{}};
  data.draft=Object.assign({},data.draft||{},{
   template:c.id==="theft"||c.id==="assault"||c.id==="burglary"?"theft127":c.id==="vandalism"||c.id==="drunk"?"hausrecht":"deescalation",
   place:c.placeDe,was:c.crimeDe,wo:c.placeDe,warum:c.para,
   sach:c.crimeDe,mass:c.macro[0],police:"Die Person / Informationen und Beweismittel wurden an die Polizei übergeben.",
   evidence:"Zeugen, Foto/Video und gesicherte Gegenstände",result:"Polizei übergeben / Lage dokumentiert",
   announcement:"Ihnen wird vorgeworfen: "+c.crimeDe+" Grundlage: "+c.para+". Bedingungen: frische Tat, Flucht oder unbekannte Identität, Verhältnismäßigkeit und sofortige Polizeiinformation, soweit zutreffend."
  });
  localStorage.setItem(key,JSON.stringify(data));
 }catch(e){}
}
function answer(i){
 var c=sc(),step=STEPS[S.step],opt=optionsFor(c,S.step)[i];if(!opt)return;
 S.attempts++;
 if(!opt.ok){
  S.msg="❌ این اجرا درست نیست. قانون و امنیت را دوباره بررسی کن: "+correctFor(c,step.id)[0]+" · XP کم نشد.";
  persist();render();
  try{if(window.GameFeedback)GameFeedback.record("crime-observation",false,S.msg,{});}catch(e){}
  return;
 }
 S.score+=10;
 if(step.id==="handcuff")S.cuffed=!!c.handcuffLegal;
 if(step.id==="macro")saveMacroToReport(c);
 if(S.step<STEPS.length-1){
  S.step++;S.msg="✅ درست اجرا شد: "+opt.fa;
  persist();render();return;
 }
 S.finished=true;S.done[c.id]=true;
 var xp=0,euro=0,key=today()+":"+c.id;
 if(S.rewardDay!==today()){S.rewardDay=today();S.rewarded={};}
 if(!S.rewarded[key]){
  S.rewarded[key]=1;
  try{if(window.CourseXP)xp=CourseXP.award(c.xp,"recht");}catch(e){}
  try{if(window.GameWallet)euro=GameWallet.earn(c.euro,"مشاهده جرم: "+c.fa,"Tatbeobachtung: "+c.de,true);}catch(e){}
 }
 S.msg="✅ همه ۸ مرحله درست اجرا شد · امتیاز "+S.score+"/80"+(xp||euro?" · جایزه +"+xp+" XP · +"+euro+" €":" · جایزه این جرم امروز قبلاً گرفته شد");
 persist();render();
 try{if(window.GameFeedback)GameFeedback.record("crime-observation",true,S.msg,{milestone:true});}catch(e){}
}
function rest(){close();if(window.openHouse)openHouse();}
function shooting(){close();if(window.openThree3D)openThree3D();}
function report(){close();if(window.openReport)openReport();}
window.CrimeObservation={open:open,close:close,start:start,answer:answer,rest:rest,shooting:shooting,report:report,
 STEPS:STEPS,SCENARIOS:SCENARIOS,optionsFor:optionsFor,state:function(){return JSON.parse(JSON.stringify(S));}};
window.openCrimeObservation=open;
})();
