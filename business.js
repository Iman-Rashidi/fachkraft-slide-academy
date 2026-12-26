"use strict";
/* Security Business Simulator v88 Master Konzept + Netto/Brutto-Prüfungsformeln — Objektschutz, Veranstaltungsschutz, Verkauf.
   IHK 6-stage Sicherheitskonzept, calculator, Angebot/Rechnung, customer objections.
   Training simulation only; fictional company, hypothetical rates. */
const BKEY="security-business-v25";
let biz=JSON.parse(localStorage.getItem(BKEY)||"{}");
biz.best=biz.best||{}; biz.texts=biz.texts||{}; biz.measures=biz.measures||{};
biz.calc=biz.calc||{}; biz.risk=biz.risk||{}; biz.attempts=biz.attempts||0;
const bsave=()=>localStorage.setItem(BKEY,JSON.stringify(biz));
let bizIdx=0,bizStageN=0;
const BSTAGES=[
["1 · Informationssammlung","جمع‌آوری اطلاعات از وضعیت مشتری","Zuerst sammle ich alle Informationen über Objekt, Personen, Zeiten und bisherige Vorfälle."],
["2 · Risikoanalyse","تحلیل خطر و ارزیابی ریسک","Ich bewerte jedes Risiko nach Wahrscheinlichkeit und Schadensausmaß."],
["3 · Schutzzieldefinition","تعیین هدف‌های حفاظتی","Die Schutzziele sind der Schutz von Personen, Eigentum und Betriebsabläufen."],
["4 · Maßnahmenkatalog","فهرست اقدامات TOP","Ich wähle technische, organisatorische und personenbezogene Maßnahmen nach dem TOP-Prinzip."],
["5 · Kostenrechnung","محاسبه هزینه و پیشنهاد قیمت","Die Kosten ergeben sich aus Personalstunden, Zuschlägen, Sachkosten, Verwaltung und Gewinn zuzüglich Umsatzsteuer."],
["6 · Empfehlung an den Kunden","توصیه نهایی و دفاع از پیشنهاد","Ich empfehle dieses Konzept, weil es die erkannten Risiken verhältnismäßig und wirtschaftlich abdeckt."]];
const BIZ=[
{id:"objekt",title:"OBJEKTSCHUTZ",fa:"حفاظت از کارخانه و انبار",img:"assets/customer-needs.webp",
 place:"Industrieanlage · Lager · Parkplatz · Leitstelle",
 briefDe:"Eine Fabrik mit Lager, Seitentor und Parkplatz meldet Diebstähle und unbefugten Zutritt in der Nacht. Der Kunde wünscht Schutz, kennt aber seinen genauen Bedarf nicht.",
 briefFa:"کارخانه‌ای با انبار و درِ جانبی شب‌ها سرقت و ورود غیرمجاز دارد. مشتری حفاظت می‌خواهد ولی نیاز دقیقش را نمی‌داند؛ تو باید کشف کنی.",
 customer:"Frau Lehmann · Werksleiterin",
 lines:[
  ["Frau Lehmann","Nachts wurde Material aus unserem Lager gestohlen. Das Seitentor war offen.","شب از انبار ما جنس دزدیده شد؛ درِ جانبی باز بود.","نکته امتحان: اول Sachverhalt و زمان/مکان دقیق، نه حدس درباره دزد.","Zuerst kläre ich Sachverhalt, Ort, Zeit und bisherige Vorfälle."],
  ["Du · Fachkraft","Wie viele Zugänge gibt es, wer hat Schlüssel und wann ist niemand im Betrieb?","چند ورودی دارید، کلید دست کیست و چه وقت کسی در کارخانه نیست؟","نکته امتحان: Informationssammlung یعنی سؤال هدفمند درباره Zugang, Schlüssel, Zeiten.","Ich frage nach Zugängen, Schlüsseln, Arbeitszeiten und Alarmanlage."],
  ["Frau Lehmann","Zwei Tore, ein Lager und ab 22 Uhr ist das Gelände leer. Kameras sind alt.","دو در، یک انبار؛ از ساعت ۲۲ محوطه خالی است و دوربین‌ها قدیمی‌اند.","نکته امتحان: خطر از ترکیبِ خالی‌بودن + Zugang + Technik ضعیف ساخته می‌شود.","Das Risiko steigt durch leeres Gelände, offene Zugänge und veraltete Technik."]],
 info:["Objektart, Größe, Zugänge, Zaun/Tore","Arbeitszeiten, Leerzeiten, Schlüsselinhaber","Werte im Lager, bisherige Vorfälle","Alarm, Video, Beleuchtung, Brandschutz","Hausrecht, Ansprechpartner, Notfallplan"],
 risks:[["Unbefugter Zutritt / Hausfriedensbruch §123 StGB","ورود غیرمجاز"],["Diebstahl §242 StGB im Lager","سرقت از انبار"],["Brand / blockierter Rettungsweg","آتش و مسیر فرار بسته"],["Vandalismus / Sabotage §303 StGB","خرابکاری"],["Datenschutz bei Video/Besucherliste (DSGVO)","حفاظت داده دوربین و لیست"]],
 goals:["Personen und Eigentum schützen","Unbefugten Zutritt erkennen und verhindern","Diebstahl und Sachbeschädigung reduzieren","Rettungswege und Brandschutz sichern","Vorfälle lückenlos dokumentieren"],
 measures:[
  ["T","Videoüberwachung mit Hinweis + Aufzeichnung","دوربین با تابلو و ضبط",[0,1,3,4]],
  ["T","Beleuchtung, Zaun- und Torsicherung, Schließanlage","نور، حصار، قفل",[0,1,3]],
  ["T","Einbruch-/Brandmeldeanlage zur Leitstelle","آلارم به مرکز کنترل",[0,1,2]],
  ["O","Zutrittskontrolle, Besucherausweis, Schlüsselordnung","کنترل ورود و کلید",[0,1,4]],
  ["O","Unregelmäßige Kontrollgänge + Wachbuch","گشت نامنظم و دفتر ثبت",[0,1,2,3]],
  ["O","Dienstanweisung, Notfall- und Alarmplan","دستورالعمل و برنامه اضطراری",[2,4]],
  ["P","2 Kräfte Nachtschicht, Eigenschutz, Funk","دو نیرو شب، بی‌سیم",[0,1,2,3]],
  ["P","Unterweisung Brandschutz/Datenschutz","آموزش آتش و داده",[2,4]]],
 calc:{staff:4,hours:8,days:30,rate:25,surcharge:10,sach:800,verw:8,gewinn:10,einmal:1500},
 objections:[
  ["Warum brauchen wir zwei Kräfte? Einer ist billiger.","چرا دو نفر؟ یک نفر ارزان‌تر است.","Eigenschutz, Kontrollgang und Leitstelle gleichzeitig; ein einzelner Mitarbeiter kann nicht überall sein."],
  ["Ein Konkurrent ist 20 % günstiger.","رقیب ۲۰٪ ارزان‌تر است.","Ich vergleiche Leistung, Qualifikation §34a GewO, Zuschläge und Dokumentation, nicht nur den Preis."],
  ["Reichen Kameras nicht aus?","دوربین کافی نیست؟","Technik erkennt, aber Personal reagiert, deeskaliert und dokumentiert; TOP verbindet beides."]],
 model:"Nach Informationssammlung und Risikoanalyse empfehle ich Zutrittskontrolle, Video mit Datenschutzhinweis, Beleuchtung, unregelmäßige Kontrollgänge und zwei Kräfte in der Nacht. So werden Zutritt, Diebstahl und Brandgefahr verhältnismäßig reduziert; alle Vorfälle werden im Wachbuch dokumentiert."},
{id:"event",title:"VERANSTALTUNGSSCHUTZ",fa:"حفاظت کنسرت و مراسم",img:"assets/stadium-crowd.webp",
 place:"Konzert · Einlass · VIP · Notausgänge",
 briefDe:"Ein Konzert mit 3.000 Besuchern: enger Einlass, Alkohol, VIP-Bereich und nur zwei Notausgänge. Der Veranstalter will wenig Personal, aber maximale Sicherheit.",
 briefFa:"کنسرت ۳۰۰۰ نفری با ورودی تنگ، الکل و VIP؛ برگزارکننده نیروی کم می‌خواهد ولی امنیت کامل. تو باید تعادل قانونی و اقتصادی بسازی.",
 customer:"Herr Yilmaz · Veranstalter",
 lines:[
  ["Herr Yilmaz","Wir erwarten 3.000 Gäste. Der Einlass ist eng, aber wir wollen Kosten sparen.","۳۰۰۰ مهمان داریم؛ ورودی تنگ است ولی می‌خواهیم هزینه کم شود.","نکته امتحان: Leben/Sicherheit geht vor Kostenersparnis.","Der Schutz von Leben und Gesundheit hat Vorrang vor Kosteneinsparungen."],
  ["Du · Fachkraft","Wie viele Ein- und Ausgänge, Rettungswege und Sanitäter sind geplant?","چند ورودی/خروجی، مسیر نجات و امدادگر برنامه‌ریزی شده؟","نکته امتحان: اول Kapazität و Rettungswege، بعد Personalstärke.","Zuerst prüfe ich Kapazität, Rettungswege und medizinische Versorgung."],
  ["Herr Yilmaz","Zwei Notausgänge, ein VIP-Bereich und viel Alkohol an den Ständen.","دو خروجی اضطراری، بخش VIP و الکل زیاد.","نکته امتحان: Alkohol + Gedränge = Eskalation و Panik-Risiko.","Alkohol und Gedränge erhöhen das Risiko von Gewalt und Panik."]],
 info:["Besucherzahl, Kapazität, Einlasszeiten","Ein-/Ausgänge, Rettungswege, Sammelplatz","VIP, Bühne, Technik, Alkohol-Verkauf","Sanitätsdienst, Feuerwehr, Polizei-Kontakt","Wetter, Verkehr, Nachbarschaft, Hausrecht"],
 risks:[["Gedränge / Panik am Einlass","ازدحام و وحشت"],["Gewalt durch Alkohol, Körperverletzung §223 StGB","خشونت الکلی"],["Blockierte Rettungswege / Brand","مسیر نجات بسته و آتش"],["Einlass ohne Ticket / Hausfriedensbruch §123","ورود بدون بلیت"],["Medizinischer Notfall, §323c StGB Hilfe","اورژانس پزشکی"]],
 goals:["Leben und Gesundheit der Besucher schützen","Geordneten Einlass ohne Gedränge sichern","Rettungswege jederzeit frei halten","Konflikte deeskalieren, Hausrecht durchsetzen","Schnelle Hilfe und Dokumentation sichern"],
 measures:[
  ["T","Absperrgitter, Einlassschleusen, Beschilderung","نرده و مسیر ورود",[0,2,3]],
  ["T","Funkgeräte, Lautsprecher, Notbeleuchtung","بی‌سیم و بلندگو",[0,2,4]],
  ["O","Einlasskontrolle Ticket/Ausweis, Taschen nur mit Einwilligung","کنترل بلیت؛ کیف فقط با رضایت",[3,1]],
  ["O","Crowd-Management, Zählung, Stopp bei Kapazität","مدیریت جمعیت و توقف ورود",[0,2]],
  ["O","Rettungswege frei, Sammelplatz, Alarmplan","مسیر نجات و محل تجمع",[2,4]],
  ["O","VIP-Zutritt nur mit Berechtigung","VIP فقط با مجوز",[3,1]],
  ["P","Genug Kräfte an Einlass/Notausgängen, Deeskalation","نیروی کافی و تنش‌زدایی",[0,1,2,3]],
  ["P","Erste-Hilfe-Team, AED, 112-Alarmierung","کمک اولیه و AED",[4,2]]],
 calc:{staff:12,hours:6,days:4,rate:28,surcharge:25,sach:1200,verw:8,gewinn:10,einmal:900},
 objections:[
  ["12 Kräfte sind zu teuer. Gehen auch 6?","۱۲ نفر گران است؛ ۶ نفر نمی‌شود؟","Einlass, Notausgänge und VIP müssen gleichzeitig besetzt sein; sonst entstehen Gedränge und blockierte Rettungswege."],
  ["Warum Taschenkontrolle nur mit Einwilligung?","چرا کنترل کیف فقط با رضایت؟","Sicherheitskräfte haben kein Hoheitsrecht; ohne Einwilligung entscheidet die Polizei."],
  ["Der VIP-Bereich braucht doch keine Kontrolle.","VIP کنترل لازم ندارد.","Gerade dort schützen Zutrittsregeln Personen, Künstler und Eigentum und verhindern Konflikte."]],
 model:"Ich empfehle getrennte Einlassschleusen, Zählung mit Einlassstopp, freie Rettungswege, Funk, Deeskalationskräfte an Einlass und Notausgängen sowie ein Erste-Hilfe-Team. Taschen werden nur mit Einwilligung kontrolliert; das Hausrecht wird verhältnismäßig durchgesetzt."},
{id:"verkauf",title:"VERKAUF VON SICHERHEITSDIENSTLEISTUNGEN",fa:"فروش مشاوره‌ای خدمات امنیتی",img:"assets/customer-greeting.webp",
 place:"Beratung · Büro · Bedarf · Angebot",
 briefDe:"Ein Geschäftsführer sagt nur: „Ich brauche einen Sicherheitsdienst für mein Unternehmen.“ Er kennt seinen Bedarf nicht und vergleicht nur Preise.",
 briefFa:"مدیر فقط می‌گوید نگهبان می‌خواهم و فقط قیمت مقایسه می‌کند. تو باید نیاز واقعی را کشف کنی، نه گران‌ترین بسته را بفروشی.",
 customer:"Herr Berger · Geschäftsführer",
 lines:[
  ["Herr Berger","Ich brauche einen Sicherheitsdienst für mein Unternehmen.","برای شرکت‌ام خدمات امنیتی می‌خواهم.","نکته امتحان: فروش حرفه‌ای با Bedarfsanalyse شروع می‌شود، نه با قیمت.","Zuerst analysiere ich den tatsächlichen Bedarf des Kunden."],
  ["Du · Fachkraft","Was soll geschützt werden: Personen, Eigentum, Daten oder Betriebsabläufe?","چه چیزی باید محافظت شود: افراد، اموال، داده یا روند کار؟","نکته امتحان: Schutzziel قبل از Maßnahme و Preis.","Vor Maßnahmen und Preis definiere ich die Schutzziele."],
  ["Herr Berger","Ein anderer Anbieter ist billiger. Warum soll ich Sie nehmen?","دیگری ارزان‌تر است؛ چرا شما؟","نکته امتحان: با Qualität, Recht, Dokumentation دفاع کن، نه تخفیف کور.","Ich begründe den Preis mit Qualifikation, Rechtssicherheit und Dokumentation."]],
 info:["Branche, Objekt, Öffnungszeiten","Personen, Werte, Daten, Betriebsabläufe","Bisherige Vorfälle und Schwachstellen","Gesetzliche Pflichten, Hausrecht, Datenschutz","Budget, Vertragslaufzeit, Erwartungen"],
 risks:[["Falsche Leistung verkauft (Bedarf unbekannt)","فروش خدمت اشتباه"],["Unbefugter Zutritt / Diebstahl","ورود و سرقت"],["Rechtliche Fehler, fehlende §34a-Qualifikation","خطای حقوقی و صلاحیت"],["Datenschutzverstoß bei Video/Listen","نقض داده"],["Unzufriedener Kunde, Vertragskündigung","نارضایتی و فسخ"]],
 goals:["Echten Bedarf statt Maximalpaket verkaufen","Personen, Eigentum und Daten schützen","Rechtssichere, qualifizierte Leistung anbieten","Transparenten Preis mit Nutzen erklären","Langfristige Kundenbeziehung aufbauen"],
 measures:[
  ["T","Objektbegehung mit Schwachstellen-Checkliste","بازدید و چک‌لیست ضعف‌ها",[0,1]],
  ["T","Passende Technik: Zutritt, Video, Alarm","فناوری متناسب",[1,3]],
  ["O","Schriftliches Sicherheitskonzept in 6 Stufen","مفهوم کتبی شش‌مرحله‌ای",[0,2,4]],
  ["O","Transparentes Angebot: Netto, MwSt., Brutto","پیشنهاد شفاف قیمت",[4,0]],
  ["O","Dienstanweisung, Wachbuch, Monatsbericht","دستورالعمل و گزارش ماهانه",[2,4]],
  ["P","Qualifizierte Kräfte §34a GewO, Dienstausweis","نیروی صلاحیت‌دار و کارت خدمت",[2,1]],
  ["P","Beratung, Deeskalation, Kundengespräch","مشاوره و گفت‌وگوی مشتری",[4,0]],
  ["P","Datenschutz-Unterweisung","آموزش حفاظت داده",[3,2]]],
 calc:{staff:2,hours:8,days:22,rate:26,surcharge:10,sach:400,verw:8,gewinn:12,einmal:600},
 objections:[
  ["Das ist zu teuer.","خیلی گران است.","Ich zeige die Kostenaufstellung und biete eine kleinere, aber sichere Alternative an, ohne Schutzziele zu gefährden."],
  ["Ich brauche nur einen Mann am Tor.","فقط یک نفر دم در می‌خواهم.","Ich prüfe, ob Eigenschutz, Pausen, Kontrollgänge und Alarmierung damit überhaupt möglich sind."],
  ["Können Sie den Preis garantiert senken?","قیمت را حتماً کم می‌کنید؟","Ich senke nur Leistungen, die das Risiko nicht erhöhen, und erkläre jede Änderung schriftlich."]],
 model:"Ich verkaufe nicht das teuerste Paket, sondern analysiere Bedarf, Risiken und Schutzziele. Danach erstelle ich ein Sicherheitskonzept mit TOP-Maßnahmen, transparenter Kostenrechnung und begründeter Empfehlung. So erhält der Kunde Rechtssicherheit, Dokumentation und einen fairen Preis."}];

/* v88 simple Persian under German Business stages, checklists, goals, defence and model. */
const BSTAGE_SENT_FA=["اول همه اطلاعات ساختمان، افراد، زمان‌ها و حادثه‌های قبلی را جمع می‌کنم.","هر خطر را با احتمال و شدت خسارت ارزیابی می‌کنم.","هدف حفاظت، حفاظت از افراد، اموال و روند کار است.","اقدام‌های فنی، سازمانی و انسانی را طبق اصل TOP انتخاب می‌کنم.","هزینه از ساعت نیرو، فوق‌العاده، تجهیزات، مدیریت و سود، به‌علاوه مالیات ساخته می‌شود.","این طرح را پیشنهاد می‌دهم، چون خطرهای شناخته‌شده را متناسب و اقتصادی پوشش می‌دهد."];
const BIZ_FA={
objekt:{sent:["اول وضعیت، مکان، زمان و حادثه‌های قبلی را روشن می‌کنم.","درباره ورودی‌ها، کلیدها، ساعت کار و دزدگیر سؤال می‌کنم.","محوطه خالی، ورودی باز و تکنیک قدیمی خطر را زیاد می‌کند."],
info:["نوع و اندازه ساختمان، ورودی‌ها، حصار و درها","ساعت کار و خالی‌بودن، صاحبان کلید","ارزش کالای انبار و حادثه‌های قبلی","دزدگیر، دوربین، نور و حفاظت آتش","حق محل، شخص تماس و برنامه اضطراری"],
goals:["حفاظت از افراد و اموال","شناسایی و جلوگیری از ورود غیرمجاز","کم‌کردن سرقت و تخریب","امن‌کردن راه نجات و حفاظت آتش","ثبت کامل همه حادثه‌ها"],
defense:["حفاظت از خود، گشت و مرکز کنترل هم‌زمان لازم است؛ یک نفر نمی‌تواند همه‌جا باشد.","خدمت، صلاحیت §34a، فوق‌العاده‌ها و مستندسازی را مقایسه می‌کنم، نه فقط قیمت را.","تکنیک خطر را می‌بیند، اما نیرو واکنش نشان می‌دهد، آرام می‌کند و ثبت می‌کند؛ TOP هر دو را وصل می‌کند."],
model:"بعد از جمع‌آوری اطلاعات و تحلیل خطر، کنترل ورود، دوربین با تابلوی حریم داده، نور، گشت نامنظم و دو نیرو در شب را پیشنهاد می‌دهم. این‌گونه ورود غیرمجاز، سرقت و خطر آتش متناسب کم می‌شود و همه حادثه‌ها در دفتر ثبت می‌شود."},
event:{sent:["حفاظت از جان و سلامت از صرفه‌جویی مهم‌تر است.","اول ظرفیت، راه‌های نجات و کمک پزشکی را بررسی می‌کنم.","الکل و ازدحام خطر خشونت و وحشت را زیاد می‌کند."],
info:["تعداد مهمان، ظرفیت و زمان ورود","ورودی و خروجی، راه نجات و محل تجمع","VIP، صحنه، تکنیک و فروش الکل","امداد، آتش‌نشانی و تماس پلیس","هوا، ترافیک، همسایه‌ها و حق محل"],
goals:["حفاظت از جان و سلامت مهمان‌ها","ورودی منظم بدون ازدحام","باز نگه‌داشتن همیشگی راه نجات","آرام‌کردن درگیری و اجرای حق محل","کمک سریع و مستندسازی"],
defense:["ورودی، خروجی اضطراری و VIP باید هم‌زمان نیرو داشته باشند؛ وگرنه ازدحام و راه نجات بسته می‌شود.","نیروی امنیت اختیار پلیسی ندارد؛ بدون رضایت، پلیس تصمیم می‌گیرد.","در VIP هم قانون ورود از افراد، هنرمندان و اموال حفاظت و از درگیری جلوگیری می‌کند."],
model:"مسیرهای جدا برای ورود، شمارش و توقف ورود هنگام ظرفیت، راه نجات باز، بی‌سیم، نیروهای تنش‌زدایی در ورودی و خروجی اضطراری و تیم کمک اولیه را پیشنهاد می‌دهم. کیف فقط با رضایت کنترل می‌شود و حق محل متناسب اجرا می‌شود."},
verkauf:{sent:["اول نیاز واقعی مشتری را تحلیل می‌کنم.","قبل از اقدام و قیمت، هدف‌های حفاظت را مشخص می‌کنم.","قیمت را با صلاحیت، امنیت حقوقی و مستندسازی توجیه می‌کنم."],
info:["صنعت، ساختمان و ساعت کار","افراد، اموال، داده و روند کار","حادثه‌های قبلی و نقطه‌های ضعف","وظایف قانونی، حق محل و حریم داده","بودجه، مدت قرارداد و انتظارها"],
goals:["فروش نیاز واقعی، نه گران‌ترین بسته","حفاظت از افراد، اموال و داده","خدمت قانونی و صلاحیت‌دار","توضیح قیمت شفاف و فایده آن","ساختن رابطه بلندمدت با مشتری"],
defense:["جدول هزینه را نشان می‌دهم و گزینه کوچک‌تر ولی امن پیشنهاد می‌کنم، بدون خطر برای هدف حفاظت.","بررسی می‌کنم حفاظت از خود، استراحت، گشت و هشدار با یک نفر اصلاً ممکن است یا نه.","فقط خدمتی را کم می‌کنم که خطر را زیاد نکند و هر تغییر را کتبی توضیح می‌دهم."],
model:"گران‌ترین بسته را نمی‌فروشم؛ نیاز، خطر و هدف حفاظت را تحلیل می‌کنم. بعد طرح حفاظتی با اقدام‌های TOP، حساب شفاف هزینه و پیشنهاد مستدل می‌سازم. مشتری امنیت حقوقی، مستندسازی و قیمت منصفانه می‌گیرد."}};

const eur=n=>n.toLocaleString("de-DE",{style:"currency",currency:"EUR"});
const besc=s=>String(s||"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
function bizCalcVals(i){const d=BIZ[i].calc;biz.calc[BIZ[i].id]=Object.assign({},d,biz.calc[BIZ[i].id]||{});return biz.calc[BIZ[i].id];}
function bizCompute(c){const ph=c.staff*c.hours*c.days,base=ph*c.rate,zuschlag=base*c.surcharge/100,personal=base+zuschlag,
 sub=personal+ +c.sach,verw=sub*c.verw/100,gewinn=(sub+verw)*c.gewinn/100,netto=sub+verw+gewinn,mwst=netto*.19,brutto=netto+mwst,
 einmalNetto=+c.einmal,einmalBrutto=einmalNetto*1.19;
 return{ph,base,zuschlag,personal,sub,verw,gewinn,netto,mwst,brutto,einmalNetto,einmalBrutto,first:brutto+einmalBrutto};}
function bizHead(){return aHead("Security Business Simulator");}
function openBiz(){openGame();bizHome();}
function bizHome(){document.getElementById("gameWrap").innerHTML=bizHead()+
`<section class="biz-hero"><div class="biz-hero-in"><span>💼 SECURITY BUSINESS SIMULATOR · IHK KONZEPT</span><h2>تحلیل کن، طراحی کن، حساب کن، بفروش، دفاع کن</h2>
<p>نه فروشندگی ساده: نیاز مشتری، خطر، Sicherheitskonzept شش‌مرحله‌ای IHK، قیمت و دفاع فنی/حقوقی/اقتصادی.</p>
<ol class="biz-six">${BSTAGES.map(s=>`<li><span dir="ltr">${s[0]}</span>${faUnder(s[1])}</li>`).join("")}</ol></div></section>
<button class="gbtn" onclick="masterHome()">🏆 MASTER KONZEPT v88 · توجیه A–H · TOP · محاسبه · مذاکره · ۲۰ پرونده · آزمون ۹۰ دقیقه‌ای</button>
<button class="gbtn" onclick="vatHome()">🧮 NETTO ⇄ BRUTTO v88 · مثال روی کاغذ و ماشین‌حساب · فاکتور · 3.000 € Brutto → Netto</button>
<button class="gbtn" onclick="catalogHome()">📖 کاتالوگ دقیق را به مشتری نشان بده · Personal · Kameras · Technik · Mengen · Preise</button>
<div class="biz-grid">${BIZ.map((s,i)=>`<button class="biz-card3d" onclick="startBiz(${i})"><span class="biz-photo"><img src="${s.img}" alt=""><i class="biz-shine"></i><em>${s.place}</em></span>
<span class="biz-cardtx"><b dir="ltr">${s.title}</b><small>${s.fa}</small><small dir="ltr">${s.customer}</small>
<em>${biz.best[s.id]?("بهترین نمره "+biz.best[s.id]+"/100"):"▶ شروع سناریو"}</em></span></button>`).join("")}</div>
<div class="academy-card"><b>دو خروجی هر سناریو</b><p>۱) برگه کامل Konzept برای کتبی ۹۰ دقیقه‌ای &nbsp; ۲) گفت‌وگوی مشتری و اعتراض‌ها برای شفاهی. ارقام فرضی آموزشی‌اند، نرخ واقعی بازار نیستند.</p></div>`;
document.getElementById("gameOverlay").scrollTop=0;}
function startBiz(i){bizIdx=i;bizStageN=0;renderBiz();}
function bizTextKey(){return BIZ[bizIdx].id+"-"+bizStageN;}
function bizSaveText(){const ta=document.getElementById("bizText");if(ta){biz.texts[bizTextKey()]=ta.value;bsave();}}
function bizGo(n){bizSaveText();bizStageN=Math.max(0,Math.min(5,n));renderBiz();}
function bizSpeak(txt){if(window.speakText)speakText(txt);}
function renderBiz(){const s=BIZ[bizIdx],st=BSTAGES[bizStageN],c=bizCalcVals(bizIdx),r=bizCompute(c);
let body="";
if(bizStageN===0){body=`<div class="biz-stage-photo"><img src="${s.img}"><span>● LIVE · ${s.place}</span></div>
${s.lines.map((l,i)=>`<div class="krim-dialogue"><span>${l[0]}</span><p dir="ltr">„${l[1]}“</p><small>${l[2]}</small>
<button class="gghost" onclick="bizSpeak(${JSON.stringify(l[1])})">🔊 Deutsch</button></div>
<div class="krim-note"><b>⭐ ${l[3]}</b><p dir="ltr">${l[4]}</p>${faUnder(BIZ_FA[s.id].sent[i])}</div>`).join("")}
<div class="academy-card"><b dir="ltr">Informationssammlung – Checkliste</b>${faUnder("جمع‌آوری اطلاعات – چک‌لیست")}<ul>${s.info.map((x,i)=>`<li><span dir="ltr">${x}</span>${faUnder(BIZ_FA[s.id].info[i])}</li>`).join("")}</ul>
<p dir="ltr">${s.briefDe}</p>${faUnder(s.briefFa)}</div>`;}
else if(bizStageN===1){biz.risk[s.id]=biz.risk[s.id]||s.risks.map(()=>[3,4]);
body=`<div class="academy-card"><b dir="ltr">Risiko = Wahrscheinlichkeit × Schadensausmaß</b>${faUnder("ریسک = احتمال × شدت خسارت")}<p>برای هر خطر احتمال و شدت را انتخاب کن؛ امتیاز ۱ تا ۲۵.</p>
${s.risks.map((x,i)=>{const v=biz.risk[s.id][i],score=v[0]*v[1];return `<div class="biz-risk"><div><b dir="ltr">${x[0]}</b><small>${x[1]}</small></div>
<label>W <select onchange="bizRisk(${i},0,this.value)">${[1,2,3,4,5].map(n=>`<option ${v[0]===n?"selected":""}>${n}</option>`).join("")}</select></label>
<label>S <select onchange="bizRisk(${i},1,this.value)">${[1,2,3,4,5].map(n=>`<option ${v[1]===n?"selected":""}>${n}</option>`).join("")}</select></label>
<em class="${score>=15?"hot":score>=8?"mid":"low"}">${score}</em></div>`;}).join("")}
<p class="krim-note"><b>⭐ نکته امتحان:</b> فرضیه مدرک نیست؛ خطر را با Tatsache و پاراگراف بنویس.</p></div>`;}
else if(bizStageN===2){body=`<div class="academy-card"><b dir="ltr">Schutzzieldefinition</b>${faUnder("تعیین هدف‌های حفاظتی")}<ul>${s.goals.map((x,i)=>`<li><span dir="ltr">${x}</span>${faUnder(BIZ_FA[s.id].goals[i])}</li>`).join("")}</ul>
<p>هدف باید روشن و قابل سنجش باشد: چه کسی/چه چیزی، در برابر چه خطر، تا چه سطح؟</p></div>`;}
else if(bizStageN===3){biz.measures[s.id]=biz.measures[s.id]||[];
const covered=new Set();s.measures.forEach((m,i)=>{if(biz.measures[s.id].includes(i))m[3].forEach(x=>covered.add(x));});
body=`<div class="academy-card"><b>Maßnahmenkatalog · TOP</b><p>T=Technisch · O=Organisatorisch · P=Personenbezogen — اقدام‌هایی را انتخاب کن که خطرهای مرحله ۲ را پوشش دهند. پوشش فعلی: <b>${covered.size}/${s.risks.length} خطر</b></p>
${s.measures.map((m,i)=>`<label class="biz-measure ${biz.measures[s.id].includes(i)?"on":""}"><input type="checkbox" ${biz.measures[s.id].includes(i)?"checked":""} onchange="bizMeasure(${i},this.checked)">
<span class="biz-top">${m[0]}</span><span><b dir="ltr">${m[1]}</b><small>${m[2]} · deckt Risiko ${m[3].map(x=>x+1).join(", ")}</small></span></label>`).join("")}<button class="gbtn" onclick="catalogHome()">📖 از کاتالوگ دقیق انتخاب کن: نیرو، دوربین، تجهیزات، تعداد و قیمت</button></div>`;}
else if(bizStageN===4){const fields=[["staff","Kräfte / تعداد نیرو",1],["hours","Stunden je Schicht / ساعت شیفت",1],["days","Tage / روز",1],["rate","Stundenverrechnungssatz € / نرخ ساعتی فرضی",1],
["surcharge","Zuschläge Nacht/Sonn-/Feiertag %",1],["sach","Sachkosten € / هزینه تجهیزات",10],["verw","Verwaltungskosten %",1],["gewinn","Gewinn %",1],["einmal","Einmalkosten netto €",10]];
body=`<div class="academy-card biz-calc"><b>🧮 Kostenrechnung · ماشین‌حساب آموزشی</b>
<p>مثال پایه: 4 Kräfte × 8 Std. × 30 Tage = 960 Std. × 25 € = 24.000 € — ارقام فرضی‌اند.</p>
<div class="biz-fields">${fields.map(f=>`<label>${f[1]}<input type="number" min="0" step="${f[2]}" value="${c[f[0]]}" oninput="bizCalcInput('${f[0]}',this.value)"></label>`).join("")}</div>
<button class="gbtn" onclick="catalogHome()">📖 قیمت دقیق هر نیرو، دوربین و وسیله در کاتالوگ</button><div id="bizCalcOut">${bizCalcTable(c,r)}</div>
<div class="biz-own"><b>خودت حساب کن، بعد چک کن:</b>
<label>Personalstunden <input id="bizGuessH" type="number" placeholder="؟"></label>
<label>Brutto monatlich € <input id="bizGuessB" type="number" placeholder="؟"></label>
<button class="gghost" onclick="bizCheckGuess()">بررسی حساب من</button><p id="bizGuessOut"></p></div></div>`;}
else{body=`<div class="academy-card"><b>اعتراض مشتری را مثل کارشناس جواب بده</b>
${s.objections.map((o,i)=>`<div class="krim-dialogue"><span>${s.customer}</span><p dir="ltr">„${o[0]}“</p><small>${o[1]}</small>
<button class="gghost" onclick="bizSpeak(${JSON.stringify(o[0])})">🔊 Deutsch</button></div>
<div class="krim-note"><b>⭐ دفاع آماده:</b><p dir="ltr">${o[2]}</p>${faUnder(BIZ_FA[s.id].defense[i])}</div>`).join("")}
<p>در کادر پایین توصیه نهایی و دفاع خودت را به آلمانی بنویس؛ بعد Angebot و Rechnung آموزشی بساز.</p>
<button class="gbtn" onclick="catPresent()">🤝 کاتالوگ و جمع قیمت را به مشتری نشان بده</button><button class="gbtn" onclick="bizDoc('angebot')">📄 Angebot erstellen</button>
<button class="gbtn" onclick="bizDoc('rechnung')">🧾 Rechnung erstellen</button>
<p><b>تفاوت:</b> Angebot = پیشنهاد قیمت قبل از قرارداد؛ Rechnung = مطالبه پرداخت بعد از انجام خدمت.</p><div id="bizDocOut"></div></div>`;}
document.getElementById("gameWrap").innerHTML=bizHead()+
`<section class="biz-hero small"><img src="${s.img}"><div class="biz-hero-in"><span>${s.place}</span><h2 dir="ltr">${s.title}</h2><p>${s.fa} · ${s.customer}</p></div></section>
<nav class="biz-stepper">${BSTAGES.map((x,i)=>`<button class="${i===bizStageN?"on":""}" onclick="bizGo(${i})">${i+1}<small dir="ltr">${x[0].split("· ")[1]}</small></button>`).join("")}</nav>
<div class="academy-card"><b dir="ltr">${st[0]}</b><p>${st[1]}</p><div class="krim-note"><b>⭐ جمله آماده امتحان:</b><p dir="ltr">${st[2]}</p>${faUnder(BSTAGE_SENT_FA[bizStageN])}
<button class="gghost" onclick="bizSpeak(${JSON.stringify(st[2])})">🔊 Deutsch</button></div></div>
${body}
<div class="academy-card"><b>✍️ پاسخ کتبی آلمانی این مرحله</b>
<textarea id="bizText" dir="ltr" rows="6" placeholder="Ich analysiere zuerst ... / Ich empfehle ..., weil ...">${besc(biz.texts[bizTextKey()]||"")}</textarea>
<p id="bizCount"></p>
<div class="biz-nav"><button class="gghost" ${bizStageN===0?"disabled":""} onclick="bizGo(${bizStageN-1})">◀ قبلی</button>
${bizStageN<5?`<button class="gbtn" onclick="bizGo(${bizStageN+1})">مرحله بعد ▶</button>`:`<button class="gbtn" onclick="bizEvaluate()">✅ ارزیابی کامل Konzept /100</button>`}</div></div>`;
const ta=document.getElementById("bizText"),cnt=()=>document.getElementById("bizCount").textContent=(ta.value.trim()?ta.value.trim().split(/\s+/).length:0)+" Wörter";
ta.oninput=()=>{cnt();bizSaveText();};cnt();document.getElementById("gameOverlay").scrollTop=0;}
function bizRisk(i,j,v){biz.risk[BIZ[bizIdx].id][i][j]=+v;bsave();renderBiz();}
function bizMeasure(i,on){const id=BIZ[bizIdx].id;biz.measures[id]=biz.measures[id]||[];
biz.measures[id]=on?[...new Set([...biz.measures[id],i])]:biz.measures[id].filter(x=>x!==i);bsave();renderBiz();}
function bizCalcTable(c,r){const row=(a,b,d)=>`<tr><td dir="ltr">${a}</td><td dir="ltr">${b}</td><td>${d}</td></tr>`;
return `<table class="biz-table"><tr><th>Schritt / مرحله</th><th>Rechnung / محاسبه</th><th>Betrag / مبلغ</th></tr>
${row("Personalstunden",`${c.staff} × ${c.hours} Std. × ${c.days} Tage`,r.ph.toLocaleString("de-DE")+" Std.")}
${row("Personalkosten Basis",`${r.ph} Std. × ${eur(+c.rate)}`,eur(r.base))}
${row("Zuschläge Nacht/Sonn-/Feiertag",`${c.surcharge} % von ${eur(r.base)}`,eur(r.zuschlag))}
${row("Personalkosten gesamt",`${eur(r.base)} + ${eur(r.zuschlag)}`,eur(r.personal))}
${row("Sachkosten / هزینه تجهیزات","Funk, Kleidung, Technik / بی‌سیم، لباس، تکنیک",eur(+c.sach))}
${row("Zwischensumme",`${eur(r.personal)} + ${eur(+c.sach)}`,eur(r.sub))}
${row("Verwaltungskosten",`${c.verw} %`,eur(r.verw))}
${row("Gewinn",`${c.gewinn} %`,eur(r.gewinn))}
${row("<b>Netto monatlich</b> / خالص ماهانه","ohne Umsatzsteuer / بدون مالیات","<b>"+eur(r.netto)+"</b>")}
${row("Umsatzsteuer 19 %",`19 % von ${eur(r.netto)}`,eur(r.mwst))}
${row("<b>Brutto monatlich</b> / ناخالص ماهانه","Netto + MwSt. / خالص + مالیات","<b>"+eur(r.brutto)+"</b>")}
${row("Einmalkosten brutto",`${eur(r.einmalNetto)} netto + 19 %`,eur(r.einmalBrutto))}
${row("<b>Erster Monat gesamt</b>","Brutto + Einmalkosten","<b>"+eur(r.first)+"</b>")}</table>`;}
function bizCalcInput(k,v){const c=bizCalcVals(bizIdx);c[k]=Math.max(0,parseFloat(v)||0);bsave();
document.getElementById("bizCalcOut").innerHTML=bizCalcTable(c,bizCompute(c));}
function bizCheckGuess(){const c=bizCalcVals(bizIdx),r=bizCompute(c),
h=parseFloat(document.getElementById("bizGuessH").value),b=parseFloat(document.getElementById("bizGuessB").value);
const okH=Math.abs(h-r.ph)<0.5,okB=Math.abs(b-r.brutto)<=Math.max(5,r.brutto*.01);
if(window.fbAll)fbAll("business",okH&&okB,"حساب Personalstunden و Brutto را بررسی کن.",{game:"Business محاسبه",de:"Personalstunden und Brutto berechnen",fa:"محاسبه ساعت نیرو و مبلغ ناخالص",correctDe:r.ph+" Stunden, Brutto "+eur(r.brutto)});
document.getElementById("bizGuessOut").innerHTML=(window.fbAllHtml?fbAllHtml("business"):"")+
`${okH?"✅":"❌"} Personalstunden: ${c.staff} × ${c.hours} × ${c.days} = <b>${r.ph}</b> &nbsp; ${okB?"✅":"❌"} Brutto: <b>${eur(r.brutto)}</b> (Netto ${eur(r.netto)} + 19 % MwSt. ${eur(r.mwst)})`;}
function bizDoc(type){bizSaveText();const s=BIZ[bizIdx],c=bizCalcVals(bizIdx),r=bizCompute(c);
const isR=type==="rechnung",nr=(isR?"RE":"AN")+"-2026-"+(1000+bizIdx*7+ (isR?3:1));
const today=new Date().toLocaleDateString("de-DE");
document.getElementById("bizDocOut").innerHTML=`<article class="biz-doc"><div class="biz-watermark">TRAINING</div>
<header><b>IDK Security Training GmbH</b><small>Fiktive Trainingsfirma · Musterstraße 1 · 45127 Essen · keine echte Rechnung</small></header>
<h3 dir="ltr">${isR?"RECHNUNG":"ANGEBOT"} ${nr}</h3><p dir="ltr">Datum: ${today} · Kunde: ${s.customer} · Leistung: ${s.title}</p>
<table class="biz-table"><tr><th>Leistung</th><th>Menge</th><th>Betrag netto</th></tr>
<tr><td dir="ltr">Sicherheitsdienst ${s.title} (${c.staff} Kräfte, ${c.hours} Std., ${c.days} Tage)</td><td>${r.ph} Std.</td><td>${eur(r.personal)}</td></tr>
<tr><td dir="ltr">Sachkosten, Verwaltung, Gewinn</td><td>1</td><td>${eur(r.netto-r.personal)}</td></tr>
<tr><td dir="ltr"><b>Netto</b></td><td></td><td><b>${eur(r.netto)}</b></td></tr>
<tr><td dir="ltr">Umsatzsteuer 19 %</td><td></td><td>${eur(r.mwst)}</td></tr>
<tr><td dir="ltr"><b>Brutto ${isR?"zu zahlen":"monatlich"}</b></td><td></td><td><b>${eur(r.brutto)}</b></td></tr>
<tr><td dir="ltr">Einmalkosten brutto (nur erster Monat)</td><td></td><td>${eur(r.einmalBrutto)}</td></tr></table>
<p dir="ltr">${isR?"Zahlungsziel: 14 Tage ohne Abzug. Vielen Dank für Ihren Auftrag.":"Dieses Angebot ist 30 Tage gültig. Nach Annahme erhalten Sie eine Auftragsbestätigung."}</p>${faUnder(isR?"مهلت پرداخت ۱۴ روز بدون کسر است. از سفارش شما ممنونیم.":"این پیشنهاد ۳۰ روز معتبر است. بعد از قبول، تأیید سفارش می‌گیرید.")}
${window.catTotals&&catTotals().items?`<h4 dir="ltr">Katalog-Positionen mit Menge und Einzelpreis</h4>${catTableHTML()}`:""}<p class="biz-train">⚠️ Trainings-Simulation — kein rechtlich gültiges Angebot / keine echte Rechnung. Hypothetische Preise.</p>
<button class="gghost" onclick="window.print()">🖨 چاپ / PDF</button></article>`;
document.getElementById("bizDocOut").scrollIntoView({behavior:"smooth"});}
function bizEvaluate(){bizSaveText();const s=BIZ[bizIdx];
const all=[0,1,2,3,4,5].map(i=>biz.texts[s.id+"-"+i]||"").join("\n");
const grp=(terms,max,need)=>window.SemanticScore?SemanticScore.groupScore(all,terms,max,need).points:
Math.round(max*Math.min(1,terms.filter(t=>all.toLowerCase().includes(t.toLowerCase())).length/need));
const covered=new Set();(biz.measures[s.id]||[]).forEach(i=>s.measures[i][3].forEach(x=>covered.add(x)));
const rows=[
["Informationssammlung",grp(["informationen","sachverhalt","zugang","zeiten","vorfälle","bedarf","fragen"],15,3),15],
["Risikoanalyse",grp(["risiko","wahrscheinlichkeit","schaden","gefahr","diebstahl","zutritt","brand","gewalt"],20,3),20],
["Schutzzieldefinition",grp(["schutzziel","personen schützen","eigentum","gesundheit","betrieb","daten"],15,3),15],
["Maßnahmenkatalog TOP",Math.round(20*(covered.size/s.risks.length)*.7+grp(["technisch","organisatorisch","personenbezogen","top","kontrollgang","zutrittskontrolle"],6,2)),20],
["Kostenrechnung",grp(["personalstunden","kosten","netto","brutto","umsatzsteuer","zuschlag","gewinn","verwaltung"],15,3),15],
["Empfehlung & Verkauf",grp(["empfehle","weil","verhältnismäßig","qualität","rechtssicherheit","dokumentation","alternative","nutzen"],15,3),15]];
let score=Math.min(100,rows.reduce((a,r)=>a+r[1],0));
biz.attempts++;biz.best[s.id]=Math.max(biz.best[s.id]||0,score);bsave();
 if(window.fbAllScore)fbAllScore("business",score,"مفهوم امنیتی Business ارزیابی شد.",{game:"Business Konzept",de:s.title,correctDe:s.model,explainFa:(typeof BIZ_FA!=="undefined"&&BIZ_FA[s.id])?BIZ_FA[s.id].model:""});
const medal=score>=85?"🥇 Gold – Konzept selbstständig erstellt und verteidigt":score>=70?"🥈 Silber":"🥉 Bronze – weiter üben";
document.getElementById("gameWrap").innerHTML=bizHead()+(window.fbAllHtml?fbAllHtml("business"):"")+
`<div class="academy-card"><b dir="ltr">${s.title}: ${score}/100</b><p>${medal} · بهترین نمره ${biz.best[s.id]}/100 · تلاش ${biz.attempts}</p>
${rows.map(r=>`<div class="skillrow"><span dir="ltr">${r[0]}</span><div class="skillbar"><div style="width:${r[1]/r[2]*100}%;background:#ffd54a"></div></div><b>${r[1]}/${r[2]}</b></div>`).join("")}
<p>پوشش خطر با اقدامات انتخابی: ${covered.size}/${s.risks.length}</p>
<div class="krim-note"><b>⭐ پاسخ مدل Konzept:</b><p dir="ltr">${s.model}</p>${faUnder(BIZ_FA[s.id].model)}</div>
<p>معنی و جمله‌بندی خودت نمره می‌گیرد؛ کپی عین مدل لازم نیست.</p>
<button class="gbtn" onclick="bizHome()">سناریوهای Business</button>
<button class="gghost" onclick="startBiz(${bizIdx})">تکرار سناریو</button></div>`;
document.getElementById("gameOverlay").scrollTop=0;}
window.openBiz=openBiz;window.bizHome=bizHome;window.startBiz=startBiz;window.bizGo=bizGo;
window.bizRisk=bizRisk;window.bizMeasure=bizMeasure;window.bizCalcInput=bizCalcInput;
window.bizCheckGuess=bizCheckGuess;window.bizDoc=bizDoc;window.bizEvaluate=bizEvaluate;window.bizSpeak=bizSpeak;

/* ===== v88 Master Sicherheitskonzept: justification, TOP, calculation,
   Angebot/Rechnung, negotiation, 20 cases, 90-minute Konzept exam ===== */
biz.masterBest=biz.masterBest||0; biz.masterCases=biz.masterCases||{}; biz.masterNeg=biz.masterNeg||{};
const MASTER_JUSTIFY=[
["Regelmäßiger nächtlicher Revierkontrolldienst","گشت شبانه منظم","P","Unbefugter Zutritt, Diebstahl und Sachbeschädigung in Leerzeiten.","ورود غیرمجاز، سرقت و تخریب در زمان خالی‌بودن.","Kontrollgänge erkennen offene Türen und auffällige Veränderungen frühzeitig.","گشت، درِ باز و تغییرات مشکوک را زود می‌بیند.","Der Kunde erhält dokumentierte Kontrollnachweise und schnellere Alarmierung.","مشتری مدرک ثبت‌شده گشت و هشدار سریع‌تر می‌گیرد.","Günstiger als eine ständige Nachtwache, aber wirksamer als Technik allein.","از نگهبان ثابت شب ارزان‌تر و از تکنیک تنها مؤثرتر است.","Ohne Kontrolle bleiben Vorfälle bis zum Morgen unbemerkt; das Restrisiko bleibt hoch.","بدون گشت، حادثه تا صبح دیده نمی‌شود و ریسک باقی‌مانده بالاست.","Nur Video oder nur ein Wachmann am Tor.","فقط دوربین یا فقط یک نفر دم در.","Ich empfehle unregelmäßige Kontrollgänge mit Wachbuch, weil Zeiten nicht vorhersehbar sind.","گشت نامنظم با دفتر ثبت را پیشنهاد می‌دهم، چون زمانش قابل پیش‌بینی نیست."],
["Zutrittskontrolle am Haupteingang","کنترل ورود درِ اصلی","O","Unbefugte Personen gelangen in sensible Bereiche.","افراد غیرمجاز وارد بخش‌های حساس می‌شوند.","Nur berechtigte Personen erhalten Zugang; Besucher werden registriert.","فقط افراد مجاز وارد می‌شوند و مهمان ثبت می‌شود.","Weniger Diebstahl, klare Verantwortung und ruhiger Betriebsablauf.","سرقت کمتر، مسئولیت روشن و روند کار آرام‌تر.","Eine Kraft am Eingang ist wirtschaftlicher als spätere Schadens- und Ermittlungskosten.","یک نیرو در ورودی از هزینه خسارت و پیگیری بعدی اقتصادی‌تر است.","Ohne Kontrolle ist nicht nachweisbar, wer im Gebäude war.","بدون کنترل معلوم نیست چه کسی داخل ساختمان بوده است.","Nur Ausweisleser ohne Personal.","فقط کارت‌خوان بدون نیرو.","Ich empfehle Personal plus Ausweisprüfung, weil Technik allein keine Konflikte deeskaliert.","نیرو همراه بررسی کارت را پیشنهاد می‌دهم، چون تکنیک تنها درگیری را آرام نمی‌کند."],
["Datenschutzkonforme Videoüberwachung","دوربین مطابق حریم داده","T","Diebstahl, Vandalismus und unklare Vorfälle an gefährdeten Punkten.","سرقت، خرابکاری و حادثه نامشخص در نقاط خطرناک.","Kameras schrecken ab und unterstützen die nachträgliche Aufklärung.","دوربین بازدارنده است و روشن‌شدن حادثه را کمک می‌کند.","Beweise, schnellere Reaktion der Leitstelle und weniger blinde Flecken.","مدرک، واکنش سریع مرکز کنترل و نقطه کور کمتر.","Einmalige Technik senkt laufende Personalkosten, ersetzt aber keine Reaktion.","تکنیک یک‌باره هزینه جاری نیرو را کم می‌کند، ولی جای واکنش را نمی‌گیرد.","Ohne Video fehlen Beweise; mit falscher Planung droht ein DSGVO-Verstoß.","بدون دوربین مدرک کم است؛ با برنامه غلط، نقض حریم داده پیش می‌آید.","Nur Beleuchtung und Kontrollgänge.","فقط نور و گشت.","Ich empfehle Kameras nur an gefährdeten Bereichen, mit Hinweis, Zweckbindung und Löschfrist.","دوربین فقط در نقاط خطرناک، با تابلو، هدف مشخص و مهلت حذف را پیشنهاد می‌دهم."],
["Ausreichende Beleuchtung und Perimetersicherung","نور کافی و حفاظت پیرامونی","T","Täter nutzen dunkle Ecken, Zaunlücken und offene Tore.","مجرم از گوشه تاریک، سوراخ حصار و درِ باز استفاده می‌کند.","Kontrollbereiche werden sichtbar; Täter werden früher erkannt.","محل کنترل دیده می‌شود و مجرم زودتر شناسایی می‌شود.","Mehr Sicherheit für Mitarbeiter und weniger Sachbeschädigung.","امنیت بیشتر کارمندان و تخریب کمتر.","LED-Beleuchtung ist günstig im Betrieb und senkt Unfall- und Diebstahlrisiko.","نور LED هزینه کمی دارد و خطر حادثه و سرقت را کم می‌کند.","Dunkle Bereiche bleiben Schwachstellen, auch mit Personal.","نقاط تاریک حتی با نیرو نقطه ضعف می‌مانند.","Nur mehr Personal ohne Technik.","فقط نیروی بیشتر بدون تکنیک.","Ich empfehle Beleuchtung, Zaunprüfung und Torsicherung als technische Basis.","نور، بررسی حصار و امن‌کردن درها را به‌عنوان پایه فنی پیشنهاد می‌دهم."],
["Einbruch- und Brandmeldeanlage zur Leitstelle","دزدگیر و اعلام حریق به مرکز کنترل","T","Einbruch oder Brand wird in Leerzeiten zu spät bemerkt.","سرقت یا آتش در زمان خالی‌بودن دیر فهمیده می‌شود.","Die Anlage meldet sofort an die Leitstelle; Hilfe wird alarmiert.","سیستم فوری به مرکز کنترل خبر می‌دهد و کمک فراخوانده می‌شود.","Schnellere Intervention, weniger Schaden und dokumentierte Meldungen.","مداخله سریع‌تر، خسارت کمتر و گزارش ثبت‌شده.","Monatliche Aufschaltung ist günstiger als ein einziger großer Schaden.","اتصال ماهانه از یک خسارت بزرگ ارزان‌تر است.","Ohne Meldung wächst der Schaden, bis jemand ihn zufällig entdeckt.","بدون هشدار، خسارت تا کشف اتفاقی بزرگ می‌شود.","Nur Sirene vor Ort ohne Leitstelle.","فقط آژیر محل بدون مرکز کنترل.","Ich empfehle eine aufgeschaltete Anlage mit Alarmplan und regelmäßiger Wartung.","سیستم متصل به مرکز، با برنامه هشدار و نگهداری منظم را پیشنهاد می‌دهم."],
["Einlasskontrolle und Crowd-Management","کنترل ورودی و مدیریت جمعیت","O/P","Gedränge, Panik, Gewalt und blockierte Rettungswege.","ازدحام، وحشت، خشونت و راه نجات بسته.","Getrennte Schleusen, Zählung und Einlassstopp verhindern Überfüllung.","مسیر جدا، شمارش و توقف ورود از پرشدن بیش‌ازحد جلوگیری می‌کند.","Sichere Besucher, geordneter Ablauf und weniger Haftungsrisiko.","مهمان امن، روند منظم و خطر مسئولیت کمتر.","Genug Kräfte am Einlass sind günstiger als Abbruch, Verletzte und Imageschaden.","نیروی کافی در ورودی از لغو مراسم، مجروح و لطمه به اعتبار ارزان‌تر است.","Zu wenig Personal führt zu Gedränge; Rettungswege dürfen nie blockiert sein.","نیروی کم ازدحام می‌سازد؛ راه نجات هرگز نباید بسته شود.","Nur Ticketkontrolle ohne Zählung.","فقط کنترل بلیت بدون شمارش.","Ich empfehle Einlassschleusen, Zählung, freie Rettungswege und Deeskalationskräfte.","مسیر ورود، شمارش، راه نجات باز و نیروی تنش‌زدایی را پیشنهاد می‌دهم."]];
const MASTER_NEG=[
["Das ist mir zu teuer.","خیلی گران است.","Ich verstehe Sie. Ich zeige Ihnen die Kostenaufstellung: Personalstunden, Zuschläge, Sachkosten, Verwaltung und Gewinn. Danach biete ich eine kleinere Alternative an, ohne die Schutzziele zu gefährden.","می‌فهمم. جدول هزینه را نشان می‌دهم و بعد گزینه کوچک‌تر امن پیشنهاد می‌کنم."],
["Warum brauche ich überhaupt einen Sicherheitsdienst?","اصلاً چرا نگهبان لازم دارم؟","Weil Ihre Risiken ohne Kontrolle nicht erkannt werden. Unser Konzept reduziert Diebstahl und unbefugten Zutritt und dokumentiert jeden Vorfall. Es verspricht keine absolute Sicherheit, aber ein deutlich kleineres Restrisiko.","چون خطر بدون کنترل دیده نمی‌شود؛ طرح ما ریسک را کم و هر حادثه را ثبت می‌کند، بدون وعده امنیت مطلق."],
["Kann ich nicht einfach Kameras installieren?","فقط دوربین نصب نمی‌شود؟","Kameras erkennen und dokumentieren, aber sie reagieren nicht. Nach dem TOP-Prinzip verbinden wir Technik mit Organisation und Personal, damit jemand deeskaliert, alarmiert und hilft.","دوربین می‌بیند و ثبت می‌کند، ولی واکنش نشان نمی‌دهد؛ TOP تکنیک، سازمان و نیرو را وصل می‌کند."],
["Warum benötigen Sie vier Sicherheitsmitarbeiter?","چرا چهار نیرو لازم دارید؟","Weil Einlass, Kontrollgang, Leitstelle und Pausen gleichzeitig abgedeckt werden müssen. Mit weniger Kräften bleiben Bereiche unbeobachtet und der Eigenschutz ist gefährdet.","چون ورودی، گشت، مرکز کنترل و استراحت هم‌زمان باید پوشش داده شوند."],
["Ein anderer Anbieter ist günstiger.","دیگری ارزان‌تر است.","Bitte vergleichen Sie nicht nur den Preis, sondern Qualifikation nach §34a GewO, Zuschläge, Dokumentation, Ersatzpersonal und Reaktionszeit. Ein zu niedriger Preis bedeutet oft weniger Leistung oder Rechtsrisiko.","فقط قیمت را مقایسه نکنید؛ صلاحیت، فوق‌العاده، مستندسازی و نیروی جایگزین مهم است."],
["Was passiert, wenn wir nur zwei Mitarbeiter einsetzen?","اگر فقط دو نفر بگذاریم چه می‌شود؟","Dann müssen wir Leistungen reduzieren und das höhere Restrisiko schriftlich festhalten. Ich empfehle zuerst die kritischen Zeiten und Bereiche zu schützen und die Entscheidung nach der Risikoanalyse zu treffen.","آن‌وقت خدمت کم و ریسک بیشتر کتبی ثبت می‌شود؛ اول زمان و محل بحرانی را حفاظت می‌کنیم."]];
const MASTER_CASES=[
["Kleines Bürogebäude","ساختمان اداری کوچک","Objektschutz","assets/reception-forced.webp","Büro mit Empfang, Tiefgarage und wertvollen Daten; abends leer.","دفتر با پذیرش و پارکینگ؛ شب خالی و داده مهم.","Unbefugter Zutritt und Datendiebstahl","Zutrittskontrolle, Besucherliste, EMA, Abendkontrolle",1,4,22,25],
["Große Fabrik / Werkschutz","کارخانه بزرگ","Werkschutz","assets/customer-needs.webp","Fabrik mit Lager, zwei Toren und wiederholten Diebstählen in der Nacht.","کارخانه با انبار و سرقت شبانه تکراری.","Diebstahl, Zutritt, Brand","Zutritt, Video, Beleuchtung, Nachtstreife",4,8,30,25],
["Logistiklager","انبار لجستیک","Objektschutz","assets/catalog-personnel.webp","Lager mit vielen Fahrern, wertvoller Ware und unübersichtlichen Rampen.","انبار با راننده زیاد و کالای گران.","Diebstahl und falsche Auslieferung","Tor-Kontrolle, Siegelprüfung, Kamera, Wachbuch",3,12,30,26],
["Einkaufszentrum","مرکز خرید","Objektschutz","assets/theft.webp","Zentrum mit Ladendiebstahl, Konflikten und vollem Parkplatz.","مرکز خرید با سرقت و درگیری.","Diebstahl, Gewalt, Gedränge","Streifendienst, Deeskalation, Video, Hausrecht",6,10,30,27],
["Baustelle","کارگاه ساختمانی","Objektschutz","assets/forced-entry.webp","Baustelle mit Maschinen, Kupfer und offenem Zaun am Wochenende.","کارگاه با ماشین‌آلات و حصار باز.","Diebstahl und Vandalismus","Zaun, Beleuchtung, EMA, Revierkontrolle",2,8,30,24],
["Konzert","کنسرت","Veranstaltungsschutz","assets/stadium-crowd.webp","Konzert mit 3.000 Gästen, Alkohol und engem Einlass.","کنسرت ۳۰۰۰ نفری با الکل و ورودی تنگ.","Gedränge, Gewalt, Notfall","Einlassschleusen, Zählung, Rettungswege, Erste Hilfe",12,6,4,28],
["Messe / Ausstellung","نمایشگاه","Veranstaltungsschutz","assets/customer-greeting.webp","Messe mit VIP, teuren Exponaten und vielen Besuchern.","نمایشگاه با VIP و کالای گران.","Diebstahl, Zutritt, Gedränge","Akkreditierung, Zutritt, Streife, Leitstelle",8,10,5,27],
["Fußballveranstaltung","مسابقه فوتبال","Veranstaltungsschutz","assets/stadium-crowd.webp","Stadion mit rivalisierenden Fans und vollem Eingang.","ورزشگاه با هوادار رقیب و ورودی شلوغ.","Gewalt, Gedränge, Pyrotechnik","Fantrennung, Einlasskontrolle, Deeskalation, Polizei-Kontakt",20,6,2,29],
["Hotel","هتل","Objektschutz","assets/reception-forced.webp","Hotel mit Nachtgästen, Bar und wertvollen Zimmern.","هتل با مهمان شبانه و بار.","Streit, Zutritt, Diebstahl","Nachtdienst, Empfang, Deeskalation, Notfallplan",2,8,30,25],
["Parkhaus","پارکینگ طبقاتی","Objektschutz","assets/catalog-access-alarm.webp","Parkhaus mit Vandalismus, dunklen Ecken und Schranke.","پارکینگ با خرابکاری و نقاط تاریک.","Vandalismus, Überfall, Brand","Beleuchtung, Kamera, Schranke, Kontrollgang",2,8,30,24],
["Krankenhaus / Klinik","بیمارستان","Objektschutz","assets/nothilfe.webp","Klinik mit Notaufnahme, aggressiven Besuchern und sensiblen Daten.","بیمارستان با اورژانس و مهمان پرخاشگر.","Gewalt, Datenschutz, Zutritt","Empfang, Deeskalation, Zutritt, Alarmknopf",4,12,30,27],
["Schule / Campus","مدرسه و دانشگاه","Objektschutz","assets/lost-child.webp","Campus mit vielen Eingängen, Veranstaltungen und Minderjährigen.","محوطه آموزشی با ورودی زیاد و نوجوان.","Zutritt, Streit, verlorenes Kind","Zutritt, Streife, Notfallplan, Ansprechpartner",3,8,22,24],
["Flüchtlingsunterkunft","محل اقامت پناهندگان","Objektschutz","assets/accommodation-conflict.webp","Unterkunft mit Konflikten, Besuchern und Nachtdienst.","اقامتگاه با درگیری و مهمان.","Konflikt, Gewalt, Brand","Deeskalation, Zutritt, Brandschutz, Wachbuch",4,12,30,26],
["Bahnhof / ÖPNV","ایستگاه و حمل‌ونقل","Streifendienst","assets/train-drunk.webp","Bahnhof mit Alkohol, Fahrkartenkontrolle und Gedränge.","ایستگاه با الکل و ازدحام.","Gewalt, Hausfriedensbruch, Panik","Streife zu zweit, Deeskalation, Bundespolizei, Hausrecht",6,8,30,27],
["Diskothek / Club","کلوب شبانه","Veranstaltungsschutz","assets/disco-door.webp","Club mit Einlass, Alkohol und abgewiesenen Gästen.","کلوب با ورودی و الکل.","Gewalt, Zutritt, Drogenverdacht","Türdienst, Einlassregeln, Deeskalation, Polizei",6,8,12,28],
["Juwelier / Werttransport-nahe Filiale","طلافروشی","Objektschutz","assets/sophia-receipt.webp","Filiale mit hochwertiger Ware und Überfallrisiko.","مغازه با کالای بسیار گران و خطر سرقت مسلحانه.","Überfall, Diebstahl, Betrug","ÜMA, Zutrittsschleuse, Video, Eigenschutz",2,10,26,30],
["Rechenzentrum","مرکز داده","Objektschutz","assets/arnold-badge.webp","Rechenzentrum mit Serverräumen, Besuchern und Datenschutz.","مرکز داده با اتاق سرور و حریم داده.","Zutritt, Social Engineering, Brand","Biometrie, Begleitung, Protokoll, BMA",3,12,30,29],
["Stadtfest","جشن شهری","Veranstaltungsschutz","assets/stadium-crowd.webp","Offenes Fest mit Bühne, Ständen und Rettungswegen.","جشن باز با صحنه و غرفه.","Gedränge, Alkohol, Notfall","Absperrung, Zählung, Sanitäter, Funk",15,10,3,27],
["Autohaus","نمایشگاه خودرو","Objektschutz","assets/catalog-cameras.webp","Autohaus mit teuren Fahrzeugen und großem Außengelände.","نمایشگاه خودرو با محوطه بزرگ.","Diebstahl, Vandalismus, Einbruch","Perimeter, Video, EMA, Nachtkontrolle",2,8,30,25],
["Pharma-Lager","انبار دارویی","Objektschutz","assets/catalog-equipment.webp","Lager mit sensiblen Medikamenten, Kühlkette und strenger Zutrittsregel.","انبار دارو با قانون ورود سخت.","Diebstahl, Manipulation, Temperaturschaden","Zutritt, Siegel, Kamera, Temperatur-Alarm",3,12,30,28]];
let masterExamTimer=null,masterExamLeft=5400,masterCaseIdx=1;
function masterHead(){return bizHead();}
function masterMedal(s){return s>=85?"🥇 Gold — Konzept selbstständig entwerfen, begründen, berechnen und verteidigen":s>=60?"🥈 Silber — selbstständig erklären und berechnen":"🥉 Bronze — mit Hilfe Maßnahme erkennen";}
function masterScore(text,groups){return groups.map(g=>{const p=window.SemanticScore?SemanticScore.groupScore(text,g[1],g[2],g[3]||3).points:0;return[g[0],p,g[2]];});}
function masterRows(rows){return rows.map(r=>`<div class="skillrow"><span dir="ltr">${r[0]}</span><div class="skillbar"><div style="width:${r[2]?r[1]/r[2]*100:0}%;background:#ffd54a"></div></div><b>${r[1]}/${r[2]}</b></div>`).join("");}
function masterHome(){clearInterval(masterExamTimer);document.getElementById("gameWrap").innerHTML=masterHead()+
`<section class="biz-hero"><div class="biz-hero-in"><span>🏆 IHK MASTER SECURITY CONCEPT & BUSINESS SIMULATOR · v88</span>
<h2>چرا این خدمت؟ چرا این راه‌حل؟ چه سودی برای مشتری؟ هزینه چطور حساب شد؟</h2>
<p dir="ltr">Nicht nur Maßnahmen nennen, sondern Risiko, Begründung, Kundennutzen, Wirtschaftlichkeit und Restrisiko erklären.</p>${faUnder("فقط اسم اقدام کافی نیست؛ خطر، دلیل، فایده مشتری، اقتصادی‌بودن و ریسک باقی‌مانده را توضیح بده.")}
<p>بهترین نمره Master: <b>${biz.masterBest}/100</b> · ${masterMedal(biz.masterBest)}</p></div></section>
<button class="gbtn" onclick="masterJustify()">🎯 توجیه هر اقدام A–H · Maßnahme → Risiko → Begründung → Nutzen → Alternative</button>
<button class="gbtn" onclick="masterCalc()">🧮 محاسبه قدم‌به‌قدم · Lohn ≠ Arbeitgeberkosten ≠ Verrechnungssatz ≠ Gewinn ≠ USt.</button>
<button class="gbtn" onclick="vatHome()">🧮 Netto/Brutto v88 · جمع، تفریق، ضرب و تقسیم روی کاغذ · کلیدهای ماشین‌حساب · مثال فاکتور</button>
<button class="gbtn" onclick="masterDocs()">📄 Angebot · Kostenvoranschlag · Auftragsbestätigung · Rechnung (§14 UStG)</button>
<button class="gbtn" onclick="masterNegHome()">🤝 مذاکره با مشتری · اعتراض گران/رقیب/فقط دوربین/نیروی کمتر</button>
<button class="gbtn" onclick="masterCases()">🗂 ۲۰ پرونده واقعی · Büro bis Pharma-Lager</button>
<button class="gbtn" onclick="masterExam()">⏱ آزمون Konzept کتبی ۹۰ دقیقه‌ای · مثل بخش کتبی IHK</button>
<div class="academy-card"><b>فرمول پاسخ کتبی</b><p dir="ltr">Sachverhalt → Problem/Risiko → rechtliche & technische Grundlage → Maßnahme → Begründung → wirtschaftliche Betrachtung → Ergebnis/Empfehlung</p>${faUnder("وضعیت، مشکل و خطر، پایه حقوقی و فنی، اقدام، دلیل، حساب اقتصادی و نتیجه و پیشنهاد.")}
<p><b>TOP:</b> <span dir="ltr">T = Technische Maßnahmen · O = Organisatorische Maßnahmen · P = Personelle Maßnahmen</span></p>${faUnder("فنی، سازمانی و انسانی؛ ترکیب هر سه معمولاً از یک اقدام تنها قوی‌تر است.")}
<p dir="ltr">Risiko reduzieren · vermeiden · übertragen (Versicherung) · Restrisiko bewusst akzeptieren. Keine Maßnahme verhindert Kriminalität zu 100 %.</p>${faUnder("ریسک را کم کن، حذف کن، با بیمه منتقل کن یا آگاهانه بپذیر؛ هیچ اقدامی جرم را صددرصد حذف نمی‌کند.")}</div>`;
document.getElementById("gameOverlay").scrollTop=0;}
function masterJustify(){document.getElementById("gameWrap").innerHTML=masterHead()+
`<div class="academy-card"><b>🎯 توجیه حرفه‌ای هر اقدام — A تا H</b><p>برای هر اقدام همین هشت بخش را در امتحان بنویس؛ فقط فهرست تجهیزات نمره کامل نمی‌گیرد.</p></div>`+
MASTER_JUSTIFY.map(m=>`<div class="academy-card master-just"><span class="biz-top">${m[2]}</span> <b dir="ltr">${m[0]}</b><small> ${m[1]}</small>
${[["A · Maßnahme / اقدام",m[0],m[1]],["B · Risiko / خطر",m[3],m[4]],["C · Begründung / دلیل",m[5],m[6]],["D · Kundennutzen / فایده مشتری",m[7],m[8]],["E · Wirtschaftlichkeit / اقتصادی‌بودن",m[9],m[10]],["F · Ohne Maßnahme / بدون اقدام",m[11],m[12]],["G · Alternative / گزینه دیگر",m[13],m[14]],["H · Empfehlung / پیشنهاد",m[15],m[16]]].map(x=>`<p><b>${x[0]}:</b> <span dir="ltr">${x[1]}</span>${faUnder(x[2])}</p>`).join("")}
<button class="gghost" onclick="bizSpeak(${JSON.stringify(m[15])})">🔊 جمله پیشنهاد آلمانی</button></div>`).join("")+
`<button class="gbtn" onclick="masterHome()">برگشت Master</button>`;document.getElementById("gameOverlay").scrollTop=0;}
function masterCalc(){document.getElementById("gameWrap").innerHTML=masterHead()+
`<div class="academy-card"><b>🧮 زنجیره محاسبه — از صفر</b>
<ol><li>چند نیرو؟ <span dir="ltr">Personalbedarf</span></li><li>چند ساعت پوشش؟ <span dir="ltr">Personalstunden = Kräfte × Stunden × Tage</span></li>
<li>هزینه واقعی نیرو؟ <span dir="ltr">Bruttolohn + Arbeitgeberkosten + Zuschläge</span></li><li>تجهیزات و مدیریت؟ <span dir="ltr">Sachkosten + Verwaltung/Gemeinkosten</span></li>
<li>قیمت فروش؟ <span dir="ltr">Stundenverrechnungssatz</span> (نرخ فروش به مشتری، نه حقوق کارگر)</li><li>سود و مالیات؟ <span dir="ltr">Gewinn, dann Netto + 19 % Umsatzsteuer = Brutto</span></li>
<li>اول <span dir="ltr">Angebot</span>، بعد از انجام خدمت <span dir="ltr">Rechnung</span>.</li></ol>
<p dir="ltr"><b>Arbeitnehmer-Bruttolohn</b> ist der Lohn des Mitarbeiters. <b>Arbeitgeber-Gesamtkosten</b> sind höher. Der <b>Stundenverrechnungssatz</b> ist der Preis für den Kunden. <b>Gewinn</b> und <b>Umsatzsteuer</b> sind keine Lohnkosten.</p>${faUnder("حقوق کارگر، هزینه کامل کارفرما، نرخ فروش به مشتری، سود و مالیات پنج چیز جدا هستند؛ قاطی نکن.")}
<p>نرخ‌ها فرضی و قابل تنظیم‌اند؛ نرخ قانونی یا تعرفه‌ای واقعی حدس زده نمی‌شود.</p></div>
<div class="academy-card biz-calc"><b>مثال آموزشی قدم‌به‌قدم</b><div class="biz-fields">
<label>Kräfte / نیرو<input id="mStaff" type="number" value="4" min="0" oninput="masterCalcOut()"></label>
<label>Stunden/Tag / ساعت روز<input id="mHours" type="number" value="8" min="0" oninput="masterCalcOut()"></label>
<label>Tage / روز<input id="mDays" type="number" value="30" min="0" oninput="masterCalcOut()"></label>
<label>Verrechnungssatz €/Std. / نرخ فروش<input id="mRate" type="number" value="25" min="0" oninput="masterCalcOut()"></label></div>
<div id="masterCalcOut"></div></div>
<button class="gbtn" onclick="vatHome()">🧮 Netto ⇄ Brutto را جدا تمرین کن · فرمول، دام امتحان و جمله اعلام قیمت</button>
<button class="gbtn" onclick="bizHome()">ماشین‌حساب کامل Business با Zuschlag/Sachkosten/Verwaltung/Gewinn</button>
<button class="gghost" onclick="masterHome()">برگشت Master</button>`;masterCalcOut();document.getElementById("gameOverlay").scrollTop=0;}
function masterCalcOut(){const v=id=>Math.max(0,parseFloat(document.getElementById(id).value)||0);
const ph=v("mStaff")*v("mHours")*v("mDays"),netto=ph*v("mRate"),ust=netto*.19,brutto=netto+ust;
document.getElementById("masterCalcOut").innerHTML=`<table class="biz-table"><tr><th>Schritt</th><th>Rechnung</th><th>Ergebnis</th></tr>
<tr><td dir="ltr">Personalstunden</td><td dir="ltr">${v("mStaff")} × ${v("mHours")} Std. × ${v("mDays")} Tage</td><td dir="ltr"><b>${ph.toLocaleString("de-DE")} Std.</b></td></tr>
<tr><td dir="ltr">Netto</td><td dir="ltr">${ph} Std. × ${eur(v("mRate"))}</td><td dir="ltr"><b>${eur(netto)}</b></td></tr>
<tr><td dir="ltr">Umsatzsteuer 19 %</td><td dir="ltr">${eur(netto)} × 0,19</td><td dir="ltr">${eur(ust)}</td></tr>
<tr><td dir="ltr"><b>Brutto</b></td><td dir="ltr">${eur(netto)} + ${eur(ust)}</td><td dir="ltr"><b>${eur(brutto)}</b></td></tr></table>
<p>مثال پایه: 4 × 8 × 30 = 960 ساعت؛ 960 × 25 € = 24.000 € Netto؛ مالیات 4.560 €؛ Brutto برابر 28.560 €.</p>`;}
function masterDocs(){const docs=[
["Angebot","پیشنهاد قیمت","Vor dem Vertrag: Anbieter, Kunde, Angebotsnummer/-datum, Leistung, Einsatzort, Zeitraum, Personal, Stunden, Stundensatz, Einzel-/Gesamtkosten, Netto, USt., Brutto, Zahlungsbedingungen und Gültigkeit.","قبل از قرارداد؛ خدمت، محل، زمان، نیرو، ساعت، نرخ، جمع خالص و ناخالص، شرایط پرداخت و اعتبار پیشنهاد."],
["Kostenvoranschlag","برآورد هزینه","Eine unverbindliche Kostenschätzung; der Endpreis kann abweichen und muss erklärt werden.","برآورد غیرقطعی؛ قیمت نهایی ممکن است فرق کند و باید توضیح داده شود."],
["Auftragsbestätigung","تأیید سفارش","Nach Annahme des Angebots bestätigt der Anbieter Leistung, Zeitraum und Preis schriftlich.","بعد از قبول پیشنهاد، ارائه‌دهنده خدمت، زمان و قیمت را کتبی تأیید می‌کند."],
["Rechnung","فاکتور","Nach erbrachter Leistung: Rechnungssteller/-empfänger, Rechnungsnummer/-datum, Leistungszeitraum, Beschreibung, Menge, Einzelpreis, Netto, USt., Brutto, Zahlungsfrist und fiktive Bankdaten im Training. Pflichtangaben stehen in §14 UStG; Ausnahmen sind möglich.","بعد از انجام خدمت؛ شماره و تاریخ فاکتور، زمان خدمت، شرح، تعداد، قیمت واحد، خالص، مالیات، ناخالص و مهلت پرداخت. الزام‌های فاکتور در §14 قانون مالیات بر ارزش افزوده است."]];
document.getElementById("gameWrap").innerHTML=masterHead()+
`<div class="academy-card"><b>📄 چهار سند را قاطی نکن</b><p dir="ltr">Angebot → Annahme → Auftragsbestätigung → Leistung → Rechnung</p>${faUnder("پیشنهاد، قبول مشتری، تأیید سفارش، انجام خدمت، بعد فاکتور.")}</div>`+
docs.map(d=>`<div class="academy-card"><b dir="ltr">${d[0]}</b> · ${d[1]}<p dir="ltr">${d[2]}</p>${faUnder(d[3])}</div>`).join("")+
`<div class="academy-card"><p class="biz-train">⚠️ همه نام‌ها، آدرس‌ها، قیمت‌ها و اسناد این بخش فرضی و آموزشی‌اند؛ فاکتور قانونی واقعی نیستند.</p>
<button class="gbtn" onclick="bizHome()">ساختن Angebot/Rechnung در سناریوهای Business</button>
<button class="gghost" onclick="masterHome()">برگشت Master</button></div>`;document.getElementById("gameOverlay").scrollTop=0;}
function masterNegHome(){document.getElementById("gameWrap").innerHTML=masterHead()+
`<div class="academy-card"><b>🤝 مذاکره صادقانه و حرفه‌ای</b><p>خطر را بزرگ نکن و خدمت اضافی نفروش؛ با خطر، فایده، قانون و حساب دفاع کن. پاسخ خودت را اول آلمانی بنویس، مدل بعد از تصحیح می‌آید.</p></div>
<div class="biz-grid">${MASTER_NEG.map((n,i)=>`<button class="biz-card3d" onclick="masterNeg(${i})"><span class="biz-cardtx"><b dir="ltr">„${n[0]}“</b><small>${n[1]}</small><em>${biz.masterNeg[i]?("بهترین "+biz.masterNeg[i]+"/100"):"▶ پاسخ بده"}</em></span></button>`).join("")}</div>
<button class="gghost" onclick="masterHome()">برگشت Master</button>`;document.getElementById("gameOverlay").scrollTop=0;}
function masterNeg(i){const n=MASTER_NEG[i];document.getElementById("gameWrap").innerHTML=masterHead()+
`<div class="krim-dialogue"><span>Kunde / مشتری</span><p dir="ltr">„${n[0]}“</p><small>${n[1]}</small><button class="gghost" onclick="bizSpeak(${JSON.stringify(n[0])})">🔊 Deutsch</button></div>
<div class="academy-card"><b>✍️ جواب آلمانی تو</b><textarea id="masterText" dir="ltr" rows="7" placeholder="Ich verstehe Sie. ... weil ... Dadurch ..."></textarea>
<button class="gbtn" onclick="masterNegEval(${i})">✅ تصحیح مذاکره</button><div id="masterEval"></div></div>
<button class="gghost" onclick="masterNegHome()">اعتراض‌های دیگر</button>`;document.getElementById("gameOverlay").scrollTop=0;}
function masterNegEval(i){const t=document.getElementById("masterText").value,n=MASTER_NEG[i];
const rows=masterScore(t,[["Fachlich / فنی",["risiko","maßnahme","top","technisch","organisatorisch","personal","sicherheit"],25,3],
["Rechtlich / حقوقی",["recht","hausrecht","34a","datenschutz","verhältnismäßig","qualifikation"],20,2],
["Wirtschaftlich / اقتصادی",["kosten","preis","alternative","wirtschaftlich","restrisiko","schaden"],25,3],
["Kundennutzen / فایده",["nutzen","dokumentation","schutz","reaktion","vertrauen","qualität"],20,3],
["Kommunikation / ارتباط",["verstehe","gerne","erkläre","gemeinsam","empfehle","weil"],10,2]]);
const score=Math.min(100,rows.reduce((a,r)=>a+r[1],0));biz.masterNeg[i]=Math.max(biz.masterNeg[i]||0,score);bsave();
 if(window.fbAllScore)fbAllScore("business",score,"پاسخ مذاکره با مشتری ارزیابی شد.",{game:"Master Kundengespräch",de:n[0],fa:n[1]});
document.getElementById("masterEval").innerHTML=(window.fbAllHtml?fbAllHtml("business"):"")+`<p><b>${score}/100</b> · ${masterMedal(score)}</p>${masterRows(rows)}
<div class="krim-note"><b>⭐ پاسخ مدل:</b><p dir="ltr">${n[2]}</p>${faUnder(n[3])}</div><p>معنی و جمله‌بندی خودت نمره می‌گیرد؛ کپی عین مدل لازم نیست.</p>`;}
function masterCases(){clearInterval(masterExamTimer);document.getElementById("gameWrap").innerHTML=masterHead()+
`<div class="academy-card"><b>🗂 ۲۰ پرونده پیش‌رونده Master Konzept</b><p>هر پرونده: briefing مشتری، جمع‌آوری اطلاعات، خطر، هدف، TOP، توجیه، حساب، Angebot، مذاکره و پاسخ کتبی. همه باز و بدون قفل.</p></div>
<div class="biz-grid">${MASTER_CASES.map((c,i)=>`<button class="biz-card3d" onclick="masterCase(${i})"><span class="biz-photo"><img src="${c[3]}" alt=""><i class="biz-shine"></i><em>${c[2]}</em></span>
<span class="biz-cardtx"><b dir="ltr">${i+1}. ${c[0]}</b><small>${c[1]}</small><small dir="ltr">${c[6]}</small><em>${biz.masterCases[i]?("بهترین "+biz.masterCases[i]+"/100"):"▶ پرونده را حل کن"}</em></span></button>`).join("")}</div>
<button class="gghost" onclick="masterHome()">برگشت Master</button>`;document.getElementById("gameOverlay").scrollTop=0;}
function masterCase(i){masterCaseIdx=i;const c=MASTER_CASES[i],ph=c[8]*c[9]*c[10],netto=ph*c[11];
document.getElementById("gameWrap").innerHTML=masterHead()+
`<section class="biz-hero small"><img src="${c[3]}"><div class="biz-hero-in"><span>${c[2]} · FALL ${i+1}/20</span><h2 dir="ltr">${c[0]}</h2><p>${c[1]}</p></div></section>
<div class="academy-card"><b>1 · Informationssammlung</b><p dir="ltr">${c[4]}</p>${faUnder(c[5])}
<p dir="ltr">Fehlende Informationen nicht raten: Objektgröße, Zugänge, Zeiten, Personen, Vorfälle, Technik, Budget und Hausrecht erfragen.</p>${faUnder("اطلاعات ناقص را حدس نزن؛ اندازه، ورودی، زمان، افراد، حادثه قبلی، تکنیک، بودجه و حق محل را بپرس.")}
<b>2 · Risikoanalyse</b><p dir="ltr">Hauptrisiko: ${c[6]}. Risiko = Eintrittswahrscheinlichkeit × Schadensausmaß.</p>${faUnder("خطر اصلی پرونده؛ ریسک برابر احتمال ضرب شدت خسارت است.")}
<b>3 · Schutzziel</b><p dir="ltr">Personen, Eigentum, Daten und Betriebsabläufe verhältnismäßig schützen.</p>${faUnder("حفاظت متناسب از افراد، اموال، داده و روند کار.")}
<b>4 · Maßnahmenkatalog TOP</b><p dir="ltr">${c[7]}</p>${faUnder("اقدام‌های فنی، سازمانی و انسانی پرونده؛ برای هرکدام دلیل و فایده مشتری بنویس.")}
<b>5 · Kostenrechnung</b><p dir="ltr">${c[8]} Kräfte × ${c[9]} Std. × ${c[10]} Tage = ${ph.toLocaleString("de-DE")} Personalstunden; × ${eur(c[11])} = ${eur(netto)} netto; + 19 % USt. = ${eur(netto*1.19)} brutto.</p>${faUnder("حساب نمونه فرضی: ساعت نیرو، خالص، مالیات نوزده درصد و ناخالص.")}
<b>6 · Empfehlung & Verhandlung</b><p dir="ltr">Kunde: „Ich möchte meine Kosten möglichst niedrig halten.“</p>${faUnder("مشتری می‌گوید می‌خواهم هزینه را تا حد ممکن پایین نگه دارم؛ با دلیل فنی و اقتصادی جواب بده.")}</div>
<div class="academy-card"><b>✍️ Konzept کتبی آلمانی تو — هر شش مرحله</b>
<textarea id="masterText" dir="ltr" rows="12" placeholder="1. Informationssammlung: ... 2. Risikoanalyse: ... 3. Schutzziel: ... 4. Maßnahmen (TOP): ... Begründung/Nutzen: ... 5. Kosten: ... 6. Empfehlung: ..."></textarea>
<button class="gbtn" onclick="masterCaseEval(${i})">✅ ارزیابی پرونده /100</button><div id="masterEval"></div></div>
<button class="gghost" onclick="masterCases()">۲۰ پرونده</button> <button class="gbtn" onclick="masterExam(${i})">⏱ همین پرونده در آزمون ۹۰ دقیقه‌ای</button>`;
document.getElementById("gameOverlay").scrollTop=0;}
function masterEvalHTML(t,c){const rows=masterScore(t,[
["Informationssammlung",["informationen","sachverhalt","zugang","zeiten","vorfälle","bedarf","fragen"],12,3],
["Risikoanalyse",["risiko","wahrscheinlichkeit","schadensausmaß","gefahr","diebstahl","zutritt","gewalt","brand"],16,3],
["Schutzziel",["schutzziel","personen","eigentum","daten","betrieb","gesundheit"],10,3],
["TOP-Maßnahmen",["technisch","organisatorisch","personell","top","zutrittskontrolle","kontrollgang","video","beleuchtung"],16,3],
["Begründung & Nutzen",["weil","dadurch","nutzen","reduziert","restrisiko","alternative","wirtschaftlich"],16,3],
["Kostenrechnung",["personalstunden","netto","brutto","umsatzsteuer","verrechnungssatz","zuschlag","gewinn"],12,3],
["Empfehlung",["empfehle","empfehlung","verhältnismäßig","dokumentation","rechtssicherheit","qualität"],10,3]]);
const words=t.trim()?t.trim().split(/\s+/).length:0,sent=(t.match(/[.!?]/g)||[]).length;
const lang=Math.min(8,Math.round(words/18)+Math.min(4,sent)+(/weil|dadurch|deshalb|jedoch/i.test(t)?2:0));
rows.push(["Deutsche Sprache",Math.min(8,lang),8]);
const score=Math.min(100,rows.reduce((a,r)=>a+r[1],0));
const model=`Nach der Informationssammlung analysiere ich das Risiko ${c[6]} nach Wahrscheinlichkeit und Schadensausmaß. Schutzziel ist der Schutz von Personen, Eigentum und Betriebsabläufen. Ich empfehle eine TOP-Kombination: ${c[7]}. Dadurch werden Risiken früh erkannt und reduziert; der Kunde erhält Dokumentation und ein kleineres Restrisiko. Die Kosten berechne ich über Personalstunden, Verrechnungssatz, Zuschläge, Sachkosten, Verwaltung und Gewinn zuzüglich Umsatzsteuer. Diese Lösung ist verhältnismäßig und wirtschaftlich, weil sie genau die erkannten Risiken abdeckt.`;
return{score,rows,model};}
function masterCaseEval(i){const t=document.getElementById("masterText").value,r=masterEvalHTML(t,MASTER_CASES[i]);
biz.masterCases[i]=Math.max(biz.masterCases[i]||0,r.score);biz.masterBest=Math.max(biz.masterBest,r.score);bsave();
 if(window.fbAllScore)fbAllScore("business",r.score,"پرونده Master Konzept ارزیابی شد.",{game:"Master Konzept Fall",de:MASTER_CASES[i].title||"Konzeptfall",correctDe:r.model});
document.getElementById("masterEval").innerHTML=(window.fbAllHtml?fbAllHtml("business"):"")+`<p><b>${r.score}/100</b> · ${masterMedal(r.score)}</p>${masterRows(r.rows)}
<div class="krim-note"><b>⭐ مدل کوتاه امتحانی:</b><p dir="ltr">${r.model}</p>${faUnder("بعد از جمع‌آوری اطلاعات، خطر را با احتمال و شدت تحلیل می‌کنم، هدف حفاظت را می‌نویسم، ترکیب TOP را با دلیل و فایده پیشنهاد می‌دهم، هزینه را قدم‌به‌قدم حساب می‌کنم و در پایان توصیه متناسب و اقتصادی می‌دهم.")}</div>
<p>نمره فنی و زبانی جدا نشان داده شد؛ معنی و جمله‌بندی خودت قبول است.</p>`;}
function masterExam(i){if(window.fbExamLock)fbExamLock(true);masterCaseIdx=(typeof i==="number"?i:1);const c=MASTER_CASES[masterCaseIdx];masterExamLeft=5400;clearInterval(masterExamTimer);
document.getElementById("gameWrap").innerHTML=masterHead()+
`<div class="academy-card"><b>⏱ IHK Konzept-Prüfung · 90 Minuten</b><p id="masterTimer" dir="ltr">90:00</p>
<p dir="ltr"><b>Fall: ${c[0]}</b> — ${c[4]}</p>${faUnder(c[5])}
<ol dir="ltr"><li>Beschreiben Sie die Informationssammlung.</li><li>Analysieren Sie die Risiken (${c[6]}).</li><li>Definieren Sie die Schutzziele.</li>
<li>Entwickeln Sie einen Maßnahmenkatalog nach TOP und begründen Sie jede Maßnahme mit Kundennutzen und Restrisiko.</li>
<li>Berechnen Sie: ${c[8]} Kräfte × ${c[9]} Stunden × ${c[10]} Tage × ${eur(c[11])}; Netto, 19 % Umsatzsteuer und Brutto.</li>
<li>Empfehlen Sie Ihr Konzept und verteidigen Sie es gegen den Einwand: „Das ist zu teuer.“</li></ol>
<p>حالت آموزش فارسی دارد؛ در آزمون واقعی فقط آلمانی بنویس. ترجمه زیر سؤال فقط برای تمرین اینجاست.</p>
<textarea id="masterText" dir="ltr" rows="16" placeholder="Sicherheitskonzept: 1. Informationssammlung ..."></textarea>
<button class="gbtn" onclick="masterExamSubmit()">✅ تحویل آزمون Konzept</button><div id="masterEval"></div></div>
<button class="gghost" onclick="masterHome()">خروج از آزمون</button>`;
const tick=()=>{const el=document.getElementById("masterTimer");if(!el){clearInterval(masterExamTimer);return;}
masterExamLeft--;const m=String(Math.floor(masterExamLeft/60)).padStart(2,"0"),s=String(masterExamLeft%60).padStart(2,"0");el.textContent=m+":"+s;
if(masterExamLeft<=0){clearInterval(masterExamTimer);masterExamSubmit();}};
masterExamTimer=setInterval(tick,1000);document.getElementById("gameOverlay").scrollTop=0;}
function masterExamSubmit(){clearInterval(masterExamTimer);const ta=document.getElementById("masterText");if(!ta)return;
const r=masterEvalHTML(ta.value,MASTER_CASES[masterCaseIdx]);biz.masterBest=Math.max(biz.masterBest,r.score);
biz.masterCases[masterCaseIdx]=Math.max(biz.masterCases[masterCaseIdx]||0,r.score);bsave();
 if(window.fbAllScore)fbAllScore("business",r.score,"آزمون Konzept تحویل داده شد؛ حالا نتیجه و تشویق.",{game:"Master Konzept Prüfung",de:"Konzeptprüfung",correctDe:r.model},"آزمون Konzept تمام شد!");
document.getElementById("masterEval").innerHTML=(window.fbAllHtml?fbAllHtml("business"):"")+`<p><b>Ergebnis: ${r.score}/100</b> · ${masterMedal(r.score)}</p>${masterRows(r.rows)}
<div class="krim-note"><b>⭐ مدل کامل Konzept:</b><p dir="ltr">${r.model}</p>${faUnder("مدل کامل: اطلاعات، تحلیل خطر، هدف، اقدام‌های TOP با دلیل و فایده، حساب هزینه و توصیه نهایی متناسب و اقتصادی.")}</div>
<button class="gbtn" onclick="masterCases()">پرونده بعدی</button> <button class="gghost" onclick="masterHome()">Master</button>`;}
window.masterHome=masterHome;window.masterJustify=masterJustify;window.masterCalc=masterCalc;window.masterCalcOut=masterCalcOut;
window.masterDocs=masterDocs;window.masterNegHome=masterNegHome;window.masterNeg=masterNeg;window.masterNegEval=masterNegEval;
window.masterCases=masterCases;window.masterCase=masterCase;window.masterCaseEval=masterCaseEval;
window.masterExam=masterExam;window.masterExamSubmit=masterExamSubmit;

/* ===== v88 Netto/Brutto: paper, calculator and invoice worked examples =====
   Netto is 100%. At 19% VAT Brutto is 119% of Netto.
   Reverse is division by 1.19, never Brutto minus 19%. */
biz.vatBest=biz.vatBest||0; biz.vatDone=biz.vatDone||{};
const VAT_EX=[
 {q:"Netto 24.000 €, Umsatzsteuer 19 %. Wie hoch ist der Bruttobetrag?",fa:"خالص ۲۴٬۰۰۰ یورو و مالیات ۱۹٪ است. ناخالص چقدر است؟",a:28560,unit:"€ Brutto",why:"24.000 € × 1,19 = 28.560 €. Umsatzsteuer: 24.000 € × 0,19 = 4.560 €.",whyFa:"خالص را در ۱٫۱۹ ضرب کن؛ مالیات ۴٬۵۶۰ یورو می‌شود."},
 {q:"Der Kunde zahlt brutto 28.560 € (inkl. 19 % USt.). Wie hoch ist der Nettobetrag?",fa:"مشتری ناخالص ۲۸٬۵۶۰ یورو با مالیات می‌پردازد. خالص چقدر است؟",a:24000,unit:"€ Netto",why:"28.560 € ÷ 1,19 = 24.000 €. Kontrolle: 24.000 € × 1,19 = 28.560 €.",whyFa:"برای برگشت، ناخالص را بر ۱٫۱۹ تقسیم کن؛ ۱۹٪ از آن کم نکن."},
 {q:"Brutto 11.900 € inkl. 19 % USt. Wie viel Umsatzsteuer ist enthalten?",fa:"ناخالص ۱۱٬۹۰۰ یورو شامل مالیات است. مقدار مالیات چقدر است؟",a:1900,unit:"€ Umsatzsteuer",why:"Netto: 11.900 € ÷ 1,19 = 10.000 €. USt.: 11.900 € − 10.000 € = 1.900 € (oder 11.900 € × 19/119).",whyFa:"اول خالص را پیدا کن، بعد ناخالص منهای خالص؛ یا ناخالص × ۱۹/۱۱۹."},
 {q:"Netto 8.500 €. Berechnen Sie 19 % Umsatzsteuer und den Bruttobetrag. Geben Sie den Bruttobetrag ein.",fa:"خالص ۸٬۵۰۰ یورو است. مالیات و ناخالص را حساب کن و ناخالص را وارد کن.",a:10115,unit:"€ Brutto",why:"USt.: 8.500 € × 0,19 = 1.615 €. Brutto: 8.500 € + 1.615 € = 10.115 € (oder 8.500 € × 1,19).",whyFa:"مالیات ۱٬۶۱۵ و ناخالص ۱۰٬۱۱۵ یورو است."},
 {q:"Ein Angebot lautet 5.950 € brutto inkl. 19 % USt. Wie hoch ist das Netto?",fa:"پیشنهاد ۵٬۹۵۰ یورو ناخالص با مالیات است. خالص چقدر است؟",a:5000,unit:"€ Netto",why:"5.950 € ÷ 1,19 = 5.000 €. Enthaltene USt.: 950 €.",whyFa:"ناخالص تقسیم بر ۱٫۱۹؛ مالیات داخل آن ۹۵۰ یورو است."},
 {q:"Verkauf: monatlich 12.000 € netto plus einmalig 2.000 € netto, jeweils zzgl. 19 % USt. Wie hoch ist der erste Monat brutto?",fa:"فروش: ماهانه ۱۲٬۰۰۰ خالص + یک‌باره ۲٬۰۰۰ خالص، هر دو با ۱۹٪ مالیات. ماه اول ناخالص چقدر است؟",a:16660,unit:"€ erster Monat brutto",why:"Netto erster Monat: 12.000 € + 2.000 € = 14.000 €. Brutto: 14.000 € × 1,19 = 16.660 €.",whyFa:"اول خالص ماهانه و یک‌باره را جمع کن، بعد در ۱٫۱۹ ضرب کن."},
 {q:"Eine Rechnung lautet 3.000,00 € brutto inkl. 19 % USt. Wie hoch ist der Nettobetrag?",fa:"یک فاکتور ۳٬۰۰۰ یورو ناخالص با مالیات است. مبلغ خالص چقدر است؟",a:2521.01,unit:"€ Netto",why:"3.000,00 € ÷ 1,19 = 2.521,0084 € → 2.521,01 € Netto.",whyFa:"۳۰۰۰ را بر ۱٫۱۹ تقسیم کن و تا سنت گرد کن: ۲٬۵۲۱٫۰۱ یورو."},
 {q:"Brutto 3.000,00 € inkl. 19 % USt. Wie viel Umsatzsteuer ist enthalten?",fa:"ناخالص ۳٬۰۰۰ یورو شامل مالیات است. مقدار مالیات چقدر است؟",a:478.99,unit:"€ Umsatzsteuer",why:"Netto 2.521,01 €; USt. = 3.000,00 € − 2.521,01 € = 478,99 €.",whyFa:"اول خالص ۲٬۵۲۱٫۰۱ را پیدا کن؛ بعد ۳۰۰۰ منهای خالص برابر ۴۷۸٫۹۹ مالیات است."},
 {q:"Rechnung Personal: 2 Kräfte × 8 Stunden × 20 Tage × 25 € netto. Wie hoch ist der Bruttobetrag inkl. 19 % USt.?",fa:"فاکتور نیرو: ۲ نفر × ۸ ساعت × ۲۰ روز × ۲۵ یورو خالص. ناخالص با مالیات چقدر است؟",a:9520,unit:"€ Brutto",why:"2 × 8 × 20 = 320 Std.; 320 × 25 € = 8.000 € Netto; 8.000 € × 1,19 = 9.520 € Brutto.",whyFa:"اول ساعت‌ها ۳۲۰، بعد خالص ۸۰۰۰، بعد ضربدر ۱٫۱۹ برابر ۹۵۲۰ ناخالص."},
 {q:"Rechnung: Objektschutz 4.000 €, Empfang 2.000 € und Technik 500 €, alles netto zzgl. 19 % USt. Wie hoch ist der Bruttobetrag?",fa:"فاکتور: حفاظت ساختمان ۴۰۰۰، پذیرش ۲۰۰۰ و تکنیک ۵۰۰ یورو، همه خالص با مالیات. ناخالص چقدر است؟",a:7735,unit:"€ Brutto",why:"Netto: 4.000 € + 2.000 € + 500 € = 6.500 €; USt. 1.235 €; Brutto 7.735 €.",whyFa:"ردیف‌های خالص را جمع کن: ۶۵۰۰؛ مالیات ۱۲۳۵؛ ناخالص ۷۷۳۵ یورو."}];

function vatWorkedHTML(){return `
<div class="academy-card vat-work"><b>🧾 مثال‌های کامل محاسبه · روی کاغذ، با ماشین‌حساب و در فاکتور</b>
<p>در همه مثال‌ها نرخ مالیات <b>19 %</b> است. اول مشخص کن عدد داده‌شده <b>Netto</b> است یا <b>Brutto</b>؛ همین انتخاب، ضرب یا تقسیم را تعیین می‌کند.</p>
<div class="vat-terms" dir="ltr"><span>Addition + = Summe</span><span>Subtraktion − = Differenz</span><span>Multiplikation × = Produkt</span><span>Division ÷ = Quotient</span></div>
${faUnder("جمع، تفریق، ضرب و تقسیم؛ نتیجه‌ها به‌ترتیب مجموع، اختلاف، حاصل‌ضرب و خارج‌قسمت هستند.")}

<h3>۱) چهار عمل اصلی روی کاغذ</h3>
<div class="vat-example"><b>جمع ستونی · Addition</b>
<p>ممیز آلمانی ویرگول است. عددها را طوری زیر هم بنویس که ویرگول‌ها دقیقاً زیر هم باشند؛ از سمت راست و از سنت شروع کن.</p>
<pre class="vat-paper" dir="ltr">  2.521,01 €
+   478,99 €
------------
  3.000,00 €</pre>
<p>سنت‌ها: <span dir="ltr">01 + 99 = 100 Cent</span>؛ پس <b>00</b> بنویس و <b>۱ یورو</b> به ستون یورو ببر. بعد یوروها با آن ۱ جمع می‌شوند و نتیجه 3.000,00 € است.</p></div>

<div class="vat-example"><b>تفریق ستونی · Subtraktion</b>
<p>برای مالیاتِ داخل مبلغ ناخالص، خالص را از ناخالص کم کن. ویرگول‌ها زیر هم باشند؛ اگر سنت کم آمد، از یورو قرض بگیر.</p>
<pre class="vat-paper" dir="ltr">  3.000,00 €
− 2.521,01 €
------------
    478,99 €</pre>
<p>کنترل تفریق با جمع است: <span dir="ltr">2.521,01 + 478,99 = 3.000,00 €</span>. اگر جمع به عدد اول نرسید، یک ستون یا قرض‌گرفتن اشتباه شده است.</p></div>

<div class="vat-example"><b>ضرب و درصد روی کاغذ · Multiplikation</b>
<p>مالیات یعنی ۱۹ قسمت از ۱۰۰ قسمتِ Netto:</p>
<p dir="ltr"><b>USt. = Netto × 19 ÷ 100 = Netto × 0,19</b></p>
<p dir="ltr">1.000 € × 19 = 19.000; 19.000 ÷ 100 = 190 € USt.; 1.000 € + 190 € = 1.190 € Brutto.</p>
<p>روش سریع ذهنی برای 2.500 €: ده درصد = 250 €، نه درصد = 225 €؛ پس مالیات <span dir="ltr">250 + 225 = 475 €</span> و Brutto برابر <span dir="ltr">2.500 + 475 = 2.975 €</span> است.</p>
<p>راه کوتاه همان ضربدر 1,19 است: <span dir="ltr">2.500 € × 1,19 = 2.975 €</span>، چون 1 یعنی خودِ Netto و 0,19 یعنی مالیات.</p></div>

<div class="vat-example"><b>تقسیم برگشتی روی کاغذ · Division</b>
<p>وقتی Brutto داده شده، آن را ۱۱۹ قسمت بدان: ۱۰۰ قسمت Netto و ۱۹ قسمت مالیات.</p>
<p dir="ltr"><b>Netto = Brutto ÷ 1,19 = Brutto × 100 ÷ 119</b></p>
<p>برای حذف ویرگول، صورت و مخرج هر دو در ۱۰۰ ضرب می‌شوند؛ مقدار کسر عوض نمی‌شود.</p></div>

<h3>۲) مثال اصلی: فاکتور 3.000 € Brutto چطور ساخته شده و Netto آن چقدر است؟</h3>
<div class="vat-example vat-focus"><b dir="ltr">Gegeben: 3.000,00 € brutto inkl. 19 % USt.</b>
${faUnder("داده‌شده: ۳٬۰۰۰ یورو ناخالص، شامل مالیات ۱۹٪. خالص و مالیات را جدا کن؛ دوباره مالیات اضافه نکن.")}
<p><b>قدم ۱ ـ هر قسمت را پیدا کن:</b></p>
<p dir="ltr">3.000 € ÷ 119 = 25,210084... € pro Teil</p>
<p>یعنی هر ۱٪ از Netto تقریباً 25,21 € است.</p>
<p><b>قدم ۲ ـ Netto یعنی ۱۰۰ قسمت:</b></p>
<p dir="ltr">25,210084... € × 100 = 2.521,0084... € → <b>2.521,01 € Netto</b></p>
<p><b>قدم ۳ ـ مالیات یعنی ۱۹ قسمت، یا تفریق:</b></p>
<p dir="ltr">25,210084... € × 19 = 478,9916... € → <b>478,99 € USt.</b></p>
<p dir="ltr">Kontrolle: 3.000,00 € − 2.521,01 € = 478,99 €</p>
<p><b>قدم ۴ ـ نشان بده 3.000 € از کجا آمده است:</b></p>
<pre class="vat-paper" dir="ltr">Netto                  2.521,01 €
+ 19 % Umsatzsteuer      478,99 €
--------------------------------
Brutto                 3.000,00 €</pre>
<p><b>تقسیم طولانی روی کاغذ:</b></p>
<pre class="vat-paper" dir="ltr">3.000 ÷ 1,19 = 300.000 ÷ 119

119 × 2.000 = 238.000   Rest 62.000
119 ×   500 =  59.500   Rest  2.500
119 ×    21 =   2.499   Rest      1

2.000 + 500 + 21 = 2.521, Rest 1
1 ÷ 119 = 0,0084...
Ergebnis: 2.521,0084... € → 2.521,01 €</pre>
<p class="krim-note"><b>غلط رایج:</b> <span dir="ltr">3.000 € − 19 % = 2.430 €</span> غلط است. کنترلش هم غلط بودنش را نشان می‌دهد: <span dir="ltr">2.430 € × 1,19 = 2.891,70 €</span>، نه 3.000 €.</p>
<p dir="ltr">„Der Bruttobetrag beträgt 3.000,00 €. Darin sind 478,99 € Umsatzsteuer enthalten; der Nettobetrag beträgt 2.521,01 €.“</p>
${faUnder("مبلغ ناخالص ۳۰۰۰ یورو است؛ داخل آن ۴۷۸٫۹۹ یورو مالیات وجود دارد و مبلغ خالص ۲٬۵۲۱٫۰۱ یورو است.")}</div>

<h3>۳) مثال‌های رفت‌وبرگشت با توضیح</h3>
<div class="vat-example"><b>مثال A · Netto 1.000 €</b><p dir="ltr">USt.: 1.000 × 0,19 = 190 € · Brutto: 1.000 + 190 = 1.190 €</p><p>روی کاغذ: اول مالیات، بعد جمع ستونی. با ماشین‌حساب: <span class="vat-keys" dir="ltr"><kbd>C</kbd><kbd>1000</kbd><kbd>×</kbd><kbd>1,19</kbd><kbd>=</kbd></span></p></div>
<div class="vat-example"><b>مثال B · Netto 2.500 €</b><p dir="ltr">USt.: 2.500 × 19 ÷ 100 = 475 € · Brutto: 2.500 + 475 = 2.975 €</p><p>کلیدها برای مالیات: <span class="vat-keys" dir="ltr"><kbd>C</kbd><kbd>2500</kbd><kbd>×</kbd><kbd>0,19</kbd><kbd>=</kbd></span> و برای ناخالص مستقیم: <span class="vat-keys" dir="ltr"><kbd>C</kbd><kbd>2500</kbd><kbd>×</kbd><kbd>1,19</kbd><kbd>=</kbd></span></p></div>
<div class="vat-example"><b>مثال C · Brutto 1.190 €</b><p dir="ltr">Netto: 1.190 ÷ 1,19 = 1.000 € · USt.: 1.190 − 1.000 = 190 €</p><p>کلیدها: <span class="vat-keys" dir="ltr"><kbd>C</kbd><kbd>1190</kbd><kbd>÷</kbd><kbd>1,19</kbd><kbd>=</kbd></span></p></div>
<div class="vat-example"><b>مثال D · Brutto 5.950 €</b><p dir="ltr">Netto: 5.950 ÷ 1,19 = 5.000 € · USt.: 5.950 − 5.000 = 950 €</p><p>کنترل برگشت: <span dir="ltr">5.000 × 1,19 = 5.950 €</span>.</p></div>
<div class="vat-example"><b>مثال E · Netto 8.500 €</b><p dir="ltr">USt.: 8.500 × 0,19 = 1.615 € · Brutto: 8.500 + 1.615 = 10.115 €</p><p>روی کاغذ می‌توانی 8.500×19=161.500 و بعد تقسیم بر ۱۰۰ کنی.</p></div>

<h3>۴) دقیقاً با ماشین‌حساب چه کلیدهایی بزنم؟</h3>
<div class="vat-example"><b>از Brutto به Netto ـ مثال 3.000 €</b>
<p class="vat-keys" dir="ltr"><kbd>C</kbd><kbd>3000</kbd><kbd>÷</kbd><kbd>1,19</kbd><kbd>=</kbd></p>
<p>نمایشگر: <span dir="ltr">2521.008403...</span>؛ در فاکتور تا سنت گرد کن: <b dir="ltr">2.521,01 €</b>.</p>
<p>بعد مالیات:</p><p class="vat-keys" dir="ltr"><kbd>C</kbd><kbd>3000</kbd><kbd>−</kbd><kbd>2521,01</kbd><kbd>=</kbd></p>
<p>نتیجه: <b dir="ltr">478,99 €</b>. کنترل: <span class="vat-keys" dir="ltr"><kbd>C</kbd><kbd>2521,01</kbd><kbd>×</kbd><kbd>1,19</kbd><kbd>=</kbd></span> نمایشگر تقریباً 3000.0019 می‌دهد؛ اختلاف 0,0019 € از گردکردن سنت است و مبلغ فاکتور 3.000,00 € نوشته می‌شود.</p>
<p>در بعضی ماشین‌حساب‌ها ممیز نقطه است: <span dir="ltr">1.19</span> بزن، نه ویرگول. از کلید <b>%</b> استفاده نکن، چون در مدل‌های مختلف نتیجه‌اش فرق می‌کند؛ همیشه 0,19 یا 1,19 را مستقیم وارد کن.</p></div>
<div class="vat-example"><b>محاسبه زنجیره‌ای نیرو</b>
<p dir="ltr">2 Kräfte × 8 Stunden × 20 Tage × 25 €</p>
<p>قدم‌به‌قدم و با نوشتن نتیجه میانی:</p>
<p dir="ltr">2 × 8 = 16 Stunden pro Tag<br>16 × 20 = 320 Personalstunden<br>320 × 25 € = 8.000 € Netto<br>8.000 € × 1,19 = 9.520 € Brutto</p>
<p class="vat-keys" dir="ltr"><kbd>C</kbd><kbd>2</kbd><kbd>×</kbd><kbd>8</kbd><kbd>×</kbd><kbd>20</kbd><kbd>×</kbd><kbd>25</kbd><kbd>=</kbd><kbd>×</kbd><kbd>1,19</kbd><kbd>=</kbd></p>
<p>در امتحان فقط جواب آخر را ننویس؛ هر نتیجه میانی را در یک خط جدا بنویس تا مصحح روش را ببیند.</p></div>

<h3>۵) مثال فاکتورها</h3>
<p>همه نام‌ها و قیمت‌ها فرضی و آموزشی‌اند. در فاکتور واقعی، ردیف‌ها معمولاً Netto هستند و مالیات یک بار روی جمع Netto حساب می‌شود.</p>

<div class="vat-invoice"><b>Rechnung 1 · Personal / فاکتور نیروی انسانی</b>
<div class="vat-scroll"><table class="biz-table"><tr><th>Leistung / خدمت</th><th>Menge / مقدار</th><th>Einzelpreis netto</th><th>Gesamt netto</th></tr>
<tr><td dir="ltr">Objektschutz, 2 Kräfte × 8 Std. × 20 Tage</td><td dir="ltr">320 Std.</td><td dir="ltr">25,00 €</td><td dir="ltr">8.000,00 €</td></tr>
<tr><td colspan="3"><b>Nettobetrag / جمع خالص</b></td><td dir="ltr"><b>8.000,00 €</b></td></tr>
<tr><td colspan="3">zzgl. 19 % Umsatzsteuer / مالیات</td><td dir="ltr">1.520,00 €</td></tr>
<tr><td colspan="3"><b>Bruttobetrag / قابل پرداخت ناخالص</b></td><td dir="ltr"><b>9.520,00 €</b></td></tr></table></div>
<p dir="ltr">Rechenweg: 2 × 8 × 20 = 320 Std.; 320 × 25 € = 8.000 €; 8.000 € × 0,19 = 1.520 €; 8.000 € + 1.520 € = 9.520 €.</p></div>

<div class="vat-invoice"><b>Rechnung 2 · چند ردیف خدمت</b>
<div class="vat-scroll"><table class="biz-table"><tr><th>Position / ردیف</th><th>Netto</th></tr>
<tr><td dir="ltr">Objektschutz 160 Std. × 25 €</td><td dir="ltr">4.000,00 €</td></tr>
<tr><td dir="ltr">Empfang 80 Std. × 25 €</td><td dir="ltr">2.000,00 €</td></tr>
<tr><td dir="ltr">Technik / Kamera-Service</td><td dir="ltr">500,00 €</td></tr>
<tr><td><b>Nettobetrag</b></td><td dir="ltr"><b>6.500,00 €</b></td></tr>
<tr><td>19 % Umsatzsteuer</td><td dir="ltr">1.235,00 €</td></tr>
<tr><td><b>Bruttobetrag</b></td><td dir="ltr"><b>7.735,00 €</b></td></tr></table></div>
<p>اول ردیف‌های Netto را جمع کن: <span dir="ltr">4.000 + 2.000 + 500 = 6.500 €</span>. مالیات را روی جمع بگیر، نه اینکه Brutto هر ردیف را حدس بزنی.</p></div>

<div class="vat-invoice"><b>Rechnung 3 · مبلغ توافق‌شده 3.000 € Brutto</b>
<div class="vat-scroll"><table class="biz-table"><tr><th>Position / ردیف</th><th>Betrag</th></tr>
<tr><td dir="ltr">Sicherheitsdienstleistung netto</td><td dir="ltr">2.521,01 €</td></tr>
<tr><td>19 % Umsatzsteuer</td><td dir="ltr">478,99 €</td></tr>
<tr><td><b>Bruttobetrag</b></td><td dir="ltr"><b>3.000,00 €</b></td></tr></table></div>
<p>اگر مشتری از اول گفته «جمع نهایی 3.000 € با مالیات»، در فاکتور دوباره ۱۹٪ به 3.000 € اضافه نکن. اول با تقسیم بر 1,19 خالص را جدا کن، بعد مالیات را با تفریق پیدا کن.</p></div>

<div class="vat-invoice"><b>Rechnung 4 · ماهانه + هزینه یک‌باره</b>
<p dir="ltr">Monatlich netto 4.000 € + einmalig netto 1.000 € = 5.000 € Netto im ersten Monat.</p>
<p dir="ltr">USt.: 5.000 × 0,19 = 950 € · Erster Monat brutto: 5.950 €.</p>
<p dir="ltr">Ab dem zweiten Monat: 4.000 × 1,19 = 4.760 € brutto.</p>
<p>هزینه یک‌باره فقط در ماه اول است؛ در ماه‌های بعد دوباره آن را جمع نکن.</p></div>

<div class="krim-note"><b>چک‌لیست امتحان:</b> ۱) Netto یا Brutto؟ ۲) فرمول را بنویس. ۳) نتیجه‌های میانی را جدا بنویس. ۴) تا سنت گرد کن. ۵) با عمل برعکس کنترل کن. ۶) در جمله آخر Netto، مالیات و Brutto را هر سه اعلام کن.</div>
</div>`;}

function vatNum(id){const el=document.getElementById(id);return el?Math.max(0,parseFloat(String(el.value).replace(",","."))||0):0;}
function vatHome(){clearInterval(masterExamTimer);document.getElementById("gameWrap").innerHTML=masterHead()+
`<section class="biz-hero"><div class="biz-hero-in"><span>🧮 NETTO ⇄ BRUTTO · PRÜFUNGSFORMEL · VERKAUF</span>
<h2>در امتحان و فروش، Netto و Brutto را دقیق اعلام کن</h2>
<p dir="ltr"><b>Netto = 100 %</b> · <b>Umsatzsteuer 19 %</b> · <b>Brutto = 119 %</b></p>${faUnder("خالص صددرصد است؛ با مالیات نوزده درصد، ناخالص صدونوزده درصد خالص می‌شود.")}
<p>بهترین تمرین: <b>${biz.vatBest}/${VAT_EX.length}</b></p></div></section>
<div class="academy-card vat-formula"><b>⭐ سه فرمول اصلی امتحان</b>
<div class="vat-grid">
<div><span>۱ · از Netto به Brutto</span><b dir="ltr">Brutto = Netto × 1,19</b><small dir="ltr">USt. = Netto × 0,19</small>${faUnder("خالص × ۱٫۱۹ = ناخالص؛ خالص × ۰٫۱۹ = مالیات.")}</div>
<div><span>۲ · از Brutto به Netto</span><b dir="ltr">Netto = Brutto ÷ 1,19</b><small dir="ltr">Kontrolle: Netto × 1,19 = Brutto</small>${faUnder("ناخالص ÷ ۱٫۱۹ = خالص؛ برای کنترل، خالص × ۱٫۱۹ باید ناخالص شود.")}</div>
<div><span>۳ · مالیات داخل Brutto</span><b dir="ltr">USt. = Brutto − Netto</b><small dir="ltr">oder: USt. = Brutto × 19/119</small>${faUnder("مالیات = ناخالص منهای خالص؛ یا ناخالص × ۱۹ تقسیم بر ۱۱۹.")}</div>
</div>
<div class="vat-bar" dir="ltr"><span style="width:84%">Netto 100 %</span><em>USt. 19 %</em></div>
<p dir="ltr"><b>Merksatz:</b> Vorwärts mal 1,19 — rückwärts durch 1,19.</p>${faUnder("جمله حفظی: رفت ضربدر ۱٫۱۹، برگشت تقسیم بر ۱٫۱۹.")}
<p class="krim-note"><b>⚠️ دام امتحان:</b> <span dir="ltr">Brutto − 19 % ist falsch!</span> چون ۱۹٪ روی Netto حساب می‌شود، نه روی Brutto. مثال: <span dir="ltr">28.560 € × 0,81 = 23.133,60 €</span> غلط است؛ درست: <span dir="ltr">28.560 € ÷ 1,19 = 24.000 €</span>.</p></div>${vatWorkedHTML()}
<div class="academy-card biz-calc"><b>🧮 ماشین‌حساب رفت‌وبرگشت</b>
<p>نرخ در خدمت امنیتی این تمرین ۱۹٪ است؛ اگر صورت سؤال نرخ دیگری داد، همان نرخ را وارد کن. فرمول کلی: <span dir="ltr">Faktor = 1 + Satz/100</span>.</p>
<div class="biz-fields">
<label>Umsatzsteuersatz % / نرخ مالیات<input id="vatRate" type="number" min="0" step="0.1" value="19" oninput="vatOut()"></label>
<label>Netto € / مبلغ خالص<input id="vatNetto" type="number" min="0" step="0.01" value="24000" oninput="vatFromNetto()"></label>
<label>Brutto € / مبلغ ناخالص<input id="vatBrutto" type="number" min="0" step="0.01" value="28560" oninput="vatFromBrutto()"></label>
</div><div id="vatOut"></div></div>
<div class="academy-card"><b>🗣 جمله آماده اعلام قیمت به مشتری و در امتحان</b>
<p dir="ltr">„Der Nettobetrag beträgt 24.000,00 €. Zuzüglich 19 % Umsatzsteuer in Höhe von 4.560,00 € ergibt sich ein Bruttobetrag von 28.560,00 €.“</p>${faUnder("مبلغ خالص ۲۴٬۰۰۰ یورو است. با افزودن مالیات ۱۹٪ به مبلغ ۴٬۵۶۰ یورو، مبلغ ناخالص ۲۸٬۵۶۰ یورو می‌شود.")}
<p dir="ltr">„In dem Bruttobetrag von 28.560,00 € sind 19 % Umsatzsteuer enthalten. Der Nettobetrag beträgt 24.000,00 €, die Umsatzsteuer 4.560,00 €.“</p>${faUnder("در مبلغ ناخالص، مالیات ۱۹٪ وجود دارد؛ خالص و مقدار مالیات را جدا اعلام کن.")}
<button class="gghost" onclick="bizSpeak('Der Nettobetrag beträgt vierundzwanzigtausend Euro. Zuzüglich neunzehn Prozent Umsatzsteuer ergibt sich ein Bruttobetrag von achtundzwanzigtausendfünfhundertsechzig Euro.')">🔊 جمله آلمانی را بشنو</button>
<p><b>ترتیب نوشتن در امتحان:</b> <span dir="ltr">Personalstunden → Netto → Umsatzsteuer → Brutto → Kontrolle</span></p>${faUnder("ساعت نیرو، خالص، مالیات، ناخالص و در پایان کنترل برگشت.")}</div>
<div class="academy-card"><b>✍️ تمرین امتحان — خودت حساب کن</b><p>عدد را وارد کن؛ یورو و سنت قبول است. جواب و فرمول بعد از بررسی می‌آید.</p>
${VAT_EX.map((x,i)=>`<div class="vat-ex"><b dir="ltr">${i+1}. ${x.q}</b>${faUnder(x.fa)}
<label>${x.unit}<input id="vatEx${i}" type="number" step="0.01" placeholder="؟"></label>
<button class="gghost" onclick="vatCheck(${i})">بررسی کن</button><p id="vatExOut${i}">${biz.vatDone[i]?"✅ قبلاً درست حل شده":""}</p></div>`).join("")}</div>
<div class="academy-card"><b>گردکردن سنت</b><p dir="ltr">Netto 999,00 € × 0,19 = 189,81 € USt.; Brutto = 1.188,81 €.</p>${faUnder("مالیات و ناخالص را تا دو رقم اعشار، یعنی سنت، بنویس.")}
<p dir="ltr">Brutto 1.000,00 € ÷ 1,19 = 840,34 € Netto; USt. = 159,66 €.</p>${faUnder("در برگشت هم خالص و مالیات را تا سنت گرد کن و جمعشان باید ناخالص شود.")}</div>
<button class="gbtn" onclick="bizHome()">برگشت به فروش و Business</button>
<button class="gghost" onclick="masterHome()">برگشت Master</button>`;
vatOut();document.getElementById("gameOverlay").scrollTop=0;}
function vatFactor(){return 1+vatNum("vatRate")/100;}
function vatFromNetto(){const n=vatNum("vatNetto"),f=vatFactor(),b=document.getElementById("vatBrutto");if(b)b.value=(n*f).toFixed(2);vatOut();}
function vatFromBrutto(){const b=vatNum("vatBrutto"),f=vatFactor(),n=document.getElementById("vatNetto");if(n)n.value=(f?b/f:0).toFixed(2);vatOut();}
function vatOut(){const rate=vatNum("vatRate"),f=vatFactor(),netto=vatNum("vatNetto"),brutto=netto*f,ust=brutto-netto;
const el=document.getElementById("vatOut");if(!el)return;
el.innerHTML=`<table class="biz-table"><tr><th>Schritt / مرحله</th><th>Formel / فرمول</th><th>Ergebnis / نتیجه</th></tr>
<tr><td dir="ltr">Netto (100 %)</td><td dir="ltr">gegeben</td><td dir="ltr"><b>${eur(netto)}</b></td></tr>
<tr><td dir="ltr">Umsatzsteuer ${rate.toLocaleString("de-DE")} %</td><td dir="ltr">${eur(netto)} × ${(rate/100).toLocaleString("de-DE",{minimumFractionDigits:2})}</td><td dir="ltr">${eur(ust)}</td></tr>
<tr><td dir="ltr"><b>Brutto</b></td><td dir="ltr">${eur(netto)} × ${f.toLocaleString("de-DE",{minimumFractionDigits:2})} = ${eur(netto)} + ${eur(ust)}</td><td dir="ltr"><b>${eur(brutto)}</b></td></tr>
<tr><td dir="ltr">Rückrechnung / برگشت</td><td dir="ltr">${eur(brutto)} ÷ ${f.toLocaleString("de-DE",{minimumFractionDigits:2})}</td><td dir="ltr">${eur(f?brutto/f:0)} Netto</td></tr></table>
<p dir="ltr"><b>Ansage:</b> „Der Nettobetrag beträgt ${eur(netto)}. Zuzüglich ${rate.toLocaleString("de-DE")} % Umsatzsteuer in Höhe von ${eur(ust)} ergibt sich ein Bruttobetrag von ${eur(brutto)}.“</p>${faUnder("اعلام قیمت: خالص، بعد مالیات، بعد ناخالص را با عدد دقیق بگو.")}`;}
function vatCheck(i){const x=VAT_EX[i],v=vatNum("vatEx"+i),ok=Math.abs(v-x.a)<=0.02;
 if(window.fbAll)fbAll("business",ok,x.whyFa,{game:"Netto/Brutto",de:x.q||x.why,fa:x.whyFa,correctDe:eur(x.a)+" "+x.unit,explainFa:x.whyFa});
if(ok){biz.vatDone[i]=true;biz.vatBest=Math.max(biz.vatBest,Object.keys(biz.vatDone).length);bsave();}
document.getElementById("vatExOut"+i).innerHTML=(window.fbAllHtml?fbAllHtml("business"):"")+`${ok?"✅ درست":"❌ هنوز درست نیست"} · <b dir="ltr">${eur(x.a)} ${x.unit}</b><br><span dir="ltr">${x.why}</span>${faUnder(x.whyFa)}`;}
window.vatHome=vatHome;window.vatOut=vatOut;window.vatFromNetto=vatFromNetto;window.vatFromBrutto=vatFromBrutto;window.vatCheck=vatCheck;

