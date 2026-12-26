"use strict";
/* Technik & Sicherheitskonzept v26 — Kamera, Schranke, ÜMA/EMA/Alarm, Schlösser/Türen,
   Zaun/Perimeter, Zutrittskontrolle, Personal/Einsatzmittel, Konzept-Analyse (TOP).
   Speaking character line + Persian help + important exam note + ready sentence under dialogue.
   Free German writing scored by meaning (semantic.js), exact model wording not required. */
const TKEY="technik-konzept-v26";
let tech=JSON.parse(localStorage.getItem(TKEY)||"{}");
tech.done=tech.done||{}; tech.measures=tech.measures||[]; tech.text=tech.text||""; tech.best=tech.best||0; tech.quiz=tech.quiz||{};
const tsave=()=>localStorage.setItem(TKEY,JSON.stringify(tech));
const TECH=[
{id:"kamera",icon:"📹",title:"Videoüberwachung · Kamera",fa:"دوربین مداربسته و نظارت تصویری",img:"assets/theft.webp",
 line:"Die Kamera zeichnet auf, aber sie greift nicht ein. Dafür brauchen wir Personal und eine Leitstelle.",
 lineFa:"دوربین ضبط می‌کند ولی مداخله نمی‌کند؛ برای مداخله نیرو و مرکز کنترل لازم است.",
 note:"نکته مهم امتحان: Kamera = Beweissicherung + Abschreckung، جای Personal را نمی‌گیرد. DSGVO: Hinweisschild، Zweck، Löschfrist، فقط افراد مجاز.",
 sentence:"Die Videoüberwachung dient der Abschreckung und Beweissicherung; sie ersetzt jedoch kein Sicherheitspersonal.",
 parts:[["die IP-Kamera","دوربین شبکه‌ای","Bild über Netzwerk an Leitstelle"],["die PTZ-Kamera","دوربین گردان/زوم","Schwenken, Neigen, Zoomen"],["die Nachtsicht / Infrarot","دید در شب","Bild auch bei Dunkelheit"],["der Bewegungsmelder","حسگر حرکت","Startet Aufnahme/Alarm"],["der tote Winkel","نقطه کور","Bereich ohne Kamerabild"],["die Aufzeichnung","ضبط","Beweis für Polizei sichern"],["die Leitstelle / NSL","مرکز کنترل/دریافت آلارم","Bild prüfen, Kräfte alarmieren"]],
 weak:["Tote Winkel und verdeckte Linse","Schlechtes Licht / Gegenlicht","Keine Wartung, volle Festplatte","Kamera zu hoch: Gesicht nicht erkennbar"],
 check:["Bild scharf? Datum/Uhrzeit richtig?","Aufzeichnung läuft? Speicher frei?","Linse sauber, Winkel unverändert?","Hinweisschild DSGVO vorhanden?"],
 konzept:"Kameras an Ein-/Ausgängen und Wertbereichen, ohne tote Winkel, Aufschaltung auf die Leitstelle, regelmäßige Wartung und Löschfristen nach DSGVO."},
{id:"schranke",icon:"🚧",title:"Schranke & Zufahrt",fa:"راهبند و کنترل ورود خودرو",img:"assets/stadium-crowd.webp",
 line:"Die Schranke trennt Fahrzeuge und Fußgänger. Im Notfall muss sie sich sofort öffnen lassen.",
 lineFa:"راهبند خودرو و پیاده را جدا می‌کند و در اضطرار باید فوری باز شود.",
 note:"نکته مهم: Schranke ist keine Wand — sie regelt, sie hält kein Fahrzeug mit Gewalt. Feuerwehrzufahrt immer frei, Notöffnung kennen.",
 sentence:"Die Schrankenanlage regelt die Zufahrt; die Feuerwehrzufahrt bleibt jederzeit frei und die Notöffnung ist bekannt.",
 parts:[["die Schrankenanlage","راهبند","Zufahrt öffnen/schließen"],["der Poller","بولارد/ستون مانع","Fahrzeuge physisch stoppen"],["die Kennzeichenerkennung","پلاک‌خوان ANPR","Kennzeichen automatisch prüfen"],["der Transponder","تگ/ریموت ورود","Berechtigte Fahrzeuge öffnen"],["die Notöffnung","بازکردن اضطراری","Bei Stromausfall/Feuerwehr"],["die Feuerwehrzufahrt","مسیر آتش‌نشانی","Immer frei halten"]],
 weak:["Fußgänger laufen unter der Schranke durch","Zweites Auto fährt direkt hinterher (Tailgating)","Stromausfall ohne Notöffnung","Rückstau blockiert die Straße"],
 check:["Schranke öffnet/schließt vollständig?","Notöffnung und Handbetrieb bekannt?","Kennzeichen-/Transponderliste aktuell?","Fußgängerweg getrennt und beleuchtet?"],
 konzept:"Schranke mit Kennzeichenerkennung und Transponder, getrennter Fußgängerzugang, Poller gegen Durchbruch, Notöffnung und freie Feuerwehrzufahrt."},
{id:"uema",icon:"🚨",title:"Überfallmeldeanlage (ÜMA)",fa:"سیستم اعلام سرقت مسلحانه/حمله",img:"assets/notwehr.webp",
 line:"Beim Überfall löse ich still den Alarm aus. Ich leiste keinen Widerstand und merke mir die Täterbeschreibung.",
 lineFa:"هنگام حمله بی‌صدا آلارم می‌زنم، مقاومت نمی‌کنم و مشخصات مهاجم را به خاطر می‌سپارم.",
 note:"نکته مهم: Eigenschutz geht vor! Stiller Alarm zur NSL/Polizei, kein Heldentum, danach Spuren sichern und Täterbeschreibung geben.",
 sentence:"Bei einem Überfall löse ich den stillen Alarm aus, leiste keinen Widerstand und gebe der Polizei eine genaue Täterbeschreibung.",
 parts:[["der Überfalltaster","دکمه اعلام حمله","Stiller Alarm per Hand/Fuß"],["der stille Alarm","آلارم بی‌صدا","Täter merkt nichts"],["die NSL (Notruf- und Serviceleitstelle)","مرکز دریافت آلارم","Prüft und alarmiert Polizei"],["die Täterbeschreibung","مشخصات مهاجم","Größe, Kleidung, Fluchtrichtung"],["die Interventionskraft","نیروی مداخله","Fährt zum Objekt, prüft Lage"]],
 weak:["Taster unerreichbar oder unbekannt","Personal nicht unterwiesen (Panik)","Fehlalarm ohne Rückmeldung an NSL","Täterbeschreibung fehlt"],
 check:["Taster erreichbar und getestet?","Alle Kräfte kennen Ablauf?","NSL-Nummer und Kennwort bekannt?","Nach Alarm: Spuren nicht anfassen"],
 konzept:"Überfalltaster an Kasse und Empfang, stiller Alarm zur NSL, unterwiesenes Personal, klare Täterbeschreibung und Spurensicherung bis die Polizei kommt."},
{id:"ema",icon:"🔔",title:"Einbruchmeldeanlage (EMA)",fa:"دزدگیر و سیستم اعلام ورود غیرمجاز",img:"assets/forced-entry.webp",
 line:"Die EMA meldet den Einbruch an die Leitstelle. Entscheidend ist: scharf schalten und Fehlalarme vermeiden.",
 lineFa:"دزدگیر ورود را به مرکز کنترل اعلام می‌کند؛ فعال‌کردن درست و کم‌کردن آلارم کاذب مهم است.",
 note:"نکته مهم: EMA erkennt und meldet — sie verhindert den Einbruch nicht allein. Scharf/Unscharf, Sabotageschutz, Intervention und Fehlalarm-Management gehören ins Konzept.",
 sentence:"Die Einbruchmeldeanlage erkennt und meldet den Einbruch an die Leitstelle; eine Interventionskraft prüft die Lage vor Ort.",
 parts:[["der Bewegungsmelder","حسگر حرکت داخلی","Bewegung im Raum erkennen"],["der Öffnungsmelder (Reedkontakt)","حسگر بازشدن در/پنجره","Tür/Fenster geöffnet?"],["der Glasbruchmelder","حسگر شکستن شیشه","Glasbruch erkennen"],["scharf / unscharf schalten","فعال/غیرفعال کردن","Anlage ein-/ausschalten"],["der Sabotageschutz","ضد دستکاری","Meldung bei Öffnen der Anlage"],["der Fehlalarm","آلارم کاذب","Alarm ohne echten Einbruch"]],
 weak:["Anlage nicht scharf geschaltet","Tiere/Vorhänge lösen Fehlalarm aus","Melder verdeckt oder defekt","Keine Intervention: Alarm ohne Reaktion"],
 check:["Scharf geschaltet? Störung angezeigt?","Melder frei und nicht verdeckt?","Fehlalarme dokumentiert und Ursache behoben?","Aufschaltung zur NSL getestet?"],
 konzept:"EMA mit Bewegungs-, Öffnungs- und Glasbruchmeldern, Sabotageschutz, Aufschaltung zur NSL und Interventionskraft; Fehlalarme werden ausgewertet und reduziert."},
{id:"bma",icon:"🔥",title:"Brandmeldeanlage & Alarmierung",fa:"اعلام حریق و آلارم عمومی",img:"assets/fire.webp",
 line:"Bei Feuer gilt: Menschen warnen, 112 rufen, Rettungswege nutzen — niemals den Aufzug.",
 lineFa:"در آتش: هشدار به مردم، تماس ۱۱۲، مسیر خروج — هرگز آسانسور.",
 note:"نکته مهم: Leben vor Sachwerten. BMA meldet früh, aber Räumung, Brandschutzhelfer und freie Rettungswege retten Menschen.",
 sentence:"Die Brandmeldeanlage warnt frühzeitig; die Mitarbeiter räumen über die Rettungswege und die Feuerwehr wird über 112 alarmiert.",
 parts:[["der Rauchmelder","حسگر دود","Rauch früh erkennen"],["der Handfeuermelder","شستی اعلام حریق","Alarm per Hand auslösen"],["die Brandmeldezentrale","مرکز اعلام حریق","Meldungen anzeigen"],["der Rettungsweg","مسیر خروج اضطراری","Immer frei und beleuchtet"],["der Feuerlöscher","کپسول آتش‌نشانی","Kleinbrand bekämpfen, wenn sicher"],["die Räumung","تخلیه","Alle Personen ins Freie"]],
 weak:["Rettungswege zugestellt oder verschlossen","Feuerlöscher abgelaufen/verstellt","Personal kennt Sammelplatz nicht","Fehlalarme werden ignoriert"],
 check:["Rettungswege frei? Notausgänge offen?","Feuerlöscher geprüft und erreichbar?","Sammelplatz und Räumungsplan bekannt?","BMA-Störung angezeigt?"],
 konzept:"Brandmeldeanlage mit Rauch- und Handfeuermeldern, freie Rettungswege, geprüfte Feuerlöscher, Räumungsplan und regelmäßige Unterweisung."},
{id:"schloss",icon:"🔐",title:"Schlösser, Türen & Widerstandsklasse",fa:"قفل‌ها، درها و کلاس مقاومت",img:"assets/reception-forced.webp",
 line:"Eine gute Tür braucht ein geprüftes Schloss und eine Widerstandsklasse — aber der Fluchtweg muss immer öffnen.",
 lineFa:"در خوب قفل تست‌شده و کلاس مقاومت می‌خواهد، ولی مسیر فرار همیشه باید باز شود.",
 note:"نکته مهم: RC2/RC3 = Widerstand gegen Einbruch. Konflikt lösen: Einbruchschutz ja, aber Notausgang/Paniktür muss von innen ohne Schlüssel öffnen.",
 sentence:"Die Türen erhalten Schlösser der Widerstandsklasse RC2; Notausgänge lassen sich von innen jederzeit ohne Schlüssel öffnen.",
 parts:[["der Schließzylinder","سیلندر قفل","Schlüssel sperrt/öffnet"],["die Mehrfachverriegelung","قفل چندنقطه‌ای","Tür an mehreren Punkten verriegeln"],["die Widerstandsklasse RC2/RC3","کلاس مقاومت در","Geprüfter Einbruchschutz"],["das Panikschloss","قفل پانیک خروج","Von innen immer öffnen"],["der Türschließer","آرام‌بند در","Tür schließt selbstständig"],["das Schlüsselmanagement","مدیریت کلید","Wer hat welchen Schlüssel? Liste!"]],
 weak:["Schlüssel verloren, Schloss nicht gewechselt","Tür wird mit Keil offen gehalten","Generalschlüssel unkontrolliert kopiert","Notausgang abgeschlossen = Lebensgefahr"],
 check:["Türen schließen und verriegeln?","Schlüsselliste aktuell? Verluste gemeldet?","Notausgang von innen frei zu öffnen?","Beschädigungen an Schloss/Tür?"],
 konzept:"Sicherheitstüren mit RC2-Schlössern und Mehrfachverriegelung, Türschließer, kontrolliertes Schlüsselmanagement und freie Paniktüren an Notausgängen."},
{id:"zaun",icon:"🧱",title:"Zaun & Perimeterschutz",fa:"نرده/حصار و حفاظت پیرامونی",img:"assets/lukas-locker.webp",
 line:"Der Zaun ist die erste Linie: Er verzögert, markiert die Grenze und macht den Einbruch sichtbar.",
 lineFa:"حصار خط اول است: تأخیر ایجاد می‌کند، مرز را مشخص و ورود را آشکار می‌کند.",
 note:"نکته مهم: Perimeterschutz = Zaun + Beleuchtung + Sicht frei + Kontrolle. Zaun allein stoppt niemanden lange; er gibt Zeit für Alarm und Personal.",
 sentence:"Der Zaun mit Übersteigschutz und Beleuchtung verzögert den Täter und gibt der Leitstelle Zeit zu reagieren.",
 parts:[["der Zaun / die Einfriedung","حصار پیرامونی","Grenze markieren, verzögern"],["der Übersteigschutz","ضد بالا رفتن","Übersteigen erschweren"],["die Außenbeleuchtung","نورپردازی بیرونی","Täter sichtbar machen"],["die Sichtachse","خط دید آزاد","Keine Verstecke am Zaun"],["das Tor","دروازه","Kontrollierter Durchlass"],["die Zaunkontrolle","بازرسی حصار","Schäden/Löcher finden"]],
 weak:["Löcher oder Schäden im Zaun","Büsche/Bäume als Kletterhilfe","Dunkle Ecken ohne Beleuchtung","Tor steht offen oder Schloss defekt"],
 check:["Zaun vollständig, keine Löcher?","Bewuchs am Zaun zurückgeschnitten?","Beleuchtung funktioniert?","Tore geschlossen und verriegelt?"],
 konzept:"Stabiler Zaun mit Übersteigschutz, Außenbeleuchtung, freier Sichtachse ohne Bewuchs, kontrollierte Tore und regelmäßige Zaunkontrolle im Streifendienst."},
{id:"zutritt",icon:"🪪",title:"Zutrittskontrolle",fa:"کنترل دسترسی و ورود افراد",img:"assets/arnold-badge.webp",
 line:"Ohne gültigen Ausweis kein Zutritt — auch nicht für den freundlichen Herrn im Anzug.",
 lineFa:"بدون کارت معتبر ورود ممنوع است؛ حتی برای آقای خوش‌برخورد کت‌وشلواری.",
 note:"نکته مهم: Zutritt nur mit Berechtigung, Besucher anmelden und begleiten, Daten DSGVO-konform. Höflich bleiben, aber konsequent: Hausrecht.",
 sentence:"Der Zutritt erfolgt nur mit gültigem Ausweis; Besucher werden angemeldet, registriert und begleitet.",
 parts:[["der Dienstausweis","کارت شناسایی خدمتی","Berechtigung nachweisen"],["der RFID-Chip / die Karte","کارت/چیپ ورود","Tür elektronisch öffnen"],["die PIN","رمز عددی","Zweiter Faktor zur Karte"],["die Biometrie","بیومتریک (اثر انگشت/چهره)","Person eindeutig erkennen"],["das Drehkreuz","گیت گردان","Nur eine Person pro Berechtigung"],["die Besucherliste","لیست بازدیدکننده","Wer, wann, zu wem — DSGVO"]],
 weak:["Tailgating: Zweiter geht mit durch","Ausweis weitergegeben oder kopiert","Besucher ohne Begleitung im Objekt","Alte Berechtigungen nicht gelöscht"],
 check:["Ausweise gültig und persönlich?","Besucher angemeldet und begleitet?","Berechtigungen aktuell (Austritte gelöscht)?","Protokoll nur für Berechtigte sichtbar?"],
 konzept:"Elektronische Zutrittskontrolle mit Ausweis und PIN, Drehkreuz gegen Tailgating, Besucherregistrierung mit Begleitung und regelmäßige Berechtigungsprüfung."},
{id:"personal",icon:"🦺",title:"Personal & Einsatzmittel",fa:"نیروی انسانی و ابزار کنترل",img:"assets/colleague-group.webp",
 line:"Technik meldet, Personal entscheidet. Mit Funk, Wachbuch und Kontrollpunkten bleibt jeder Einsatz nachvollziehbar.",
 lineFa:"تکنیک اعلام می‌کند، نیرو تصمیم می‌گیرد؛ با بی‌سیم، دفتر نگهبانی و نقاط کنترل همه‌چیز قابل پیگیری است.",
 note:"نکته مهم: Mensch + Technik + Organisation zusammen = Konzept. Dienstausweis §34a GewO, Dienstanweisung, Wachbuch und Wächterkontrollsystem beweisen die Arbeit.",
 sentence:"Das Personal arbeitet mit Funkgerät, Wachbuch und Wächterkontrollsystem; alle Vorkommnisse werden dokumentiert.",
 parts:[["das Funkgerät","بی‌سیم","Sofortige Verständigung"],["das Wachbuch / Dienstbuch","دفتر نگهبانی","Vorkommnisse dokumentieren"],["das Wächterkontrollsystem","سیستم کنترل گشت","Kontrollpunkte per NFC/Chip"],["die Taschenlampe","چراغ‌قوه","Kontrolle bei Dunkelheit"],["die Warnweste / PSA","جلیقه/تجهیزات ایمنی","Sichtbar und geschützt"],["der Erste-Hilfe-Koffer / AED","کمک‌های اولیه/دفیبریلاتور","Leben retten bis 112 kommt"],["der Dienstausweis (§34a GewO)","کارت خدمتی قانونی","Ausweis mitführen und zeigen"]],
 weak:["Funkgerät leer oder ohne Empfang","Wachbuch leer: nichts dokumentiert","Kontrollpunkte werden ausgelassen","Keine Unterweisung, keine Dienstanweisung"],
 check:["Funk geladen und getestet?","Wachbuch aktuell geführt?","Kontrollpunkte vollständig abgelaufen?","PSA und Erste Hilfe vollständig?"],
 konzept:"Geschultes Personal mit Funk, Taschenlampe, PSA und Erste Hilfe, Wächterkontrollsystem für Streifengänge und lückenlose Dokumentation im Wachbuch."},
{id:"konzept",icon:"🧩",title:"Konzept-Analyse · TOP",fa:"تحلیل مفهوم حفاظتی: فنی، سازمانی، انسانی",img:"assets/ticket-control.webp",
 line:"Ein gutes Konzept verbindet Technik, Organisation und Personal — und jede Maßnahme deckt ein konkretes Risiko.",
 lineFa:"مفهوم خوب تکنیک، سازمان و نیرو را وصل می‌کند و هر اقدام یک خطر مشخص را پوشش می‌دهد.",
 note:"نکته مهم IHK: Maßnahmenkatalog nach TOP — Technisch, Organisatorisch, Personell. Jede Maßnahme muss zum Risiko passen, Kosten und Wartung nicht vergessen.",
 sentence:"Die Maßnahmen folgen dem TOP-Prinzip: technische, organisatorische und personelle Maßnahmen decken die erkannten Risiken ab.",
 parts:[["die Schwachstellenanalyse","تحلیل نقاط ضعف","Wo ist das Objekt verwundbar?"],["das TOP-Prinzip","اصل فنی/سازمانی/انسانی","Maßnahmen sinnvoll kombinieren"],["die Wartung / Instandhaltung","سرویس و نگهداری","Technik muss funktionieren"],["die Notstromversorgung (USV)","برق اضطراری","Alarm/Kamera bei Stromausfall"],["die Redundanz","پشتیبان/جایگزین","Ersatz bei Ausfall"],["das Kosten-Nutzen-Verhältnis","نسبت هزینه به فایده","Wirtschaftlich begründen"]],
 weak:["Teure Technik ohne Wartung und Personal","Maßnahmen ohne Bezug zum Risiko","Kein Notfallplan bei Strom-/Systemausfall","Konzept kopiert statt auf Objekt angepasst"],
 check:["Jede Maßnahme deckt ein Risiko?","Wartung und Kosten eingeplant?","Notfall-/Ausfallplan vorhanden?","Personal unterwiesen und ausreichend?"],
 konzept:"Nach der Schwachstellenanalyse werden technische, organisatorische und personelle Maßnahmen (TOP) kombiniert, gewartet und wirtschaftlich begründet."}];
const TECH_RISKS=[["Einbruch","ورود غیرمجاز/سرقت از ساختمان"],["Diebstahl","دزدی کالا/دارایی"],["Überfall","حمله/زورگیری"],["Unbefugter Zutritt","ورود افراد غیرمجاز"],["Brand","آتش‌سوزی"],["Vandalismus","خرابکاری"]];
const TECH_MEASURES=[
["EMA mit Aufschaltung zur NSL + Intervention","دزدگیر متصل به مرکز کنترل + نیروی مداخله",["Einbruch"]],
["Videoüberwachung an Eingängen und Wertbereichen","دوربین ورودی و بخش‌های باارزش",["Einbruch","Diebstahl","Vandalismus"]],
["Zaun mit Übersteigschutz, Beleuchtung, freie Sicht","حصار ضدبالارفتن، نور، دید آزاد",["Einbruch","Unbefugter Zutritt","Vandalismus"]],
["RC2-Türen, Mehrfachverriegelung, Schlüsselmanagement","در RC2 و مدیریت کلید",["Einbruch","Diebstahl"]],
["Zutrittskontrolle mit Ausweis, PIN und Drehkreuz","کنترل ورود کارت+رمز+گیت",["Unbefugter Zutritt","Diebstahl"]],
["Überfalltaster, stiller Alarm, unterwiesenes Personal","دکمه حمله و آلارم بی‌صدا",["Überfall"]],
["Brandmeldeanlage, freie Rettungswege, Feuerlöscher","اعلام حریق و مسیر خروج آزاد",["Brand"]],
["Streifendienst mit Funk und Wächterkontrollsystem","گشت با بی‌سیم و کنترل نقاط",["Einbruch","Diebstahl","Vandalismus","Unbefugter Zutritt"]],
["Schranke mit Kennzeichenerkennung, Poller, Notöffnung","راهبند پلاک‌خوان و بولارد",["Unbefugter Zutritt"]],
["Wartungsvertrag und monatliche Funktionsprüfung","قرارداد سرویس و تست ماهانه",["Einbruch","Brand","Überfall"]]];
const TECH_QUIZ=[
{q:"Was leistet eine Kamera allein NICHT?",fa:"دوربین به‌تنهایی چه کاری نمی‌کند؟",o:["Aufzeichnen","Abschrecken","Physisch eingreifen"],a:2,why:"Kamera zeichnet auf und schreckt ab; eingreifen muss Personal/Polizei."},
{q:"ÜMA: richtiges Verhalten beim Überfall?",fa:"رفتار درست هنگام حمله؟",o:["Widerstand leisten","Stillen Alarm auslösen, kein Widerstand","Täter verfolgen"],a:1,why:"Eigenschutz geht vor: stiller Alarm, Täterbeschreibung, Spuren sichern."},
{q:"EMA meldet Einbruch. Was fehlt ohne Intervention?",fa:"دزدگیر بدون نیروی مداخله چه کم دارد؟",o:["Die Reaktion vor Ort","Der Melder","Der Strom"],a:0,why:"Alarm ohne Reaktion schützt nicht; Interventionskraft prüft vor Ort."},
{q:"RC2 bedeutet…",fa:"RC2 یعنی؟",o:["Raumklasse 2","Geprüfte Widerstandsklasse gegen Einbruch","Rettungsweg 2"],a:1,why:"Resistance Class: geprüfter Einbruchwiderstand von Türen/Fenstern."},
{q:"Notausgang mit Panikschloss muss…",fa:"خروج اضطراری باید؟",o:["Abgeschlossen sein","Von innen ohne Schlüssel öffnen","Nur mit Generalschlüssel öffnen"],a:1,why:"Fluchtweg: jederzeit von innen zu öffnen, Lebensschutz vor Einbruchschutz."},
{q:"TOP-Prinzip heißt…",fa:"اصل TOP؟",o:["Technisch, Organisatorisch, Personell","Total, Optimal, Perfekt","Tür, Ort, Personal"],a:0,why:"Maßnahmenkatalog im IHK-Konzept nach TOP ordnen."},
{q:"Tailgating an der Zutrittskontrolle verhindern durch…",fa:"جلوگیری از ورود نفر دوم؟",o:["Offene Tür","Drehkreuz und Aufmerksamkeit des Personals","Besucherliste allein"],a:1,why:"Drehkreuz lässt nur eine Person pro Berechtigung durch."},
{q:"Wächterkontrollsystem beweist…",fa:"سیستم کنترل گشت چه را ثابت می‌کند؟",o:["Dass Kontrollpunkte tatsächlich angelaufen wurden","Die Körpergröße","Den Lohn"],a:0,why:"Dokumentation der Streifengänge für Kunde und Konzept."}];
let techIdx=0,techQuizI=0,techQuizScore=0;
function techHead(){return aHead("Technik & Konzept");}
function openTechnik(){openGame();technikHome();}
function technikHome(){const doneN=Object.keys(tech.done).length;
document.getElementById("gameWrap").innerHTML=techHead()+
`<section class="biz-hero"><img src="assets/reception-forced.webp" alt=""><div class="biz-hero-in"><span>TECHNIK · SICHERHEITSKONZEPT · IHK</span><h2 dir="ltr">Kamera · Schranke · ÜMA/EMA · Schlösser · Zaun · Zutritt · Personal</h2><p>تحلیل تکنیک برای Konzept: هر سیستم چه می‌کند، نقطه ضعفش چیست، چطور کنترل می‌شود و جمله آماده نوشتن در امتحان چیست. پیشرفت: ${doneN}/${TECH.length} سیستم · بهترین نمره تحلیل: ${tech.best}/100</p></div></section>
<div class="biz-grid">${TECH.map((s,i)=>`<button class="biz-card3d" onclick="startTechnik(${i})"><span class="biz-photo"><img src="${s.img}" alt=""><em>${s.icon} ${tech.done[s.id]?"✓":"▶"}</em><span class="biz-shine"></span></span><span class="biz-cardtx"><b dir="ltr">${s.title}</b><small>${s.fa}</small><em dir="ltr">${s.sentence}</em></span></button>`).join("")}</div>
<button class="gbtn" onclick="technikAnalyse()">🧩 تحلیل Konzept: سناریوی انبار شبانه + انتخاب اقدامات + نوشتن آلمانی</button>
<button class="gbtn" onclick="technikQuizStart()">❓ تست سریع تکنیک (${TECH_QUIZ.length} سؤال)</button>
<button class="gghost" onclick="bizHome()">💼 برگشت به Business Simulator</button>`;
document.getElementById("gameOverlay").scrollTop=0;}
function startTechnik(i){techIdx=i;const s=TECH[i];
document.getElementById("gameWrap").innerHTML=techHead()+
`<section class="biz-hero small"><img src="${s.img}" alt=""><div class="biz-hero-in"><span>${s.icon} TECHNIK-ANALYSE</span><h2 dir="ltr">${s.title}</h2><p>${s.fa}</p></div></section>
<div class="academy-card tech-talk"><div class="tech-person"><img class="tech-face" src="assets/customer-needs.webp" alt="Herr Yilmaz, Sicherheitsfachkraft in Uniform"><b dir="ltr">Herr Yilmaz · Technik</b></div>
<p dir="ltr"><b>„${s.line}“</b></p><p>${s.lineFa}</p>
<button class="gghost" onclick="speakText('${s.line.replace(/'/g,"")}')">🔊 شخصیت حرف بزند</button>
<div class="tech-note"><b>⭐ نکته مهم امتحان</b><p>${s.note}</p><b>✍️ جمله آماده نوشتن:</b><p dir="ltr">${s.sentence}</p></div></div>
<div class="academy-card"><b dir="ltr">Bestandteile · اجزا</b>${s.parts.map(p=>`<div class="tech-part"><b dir="ltr">${p[0]}</b><span>${p[1]}</span><small dir="ltr">${p[2]}</small><button class="gghost" onclick="speakText('${p[0].replace(/'/g,"")}')">🔊</button></div>`).join("")}</div>
<div class="academy-card"><b>⚠️ Schwachstellen · نقاط ضعف</b><ul class="tech-list">${s.weak.map(w=>`<li dir="ltr">${w}</li>`).join("")}</ul>
<b>✅ Kontrolle im Dienst · کنترل در شیفت</b><ul class="tech-list">${s.check.map(c=>`<li dir="ltr">${c}</li>`).join("")}</ul></div>
<div class="academy-card"><b>🧩 Satz fürs Sicherheitskonzept · جمله برای Konzept</b><p dir="ltr">${s.konzept}</p>
<button class="gghost" onclick="speakText('${s.konzept.replace(/'/g,"")}')">🔊 شنیدن جمله Konzept</button>
<button class="gbtn" onclick="tech.done['${s.id}']=true;tsave();technikHome()">${tech.done[s.id]?"✓ یاد گرفتم — برگشت":"یاد گرفتم ✓"}</button></div>
<div class="biz-nav"><button class="gghost" onclick="technikHome()">همه سیستم‌ها</button>${i<TECH.length-1?`<button class="gbtn" onclick="startTechnik(${i+1})">سیستم بعدی ▶</button>`:`<button class="gbtn" onclick="technikAnalyse()">تحلیل Konzept ▶</button>`}</div>`;
document.getElementById("gameOverlay").scrollTop=0;}
function technikAnalyse(){const covered=new Set();tech.measures.forEach(i=>TECH_MEASURES[i][2].forEach(r=>covered.add(r)));
document.getElementById("gameWrap").innerHTML=techHead()+
`<section class="biz-hero small"><img src="assets/forced-entry.webp" alt=""><div class="biz-hero-in"><span>KONZEPT-ANALYSE · TOP</span><h2 dir="ltr">Lagerhalle bei Nacht</h2><p>انبار شبانه: حصار سوراخ، دوربین با نقطه کور، در ضعیف، تاریکی، کالای باارزش، یک نگهبان تنها.</p></div></section>
<div class="academy-card"><b dir="ltr">Sachverhalt:</b><p dir="ltr">Eine Lagerhalle mit wertvoller Ware liegt in einem Industriegebiet. Der Zaun hat ein Loch, eine Kamera hat einen toten Winkel, die Seitentür ist schwach, der Hof ist dunkel. Nachts ist nur eine Sicherheitskraft vor Ort. Es gab bereits zwei Einbrüche und Vandalismus.</p>
<p>اقدامات را انتخاب کن تا همه خطرها پوشش داده شوند؛ بعد Maßnahmenkatalog را به آلمانی بنویس. معنی و جمله‌بندی خودت نمره می‌گیرد، نه کپی جمله مدل.</p>
<b>خطرها:</b><div class="tech-risks">${TECH_RISKS.map(r=>`<span class="${covered.has(r[0])?"on":""}">${covered.has(r[0])?"✓":"○"} <b dir="ltr">${r[0]}</b> · ${r[1]}</span>`).join("")}</div></div>
${TECH_MEASURES.map((m,i)=>`<label class="biz-measure ${tech.measures.includes(i)?"on":""}"><input type="checkbox" ${tech.measures.includes(i)?"checked":""} onchange="techMeasure(${i},this.checked)"><span class="biz-top">${i+1}</span><span><b dir="ltr">${m[0]}</b><small>${m[1]} · deckt: ${m[2].join(", ")}</small></span></label>`).join("")}
<div class="academy-card"><b>✍️ Maßnahmenkatalog schreiben (Deutsch)</b>
<p>بنویس: خطرها، اقدامات فنی/سازمانی/انسانی (TOP)، دوربین/دزدگیر/حصار/در، گشت و مستندسازی، سرویس و هزینه. جمله‌های ساده و درست کافی است.</p>
<textarea id="techText" rows="9" dir="ltr" placeholder="Die Schwachstellen sind... Technisch empfehle ich... Organisatorisch... Personell..." oninput="tech.text=this.value;tsave();document.getElementById('techCount').textContent=this.value.trim()?this.value.trim().split(/\\s+/).length+' Wörter':'0 Wörter'">${tech.text.replace(/</g,"&lt;")}</textarea>
<p id="techCount">${tech.text.trim()?tech.text.trim().split(/\s+/).length+" Wörter":"0 Wörter"}</p>
<button class="gbtn" onclick="evaluateTechnik()">✅ ثبت و تصحیح هوشمند Konzept</button>
<button class="gghost" onclick="technikHome()">برگشت به سیستم‌ها</button></div>`;
document.getElementById("gameOverlay").scrollTop=0;}
function techMeasure(i,on){tech.measures=on?[...new Set([...tech.measures,i])]:tech.measures.filter(x=>x!==i);tsave();
const ta=document.getElementById("techText");if(ta)tech.text=ta.value;tsave();technikAnalyse();}
function evaluateTechnik(){const ta=document.getElementById("techText");if(ta)tech.text=ta.value;tsave();
const covered=new Set();tech.measures.forEach(i=>TECH_MEASURES[i][2].forEach(r=>covered.add(r)));
const coverPts=Math.round(covered.size/TECH_RISKS.length*30);
const grp=(terms,max,need)=>window.SemanticScore?SemanticScore.groupScore(tech.text,terms,max,need).points:0;
const rows=[
["Risikoanalyse / Schwachstellen",grp(["Einbruch","Diebstahl","Schwachstelle","Risiko","Zaun Loch","toter Winkel","dunkel","Vandalismus"],15,3),15],
["Technische Maßnahmen (Kamera/EMA/Zaun/Tür)",grp(["Kamera","Videoüberwachung","Einbruchmeldeanlage","Zaun","Beleuchtung","RC2","Schloss","Zutrittskontrolle","Schranke"],20,4),20],
["Organisatorische Maßnahmen (Wartung/Plan/Doku)",grp(["Wartung","Kontrolle","dokumentieren","Wachbuch","Dienstanweisung","Unterweisung","Notfallplan"],15,3),15],
["Personelle Maßnahmen (Streife/Funk/Intervention)",grp(["Streifendienst","Sicherheitskraft","Funkgerät","Intervention","Leitstelle","Polizei"],10,3),10],
["TOP + Begründung/Kosten",grp(["TOP","technisch organisatorisch personell","Kosten","wirtschaftlich","deshalb","weil"],10,2),10]];
const writePts=rows.reduce((a,r)=>a+r[1],0),total=coverPts+writePts;
tech.best=Math.max(tech.best,total);tsave();
const missing=TECH_RISKS.filter(r=>!covered.has(r[0]));
document.getElementById("gameWrap").innerHTML=techHead()+
`<div class="academy-card"><b>نمره تحلیل Konzept: ${total}/100 ${total>=85?"🏅 Gold":total>=50?"✓ قبول تمرینی":"ادامه تمرین"}</b>
<p>پوشش خطرها با اقدامات انتخابی: ${covered.size}/${TECH_RISKS.length} = ${coverPts}/30 ${missing.length?"· پوشش‌نداده: <b dir='ltr'>"+missing.map(m=>m[0]).join(", ")+"</b>":"· همه خطرها پوشش داده شد ✓"}</p>
${rows.map(r=>`<div class="skillrow"><span dir="ltr">${r[0]}</span><div class="skillbar"><div style="width:${r[1]/r[2]*100}%;background:#ffd54a"></div></div><b>${r[1]}/${r[2]}</b></div>`).join("")}
<p>نمره بر اساس معنی است؛ مترادف و جمله‌بندی متفاوت قبول است.</p></div>
<div class="academy-card"><b>پاسخ تو:</b><p dir="ltr">${(tech.text||"—").replace(/</g,"&lt;")}</p>
<b>مدل IHK (برای مقایسه، کپی لازم نیست):</b><p dir="ltr">Die Schwachstellen sind das Loch im Zaun, der tote Winkel der Kamera, die schwache Seitentür und der dunkle Hof. Technisch empfehle ich eine Einbruchmeldeanlage mit Aufschaltung zur Leitstelle, Videoüberwachung ohne tote Winkel, einen stabilen Zaun mit Übersteigschutz und Beleuchtung sowie RC2-Türen mit Schlüsselmanagement. Organisatorisch werden Wartung, monatliche Funktionsprüfung und Dokumentation im Wachbuch festgelegt. Personell kontrolliert der Streifendienst mit Funkgerät und Wächterkontrollsystem; bei Alarm fährt eine Interventionskraft zum Objekt und informiert die Polizei. Die Maßnahmen folgen dem TOP-Prinzip und sind wirtschaftlich begründet.</p>
<button class="gbtn" onclick="technikAnalyse()">بهبود پاسخ</button><button class="gghost" onclick="technikHome()">همه سیستم‌های Technik</button></div>`;
document.getElementById("gameOverlay").scrollTop=0;}
function technikQuizStart(){techQuizI=0;techQuizScore=0;renderTechQuiz();}
function renderTechQuiz(){if(techQuizI>=TECH_QUIZ.length){document.getElementById("gameWrap").innerHTML=techHead()+`<div class="academy-card"><b>تست تکنیک: ${techQuizScore}/${TECH_QUIZ.length}</b><p>${techQuizScore>=7?"عالی؛ آماده تحلیل Konzept هستی.":"سیستم‌های ضعیف را دوباره بخوان و تست را تکرار کن."}</p><button class="gbtn" onclick="technikAnalyse()">تحلیل Konzept</button><button class="gghost" onclick="technikHome()">سیستم‌ها</button></div>`;return;}
const q=TECH_QUIZ[techQuizI];
document.getElementById("gameWrap").innerHTML=techHead()+`<p class="gsub">سؤال ${techQuizI+1}/${TECH_QUIZ.length} · امتیاز ${techQuizScore}</p><div class="academy-card"><b dir="ltr">${q.q}</b><p>${q.fa}</p>${q.o.map((o,i)=>`<button class="option-btn" dir="ltr" onclick="answerTechQuiz(${i})">${o}</button>`).join("")}</div>`;}
function answerTechQuiz(i){const q=TECH_QUIZ[techQuizI],ok=i===q.a;if(ok)techQuizScore++;
document.getElementById("gameWrap").innerHTML=techHead()+`<div class="academy-card"><b>${ok?"✅ درست":"❌ غلط"}</b><p dir="ltr">${q.why}</p><button class="gbtn" onclick="techQuizI++;renderTechQuiz()">بعدی ▶</button></div>`;}
window.openTechnik=openTechnik;window.technikHome=technikHome;window.startTechnik=startTechnik;
window.technikAnalyse=technikAnalyse;window.techMeasure=techMeasure;window.evaluateTechnik=evaluateTechnik;
window.technikQuizStart=technikQuizStart;window.answerTechQuiz=answerTechQuiz;
