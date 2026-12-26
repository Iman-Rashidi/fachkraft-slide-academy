"use strict";
/* Technik & Sicherheitskonzept v89 — Kamera, Schranke, ÜMA/EMA/Alarm, Schlösser/Türen,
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

/* v89 simple Persian under German Technik sentence, parts, weaknesses, checks, Konzept and quiz. */
const TECH_FA={
kamera:{sentence:"دوربین برای ترساندن و حفظ مدرک است؛ جای نیروی امنیت را نمی‌گیرد.",parts:["تصویر از شبکه به مرکز کنترل می‌رود","چرخش، خم‌شدن و زوم","تصویر در تاریکی هم دیده می‌شود","ضبط یا آلارم را شروع می‌کند","محدوده بدون تصویر دوربین","حفظ مدرک برای پلیس","بررسی تصویر و خبرکردن نیروها"],weak:["نقطه کور و لنز پوشیده","نور بد یا نور روبه‌رو","بدون سرویس و هارد پر","دوربین خیلی بالا و چهره نامشخص"],check:["تصویر واضح و تاریخ و ساعت درست است؟","ضبط کار می‌کند و حافظه آزاد است؟","لنز تمیز و زاویه ثابت است؟","تابلوی حریم داده وجود دارد؟"],konzept:"دوربین در ورودی و خروجی و محل‌های باارزش، بدون نقطه کور، وصل به مرکز کنترل، سرویس منظم و مهلت حذف طبق حریم داده."},
schranke:{sentence:"راهبند ورود خودرو را تنظیم می‌کند؛ مسیر آتش‌نشانی همیشه باز است و بازکردن اضطراری معلوم است.",parts:["باز و بسته‌کردن مسیر ورود","توقف فیزیکی خودرو","بررسی خودکار پلاک","بازکردن برای خودرو مجاز","هنگام قطع برق یا آتش‌نشانی","همیشه باز نگه‌داشتن مسیر"],weak:["پیاده از زیر راهبند رد می‌شود","خودروی دوم چسبیده وارد می‌شود","قطع برق بدون بازکردن اضطراری","صف خودرو خیابان را می‌بندد"],check:["راهبند کامل باز و بسته می‌شود؟","بازکردن اضطراری و دستی معلوم است؟","لیست پلاک و تگ به‌روز است؟","مسیر پیاده جدا و روشن است؟"],konzept:"راهبند با پلاک‌خوان و تگ، ورودی جدا برای پیاده، بولارد ضد عبور، بازکردن اضطراری و مسیر آزاد آتش‌نشانی."},
uema:{sentence:"هنگام حمله آلارم بی‌صدا می‌زنم، مقاومت نمی‌کنم و مشخصات دقیق مهاجم را به پلیس می‌دهم.",parts:["آلارم بی‌صدا با دست یا پا","مهاجم متوجه نمی‌شود","بررسی و خبرکردن پلیس","قد، لباس و مسیر فرار","رفتن به محل و بررسی وضعیت"],weak:["دکمه دور یا ناشناخته است","کارکنان آموزش ندیده و وحشت می‌کنند","آلارم کاذب بدون خبر به مرکز","مشخصات مهاجم ثبت نشده است"],check:["دکمه در دسترس و آزمایش شده است؟","همه نیروها روند را می‌دانند؟","شماره مرکز و رمز معلوم است؟","بعد از آلارم آثار را دست نزن"],konzept:"دکمه حمله در صندوق و پذیرش، آلارم بی‌صدا به مرکز، کارکنان آموزش‌دیده، مشخصات روشن مهاجم و حفظ آثار تا آمدن پلیس."},
ema:{sentence:"دزدگیر ورود غیرمجاز را تشخیص و به مرکز کنترل خبر می‌دهد؛ نیروی مداخله وضعیت را در محل بررسی می‌کند.",parts:["تشخیص حرکت در اتاق","در یا پنجره باز شده است؟","تشخیص شکستن شیشه","روشن و خاموش‌کردن سیستم","خبر هنگام بازکردن دستگاه","آلارم بدون ورود واقعی"],weak:["سیستم فعال نشده است","حیوان یا پرده آلارم کاذب می‌دهد","حسگر پوشیده یا خراب است","بدون نیروی مداخله، آلارم واکنش ندارد"],check:["سیستم فعال است و خطا نشان نمی‌دهد؟","حسگر آزاد و بدون پوشش است؟","آلارم کاذب ثبت و علت رفع شده است؟","اتصال به مرکز آزمایش شده است؟"],konzept:"دزدگیر با حسگر حرکت، بازشدن و شکستن شیشه، ضد دستکاری، اتصال به مرکز و نیروی مداخله؛ آلارم کاذب بررسی و کم می‌شود."},
bma:{sentence:"سیستم اعلام حریق زود هشدار می‌دهد؛ کارکنان از راه نجات تخلیه می‌شوند و آتش‌نشانی با ۱۱۲ خبر می‌شود.",parts:["تشخیص زود دود","فعال‌کردن آلارم با دست","نشان‌دادن پیام‌های خطر","همیشه باز و روشن","خاموش‌کردن آتش کوچک اگر امن است","همه افراد به بیرون می‌روند"],weak:["راه نجات بسته یا قفل است","کپسول منقضی یا پشت وسایل است","کارکنان محل تجمع را نمی‌دانند","آلارم کاذب نادیده گرفته می‌شود"],check:["راه نجات باز و خروجی اضطراری آزاد است؟","کپسول بررسی‌شده و در دسترس است؟","محل تجمع و برنامه تخلیه معلوم است؟","خطای سیستم اعلام حریق دیده می‌شود؟"],konzept:"اعلام حریق با حسگر دود و شستی، راه نجات باز، کپسول بررسی‌شده، برنامه تخلیه و آموزش منظم."},
schloss:{sentence:"درها قفل کلاس مقاومت RC2 می‌گیرند؛ خروجی اضطراری از داخل همیشه بدون کلید باز می‌شود.",parts:["کلید قفل را باز و بسته می‌کند","قفل‌کردن در چند نقطه","حفاظت آزمایش‌شده در برابر ورود","از داخل همیشه باز می‌شود","در خودکار بسته می‌شود","کلید دست چه کسی است؟ لیست لازم است"],weak:["کلید گم شده ولی قفل عوض نشده است","در با گوه باز نگه داشته می‌شود","کلید اصلی بدون کنترل کپی شده است","خروجی اضطراری قفل است؛ خطر جانی"],check:["درها بسته و قفل می‌شوند؟","لیست کلید به‌روز و گم‌شدن خبر داده شده است؟","خروجی اضطراری از داخل آزاد باز می‌شود؟","قفل یا در آسیب دیده است؟"],konzept:"در امنیتی با قفل RC2 و چندنقطه‌ای، آرام‌بند، مدیریت کنترل‌شده کلید و در پانیک آزاد در خروجی اضطراری."},
zaun:{sentence:"حصار ضد بالا رفتن و نور، مهاجم را کند می‌کند و به مرکز کنترل وقت واکنش می‌دهد.",parts:["مرز را مشخص و عبور را کند می‌کند","بالا رفتن را سخت می‌کند","مهاجم را قابل دیدن می‌کند","جای پنهان‌شدن کنار حصار نیست","گذر کنترل‌شده","پیداکردن آسیب و سوراخ"],weak:["سوراخ یا آسیب در حصار","بوته و درخت کمک بالا رفتن است","گوشه تاریک بدون نور","در باز است یا قفل خراب است"],check:["حصار کامل و بدون سوراخ است؟","گیاه کنار حصار کوتاه شده است؟","نور کار می‌کند؟","درها بسته و قفل‌اند؟"],konzept:"حصار محکم ضد بالا رفتن، نور بیرونی، دید آزاد بدون گیاه، در کنترل‌شده و بازرسی منظم حصار در گشت."},
zutritt:{sentence:"ورود فقط با کارت معتبر است؛ مهمان ثبت‌نام، ثبت و همراهی می‌شود.",parts:["اثبات مجوز","بازکردن الکترونیکی در","عامل دوم کنار کارت","تشخیص قطعی شخص","فقط یک نفر برای هر مجوز","چه کسی، کی و نزد چه کسی؛ با حریم داده"],weak:["نفر دوم همراه نفر اول وارد می‌شود","کارت داده یا کپی شده است","مهمان بدون همراه در ساختمان است","مجوزهای قدیمی حذف نشده‌اند"],check:["کارت‌ها معتبر و شخصی‌اند؟","مهمان ثبت و همراهی می‌شود؟","مجوزها به‌روز و خروج‌ها حذف شده‌اند؟","گزارش فقط برای افراد مجاز دیده می‌شود؟"],konzept:"کنترل الکترونیکی ورود با کارت و رمز، گیت ضد ورود نفر دوم، ثبت و همراهی مهمان و بررسی منظم مجوزها."},
personal:{sentence:"نیروها با بی‌سیم، دفتر نگهبانی و سیستم کنترل گشت کار می‌کنند؛ همه حادثه‌ها ثبت می‌شود.",parts:["ارتباط فوری","ثبت حادثه‌ها","نقطه کنترل با NFC یا چیپ","کنترل در تاریکی","قابل دیدن و محافظت‌شده","نجات جان تا آمدن ۱۱۲","همراه داشتن و نشان‌دادن کارت"],weak:["بی‌سیم خالی یا بدون آنتن است","دفتر خالی و چیزی ثبت نشده است","نقطه‌های کنترل رد می‌شوند","بدون آموزش و دستورالعمل خدمت"],check:["بی‌سیم شارژ و آزمایش شده است؟","دفتر نگهبانی به‌روز نوشته می‌شود؟","همه نقطه‌های کنترل کامل رد شده‌اند؟","وسایل ایمنی و کمک اولیه کامل است؟"],konzept:"نیروی آموزش‌دیده با بی‌سیم، چراغ، وسایل ایمنی و کمک اولیه، سیستم کنترل گشت و ثبت کامل در دفتر نگهبانی."},
konzept:{sentence:"اقدام‌ها طبق اصل TOP است: فنی، سازمانی و انسانی خطرهای شناخته‌شده را پوشش می‌دهند.",parts:["ساختمان کجا آسیب‌پذیر است؟","ترکیب درست اقدام‌ها","تکنیک باید کار کند","دزدگیر و دوربین هنگام قطع برق","جایگزین هنگام خرابی","توجیه اقتصادی"],weak:["تکنیک گران بدون سرویس و نیرو","اقدام بدون ارتباط با خطر","بدون برنامه قطع برق یا خرابی سیستم","طرح کپی‌شده و نامتناسب با ساختمان"],check:["هر اقدام یک خطر را پوشش می‌دهد؟","سرویس و هزینه برنامه‌ریزی شده است؟","برنامه اضطراری و خرابی وجود دارد؟","نیرو آموزش‌دیده و کافی است؟"],konzept:"بعد از تحلیل نقطه ضعف، اقدام فنی، سازمانی و انسانی TOP ترکیب، سرویس و از نظر اقتصادی توجیه می‌شود."}};
const TECH_QUIZ_FA=[
{o:["ضبط‌کردن","ترساندن","مداخله فیزیکی"],why:"دوربین ضبط می‌کند و می‌ترساند؛ مداخله کار نیرو یا پلیس است."},
{o:["مقاومت‌کردن","آلارم بی‌صدا و بدون مقاومت","تعقیب مهاجم"],why:"حفاظت از خود اول است: آلارم بی‌صدا، مشخصات مهاجم و حفظ آثار."},
{o:["واکنش در محل","حسگر","برق"],why:"آلارم بدون واکنش حفاظت نمی‌کند؛ نیروی مداخله در محل بررسی می‌کند."},
{o:["کلاس اتاق ۲","کلاس مقاومت آزمایش‌شده در برابر ورود غیرمجاز","راه نجات ۲"],why:"کلاس مقاومت یعنی مقاومت آزمایش‌شده در و پنجره در برابر ورود."},
{o:["قفل باشد","از داخل بدون کلید باز شود","فقط با کلید اصلی باز شود"],why:"راه فرار همیشه از داخل باز می‌شود؛ حفاظت جان قبل از حفاظت در برابر سرقت است."},
{o:["فنی، سازمانی، انسانی","کامل، بهترین، عالی","در، مکان، نیرو"],why:"فهرست اقدام‌ها در طرح IHK طبق TOP مرتب می‌شود."},
{o:["در باز","گیت چرخان و توجه نیروها","فقط لیست مهمان"],why:"گیت برای هر مجوز فقط یک نفر را رد می‌کند."},
{o:["نقطه‌های کنترل واقعاً سر زده شده‌اند","قد بدن","دستمزد"],why:"ثبت گشت‌ها برای مشتری و طرح حفاظتی."}];
const TECH_MODEL_FA="نقطه‌های ضعف سوراخ حصار، نقطه کور دوربین، در جانبی ضعیف و حیاط تاریک است. فنی: دزدگیر وصل به مرکز کنترل، دوربین بدون نقطه کور، حصار محکم ضد بالا رفتن و نور، در RC2 با مدیریت کلید. سازمانی: سرویس، آزمایش ماهانه و ثبت در دفتر نگهبانی. انسانی: گشت با بی‌سیم و سیستم کنترل گشت؛ هنگام آلارم نیروی مداخله می‌آید و پلیس خبر می‌شود. اقدام‌ها طبق TOP و از نظر اقتصادی توجیه شده‌اند.";
const TECH_SCENARIO_FA="انباری با کالای باارزش در منطقه صنعتی است. حصار سوراخ دارد، دوربین نقطه کور دارد، در جانبی ضعیف و حیاط تاریک است. شب فقط یک نیروی امنیت هست و قبلاً دو ورود غیرمجاز و خرابکاری رخ داده است.";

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
<div class="tech-note"><b>⭐ نکته مهم امتحان</b><p>${s.note}</p><b>✍️ جمله آماده نوشتن:</b><p dir="ltr">${s.sentence}</p>${faUnder(TECH_FA[s.id].sentence)}</div></div>
<div class="academy-card"><b dir="ltr">Bestandteile · اجزا</b>${s.parts.map((p,i)=>`<div class="tech-part"><b dir="ltr">${p[0]}</b><span>${p[1]}</span><small dir="ltr">${p[2]}</small>${faUnder(TECH_FA[s.id].parts[i])}<button class="gghost" onclick="speakText('${p[0].replace(/'/g,"")}')">🔊</button></div>`).join("")}</div>
<div class="academy-card"><b>⚠️ Schwachstellen · نقاط ضعف</b><ul class="tech-list">${s.weak.map((w,i)=>`<li><span dir="ltr">${w}</span>${faUnder(TECH_FA[s.id].weak[i])}</li>`).join("")}</ul>
<b>✅ Kontrolle im Dienst · کنترل در شیفت</b><ul class="tech-list">${s.check.map((c,i)=>`<li><span dir="ltr">${c}</span>${faUnder(TECH_FA[s.id].check[i])}</li>`).join("")}</ul></div>
<div class="academy-card"><b>🧩 Satz fürs Sicherheitskonzept · جمله برای Konzept</b><p dir="ltr">${s.konzept}</p>${faUnder(TECH_FA[s.id].konzept)}
<button class="gghost" onclick="speakText('${s.konzept.replace(/'/g,"")}')">🔊 شنیدن جمله Konzept</button>
<button class="gbtn" onclick="tech.done['${s.id}']=true;tsave();technikHome()">${tech.done[s.id]?"✓ یاد گرفتم — برگشت":"یاد گرفتم ✓"}</button></div>
<div class="biz-nav"><button class="gghost" onclick="technikHome()">همه سیستم‌ها</button>${i<TECH.length-1?`<button class="gbtn" onclick="startTechnik(${i+1})">سیستم بعدی ▶</button>`:`<button class="gbtn" onclick="technikAnalyse()">تحلیل Konzept ▶</button>`}</div>`;
document.getElementById("gameOverlay").scrollTop=0;}
function technikAnalyse(){const covered=new Set();tech.measures.forEach(i=>TECH_MEASURES[i][2].forEach(r=>covered.add(r)));
document.getElementById("gameWrap").innerHTML=techHead()+
`<section class="biz-hero small"><img src="assets/forced-entry.webp" alt=""><div class="biz-hero-in"><span>KONZEPT-ANALYSE · TOP</span><h2 dir="ltr">Lagerhalle bei Nacht</h2><p>انبار شبانه: حصار سوراخ، دوربین با نقطه کور، در ضعیف، تاریکی، کالای باارزش، یک نگهبان تنها.</p></div></section>
<div class="academy-card"><b dir="ltr">Sachverhalt:</b><p dir="ltr">Eine Lagerhalle mit wertvoller Ware liegt in einem Industriegebiet. Der Zaun hat ein Loch, eine Kamera hat einen toten Winkel, die Seitentür ist schwach, der Hof ist dunkel. Nachts ist nur eine Sicherheitskraft vor Ort. Es gab bereits zwei Einbrüche und Vandalismus.</p>${faUnder(TECH_SCENARIO_FA)}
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
if(window.fbAllScore)fbAllScore("technik",total,"تحلیل Technik/Konzept ارزیابی شد.",{game:"Technik Konzept",de:"Technik- und Konzeptanalyse",fa:"تحلیل فنی و مفهوم امنیتی"});
const missing=TECH_RISKS.filter(r=>!covered.has(r[0]));
document.getElementById("gameWrap").innerHTML=techHead()+(window.fbAllHtml?fbAllHtml("technik"):"")+
`<div class="academy-card"><b>نمره تحلیل Konzept: ${total}/100 ${total>=85?"🏅 Gold":total>=50?"✓ قبول تمرینی":"ادامه تمرین"}</b>
<p>پوشش خطرها با اقدامات انتخابی: ${covered.size}/${TECH_RISKS.length} = ${coverPts}/30 ${missing.length?"· پوشش‌نداده: <b dir='ltr'>"+missing.map(m=>m[0]).join(", ")+"</b>":"· همه خطرها پوشش داده شد ✓"}</p>
${rows.map(r=>`<div class="skillrow"><span dir="ltr">${r[0]}</span><div class="skillbar"><div style="width:${r[1]/r[2]*100}%;background:#ffd54a"></div></div><b>${r[1]}/${r[2]}</b></div>`).join("")}
<p>نمره بر اساس معنی است؛ مترادف و جمله‌بندی متفاوت قبول است.</p></div>
<div class="academy-card"><b>پاسخ تو:</b><p dir="ltr">${(tech.text||"—").replace(/</g,"&lt;")}</p>
<b>مدل IHK (برای مقایسه، کپی لازم نیست):</b><p dir="ltr">Die Schwachstellen sind das Loch im Zaun, der tote Winkel der Kamera, die schwache Seitentür und der dunkle Hof. Technisch empfehle ich eine Einbruchmeldeanlage mit Aufschaltung zur Leitstelle, Videoüberwachung ohne tote Winkel, einen stabilen Zaun mit Übersteigschutz und Beleuchtung sowie RC2-Türen mit Schlüsselmanagement. Organisatorisch werden Wartung, monatliche Funktionsprüfung und Dokumentation im Wachbuch festgelegt. Personell kontrolliert der Streifendienst mit Funkgerät und Wächterkontrollsystem; bei Alarm fährt eine Interventionskraft zum Objekt und informiert die Polizei. Die Maßnahmen folgen dem TOP-Prinzip und sind wirtschaftlich begründet.</p>${faUnder(TECH_MODEL_FA)}
<button class="gbtn" onclick="technikAnalyse()">بهبود پاسخ</button><button class="gghost" onclick="technikHome()">همه سیستم‌های Technik</button></div>`;
document.getElementById("gameOverlay").scrollTop=0;}
function technikQuizStart(){techQuizI=0;techQuizScore=0;renderTechQuiz();}
function renderTechQuiz(){if(techQuizI>=TECH_QUIZ.length){document.getElementById("gameWrap").innerHTML=techHead()+`<div class="academy-card"><b>تست تکنیک: ${techQuizScore}/${TECH_QUIZ.length}</b><p>${techQuizScore>=7?"عالی؛ آماده تحلیل Konzept هستی.":"سیستم‌های ضعیف را دوباره بخوان و تست را تکرار کن."}</p><button class="gbtn" onclick="technikAnalyse()">تحلیل Konzept</button><button class="gghost" onclick="technikHome()">سیستم‌ها</button></div>`;return;}
const q=TECH_QUIZ[techQuizI];
document.getElementById("gameWrap").innerHTML=techHead()+`<p class="gsub">سؤال ${techQuizI+1}/${TECH_QUIZ.length} · امتیاز ${techQuizScore}</p><div class="academy-card"><b dir="ltr">${q.q}</b><p>${q.fa}</p>${q.o.map((o,i)=>`<button class="option-btn" onclick="answerTechQuiz(${i})"><span dir="ltr">${o}</span>${faUnder(TECH_QUIZ_FA[techQuizI].o[i])}</button>`).join("")}</div>`;}
function answerTechQuiz(i){const q=TECH_QUIZ[techQuizI],ok=i===q.a;if(ok)techQuizScore++;
 if(window.fbAll)fbAll("technik",ok,TECH_QUIZ_FA[techQuizI].why,{game:"Technik Quiz",de:q.q,fa:q.fa,correctDe:q.o?q.o[q.a]:(q.opts?q.opts[q.a]:""),explainFa:TECH_QUIZ_FA[techQuizI].why});
document.getElementById("gameWrap").innerHTML=techHead()+(window.fbAllHtml?fbAllHtml("technik"):"")+`<div class="academy-card"><b>${ok?"✅ درست":"❌ غلط"}</b><p dir="ltr">${q.q}</p>${faUnder(q.fa)}<p dir="ltr">${q.why}</p>${faUnder(TECH_QUIZ_FA[techQuizI].why)}<button class="gbtn" onclick="techQuizI++;renderTechQuiz()">بعدی ▶</button></div>`;}
window.openTechnik=openTechnik;window.technikHome=technikHome;window.startTechnik=startTechnik;
window.technikAnalyse=technikAnalyse;window.techMeasure=techMeasure;window.evaluateTechnik=evaluateTechnik;
window.technikQuizStart=technikQuizStart;window.answerTechQuiz=answerTechQuiz;
