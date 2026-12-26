"use strict";
/* Umgang mit Menschen – Dialogue & De-escalation Simulator (IHK Fachkraft) */
const GKEY="umgang-game-v1";
let gstate=JSON.parse(localStorage.getItem(GKEY)||"{}");
gstate.best=gstate.best||{}; gstate.total=gstate.total||0; gstate.writing=gstate.writing||{}; gstate.skills=gstate.skills||{deesk:10,recht:10}; gstate.cards=gstate.cards||{};
const gsave=()=>localStorage.setItem(GKEY,JSON.stringify(gstate));
const gesc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
function C(de,fa,delta,weberDe,weberFa){return{de,fa,delta,weberDe,weberFa};}
const GLEVELS=[
{id:"einlass",img:"assets/reception-forced.webp",start:72,
 titleDe:"Level 1 · Einlasskontrolle ohne Ausweis",titleFa:"مرحله ۱ · کنترل ورودی بدون کارت شناسایی",
 npc:"Besucher (wütend)",npcFa:"مراجعه‌کننده خشمگین",
 introDe:"Ein Mann ohne Ausweis will ins Bürogebäude. Er kennt angeblich den Direktor.",
 introFa:"مردی بدون کارت می‌خواهد وارد ساختمان اداری شود و می‌گوید مدیر را می‌شناسد. تنش را زیر ۲۰٪ بیاور؛ ۱۰۰٪ یعنی درگیری و باخت.",
 rounds:[
  {npcDe:"„Ich kenne den Direktor! Sie haben kein Recht, mich aufzuhalten!“",npcFa:"«من مدیر را می‌شناسم! حق نداری جلوی من را بگیری!»",
   qDe:"Erste Reaktion: Abstand, Körpersprache, Ton?",qFa:"اولین واکنش: فاصله، زبان بدن و لحن؟",
   choices:[
    C("Du-Botschaft, laut: „Bleiben Sie stehen! Ohne Ausweis kommen Sie hier nicht rein!“","پیام «تو» با صدای بلند: «بایست! بدون کارت وارد نمی‌شوی!»",16,"Du-Botschaft + Befehl = Angriff auf der Beziehungsebene. Eskalationsstufe steigt.","پیام «تو» و دستور، حمله به سطح رابطه است؛ پله تنش بالا می‌رود."),
    C("1,5–2 m Abstand, seitlich stehen, offene Hände, ruhige Stimme: „Guten Tag. Ich verstehe, dass Sie es eilig haben. Ich brauche kurz Ihren Namen, dann rufe ich oben an.“","فاصله ۱٫۵ تا ۲ متر، ایستادن نیم‌رخ، دست‌های باز، صدای آرام: «سلام. می‌فهمم عجله دارید. فقط نامتان را بدهید، بالا تماس می‌گیرم.»",-18,"Sicherheitsabstand, offene Körpersprache und Ich-Botschaft senken die Spannung. Sachinhalt statt Machtkampf.","فاصله ایمن، زبان بدن باز و پیام «من» تنش را کم می‌کند؛ محتوا به‌جای جنگ قدرت."),
    C("Ganz nah herantreten und den Weg mit dem Körper blockieren.","خیلی نزدیک شدن و بستن راه با بدن.",22,"Zu wenig Distanz wirkt bedrohlich. Körperblockade provoziert Körperkontakt.","فاصله کم تهدیدکننده است؛ بستن راه با بدن تماس فیزیکی را تحریک می‌کند.")]},
  {npcDe:"„Rufen Sie doch an! Aber beeilen Sie sich, ich habe einen Termin!“",npcFa:"«زنگ بزن! ولی عجله کن، قرار دارم!»",
   qDe:"Aktives Zuhören oder Rechtfertigung?",qFa:"گوش‌دادن فعال یا توجیه‌کردن؟",
   choices:[
    C("„Sie haben um 10 Uhr einen Termin und möchten nicht zu spät kommen. Ich rufe jetzt sofort an und melde Sie an.“ (paraphrasieren)","«قرارتان ساعت ۱۰ است و نمی‌خواهید دیر برسید. همین حالا تماس می‌گیرم و شما را اعلام می‌کنم.» (بازگویی)",-16,"Aktives Zuhören: Inhalt und Gefühl spiegeln. Der Besucher fühlt sich verstanden – Appell wird sachlich.","گوش‌دادن فعال: محتوا و احساس را برگردان؛ مراجعه‌کننده فهمیده می‌شود و درخواستش منطقی می‌شود."),
    C("„Das ist nicht mein Problem, Vorschrift ist Vorschrift.“","«مشکل من نیست، قانون قانون است.»",14,"Abwertung. Beziehungsebene verletzt, Eskalation steigt.","تحقیر است؛ سطح رابطه آسیب می‌بیند و تنش بالا می‌رود."),
    C("Lange erklären, warum die Vorschrift existiert und wer sie gemacht hat.","توضیح طولانی درباره اینکه چرا این قانون هست و چه کسی آن را ساخته.",4,"Zu viel Sachinhalt, kein Gefühl angesprochen. Spannung bleibt.","محتوای زیاد بدون توجه به احساس؛ تنش می‌ماند.")]},
  {npcDe:"(Telefon: Niemand meldet sich.) „Sehen Sie! Lassen Sie mich jetzt endlich durch!“",npcFa:"(تلفن: کسی جواب نمی‌دهد.) «دیدی! حالا دیگر بگذار رد شوم!»",
   qDe:"Alternative anbieten oder stur bleiben?",qFa:"پیشنهاد جایگزین یا لج‌بازی؟",
   choices:[
    C("„Nein. Punkt.“ und die Arme verschränken.","«نه. تمام.» و دست‌ها را روی سینه گره‌کردن.",18,"Geschlossene Körpersprache + Machtwort = neue Eskalationsstufe.","زبان بدن بسته و کلمه قدرت = پله جدید تنش."),
    C("Ihn einfach durchlassen, damit Ruhe ist.","او را رد کردن تا آرام شود.",10,"Kurz Ruhe, aber Hausrecht und Zutrittskontrolle verletzt. In der Prüfung falsch.","آرامش کوتاه، ولی حق صاحب‌خانه و کنترل ورود نقض می‌شود؛ در امتحان غلط است."),
    C("„Ich darf Sie ohne Anmeldung nicht durchlassen. Ich biete Ihnen an: Sie warten hier im Empfangsbereich, ich versuche es in zwei Minuten noch einmal und informiere meinen Schichtleiter.“","«بدون اعلام نمی‌توانم اجازه ورود بدهم. پیشنهاد می‌کنم اینجا در پذیرش منتظر بمانید؛ دو دقیقه دیگر دوباره تماس می‌گیرم و سرپرست شیفت را خبر می‌کنم.»",-17,"Klare Grenze (Hausrecht) + Alternative + Ich-Botschaft. Das ist prüfungsreif.","مرز روشن (حق صاحب‌خانه) + جایگزین + پیام «من»؛ دقیقاً پاسخ امتحانی است.")]},
  {npcDe:"„Na gut … aber sagen Sie dem Direktor, dass ich pünktlich war.“",npcFa:"«باشد… ولی به مدیر بگو سر وقت آمده بودم.»",
   qDe:"Abschluss und Dokumentation?",qFa:"پایان و ثبت گزارش؟",
   choices:[
    C("„Selbstverständlich. Ich notiere Ihre Ankunftszeit und melde Sie an. Vielen Dank für Ihr Verständnis.“ + Eintrag ins Wachbuch.","«حتماً. ساعت ورودتان را ثبت و شما را اعلام می‌کنم. ممنون از درکتان.» + ثبت در دفتر نگهبانی.",-15,"Wertschätzung, Zusage, Dokumentation. Deeskalation abgeschlossen.","احترام، تعهد و ثبت گزارش؛ آرام‌سازی کامل شد."),
    C("„Ja, ja.“ und wegdrehen.","«بله بله» و رو برگرداندن.",8,"Abwertung am Schluss kann die Spannung wieder erhöhen.","بی‌احترامی در پایان می‌تواند تنش را دوباره بالا ببرد."),
    C("„Das nächste Mal bringen Sie gefälligst Ihren Ausweis mit.“","«دفعه بعد لطفاً کارتتان را بیاورید!» با لحن سرزنش.",12,"Belehrung = Du-Botschaft. Unnötige Provokation.","سرزنش یعنی پیام «تو»؛ تحریک بی‌جهت است.")]},
 ],
 analysisDe:"Herr Weber: 4-Ohren-Modell – Sachinhalt: kein Ausweis. Selbstoffenbarung: „Ich habe Angst, zu spät zu kommen.“ Beziehung: „Nimm mich ernst!“ Appell: „Lass mich durch!“ Wer nur auf den Appell reagiert, kämpft. Wer Selbstoffenbarung und Beziehung hört, deeskaliert. Eskalationsstufen nach Glasl: Verhärtung → Debatte → Taten; früh eingreifen!",
 analysisFa:"هر وبر: مدل چهار گوش – محتوای واقعی: کارت ندارد. خودافشایی: «می‌ترسم دیر برسم.» رابطه: «من را جدی بگیر!» درخواست: «بگذار رد شوم!» اگر فقط به درخواست جواب بدهی، جنگ می‌شود؛ اگر احساس و رابطه را بشنوی، آرام می‌شود. پله‌های تنش گلاسل: سفت‌شدن ← بحث ← عمل؛ زود مداخله کن!",
 examDe:"Modellantwort IHK: „Ich halte 1,5–2 m Sicherheitsabstand, stehe seitlich, spreche ruhig und nutze Ich-Botschaften. Ich höre aktiv zu, zeige Verständnis für den Termin, erkläre sachlich die Zutrittsregel (Hausrecht), biete eine Alternative im Empfangsbereich an, informiere den Schichtleiter und dokumentiere den Vorfall im Wachbuch.“",
 examFa:"پاسخ مدل امتحان: فاصله ایمن، نیم‌رخ، صدای آرام، پیام «من»، گوش‌دادن فعال، درک قرار ملاقات، توضیح قانون ورود (حق صاحب‌خانه)، پیشنهاد انتظار در پذیرش، خبر به سرپرست و ثبت در دفتر نگهبانی."},
{id:"alkohol",img:"assets/train-drunk.webp",start:78,
 titleDe:"Level 2 · Deeskalation bei Alkohol",titleFa:"مرحله ۲ · آرام‌سازی فرد مست",
 npc:"Betrunkener Fahrgast",npcFa:"مسافر مست",
 introDe:"Am Bahnhof beleidigt ein alkoholisierter Mann Fahrgäste und will in den Zug.",
 introFa:"در ایستگاه مردی مست به مسافران توهین می‌کند و می‌خواهد سوار قطار شود. تحریک نکن، فاصله بگیر، امنیت اول.",
 rounds:[
  {npcDe:"„Was guckst du so, du Idiot?!“ (schwankt, kommt näher)",npcFa:"«چرا این‌طور نگاه می‌کنی، احمق؟!» (تلوتلو می‌خورد و نزدیک می‌شود)",
   qDe:"Blickkontakt und Abstand?",qFa:"تماس چشمی و فاصله؟",
   choices:[
    C("Ihn anstarren und sagen: „Pass auf, was du sagst!“","خیره‌شدن و گفتن: «مواظب حرفت باش!»",20,"Anstarren ist eine Drohgebärde. Alkohol senkt die Hemmschwelle – Gefahr steigt.","خیره‌شدن تهدید است؛ الکل آستانه خشونت را پایین می‌آورد."),
    C("Blickkontakt kurz und neutral, Abstand vergrößern, seitlich stehen, Hände sichtbar: „Ich möchte Ihnen helfen. Wohin möchten Sie fahren?“","تماس چشمی کوتاه و خنثی، فاصله بیشتر، نیم‌رخ، دست‌ها دیده شوند: «می‌خواهم کمکتان کنم. کجا می‌خواهید بروید؟»",-16,"Kontrollierter Blick, Distanz und Hilfsangebot statt Konfrontation.","نگاه کنترل‌شده، فاصله و پیشنهاد کمک به‌جای رویارویی."),
    C("Ihn am Arm packen und wegziehen.","بازویش را گرفتن و کشیدن.",24,"Körperkontakt bei Betrunkenen eskaliert fast immer. Nur bei gegenwärtigem Angriff, verhältnismäßig.","تماس بدنی با فرد مست تقریباً همیشه تنش را منفجر می‌کند؛ فقط هنگام حمله فعلی و متناسب.")]},
  {npcDe:"„Ihr seid doch alle Verbrecher hier!“",npcFa:"«همه شما اینجا مجرمید!»",
   qDe:"Beleidigung beantworten?",qFa:"جواب توهین را چطور بدهی؟",
   choices:[
    C("Beleidigung nicht persönlich nehmen, ruhig und kurz: „Ich höre, dass Sie wütend sind. Setzen Sie sich bitte hierher, dann schauen wir gemeinsam nach Ihrem Zug.“","توهین را شخصی نگیر، آرام و کوتاه: «می‌شنوم عصبانی هستید. لطفاً اینجا بنشینید تا با هم قطارتان را پیدا کنیم.»",-17,"Nicht auf Beziehungsebene einsteigen. Kurze, einfache Sätze – Alkohol versteht keine langen Erklärungen.","وارد سطح رابطه نشو؛ جمله کوتاه و ساده، چون فرد مست توضیح طولانی نمی‌فهمد."),
    C("„Selber Verbrecher!“ zurückrufen.","«خودت مجرمی!»",22,"Gegenbeleidigung = Eskalation, außerdem §185 StGB-Risiko für dich.","توهین متقابل یعنی انفجار تنش و حتی خطر حقوقی برای خودت."),
    C("Alle Fahrgäste laut warnen: „Vorsicht, ein Betrunkener!“","با صدای بلند به همه هشدار دادن: «مواظب باشید، یک مست!»",12,"Bloßstellung vor Publikum erhöht die Aggression.","تحقیر جلوی جمع پرخاشگری را زیاد می‌کند.")]},
  {npcDe:"Er will in den vollen Zug drängen und schubst eine Frau.",npcFa:"می‌خواهد به زور وارد قطار شلوغ شود و زنی را هل می‌دهد.",
   qDe:"Personen schützen – wie?",qFa:"حفاظت از افراد چطور؟",
   choices:[
    C("Frau ansprechen und aus der Gefahrenzone führen, Kollegen/Fahrdienstleiter informieren, Bundespolizei rufen (110/Notruf), Abstand halten: „Stopp. Hier ist es zu voll. Der nächste Zug kommt in zehn Minuten.“","زن را از منطقه خطر دور کن، همکار و مسئول قطار را خبر کن، پلیس فدرال را صدا بزن، فاصله بگیر: «ایست. اینجا خیلی شلوغ است؛ قطار بعدی ده دقیقه دیگر می‌آید.»",-18,"Personenschutz zuerst, Hilfe alarmieren, klare kurze Grenze ohne Körperkampf.","اول حفاظت از افراد، خبرکردن کمک و مرز کوتاه و روشن بدون درگیری بدنی."),
    C("Ihn in den Zug lassen, dann ist er weg.","بگذار سوار شود تا برود.",14,"Gefahr wird in den Zug verlagert. Verantwortung bleibt.","خطر به داخل قطار منتقل می‌شود؛ مسئولیت می‌ماند."),
    C("Ihn zu Boden bringen und festhalten.","او را زمین بزن و نگه دار.",20,"Unverhältnismäßig ohne gegenwärtigen schweren Angriff; Verletzungsgefahr für alle.","بدون حمله سنگین فعلی نامتناسب است؛ خطر آسیب برای همه.")]},
  {npcDe:"Er setzt sich, murmelt noch, wird ruhiger.",npcFa:"می‌نشیند، غرغر می‌کند و آرام‌تر می‌شود.",
   qDe:"Nachsorge und Abschluss?",qFa:"مراقبت بعدی و پایان؟",
   choices:[
    C("Wasser anbieten, beobachten (Alkoholvergiftung?), bei Bewusstlosigkeit 112, Vorfall dokumentieren und an Bundespolizei übergeben.","آب پیشنهاد بده، زیر نظر بگیر (مسمومیت الکلی؟)، اگر بیهوش شد ۱۱۲، حادثه را ثبت و به پلیس تحویل بده.",-15,"Fürsorge + Beobachtung + Dokumentation. Betrunkene können medizinisch gefährdet sein.","مراقبت، مشاهده و ثبت؛ فرد مست ممکن است از نظر پزشکی در خطر باشد."),
    C("Weggehen und nichts melden.","رفتن و گزارش ندادن.",10,"Ohne Dokumentation keine Übergabe, keine Beweissicherung.","بدون ثبت، تحویل و حفظ مدرک نیست."),
    C("Foto von ihm machen und in die Gruppe schicken.","عکس گرفتن و در گروه فرستادن.",16,"Persönlichkeitsrecht verletzt, Bloßstellung. Verboten.","نقض حق شخصیت و تحقیر؛ ممنوع است.")]},
 ],
 analysisDe:"Herr Weber: Alkohol = eingeschränkte Wahrnehmung, kurze Sätze, keine Ironie, keine Belehrung. Eskalationsstufen früh stoppen: Abstand, Publikum entfernen, Hilfe holen. Beleidigung (§185 StGB) nicht erwidern; Anzeige und Dokumentation statt Selbstjustiz.",
 analysisFa:"هر وبر: الکل یعنی درک محدود؛ جمله کوتاه، بدون طعنه و سرزنش. پله تنش را زود متوقف کن: فاصله، دورکردن تماشاچی، خبرکردن کمک. توهین را جواب نده؛ گزارش و ثبت به‌جای انتقام شخصی.",
 examDe:"Modellantwort IHK: „Ich halte Abstand, vermeide Anstarren und Körperkontakt, spreche ruhig in kurzen Sätzen und nehme Beleidigungen nicht persönlich. Ich schütze andere Fahrgäste, informiere Kollegen und Bundespolizei, biete Hilfe an, beobachte den Gesundheitszustand und dokumentiere den Vorfall.“",
 examFa:"پاسخ مدل: فاصله، بدون خیره‌شدن و تماس بدنی، جمله کوتاه و آرام، توهین را شخصی نگرفتن، حفاظت مسافران، خبر همکار و پلیس، پیشنهاد کمک، مشاهده وضعیت سلامتی و ثبت حادثه."},
{id:"ohren",img:"assets/ticket-control.webp",start:68,
 titleDe:"Level 3 · 4-Ohren-Modell",titleFa:"مرحله ۳ · مدل چهار گوش",
 npc:"Fahrgast ohne Ticket",npcFa:"مسافر بدون بلیت",
 introDe:"Ticketkontrolle: „Der Automat war kaputt! Ihr wollt mich doch nur abzocken!“",
 introFa:"کنترل بلیت: «دستگاه خراب بود! شما فقط می‌خواهید از من پول بگیرید!» از کدام گوش جواب می‌دهی؟",
 rounds:[
  {npcDe:"„Der Automat war kaputt! Ihr wollt mich doch nur abzocken!“",npcFa:"«دستگاه خراب بود! فقط می‌خواهید پولم را بگیرید!»",
   qDe:"Welches Ohr hört die Botschaft richtig?",qFa:"کدام گوش پیام را درست می‌شنود؟",
   choices:[
    C("Beziehungsohr, beleidigt: „Wie reden Sie mit mir?!“","گوش رابطه، رنجیده: «چطور با من حرف می‌زنی؟!»",18,"Nur Beziehung hören = persönlich nehmen = Streit.","فقط شنیدن رابطه یعنی شخصی‌گرفتن و دعوا."),
    C("Sachinhalt + Selbstoffenbarung: „Der Automat war defekt und Sie sind verärgert. Zeigen Sie mir bitte, an welchem Automaten das war, dann prüfen wir das.“","محتوا + خودافشایی: «دستگاه خراب بوده و شما ناراحتید. لطفاً بگویید کدام دستگاه بود تا بررسی کنیم.»",-18,"Sachlich prüfen statt streiten. Gefühl anerkennen, Fakten klären.","بررسی منطقی به‌جای دعوا؛ احساس را بپذیر و واقعیت را روشن کن."),
    C("Appellohr, sofort nachgeben: „Gut, fahren Sie einfach so.“","گوش درخواست، تسلیم فوری: «باشد، همین‌طور برو.»",8,"Regel gebrochen (§265a StGB Schwarzfahren), Gleichbehandlung verletzt.","قانون نقض و رفتار برابر از بین می‌رود.")]},
  {npcDe:"„Ich habe kein Geld dabei. Und meinen Ausweis gebe ich Ihnen nicht!“",npcFa:"«پول همراهم نیست و کارت شناسایی هم نمی‌دهم!»",
   qDe:"Grenze setzen ohne Zwang?",qFa:"مرز گذاشتن بدون اجبار؟",
   choices:[
    C("Tasche festhalten, bis er zahlt.","کیفش را نگه دار تا پول بدهد.",22,"Kein Pfandrecht an Tasche/Handy. Nötigung §240 StGB droht.","حق گروگرفتن کیف یا گوشی نداری؛ خطر اجبار قانونی هست."),
    C("„Ich darf Ihre Tasche nicht festhalten. Wenn Sie sich nicht ausweisen, muss ich die Bundespolizei am nächsten Bahnhof hinzuziehen. Sie können die Fahrpreisnacherhebung auch später überweisen.“","«نمی‌توانم کیفتان را نگه دارم. اگر کارت ندهید، در ایستگاه بعد پلیس فدرال را خبر می‌کنم. جریمه را می‌توانید بعداً هم پرداخت کنید.»",-16,"Klare Grenze, Konsequenz ankündigen, Alternative anbieten – ohne Zwang.","مرز روشن، اعلام پیامد و پیشنهاد جایگزین، بدون اجبار."),
    C("Laut vor allen: „Schwarzfahrer!“ rufen.","جلوی همه فریاد: «بدون بلیت!»",16,"Bloßstellung eskaliert und verletzt Persönlichkeitsrechte.","تحقیر جلوی جمع تنش و نقض حق شخصیت است.")]},
  {npcDe:"„Meine Tochter ist krank, ich musste schnell ins Krankenhaus!“ (weint fast)",npcFa:"«دخترم مریض است، باید سریع به بیمارستان می‌رفتم!» (نزدیک گریه)",
   qDe:"Empathie und Regel verbinden?",qFa:"همدلی و قانون را چطور جمع کنی؟",
   choices:[
    C("„Das tut mir leid. Ich wünsche Ihrer Tochter gute Besserung. Die Nacherhebung muss ich trotzdem ausstellen, aber ich vermerke den Grund; Sie können Einspruch einlegen.“","«متأسفم. برای دخترتان آرزوی بهبودی دارم. جریمه را باید صادر کنم، اما دلیل را یادداشت می‌کنم؛ می‌توانید اعتراض کنید.»",-17,"Empathie (Beziehung) + Regel (Sachinhalt) + Weg zum Einspruch. Prüfungsideal.","همدلی + قانون + راه اعتراض؛ ایده‌آل امتحان."),
    C("„Geschichten kann jeder erzählen.“","«هر کسی می‌تواند قصه بگوید.»",18,"Abwertung der Selbstoffenbarung zerstört Vertrauen.","تحقیر خودافشایی اعتماد را نابود می‌کند."),
    C("Alles streichen und ihn umarmen.","همه‌چیز را حذف و او را بغل کن.",6,"Zu viel Nähe, Regelbruch, unprofessionell.","نزدیکی زیاد، نقض قانون و غیرحرفه‌ای.")]},
  {npcDe:"„Gut, hier ist mein Ausweis. Aber ich lege Einspruch ein.“",npcFa:"«باشد، این کارت من. ولی اعتراض می‌کنم.»",
   qDe:"Professioneller Abschluss?",qFa:"پایان حرفه‌ای؟",
   choices:[
    C("„Vielen Dank. Hier ist Ihr Beleg mit allen Daten für den Einspruch. Gute Fahrt und alles Gute für Ihre Tochter.“ + Dokumentation.","«ممنون. این رسید با همه اطلاعات برای اعتراض است. سفر خوب و برای دخترتان بهترین‌ها.» + ثبت گزارش.",-15,"Dank, Transparenz, guter Wunsch, Dokumentation.","تشکر، شفافیت، آرزوی خوب و ثبت."),
    C("„Einspruch bringt sowieso nichts.“","«اعتراض به هر حال فایده ندارد.»",12,"Entmutigung provoziert neuen Streit.","ناامیدکردن دعوای جدید می‌سازد."),
    C("Ausweis fotografieren und behalten.","از کارت عکس بگیر و نگه دار.",14,"Datenschutz: nur nötige Daten, keine privaten Kopien.","حریم داده: فقط داده لازم، بدون کپی خصوصی.")]},
 ],
 analysisDe:"Herr Weber: Jede Nachricht hat vier Seiten: Sachinhalt, Selbstoffenbarung, Beziehung, Appell (Schulz von Thun). Der Fahrgast sendet Appell und Selbstoffenbarung; wer nur Beziehung hört, streitet. Antwort auf Sachinhalt + Gefühl = Deeskalation.",
 analysisFa:"هر وبر: هر پیام چهار طرف دارد: محتوا، خودافشایی، رابطه و درخواست. مسافر درخواست و احساس می‌فرستد؛ اگر فقط رابطه بشنوی، دعوا می‌شود. جواب به محتوا و احساس یعنی آرام‌سازی.",
 examDe:"Modellantwort IHK: „Ich höre auf Sachinhalt und Selbstoffenbarung statt nur auf die Beziehungsebene. Ich bleibe ruhig, prüfe den defekten Automaten, erkläre die Fahrpreisnacherhebung und den Einspruch, übe keinen Zwang aus, ziehe bei Verweigerung die Bundespolizei hinzu und dokumentiere sachlich.“",
 examFa:"پاسخ مدل: شنیدن محتوا و احساس به‌جای فقط رابطه، آرامش، بررسی دستگاه خراب، توضیح جریمه و اعتراض، بدون اجبار، در صورت امتناع پلیس فدرال و ثبت منطقی."}
];
GLEVELS.push(
{id:"panik",img:"assets/stadium-crowd.webp",start:82,
 titleDe:"Level 4 · Massenpanik & Gruppenverhalten",titleFa:"مرحله ۴ · وحشت جمعی و رفتار گروه",
 npc:"Menge am Stadioneingang",npcFa:"جمعیت ورودی استادیوم",
 introDe:"Evakuierung: Rauch im Stadion, die Menge drängt zum Ausgang, Kinder weinen.",
 introFa:"تخلیه: دود در استادیوم، جمعیت به سمت خروجی فشار می‌آورد و بچه‌ها گریه می‌کنند. جمله کوتاه، مثبت و روشن.",
 rounds:[
  {npcDe:"„Feuer! Alle raus! Drückt doch!“ (Menge schiebt)",npcFa:"«آتش! همه بیرون! فشار بدهید!» (جمعیت هل می‌دهد)",
   qDe:"Erste Durchsage – wie?",qFa:"اولین اعلام چطور باشد؟",
   choices:[
    C("„Nicht drängeln! Keine Panik! Nicht laufen!“","«هل ندهید! وحشت نکنید! ندوید!»",14,"Negative Befehle: Das Gehirn hört „drängeln, Panik, laufen“.","دستور منفی: مغز «هل‌دادن، وحشت، دویدن» را می‌شنود."),
    C("Laut, ruhig, positiv und kurz: „Bitte gehen Sie langsam zum Ausgang B. Halten Sie Kinder an der Hand. Folgen Sie dem grünen Licht.“","بلند، آرام، مثبت و کوتاه: «لطفاً آرام به سمت خروجی B بروید. دست بچه‌ها را بگیرید. نور سبز را دنبال کنید.»",-18,"Positive, kurze Anweisungen geben Orientierung und senken Panik.","دستور مثبت و کوتاه جهت می‌دهد و وحشت را کم می‌کند."),
    C("Gar nichts sagen und selbst weglaufen.","هیچ نگو و خودت فرار کن.",24,"Führungslose Menge = Panik und Sturzgefahr.","جمعیت بدون رهبر یعنی وحشت و خطر افتادن.")]},
  {npcDe:"Ein Mann fällt hin, die Menge drückt weiter.",npcFa:"مردی زمین می‌افتد و جمعیت همچنان فشار می‌آورد.",
   qDe:"Stopp und Hilfe organisieren?",qFa:"توقف و سازماندهی کمک؟",
   choices:[
    C("„Stopp! Alle stehen bleiben! Zwei Personen helfen mir, den Mann aufzuheben. Rettungsgasse frei lassen!“ + 112 informieren.","«ایست! همه بایستند! دو نفر کمک کنند مرد را بلند کنیم. مسیر آمبولانس را باز نگه دارید!» + خبر ۱۱۲.",-17,"Klare Stopp-Ansage, konkrete Helfer benennen, Rettungsweg sichern.","اعلام توقف روشن، کمک‌کننده مشخص و مسیر نجات باز."),
    C("Über ihn hinwegsteigen lassen, Hauptsache der Strom läuft.","بگذار از روی او رد شوند تا جریان ادامه یابد.",22,"Lebensgefahr für den Gestürzten. Personenschutz geht vor.","خطر مرگ برای فرد افتاده؛ حفاظت جان اول است."),
    C("Nur Tickets weiter kontrollieren.","فقط کنترل بلیت را ادامه بده.",18,"Ticketkontrolle ist jetzt unwichtig. Leben vor Sachwerten und Regeln.","کنترل بلیت الان مهم نیست؛ جان قبل از مال و قانون اداری.")]},
  {npcDe:"„Mein Kind ist weg!“ (Mutter schreit)",npcFa:"«بچه‌ام گم شده!» (مادر فریاد می‌زند)",
   qDe:"Kinderschutz und Beruhigung?",qFa:"حفاظت کودک و آرام‌کردن؟",
   choices:[
    C("„Beruhigen Sie sich erst einmal!“ und weitergehen.","«اول آرام شوید!» و ادامه دادن.",14,"Befehl zum Beruhigen wirkt gegenteilig. Keine Hilfe angeboten.","دستور آرام‌شدن برعکس عمل می‌کند؛ کمکی پیشنهاد نشد."),
    C("Bei der Mutter bleiben, Beschreibung aufnehmen, Durchsage veranlassen, Kollegen und Polizei informieren: „Wir finden Ihr Kind. Wie heißt es und was trägt es?“","کنار مادر بمان، مشخصات بگیر، اعلام عمومی و خبر همکار و پلیس: «بچه‌تان را پیدا می‌کنیم. اسمش چیست و چه لباسی پوشیده؟»",-17,"Begleitung, konkrete Fragen, Suchsystem statt Panik.","همراهی، سؤال مشخص و سیستم جست‌وجو به‌جای وحشت."),
    C("Kind allein im Rauch suchen gehen und Posten verlassen.","تنها در دود دنبال بچه برو و پست را ترک کن.",12,"Eigenschutz und Postenpflicht verletzt; Suche koordiniert organisieren.","حفاظت خود و وظیفه پست نقض می‌شود؛ جست‌وجو باید هماهنگ باشد.")]},
  {npcDe:"Die Menge ist draußen, Rauch lichtet sich, Leute wollen zurück zu ihren Sachen.",npcFa:"جمعیت بیرون است، دود کم می‌شود و مردم می‌خواهند برای وسایل برگردند.",
   qDe:"Absperrung und Information?",qFa:"بستن مسیر و اطلاع‌رسانی؟",
   choices:[
    C("„Bitte bleiben Sie hier am Sammelplatz. Die Feuerwehr gibt das Gebäude frei, dann holen Sie Ihre Sachen. Ich informiere Sie alle fünf Minuten.“ + Dokumentation.","«لطفاً اینجا در محل تجمع بمانید. آتش‌نشانی ساختمان را آزاد می‌کند، بعد وسایل را برمی‌دارید. هر پنج دقیقه خبر می‌دهم.» + ثبت.",-15,"Sammelplatz, klare Zuständigkeit (Feuerwehr), regelmäßige Information verhindert Gerüchte.","محل تجمع، مسئول مشخص (آتش‌نشانی) و خبر منظم جلوی شایعه را می‌گیرد."),
    C("Alle zurücklassen, wird schon gut gehen.","همه را برگردان، حتماً خوب می‌شود.",20,"Nur Feuerwehr/Polizei geben frei. Rauch ist lebensgefährlich.","فقط آتش‌نشانی و پلیس اجازه برگشت می‌دهند؛ دود مرگبار است."),
    C("Keine Information geben, Leute werden schon warten.","خبر نده، مردم خودشان منتظر می‌مانند.",10,"Informationsvakuum erzeugt Gerüchte und neue Panik.","خلأ اطلاعات شایعه و وحشت جدید می‌سازد.")]},
 ],
 analysisDe:"Herr Weber: In der Masse sinkt die individuelle Kontrolle (Gruppenverhalten). Kurze, positive, wiederholte Anweisungen, Vorbilder schaffen („Sie in der roten Jacke, bitte helfen“), Rettungswege frei, Sammelplatz, Information gegen Gerüchte.",
 analysisFa:"هر وبر: در جمعیت کنترل فردی کم می‌شود. دستور کوتاه، مثبت و تکرارشونده، ساختن الگو («شما با کاپشن قرمز، لطفاً کمک کنید»)، مسیر نجات باز، محل تجمع و اطلاع‌رسانی علیه شایعه.",
 examDe:"Modellantwort IHK: „Ich gebe kurze, positive und laute Anweisungen, stoppe den Strom bei Gestürzten, sichere Rettungswege, alarmiere 112, betreue Angehörige, führe die Menge zum Sammelplatz, informiere regelmäßig und dokumentiere den Einsatz.“",
 examFa:"پاسخ مدل: دستور کوتاه، مثبت و بلند، توقف جریان هنگام افتادن فرد، مسیر نجات، هشدار ۱۱۲، مراقبت بستگان، هدایت به محل تجمع، خبر منظم و ثبت عملیات."},
{id:"kultur",img:"assets/accommodation-conflict.webp",start:66,
 titleDe:"Level 5 · Interkulturelle Kompetenz",titleFa:"مرحله ۵ · شایستگی بین‌فرهنگی",
 npc:"Bewohner, wenig Deutsch",npcFa:"ساکن با آلمانی کم",
 introDe:"In der Unterkunft versteht ein Bewohner die Hausordnung nicht und wird laut.",
 introFa:"در مرکز اقامت ساکنی قوانین خانه را نمی‌فهمد و صدایش بالا می‌رود. بدون پیش‌داوری، ساده و با احترام.",
 rounds:[
  {npcDe:"„Ich nix verstehen! Warum Zimmer zu?!“ (laut, gestikuliert)",npcFa:"«من نمی‌فهمم! چرا اتاق بسته است؟!» (بلند و با حرکت دست)",
   qDe:"Sprache vereinfachen?",qFa:"زبان را ساده کنی؟",
   choices:[
    C("Lauter und schneller Deutsch sprechen, damit er es versteht.","آلمانی بلندتر و سریع‌تر حرف بزن تا بفهمد.",14,"Lauter ist nicht verständlicher. Druck erhöht Spannung.","بلندتر یعنی قابل‌فهم‌تر نیست؛ فشار تنش را زیاد می‌کند."),
    C("Langsam, einfache Sätze, zeigen statt nur reden: „Das Zimmer ist ab 22 Uhr zu. Schauen Sie: Uhr, 22 Uhr, Tür zu. Morgen früh offen.“ + Piktogramm zeigen.","آرام، جمله ساده و نشان‌دادن: «اتاق از ساعت ۲۲ بسته است. ببینید: ساعت، ۲۲، در بسته. فردا صبح باز است.» + نشان‌دادن تصویر.",-17,"Einfache Sprache, Visualisierung und Wiederholung ohne Abwertung.","زبان ساده، تصویر و تکرار بدون تحقیر."),
    C("„In Deutschland spricht man Deutsch!“","«در آلمان آلمانی حرف می‌زنند!»",22,"Vorurteil und Abwertung. Verletzt Gleichbehandlung (AGG) und eskaliert.","پیش‌داوری و تحقیر؛ نقض رفتار برابر و انفجار تنش.")]},
  {npcDe:"Andere Bewohner lachen über seinen Akzent.",npcFa:"ساکنان دیگر به لهجه‌اش می‌خندند.",
   qDe:"Gruppe stoppen?",qFa:"گروه را متوقف کنی؟",
   choices:[
    C("Mitlachen, damit die Stimmung gut bleibt.","با آن‌ها بخند تا فضا خوب بماند.",18,"Mitlachen ist Ausgrenzung und zerstört Vertrauen.","خندیدن همراه گروه یعنی طردکردن و نابودی اعتماد."),
    C("Ruhig und klar: „Bitte nicht lachen. Hier wird niemand ausgelacht. Wir lösen das gemeinsam.“ + Person aus der Gruppe herausführen.","آرام و روشن: «لطفاً نخندید. اینجا هیچ‌کس مسخره نمی‌شود. با هم حلش می‌کنیم.» + دورکردن فرد از گروه.",-16,"Vorurteilsfreiheit aktiv schützen, Publikum entfernen.","بدون پیش‌داوری فعالانه محافظت کن و تماشاچی را دور کن."),
    C("Alle anschreien: „Ruhe jetzt, alle!“","سر همه فریاد: «ساکت، همه!»",12,"Schreien senkt keine Spannung und trifft auch Unbeteiligte.","فریاد تنش را کم نمی‌کند و به بی‌گناه هم می‌خورد.")]},
  {npcDe:"Er zeigt ein Handyfoto: Seine Familie ist im anderen Gebäude.",npcFa:"عکس گوشی را نشان می‌دهد: خانواده‌اش در ساختمان دیگر است.",
   qDe:"Bedürfnis erkennen?",qFa:"نیاز واقعی را تشخیص بدهی؟",
   choices:[
    C("„Sie möchten zu Ihrer Familie. Ich rufe die Sozialbetreuung an, sie hilft Ihnen mit der Anmeldung. Bitte warten Sie hier bei mir.“","«می‌خواهید پیش خانواده‌تان بروید. به مددکار اجتماعی زنگ می‌زنم تا برای ثبت کمک کند. لطفاً اینجا کنار من منتظر بمانید.»",-17,"Selbstoffenbarung gehört: Familie statt Regelbruch. Zuständige Hilfe einbinden.","احساس واقعی شنیده شد: خانواده، نه قانون‌شکنی؛ کمک مسئول را وارد کن."),
    C("„Familie ist nicht mein Problem.“","«خانواده مشکل من نیست.»",16,"Abweisung des eigentlichen Bedürfnisses eskaliert.","رد نیاز واقعی تنش را منفجر می‌کند."),
    C("Ihn ohne Anmeldung ins andere Gebäude lassen.","بدون ثبت او را به ساختمان دیگر بفرست.",10,"Regel und Sicherheit umgangen; Anmeldung schützt auch ihn.","قانون و امنیت دور زده شد؛ ثبت از خود او هم محافظت می‌کند.")]},
  {npcDe:"Sozialbetreuung kommt, er nickt und wird ruhiger.",npcFa:"مددکار می‌آید، او سر تکان می‌دهد و آرام می‌شود.",
   qDe:"Übergabe und Abschluss?",qFa:"تحویل و پایان؟",
   choices:[
    C("Sachlich übergeben, Dolmetscher/Sprachhilfe für die Hausordnung vorschlagen, Vorfall neutral dokumentieren – ohne Herkunft oder Religion zu vermerken.","تحویل منطقی، پیشنهاد مترجم برای قوانین خانه و ثبت خنثی حادثه، بدون نوشتن ملیت یا دین.",-15,"Neutrale Dokumentation, keine Diskriminierung, nachhaltige Hilfe.","ثبت خنثی، بدون تبعیض و کمک پایدار."),
    C("Im Bericht schreiben: „Typisch für diese Leute.“","در گزارش بنویس: «معمول این آدم‌هاست.»",20,"Vorurteil im Bericht ist Diskriminierung und in der Prüfung ein schwerer Fehler.","پیش‌داوری در گزارش تبعیض و در امتحان خطای سنگین است."),
    C("Nichts dokumentieren, war ja nichts.","هیچ ثبت نکن، چیزی نبود.",8,"Ohne Dokumentation keine Nachverfolgung und kein Schutz für dich.","بدون ثبت، پیگیری و حفاظت از خودت نیست.")]},
 ],
 analysisDe:"Herr Weber: Interkulturelle Kompetenz = Vorurteilsfreiheit, einfache Sprache, Visualisierung, Dolmetscher, Gleichbehandlung nach AGG. Lautstärke und Gestik sind oft kulturell oder Angst – nicht automatisch Aggression. Erst verstehen, dann urteilen.",
 analysisFa:"هر وبر: شایستگی بین‌فرهنگی یعنی بدون پیش‌داوری، زبان ساده، تصویر، مترجم و رفتار برابر. صدای بلند و حرکت دست اغلب فرهنگی یا از ترس است، نه همیشه پرخاشگری. اول بفهم، بعد قضاوت کن.",
 examDe:"Modellantwort IHK: „Ich spreche langsam in einfachen Sätzen, visualisiere die Regel, schütze die Person vor Ausgrenzung, erkenne das eigentliche Bedürfnis, binde Sozialbetreuung und Dolmetscher ein, behandle alle gleich und dokumentiere neutral ohne Vorurteile.“",
 examFa:"پاسخ مدل: آرام و ساده حرف بزن، قانون را تصویری نشان بده، فرد را از طرد محافظت کن، نیاز واقعی را بشناس، مددکار و مترجم را وارد کن، با همه برابر رفتار کن و خنثی و بدون پیش‌داوری ثبت کن."}
);


GLEVELS.push(
{id:"marcus",img:"assets/theft.webp",start:76,
 titleDe:"Level 6 · Marcus Becker – Diebstahl",titleFa:"مرحله ۶ · مارکوس بکر – سرقت",
 npc:"Marcus Becker, ruhiger Ladendieb",npcFa:"مارکوس بکر، دزد خونسرد فروشگاه",
 introDe:"Kamera: Marcus versteckt teure Kopfhörer im Mantel und passiert ohne Zahlung die Kasse.",
 introFa:"دوربین نشان می‌دهد مارکوس هدفون گران را در کتش پنهان کرده و بدون پرداخت از صندوق رد شده است. جرم، اقدام قانونی و TOP را درست تشخیص بده.",
 rounds:[
  {npcDe:"„Ich wollte nur draußen die Farbe im Tageslicht sehen. Ich komme gleich zurück!“",npcFa:"«فقط می‌خواستم بیرون رنگش را در نور روز ببینم؛ الان برمی‌گردم!»",
   qDe:"Ansprechen und Straftat einordnen?",qFa:"چطور خطابش کنی و جرم را تشخیص بدهی؟",
   choices:[
    C("Laut rufen: „Dieb! Alle herkommen und festhalten!“","با صدای بلند: «دزد! همه بیایید نگهش دارید!»",20,"Öffentliche Bloßstellung eskaliert und gefährdet Personen. Ruhig ansprechen, Zeugen sichern.","تحقیر عمومی تنش و خطر می‌سازد؛ آرام خطاب کن و شاهد نگه دار."),
    C("Abstand halten, mich vorstellen und sachlich ansprechen: „Guten Tag, Sicherheitsdienst. Ich habe beobachtet, dass Sie Kopfhörer ohne Zahlung mitgenommen haben. Bitte kommen Sie mit ins Büro, wir klären das.“ Verdacht: Diebstahl §242 StGB.","فاصله بگیر، خودم را معرفی و منطقی صحبت کنم: «سلام، نگهبانی. دیدم هدفون را بدون پرداخت برداشتید؛ لطفاً به دفتر بیایید تا روشن کنیم.» ظن سرقت §242.",-18,"Ruhige Ansprache, konkrete Beobachtung, keine Vorverurteilung vor Publikum. §242: fremde bewegliche Sache, Wegnahme, Zueignungsabsicht.","خطاب آرام و مشاهده مشخص، بدون محکوم‌کردن جلوی جمع. §242: مال منقول دیگری، برداشتن و قصد تملک."),
    C("Ihn gehen lassen, weil er freundlich wirkt.","رهایش کن چون مؤدب به نظر می‌رسد.",14,"Freundliches Auftreten löscht den Tatverdacht nicht. Beobachtung und Video sichern.","مؤدب‌بودن ظن جرم را پاک نمی‌کند؛ مشاهده و فیلم را حفظ کن.")]},
  {npcDe:"„Sie dürfen mich nicht anfassen oder durchsuchen. Ich zeige Sie an!“",npcFa:"«حق نداری به من دست بزنی یا تفتیشم کنی؛ شکایت می‌کنم!»",
   qDe:"Grenzen des Sicherheitsdienstes?",qFa:"مرز اختیارات نگهبان چیست؟",
   choices:[
    C("Mantel öffnen und Taschen selbst durchsuchen.","کت را باز و جیب‌ها را خودت تفتیش کن.",24,"Keine körperliche Durchsuchung durch den Sicherheitsdienst. Das ist Aufgabe der Polizei; Zwang kann strafbar sein.","نگهبان تفتیش بدنی نمی‌کند؛ این کار پلیس است و اجبار می‌تواند جرم باشد."),
    C("„Ich durchsuche Sie nicht. Bitte bleiben Sie hier, ich rufe die Polizei. Die Ware geben Sie bitte freiwillig heraus oder die Polizei klärt es.“ Kollegen als Zeugen hinzuziehen.","«تفتیش نمی‌کنم. لطفاً اینجا بمانید، پلیس را صدا می‌زنم. کالا را داوطلبانه بدهید یا پلیس روشن می‌کند.» همکار را شاهد بیاور.",-17,"Grenze respektieren, Zeugen, Polizei. Besitzwehr §859 BGB schützt den Besitz, erlaubt aber keine beliebige Gewalt.","مرز را رعایت کن، شاهد و پلیس؛ دفاع از تصرف §859 هر خشونتی را اجازه نمی‌دهد."),
    C("Handy als Pfand abnehmen, bis er zahlt.","گوشی را گرو بگیر تا پول بدهد.",22,"Kein Pfandrecht an fremden Sachen; Nötigung §240 StGB droht.","حق گروگرفتن مال دیگری نداری؛ خطر اجبار §240 هست.")]},
  {npcDe:"Er versucht, sich loszureißen und zum Ausgang zu laufen. Seine Identität ist unbekannt.",npcFa:"تلاش می‌کند خودش را رها کند و به سمت خروجی بدود؛ هویتش معلوم نیست.",
   qDe:"Vorläufige Festnahme zulässig?",qFa:"بازداشت موقت مجاز است؟",
   choices:[
    C("Verhältnismäßig festhalten, Polizei 110 rufen und unverzüglich übergeben: frische Tat, Identität unbekannt und Fluchtgefahr nach §127 Abs. 1 StPO.","متناسب نگه دار، ۱۱۰ را صدا بزن و فوراً تحویل بده: جرم تازه، هویت نامعلوم و خطر فرار طبق §127 StPO.",-18,"§127 Abs. 1 StPO nur bei frischer Tat und unbekannter Identität oder Fluchtverdacht; verhältnismäßig und Polizei sofort.","§127 فقط جرم تازه و هویت نامعلوم یا ظن فرار؛ متناسب و پلیس فوراً."),
    C("Ihn mit dem Schlagstock niederschlagen.","با باتوم او را زمین بزن.",26,"Völlig unverhältnismäßig und gefährlich; strafrechtliche Folgen für dich.","کاملاً نامتناسب و خطرناک؛ پیامد کیفری برای خودت دارد."),
    C("Nur hinterherrufen und keine Beschreibung notieren.","فقط فریاد بزن و مشخصات را ثبت نکن.",12,"Eigenschutz ist richtig, aber Beschreibung, Richtung und Video müssen gesichert werden.","حفاظت خود درست است، اما مشخصات، مسیر و فیلم باید حفظ شود.")]},
  {npcDe:"Polizei ist da. Der Marktleiter fragt: „Was ändern wir, damit das nicht wieder passiert?“",npcFa:"پلیس آمده و مدیر فروشگاه می‌پرسد: «چه چیزی را تغییر دهیم تا تکرار نشود؟»",
   qDe:"Prävention nach TOP und Abschluss?",qFa:"پیشگیری TOP و پایان کار؟",
   choices:[
    C("Video und Bericht an Polizei übergeben. TOP: Warensicherung und Kameraabdeckung verbessern (technisch), tote Winkel und Kassenkontrolle organisieren, Verkaufspersonal schulen (personenbezogen).","فیلم و گزارش را به پلیس بده. TOP: تگ ضدسرقت و پوشش دوربین، سازماندهی نقاط کور و کنترل صندوق، آموزش کارکنان.",-16,"Beweise sichern, dokumentieren und Prävention nach TOP: technisch, organisatorisch, personenbezogen.","مدرک و گزارش، سپس پیشگیری TOP: فنی، سازمانی و انسانی."),
    C("Video löschen, weil die Sache erledigt ist.","فیلم را حذف کن چون موضوع تمام شده.",18,"Beweismittel dürfen nicht gelöscht werden; Polizei entscheidet.","مدرک نباید حذف شود؛ پلیس تصمیم می‌گیرد."),
    C("Marcus' Foto öffentlich an die Tür hängen.","عکس مارکوس را عمومی روی در بچسبان.",20,"Persönlichkeitsrecht und Datenschutz verletzt; keine öffentliche Bloßstellung.","نقض حق شخصیت و حریم داده؛ تحقیر عمومی ممنوع.")]},
 ],
 analysisDe:"Herr Weber: Marcus bleibt ruhig und testet deine Grenzen. Entscheidend sind Beobachtung, ruhige Ansprache, keine Durchsuchung, Zeugen, Polizei und Beweissicherung. §242 StGB, Besitzwehr §859 BGB und §127 Abs. 1 StPO nur unter seinen engen Voraussetzungen.",
 analysisFa:"هر وبر: مارکوس آرام است و مرزهایت را آزمایش می‌کند. مشاهده، خطاب آرام، بدون تفتیش، شاهد، پلیس و حفظ مدرک مهم است. §242، دفاع از تصرف §859 و §127 فقط با شرایط محدود خودش.",
 examDe:"Modellantwort IHK: „Ich spreche Marcus ruhig mit Abstand an und nenne meine konkrete Beobachtung. Der Verdacht ist Diebstahl nach §242 StGB. Ich durchsuche ihn nicht, ziehe Zeugen hinzu und rufe die Polizei. Bei frischer Tat, unbekannter Identität und Fluchtgefahr halte ich ihn verhältnismäßig nach §127 Abs. 1 StPO fest und übergebe ihn unverzüglich. Ich sichere Video und Bericht. Prävention nach TOP: Warensicherung/Kameras, Kontrolle toter Winkel und Schulung des Personals.“",
 examFa:"پاسخ مدل: خطاب آرام با فاصله و مشاهده مشخص؛ ظن سرقت §242؛ بدون تفتیش، شاهد و پلیس؛ در جرم تازه، هویت نامعلوم و خطر فرار بازداشت متناسب §127 و تحویل فوری؛ حفظ فیلم و گزارش؛ پیشگیری TOP با تگ و دوربین، کنترل نقاط کور و آموزش کارکنان."},
{id:"kevin",img:"assets/disco-door.webp",start:84,
 titleDe:"Level 7 · Kevin Schulz – Alkohol & Hausrecht",titleFa:"مرحله ۷ · کوین شولتس – الکل و حق صاحب‌خانه",
 npc:"Kevin Schulz, betrunken und aggressiv",npcFa:"کوین شولتس، مست و پرخاشگر",
 introDe:"Kevin hat kein Ticket, kommt dir sehr nah und beleidigt dich an der Tür.",
 introFa:"کوین بلیت ندارد، خیلی نزدیک می‌شود و در ورودی توهین می‌کند. فاصله، آرام‌سازی، Hausrecht و مرز Notwehr را نشان بده.",
 rounds:[
  {npcDe:"„Du bist nur ein einfacher Wachmann, ein Niemand! Fass mich an und ich zeige dich an!“",npcFa:"«تو فقط یک نگهبان ساده‌ای، هیچ‌کاره‌ای! دستم بزنی شکایت می‌کنم!»",
   qDe:"Abstand, Ton und Ich-Botschaft?",qFa:"فاصله، لحن و پیام «من»؟",
   choices:[
    C("Gesicht an Gesicht: „Pass auf, sonst fliegst du raus!“","صورت‌به‌صورت: «مواظب باش وگرنه بیرونت می‌اندازم!»",22,"Du-Botschaft, Drohung und keine Distanz: Eskalation und Angriffsgefahr.","پیام «تو»، تهدید و نبود فاصله یعنی انفجار و خطر حمله."),
    C("1,5–2 m Abstand, seitlich, offene Hände, ruhig: „Ich höre, dass Sie wütend sind. Ich möchte das ohne Streit klären. Ohne Ticket kann ich Sie nicht hineinlassen.“","فاصله ۱٫۵ تا ۲ متر، نیم‌رخ، دست باز و آرام: «می‌شنوم عصبانی هستید؛ می‌خواهم بدون دعوا حل کنم. بدون بلیت نمی‌توانم راهتان بدهم.»",-18,"Sicherheitsabstand, Ich-Botschaft und klare Regel statt Machtkampf.","فاصله ایمن، پیام «من» و قانون روشن به‌جای جنگ قدرت."),
    C("Ihn sofort am Kragen packen und wegziehen.","یقه‌اش را بگیر و بکش.",26,"Körperkontakt ohne gegenwärtigen Angriff ist unverhältnismäßig und provoziert Gewalt.","تماس بدنی بدون حمله فعلی نامتناسب و تحریک‌کننده است.")]},
  {npcDe:"„Ich gehe nicht! Ich bleibe genau hier stehen!“ (Publikum sammelt sich)",npcFa:"«نمی‌روم! دقیقاً همین‌جا می‌ایستم!» (جمعیت جمع می‌شود)",
   qDe:"Hausrecht und Publikum?",qFa:"حق صاحب‌خانه و تماشاچی؟",
   choices:[
    C("Vor Publikum laut über seine Beleidigungen diskutieren.","جلوی جمعیت با صدای بلند درباره توهین‌هایش بحث کن.",16,"Publikum verstärkt Scham und Aggression; Diskussion über Beleidigungen eskaliert.","تماشاچی شرم و پرخاشگری را زیاد می‌کند؛ بحث توهین تنش می‌سازد."),
    C("Publikum freundlich weiterleiten, Zeugen sichern und klar sagen: „Ich übe hier das Hausrecht aus. Bitte verlassen Sie den Eingangsbereich. Wenn Sie bleiben, rufe ich die Polizei.“","جمعیت را مؤدبانه هدایت کن، شاهد نگه دار و روشن بگو: «اینجا حق صاحب‌خانه را اجرا می‌کنم؛ لطفاً ورودی را ترک کنید. اگر بمانید پلیس را صدا می‌زنم.»",-17,"Als Besitzdiener §§855, 859 BGB das Hausrecht ausüben, Zeugen sichern, Polizei ankündigen.","به‌عنوان نماینده تصرف §§855 و 859 حق صاحب‌خانه را اجرا کن، شاهد و اعلام پلیس."),
    C("Ihn hineinlassen, damit Ruhe ist.","راه بده تا آرام شود.",12,"Kurz Ruhe, aber Zutrittsregel und Hausrecht verletzt; andere Gäste gefährdet.","آرامش کوتاه، ولی قانون ورود و امنیت مهمانان نقض می‌شود.")]},
  {npcDe:"Er beleidigt weiter und weigert sich trotz Aufforderung zu gehen.",npcFa:"به توهین ادامه می‌دهد و با وجود اخطار از رفتن خودداری می‌کند.",
   qDe:"Straftaten und nächste Maßnahme?",qFa:"جرم‌ها و اقدام بعدی؟",
   choices:[
    C("Beleidigung zurückgeben und Hausverbot ohne Zeugen aussprechen.","توهین را برگردان و بدون شاهد ممنوعیت ورود بده.",20,"Gegenbeleidigung kann §185 StGB sein; Hausverbot braucht Zeugen und Dokumentation.","توهین متقابل می‌تواند §185 باشد؛ ممنوعیت ورود شاهد و ثبت می‌خواهد."),
    C("Ruhig bleiben, Hausverbot vor Zeugen aussprechen, Polizei rufen und dokumentieren. Mögliche Straftaten: Beleidigung §185 StGB und bei Verbleib trotz Aufforderung Hausfriedensbruch §123 StGB.","آرام بمان، جلوی شاهد ممنوعیت ورود بده، پلیس و ثبت کن. جرم‌های ممکن: توهین §185 و ماندن پس از اخطار، ورود غیرمجاز §123.",-17,"Nicht persönlich nehmen; rechtliche Einordnung und Polizei statt Selbstjustiz.","شخصی نگیر؛ تشخیص حقوقی و پلیس به‌جای انتقام شخصی."),
    C("Sein Handy wegnehmen, damit er nicht filmt.","گوشی‌اش را بگیر تا فیلم نگیرد.",22,"Kein Recht zur Wegnahme; Nötigung oder Diebstahlvorwurf droht.","حق گرفتن گوشی نداری؛ خطر اجبار یا اتهام سرقت هست.")]},
  {npcDe:"Kevin hebt plötzlich die Faust und schlägt in deine Richtung.",npcFa:"کوین ناگهان مشت بلند می‌کند و به سمت تو ضربه می‌زند.",
   qDe:"Notwehr und Prävention?",qFa:"دفاع مشروع و پیشگیری؟",
   choices:[
    C("Angriff abwehren, Abstand schaffen, Kollegen und Polizei rufen; nur die erforderliche Abwehr nach §32 StGB. Danach TOP: Ticketkontrolle außen, zwei Kräfte am Engpass, Deeskalationstraining.","حمله را دفع کن، فاصله بگیر، همکار و پلیس؛ فقط دفاع لازم طبق §32. بعد TOP: کنترل بلیت بیرون، دو نیرو در گلوگاه و آموزش آرام‌سازی.",-18,"Notwehr §32 nur gegen gegenwärtigen rechtswidrigen Angriff und verhältnismäßig; danach Hilfe, Dokumentation und TOP.","دفاع §32 فقط علیه حمله فعلی غیرقانونی و متناسب؛ بعد کمک، ثبت و TOP."),
    C("Nach dem Angriff weiter schlagen, damit er eine Lektion lernt.","بعد از حمله ادامه بده تا درس بگیرد.",26,"Rache ist keine Notwehr. Nach Ende des Angriffs endet das Notwehrrecht.","انتقام دفاع مشروع نیست؛ با پایان حمله حق دفاع تمام می‌شود."),
    C("Allein hinter ihm herlaufen und den Eingang unbesetzt lassen.","تنها دنبالش بدو و ورودی را خالی بگذار.",14,"Eigenschutz und Postenpflicht verletzt; Hilfe organisieren statt Verfolgung.","حفاظت خود و وظیفه پست نقض می‌شود؛ کمک سازمان بده، نه تعقیب.")]},
 ],
 analysisDe:"Herr Weber: Kevin sucht Publikum und einen Machtkampf. Abstand, kurze Sätze, Ich-Botschaften, Hausrecht vor Zeugen und Polizei senken die Spannung. §185 und §123 StGB einordnen, §32 StGB nur bei gegenwärtigem Angriff.",
 analysisFa:"هر وبر: کوین تماشاچی و جنگ قدرت می‌خواهد. فاصله، جمله کوتاه، پیام «من»، حق صاحب‌خانه جلوی شاهد و پلیس تنش را کم می‌کند. §185 و §123 را تشخیص بده و §32 فقط هنگام حمله فعلی است.",
 examDe:"Modellantwort IHK: „Ich halte Sicherheitsabstand, stehe seitlich, spreche ruhig und nutze Ich-Botschaften. Als Besitzdiener übe ich das Hausrecht aus, fordere Kevin vor Zeugen zum Gehen auf und spreche ein Hausverbot aus. Beleidigungen ordne ich als §185 StGB ein; bleibt er trotz Aufforderung, kommt §123 StGB in Betracht. Ich rufe die Polizei und dokumentiere. Nur bei einem gegenwärtigen Angriff wehre ich mich verhältnismäßig nach §32 StGB. Prävention nach TOP: äußere Ticketkontrolle, zwei Kräfte am Engpass und Deeskalationstraining.“",
 examFa:"پاسخ مدل: فاصله ایمن، نیم‌رخ، آرام و پیام «من»؛ اجرای حق صاحب‌خانه جلوی شاهد و ممنوعیت ورود؛ توهین §185 و ماندن پس از اخطار §123؛ پلیس و ثبت؛ دفاع متناسب §32 فقط هنگام حمله فعلی؛ پیشگیری TOP با کنترل بیرونی، دو نیرو و آموزش آرام‌سازی."},
{id:"timo",img:"assets/colleague-group.webp",start:70,
 titleDe:"Level 8 · Timo Wagner – Arbeitsunfall",titleFa:"مرحله ۸ · تیمو واگنر – حادثه کار",
 npc:"Timo Wagner, verletzter Kollege",npcFa:"تیمو واگنر، همکار آسیب‌دیده",
 introDe:"Timo springt ohne S3-Schuhe über nasse Paletten, rutscht aus und bricht sich den Knöchel. Er ist fünf Tage arbeitsunfähig.",
 introFa:"تیمو بدون کفش ایمنی S3 از روی پالت خیس می‌پرد، لیز می‌خورد و مچش می‌شکند؛ پنج روز ناتوان از کار است. اول کمک، بعد تشخیص و گزارش.",
 rounds:[
  {npcDe:"„Aua! Mein Knöchel! Ruf niemanden, ich stehe gleich wieder auf!“",npcFa:"«آخ! مچم! به کسی زنگ نزن، الان بلند می‌شوم!»",
   qDe:"Erste Hilfe und Eigenschutz?",qFa:"کمک اولیه و حفاظت خود؟",
   choices:[
    C("Ihn hochziehen und weiterlaufen lassen.","بلندش کن و بگذار ادامه دهد.",22,"Bei Verdacht auf Bruch nicht belasten; Schaden kann größer werden.","در ظن شکستگی وزن نینداز؛ آسیب بیشتر می‌شود."),
    C("Gefahrenstelle sichern, Timo beruhigen, Bein ruhigstellen, Ersthelfer holen und bei starkem Schmerz/Fehlstellung 112 rufen. Nicht allein lassen.","محل خطر را ایمن کن، تیمو را آرام و پا را ثابت کن، امدادگر بیاور و در درد شدید یا تغییر شکل ۱۱۲ بزن؛ تنهایش نگذار.",-18,"Personenschutz und Erste Hilfe zuerst; Notruf mit 5 W-Fragen.","اول حفاظت فرد و کمک اولیه؛ تماس اضطراری با پنج سؤال."),
    C("Erst Fotos für den Bericht machen, Hilfe später.","اول برای گزارش عکس بگیر، کمک بعداً.",18,"Dokumentation ist wichtig, aber Hilfe geht immer vor.","ثبت مهم است، اما کمک همیشه اول است.")]},
  {npcDe:"„Morgens bin ich auf dem Weg noch Kaffee holen abgebogen. Und jetzt war es eine Abkürzung über die Paletten.“",npcFa:"«صبح در مسیر برای قهوه منحرف شدم و الان هم میان‌بُر از روی پالت‌ها بود.»",
   qDe:"Arbeitsunfall oder Wegeunfall?",qFa:"حادثه کار یا حادثه مسیر؟",
   choices:[
    C("Alles ist automatisch ein Wegeunfall, auch der private Kaffeeabstecher.","همه‌چیز خودکار حادثه مسیر است، حتی انحراف خصوصی قهوه.",14,"Private Unterbrechungen können den Versicherungsschutz auf dem Weg unterbrechen; Unfallversicherung entscheidet.","انحراف خصوصی می‌تواند پوشش مسیر را قطع کند؛ بیمه حادثه تصمیم می‌گیرد."),
    C("Der Sturz bei der dienstlichen Patrouille ist ein Arbeitsunfall nach §8 Abs. 1 SGB VII. Der private Kaffeeabstecher am Morgen wäre gesondert als möglicher Wegeunfall nach §8 Abs. 2 SGB VII zu prüfen; die Unfallversicherung entscheidet.","سقوط هنگام گشت کاری حادثه کار §8 بند۱ SGB VII است. انحراف قهوه صبح جداگانه به‌عنوان حادثه مسیر احتمالی §8 بند۲ بررسی می‌شود؛ بیمه تصمیم می‌گیرد.",-17,"Sauber trennen: versicherte Tätigkeit im Betrieb und Weg mit privater Unterbrechung.","جدا کن: فعالیت بیمه‌شده در محل کار و مسیر با انحراف خصوصی."),
    C("Weil er keine PSA trug, ist es auf keinen Fall ein Arbeitsunfall.","چون تجهیزات ایمنی نداشت، اصلاً حادثه کار نیست.",16,"Fehlende PSA kann Pflichtverletzung sein, beseitigt aber nicht automatisch den Unfallversicherungsschutz.","نبود تجهیزات تخلف است، اما خودکار پوشش بیمه حادثه را حذف نمی‌کند.")]},
  {npcDe:"Der Schichtleiter fragt: „Fünf Tage krank – was müssen wir melden und eintragen?“",npcFa:"سرپرست می‌پرسد: «پنج روز بیماری؛ چه چیزی را باید گزارش و ثبت کنیم؟»",
   qDe:"Verbandbuch, Unfallanzeige, Zuständige?",qFa:"دفتر پانسمان، گزارش حادثه و مسئولان؟",
   choices:[
    C("Nichts melden, damit es keine Probleme gibt.","هیچ گزارش نده تا مشکل نشود.",24,"Verschweigen verletzt Pflichten und gefährdet Leistungen und Prävention.","پنهان‌کردن نقض وظیفه و خطر برای مزایا و پیشگیری است."),
    C("Erste Hilfe ins Verbandbuch eintragen, Schichtleiter und Sicherheitsbeauftragten (§22 SGB VII) informieren. Bei mehr als drei Kalendertagen Arbeitsunfähigkeit Unfallanzeige nach §193 SGB VII an Unfallversicherung und zuständige Stelle.","کمک اولیه را در دفتر پانسمان ثبت کن، سرپرست و مسئول ایمنی §22 را خبر کن. در ناتوانی بیش از سه روز تقویمی، گزارش حادثه §193 به بیمه و مرجع مسئول.",-18,"Verbandbuch, Information und Unfallanzeige bei über drei Tagen Arbeitsunfähigkeit.","دفتر پانسمان، اطلاع‌رسانی و گزارش حادثه در بیش از سه روز ناتوانی."),
    C("Nur Timo privat eine Nachricht schreiben.","فقط خصوصی به تیمو پیام بده.",12,"Keine offizielle Dokumentation und keine Unfallanzeige.","ثبت رسمی و گزارش حادثه انجام نمی‌شود.")]},
  {npcDe:"„Ich hatte es eilig. PSA und feste Wege sind doch nur Bürokratie.“",npcFa:"«عجله داشتم؛ تجهیزات ایمنی و مسیر ثابت فقط کاغذبازی است.»",
   qDe:"Pflichten und Prävention nach TOP?",qFa:"وظیفه‌ها و پیشگیری TOP؟",
   choices:[
    C("Ruhig erklären: PSA und Anweisungen sind Pflicht nach DGUV Vorschrift 1 und 23. TOP: rutschfeste Wege und Licht, feste Patrouillenroute und Kontrolle, Unterweisung zu PSA und Abkürzungsverbot.","آرام توضیح بده: تجهیزات و دستورها طبق DGUV 1 و 23 وظیفه‌اند. TOP: مسیر ضدلغزش و نور، مسیر ثابت گشت و کنترل، آموزش تجهیزات و ممنوعیت میان‌بُر.",-17,"Nicht beschuldigen, sondern Pflichten erklären und Ursachen nach TOP beseitigen.","سرزنش نکن؛ وظیفه را توضیح بده و علت‌ها را با TOP حذف کن."),
    C("Vor allen sagen: „Selbst schuld, Timo!“","جلوی همه بگو: «تقصیر خودت است تیمو!»",18,"Bloßstellung verhindert Lernen und Meldungen künftiger Unfälle.","تحقیر جلوی یادگیری و گزارش حوادث آینده را می‌گیرد."),
    C("Paletten einfach dort lassen, war ja Timos Fehler.","پالت‌ها را همان‌جا بگذار، خطای تیمو بود.",16,"Gefährdung bleibt für andere; technische und organisatorische Maßnahmen fehlen.","خطر برای دیگران می‌ماند؛ اقدام فنی و سازمانی نیست.")]},
 ],
 analysisDe:"Herr Weber: Bei Timo zählt zuerst Erste Hilfe, dann saubere Einordnung. Arbeitsunfall §8 Abs. 1 SGB VII, Wegeunfall §8 Abs. 2 nur auf versichertem Weg, Unfallanzeige §193 bei über drei Tagen, Verbandbuch, Sicherheitsbeauftragter §22 und Prävention nach TOP.",
 analysisFa:"هر وبر: برای تیمو اول کمک اولیه، بعد تشخیص دقیق. حادثه کار §8 بند۱، حادثه مسیر §8 بند۲ فقط در مسیر بیمه‌شده، گزارش §193 در بیش از سه روز، دفتر پانسمان، مسئول ایمنی §22 و پیشگیری TOP.",
 examDe:"Modellantwort IHK: „Ich sichere die Gefahrenstelle, leiste Erste Hilfe, stelle das Bein ruhig und rufe bei Bedarf 112. Der Sturz während der Patrouille ist ein Arbeitsunfall nach §8 Abs. 1 SGB VII; ein privater Kaffeeabstecher wäre gesondert unter §8 Abs. 2 SGB VII zu prüfen. Ich trage die Hilfe ins Verbandbuch ein, informiere Schichtleiter und Sicherheitsbeauftragten nach §22 SGB VII und veranlasse bei fünf Tagen Arbeitsunfähigkeit die Unfallanzeige nach §193 SGB VII. Prävention nach TOP: rutschfeste, beleuchtete Wege, feste Patrouillenroute und Unterweisung zu PSA nach DGUV Vorschrift 1 und 23.“",
 examFa:"پاسخ مدل: ایمن‌سازی محل، کمک اولیه، ثابت‌کردن پا و در صورت نیاز ۱۱۲؛ سقوط هنگام گشت حادثه کار §8 بند۱ و انحراف قهوه بررسی جداگانه §8 بند۲؛ دفتر پانسمان، سرپرست و مسئول ایمنی §22 و گزارش §193 برای پنج روز؛ پیشگیری TOP با مسیر ضدلغزش و روشن، مسیر ثابت و آموزش تجهیزات طبق DGUV 1 و 23."},
{id:"lena",img:"assets/forced-entry.webp",start:78,
 titleDe:"Level 9 · Lena Meyer – Sachbeschädigung",titleFa:"مرحله ۹ · لنا مایر – تخریب اموال",
 npc:"Lena Meyer, Graffiti-Sprayerin",npcFa:"لنا مایر، گرافیتی‌کار",
 introDe:"03:00 Uhr: Lena sprüht Graffiti an die Glaswand, lässt Spraydosen und Rucksack fallen und flieht über den Zaun.",
 introFa:"ساعت ۳ بامداد لنا روی دیوار شیشه‌ای گرافیتی می‌کشد، اسپری و کوله را رها می‌کند و از نرده فرار می‌کند. حفاظت خود و صحنه جرم مهم است.",
 rounds:[
  {npcDe:"(Lena sieht deine Taschenlampe und klettert über den Zaun.)",npcFa:"(لنا نور چراغ‌قوه را می‌بیند و از نرده بالا می‌رود.)",
   qDe:"Verfolgung oder Eigenschutz?",qFa:"تعقیب یا حفاظت خود؟",
   choices:[
    C("Über den Zaun hinterherklettern und sie allein verfolgen.","از نرده دنبالش برو و تنها تعقیب کن.",24,"Gefährliche Verfolgung außerhalb des Schutzbereichs verletzt den Eigenschutz.","تعقیب خطرناک بیرون محدوده حفاظت، حفاظت خود را نقض می‌کند."),
    C("Nicht gefährlich verfolgen. Aus sicherer Entfernung beobachten, Personenbeschreibung, Fluchtrichtung und Uhrzeit notieren, Kollegen und Polizei 110 informieren.","تعقیب خطرناک نکن. از فاصله امن مشاهده کن، مشخصات، مسیر فرار و ساعت را ثبت و همکار و پلیس ۱۱۰ را خبر کن.",-18,"Eigenschutz zuerst; gute Beschreibung und Alarmierung sind prüfungsrelevant.","اول حفاظت خود؛ مشخصات خوب و هشدار در امتحان مهم است."),
    C("Gar nichts tun, sie ist ja weg.","هیچ کاری نکن، او رفته است.",14,"Straftat, Spuren und Bericht bleiben trotzdem wichtig.","جرم، آثار و گزارش همچنان مهم‌اند.")]},
  {npcDe:"Spraydosen und Rucksack liegen am Boden. Ein Kollege will alles einsammeln.",npcFa:"اسپری‌ها و کوله روی زمین‌اند و همکار می‌خواهد همه را جمع کند.",
   qDe:"Spurensicherung?",qFa:"حفظ آثار جرم؟",
   choices:[
    C("Alles anfassen, öffnen und in den Rucksack schauen.","همه را دست بزن، باز کن و داخل کوله را ببین.",22,"Fingerabdrücke und Spuren werden zerstört; private Sachen nicht durchsuchen.","اثر انگشت و آثار نابود می‌شود؛ وسایل خصوصی را نگرد."),
    C("Bereich absperren, nichts anfassen, Fotos nur aus der Distanz nach Dienstanweisung, Polizei die Spurensicherung überlassen.","محل را ببند، دست نزن، طبق دستور فقط از فاصله عکس بگیر و حفظ آثار را به پلیس بسپار.",-17,"Spurensicherung: absperren, nicht verändern, Polizei übergeben.","حفظ آثار: بستن محل، تغییر ندادن و تحویل به پلیس."),
    C("Graffiti sofort abwaschen, damit es sauber ist.","گرافیتی را فوراً بشوی تا تمیز شود.",18,"Schaden und Beweise werden beseitigt, bevor Polizei dokumentiert.","خسارت و مدرک قبل از ثبت پلیس از بین می‌رود.")]},
  {npcDe:"Der Schichtleiter fragt: „Welche Straftaten und welche Rolle hast du?“",npcFa:"سرپرست می‌پرسد: «چه جرم‌هایی و نقش تو چیست؟»",
   qDe:"Rechtliche Einordnung?",qFa:"تشخیص حقوقی؟",
   choices:[
    C("Nur eine Ordnungswidrigkeit, weil es Kunst ist.","فقط تخلف اداری است چون هنر است.",14,"Fremdes Eigentum ohne Erlaubnis zu besprühen ist Sachbeschädigung.","اسپری روی مال دیگری بدون اجازه تخریب اموال است."),
    C("Sachbeschädigung §303 StGB und Hausfriedensbruch §123 StGB. Als Besitzdiener nach §855 BGB schütze ich das Eigentum des Auftraggebers, informiere Polizei und dokumentiere.","تخریب اموال §303 و ورود غیرمجاز §123. به‌عنوان نماینده تصرف §855 از مال کارفرما محافظت، پلیس را خبر و ثبت می‌کنم.",-17,"§303 und §123 richtig einordnen; Besitzdienerrolle §855 BGB kennen.","تشخیص درست §303 و §123 و نقش نماینده تصرف §855."),
    C("Diebstahl §242 StGB, weil Spraydosen liegen geblieben sind.","سرقت §242 چون اسپری‌ها جا مانده‌اند.",12,"Zurückgelassene Sachen sind nicht automatisch gestohlen; Polizei sichert sie.","وسایل جا مانده خودکار سرقت نیست؛ پلیس آن‌ها را حفظ می‌کند.")]},
  {npcDe:"„Wie verhindern wir das nächste Graffiti?“",npcFa:"«گرافیتی بعدی را چطور جلوگیری کنیم؟»",
   qDe:"Prävention nach TOP und Bericht?",qFa:"پیشگیری TOP و گزارش؟",
   choices:[
    C("Bericht mit Zeit, Beschreibung und Fluchtrichtung. TOP: Bewegungsmelder, Licht und Anti-Graffiti-Beschichtung, unregelmäßige Patrouillen und Zaunkontrolle, Mitarbeiter für Meldungen sensibilisieren.","گزارش با ساعت، مشخصات و مسیر فرار. TOP: سنسور حرکت، نور و پوشش ضدگرافیتی، گشت نامنظم و کنترل نرده، حساس‌سازی کارکنان برای گزارش.",-16,"Dokumentation plus TOP-Prävention statt nur mehr Kontrolle.","ثبت و پیشگیری TOP، نه فقط کنترل بیشتر."),
    C("Einen Wachhund frei im Hof laufen lassen.","سگ نگهبان را آزاد در حیاط رها کن.",18,"Unkontrollierte Gefahr für Personen und Tiere; keine zulässige einfache Lösung.","خطر کنترل‌نشده برای افراد و حیوان؛ راه‌حل ساده مجاز نیست."),
    C("Kameras ohne Hinweis und ohne Datenschutzprüfung installieren.","دوربین بدون تابلو و بررسی حریم داده نصب کن.",16,"Videoüberwachung braucht Rechtsgrundlage, Hinweis und Datenschutzprüfung.","نظارت تصویری مبنای قانونی، تابلو و بررسی حریم داده می‌خواهد.")]},
 ],
 analysisDe:"Herr Weber: Lena ist weg – jetzt zählen Eigenschutz, Beschreibung, Spurensicherung und Bericht. §303 StGB Sachbeschädigung, §123 StGB Hausfriedensbruch, Besitzdiener §855 BGB und Prävention nach TOP.",
 analysisFa:"هر وبر: لنا رفته است؛ حالا حفاظت خود، مشخصات، حفظ آثار و گزارش مهم است. تخریب §303، ورود غیرمجاز §123، نماینده تصرف §855 و پیشگیری TOP.",
 examDe:"Modellantwort IHK: „Ich verfolge Lena nicht gefährlich, sondern beobachte aus sicherer Entfernung, notiere Beschreibung, Uhrzeit und Fluchtrichtung und rufe Kollegen sowie Polizei 110. Ich sperre den Bereich ab und fasse Spraydosen und Rucksack nicht an, damit Spuren gesichert werden. Rechtlich kommen Sachbeschädigung nach §303 StGB und Hausfriedensbruch nach §123 StGB in Betracht; als Besitzdiener nach §855 BGB schütze ich das Eigentum des Auftraggebers. Ich dokumentiere den Vorfall und schlage Prävention nach TOP vor: Licht, Bewegungsmelder und Anti-Graffiti-Beschichtung, unregelmäßige Patrouillen und sensibilisierte Mitarbeiter.“",
 examFa:"پاسخ مدل: تعقیب خطرناک نکن، از فاصله امن مشخصات و ساعت و مسیر فرار را ثبت و همکار و پلیس ۱۱۰ را خبر کن؛ محل را ببند و اسپری و کوله را دست نزن تا آثار حفظ شود؛ تخریب §303 و ورود غیرمجاز §123 و نقش نماینده تصرف §855؛ ثبت حادثه و پیشگیری TOP با نور، سنسور و پوشش ضدگرافیتی، گشت نامنظم و کارکنان حساس."},
{id:"arnold",img:"assets/arnold-badge.webp",start:72,
 titleDe:"Level 10 · Dr. Arnold – Ausweis & Datenschutz",titleFa:"مرحله ۱۰ · دکتر آرنولد – کارت و حریم داده",
 npc:"Dr. Arnold mit fremdem Ausweis",npcFa:"دکتر آرنولد با کارت دیگری",
 introDe:"Ein höflicher Mann im Anzug zeigt den Ausweis eines anderen Ingenieurs und will ohne Registrierung in den Serverraum.",
 introFa:"مردی مؤدب با کت‌وشلوار کارت مهندس دیگری را نشان می‌دهد و می‌خواهد بدون ثبت وارد اتاق سرور شود. مؤدب ولی قاطع باش.",
 rounds:[
  {npcDe:"„Mein Kollege hat mir seine Karte gegeben. Ich hole nur schnell eine Festplatte. Mein Name muss nicht registriert werden.“",npcFa:"«همکارم کارتش را داده؛ فقط سریع یک هارد برمی‌دارم و اسمم لازم نیست ثبت شود.»",
   qDe:"Zutritt gewähren oder verweigern?",qFa:"اجازه ورود یا منع؟",
   choices:[
    C("Hineinlassen, er sieht seriös aus.","راه بده، ظاهرش معتبر است.",22,"Aussehen ersetzt keine Berechtigung. Serverraum ist ein sensibler Bereich.","ظاهر جای مجوز را نمی‌گیرد؛ اتاق سرور حساس است."),
    C("Höflich und bestimmt verweigern: „Ich verstehe die Eile, aber Zutritt gibt es nur mit eigenem Ausweis und Registrierung. Ich rufe den IT-Leiter oder Schichtleiter an.“","مؤدب و قاطع منع کن: «عجله را می‌فهمم، اما ورود فقط با کارت خودتان و ثبت است؛ مدیر IT یا سرپرست را صدا می‌زنم.»",-18,"Empathie plus klare Grenze; keine Ausnahme für sensible Bereiche.","همدلی و مرز روشن؛ برای بخش حساس استثنا نیست."),
    C("Ihn anschreien: „Betrüger! Polizei!“","فریاد بزن: «کلاهبردار! پلیس!»",16,"Vorverurteilung und Lautstärke eskalieren; sachlich prüfen und Hilfe holen.","محکوم‌کردن و فریاد تنش می‌سازد؛ منطقی بررسی و کمک خبر کن.")]},
  {npcDe:"„Dann schauen Sie wenigstens nicht so genau hin. Niemand wird es merken.“",npcFa:"«پس حداقل دقیق نگاه نکن؛ هیچ‌کس نمی‌فهمد.»",
   qDe:"Rechtliche Einordnung und Meldung?",qFa:"تشخیص حقوقی و گزارش؟",
   choices:[
    C("Wegsehen und nichts melden.","چشم‌پوشی کن و گزارش نده.",24,"Pflichtverletzung und Sicherheitsrisiko für Daten und Betriebsgeheimnisse.","نقض وظیفه و خطر امنیتی برای داده و اسرار شرکت."),
    C("Nicht wegsehen. Fremden Ausweis zu benutzen kann Missbrauch von Ausweispapieren §281 StGB sein; bei verändertem Ausweis kommt Urkundenfälschung §267 StGB in Betracht. Schichtleiter/IT informieren und Vorgang dokumentieren.","چشم‌پوشی نکن. استفاده از کارت دیگری می‌تواند سوءاستفاده از مدارک §281 باشد و کارت دست‌کاری‌شده جعل سند §267؛ سرپرست و IT را خبر و ثبت کن.",-17,"§281 und §267 nur als Verdacht einordnen; Entscheidung trifft Polizei/Staatsanwaltschaft.","§281 و §267 فقط ظن است؛ تصمیم با پلیس و دادستانی است."),
    C("Ihn selbst als Betrüger verurteilen und festhalten, bis er gesteht.","خودت او را کلاهبردار اعلام و نگه دار تا اعتراف کند.",20,"Keine Verurteilung oder erzwungenes Geständnis durch den Sicherheitsdienst.","نگهبان محکوم یا اعتراف اجباری نمی‌گیرد.")]},
  {npcDe:"Er legt die fremde Karte auf den Tresen und will gehen.",npcFa:"کارت دیگری را روی پیشخوان می‌گذارد و می‌خواهد برود.",
   qDe:"Karte, Datenschutz und Übergabe?",qFa:"کارت، حریم داده و تحویل؟",
   choices:[
    C("Karte fotografieren und in die private WhatsApp-Gruppe schicken.","از کارت عکس بگیر و در گروه خصوصی واتس‌اپ بفرست.",22,"Datenschutz und Persönlichkeitsrechte verletzt; keine privaten Kopien.","نقض حریم داده و حق شخصیت؛ کپی خصوصی ممنوع."),
    C("Karte nur nach Dienstanweisung sichern, nicht privat kopieren, Schichtleiter/IT und bei Straftatverdacht Polizei informieren. Nur nötige Daten im Bericht vermerken.","کارت را فقط طبق دستور حفظ کن، کپی خصوصی نگیر، سرپرست و IT و در ظن جرم پلیس را خبر کن؛ فقط داده لازم در گزارش.",-17,"Datensparsamkeit, Dienstanweisung und Übergabe an Zuständige.","کمینه داده، دستور کاری و تحویل به مسئولان."),
    C("Karte zerbrechen, damit sie niemand benutzt.","کارت را بشکن تا کسی استفاده نکند.",18,"Fremdes Eigentum und mögliches Beweismittel zerstören ist falsch.","نابودی مال دیگری و مدرک احتمالی غلط است.")]},
  {npcDe:"Der IT-Leiter fragt: „Wie sichern wir den Serverraum besser?“",npcFa:"مدیر IT می‌پرسد: «اتاق سرور را چطور بهتر امن کنیم؟»",
   qDe:"Prävention nach TOP?",qFa:"پیشگیری TOP؟",
   choices:[
    C("TOP: Zwei-Faktor-Zutritt mit Karte und PIN oder Biometrie, Besucher nur mit Gastkarte und Begleitung durch Gastgeber, Personal zu Social Engineering schulen. Vorfall im Schichtbericht dokumentieren.","TOP: ورود دو مرحله‌ای کارت و پین یا بیومتریک، مهمان فقط با کارت مهمان و همراه میزبان، آموزش مهندسی اجتماعی و ثبت در گزارش شیفت.",-16,"Technik, Organisation und Schulung zusammen wirken gegen Social Engineering.","فنی، سازمانی و آموزش با هم علیه مهندسی اجتماعی عمل می‌کنند."),
    C("Alle Mitarbeiter öffentlich verdächtigen und ihre Taschen durchsuchen.","همه کارکنان را عمومی مظنون کن و کیفشان را بگرد.",20,"Pauschalverdacht und Durchsuchung verletzen Rechte und Vertrauen.","ظن عمومی و تفتیش نقض حق و اعتماد است."),
    C("Serverraum einfach offen lassen, dann gibt es keine Diskussion.","اتاق سرور را باز بگذار تا بحث نباشد.",24,"Sensible Daten und Betriebsgeheimnisse wären ungeschützt.","داده حساس و اسرار شرکت بی‌حفاظ می‌شود.")]},
 ],
 analysisDe:"Herr Weber: Dr. Arnold wirkt seriös – genau das ist Social Engineering. Höflich bleiben, Grenze halten, eigenen Ausweis und Registrierung verlangen, IT/Schichtleiter einbinden, Datenschutz beachten und §281/§267 StGB nur als Verdacht einordnen.",
 analysisFa:"هر وبر: دکتر آرنولد معتبر به نظر می‌رسد و همین مهندسی اجتماعی است. مؤدب بمان، مرز را نگه دار، کارت شخصی و ثبت بخواه، IT و سرپرست را وارد کن، حریم داده را رعایت و §281 و §267 را فقط ظن بدان.",
 examDe:"Modellantwort IHK: „Ich verweigere höflich, aber bestimmt den Zutritt, weil nur ein eigener Ausweis mit Registrierung berechtigt. Ich informiere IT-Leiter und Schichtleiter und dokumentiere den Vorfall. Die Benutzung eines fremden Ausweises kann §281 StGB erfüllen; bei einem veränderten Ausweis kommt §267 StGB in Betracht. Ich sichere die Karte nur nach Dienstanweisung, kopiere keine Daten privat und schalte bei Straftatverdacht die Polizei ein. Prävention nach TOP: Zwei-Faktor-Zutritt, Gastkarte mit Begleitung und Schulung gegen Social Engineering.“",
 examFa:"پاسخ مدل: مؤدب و قاطع منع ورود، چون فقط کارت شخصی و ثبت مجوز می‌دهد؛ خبر IT و سرپرست و ثبت؛ کارت دیگری می‌تواند §281 و کارت دست‌کاری‌شده §267 باشد؛ حفظ کارت طبق دستور، بدون کپی خصوصی و در ظن جرم پلیس؛ پیشگیری TOP با ورود دو مرحله‌ای، کارت مهمان همراه و آموزش مهندسی اجتماعی."}
);


GLEVELS.push(
{id:"sophia",img:"assets/sophia-receipt.webp",start:76,
 titleDe:"Level 11 · Sophia Wolf – Betrug",titleFa:"مرحله ۱۱ · سوفیا ولف – کلاهبرداری",
 npc:"Sophia Wolf, freundliche Trickbetrügerin",npcFa:"سوفیا ولف، کلاهبردار خوش‌برخورد",
 introDe:"Sophia will mit einem verdächtigen Kassenbon und verändertem Preisetikett Geld für Ware zurück, die sie so nicht gekauft hat.",
 introFa:"سوفیا با رسید مشکوک و برچسب قیمت دست‌کاری‌شده برای کالایی پول پس می‌خواهد که این‌طور نخریده است. فریب، اشتباه، تحویل مال و خسارت را تشخیص بده.",
 rounds:[
  {npcDe:"„Der Bon ist echt! Zahlen Sie mir einfach das Geld aus, ich habe es eilig.“",npcFa:"«رسید واقعی است! فقط پول را بدهید، عجله دارم!»",
   qDe:"Auszahlung stoppen und prüfen?",qFa:"پرداخت را متوقف و بررسی کنی؟",
   choices:[
    C("Geld auszahlen, damit keine Szene entsteht.","پول را بده تا صحنه درست نشود.",20,"Genau darauf zielt der Trick: Zeitdruck erzeugt einen Irrtum und eine Vermögensverfügung. Erst prüfen, dann entscheiden.","هدف ترفند همین است: فشار زمان اشتباه و تحویل مال می‌سازد؛ اول بررسی، بعد تصمیم."),
    C("Ruhig bleiben, keine Auszahlung und keine Ware herausgeben: „Ich prüfe Bon, Etikett und Kaufdaten mit der Marktleitung. Bitte warten Sie hier.“ Zeugen und Video sichern.","آرام بمان، پول یا کالا تحویل نده: «رسید، برچسب و داده خرید را با مدیر بررسی می‌کنم؛ لطفاً اینجا منتظر بمانید.» شاهد و فیلم را حفظ کن.",-18,"Auszahlung stoppen, sachlich prüfen, Beweise sichern. Betrug §263 StGB braucht Täuschung, Irrtum, Vermögensverfügung und Schaden.","پرداخت را متوقف، منطقی بررسی و مدرک حفظ کن. کلاهبرداری §263 نیازمند فریب، اشتباه، تحویل مال و خسارت است."),
    C("Laut rufen: „Betrügerin! Alle schauen her!“","با صدای بلند: «کلاهبردار! همه نگاه کنید!»",18,"Öffentliche Vorverurteilung eskaliert und kann Persönlichkeitsrechte verletzen. Verdacht sachlich formulieren.","محکوم‌کردن عمومی تنش و نقض حق شخصیت است؛ ظن را منطقی بیان کن.")]},
  {npcDe:"„Dann nehme ich die Ware eben selbst mit. Sie gehört mir!“",npcFa:"«پس کالا را خودم می‌برم؛ مال من است!»",
   qDe:"Betrug oder Trickdiebstahl unterscheiden?",qFa:"کلاهبرداری یا سرقت با ترفند؟",
   choices:[
    C("Sie durchsuchen und ihre Tasche festhalten.","او را تفتیش و کیفش را نگه دار.",24,"Keine Durchsuchung und kein Pfandrecht durch den Sicherheitsdienst. Polizei hinzuziehen.","نگهبان تفتیش و حق گروگرفتن ندارد؛ پلیس را وارد کن."),
    C("Abstand halten, Weg nicht körperlich blockieren, Kollegen als Zeugen holen und Polizei rufen. Rechtlich: Gibt die Kasse wegen Täuschung Geld/Ware heraus, §263 StGB; nimmt Sophia die Ware ohne freiwillige Herausgabe weg, kommt Diebstahl §242 StGB in Betracht.","فاصله بگیر، راه را با بدن نبند، همکار شاهد و پلیس بیاور. حقوقی: اگر صندوق به‌علت فریب پول یا کالا بدهد §263؛ اگر سوفیا بدون تحویل داوطلبانه بردارد، سرقت §242 مطرح است.",-17,"Entscheidend ist die freiwillige Vermögensverfügung des Getäuschten. Ohne sie ist es eher Wegnahme und damit Diebstahl.","نکته اصلی تحویل داوطلبانه مال توسط فریب‌خورده است؛ بدون آن، برداشتن و سرقت مطرح می‌شود."),
    C("Ihr die Ware geben, weil sie sehr sicher auftritt.","کالا را بده چون خیلی مطمئن حرف می‌زند.",16,"Selbstsicheres Auftreten ist kein Eigentumsnachweis. Prüfung und Beweise entscheiden.","اعتمادبه‌نفس سند مالکیت نیست؛ بررسی و مدرک تصمیم می‌گیرد.")]},
  {npcDe:"Sie zerreißt fast den Bon und läuft zum Ausgang. Niemand kennt ihre Identität.",npcFa:"نزدیک است رسید را پاره کند و به سمت خروجی می‌دود؛ کسی هویتش را نمی‌شناسد.",
   qDe:"Beweise und vorläufige Festnahme?",qFa:"مدرک و بازداشت موقت؟",
   choices:[
    C("Bon, Etikett und Video sichern, Marktleitung und Polizei 110 informieren. Nur bei frischer Tat, unbekannter Identität und Fluchtgefahr verhältnismäßig nach §127 Abs. 1 StPO festhalten und unverzüglich übergeben.","رسید، برچسب و فیلم را حفظ کن، مدیر و پلیس ۱۱۰ را خبر کن. فقط در جرم تازه، هویت نامعلوم و خطر فرار، متناسب طبق §127 نگه دار و فوراً تحویل بده.",-18,"Beweissicherung zuerst; §127 Abs. 1 StPO nur unter seinen engen Voraussetzungen und ohne übermäßige Gewalt.","اول حفظ مدرک؛ §127 فقط با شرایط محدود و بدون خشونت بیش از حد."),
    C("Sie am Ausgang zu Boden reißen.","در خروجی او را زمین بزن.",26,"Unverhältnismäßig und gefährlich. Eigenschutz und Verhältnismäßigkeit gelten immer.","نامتناسب و خطرناک است؛ حفاظت خود و تناسب همیشه مهم است."),
    C("Bonreste wegwerfen und nichts notieren.","تکه‌های رسید را دور بینداز و چیزی ثبت نکن.",14,"Beweise gehen verloren; ohne Dokumentation ist der Vorfall kaum aufklärbar.","مدرک از بین می‌رود و بدون ثبت، حادثه روشن نمی‌شود.")]},
  {npcDe:"Die Marktleitung fragt: „Wie verhindern wir Retouren- und Liefertricks?“",npcFa:"مدیر می‌پرسد: «ترفند برگشت کالا و تحویل بسته را چطور جلوگیری کنیم؟»",
   qDe:"Prävention nach TOP?",qFa:"پیشگیری TOP چیست؟",
   choices:[
    C("TOP: manipulationssichere Etiketten und Kassenprüfung (technisch), Retouren nur mit Vier-Augen-Prinzip und Liefercode/digitale Unterschrift (organisatorisch), Personal zu Trickbetrug schulen (personenbezogen).","TOP: برچسب ضد دست‌کاری و بررسی صندوق، برگشت با اصل چهار چشم و کد تحویل یا امضای دیجیتال، آموزش کارکنان درباره کلاهبرداری.",-16,"Technisch, organisatorisch, personenbezogen: Etiketten, Verfahren und Schulung schließen die Lücken.","فنی، سازمانی و انسانی: برچسب، روش کار و آموزش خلأها را می‌بندد."),
    C("Jede Kundin mit teurer Kleidung besonders kontrollieren.","هر مشتری با لباس گران را ویژه کنترل کن.",18,"Aussehen ist kein Verdachtsgrund; Gleichbehandlung und konkrete Beobachtung zählen.","ظاهر دلیل ظن نیست؛ رفتار برابر و مشاهده مشخص مهم است."),
    C("Retouren komplett verbieten und Kunden anschreien.","برگشت کالا را کامل ممنوع و سر مشتری فریاد بزن.",12,"Unverhältnismäßig und kundenfeindlich; Verfahren verbessern statt pauschal verbieten.","نامتناسب و ضد مشتری است؛ روش را بهتر کن، نه ممنوعیت کلی.")]},
 ],
 analysisDe:"Herr Weber: Sophia wirkt freundlich und erzeugt Zeitdruck. Entscheidend sind Prüfung vor Auszahlung, Beweissicherung und die Unterscheidung: §263 StGB bei täuschungsbedingter Vermögensverfügung, §242 StGB bei Wegnahme ohne freiwillige Herausgabe. §127 StPO nur bei frischer Tat, unbekannter Identität und Fluchtgefahr.",
 analysisFa:"هر وبر: سوفیا مؤدب است و فشار زمان می‌سازد. بررسی قبل از پرداخت و حفظ مدرک مهم است. اگر تحویل مال به‌علت فریب باشد §263 و اگر بدون تحویل داوطلبانه بردارد §242 است. §127 فقط جرم تازه، هویت نامعلوم و خطر فرار.",
 examDe:"Modellantwort IHK: „Ich stoppe Auszahlung und Herausgabe, bleibe ruhig und prüfe Bon, Etikett und Kaufdaten mit der Marktleitung. Täuscht Sophia die Kasse und erhält dadurch Geld oder Ware, liegt Betrug nach §263 StGB nahe; nimmt sie die Ware ohne freiwillige Herausgabe weg, kommt Diebstahl nach §242 StGB in Betracht. Ich sichere Video, Bon und Etikett, ziehe Zeugen hinzu und rufe die Polizei. Bei frischer Tat, unbekannter Identität und Fluchtgefahr halte ich sie verhältnismäßig nach §127 Abs. 1 StPO fest. Prävention nach TOP: manipulationssichere Etiketten, Vier-Augen-Prinzip bei Retouren, Liefercode mit digitaler Unterschrift und Schulung des Personals.“",
 examFa:"پاسخ مدل: پرداخت و تحویل را متوقف، آرام رسید و برچسب را با مدیر بررسی کن. فریب صندوق و گرفتن پول یا کالا §263 و برداشتن بدون تحویل داوطلبانه §242 است. فیلم و مدرک، شاهد و پلیس؛ §127 فقط با شرایطش. پیشگیری TOP: برچسب امن، اصل چهار چشم، کد تحویل و امضای دیجیتال و آموزش کارکنان."},
{id:"lukas",img:"assets/lukas-locker.webp",start:72,
 titleDe:"Level 12 · Lukas Klein – Unterschlagung",titleFa:"مرحله ۱۲ · لوکاس کلاین – خیانت در امانت",
 npc:"Lukas Klein, Kollege im Dienst",npcFa:"لوکاس کلاین، همکار در شیفت",
 introDe:"Bei der Schichtübergabe siehst du ein Firmengerät in Lukas' Spind und Fotos von Patrouillencodes auf seinem Privathandy.",
 introFa:"هنگام تحویل شیفت دستگاه شرکت را در کمد لوکاس و عکس کدهای گشت را در گوشی شخصی‌اش می‌بینی. بی‌طرف، مستند و بدون تفتیش خودسرانه عمل کن.",
 rounds:[
  {npcDe:"„Das Laptop lag nur herum. Niemand wollte es. Ich bringe es morgen zurück.“",npcFa:"«لپ‌تاپ فقط آنجا افتاده بود؛ کسی نمی‌خواستش. فردا برمی‌گردانم.»",
   qDe:"Straftat richtig einordnen?",qFa:"جرم را درست تشخیص بدهی؟",
   choices:[
    C("Sofort „Dieb!“ rufen und ihn vor allen beschuldigen.","فوراً «دزد!» بگو و جلوی همه متهمش کن.",18,"Vorverurteilung eskaliert. Erst Fakten sichern und Vorgesetzte informieren.","محکوم‌کردن زودهنگام تنش می‌سازد؛ اول واقعیت و خبر سرپرست."),
    C("Ruhig und neutral bleiben, Fakten notieren und Einsatzleiter informieren. Rechtlich kommt Unterschlagung §246 StGB in Betracht, wenn Lukas ein ihm anvertrautes Gerät wie eigenes behalten wollte; ohne Wegnahme ist es kein Diebstahl.","آرام و بی‌طرف بمان، واقعیت را ثبت و سرپرست عملیات را خبر کن. اگر دستگاه امانی را مثل مال خودش نگه دارد، خیانت در امانت §246 مطرح است؛ بدون ربودن، سرقت نیست.",-18,"§246 StGB: rechtswidrige Zueignung einer fremden beweglichen Sache, die bereits im Gewahrsam ist. Kein Bruch fremden Gewahrsams wie bei §242.","§246 یعنی تملک غیرقانونی مال دیگری که از قبل در اختیار اوست؛ شکستن تصرف دیگری مثل سرقت نیست."),
    C("Nichts sagen, er ist ja ein alter Kollege.","چیزی نگو، همکار قدیمی است.",16,"Kollegialität darf keine Straftat decken. Melden schützt Firma, Kollegen und dich.","رفاقت نباید جرم را بپوشاند؛ گزارش شرکت، همکاران و تو را محافظت می‌کند.")]},
  {npcDe:"„Öffne meinen Spind nicht! Und mein Handy geht dich nichts an.“",npcFa:"«کمد من را باز نکن! گوشی‌ام هم به تو ربطی ندارد.»",
   qDe:"Spind und Handy durchsuchen?",qFa:"کمد و گوشی را تفتیش کنی؟",
   choices:[
    C("Spind aufbrechen und Handy selbst durchsuchen.","کمد را بشکن و گوشی را خودت جست‌وجو کن.",24,"Keine eigenmächtige Durchsuchung. Persönlichkeitsrechte, Datenschutz und mögliche Beweismittelverwertung beachten; Leitung/Polizei entscheiden.","تفتیش خودسرانه ممنوع؛ حق شخصیت، حریم داده و اعتبار مدرک مهم است؛ مدیریت یا پلیس تصمیم می‌گیرد."),
    C("Nicht selbst durchsuchen. Bereich sichern, Einsatzleiter und Geschäftsleitung informieren und nur mit Zustimmung, Leitung oder Polizei weiter vorgehen. Beobachtung sachlich im Wachbuch dokumentieren.","خودت تفتیش نکن؛ محل را امن، سرپرست و مدیریت را خبر کن و فقط با رضایت، مدیریت یا پلیس ادامه بده. مشاهده را منطقی در دفتر ثبت کن.",-17,"Eigene Grenzen kennen: sichern, melden, dokumentieren statt eigenmächtig durchsuchen.","مرز خودت را بشناس: امن‌کردن، گزارش و ثبت به‌جای تفتیش خودسرانه."),
    C("Fotos von seinem Handy heimlich an dich schicken.","عکس‌های گوشی‌اش را مخفیانه برای خودت بفرست.",20,"Datenschutz und Persönlichkeitsrecht verletzt; Beweise können dadurch wertlos werden.","نقض حریم داده و حق شخصیت؛ مدرک بی‌ارزش می‌شود.")]},
  {npcDe:"Auf dem Handy sind Patrouillenpläne und Sicherheitscodes zu sehen.",npcFa:"در گوشی برنامه گشت و کدهای امنیتی دیده می‌شود.",
   qDe:"Datenschutz und Sicherheitsrisiko?",qFa:"حریم داده و خطر امنیتی؟",
   choices:[
    C("Codes sofort über Einsatzleiter/NSL sperren oder ändern lassen, Zugriffsrechte prüfen und Vorfall an Geschäftsleitung/Datenschutz melden. Keine privaten Kopien machen.","کدها را فوراً از طریق سرپرست یا مرکز کنترل ببند یا عوض کن، دسترسی‌ها را بررسی و به مدیریت و مسئول حریم داده گزارش بده؛ کپی خصوصی نگیر.",-18,"Sicherheitsrisiko sofort schließen: Codes ändern, Rechte prüfen, DSGVO und Geschäftsgeheimnisse beachten.","خطر امنیتی را فوراً ببند: تغییر کد، بررسی دسترسی، DSGVO و اسرار تجاری."),
    C("Codes im Teamchat teilen, damit alle Bescheid wissen.","کدها را در چت تیم بفرست تا همه بدانند.",22,"Das verbreitet das Sicherheitsrisiko und verletzt Datenschutz.","خطر امنیتی را پخش و حریم داده را نقض می‌کند."),
    C("Abwarten, ob etwas passiert.","صبر کن ببین چه می‌شود.",14,"Offene Codes sind ein akutes Risiko für Objekt und Kollegen.","کد باز خطر فوری برای ساختمان و همکاران است.")]},
  {npcDe:"Der Einsatzleiter fragt: „Welche Prävention schlägst du vor?“",npcFa:"سرپرست می‌پرسد: «چه پیشگیری پیشنهاد می‌دهی؟»",
   qDe:"Prävention nach TOP?",qFa:"پیشگیری TOP چیست؟",
   choices:[
    C("TOP: Geräte mit Seriennummer und Zugriffsprotokoll (technisch), Ausgabe/Rückgabe bei jeder Schicht mit Unterschrift und Handyverbot in sensiblen Bereichen (organisatorisch), Unterweisung zu §246, DSGVO und Meldewegen (personenbezogen).","TOP: دستگاه با شماره سریال و ثبت دسترسی، تحویل و برگشت هر شیفت با امضا و ممنوعیت گوشی در بخش حساس، آموزش §246، حریم داده و مسیر گزارش.",-16,"Inventar, Übergabeprotokoll, Least-Privilege-Zugriffe und Schulung verhindern Wiederholung.","موجودی، صورت‌جلسه تحویل، دسترسی حداقلی و آموزش از تکرار جلوگیری می‌کند."),
    C("Alle Spinde täglich ohne Ankündigung durchsuchen.","همه کمدها را هر روز بدون اطلاع تفتیش کن.",16,"Pauschale Durchsuchungen verletzen Rechte und Vertrauen; klare Regeln und Kontrollen nach Dienstanweisung.","تفتیش کلی حق و اعتماد را نقض می‌کند؛ قانون روشن و کنترل طبق دستور لازم است."),
    C("Lukas öffentlich im Team bloßstellen.","لوکاس را جلوی تیم تحقیر کن.",18,"Bloßstellung ist keine Prävention und kann rechtliche Folgen haben.","تحقیر پیشگیری نیست و پیامد حقوقی دارد.")]},
 ],
 analysisDe:"Herr Weber: Bei Lukas zählen Neutralität und saubere Meldung. §246 StGB statt §242, weil das Gerät bereits in seinem Gewahrsam war. Keine Spind- oder Handy-Durchsuchung auf eigene Faust; Codes sofort sperren, Datenschutz und Geschäftsgeheimnisse schützen und alles dokumentieren.",
 analysisFa:"هر وبر: در پرونده لوکاس بی‌طرفی و گزارش درست مهم است. §246 به‌جای §242 چون دستگاه از قبل در اختیار او بود. کمد و گوشی را خودسرانه تفتیش نکن؛ کدها را ببند، حریم داده و اسرار را حفظ و همه را ثبت کن.",
 examDe:"Modellantwort IHK: „Ich bleibe ruhig und neutral, notiere die Beobachtung und informiere Einsatzleiter und Geschäftsleitung. Wollte Lukas das anvertraute Firmengerät wie eigenes behalten, kommt Unterschlagung nach §246 StGB in Betracht; ein Diebstahl scheidet ohne Wegnahme aus. Ich durchsuche weder Spind noch Handy eigenmächtig, sondern sichere den Bereich und dokumentiere im Wachbuch. Patrouillencodes lasse ich sofort sperren oder ändern und melde den Datenschutzvorfall. Prävention nach TOP: Seriennummern und Zugriffsprotokolle, Ausgabe und Rückgabe mit Unterschrift, Handyverbot in sensiblen Bereichen und Unterweisung zu Unterschlagung und Datenschutz.“",
 examFa:"پاسخ مدل: آرام و بی‌طرف مشاهده را ثبت و سرپرست و مدیریت را خبر کن. نگه‌داشتن دستگاه امانی مثل مال خود §246 است و بدون ربودن سرقت نیست. کمد و گوشی را تفتیش نکن، محل را امن و ثبت کن، کدها را ببند و حادثه داده را گزارش بده. پیشگیری TOP: شماره سریال و ثبت دسترسی، تحویل با امضا، ممنوعیت گوشی حساس و آموزش."},
{id:"viktor",img:"assets/notwehr.webp",start:88,
 titleDe:"Level 13 · Viktor Kovac – Nötigung & Bedrohung",titleFa:"مرحله ۱۳ · ویکتور کواچ – اجبار و تهدید",
 npc:"Viktor Kovac am Tor",npcFa:"ویکتور کواچ کنار دروازه",
 introDe:"Viktor blockiert die Ausfahrt und verlangt ruhig, aber drohend: Tor öffnen und Video löschen.",
 introFa:"ویکتور خروجی را بسته و آرام اما تهدیدکننده می‌خواهد دروازه باز و فیلم پاک شود. امنیت جان، آلارم بی‌صدا و پلیس اول است.",
 rounds:[
  {npcDe:"„Öffne das Tor und lösche das Video. Sonst warte ich nach deiner Schicht draußen auf dich.“",npcFa:"«دروازه را باز کن و فیلم را پاک کن؛ وگرنه بعد از شیفت بیرون منتظرت هستم.»",
   qDe:"Erste Maßnahme: Eigenschutz?",qFa:"اولین اقدام: حفاظت از خود؟",
   choices:[
    C("Tor öffnen und Video löschen, damit er geht.","دروازه را باز و فیلم را پاک کن تا برود.",22,"Forderung erfüllen belohnt die Drohung und vernichtet Beweise. Tor geschlossen lassen und Hilfe alarmieren.","انجام خواسته تهدید را پاداش می‌دهد و مدرک را نابود می‌کند؛ دروازه بسته و کمک خبر کن."),
    C("In der Pförtnerloge bleiben, Tür verriegeln, Abstand halten, stillen Alarm/Überfallmeldeanlage auslösen und Polizei 110 sowie NSL informieren. Ruhig sagen: „Ich öffne das Tor nicht und lösche nichts. Die Polizei ist informiert.“","در اتاقک بمان، در را قفل کن، فاصله بگیر، آلارم بی‌صدا را فعال و پلیس ۱۱۰ و مرکز کنترل را خبر کن. آرام بگو: «دروازه را باز و چیزی پاک نمی‌کنم؛ پلیس خبر شده.»",-18,"Eigenschutz, verriegelte Loge, stiller Alarm, NSL und Polizei. Keine Diskussion über die Forderung.","حفاظت خود، اتاقک قفل، آلارم بی‌صدا، مرکز کنترل و پلیس؛ درباره خواسته بحث نکن."),
    C("Hinausgehen und ihn zur Rede stellen.","بیرون برو و با او روبه‌رو شو.",24,"Allein gegen einen Drohenden ist gefährlich. Sichere Position und Alarmierung zuerst.","تنها روبه‌روی تهدیدکننده خطرناک است؛ موقعیت امن و هشدار اول.")]},
  {npcDe:"„Du weißt, was passiert, wenn du nicht hörst.“ (kommt näher ans Fenster)",npcFa:"«می‌دانی اگر گوش نکنی چه می‌شود.» (به پنجره نزدیک می‌شود)",
   qDe:"Straftaten einordnen und beobachten?",qFa:"جرم‌ها و مشاهده؟",
   choices:[
    C("Ihn beleidigen und durch das Fenster bedrohen.","توهین کن و از پنجره تهدیدش کن.",20,"Gegenbeleidigung eskaliert und kann selbst §185 StGB sein.","توهین متقابل تنش و حتی §185 برای خودت می‌سازد."),
    C("Wortlaut, Uhrzeit, Kleidung, Fahrzeug und Kennzeichen aus sicherer Position notieren. Rechtlich: Nötigung §240 StGB durch Drohung zur Toröffnung/Löschung und Bedrohung §241 StGB; bei Bereicherungsabsicht zusätzlich Erpressung §253 StGB prüfen.","متن تهدید، ساعت، لباس، خودرو و پلاک را از جای امن ثبت کن. حقوقی: اجبار §240 با تهدید برای بازکردن و پاک‌کردن و تهدید §241؛ اگر قصد منفعت مالی باشد اخاذی §253 هم بررسی شود.",-17,"Genaue Dokumentation hilft der Polizei. §240 schützt die Willensfreiheit, §241 die persönliche Sicherheit.","ثبت دقیق به پلیس کمک می‌کند؛ §240 آزادی اراده و §241 امنیت شخصی را حفظ می‌کند."),
    C("Video löschen, aber heimlich eine Kopie behalten.","فیلم را پاک کن ولی مخفیانه کپی نگه دار.",16,"Löschen vernichtet Originalbeweise und erfüllt die Forderung. Video unverändert sichern.","پاک‌کردن مدرک اصلی را نابود و خواسته را انجام می‌دهد؛ فیلم را دست‌نخورده حفظ کن.")]},
  {npcDe:"Ein Kollege kommt allein aus dem Gebäude und will Viktor ansprechen.",npcFa:"همکاری تنها از ساختمان می‌آید و می‌خواهد با ویکتور صحبت کند.",
   qDe:"Kollegen schützen und Lage führen?",qFa:"حفاظت همکار و مدیریت وضعیت؟",
   choices:[
    C("Kollegen per Funk warnen, zurück ins Gebäude schicken, Zufahrt sperren, Zeugen sichern und auf Polizei warten. Niemand geht allein zu Viktor.","همکار را با بی‌سیم هشدار بده و برگردان، مسیر را ببند، شاهد حفظ کن و منتظر پلیس بمان؛ هیچ‌کس تنها نزد ویکتور نرود.",-18,"Teamwarnung, Rückzug in sichere Bereiche und Polizeiübergabe statt Einzelkampf.","هشدار تیمی، عقب‌نشینی امن و تحویل به پلیس به‌جای نبرد تنها."),
    C("Kollegen als Verstärkung direkt neben Viktor stellen.","همکار را به‌عنوان نیرو کنار ویکتور بفرست.",18,"Zwei Personen nah am Drohenden erhöhen das Verletzungsrisiko.","دو نفر نزدیک تهدیدکننده خطر آسیب را زیاد می‌کند."),
    C("Alle Tore öffnen, damit Viktor schneller weg ist.","همه دروازه‌ها را باز کن تا سریع‌تر برود.",14,"Flucht ermöglichen und Beweise verlieren; Polizei braucht Lage und Beschreibung.","فرار را ممکن و مدرک را از دست می‌دهی؛ پلیس وضعیت و مشخصات می‌خواهد.")]},
  {npcDe:"Polizei übernimmt. Die Leitung fragt nach Prävention.",npcFa:"پلیس تحویل می‌گیرد و مدیریت پیشگیری می‌خواهد.",
   qDe:"Prävention nach TOP und Nachsorge?",qFa:"پیشگیری TOP و مراقبت بعدی؟",
   choices:[
    C("Bericht und Video unverändert an Polizei übergeben, Drohung wörtlich dokumentieren. TOP: bruchsichere Verglasung und stiller Alarm (technisch), automatische Kennzeichenerkennung und Zwei-Personen-Regel nachts (organisatorisch), Deeskalations- und Notfalltraining (personenbezogen).","گزارش و فیلم دست‌نخورده را به پلیس بده و تهدید را دقیق ثبت کن. TOP: شیشه ضدضربه و آلارم بی‌صدا، پلاک‌خوان و قانون دو نفر شب، آموزش آرام‌سازی و اضطرار.",-16,"Beweise, Dokumentation und TOP-Prävention schützen Personal und Objekt.","مدرک، ثبت و پیشگیری TOP از نیرو و ساختمان حفاظت می‌کند."),
    C("Vorfall nicht melden, damit keine Unruhe entsteht.","حادثه را گزارش نکن تا نگرانی نشود.",16,"Ohne Meldung bleiben Drohung und Risiko unbekannt; Wiederholung wird wahrscheinlicher.","بدون گزارش تهدید و خطر ناشناخته می‌ماند و تکرار محتمل‌تر است."),
    C("Viktors Adresse selbst herausfinden und ihn zu Hause aufsuchen.","آدرس ویکتور را پیدا کن و خانه‌اش برو.",24,"Selbstjustiz und Lebensgefahr. Nur Polizei und Leitung handeln weiter.","انتقام شخصی و خطر مرگ؛ فقط پلیس و مدیریت ادامه می‌دهند.")]},
 ],
 analysisDe:"Herr Weber: Viktor droht leise – das ist nicht weniger gefährlich. Eigenschutz, verriegelte Loge, stiller Alarm, NSL und Polizei gehen vor. Rechtlich §240 und §241 StGB, §253 nur bei Vermögensbezug. Video niemals löschen, Drohung wörtlich dokumentieren.",
 analysisFa:"هر وبر: ویکتور آرام تهدید می‌کند و این کم‌خطر نیست. حفاظت خود، اتاقک قفل، آلارم بی‌صدا، مرکز کنترل و پلیس اول است. حقوقی §240 و §241 و §253 فقط با ارتباط مالی. فیلم را پاک نکن و تهدید را دقیق ثبت کن.",
 examDe:"Modellantwort IHK: „Ich bleibe in der verriegelten Pförtnerloge, halte Abstand, löse den stillen Alarm aus und informiere Polizei 110 und NSL. Ich öffne das Tor nicht und lösche kein Video. Die Drohung ordne ich als Nötigung nach §240 StGB und Bedrohung nach §241 StGB ein; Erpressung nach §253 StGB prüft die Polizei bei Vermögensbezug. Ich warne Kollegen, notiere Wortlaut, Beschreibung und Kennzeichen und übergebe Bericht und Video unverändert. Prävention nach TOP: bruchsichere Verglasung und stiller Alarm, Kennzeichenerkennung und Zwei-Personen-Regel sowie Deeskalations- und Notfalltraining.“",
 examFa:"پاسخ مدل: در اتاقک قفل بمان، فاصله بگیر، آلارم بی‌صدا و پلیس و مرکز کنترل را خبر کن؛ دروازه و فیلم را دست نزن. تهدید §240 و §241 است و §253 در صورت مالی بررسی می‌شود. همکار را هشدار بده، متن و مشخصات و پلاک را ثبت و گزارش و فیلم را تحویل بده. پیشگیری TOP: شیشه ضدضربه و آلارم، پلاک‌خوان و دو نفر و آموزش."},
{id:"hannah",img:"assets/nothilfe.webp",start:80,
 titleDe:"Level 14 · Hannah Zimmermann – Hilfeleistung",titleFa:"مرحله ۱۴ · هانا زیمرمن – کمک‌رسانی",
 npc:"Hannah Zimmermann, filmende Zeugin",npcFa:"هانا زیمرمن، شاهد فیلم‌بردار",
 introDe:"Ein Mann liegt bewusstlos im Bahnhof. Hannah filmt, sagt „Geht mich nichts an“ und blockiert den Weg.",
 introFa:"مردی در ایستگاه بیهوش افتاده؛ هانا فیلم می‌گیرد، می‌گوید «به من ربطی ندارد» و مسیر را بسته است. کمک اولیه و ۱۱۲ قبل از بحث حقوقی.",
 rounds:[
  {npcDe:"(Mann liegt reglos. Hannah filmt aus nächster Nähe.)",npcFa:"(مرد بی‌حرکت افتاده و هانا از نزدیک فیلم می‌گیرد.)",
   qDe:"Erste Hilfe und Notruf?",qFa:"کمک اولیه و تماس اضطراری؟",
   choices:[
    C("Zuerst Hannah lange über §323c StGB belehren.","اول مدت طولانی درباره §323c به هانا درس بده.",16,"Rechtliche Belehrung rettet niemanden. Bewusstsein und Atmung prüfen, 112 rufen, Hilfe leisten.","درس حقوقی کسی را نجات نمی‌دهد؛ هوشیاری و تنفس، ۱۱۲ و کمک."),
    C("Eigenschutz beachten, Bewusstsein und Atmung prüfen, laut um Hilfe rufen, eine konkrete Person zum Notruf 112 und AED schicken. Bei normaler Atmung stabile Seitenlage, bei fehlender Atmung Herzdruckmassage beginnen.","حفاظت خود، بررسی هوشیاری و تنفس، صدا زدن کمک، فرستادن فرد مشخص برای ۱۱۲ و دستگاه AED. تنفس عادی: وضعیت بهبودی؛ بدون تنفس: ماساژ قلبی.",-18,"Erste Hilfe zuerst: prüfen, rufen, drücken/AED oder stabile Seitenlage. Konkrete Personen beauftragen.","اول کمک اولیه: بررسی، تماس، ماساژ و AED یا وضعیت بهبودی؛ فرد مشخص را مأمور کن."),
    C("Mann als Betrunkenen liegen lassen und weitergehen.","مرد را به‌عنوان مست رها کن و برو.",24,"Bewusstlosigkeit kann lebensgefährlich sein. Unterlassene Hilfeleistung §323c StGB droht.","بیهوشی می‌تواند مرگبار باشد؛ خودداری از کمک §323c مطرح است.")]},
  {npcDe:"„Ich filme nur. Er ist bestimmt betrunken und schläft.“",npcFa:"«فقط فیلم می‌گیرم؛ حتماً مست است و خوابیده.»",
   qDe:"Filmen stoppen und Weg frei machen?",qFa:"فیلم‌برداری و مسیر را آزاد کنی؟",
   choices:[
    C("Handy aus der Hand reißen und Video selbst löschen.","گوشی را از دستش بکش و فیلم را خودت پاک کن.",20,"Kein Recht, Handy zu entreißen oder Daten zu löschen. Auffordern, Polizei informieren und Personalien sichern lassen.","حق گرفتن گوشی یا پاک‌کردن داده نداری؛ تذکر بده، پلیس و ثبت مشخصات."),
    C("Ruhig, aber bestimmt: „Bitte hören Sie auf zu filmen und machen Sie den Weg für Rettungskräfte frei. Helfen Sie mir bitte, die Leute zurückzuhalten.“ Publikum zurückführen und Sichtschutz schaffen.","آرام و قاطع: «لطفاً فیلم‌برداری را متوقف و مسیر امداد را باز کنید؛ کمک کنید مردم عقب بمانند.» جمعیت را عقب ببر و حریم بساز.",-17,"Würde des Hilflosen schützen. Filmen kann §201a StGB verletzen; Weg und Sichtschutz sind praktisch entscheidend.","کرامت فرد بی‌دفاع را حفظ کن؛ فیلم می‌تواند §201a باشد و مسیر و حریم عملی مهم است."),
    C("Hannah vor allen als herzlos beschimpfen.","هانا را جلوی همه بی‌رحم خطاب کن.",16,"Beschimpfung eskaliert und hilft dem Bewusstlosen nicht.","توهین تنش می‌سازد و به بیهوش کمک نمی‌کند.")]},
  {npcDe:"Der Mann atmet, bleibt aber bewusstlos. Schaulustige drängen näher.",npcFa:"مرد نفس می‌کشد ولی بیهوش است؛ تماشاچیان نزدیک‌تر می‌شوند.",
   qDe:"Betreuung bis Rettungsdienst?",qFa:"مراقبت تا آمبولانس؟",
   choices:[
    C("Stabile Seitenlage kontrollieren, Atmung weiter beobachten, warm halten, Rettungsweg frei halten und bei Verschlechterung erneut 112 informieren. Übergabe mit Uhrzeit und Beobachtungen vorbereiten.","وضعیت بهبودی و تنفس را کنترل کن، گرم نگه دار، مسیر را باز و در بدترشدن دوباره ۱۱۲ بزن؛ تحویل با ساعت و مشاهده آماده کن.",-18,"Beobachten, schützen, übergeben. Bewusstlose nie allein lassen.","مشاهده، حفاظت و تحویل؛ بیهوش را تنها نگذار."),
    C("Ihm Wasser in den Mund geben, damit er wach wird.","آب در دهانش بریز تا بیدار شود.",22,"Erstickungsgefahr bei Bewusstlosen. Nichts in den Mund geben.","خطر خفگی در بیهوش؛ چیزی در دهان نریز."),
    C("Fotos für den Bericht aus nächster Nähe machen.","برای گزارش از نزدیک عکس بگیر.",16,"Würde und Datenschutz verletzen; Bericht braucht Beobachtungen, keine Bloßstellung.","کرامت و حریم داده نقض می‌شود؛ گزارش مشاهده می‌خواهد نه تحقیر.")]},
  {npcDe:"Rettungsdienst übernimmt. Hannah will gehen.",npcFa:"آمبولانس تحویل می‌گیرد و هانا می‌خواهد برود.",
   qDe:"Rechtliche Einordnung und Abschluss?",qFa:"تشخیص حقوقی و پایان؟",
   choices:[
    C("Personalien nur über Polizei/Bundespolizei sichern lassen, Vorfall sachlich dokumentieren. Rechtlich: Unterlassene Hilfeleistung §323c StGB, wenn Hilfe zumutbar war; Filmen eines Hilflosen kann §201a StGB sein. TOP: AED- und Erste-Hilfe-Schilder, freie Rettungswege und jährliches Erste-Hilfe-Training.","مشخصات را فقط پلیس بگیرد و حادثه را منطقی ثبت کن. حقوقی: خودداری از کمک §323c اگر کمک ممکن بود و فیلم فرد بی‌دفاع می‌تواند §201a باشد. TOP: تابلو AED و کمک اولیه، مسیر باز و آموزش سالانه.",-16,"Dokumentation und Polizei statt Selbstjustiz; Prävention nach TOP verbessert Hilfe im Ernstfall.","ثبت و پلیس به‌جای انتقام؛ پیشگیری TOP کمک واقعی را بهتر می‌کند."),
    C("Hannah festhalten, bis sie sich entschuldigt.","هانا را نگه دار تا عذرخواهی کند.",18,"Kein Festnahmerecht für eine Entschuldigung; §127 StPO braucht frische Tat und weitere Voraussetzungen.","برای عذرخواهی حق بازداشت نداری؛ §127 شرایط محدود دارد."),
    C("Nichts dokumentieren, der Mann lebt ja.","چیزی ثبت نکن، مرد زنده است.",12,"Ohne Bericht fehlen Übergabe, Zeugen und rechtliche Klärung.","بدون گزارش تحویل، شاهد و روشن‌شدن حقوقی نیست.")]},
 ],
 analysisDe:"Herr Weber: Bei Hannah zählt zuerst das Leben: Bewusstsein und Atmung prüfen, 112, AED, stabile Seitenlage oder Herzdruckmassage. Filmen stoppen und Sichtschutz schaffen, aber kein Handy entreißen. §323c StGB und §201a StGB erst nach der Hilfe einordnen.",
 analysisFa:"هر وبر: در پرونده هانا اول جان مهم است: هوشیاری و تنفس، ۱۱۲، AED، وضعیت بهبودی یا ماساژ قلبی. فیلم را متوقف و حریم بساز، ولی گوشی را نگیر. §323c و §201a بعد از کمک تشخیص داده می‌شوند.",
 examDe:"Modellantwort IHK: „Ich prüfe Bewusstsein und Atmung, rufe laut um Hilfe, beauftrage eine konkrete Person mit Notruf 112 und AED und beginne bei fehlender Atmung mit Herzdruckmassage; bei normaler Atmung bringe ich den Mann in stabile Seitenlage und beobachte ihn. Ich fordere Hannah ruhig auf, das Filmen zu stoppen und den Rettungsweg frei zu machen, schaffe Sichtschutz und entreiße kein Handy. Rechtlich kommen unterlassene Hilfeleistung nach §323c StGB und Verletzung des höchstpersönlichen Lebensbereichs nach §201a StGB in Betracht. Ich dokumentiere und übergebe an Rettungsdienst und Polizei. Prävention nach TOP: AED- und Erste-Hilfe-Beschilderung, freie Rettungswege und jährliches Erste-Hilfe-Training.“",
 examFa:"پاسخ مدل: هوشیاری و تنفس را بررسی، کمک صدا بزن، فرد مشخص را برای ۱۱۲ و AED بفرست؛ بدون تنفس ماساژ و با تنفس عادی وضعیت بهبودی و مشاهده. از هانا آرام بخواه فیلم و مسیر را آزاد کند، حریم بساز و گوشی را نگیر. حقوقی §323c و §201a مطرح است؛ ثبت و تحویل به آمبولانس و پلیس. پیشگیری TOP: تابلو AED، مسیر باز و آموزش سالانه."},
{id:"dennis",img:"assets/fire.webp",start:84,
 titleDe:"Level 15 · Dennis Kraus – Notrufeinrichtungen",titleFa:"مرحله ۱۵ · دنیس کراوس – تجهیزات هشدار",
 npc:"Dennis Kraus am Druckknopfmelder",npcFa:"دنیس کراوس کنار شستی اعلام حریق",
 introDe:"Dennis hat die Scheibe des Druckknopfmelders zerbrochen und einen Feuerlöscher im Fluchtweg entleert.",
 introFa:"دنیس شیشه شستی اعلام حریق را شکسته و کپسول را در راه خروج خالی کرده است. اول آتش واقعی، مسیر فرار و هشدار را بررسی کن.",
 rounds:[
  {npcDe:"(Alarm läuft, Pulver liegt im Fluchtweg. Dennis steht daneben.)",npcFa:"(آلارم فعال است، پودر در راه خروج ریخته و دنیس کنار آن ایستاده.)",
   qDe:"Echten Brand und Gefahr prüfen?",qFa:"آتش واقعی و خطر را بررسی کنی؟",
   choices:[
    C("Alarm sofort selbst abschalten, war bestimmt nur Spaß.","آلارم را خودت خاموش کن، حتماً شوخی بوده.",22,"Alarm nie eigenmächtig als Fehlalarm abtun. Brand prüfen, Leitstelle/Feuerwehr informieren und Evakuierung nach Plan.","آلارم را خودسرانه خطا ندان؛ آتش، مرکز کنترل و آتش‌نشانی و تخلیه طبق برنامه."),
    C("Bereich schnell auf Rauch/Feuer prüfen, Personen aus dem Gefahrenbereich führen, NSL und Feuerwehr 112 informieren und Alarm nur nach Dienstanweisung/Feuerwehr zurücksetzen. Rutschigen Fluchtweg absperren und Alternativweg öffnen.","محل را سریع برای دود و آتش بررسی کن، افراد را دور کن، مرکز کنترل و آتش‌نشانی ۱۱۲ را خبر کن و آلارم را فقط طبق دستور یا آتش‌نشانی برگردان. راه لغزنده را ببند و مسیر جایگزین باز کن.",-18,"Personenschutz, Brandprüfung, 112/NSL und sicherer Fluchtweg zuerst.","حفاظت افراد، بررسی آتش، ۱۱۲ و مرکز کنترل و راه امن اول است."),
    C("Dennis sofort durch das Pulver jagen.","دنیس را فوراً در پودر تعقیب کن.",20,"Rutsch- und Verletzungsgefahr; Eigenschutz und Absicherung zuerst.","خطر لغزش و آسیب؛ حفاظت خود و ایمن‌سازی اول.")]},
  {npcDe:"„War doch nur ein Scherz. Der Löscher war sowieso alt.“",npcFa:"«فقط شوخی بود؛ کپسول هم قدیمی بود.»",
   qDe:"Straftaten einordnen?",qFa:"جرم‌ها را تشخیص بدهی؟",
   choices:[
    C("Ruhig bleiben und sachlich einordnen: Missbrauch von Notrufen und Beeinträchtigung von Nothilfemitteln §145 StGB sowie Sachbeschädigung §303 StGB kommen in Betracht. Zeugen sichern und Polizei rufen.","آرام بمان و منطقی تشخیص بده: سوءاستفاده از هشدار و آسیب به تجهیزات امدادی §145 و تخریب اموال §303 مطرح است؛ شاهد و پلیس.",-17,"§145 StGB schützt Notruf- und Rettungseinrichtungen; §303 StGB das Eigentum. Scherz ist keine Rechtfertigung.","§145 تجهیزات هشدار و نجات و §303 مالکیت را حفظ می‌کند؛ شوخی توجیه نیست."),
    C("Ihm glauben und den Löscher wieder an die Wand hängen.","باور کن و کپسول را دوباره روی دیوار بگذار.",18,"Entleerter Löscher ist im Ernstfall nutzlos; Ersatz und Prüfung organisieren.","کپسول خالی در حادثه واقعی بی‌فایده است؛ جایگزین و بررسی لازم است."),
    C("Dennis öffentlich als Brandstifter beschimpfen.","دنیس را عمومی آتش‌افروز خطاب کن.",16,"Keine Vorverurteilung; §306 StGB braucht ein in Brand gesetztes Objekt. Fakten und Polizei entscheiden.","محکوم‌کردن زودهنگام نکن؛ §306 نیازمند آتش‌گرفتن موضوع مشخص است؛ واقعیت و پلیس تصمیم می‌گیرد.")]},
  {npcDe:"Dennis will weggehen, seine Identität ist unbekannt. Kollegen sind da.",npcFa:"دنیس می‌خواهد برود، هویتش معلوم نیست و همکاران حاضرند.",
   qDe:"Festhalten und Spuren sichern?",qFa:"نگه‌داشتن و حفظ آثار؟",
   choices:[
    C("Mit Kollegen Abstand halten, Polizei 110 rufen und nur bei frischer Tat, unbekannter Identität und Fluchtgefahr verhältnismäßig nach §127 Abs. 1 StPO festhalten. Melder, Löscher und Video nicht verändern, Bereich absperren.","با همکار فاصله بگیر، پلیس ۱۱۰ را صدا بزن و فقط جرم تازه، هویت نامعلوم و خطر فرار متناسب طبق §127 نگه دار. شستی، کپسول و فیلم را تغییر نده و محل را ببند.",-18,"§127 StPO eng auslegen; Spurensicherung und Eigenschutz nicht vergessen.","§127 محدود است؛ حفظ آثار و حفاظت خود را فراموش نکن."),
    C("Dennis durchsuchen und sein Handy als Pfand nehmen.","دنیس را تفتیش و گوشی را گرو بگیر.",24,"Keine Durchsuchung und kein Pfandrecht durch den Sicherheitsdienst.","نگهبان تفتیش و حق گروگرفتن ندارد."),
    C("Pulver sofort wegwischen und Löscher entsorgen.","پودر را فوراً پاک و کپسول را دور بینداز.",14,"Spuren und Beweise gehen verloren; Reinigung erst nach Freigabe und sicherer Absperrung.","آثار و مدرک از بین می‌رود؛ پاک‌سازی بعد از اجازه و بستن امن محل.")]},
  {npcDe:"Feuerwehr gibt Entwarnung. Leitung fragt nach Wiederherstellung und Prävention.",npcFa:"آتش‌نشانی پایان خطر را اعلام می‌کند؛ مدیریت بازسازی و پیشگیری می‌خواهد.",
   qDe:"Wiederherstellung und TOP?",qFa:"بازسازی و TOP چیست؟",
   choices:[
    C("Fluchtweg fachgerecht reinigen lassen, Löscher ersetzen/prüfen, Melder instand setzen und Vorfall dokumentieren. TOP: Schutzabdeckung mit lokalem Alarm (technisch), Plomben und tägliche Sichtkontrolle (organisatorisch), Unterweisung zu §145 und Brandschutz (personenbezogen).","راه خروج را تخصصی پاک، کپسول را جایگزین یا بررسی و شستی را تعمیر و حادثه را ثبت کن. TOP: پوشش محافظ با آلارم محلی، پلمب و کنترل روزانه، آموزش §145 و آتش‌نشانی.",-16,"Sicherheit wiederherstellen, dokumentieren und Prävention nach TOP umsetzen.","امنیت را برگردان، ثبت کن و پیشگیری TOP اجرا کن."),
    C("Entleerten Löscher stehen lassen, Hauptsache er sieht gut aus.","کپسول خالی را بگذار، مهم ظاهرش است.",18,"Schein-Sicherheit ist gefährlich; funktionsfähige Löschmittel sind Pflicht.","امنیت ظاهری خطرناک است؛ وسیله خاموش‌کننده سالم لازم است."),
    C("Alle Druckknopfmelder abkleben, damit niemand sie benutzt.","همه شستی‌ها را بچسبان تا کسی استفاده نکند.",22,"Notrufeinrichtungen müssen jederzeit erreichbar bleiben; Abkleben gefährdet Leben.","تجهیزات هشدار باید همیشه در دسترس باشد؛ چسباندن جان را خطر می‌اندازد.")]},
 ],
 analysisDe:"Herr Weber: Bei Dennis zuerst echten Brand ausschließen, Personen schützen, 112/NSL informieren und Fluchtweg sichern. Rechtlich §145 und §303 StGB, nicht automatisch §306. Alarm nur nach Anweisung zurücksetzen, Spuren sichern und Löschmittel sofort wieder funktionsfähig machen.",
 analysisFa:"هر وبر: در پرونده دنیس اول آتش واقعی را رد کن، افراد را حفاظت، ۱۱۲ و مرکز کنترل را خبر و راه خروج را امن کن. حقوقی §145 و §303 است، نه خودکار §306. آلارم را فقط طبق دستور برگردان، آثار را حفظ و کپسول را سالم کن.",
 examDe:"Modellantwort IHK: „Ich prüfe schnell, ob Rauch oder Feuer vorhanden ist, führe Personen aus dem Gefahrenbereich, informiere NSL und Feuerwehr 112 und setze den Alarm nur nach Dienstanweisung oder Feuerwehr zurück. Den rutschigen Fluchtweg sperre ich ab und öffne einen Alternativweg. Rechtlich kommen Missbrauch von Notrufen und Beeinträchtigung von Nothilfemitteln nach §145 StGB sowie Sachbeschädigung nach §303 StGB in Betracht. Ich sichere Zeugen, Video und Spuren, rufe die Polizei und halte Dennis nur bei frischer Tat, unbekannter Identität und Fluchtgefahr verhältnismäßig nach §127 Abs. 1 StPO fest. Danach lasse ich Fluchtweg reinigen, Löscher ersetzen und Melder instand setzen. Prävention nach TOP: Schutzabdeckung mit lokalem Alarm, Plomben und tägliche Sichtkontrolle sowie Unterweisung zu §145 StGB und Brandschutz.“",
 examFa:"پاسخ مدل: دود و آتش را بررسی، افراد را دور، مرکز کنترل و ۱۱۲ را خبر و آلارم را فقط طبق دستور برگردان؛ راه لغزنده را ببند و جایگزین باز کن. حقوقی §145 و §303 مطرح است. شاهد، فیلم و آثار را حفظ، پلیس را صدا بزن و §127 فقط با شرایطش. راه را پاک، کپسول را جایگزین و شستی را تعمیر کن. پیشگیری TOP: پوشش آلارم‌دار، پلمب و کنترل روزانه و آموزش."}
);

/* ---- German exam writing per level ---- */
const GWRITE={
einlass:{taskDe:"Schreiben Sie Ihre Antwort wie in der IHK-Prüfung: Wie verhalten Sie sich bei dem Besucher ohne Ausweis? (5–8 Sätze)",taskFa:"مثل امتحان IHK بنویس: با مراجعه‌کننده بدون کارت چطور رفتار می‌کنی؟ ۵ تا ۸ جمله آلمانی.",keys:[["Sicherheitsabstand|Abstand","فاصله ایمن"],["ruhig|ruhige Stimme","صدای آرام"],["Ich-Botschaft|Ich verstehe","پیام «من» / درک"],["aktiv zuhören|aktives Zuhören|zuhören","گوش‌دادن فعال"],["Hausrecht|Zutrittsregel|Anmeldung","حق صاحب‌خانه / قانون ورود / ثبت"],["Alternative|Empfangsbereich|warten","پیشنهاد جایگزین / انتظار در پذیرش"],["Schichtleiter|Vorgesetzte","سرپرست شیفت"],["dokumentieren|Wachbuch|notieren","ثبت در دفتر نگهبانی"]]},
alkohol:{taskDe:"Schreiben Sie Ihre Antwort wie in der IHK-Prüfung: Wie deeskalieren Sie den alkoholisierten Fahrgast und schützen andere? (5–8 Sätze)",taskFa:"مثل امتحان بنویس: مسافر مست را چطور آرام و از دیگران حفاظت می‌کنی؟ ۵ تا ۸ جمله.",keys:[["Abstand|Sicherheitsabstand","فاصله ایمن"],["kein Körperkontakt|Körperkontakt vermeiden|nicht anfassen","بدون تماس بدنی"],["ruhig|kurze Sätze|einfache Sätze","آرام و جمله کوتاه"],["Beleidigung nicht persönlich|nicht persönlich nehmen","توهین را شخصی نگرفتن"],["Fahrgäste schützen|Personen schützen|Gefahrenzone","حفاظت از مسافران"],["Bundespolizei|Polizei|110","پلیس فدرال / پلیس"],["Hilfe anbieten|Wasser|beobachten","پیشنهاد کمک و مشاهده"],["dokumentieren|Bericht|melden","ثبت و گزارش"]]},
ohren:{taskDe:"Schreiben Sie Ihre Antwort wie in der IHK-Prüfung: Erklären Sie Ihr Verhalten bei der Ticketkontrolle mit dem 4-Ohren-Modell. (5–8 Sätze)",taskFa:"مثل امتحان بنویس: رفتارت در کنترل بلیت را با مدل چهار گوش توضیح بده. ۵ تا ۸ جمله.",keys:[["Sachinhalt","محتوای واقعی"],["Selbstoffenbarung|Gefühl","خودافشایی / احساس"],["Beziehungsebene|Beziehung","سطح رابطه"],["Appell","درخواست پنهان"],["ruhig|sachlich","آرام و منطقی"],["Automat prüfen|defekten Automaten|prüfen","بررسی دستگاه خراب"],["Fahrpreisnacherhebung|Nacherhebung|Einspruch","جریمه و اعتراض"],["keinen Zwang|kein Zwang|Bundespolizei","بدون اجبار / پلیس فدرال"]]},
panik:{taskDe:"Schreiben Sie Ihre Antwort wie in der IHK-Prüfung: Wie führen Sie die Menge bei Rauch und Panikgefahr? (5–8 Sätze)",taskFa:"مثل امتحان بنویس: هنگام دود و خطر وحشت جمعیت را چطور هدایت می‌کنی؟ ۵ تا ۸ جمله.",keys:[["kurze Anweisungen|positive Anweisungen|klare Anweisungen","دستور کوتاه، مثبت و روشن"],["Ausgang|Sammelplatz","خروجی / محل تجمع"],["Rettungsweg|Rettungsgasse","مسیر نجات"],["112|Feuerwehr|Notruf","۱۱۲ / آتش‌نشانی"],["Stopp|stehen bleiben|Gestürzten","توقف و کمک به افتاده"],["Kinder|Mutter|Angehörige","کودکان و بستگان"],["informieren|Information|Gerüchte","اطلاع‌رسانی علیه شایعه"],["dokumentieren|Bericht","ثبت عملیات"]]},
kultur:{taskDe:"Schreiben Sie Ihre Antwort wie in der IHK-Prüfung: Wie verhalten Sie sich interkulturell kompetent in der Unterkunft? (5–8 Sätze)",taskFa:"مثل امتحان بنویس: در مرکز اقامت چطور با شایستگی بین‌فرهنگی رفتار می‌کنی؟ ۵ تا ۸ جمله.",keys:[["einfache Sätze|langsam|einfache Sprache","جمله ساده و آرام"],["visualisieren|Piktogramm|zeigen","تصویر و نشان‌دادن"],["Vorurteile|vorurteilsfrei|ohne Vorurteile","بدون پیش‌داوری"],["Gleichbehandlung|gleich behandeln|AGG","رفتار برابر"],["Ausgrenzung|auslachen|schützen","محافظت از طرد و تمسخر"],["Bedürfnis|Familie|verstehen","نیاز واقعی و خانواده"],["Sozialbetreuung|Dolmetscher|Sprachhilfe","مددکار و مترجم"],["neutral dokumentieren|dokumentieren","ثبت خنثی"]]},
marcus:{taskDe:"Schreiben Sie wie in der IHK-Prüfung: Ordnen Sie Marcus' Verhalten rechtlich ein, beschreiben Sie Ihre Maßnahmen und Prävention nach TOP. (6–9 Sätze)",taskFa:"مثل امتحان بنویس: رفتار مارکوس را حقوقی تشخیص بده، اقدام‌ها و پیشگیری TOP را توضیح بده. ۶ تا ۹ جمله.",keys:[["Diebstahl|242","سرقت §242"],["ruhig ansprechen|Abstand|Beobachtung","خطاب آرام، فاصله و مشاهده"],["nicht durchsuchen|keine Durchsuchung","بدون تفتیش"],["Zeugen|Kollegen","شاهد و همکار"],["Polizei|110","پلیس ۱۱۰"],["127|vorläufige Festnahme|Fluchtgefahr","بازداشت موقت §127 و خطر فرار"],["Video sichern|Beweise|Bericht","حفظ فیلم، مدرک و گزارش"],["TOP|Warensicherung|Schulung","پیشگیری TOP، تگ ضدسرقت و آموزش"]]},
kevin:{taskDe:"Schreiben Sie wie in der IHK-Prüfung: Wie deeskalieren Sie Kevin, üben das Hausrecht aus und ordnen Beleidigung/Hausfriedensbruch ein? Nennen Sie TOP. (6–9 Sätze)",taskFa:"مثل امتحان بنویس: کوین را چطور آرام، حق صاحب‌خانه را اجرا و توهین و ورود غیرمجاز را تشخیص می‌دهی؟ TOP را بنویس. ۶ تا ۹ جمله.",keys:[["Sicherheitsabstand|Abstand","فاصله ایمن"],["Ich-Botschaft|ruhig","پیام «من» و آرامش"],["Hausrecht|Besitzdiener","حق صاحب‌خانه و نماینده تصرف"],["Hausverbot|Zeugen","ممنوعیت ورود جلوی شاهد"],["185|Beleidigung","توهین §185"],["123|Hausfriedensbruch","ورود غیرمجاز §123"],["32|Notwehr|gegenwärtigen Angriff","دفاع §32 فقط حمله فعلی"],["TOP|Ticketkontrolle|Deeskalationstraining","پیشگیری TOP و آموزش آرام‌سازی"]]},
timo:{taskDe:"Schreiben Sie wie in der IHK-Prüfung: Erste Hilfe, Arbeitsunfall/Wegeunfall, Meldungen und Prävention nach TOP bei Timo. (6–9 Sätze)",taskFa:"مثل امتحان بنویس: کمک اولیه، حادثه کار و مسیر، گزارش‌ها و پیشگیری TOP برای تیمو. ۶ تا ۹ جمله.",keys:[["Erste Hilfe|112|ruhigstellen","کمک اولیه، ۱۱۲ و ثابت‌کردن"],["Arbeitsunfall|8 Abs. 1|§8","حادثه کار §8 بند۱"],["Wegeunfall|8 Abs. 2|Kaffeeabstecher","حادثه مسیر و انحراف قهوه"],["Verbandbuch","دفتر پانسمان"],["193|Unfallanzeige|drei Kalendertagen","گزارش حادثه §193 و بیش از سه روز"],["Sicherheitsbeauftragten|22 SGB VII","مسئول ایمنی §22"],["DGUV|PSA|Vorschrift 1","DGUV و تجهیزات ایمنی"],["TOP|rutschfeste|Unterweisung","پیشگیری TOP، مسیر ضدلغزش و آموزش"]]},
lena:{taskDe:"Schreiben Sie wie in der IHK-Prüfung: Eigenschutz, Spurensicherung, rechtliche Einordnung und Prävention nach TOP bei Lena. (6–9 Sätze)",taskFa:"مثل امتحان بنویس: حفاظت خود، حفظ آثار، تشخیص حقوقی و پیشگیری TOP برای لنا. ۶ تا ۹ جمله.",keys:[["Eigenschutz|nicht verfolgen|sicherer Entfernung","حفاظت خود و عدم تعقیب خطرناک"],["Beschreibung|Fluchtrichtung|Uhrzeit","مشخصات، مسیر فرار و ساعت"],["Polizei|110","پلیس ۱۱۰"],["Spurensicherung|nichts anfassen|absperren","حفظ آثار، دست‌نزدن و بستن محل"],["303|Sachbeschädigung","تخریب اموال §303"],["123|Hausfriedensbruch","ورود غیرمجاز §123"],["855|Besitzdiener","نماینده تصرف §855"],["TOP|Bewegungsmelder|Patrouillen","پیشگیری TOP، سنسور و گشت"]]},
arnold:{taskDe:"Schreiben Sie wie in der IHK-Prüfung: Zutrittsverweigerung, Ausweismissbrauch, Datenschutz und Prävention nach TOP bei Dr. Arnold. (6–9 Sätze)",taskFa:"مثل امتحان بنویس: منع ورود، سوءاستفاده کارت، حریم داده و پیشگیری TOP برای دکتر آرنولد. ۶ تا ۹ جمله.",keys:[["Zutritt verweigern|eigener Ausweis|Registrierung","منع ورود، کارت شخصی و ثبت"],["höflich|bestimmt|Grenze","مؤدب، قاطع و مرز"],["IT-Leiter|Schichtleiter","مدیر IT و سرپرست"],["281|Missbrauch von Ausweispapieren","سوءاستفاده مدارک §281"],["267|Urkundenfälschung","جعل سند §267"],["Datenschutz|keine privaten Kopien|nötige Daten","حریم داده و بدون کپی خصوصی"],["Polizei|Straftatverdacht|dokumentieren","پلیس، ظن جرم و ثبت"],["TOP|Zwei-Faktor|Social Engineering","پیشگیری TOP، دو مرحله‌ای و مهندسی اجتماعی"]]}
};

Object.assign(GWRITE,{
sophia:{taskDe:"Schreiben Sie wie in der IHK-Prüfung: Betrug/Trickdiebstahl bei Sophia, Ihre Maßnahmen, Beweissicherung und Prävention nach TOP. (6–9 Sätze)",taskFa:"مثل امتحان بنویس: کلاهبرداری یا سرقت با ترفند سوفیا، اقدام‌ها، حفظ مدرک و پیشگیری TOP. ۶ تا ۹ جمله.",keys:[["263|Betrug|Täuschung","کلاهبرداری §263 و فریب"],["Irrtum|Vermögensverfügung|Schaden","اشتباه، تحویل مال و خسارت"],["242|Trickdiebstahl|Wegnahme","سرقت §242 و برداشتن"],["Auszahlung stoppen|keine Herausgabe|prüfen","توقف پرداخت و بررسی"],["Bon|Etikett|Video sichern","حفظ رسید، برچسب و فیلم"],["Zeugen|Marktleitung|Polizei","شاهد، مدیر و پلیس"],["127|Fluchtgefahr|unbekannte Identität","بازداشت §127 و خطر فرار"],["TOP|Vier-Augen|Liefercode","پیشگیری TOP، چهار چشم و کد تحویل"]]},
lukas:{taskDe:"Schreiben Sie wie in der IHK-Prüfung: Unterschlagung, Datenschutz, Meldung und Prävention nach TOP bei Lukas. (6–9 Sätze)",taskFa:"مثل امتحان بنویس: خیانت در امانت، حریم داده، گزارش و پیشگیری TOP برای لوکاس. ۶ تا ۹ جمله.",keys:[["246|Unterschlagung","خیانت در امانت §246"],["kein Diebstahl|keine Wegnahme|anvertraut","بدون سرقت و ربودن، مال امانی"],["neutral|Einsatzleiter|Geschäftsleitung","بی‌طرفی و خبر سرپرست و مدیریت"],["nicht durchsuchen|keine Durchsuchung|Spind","بدون تفتیش کمد"],["Wachbuch|dokumentieren|Beobachtung","ثبت مشاهده در دفتر"],["Codes sperren|Datenschutz|DSGVO","بستن کدها و حریم داده"],["Seriennummer|Ausgabe|Rückgabe","شماره سریال و تحویل و برگشت"],["TOP|Handyverbot|Unterweisung","پیشگیری TOP، ممنوعیت گوشی و آموزش"]]},
viktor:{taskDe:"Schreiben Sie wie in der IHK-Prüfung: Eigenschutz, Nötigung/Bedrohung, Alarmierung, Dokumentation und TOP bei Viktor. (6–9 Sätze)",taskFa:"مثل امتحان بنویس: حفاظت خود، اجبار و تهدید، هشدار، ثبت و TOP برای ویکتور. ۶ تا ۹ جمله.",keys:[["Eigenschutz|verriegelt|Abstand","حفاظت خود، قفل و فاصله"],["stiller Alarm|Überfallmeldeanlage|NSL","آلارم بی‌صدا و مرکز کنترل"],["Polizei|110","پلیس ۱۱۰"],["Tor nicht öffnen|Video nicht löschen|nichts löschen","باز نکردن دروازه و پاک نکردن فیلم"],["240|Nötigung","اجبار §240"],["241|Bedrohung","تهدید §241"],["Wortlaut|Kennzeichen|dokumentieren","ثبت متن تهدید و پلاک"],["TOP|bruchsichere Verglasung|Zwei-Personen-Regel","پیشگیری TOP، شیشه ضدضربه و دو نفر"]]},
hannah:{taskDe:"Schreiben Sie wie in der IHK-Prüfung: Erste Hilfe, Filmen, §323c/§201a, Übergabe und Prävention nach TOP. (6–9 Sätze)",taskFa:"مثل امتحان بنویس: کمک اولیه، فیلم‌برداری، §323c و §201a، تحویل و پیشگیری TOP. ۶ تا ۹ جمله.",keys:[["Bewusstsein|Atmung prüfen|prüfen","بررسی هوشیاری و تنفس"],["112|Notruf|AED","۱۱۲ و دستگاه AED"],["stabile Seitenlage|Herzdruckmassage","وضعیت بهبودی یا ماساژ قلبی"],["Filmen stoppen|Sichtschutz|Rettungsweg","توقف فیلم، حریم و مسیر نجات"],["kein Handy entreißen|Handy nicht|Polizei","نگرفتن گوشی و پلیس"],["323c|unterlassene Hilfeleistung","خودداری از کمک §323c"],["201a|Hilflosen|höchstpersönlichen","فیلم فرد بی‌دفاع §201a"],["TOP|Erste-Hilfe-Training|AED-Beschilderung","پیشگیری TOP و آموزش کمک اولیه"]]},
dennis:{taskDe:"Schreiben Sie wie in der IHK-Prüfung: Brandprüfung, §145/§303, Fluchtweg, Spurensicherung und Prävention nach TOP bei Dennis. (6–9 Sätze)",taskFa:"مثل امتحان بنویس: بررسی آتش، §145 و §303، راه خروج، حفظ آثار و پیشگیری TOP برای دنیس. ۶ تا ۹ جمله.",keys:[["Brand prüfen|Rauch|Feuer","بررسی دود و آتش"],["112|Feuerwehr|NSL","۱۱۲، آتش‌نشانی و مرکز کنترل"],["Fluchtweg absperren|Alternativweg|rutschig","بستن راه لغزنده و مسیر جایگزین"],["145|Nothilfemitteln|Notrufen","آسیب تجهیزات هشدار §145"],["303|Sachbeschädigung","تخریب اموال §303"],["Spuren sichern|Video|Zeugen","حفظ آثار، فیلم و شاهد"],["127|Fluchtgefahr|Polizei","بازداشت §127 و پلیس"],["TOP|Schutzabdeckung|Plomben","پیشگیری TOP، پوشش محافظ و پلمب"]]}
});

function normDe(x){return String(x).toLowerCase().replace(/ß/g,"ss").replace(/ä/g,"ae").replace(/ö/g,"oe").replace(/ü/g,"ue");}
function checkWriting(){
 const l=GLEVELS[G.li],w=GWRITE[l.id],ta=document.getElementById("writeText");
 const text=(ta?ta.value:"").trim(),n=normDe(text);
 if(text.length<40){document.getElementById("writeMsg").textContent="لطفاً حداقل چند جمله آلمانی بنویس؛ بعد تصحیح می‌شود.";return;}
 const found=[],missing=[];
 const strengths=w.keys.map(k=>window.SemanticScore?SemanticScore.anyMatch(text,k[0]):(k[0].split("|").some(a=>n.includes(normDe(a)))?1:0)); w.keys.forEach((k,i)=>{(strengths[i]>=.55?found:missing).push(k);});
 const sentences=(text.match(/[.!?]+/g)||[]).length;
 const keyPts=Math.round(strengths.reduce((a,x)=>a+x,0)/w.keys.length*16);
 const formPts=(sentences>=4?2:sentences>=2?1:0)+(text.length>=220?2:text.length>=120?1:0);
 const score=Math.min(20,keyPts+formPts);
 if(gstate.writing[l.id]==null||score>gstate.writing[l.id]){gstate.writing[l.id]=score;gsave();}
 G.writeScore=score; gstate.skills.recht=Math.min(100,Math.max(gstate.skills.recht||10,Math.round(score/20*100))); gsave();
 const chip=(k,ok)=>`<span class="wchip ${ok?"ok":"miss"}">${ok?"✓":"✗"} ${gesc(k[0].split("|")[0])} · ${gesc(k[1])}</span>`;
 if(window.fbAllScore)fbAllScore("umgang",score/20*100,l.analysisFa,{game:"نوشتن Umgang · "+l.titleFa,de:l.examDe,fa:l.examFa,correctDe:l.examDe,explainFa:l.analysisFa});
 document.getElementById("writeResult").innerHTML=`${window.fbAllHtml?fbAllHtml("umgang"):""}
 <div class="gscore">نمره نوشتن: ${score}/20</div>
 <p class="gsub" style="text-align:center">${score>=16?"عالی؛ در سطح امتحان فاخ‌کرفت.":score>=10?"خوب است؛ مفهوم‌های جاافتاده را با جمله خودت اضافه کن.":"دوباره با مدل مقایسه کن و مفهوم‌ها را با جمله خودت بنویس."}<br>جمله‌ها: ${sentences} · مفهوم درست با جمله خودت: ${found.length}/${w.keys.length}</p>
 <div class="wbox"><b>مفهوم‌های امتحانی (مترادف و بازنویسی هم قبول است)</b><div class="wchips">${found.map(k=>chip(k,true)).join("")}${missing.map(k=>chip(k,false)).join("")}</div></div>
 <div class="compare"><div class="wbox"><b>جواب تو</b><p dir="ltr" style="text-align:left">${gesc(text)}</p></div>
 <div class="model"><b>پاسخ مدل امتحان IHK</b><br><span dir="ltr">${gesc(l.examDe)}</span><br><span dir="rtl">${gesc(l.examFa)}</span></div></div>
 <div class="weber"><b>توضیح فارسی Herr Weber</b><br><span dir="rtl">${gesc(l.analysisFa)}</span></div>`;
 document.getElementById("writeResult").scrollIntoView({behavior:"smooth"});
}



/* ---- v18 Strafanzeige legal panel ---- */
const GLEGAL={
einlass:["Noch kein Delikt; bei Weigerung Hausfriedensbruch / Beleidigung","صرف نداشتن کارت جرم نیست. اگر بعد از اخطار روشن محل را ترک نکند §123 و اگر توهین کند §185 مطرح می‌شود.","Hausrecht; §§123, 185 StGB","§123 و §185 اصولاً Antragsdelikt هستند؛ صاحب حق/فرد توهین‌شده Strafantrag می‌دهد.","رد اتهام: بگو کارت/قرار را داشتی، اخطار خروج روشن نشنیدی یا فوراً محل را ترک کردی؛ شاهد، ساعت ورود و فیلم را درخواست کن."],
alkohol:["Beleidigung; ggf. Körperverletzung durch Schubsen","توهین مشخص به فرد §185؛ هل‌دادن عمدی و آسیب/درد §223. مستی به‌خودی‌خود جرم این پرونده نیست و ممکن است در Schuld بررسی شود.","§§185, 223 StGB; ggf. §§20, 21, 323a StGB","§185 و §223 اصولاً Strafantrag می‌خواهند؛ در §223 دادستان در صورت نفع عمومی می‌تواند بدون Antrag هم تعقیب کند.","رد اتهام: نبودن قصد/تماس، دفاع از خود، اشتباه هویت یا نبود آسیب را با شاهد و فیلم ثابت کن؛ درباره الکل و حادثه بدون وکیل توضیح عجولانه نده."],
ohren:["Erschleichen von Leistungen (Schwarzfahren)","استفاده از حمل‌ونقل بدون پرداخت و با قصد نپرداختن؛ خرابی دستگاه یا بلیت معتبر می‌تواند قصد را رد کند. جریمه قراردادی جدا از جرم است.","§265a StGB","اصولاً Antragsdelikt؛ شرکت حمل‌ونقل Strafantrag می‌دهد. اعتراض به جریمه مسیر جدا دارد.","رد اتهام: بلیت، رسید خرابی دستگاه، تلاش برای خرید و اعتراض کتبی را نگه دار؛ رسید Nacherhebung و مهلت Einspruch را بررسی کن."],
panik:["Kein Strafdelikt der Menge; Gefahrenabwehr / Evakuierung","وحشت جمعیت به‌خودی‌خود جرم نیست. تمرکز روی نجات، مسیر خروج و 112 است؛ فقط رفتار عمدی مشخص مثل بستن راه یا آسیب می‌تواند جداگانه جرم شود.","Brandschutz; §323c StGB nur bei unterlassener Hilfe","برای جمعیت Strafanzeige کلی وجود ندارد. حادثه و اقدام‌ها در گزارش ثبت و به آتش‌نشانی/پلیس تحویل می‌شود.","اگر فردی متهم شد، باید رفتار شخصی، قصد و رابطه آن با آسیب ثابت شود؛ فیلم، دستورهای نگهبان و شاهدان مسیر خروج مهم‌اند."],
kultur:["Kein Delikt durch Sprache/Herkunft; ggf. Beleidigung oder Diskriminierung","نفهمیدن زبان، ملیت یا دین جرم نیست. تمسخر/توهین مشخص می‌تواند §185 باشد و تبعیض ممکن است پیامد مدنی/سازمانی داشته باشد.","AGG; ggf. §185 StGB","§185 اصولاً Strafantrag فرد توهین‌شده را می‌خواهد؛ برای تبعیض، شکایت سازمانی/مدنی جدا از Strafanzeige است.","رد اتهام: متن دقیق گفته، زبان و سوءتفاهم، مترجم و شاهد بی‌طرف را مشخص کن؛ گزارش نباید ملیت یا دین را علت رفتار بداند."],
marcus:["Diebstahl","برداشتن مال منقول دیگری با قصد تملک غیرقانونی؛ عبور از صندوق بدون پرداخت و پنهان‌کردن کالا قرینه مهم است.","§242 StGB; Besitzwehr §859 BGB; Festnahme §127 Abs. 1 StPO","Offizialdelikt؛ پلیس/دادستان رأساً تعقیب می‌کند و پس‌گرفتن شکایت فروشگاه پرونده را خودکار نمی‌بندد. فقط مال کم‌ارزش می‌تواند §248a و Antrag بخواهد.","رد اتهام: رسید پرداخت، اجازه برداشتن، اشتباه کالا یا نبود قصد تملک را با فیلم کامل و شاهد ثابت کن؛ تا دیدن پرونده با وکیل سکوت کن."],
kevin:["Hausfriedensbruch und Beleidigung; ggf. Nötigung/Notwehrlage","ماندن پس از اخطار خروج §123، توهین مشخص §185؛ تهدید/اجبار یا حمله فعلی ارزیابی جدا دارد و Notwehr فقط علیه حمله فعلی و متناسب است.","§§123, 185, 240, 32 StGB; §§855, 859 BGB","§123 و §185 اصولاً Antragsdelikt؛ §240 Offizialdelikt است. Hausverbot اقدام صاحب حق است، نه حکم دادگاه.","رد اتهام: نبود اخطار روشن، ترک فوری محل، نبود توهین یا دفاع متناسب را با شاهد و فیلم نشان بده؛ متن دقیق حرف‌ها مهم است."],
timo:["Arbeitsunfall, kein Strafdelikt des Verletzten","حادثه حین کار §8 Abs.1 SGB VII؛ انحراف خصوصی قهوه می‌تواند Wegeunfall را قطع کند. گزارش به بیمه حادثه است، نه اعلام جرم علیه تیمو.","§8, §193 SGB VII; DGUV Vorschrift 1","Unfallanzeige به Berufsgenossenschaft با Strafanzeige فرق دارد. اگر بیش از ۳ روز ناتوانی باشد کارفرما گزارش می‌دهد.","رد/اصلاح: مسیر مستقیم، زمان، دستور کار، کف خیس، PSA و شاهد را دقیق ثبت کن؛ اگر تقصیر شخص دیگری مطرح شد، وکیل و پرونده جدا لازم است."],
lena:["Sachbeschädigung und Hausfriedensbruch","تغییر/آسیب غیرمجاز نمای ساختمان §303 و ورود به محوطه محصور بدون اجازه §123؛ قوطی و آثار برای Spurensicherung حفظ می‌شود.","§§303, 123 StGB; §855 BGB","هر دو اصولاً Antragsdelikt هستند؛ مالک/صاحب حق Strafantrag می‌دهد. پلیس می‌تواند آثار و هویت را بررسی کند.","رد اتهام: اجازه مالک، نبود آسیب، اشتباه هویت یا نبود ورود را با فیلم و شاهد رد کن؛ به قوطی‌ها دست نزن و بدون وکیل اعتراف نکن."],
arnold:["Missbrauch von Ausweispapieren; ggf. Urkundenfälschung / Hausfriedensbruch","استفاده از کارت دیگری برای فریب ورود §281؛ دست‌کاری سند می‌تواند §267 باشد. صرف ادعای سمت، مجوز ورود به Serverraum نیست.","§§281, 267, 123 StGB; DSGVO","§281 و §267 Offizialdelikt هستند؛ §123 اصولاً Strafantrag می‌خواهد. نقض داده ممکن است گزارش نظارتی جدا داشته باشد.","رد اتهام: اجازه کتبی صاحب کارت/مدیر، کارت شخصی و ثبت ورود را ارائه کن؛ اگر سند دست‌کاری نشده، کارشناسی و فیلم ورودی را با وکیل درخواست کن."],
sophia:["Betrug; alternativ Trickdiebstahl","فریب، ایجاد اشتباه، تحویل داوطلبانه پول/کالا و خسارت مالی ارکان §263 است. اگر مال بدون تحویل داوطلبانه برداشته شود §242 مطرح می‌شود.","§263 StGB; alternativ §242 StGB","Betrug اصولاً Offizialdelikt است؛ خسارت کم‌ارزش می‌تواند Antrag بخواهد. رسید و برچسب مدرک‌اند، نه حکم قطعی.","رد اتهام: رسید واقعی، اشتباه صندوق، نبود قصد فریب یا نبود خسارت را ثابت کن؛ اصل رسید/برچسب و فیلم کامل را از طریق وکیل بخواه."],
lukas:["Unterschlagung","تصاحب غیرقانونی مالی که قبلاً در اختیار/امانت او بوده؛ چون Wegnahme از تصرف دیگری نیست، با Diebstahl فرق دارد. عکس کدها موضوع Datenschutz جداست.","§246 StGB; DSGVO","Offizialdelikt؛ مال کم‌ارزش می‌تواند §248a و Strafantrag بخواهد. گزارش داخلی جای تصمیم دادستان را نمی‌گیرد.","رد اتهام: اجازه استفاده، تحویل ثبت‌شده، اشتباه سریال یا برگشت مال را با اسناد ثابت کن؛ کمد و گوشی را نگهبان بدون رضایت/پلیس تفتیش نمی‌کند."],
viktor:["Nötigung und Bedrohung","تهدید به آسیب برای وادارکردن نگهبان به بازکردن راه/پاک‌کردن فیلم §240 و اعلام جرم آینده علیه جان/آزادی/مال مهم §241 است.","§§240, 241 StGB","هر دو Offizialdelikt هستند؛ پس‌گرفتن حرف شاکی پرونده را خودکار تمام نمی‌کند. متن دقیق تهدید و پلاک حیاتی است.","رد اتهام: نبود تهدید جدی، شوخی روشن بدون قصد اجبار یا اشتباه هویت باید با فیلم و شاهد ثابت شود؛ بدون وکیل توضیح نده و فیلم را پاک نکن."],
hannah:["Unterlassene Hilfeleistung; ggf. Verletzung des höchstpersönlichen Lebensbereichs durch Filmen","در حادثه و خطر، کمک لازم و ممکن بدون خطر جدی برای خود باید انجام شود §323c. فیلم فرد بی‌دفاع می‌تواند §201a باشد؛ تماس 112 و کمک واقعی مهم است.","§§323c, 201a StGB","§323c Offizialdelikt است؛ §201a اصولاً Strafantrag می‌خواهد. نگهبان گوشی را به زور نمی‌گیرد.","رد اتهام: تماس با 112، کمک دیگران، خطر واقعی برای خود یا نبود وضعیت بی‌دفاعی را با زمان تماس و شاهد ثابت کن؛ فیلم را خودسرانه منتشر نکن."],
dennis:["Missbrauch von Notrufen / Beeinträchtigung von Nothilfemitteln und Sachbeschädigung","شکستن شستی و خالی‌کردن کپسول، تجهیزات نجات را بی‌اثر می‌کند §145 و به مال آسیب می‌زند §303؛ شوخی توجیه نیست.","§§145, 303 StGB","§145 Offizialdelikt است؛ §303 اصولاً Strafantrag مالک می‌خواهد. اول بررسی آتش واقعی و ایمنی راه خروج.","رد اتهام: خرابی قبلی، نبود قصد، اشتباه هویت یا اقدام برای نجات واقعی را با فیلم و وضعیت قبلی تجهیزات ثابت کن؛ آثار را دست‌کاری نکن."]
};
function legalPanel(l,open){
 const x=GLEGAL[l.id]; if(!x)return"";
 return `<details class="legalpanel" ${open?"open":""}>
 <summary>⚖️ Strafanzeige · اعلام جرم، اسم جرم و حقوق مظنون</summary>
 <div class="legalgrid">
  <div><b>اسم جرم / وضعیت</b><p dir="ltr">${gesc(x[0])}</p>${faUnder(x[1])}</div>
  <div><b>مشخصات و ارکان پرونده</b><p>${gesc(x[1])}</p></div>
  <div><b>پاراگراف</b><p dir="ltr">${gesc(x[2])}</p>${faUnder("پاراگراف‌های مربوط به این پرونده؛ نام فارسی جرم کنار اصطلاح آلمانی آمده است.")}</div>
  <div><b>Strafantrag یا Offizialdelikt؟</b><p>${gesc(x[3])}</p></div>
 </div>
 <div class="legalbox"><b>Strafanzeige چیست؟</b><p>اعلام واقعیت و ظن جرم به پلیس یا دادستانی است؛ هر کسی می‌تواند بدهد و به‌تنهایی محکومیت نیست. <b>Strafantrag</b> درخواست رسمی فرد صاحب حق برای تعقیب جرم‌های Antragی است و معمولاً باید ظرف ۳ ماه از آگاهی از جرم و مرتکب داده شود. در <b>Offizialdelikt</b> دادستان رأساً تعقیب می‌کند و پس‌گرفتن شکایت، پرونده را خودکار نمی‌بندد.</p></div>
 <div class="legalbox rights"><b>حقوق مظنون هنگام اعلام جرم و بازجویی پلیس</b><ul>
 <li>اتهام مشخص را بشنود؛ حق سکوت دارد و مجبور به اعتراف یا متهم‌کردن خود نیست.</li>
 <li>در هر مرحله می‌تواند وکیل بگیرد؛ وکیل معمولاً هزینه شخصی دارد و Pflichtverteidiger فقط در موارد قانونیِ دفاع ضروری تعیین می‌شود.</li>
 <li>می‌تواند مدرک و شاهد تبرئه‌کننده معرفی کند؛ دسترسی کامل به پرونده معمولاً از راه وکیل است.</li>
 <li>اگر آلمانی را کافی نمی‌فهمد، مترجم و ترجمه اسناد مهم را درخواست کند.</li>
 <li>اتهام را می‌تواند رد کند: «Ich bestreite den Vorwurf und mache ohne Verteidiger keine Aussage.»</li></ul>
 <div class="legalbtns"><button type="button" onclick="legalChoice('lawyer')">⚖️ وکیل می‌خواهم و سکوت می‌کنم</button><button type="button" onclick="legalChoice('deny')">✋ اتهام را رد می‌کنم</button></div>
 <div id="legalChoiceOut" class="legalout"></div></div>
 <div class="legalbox"><b>چطور اتهام این پرونده رد می‌شود؟</b><p>${gesc(x[4])}</p></div>
 <div class="legalbox guard"><b>مرز نگهبان</b><p>نگهبان پلیس نیست و Hoheitsrecht ندارد: بازجویی اجباری، اعتراف‌گیری، تفتیش بدن/کیف/گوشی، گرفتن کارت یا مال به‌عنوان گرو و وعده بستن پرونده ممنوع است. فقط مشاهده، فاصله و Eigenschutz، حفظ فیلم و شاهد، Hausrecht، کمک و خبر پلیس؛ بازداشت موقت فقط با شرایط §127 Abs. 1 StPO، متناسب و تحویل فوری به پلیس.</p></div>
 </details>`;
}
function legalChoice(kind){
 const out=document.getElementById("legalChoiceOut"); if(!out)return;
 out.innerHTML=kind==="lawyer"
 ?"<b>انتخاب درست و امن:</b> <span dir='ltr'>Ich mache von meinem Schweigerecht Gebrauch und möchte einen Verteidiger sprechen.</span>"+faUnder("از حق سکوت استفاده می‌کنم و می‌خواهم با وکیل صحبت کنم.")+"<br>نگهبان باید فشار و سؤال را متوقف کند، پلیس را خبر کند و حق وکیل/مترجم را در گزارش ثبت کند؛ سکوت اعتراف نیست."
 :"<b>رد اتهام:</b> <span dir='ltr'>Ich bestreite den Vorwurf. Bitte sichern Sie Video und Zeugen.</span>"+faUnder("اتهام را رد می‌کنم. لطفاً فیلم و شاهدها را حفظ کنید.")+"<br>ردکردن به‌تنهایی پرونده را نمی‌بندد؛ مدرک تبرئه، شاهد و فیلم کامل باید بررسی شود و توضیح مفصل بهتر است بعد از دیدن پرونده با وکیل باشد.";
}

/* ---- v16 story characters & psychology branching ---- */
const GPROFILES={
einlass:["مراجعه‌کننده خشمگین","ترس از دیررسیدن؛ نیاز: جدی گرفته‌شدن","Sachinhalt + Beziehung"],
alkohol:["مسافر مست","الکل، شرم و تحریک‌پذیری؛ جمله کوتاه","Eigenschutz + Deeskalation"],
ohren:["مسافر معترض بلیت","احساس بی‌عدالتی؛ مدل چهار گوش","4-Ohren-Modell"],
panik:["جمعیت وحشت‌زده","ترس جمعی و شایعه؛ دستور روشن","Massenpsychologie"],
kultur:["ساکن مرکز اقامت","زبان، فرهنگ و نیاز خانواده","Interkulturelle Kompetenz"],
marcus:["Marcus Becker · دزد خونسرد","اعتمادبه‌نفس و انکار؛ مدرک و شاهد","§242 StGB · §127 StPO"],
kevin:["Kevin Schulz · مست پرخاشگر","تحقیر و مرز قدرت؛ Hausrecht","§123 · §185 StGB"],
timo:["Timo Wagner · همکار مصدوم","عجله و بی‌احتیاطی؛ ایمنی کار","SGB VII · DGUV"],
lena:["Lena Meyer · گرافیتی‌کار","فرار و تخریب؛ حفظ آثار","§303 · §123 StGB"],
arnold:["Dr. Arnold · کارت دیگری","Social Engineering و اقتدار ظاهری","§281 StGB · DSGVO"],
sophia:["Sophia Wolf · کلاهبردار","فریب، اعتماد و عجله ساختگی","§263 StGB"],
lukas:["Lukas Klein · همکار متخلف","توجیه و سوءاستفاده از اعتماد","§246 StGB"],
viktor:["Viktor Kovac · تهدیدکننده","ترساندن برای کنترل نگهبان","§240 · §241 StGB"],
hannah:["Hannah Zimmermann · شاهد منفعل","فیلم‌گرفتن به‌جای کمک","§323c · §201a StGB"],
dennis:["Dennis Kraus · خرابکار ایمنی","آلارم جعلی و خطر راه خروج","§145 · §303 StGB"]};
const GACTS=[["پرده ۱ · Umgang mit Menschen","روان‌شناسی ارتباط و آرام‌سازی",0,5],["پرده ۲ · پرونده‌های شیفت","جرم، پاراگراف و اقدام نگهبان",5,10],["پرده ۳ · امتحان نهایی پرونده‌ها","تصمیم سخت، نوشتن و TOP",10,15]];
function branchText(c){
 if(c.delta<=-15)return["🌿 شاخه اعتماد","طرف مقابل احساس امنیت و احترام می‌کند؛ داستان به سمت همکاری می‌رود. اعتماد +۲۰، ترس −۱۵."];
 if(c.delta<0)return["🌱 شاخه آرام","تنش کم می‌شود، اما هنوز مراقب باش؛ یک جمله اشتباه می‌تواند داستان را برگرداند. اعتماد +۱۰."];
 if(c.delta<=8)return["⚠️ شاخه خاکستری","نه جنگ، نه همکاری؛ طرف مقابل هنوز تصمیم نگرفته است. ترس +۵."];
 return["🔥 شاخه درگیری","احساس تحقیر یا تهدید بالا می‌رود؛ داستان به سمت درگیری می‌رود. ترس +۲۰، اعتماد −۱۵."];
}

/* ---- Engine ---- */
let G=null;
function faceSVG(stress,guard){
 const mood=stress>=70?"Eskalation":stress>=40?"angespannt":"ruhig";
 const src=guard?"assets/customer-needs.webp":"assets/customer-objection.webp";
 const pos=guard?"22% 28%":"20% 30%";
 return `<span class="real-portrait ${stress>=70&&!guard?"shake":"bob"} ${guard?"guard":"npc"}" role="img" aria-label="${guard?"Sicherheitskraft":"Gegenüber"} · ${mood}">
 <img src="${src}" alt="" style="object-position:${pos}"><em>${guard?"Sicherheit":"Gegenüber"} · ${mood}</em></span>`;
}

/* ---- v17 cinematic animated scene ---- */
function cinematicScene(l,stress,guardStress){
 const danger=stress>=70, warn=stress>=40;
 const cam="CAM "+String(G?G.li+1:1).padStart(2,"0")+" · RHEIN-TOWER";
 const time=new Date().toLocaleTimeString("de-DE",{hour:"2-digit",minute:"2-digit",second:"2-digit"});
 return `<div class="scene cine ${danger?"danger":warn?"warn":"calm"}" data-cine>
  <img class="cine-img" src="${l.img}" alt="">
  <div class="cine-parallax"></div><div class="cine-rain"></div><div class="cine-scan"></div><div class="cine-vignette"></div>
  <div class="cine-alarm"></div><div class="cine-light"></div>
  <div class="cine-hud top"><span class="rec">● REC</span><span>${cam}</span><span class="cine-clock">${time}</span></div>
  <div class="cine-hud bottom"><span>STRESS ${stress}%</span><span>${danger?"⚠ ESKALATION":warn?"VORSICHT":"KONTROLLE"}</span><span>VERTRAUEN ${G?G.trust:40}%</span></div>
  <div class="cine-corner tl"></div><div class="cine-corner tr"></div><div class="cine-corner bl"></div><div class="cine-corner br"></div>
  <div class="guardface cine-char guard">${faceSVG(guardStress,true)}</div>
  <div class="npcface cine-char npc">${faceSVG(stress,false)}</div>
 </div>`;
}
function initCinematic(){
 document.querySelectorAll("[data-cine]").forEach(el=>{
  const move=(x,y)=>{el.style.setProperty("--px",x);el.style.setProperty("--py",y);};
  el.onpointermove=e=>{const r=el.getBoundingClientRect();move(((e.clientX-r.left)/r.width-.5).toFixed(3),((e.clientY-r.top)/r.height-.5).toFixed(3));};
  el.onpointerleave=()=>move(0,0);
 });
}
function stressColor(s){return s<20?"#39d353":s<45?"#ffd54a":s<70?"#ff9800":"#ff3b30";}
function openGame(){
 closeGame();
 const ov=document.createElement("div");ov.className="game-overlay";ov.id="gameOverlay";
 ov.innerHTML=`<div class="game-wrap" id="gameWrap"></div>`;
 document.body.appendChild(ov);document.body.style.overflow="hidden";
 renderGameHome();
}
function closeGame(){const o=document.getElementById("gameOverlay");if(o)o.remove();document.body.style.overflow="";}
function gameHead(title){
 return `<div class="game-head"><h2>${gesc(title)}</h2><button class="game-close" onclick="closeGame()">✕ بستن</button></div>`+(window.fbAllHtml?fbAllHtml():"");
}
function renderGameHome(){
 const done=Object.keys(gstate.best).length;
 const stage=(l,i)=>{const pr=GPROFILES[l.id]||[l.npc,"",""];const unlocked=true; /* v21 control/testing: all stages open */
 return `<button class="storynode" onclick="startLevel(${i})">
 <img src="${l.img}" alt=""><span class="storynum">${i+1}</span>
 <span class="storytx"><b>${gesc(pr[0])}</b><small>${gesc(l.titleFa)}</small><small>${gesc(pr[1])}</small><em>${gesc(pr[2])}</em></span>
 <span class="storybadge">${gstate.best[l.id]!=null?"✓ "+gstate.best[l.id]:"▶ بازی · باز"}</span></button>`;};
 document.getElementById("gameWrap").innerHTML=gameHead("🎮 بخش جدا · بازی داستانی فاخ‌کرفت")+
 `<section class="storyhero cine-hero"><img src="assets/stadium-crowd.webp" alt=""><div class="cine-rain"></div><div class="cine-scan"></div><div class="cine-alarm"></div><div class="cine-hud top"><span class="rec">● LIVE</span><span>RHEIN-TOWER · NACHTSCHICHT</span><span>20:00</span></div>
 <div><b>Nachtschicht im Rhein-Tower</b><span>شیفت سرنوشت‌ساز · روان‌شناسی، قانون و نوشتن امتحان IHK</span>
 <small>هر انتخاب شاخه داستان را عوض می‌کند: اعتماد، ترس و تنش. هدف تنش زیر ۲۰٪؛ ۱۰۰٪ یعنی درگیری و باخت.</small></div></section>
 <p class="gsub">امتیاز کل: <b>${gstate.total}</b> · تمام‌شده: <b>${done}/${GLEVELS.length}</b></p>
 ${skillBars()}
 <h3 class="storyh">۱) اول شخصیت‌ها و نقش‌ها</h3>
 <div class="teamgrid">${TEAM.map(t=>`<div class="teamcard"><div class="teamava">${t.ava}</div><b>${t.name}</b><br><small>${t.role}</small><p>${t.fa}</p></div>`).join("")}</div>
 <div class="castgrid">${GLEVELS.slice(5).map(l=>{const pr=GPROFILES[l.id];return `<div class="castcard"><img src="${l.img}" alt=""><b>${gesc(pr[0])}</b><small>${gesc(pr[1])}</small><em>${gesc(pr[2])}</em></div>`}).join("")}</div>
 <button class="gbtn" onclick="openAcademy()">🏛 Security Academy · حالت سه‌بعدی سینمایی</button> <button class="gbtn" onclick="openCards()">🃏 فلش‌کارت جملات طلایی E-R-M-D-P</button>
 <h3 class="storyh">۲) نقشه داستان · ۱۵ مرحله · همه باز برای کنترل</h3>`+
 GACTS.map(a=>`<section class="actbox"><h4>${a[0]}</h4><p class="gsub">${a[1]}</p>${GLEVELS.slice(a[2],a[3]).map((l,j)=>stage(l,a[2]+j)).join("")}</section>`).join("")+
 `<div class="ears"><div class="ear"><b>Sachinhalt</b><br>محتوای واقعی</div><div class="ear"><b>Selbstoffenbarung</b><br>احساس و نیاز</div><div class="ear"><b>Beziehung</b><br>احترام و رابطه</div><div class="ear"><b>Appell</b><br>درخواست پنهان</div></div>
 <p class="gsub">قانون طلایی: فاصله ۱٫۵–۲ متر · نیم‌رخ · دست باز · صدای آرام · Ich-Botschaft · جایگزین · خبر کمک · ثبت در Wachbuch.</p>`;
 initCinematic();document.getElementById("gameOverlay").scrollTop=0;
}
function startLevel(i){
 const l=GLEVELS[i];
 G={li:i,round:0,stress:l.start,score:0,answered:false,log:[],trust:40,fear:50};
 renderRound();
}
function renderRound(feedback){
 const l=GLEVELS[G.li],r=l.rounds[G.round];
 let h=gameHead(l.titleDe)+`<p class="gsub">${gesc(l.titleFa)} · سؤال ${G.round+1}/${l.rounds.length} · امتیاز مرحله: <b>${G.score}</b></p>`;
 if(G.round===0&&!feedback)h+=`<div class="profilecard"><img src="${l.img}" alt=""><div><b>${gesc((GPROFILES[l.id]||[])[0]||l.npc)}</b><br><small>${gesc((GPROFILES[l.id]||[])[1]||"")}</small><br><em>${gesc((GPROFILES[l.id]||[])[2]||"")}</em></div></div>`;
 if(G.round===0&&!feedback)h+=`<div class="weber"><b>Herr Weber:</b> ${gesc(l.introDe)}<br><span dir="rtl">${gesc(l.introFa)}</span></div>`;
 h+=legalPanel(l,false);
 h+=`<div class="stressbox"><div class="stresslab"><span>🌡 Eskalations-Bar · نوار تنش</span><b>${G.stress}%</b></div>
 <div class="stressbar"><div class="stressfill" style="width:${G.stress}%;background:${stressColor(G.stress)}"></div></div>
 <div class="stresslab"><span>هدف: زیر ۲۰٪</span><span>۱۰۰٪ = درگیری و باخت</span></div></div>`;
 h+=`<div class="meters"><span>🤝 اعتماد <b>${G.trust}%</b><i><u style="width:${G.trust}%"></u></i></span><span>😨 ترس <b>${G.fear}%</b><i class="fear"><u style="width:${G.fear}%"></u></i></span></div>`;
 h+=cinematicScene(l,G.stress,20);
 h+=`<div class="bubble" id="npcBubble"><div class="who">${gesc(l.npc)} · ${gesc(l.npcFa)}</div>
 <div dir="ltr" style="text-align:left">${gesc(r.npcDe)}</div>
 <div class="fahelp">${gesc(r.npcFa)}</div></div>
 <button class="helpbtn" onclick="document.getElementById('npcBubble').classList.toggle('showfa')">راهنمای فارسی</button>
 <button class="helpbtn" onclick="speakGame()">🔊 Deutsch hören</button>
 <button class="helpbtn" onclick="consultTeam()">🤝 مشورت با تیم سکیوریتی</button>
 <div id="consultBox"></div>
 ${skillBars()}`;
 if(feedback){
   const c=feedback;
   const br=branchText(c);h+=`<div class="branchbox"><b>${br[0]}</b><br>${br[1]}</div>`;
   h+=`<div class="weber"><b>Herr Weber analysiert:</b><br><span dir="ltr">${gesc(c.weberDe)}</span><br><span dir="rtl">${gesc(c.weberFa)}</span><br>
   <b>تنش: ${c.delta>0?"+"+c.delta:c.delta}%</b> · امتیاز این انتخاب: <b>${c.delta<=-15?25:c.delta<0?15:c.delta<=8?5:0}</b></div>`;
   h+=`<button class="gbtn" onclick="nextRound()">${G.stress>=100?"نتیجه مرحله":G.round>=l.rounds.length-1?"تحلیل نهایی و پاسخ مدل امتحان":"ادامه ▶"}</button>`;
 }else{
   h+=`<p><b>${gesc(r.qDe)}</b><br><span class="gsub">${gesc(r.qFa)}</span></p>`+
   r.choices.map((c,i)=>`<button class="choice" onclick="choose(${i})"><span dir="ltr">${gesc(c.de)}</span><small>${gesc(c.fa)}</small></button>`).join("");
 }
 document.getElementById("gameWrap").innerHTML=h;
 initCinematic();document.getElementById("gameOverlay").scrollTop=0;
}
function choose(i){
 if(G.answered)return;G.answered=true;
 const l=GLEVELS[G.li],c=l.rounds[G.round].choices[i];
 G.stress=Math.max(0,Math.min(100,G.stress+c.delta));
 const pts=c.delta<=-15?25:c.delta<0?15:c.delta<=8?5:0;
 if(c.delta<=-15){G.trust+=20;G.fear-=15}else if(c.delta<0){G.trust+=10;G.fear-=8}else if(c.delta<=8){G.fear+=5}else{G.trust-=15;G.fear+=20} G.trust=Math.max(0,Math.min(100,G.trust));G.fear=Math.max(0,Math.min(100,G.fear));
 G.score+=pts;G.log.push({round:G.round+1,delta:c.delta,pts});
 if(c.delta<0)gstate.skills.deesk=Math.min(100,(gstate.skills.deesk||10)+(c.delta<=-15?4:2));
 if(/§|StGB|StPO|BGB|SGB|Hausrecht|Notwehr|Festnahme|Datenschutz|DGUV|TOP/.test(c.de)&&c.delta<0)gstate.skills.recht=Math.min(100,(gstate.skills.recht||10)+4);
 gsave();
 if(window.fbAll)fbAll("umgang",c.delta<0,(c.fa||""),{game:"Umgang · "+l.titleFa,de:l.rounds[G.round].npcDe,fa:l.rounds[G.round].npcFa,correctDe:c.de,correctFa:c.fa||"",explainFa:c.fa||""},c.delta<=-15);
 renderRound(c);
}
function nextRound(){
 const l=GLEVELS[G.li];
 if(G.stress>=100||G.round>=l.rounds.length-1)return finishLevel();
 G.round++;G.answered=false;renderRound();
}
function finishLevel(){
 const l=GLEVELS[G.li],win=G.stress<20&&G.stress<100;
 const bonus=win?20:0,total=G.score+bonus;
 if(win&&(gstate.best[l.id]==null||total>gstate.best[l.id])){
   gstate.total+=total-(gstate.best[l.id]||0);gstate.best[l.id]=total;gsave();
 }
 document.getElementById("gameWrap").innerHTML=gameHead(l.titleDe)+
 `<div class="gscore">${win?"🏆 قبول شدی!":"✗ مرحله تمام نشد"}</div>
 <p class="gsub" style="text-align:center">تنش نهایی: <b>${G.stress}%</b> · امتیاز: <b>${total}</b>${win?" (شامل ۲۰ امتیاز آرام‌سازی)":""}<br>
 ${win?(G.trust>=70?"پایان طلایی: اعتماد ساخته شد و پرونده بدون درگیری بسته شد.":G.fear>=70?"پایان پرتنش: قبول شدی، اما ترس هنوز بالاست؛ دفعه بعد آرام‌تر.":"تنش زیر ۲۰٪ آمد؛ دقیقاً مثل امتحان فاخ‌کرفت."):"هدف تنش زیر ۲۰٪ است. تحلیل Herr Weber را بخوان و دوباره بازی کن."}<br>اعتماد: <b>${G.trust}%</b> · ترس: <b>${G.fear}%</b></p>
 ${cinematicScene(l,G.stress,10)}
 ${legalPanel(l,true)}
 <div class="weber"><b>تحلیل نهایی Herr Weber</b><br><span dir="ltr">${gesc(l.analysisDe)}</span><br><span dir="rtl">${gesc(l.analysisFa)}</span></div>
 <div class="wbox"><b>✍️ Schreiben wie in der IHK-Prüfung · نوشتن امتحانی آلمانی</b>
 <p dir="ltr" style="text-align:left">${gesc(GWRITE[l.id].taskDe)}</p><p class="gsub">${gesc(GWRITE[l.id].taskFa)}</p>
 <p class="gsub">اول خودت بنویس؛ بعد مفهوم‌ها، نمره از ۲۰، پاسخ مدل و توضیح فارسی را می‌بینی.${gstate.writing[l.id]!=null?" بهترین نمره نوشتن تو: <b>"+gstate.writing[l.id]+"/20</b>":""}</p>
 <textarea id="writeText" class="wtext" dir="ltr" rows="7" placeholder="Ich halte Abstand und spreche ruhig. Zuerst ... Dann ... Außerdem ... Am Ende dokumentiere ich den Vorfall."></textarea>
 <div id="writeMsg" class="gsub"></div>
 <button class="gbtn" onclick="checkWriting()">تصحیح و نمره بده</button>
 <div id="writeResult"></div></div>
 <button class="gbtn" onclick="startLevel(${G.li})">دوباره بازی</button>
 ${G.li<GLEVELS.length-1?`<button class="gbtn" onclick="startLevel(${G.li+1})">مرحله بعدی ▶</button>`:""}
 <button class="gghost" onclick="renderGameHome()">همه مرحله‌ها</button>
 <button class="gghost" onclick="closeGame()">برگشت به اپ</button>`;
 initCinematic();document.getElementById("gameOverlay").scrollTop=0;
}
function speakGame(){
 try{
  const l=GLEVELS[G.li],r=l.rounds[G.round];
  const u=new SpeechSynthesisUtterance(r.npcDe.replace(/[„“]/g,""));
  u.lang="de-DE";u.rate=.92;speechSynthesis.cancel();speechSynthesis.speak(u);
 }catch(e){}
}

/* ---- v15: Security team, skills, golden flashcards ---- */
const TEAM=[
 {ava:"🦺",name:"تو · Azubi (3. Lehrjahr)",role:"Fachkraft für Schutz und Sicherheit",fa:"دو استراتژی: Deeskalation یا Rechtliche Konsequenz. تجهیزات: Funkgerät، چراغ‌قوه، Wachbuch، Dienstausweis §34a GewO و کمک‌های اولیه. خونسرد، بدون پیش‌داوری، فاصله ایمن و Ich-Botschaften."},
 {ava:"🕊️",name:"Sara Lindner",role:"Deeskalations-Trainerin · Umgang mit Menschen",fa:"متخصص زبان بدن، Aktives Zuhören و 4-Ohren-Modell. اول تنش را پایین بیاور، بعد قانون را اجرا کن."},
 {ava:"⚖️",name:"Thomas Müller",role:"Einsatzleiter · Recht & Delikterkennung",fa:"متخصص StGB، BGB، StPO و SGB VII. هشدار همیشگی: نگهبان پلیس نیست؛ Hoheitsrechte نداریم، فقط Jedermannsrechte."},
 {ava:"🦺",name:"Murat Yilmaz",role:"Sicherheitsbeauftragter §22 SGB VII · TOP",fa:"متخصص ایمنی، کمک‌های اولیه و پیشگیری TOP: فنی، سازمانی، انسانی. خروجی اضطراری، دوربین، کف خیس و PSA را می‌بیند."}
];
function skillBars(){
 const d=Math.round(gstate.skills.deesk||10),r=Math.round(gstate.skills.recht||10);
 const bar=(label,fa,v,color)=>`<div class="skillrow"><span>${label}<br><small>${fa}</small></span><div class="skillbar"><div style="width:${v}%;background:${color}"></div></div><b>${v}%</b></div>`;
 return `<div class="skillbox"><b>مهارت‌های تو · Deine Skills</b>${bar("Deeskalation","برخورد با انسان‌ها",d,"#39d353")}${bar("Rechtssicherheit","تسلط قانونی و پاراگراف‌ها",r,"#ffd54a")}</div>`;
}
function consultTeam(){
 const l=GLEVELS[G.li];
 const paras=[...new Set((l.examDe.match(/§\s?\d+[a-z]?(?:\s?Abs\.\s?\d+)?\s?(?:StGB|StPO|BGB|SGB VII|GewO)?/g)||[]))].slice(0,5).join(" · ")||"Hausrecht · Jedermannsrechte · Verhältnismäßigkeit";
 document.getElementById("consultBox").innerHTML=`<div class="consult">
 <b>🤝 مشورت با تیم سکیوریتی (حالت آموزشی)</b>
 <div class="teamgrid">
 <div class="teamcard"><div class="teamava">🕊️</div><b>Sara Lindner</b><p>تنش الان ${G.stress}% است. فاصله ۱٫۵–۲ متر، نیم‌رخ، دست‌های باز، صدای آرام و Ich-Botschaft. اول احساس و نیاز را بشنو (4-Ohren-Modell)، جایگزین پیشنهاد بده، تحریک نکن.</p></div>
 <div class="teamcard"><div class="teamava">⚖️</div><b>Thomas Müller</b><p dir="ltr" style="text-align:left">Rechtliche Anker: ${gesc(paras)}. Kein Hoheitsrecht, nur Jedermannsrechte. Keine Durchsuchung ohne Einwilligung. Verhältnismäßigkeit beachten.</p>${faUnder("مبنای حقوقی این پرونده؛ اختیار پلیسی نداری، فقط حقوق شهروندی. بدون رضایت تفتیش نکن و تناسب اقدام را رعایت کن.")}</div>
 <div class="teamcard"><div class="teamava">🦺</div><b>Murat Yilmaz</b><p dir="ltr">Eigenschutz zuerst. Hilfe alarmieren (110/112), Rettungswege frei, Beweise sichern und am Ende Prävention nach TOP: Technisch · Organisatorisch · Personenbezogen.</p>${faUnder("اول حفاظت از خود؛ کمک ۱۱۰/۱۱۲، راه نجات باز، حفظ مدرک و در پایان پیشگیری فنی، سازمانی و انسانی.")}</div>
 </div></div>`;
 document.getElementById("consultBox").scrollIntoView({behavior:"smooth",block:"nearest"});
}
const GCARDS=[
["E","Eigenschutz & Deeskalation","Eigenschutz geht vor!","امنیت جانی خودم در اولویت است!"],
["E","Eigenschutz & Deeskalation","Ich halte 1,5 bis 2 Meter Sicherheitsabstand und stehe seitlich.","فاصله ایمن ۱٫۵ تا ۲ متر می‌گیرم و نیم‌رخ می‌ایستم."],
["E","Eigenschutz & Deeskalation","Ich spreche die Person ruhig, freundlich, aber bestimmt an und stelle mich vor.","آرام، محترمانه اما قاطع صحبت می‌کنم و خودم را معرفی می‌کنم."],
["E","Eigenschutz & Deeskalation","Ich nutze Ich-Botschaften statt Du-Botschaften und höre aktiv zu.","پیام «من» به‌جای «تو» و گوش‌دادن فعال."],
["E","Eigenschutz & Deeskalation","Ich achte auf eine offene Körperhaltung und eine ruhige, sachliche Tonlage.","زبان بدن باز و لحن آرام و بی‌طرف."],
["R","Recht & Paragrafen","Wir haben kein Hoheitsrecht, nur Jedermannsrechte.","اختیار پلیسی نداریم؛ فقط اختیارات شهروندی."],
["R","Recht & Paragrafen","Es liegt der Verdacht auf Diebstahl gemäß § 242 StGB vor.","سوءظن سرقت طبق §242."],
["R","Recht & Paragrafen","Auf frischer Tat betroffen und Identität unbekannt: vorläufige Festnahme nach § 127 Abs. 1 StPO.","جرم مشهود و هویت نامعلوم: بازداشت موقت §127."],
["R","Recht & Paragrafen","Eine Durchsuchung ohne Einwilligung darf der Sicherheitsdienst nicht durchführen.","تفتیش بدون رضایت توسط نگهبان مجاز نیست."],
["R","Recht & Paragrafen","Bei gegenwärtigem, rechtswidrigem Angriff ist Notwehr nach § 32 StGB zulässig.","در حمله فعلی غیرقانونی، دفاع مشروع §32 مجاز است."],
["R","Recht & Paragrafen","Ich prüfe Tatbestand, Rechtswidrigkeit und Schuld.","ارکان جرم، نامشروع‌بودن و تقصیر را بررسی می‌کنم."],
["R","Recht & Paragrafen","Als Besitzdiener (§ 855 BGB) übe ich das Hausrecht aus; Besitzwehr nach § 859 BGB.","به‌عنوان نماینده تصرف حق صاحب‌خانه و دفاع از تصرف."],
["M","Maßnahmen & Notruf","Ich verständige unverzüglich die Polizei (110) sowie meinen Einsatzleiter.","فوراً پلیس ۱۱۰ و سرپرست شیفت را خبر می‌کنم."],
["M","Maßnahmen & Notruf","Bei Verletzten leiste ich Erste Hilfe und rufe 112.","برای مصدوم کمک اولیه و تماس ۱۱۲."],
["M","Maßnahmen & Notruf","Ich sichere den Tatort, damit keine Spuren vernichtet werden.","صحنه را ایمن می‌کنم تا آثار از بین نرود."],
["M","Maßnahmen & Notruf","Ich sichere die Videoaufzeichnung und übergebe sie der Polizei.","فیلم دوربین را حفظ و تحویل پلیس می‌دهم."],
["D","Dokumentation","Alle Feststellungen werden lückenlos im Wachbuch dokumentiert.","همه مشاهدات کامل در دفتر نگهبانی ثبت می‌شود."],
["D","Dokumentation","Wer, Was, Wann, Wo, Wie und Zeugen: gerichtsfest dokumentieren.","چه کسی، چه، کی، کجا، چطور و شاهدان؛ قابل استناد."],
["D","Dokumentation","Ich vermerke Wortlaut, Personenbeschreibung und Fluchtrichtung.","متن دقیق، مشخصات فرد و مسیر فرار را ثبت می‌کنم."],
["P","Prävention TOP","Technisch: Videoüberwachung, Zutrittskontrolle und Beleuchtung verbessern.","فنی: دوربین، کنترل تردد و نور بهتر."],
["P","Prävention TOP","Organisatorisch: Kontrollgänge in unregelmäßigen Abständen und Vier-Augen-Prinzip.","سازمانی: گشت نامنظم و اصل چهار چشم."],
["P","Prävention TOP","Personenbezogen: regelmäßige Unterweisungen und PSA konsequent tragen.","انسانی: آموزش دوره‌ای و استفاده مداوم از PSA."],
["P","Prävention TOP","Flucht- und Rettungswege freihalten; Unfallanzeige nach § 193 SGB VII bei über 3 Tagen.","مسیر نجات باز؛ گزارش حادثه §193 اگر بیش از ۳ روز."],
["E-R-M-D-P","Die goldene Formel","Eigenschutz → Recht → Maßnahmen → Dokumentation → Prävention (TOP).","حفاظت خود ← قانون ← اقدام ← ثبت ← پیشگیری."]
];
let cardIdx=0,cardFlip=false;
function openCards(){cardIdx=0;cardFlip=false;renderCard();}
function renderCard(){
 const c=GCARDS[cardIdx],known=Object.keys(gstate.cards).filter(k=>gstate.cards[k]).length;
 document.getElementById("gameWrap").innerHTML=gameHead("🃏 جملات طلایی IHK")+
 `<p class="gsub"><b>E-R-M-D-P</b> · کارت ${cardIdx+1}/${GCARDS.length} · بلدم: <b>${known}</b><br>ترجمه ساده فارسی زیر جمله آلمانی آمده است.</p>
 ${skillBars()}
 <button class="flashcard ${cardFlip?"flip":""}" onclick="flipCard()">
  <span class="flashletter">${c[0]}</span><b>${c[1]}</b>
  <span dir="ltr" class="flashde">${gesc(c[2])}</span>
  ${faUnder(c[3])}
 </button>
 <div style="text-align:center">
 <button class="gghost" onclick="moveCard(-1)">قبلی</button>
 <button class="gbtn" onclick="markCard(true)">✓ بلدم</button>
 <button class="gghost" onclick="markCard(false)">دوباره تمرین</button>
 <button class="gbtn" onclick="moveCard(1)">بعدی ▶</button><br>
 <button class="gghost" onclick="renderGameHome()">برگشت به بازی</button></div>`;
 initCinematic();document.getElementById("gameOverlay").scrollTop=0;
}
function flipCard(){cardFlip=!cardFlip;renderCard();}
function moveCard(d){cardIdx=(cardIdx+d+GCARDS.length)%GCARDS.length;cardFlip=false;renderCard();}
function markCard(ok){gstate.cards[cardIdx]=ok;gsave();
 const cd=(typeof CARDS!=="undefined"&&CARDS[cardIdx])||{};
 if(window.fbAll)fbAll("umgang",!!ok,cd.fa||"",{game:"فلش‌کارت Umgang",de:cd.de||cd.term||("Karte "+(cardIdx+1)),fa:cd.fa||"",correctDe:cd.de||"",explainFa:cd.fa||""});
 moveCard(1);}

window.openGame=openGame;window.closeGame=closeGame;window.startLevel=startLevel;
window.choose=choose;window.nextRound=nextRound;window.renderGameHome=renderGameHome;window.speakGame=speakGame;window.checkWriting=checkWriting;window.consultTeam=consultTeam;window.openCards=openCards;window.flipCard=flipCard;window.moveCard=moveCard;window.markCard=markCard;window.legalChoice=legalChoice;
