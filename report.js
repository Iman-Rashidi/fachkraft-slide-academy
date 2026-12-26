"use strict";
/* v107 Macro Writing + Incident Report Registration.
   Persian/German templates, 5W, Sachverhalt, Maßnahmen, police handover,
   saved reports, quality checklist and XP/game-money reward. */
(function(){
var KEY="ihk-incident-reports-v107";
var TEMPLATES=[
 {id:"theft127",icon:"🛑",fa:"سرقت تازه و بازداشت موقت §127",de:"Frischer Diebstahl und vorläufige Festnahme §127 StPO",domain:"recht",
  sach:"Am [Datum] um [Uhrzeit] beobachtete ich im [Ort], wie eine männliche Person eine Ware an sich nahm und den Kassenbereich ohne zu bezahlen verließ. Die Person flüchtete in Richtung Ausgang.",
  mass:"Ich sprach die Person ruhig an, hielt Abstand und forderte sie auf, stehen zu bleiben. Da die Tat frisch war und Fluchtgefahr bestand, hielt ich die Person verhältnismäßig fest. Ich informierte sofort die Polizei und sicherte die Ware als Beweismittel.",
  police:"Die Person und die gesicherte Ware wurden um [Uhrzeit] an die Polizei übergeben. Name und Dienstnummer der Beamten: [Name/Dienstnummer]."},
 {id:"deescalation",icon:"🕊️",fa:"تنش‌زدایی با شهروند عصبانی",de:"Deeskalation mit aufgebrachtem Bürger",domain:"verhalten",
  sach:"Am [Datum] um [Uhrzeit] verhielt sich eine Person im [Ort] laut und aggressiv gegenüber Mitarbeitenden und Kunden. Es kam zu Beleidigungen, jedoch zu keinem körperlichen Angriff.",
  mass:"Ich hielt einen sicheren Abstand, sprach ruhig und respektvoll, hörte zu und bot eine Lösung an. Weitere Personen wurden aus dem Gefahrenbereich geführt. Die Lage beruhigte sich ohne Zwang.",
  police:"Eine Polizeiübergabe war nicht erforderlich. Die Person verließ den Bereich freiwillig um [Uhrzeit]. Der Vorfall wurde der Schichtleitung gemeldet."},
 {id:"hausrecht",icon:"🏠",fa:"Hausrecht و اخراج از ساختمان",de:"Hausrecht und Hausverbot",domain:"recht",
  sach:"Am [Datum] um [Uhrzeit] störte eine Person im [Ort] den Betrieb und folgte den Anweisungen des Personals nicht. Die Person wurde über das Hausrecht informiert.",
  mass:"Ich forderte die Person höflich, aber bestimmt auf, das Gelände zu verlassen. Nach wiederholter Weigerung wurde ein Hausverbot ausgesprochen und die Polizei informiert.",
  police:"Die Person wurde um [Uhrzeit] an die Polizei übergeben / verließ das Gelände in Begleitung der Polizei. Zeugen: [Zeugen]."},
 {id:"lost-child",icon:"🧒",fa:"کودک گمشده",de:"Verlorenes Kind",domain:"verhalten",
  sach:"Am [Datum] um [Uhrzeit] wurde im [Ort] ein Kind ohne Begleitperson angetroffen. Das Kind war verängstigt und konnte seinen Namen nur teilweise nennen.",
  mass:"Ich beruhigte das Kind, blieb an einem sicheren und sichtbaren Ort, informierte die Zentrale und ließ eine Durchsage veranlassen. Eine Kollegin blieb zur Betreuung anwesend.",
  police:"Das Kind wurde um [Uhrzeit] an die Mutter / den Vater / die Polizei übergeben. Identität und Übergabe wurden dokumentiert."},
 {id:"emergency-exit",icon:"🚪",fa:"خروجی اضطراری بسته / آتش",de:"Blockierter Notausgang / Feuer",domain:"konzept",
  sach:"Am [Datum] um [Uhrzeit] stellte ich im [Ort] fest, dass der Notausgang durch Gegenstände blockiert war. Dadurch war der Fluchtweg nicht frei passierbar.",
  mass:"Ich sicherte den Bereich, informierte die Schichtleitung und veranlasste die sofortige Freiräumung. Danach kontrollierte ich den Fluchtweg erneut und dokumentierte den Zustand mit Fotos.",
  police:"Die Feuerwehr / Polizei wurde um [Uhrzeit] informiert. Der Notausgang war ab [Uhrzeit] wieder vollständig frei."},
 {id:"first-aid",icon:"⛑️",fa:"کمک‌های اولیه",de:"Erste Hilfe",domain:"verhalten",
  sach:"Am [Datum] um [Uhrzeit] brach eine Person im [Ort] zusammen und war ansprechbar / nicht ansprechbar. Umstehende Personen waren verunsichert.",
  mass:"Ich sicherte die Einsatzstelle, leistete Erste Hilfe, setzte den Notruf 112 mit den 5W-Angaben ab und betreute die Person bis zum Eintreffen des Rettungsdienstes.",
  police:"Die Person wurde um [Uhrzeit] an den Rettungsdienst / die Polizei übergeben. Zeugen und Maßnahmen wurden dokumentiert."},
 {id:"handover",icon:"🔁",fa:"تحویل شیفت",de:"Schichtübergabe",domain:"konzept",
  sach:"Während der Schicht von [Uhrzeit] bis [Uhrzeit] wurden alle Kontrollgänge im [Ort] durchgeführt. Besondere Vorkommnisse: [Vorkommnisse / keine].",
  mass:"Schlüssel, Funkgerät und Unterlagen wurden geprüft. Offene Punkte wurden der Folgeschicht erklärt und im Wachbuch eingetragen.",
  police:"Keine Polizeiübergabe erforderlich. Übergabe an die Folgeschicht erfolgte um [Uhrzeit] an [Name]."}
];

var EXAM_CASES=[
 {id:"s24konzert",exam:"Sommer 2024 · Verhalten · Fall 1",fa:"کنسرت و صحنه",de:"Konzert und Bühne",template:"deescalation",charge:"Gefährdung der Besucher / Panikgefahr",para:"Verhalten, Deeskalation, Dokumentation",conditions:"Gefahr erkennen, Abstand, Besucher beruhigen, Fluchtwege frei halten, Einsatzleitung/Polizei informieren",place:"Konzert, Bühnenbereich"},
 {id:"s24shop",exam:"Sommer 2024 · Verhalten · Fall 2",fa:"مرکز خرید",de:"Einkaufszentrum",template:"deescalation",charge:"Störung / Beschwerde im Einkaufszentrum",para:"Verhalten, Hausrecht, Deeskalation",conditions:"Empathie, keine Schuldzuweisung, Sachverhalt klären, Lösung anbieten, dokumentieren",place:"Einkaufszentrum"},
 {id:"hospital",exam:"Krankenhaus · Fall 2",fa:"بیمارستان: تخریب صندلی",de:"Krankenhaus: Sachbeschädigung §303 StGB",template:"hausrecht",charge:"Sachbeschädigung nach §303 StGB",para:"§303 StGB, Hausrecht, §127 StPO nur bei frischer Tat + Flucht/unbekannter Identität",conditions:"fremde Sache, beschädigt/zerstört, Vorsatz, rechtswidrig, keine Rechtfertigung",place:"Krankenhaus, Wartebereich"},
 {id:"wrechtpark",exam:"Winter 2025/26 · Recht · Fall 1",fa:"شهربازی",de:"Freizeitpark",template:"lost-child",charge:"Rechtslage im Freizeitpark / verlorenes Kind",para:"Recht, Verhalten, Dokumentation",conditions:"Kind sichern, beruhigen, Zentrale informieren, Übergabe dokumentieren",place:"Freizeitpark"},
 {id:"wverhaltenkonzert",exam:"Winter 2025/26 · Verhalten · Fall 1",fa:"کنسرت، ورود و وحشت",de:"Konzert, Eingang und Panik",template:"emergency-exit",charge:"Panikgefahr am Eingang",para:"Verhalten, Notausgang, Evakuierung",conditions:"Fluchtwege frei, Besucher lenken, keine Panik auslösen, Einsatzleitung informieren",place:"Konzert, Eingang"},
 {id:"clubdisco",exam:"Winter 2025/26 · Verhalten · Fall 2",fa:"کلاب و دیسکو",de:"Club/Disco und Distanz",template:"hausrecht",charge:"Störung / Hausrecht im Club",para:"Hausrecht, Deeskalation, §32 StGB nur bei gegenwärtigem Angriff",conditions:"Abstand, ruhig ansprechen, Hausverbot nur durch Berechtigten, Polizei bei Gefahr",place:"Club/Disco, Eingang"},
 {id:"s25werk",exam:"Sommer 2025 · Verhalten · Fall 1",fa:"نگهبانی کارخانه و معترضان",de:"Werkschutz und Demonstranten",template:"hausrecht",charge:"Hausrecht am Werkstor",para:"Hausrecht des Betreibers, Demonstrationsrecht respektieren",conditions:"Gelände und Zufahrt frei, öffentlicher Bereich, Grenze markieren, Polizei bei Blockade/Gefahr",place:"Werkstor, Zufahrt"},
 {id:"s25festival",exam:"Sommer 2025 · Verhalten · Fall 2",fa:"جشنواره",de:"Festival",template:"emergency-exit",charge:"Gefährdung / Panik auf dem Festival",para:"Verhalten, Konzept, Notausgang",conditions:"Besucherströme lenken, Fluchtwege frei, Durchsagen, Einsatzleitung informieren",place:"Festivalgelände"},
 {id:"s25rechtbar",exam:"Sommer 2025 · Recht · Fall 1",fa:"بار، اخاذی و اضطرار",de:"Bar, Erpressung und Notstand",template:"theft127",charge:"Erpressung / Nötigung, Notstand prüfen",para:"§253 StGB, §240 StGB, §34/§35 StGB, §127 StPO",conditions:"Drohung, Vermögensschaden, gegenwärtige Gefahr, Verhältnismäßigkeit, Polizei sofort",place:"Bar"},
 {id:"s25rechtpark",exam:"Sommer 2025 · Recht · Fall 2",fa:"پارک و جرم‌ها",de:"Park und Straftaten",template:"theft127",charge:"Straftaten im Park / frische Tat",para:"§127 StPO, Notwehr §32 StGB, Dokumentation",conditions:"frische Tat, Flucht oder unbekannte Identität, verhältnismäßig festhalten, Polizei sofort, Übergabe",place:"Park"}
];
function announcementFor(c){
 c=c||EXAM_CASES[0];
 return {
  de:"Guten Tag, mein Name ist Iman Rashidi vom Sicherheitsdienst. Ihnen wird vorgeworfen: "+c.charge+". Grundlage: "+c.para+". Die Bedingungen sind: "+c.conditions+". Bitte bleiben Sie ruhig stehen und leisten Sie keinen Widerstand. Ich informiere jetzt die Polizei. Sie werden der Polizei übergeben; diese entscheidet über die weiteren Maßnahmen.",
  fa:"سلام، من ایمان رشیدی از بخش امنیت هستم. اتهام شما این است: "+c.charge+". مبنای قانونی: "+c.para+". شرایط: "+c.conditions+". لطفاً آرام بایستید و مقاومت نکنید. الان پلیس را خبر می‌کنم و شما را به پلیس تحویل می‌دهم؛ تصمیم بعدی با پلیس است."
 };
}
var MACROS=[
 {fa:"در تاریخ ... ساعت ... مشاهده کردم",de:"Am ... um ... Uhr beobachtete ich, dass ..."},
 {fa:"فاصله امن را حفظ کردم",de:"Ich hielt einen sicheren Abstand."},
 {fa:"آرام و محترمانه صحبت کردم",de:"Ich sprach ruhig und respektvoll mit der Person."},
 {fa:"فوراً پلیس را خبر کردم",de:"Ich informierte sofort die Polizei."},
 {fa:"شاهدان حضور داشتند",de:"Folgende Zeugen waren anwesend: ..."},
 {fa:"مدرک را حفظ کردم",de:"Ich sicherte das Beweismittel und übergab es der Polizei."},
 {fa:"اقدام متناسب و لازم بود",de:"Die Maßnahme war erforderlich und verhältnismäßig."},
 {fa:"به کسی آسیب نرسید",de:"Es wurden keine Personen verletzt."},
 {fa:"تحویل به پلیس انجام شد",de:"Die Übergabe an die Polizei erfolgte um ... Uhr."},
 {fa:"گزارش در دفتر نگهبانی ثبت شد",de:"Der Vorfall wurde im Wachbuch dokumentiert."}
];
function esc(s){return String(s==null?"":s).replace(/[&<>\"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}
function today(){try{return new Date().toLocaleDateString("en-CA",{timeZone:"Europe/Berlin"});}catch(e){return new Date().toISOString().slice(0,10);}}
function nowTime(){try{return new Date().toLocaleTimeString("de-DE",{timeZone:"Europe/Berlin",hour:"2-digit",minute:"2-digit"});}catch(e){return "";}}
function blank(tpl){
 tpl=tpl||TEMPLATES[0];
 return {id:"",template:tpl.id,examCase:"s24konzert",announcement:"",date:today(),time:nowTime(),place:"",officer:"Iman Rashidi",involved:"",witnesses:"",
  wer:"",was:"",wann:"",wo:"",warum:"",sach:tpl.sach,mass:tpl.mass,police:tpl.police,evidence:"",result:"",signature:"Iman Rashidi",score:0,createdAt:""};
}
function scoreReport(r){
 if(!r)return {score:0,checks:[]};
 var checks=[
  ["تاریخ و ساعت · Datum/Uhrzeit",!!(r.date&&r.time),10],
  ["مکان · Ort",String(r.place||"").trim().length>=3,10],
  ["5W کامل · Wer/Was/Wann/Wo/Warum",[r.wer,r.was,r.wann,r.wo,r.warum].every(function(x){return String(x||"").trim().length>=3;}),25],
  ["شرح واقعه · Sachverhalt",String(r.sach||"").trim().length>=80,20],
  ["اقدامات · Maßnahmen",String(r.mass||"").trim().length>=80,20],
  ["تحویل پلیس/نتیجه · Polizei/Ergebnis",String(r.police||"").trim().length>=40&&String(r.result||"").trim().length>=3,10],
  ["امضا · Unterschrift",String(r.signature||"").trim().length>=3,5]
 ];
 return {score:checks.reduce(function(a,c){return a+(c[1]?c[2]:0);},0),checks:checks};
}
function accuracyReport(r){
 var text=[r.wer,r.was,r.wann,r.wo,r.warum,r.sach,r.mass,r.police,r.evidence,r.result,r.announcement].join(" ").toLowerCase();
 function has(){return Array.prototype.slice.call(arguments).some(function(x){return text.indexOf(x)>=0;});}
 var checks=[];
 if(r.template==="theft127"){
  checks=[
   ["جرم تازه · frische Tat",has("frisch","unmittelbar","gerade","beobachtete")],
   ["فرار یا هویت نامعلوم · Flucht/unbekannte Identität",has("flucht","flücht","identität unbekannt","unbekannt")],
   ["اقدام متناسب · verhältnismäßig",has("verhältnismäßig","erforderlich","abstand")],
   ["پلیس فوراً خبر شد · Polizei sofort",has("sofort die polizei","polizei informiert","polizei gerufen")],
   ["تحویل و مدرک · Übergabe/Beweis",has("übergeben","übergabe")&&has("beweis","ware","foto","video")]
  ];
 }else if(r.template==="deescalation"){
  checks=[["فاصله امن · Abstand",has("abstand")],["آرام‌سازی · ruhig/deeskal",has("ruhig","deeskal","respektvoll")],["بدون زور اضافی · ohne Zwang",has("ohne zwang","beruhigte","freiwillig")],["ثبت نتیجه · Ergebnis",has("gemeldet","dokumentiert","verließ")]];
 }else if(r.template==="hausrecht"){
  checks=[["Hausrecht اعلام شد",has("hausrecht")],["درخواست ترک محل · Aufforderung",has("aufgefordert","verlassen")],["هشدار/ممنوعیت · Hausverbot",has("hausverbot","wiederholter weigerung")],["پلیس/شاهد · Polizei/Zeugen",has("polizei")||has("zeugen")]];
 }else if(r.template==="lost-child"){
  checks=[["آرام کردن کودک · beruhigt",has("beruhigte","betreuung")],["محل امن و قابل مشاهده · sicherer Ort",has("sicheren","sichtbaren")],["مرکز/اعلان · Zentrale/Durchsage",has("zentrale","durchsage")],["تحویل مستند · Übergabe",has("übergeben","dokumentiert")]];
 }else if(r.template==="emergency-exit"){
  checks=[["خطر دقیق · blockierter Fluchtweg",has("notausgang","fluchtweg")],["امن‌سازی و اطلاع · gesichert/informiert",has("sicherte","informierte")],["باز کردن مسیر · freigeräumt/frei",has("freiräum","wieder vollständig frei","frei passierbar")],["کنترل دوباره · erneut kontrolliert",has("erneut","kontrollierte","fotos")]];
 }else if(r.template==="first-aid"){
  checks=[["امن‌سازی محل · Einsatzstelle gesichert",has("sicherte die einsatzstelle","gesichert")],["کمک اولیه · Erste Hilfe",has("erste hilfe")],["تماس 112 و 5W",has("112")&&has("5w")],["تحویل اورژانس · Rettungsdienst",has("rettungsdienst","übergeben")]];
 }else{
  checks=[["گشت و کنترل · Kontrollgänge",has("kontrollgänge","geprüft")],["اتفاقات ثبت شد · Vorkommnisse",has("vorkommnisse","wachbuch")],["نقاط باز توضیح داده شد · offene Punkte",has("offene punkte","erklärt")],["تحویل شیفت · Übergabe",has("übergabe","folgeschicht")]];
 }
 checks.push(["اعلام اتهام و شرایط به مظنون · Vorwurf/Bedingungen angekündigt",
   has("ihnen wird vorgeworfen")&&has("bedingungen")&&has("polizei")]);
 var ok=checks.filter(function(c){return c[1];}).length;
 return {score:Math.round(ok/checks.length*100),ok:ok,total:checks.length,checks:checks,accurate:ok===checks.length};
}
function buildReport(r){
 var tpl=TEMPLATES.find(function(x){return x.id===r.template;})||TEMPLATES[0];
 return [
 "EREIGNISBERICHT / INCIDENT REPORT",
 "Vorfall: "+tpl.de,
 "Prüfungsfall: "+((EXAM_CASES.find(function(x){return x.id===r.examCase;})||{}).exam||"")+" · "+((EXAM_CASES.find(function(x){return x.id===r.examCase;})||{}).de||""),
 "Ankündigung an den Verdächtigen: "+(r.announcement||"-"),
 "Datum: "+(r.date||"")+"    Uhrzeit: "+(r.time||"")+" Uhr",
 "Ort: "+(r.place||""),
 "Sicherheitskraft: "+(r.officer||""),
 "Beteiligte Personen: "+(r.involved||"-"),
 "Zeugen: "+(r.witnesses||"-"),
 "",
 "5W-ANGABEN",
 "Wer? "+(r.wer||""),
 "Was? "+(r.was||""),
 "Wann? "+(r.wann||""),
 "Wo? "+(r.wo||""),
 "Warum/Wie? "+(r.warum||""),
 "",
 "1. SACHVERHALT",
 r.sach||"",
 "",
 "2. MASSNAHMEN",
 r.mass||"",
 "",
 "3. POLIZEIÜBERGABE / WEITERGABE",
 r.police||"",
 "",
 "Beweismittel: "+(r.evidence||"-"),
 "Ergebnis: "+(r.result||"-"),
 "",
 "Unterschrift: "+(r.signature||"")
 ].join("\n");
}
if(typeof document==="undefined"){
 if(typeof module!=="undefined")module.exports={TEMPLATES:TEMPLATES,EXAM_CASES:EXAM_CASES,announcementFor:announcementFor,MACROS:MACROS,blank:blank,scoreReport:scoreReport,accuracyReport:accuracyReport,EXAM_CASES:EXAM_CASES,announcementFor:announcementFor,buildReport:buildReport,KEY:KEY};
 return;
}
var S={reports:[],rewardDay:"",rewarded:{},draft:blank(),msg:"",policeScene:false};
try{var saved=JSON.parse(localStorage.getItem(KEY)||localStorage.getItem("ihk-incident-reports-v105")||"null");if(saved&&Array.isArray(saved.reports))S=saved;}catch(e){}
if(!S.draft)S.draft=blank(); if(!S.rewarded)S.rewarded={};
function persist(){try{localStorage.setItem(KEY,JSON.stringify(S));}catch(e){}
 try{if(window.UnifiedSave)UnifiedSave.snapshot(false);}catch(e){}}
function field(id,fa,de,val,ph,area){
 return '<label class="rep-field"><span>'+fa+'<small dir="ltr">'+de+'</small></span>'+
 (area?'<textarea id="rep-'+id+'" rows="4" dir="ltr" placeholder="'+esc(ph||"")+'">'+esc(val||"")+'</textarea>'
      :'<input id="rep-'+id+'" dir="ltr" value="'+esc(val||"")+'" placeholder="'+esc(ph||"")+'">')+'</label>';
}
function collect(){
 ["examCase","date","time","place","officer","involved","witnesses","wer","was","wann","wo","warum","sach","mass","police","evidence","result","signature"].forEach(function(id){
  var el=document.getElementById("rep-"+id);if(el)S.draft[id]=el.value;
 });
 var sel=document.getElementById("rep-template");if(sel)S.draft.template=sel.value;
 return S.draft;
}
function render(){
 var r=S.draft,sc=scoreReport(r),tpl=TEMPLATES.find(function(x){return x.id===r.template;})||TEMPLATES[0];
 var list=S.reports.slice().reverse().map(function(x){
  var t=TEMPLATES.find(function(y){return y.id===x.template;})||TEMPLATES[0];
  return '<div class="rep-saved"><b>'+t.icon+' '+esc(t.fa)+'</b><small dir="ltr">'+esc(x.date)+' · '+esc(x.time)+' · '+esc(x.place||"")+' · '+x.score+'/100</small>'+
  '<div><button onclick="IncidentReport.load(\''+x.id+'\')">باز کردن · Öffnen</button>'+
  '<button onclick="IncidentReport.copySaved(\''+x.id+'\')">کپی · Kopieren</button>'+
  '<button class="rep-del" onclick="IncidentReport.remove(\''+x.id+'\')">حذف · Löschen</button></div></div>';
 }).join("")||'<p>هنوز گزارشی ثبت نشده است. · Noch kein Bericht gespeichert.</p>';
 document.getElementById("incidentReport").innerHTML=
 '<div class="rep-back"><div class="rep-box" dir="rtl" role="dialog" aria-label="ماکرونویسی و ثبت گزارش">'+
 '<div class="rep-top"><b>🧾 ماکرونویسی و ثبت گزارش v132<br><small dir="ltr">Makro-Schreiben & Ereignisbericht</small></b>'+
 '<button onclick="IncidentReport.close()" aria-label="بستن">✕ بستن · Zu</button></div>'+
 '<p class="rep-intro">قالب را انتخاب کن، 5W و شرح واقعه را کامل کن، جمله‌های آماده را با یک لمس وارد کن و گزارش را ثبت کن. گزارش کامل ۷۰+ امتیاز، <b>+۱۰ XP و ۲۰۰ € پول بازی</b> می‌دهد (هر قالب روزی یک بار).<br><span dir="ltr">Vorlage wählen, 5W und Sachverhalt ausfüllen, Makros einfügen und Bericht registrieren.</span></p>'+
 (S.msg?'<p class="rep-msg" role="status">'+esc(S.msg)+'</p>':"")+
 '<label class="rep-field"><span>قالب گزارش<small dir="ltr">Berichtsvorlage</small></span><select id="rep-template" onchange="IncidentReport.template(this.value)">'+
 TEMPLATES.map(function(x){return '<option value="'+x.id+'" '+(x.id===r.template?"selected":"")+'>'+x.icon+' '+esc(x.fa)+' · '+esc(x.de)+'</option>';}).join("")+'</select></label>'+
 '<label class="rep-field"><span>کیس دقیق امتحان گذشته<small dir="ltr">Exakter Prüfungsfall der Vorjahre</small></span><select id="rep-examCase" onchange="IncidentReport.examCase(this.value)">'+
 EXAM_CASES.map(function(x){return '<option value="'+x.id+'" '+(x.id===r.examCase?"selected":"")+'>'+esc(x.exam)+' · '+esc(x.fa)+' · '+esc(x.de)+'</option>';}).join("")+'</select></label>'+
 '<section class="rep-score"><b>📢 اعلام اتهام و شرایط به مظنون · <span dir="ltr">Vorwurf & Bedingungen ankündigen</span></b>'+
 '<p dir="ltr">'+esc(announcementFor(EXAM_CASES.find(function(x){return x.id===r.examCase;})).de)+'</p>'+
 '<p>'+esc(announcementFor(EXAM_CASES.find(function(x){return x.id===r.examCase;})).fa)+'</p>'+
 '<button class="rep-main" onclick="IncidentReport.announce()">📢 اعلام کن و در گزارش ثبت کن · Ankündigen & eintragen</button></section>'+
 '<div class="rep-grid">'+field("date","تاریخ","Datum",r.date,"2026-12-26")+field("time","ساعت","Uhrzeit",r.time,"18:30")+
 field("place","مکان","Ort",r.place,"Supermarkt, Eingang")+field("officer","مأمور امنیت","Sicherheitskraft",r.officer,"Iman Rashidi")+
 field("involved","افراد درگیر","Beteiligte Personen",r.involved,"Name / Beschreibung")+field("witnesses","شاهدان","Zeugen",r.witnesses,"Name, Telefon nur intern")+'</div>'+
 '<h3>❓ 5W · پنج سؤال اصلی</h3><div class="rep-grid">'+
 field("wer","چه کسی؟","Wer?",r.wer,"Eine männliche Person")+field("was","چه اتفاقی؟","Was?",r.was,"Diebstahl / Störung")+
 field("wann","کی؟","Wann?",r.wann,"26.12.2026, 18:30 Uhr")+field("wo","کجا؟","Wo?",r.wo,"Am Ausgang")+
 field("warum","چرا / چطور؟","Warum / Wie?",r.warum,"Flucht / Gefahr / Ursache")+'</div>'+
 '<h3>⚡ جمله‌های آماده ماکرو · <span dir="ltr">Makro-Sätze</span></h3><p class="rep-hint">اول روی کادر شرح واقعه یا اقدامات بزن، بعد جمله را انتخاب کن تا همان‌جا وارد شود.</p><div class="rep-macros">'+
 MACROS.map(function(m,i){return '<button onclick="IncidentReport.macro('+i+')"><span dir="ltr">'+esc(m.de)+'</span><small>'+esc(m.fa)+'</small></button>';}).join("")+'</div>'+
 field("sach","۱) شرح واقعه","1. Sachverhalt",r.sach,"",true)+
 field("mass","۲) اقدامات انجام‌شده","2. Maßnahmen",r.mass,"",true)+
 field("police","۳) تحویل به پلیس / ادامه کار","3. Polizeiübergabe",r.police,"",true)+
 '<div class="rep-grid">'+field("evidence","مدرک","Beweismittel",r.evidence,"Ware, Foto, Video")+
 field("result","نتیجه","Ergebnis",r.result,"Polizei übergeben / Lage beruhigt")+
 field("signature","امضا","Unterschrift",r.signature,"Iman Rashidi")+'</div>'+
 '<section class="rep-score"><b>امتیاز کیفیت گزارش: '+sc.score+'/100 · <span dir="ltr">Qualität '+sc.score+'/100</span></b>'+
 '<div class="bar"><i style="width:'+sc.score+'%"></i></div>'+
 sc.checks.map(function(c){return '<p>'+(c[1]?"✅":"⬜")+' '+esc(c[0])+' · '+c[2]+'</p>';}).join("")+
 '<hr><b>دقت جرم و شرایط قانونی: '+accuracyReport(r).score+'٪ · <span dir="ltr">Tat & Bedingungen '+accuracyReport(r).score+'%</span></b>'+
 accuracyReport(r).checks.map(function(c){return '<p>'+(c[1]?"✅":"⬜")+' '+esc(c[0])+'</p>';}).join("")+
 '<small>XP فقط وقتی داده می‌شود که جرم و همه شرایط قانونی دقیق نوشته شده باشد.</small></section>'+
 (S.policeScene?policeSceneHtml():"")+
 '<div class="rep-actions"><button class="rep-main" onclick="IncidentReport.register()">✅ ثبت گزارش · Bericht registrieren</button>'+
 '<button onclick="IncidentReport.preview()">👁 پیش‌نمایش · Vorschau</button>'+
 '<button onclick="IncidentReport.copy()">📋 کپی آلمانی · Kopieren</button>'+
 '<button onclick="IncidentReport.download()">⬇ دانلود TXT</button>'+
 '<button onclick="IncidentReport.print()">🖨 چاپ / PDF</button>'+
 '<button onclick="IncidentReport.newReport()">🆕 گزارش جدید · Neu</button></div>'+
 '<pre id="rep-preview" dir="ltr">'+esc(buildReport(r))+'</pre>'+
 '<h3>📁 گزارش‌های ثبت‌شده · <span dir="ltr">Registrierte Berichte ('+S.reports.length+')</span></h3>'+list+
 '<small>گزارش‌ها فقط روی همین گوشی ذخیره می‌شوند؛ اطلاعات حساس واقعی را وارد نکن. · Berichte bleiben nur auf diesem Gerät.</small>'+
 '</div></div>';
}
function policeSceneHtml(){
 return '<section class="rep-police" aria-label="ماشین پلیس می‌آید، مظنون را می‌برد و می‌رود">'+
 '<b>🚔 پلیس رسید · مظنون تحویل داده شد · ماشین پلیس رفت<br><span dir="ltr">Polizei trifft ein, übernimmt den Verdächtigen und fährt ab.</span></b>'+
 '<div class="rep-officer"><div class="head"></div><div class="body">SECURITY<br>Iman</div></div>'+
 '<div class="rep-suspect"><div class="head"></div><div class="body">مظنون<br>Verdächtiger</div></div>'+
 '<div class="rep-car"><div class="rep-light blue"></div><div class="rep-light red"></div><div class="rep-car-top"></div><div class="rep-car-body"></div><div class="rep-car-label">POLIZEI</div><div class="rep-wheel a"></div><div class="rep-wheel b"></div></div>'+
 '<div class="rep-road"></div></section>';
}
function siren(){
 try{
  var C=window.AudioContext||window.webkitAudioContext;if(!C)return;
  var ctx=new C(),o=ctx.createOscillator(),g=ctx.createGain();o.type="triangle";g.gain.value=.045;
  o.connect(g);g.connect(ctx.destination);var t=ctx.currentTime;
  for(var i=0;i<8;i++){o.frequency.setValueAtTime(i%2?880:660,t+i*.28);}
  o.start(t);o.stop(t+2.3);
 }catch(e){}
}
function open(){if(!document.getElementById("incidentReport")){var d=document.createElement("div");d.id="incidentReport";document.body.appendChild(d);}S.msg="";render();}
function close(){collect();persist();var el=document.getElementById("incidentReport");if(el)el.innerHTML="";}
function template(id){collect();var old=S.draft,tpl=TEMPLATES.find(function(x){return x.id===id;})||TEMPLATES[0];
 S.draft=Object.assign(blank(tpl),{date:old.date,time:old.time,place:old.place,officer:old.officer,signature:old.signature});S.msg="قالب عوض شد: "+tpl.fa;persist();render();}
function examCase(id){collect();var c=EXAM_CASES.find(function(x){return x.id===id;})||EXAM_CASES[0];
 var tpl=TEMPLATES.find(function(x){return x.id===c.template;})||TEMPLATES[0];
 S.draft.examCase=c.id;S.draft.template=c.template;S.draft.place=c.place;
 S.draft.was=c.charge;S.draft.wo=c.place;S.draft.warum=c.conditions;
 S.draft.sach=tpl.sach;S.draft.mass=tpl.mass;S.draft.police=tpl.police;S.draft.announcement="";
 S.msg="کیس امتحان انتخاب شد: "+c.exam+" · "+c.fa;persist();render();}
function announce(){collect();var c=EXAM_CASES.find(function(x){return x.id===S.draft.examCase;})||EXAM_CASES[0];
 var a=announcementFor(c);S.draft.announcement=a.de;
 if(S.draft.mass.indexOf("Ihnen wird vorgeworfen")<0)S.draft.mass=(S.draft.mass.trim()?S.draft.mass.trim()+" ":"")+a.de;
 S.msg="📢 اتهام و شرایط به مظنون اعلام و در گزارش ثبت شد: "+c.charge;
 persist();render();
 try{var u=new SpeechSynthesisUtterance(a.de);u.lang="de-DE";u.rate=.92;speechSynthesis.cancel();speechSynthesis.speak(u);}catch(e){}}
function macro(i){var m=MACROS[i];if(!m)return;var el=document.activeElement;
 if(!el||["rep-sach","rep-mass","rep-police"].indexOf(el.id)<0)el=document.getElementById("rep-mass");
 if(el){el.value=(el.value.trim()?el.value.trim()+" ":"")+m.de;el.focus();}collect();persist();}
function preview(){collect();persist();render();var p=document.getElementById("rep-preview");if(p)p.scrollIntoView({behavior:"smooth",block:"start"});}
function register(){
 var r=Object.assign({},collect()),sc=scoreReport(r),acc=accuracyReport(r);r.score=sc.score;r.accuracy=acc.score;
 if(sc.score<70||!acc.accurate){S.policeScene=false;
  S.msg="گزارش ثبت نشد: کیفیت "+sc.score+"/100 و دقت جرم/شرایط "+acc.score+"٪. بخش‌های ⬜ را دقیق کامل کن؛ XP فقط برای جرم و شرایط قانونی دقیق داده می‌شود.";
  persist();render();return;}
 r.id=r.id||("rep-"+Date.now());r.createdAt=new Date().toISOString();
 var ix=S.reports.findIndex(function(x){return x.id===r.id;});
 if(ix>=0)S.reports[ix]=r;else S.reports.push(r);
 S.draft=Object.assign({},r);
 var key=today()+":"+r.template,xp=0,euro=0;
 if(S.rewardDay!==today()){S.rewardDay=today();S.rewarded={};}
 if(!S.rewarded[key]){
  S.rewarded[key]=1;
  var tpl=TEMPLATES.find(function(x){return x.id===r.template;})||TEMPLATES[0];
  try{if(window.CourseXP)xp=CourseXP.award(10,tpl.domain);}catch(e){}
  try{if(window.GameWallet)euro=GameWallet.earn(200,"ثبت گزارش: "+tpl.fa,"Ereignisbericht: "+tpl.de,true);}catch(e){}
 }
 S.policeScene=true;
 S.msg="✅ جرم و شرایط قانونی دقیق نوشته شد · گزارش ثبت شد · کیفیت "+sc.score+"/100 · دقت "+acc.score+"٪"+(xp||euro?" · جایزه +"+xp+" XP · +"+euro+" €":" · جایزه این قالب امروز قبلاً گرفته شد")+" · 🚔 پلیس آمد، مظنون را برد و رفت.";
 persist();render();siren();
 setTimeout(function(){S.policeScene=false;persist();var el=document.querySelector(".rep-police");if(el)el.remove();},7600);
 try{if(window.GameFeedback)GameFeedback.record("report",true,S.msg,{milestone:sc.score>=90});}catch(e){}
}
function copyText(txt){if(navigator.clipboard&&navigator.clipboard.writeText)return navigator.clipboard.writeText(txt);
 var ta=document.createElement("textarea");ta.value=txt;document.body.appendChild(ta);ta.select();try{document.execCommand("copy");}catch(e){}ta.remove();return Promise.resolve();}
function copy(){collect();copyText(buildReport(S.draft));S.msg="متن آلمانی کپی شد. · Deutscher Bericht kopiert.";persist();render();}
function copySaved(id){var r=S.reports.find(function(x){return x.id===id;});if(r){copyText(buildReport(r));S.msg="گزارش ذخیره‌شده کپی شد.";render();}}
function download(){collect();var blob=new Blob([buildReport(S.draft)],{type:"text/plain;charset=utf-8"});
 var a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="ereignisbericht-"+(S.draft.date||today())+".txt";a.click();setTimeout(function(){URL.revokeObjectURL(a.href);},500);}
function printReport(){collect();var w=window.open("","_blank");if(!w){S.msg="پنجره چاپ باز نشد؛ کپی یا دانلود TXT را استفاده کن.";render();return;}
 w.document.write("<pre style='font:16px Arial;white-space:pre-wrap'>"+esc(buildReport(S.draft))+"</pre>");w.document.close();w.focus();w.print();}
function newReport(){S.draft=blank();S.msg="گزارش جدید آماده است.";persist();render();}
function load(id){var r=S.reports.find(function(x){return x.id===id;});if(r){S.draft=Object.assign({},r);S.msg="گزارش باز شد.";persist();render();window.scrollTo(0,0);}}
function remove(id){if(!confirm("این گزارش حذف شود؟ · Bericht löschen?"))return;
 S.reports=S.reports.filter(function(x){return x.id!==id;});S.msg="گزارش حذف شد.";persist();render();}
window.IncidentReport={open:open,close:close,template:template,examCase:examCase,announce:announce,macro:macro,preview:preview,register:register,
 copy:copy,copySaved:copySaved,download:download,print:printReport,newReport:newReport,load:load,remove:remove,
 TEMPLATES:TEMPLATES,EXAM_CASES:EXAM_CASES,announcementFor:announcementFor,MACROS:MACROS,buildReport:buildReport,scoreReport:scoreReport,accuracyReport:accuracyReport,state:function(){return JSON.parse(JSON.stringify(S));}};
window.openReport=open;
})();
