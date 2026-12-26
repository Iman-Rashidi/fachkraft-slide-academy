"use strict";
/* Umgang mit Menschen – Dialogue & De-escalation Simulator (IHK Fachkraft) */
const GKEY="umgang-game-v1";
let gstate=JSON.parse(localStorage.getItem(GKEY)||"{}");
gstate.best=gstate.best||{}; gstate.total=gstate.total||0; gstate.writing=gstate.writing||{};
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


/* ---- German exam writing per level ---- */
const GWRITE={
einlass:{taskDe:"Schreiben Sie Ihre Antwort wie in der IHK-Prüfung: Wie verhalten Sie sich bei dem Besucher ohne Ausweis? (5–8 Sätze)",taskFa:"مثل امتحان IHK بنویس: با مراجعه‌کننده بدون کارت چطور رفتار می‌کنی؟ ۵ تا ۸ جمله آلمانی.",keys:[["Sicherheitsabstand|Abstand","فاصله ایمن"],["ruhig|ruhige Stimme","صدای آرام"],["Ich-Botschaft|Ich verstehe","پیام «من» / درک"],["aktiv zuhören|aktives Zuhören|zuhören","گوش‌دادن فعال"],["Hausrecht|Zutrittsregel|Anmeldung","حق صاحب‌خانه / قانون ورود / ثبت"],["Alternative|Empfangsbereich|warten","پیشنهاد جایگزین / انتظار در پذیرش"],["Schichtleiter|Vorgesetzte","سرپرست شیفت"],["dokumentieren|Wachbuch|notieren","ثبت در دفتر نگهبانی"]]},
alkohol:{taskDe:"Schreiben Sie Ihre Antwort wie in der IHK-Prüfung: Wie deeskalieren Sie den alkoholisierten Fahrgast und schützen andere? (5–8 Sätze)",taskFa:"مثل امتحان بنویس: مسافر مست را چطور آرام و از دیگران حفاظت می‌کنی؟ ۵ تا ۸ جمله.",keys:[["Abstand|Sicherheitsabstand","فاصله ایمن"],["kein Körperkontakt|Körperkontakt vermeiden|nicht anfassen","بدون تماس بدنی"],["ruhig|kurze Sätze|einfache Sätze","آرام و جمله کوتاه"],["Beleidigung nicht persönlich|nicht persönlich nehmen","توهین را شخصی نگرفتن"],["Fahrgäste schützen|Personen schützen|Gefahrenzone","حفاظت از مسافران"],["Bundespolizei|Polizei|110","پلیس فدرال / پلیس"],["Hilfe anbieten|Wasser|beobachten","پیشنهاد کمک و مشاهده"],["dokumentieren|Bericht|melden","ثبت و گزارش"]]},
ohren:{taskDe:"Schreiben Sie Ihre Antwort wie in der IHK-Prüfung: Erklären Sie Ihr Verhalten bei der Ticketkontrolle mit dem 4-Ohren-Modell. (5–8 Sätze)",taskFa:"مثل امتحان بنویس: رفتارت در کنترل بلیت را با مدل چهار گوش توضیح بده. ۵ تا ۸ جمله.",keys:[["Sachinhalt","محتوای واقعی"],["Selbstoffenbarung|Gefühl","خودافشایی / احساس"],["Beziehungsebene|Beziehung","سطح رابطه"],["Appell","درخواست پنهان"],["ruhig|sachlich","آرام و منطقی"],["Automat prüfen|defekten Automaten|prüfen","بررسی دستگاه خراب"],["Fahrpreisnacherhebung|Nacherhebung|Einspruch","جریمه و اعتراض"],["keinen Zwang|kein Zwang|Bundespolizei","بدون اجبار / پلیس فدرال"]]},
panik:{taskDe:"Schreiben Sie Ihre Antwort wie in der IHK-Prüfung: Wie führen Sie die Menge bei Rauch und Panikgefahr? (5–8 Sätze)",taskFa:"مثل امتحان بنویس: هنگام دود و خطر وحشت جمعیت را چطور هدایت می‌کنی؟ ۵ تا ۸ جمله.",keys:[["kurze Anweisungen|positive Anweisungen|klare Anweisungen","دستور کوتاه، مثبت و روشن"],["Ausgang|Sammelplatz","خروجی / محل تجمع"],["Rettungsweg|Rettungsgasse","مسیر نجات"],["112|Feuerwehr|Notruf","۱۱۲ / آتش‌نشانی"],["Stopp|stehen bleiben|Gestürzten","توقف و کمک به افتاده"],["Kinder|Mutter|Angehörige","کودکان و بستگان"],["informieren|Information|Gerüchte","اطلاع‌رسانی علیه شایعه"],["dokumentieren|Bericht","ثبت عملیات"]]},
kultur:{taskDe:"Schreiben Sie Ihre Antwort wie in der IHK-Prüfung: Wie verhalten Sie sich interkulturell kompetent in der Unterkunft? (5–8 Sätze)",taskFa:"مثل امتحان بنویس: در مرکز اقامت چطور با شایستگی بین‌فرهنگی رفتار می‌کنی؟ ۵ تا ۸ جمله.",keys:[["einfache Sätze|langsam|einfache Sprache","جمله ساده و آرام"],["visualisieren|Piktogramm|zeigen","تصویر و نشان‌دادن"],["Vorurteile|vorurteilsfrei|ohne Vorurteile","بدون پیش‌داوری"],["Gleichbehandlung|gleich behandeln|AGG","رفتار برابر"],["Ausgrenzung|auslachen|schützen","محافظت از طرد و تمسخر"],["Bedürfnis|Familie|verstehen","نیاز واقعی و خانواده"],["Sozialbetreuung|Dolmetscher|Sprachhilfe","مددکار و مترجم"],["neutral dokumentieren|dokumentieren","ثبت خنثی"]]}
};
function normDe(x){return String(x).toLowerCase().replace(/ß/g,"ss").replace(/ä/g,"ae").replace(/ö/g,"oe").replace(/ü/g,"ue");}
function checkWriting(){
 const l=GLEVELS[G.li],w=GWRITE[l.id],ta=document.getElementById("writeText");
 const text=(ta?ta.value:"").trim(),n=normDe(text);
 if(text.length<40){document.getElementById("writeMsg").textContent="لطفاً حداقل چند جمله آلمانی بنویس؛ بعد تصحیح می‌شود.";return;}
 const found=[],missing=[];
 w.keys.forEach(k=>{const ok=k[0].split("|").some(a=>n.includes(normDe(a)));(ok?found:missing).push(k);});
 const sentences=(text.match(/[.!?]+/g)||[]).length;
 const keyPts=Math.round(found.length/w.keys.length*16);
 const formPts=(sentences>=4?2:sentences>=2?1:0)+(text.length>=220?2:text.length>=120?1:0);
 const score=Math.min(20,keyPts+formPts);
 if(gstate.writing[l.id]==null||score>gstate.writing[l.id]){gstate.writing[l.id]=score;gsave();}
 G.writeScore=score;
 const chip=(k,ok)=>`<span class="wchip ${ok?"ok":"miss"}">${ok?"✓":"✗"} ${gesc(k[0].split("|")[0])} · ${gesc(k[1])}</span>`;
 document.getElementById("writeResult").innerHTML=`
 <div class="gscore">نمره نوشتن: ${score}/20</div>
 <p class="gsub" style="text-align:center">${score>=16?"عالی؛ در سطح امتحان فاخ‌کرفت.":score>=10?"خوب است؛ کلیدواژه‌های جاافتاده را اضافه کن.":"دوباره با مدل مقایسه کن و کلیدواژه‌ها را وارد جوابت کن."}<br>جمله‌ها: ${sentences} · کلیدواژه درست: ${found.length}/${w.keys.length}</p>
 <div class="wbox"><b>کلیدواژه‌ها</b><div class="wchips">${found.map(k=>chip(k,true)).join("")}${missing.map(k=>chip(k,false)).join("")}</div></div>
 <div class="compare"><div class="wbox"><b>جواب تو</b><p dir="ltr" style="text-align:left">${gesc(text)}</p></div>
 <div class="model"><b>پاسخ مدل امتحان IHK</b><br><span dir="ltr">${gesc(l.examDe)}</span><br><span dir="rtl">${gesc(l.examFa)}</span></div></div>
 <div class="weber"><b>توضیح فارسی Herr Weber</b><br><span dir="rtl">${gesc(l.analysisFa)}</span></div>`;
 document.getElementById("writeResult").scrollIntoView({behavior:"smooth"});
}

/* ---- Engine ---- */
let G=null;
function faceSVG(stress,guard){
 const mouth=stress>=70?"M35 78 Q50 66 65 78":stress>=40?"M35 74 L65 74":"M35 70 Q50 82 65 70";
 const brow=stress>=70?"M28 38 L44 46 M72 38 L56 46":stress>=40?"M28 40 L44 42 M72 40 L56 42":"M28 38 Q36 34 44 38 M56 38 Q64 34 72 38";
 const skin=guard?"#f2c79b":"#e8b088",shirt=guard?"#1c2b4a":"#5a1f1f";
 return `<svg viewBox="0 0 100 100" class="${stress>=70&&!guard?"shake":"bob"}" aria-hidden="true">
 <rect x="22" y="82" width="56" height="18" rx="8" fill="${shirt}"/>
 <circle cx="50" cy="52" r="34" fill="${skin}"/>
 ${guard?'<path d="M16 44 Q50 8 84 44 L84 36 Q50 4 16 36 Z" fill="#111"/><rect x="38" y="18" width="24" height="10" rx="3" fill="#ffd54a"/>':'<path d="M16 46 Q22 14 50 14 Q78 14 84 46 Q66 28 50 30 Q34 28 16 46" fill="#2b2118"/>'}
 <path d="${brow}" stroke="#222" stroke-width="4" fill="none" stroke-linecap="round"/>
 <circle cx="36" cy="54" r="4" fill="#111"/><circle cx="64" cy="54" r="4" fill="#111"/>
 <path d="${mouth}" stroke="#7a2d1d" stroke-width="4" fill="none" stroke-linecap="round"/>
 ${stress>=70&&!guard?'<path d="M84 30 q6 10 0 14 q-6-4 0-14" fill="#7ec8ff"/>':''}
 </svg>`;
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
 return `<div class="game-head"><h2>${gesc(title)}</h2><button class="game-close" onclick="closeGame()">✕ بستن</button></div>`;
}
function renderGameHome(){
 const done=Object.keys(gstate.best).length;
 document.getElementById("gameWrap").innerHTML=gameHead("🎮 Umgang mit Menschen")+
 `<p class="gsub"><b>Deeskalation-Simulator · IHK Fachkraft für Schutz und Sicherheit</b><br>
 تو نگهبان شیفت هستی. با لحن درست، زبان بدن، فاصله ایمن و پیام «من» تنش را زیر <b>۲۰٪</b> بیاور. اگر به <b>۱۰۰٪</b> برسد، درگیری می‌شود و مرحله را می‌بازی. Herr Weber بعد از هر انتخاب تحلیل می‌کند: 4-Ohren-Modell، پله‌های تنش و Ich-Botschaften.</p>
 <p class="gsub">امتیاز کل ذخیره‌شده: <b>${gstate.total}</b> · مرحله‌های تمام‌شده: <b>${done}/5</b></p>`+
 GLEVELS.map((l,i)=>`<button class="levelbtn" onclick="startLevel(${i})"><span><b>${gesc(l.titleDe)}</b><br><small>${gesc(l.titleFa)}</small></span><span>${gstate.best[l.id]!=null?"✓ "+gstate.best[l.id]+" امتیاز":"▶ شروع"}</span></button>`).join("")+
 `<div class="ears">
  <div class="ear"><b>Sachinhalt</b><br>محتوای واقعی پیام</div>
  <div class="ear"><b>Selbstoffenbarung</b><br>احساس و نیاز گوینده</div>
  <div class="ear"><b>Beziehung</b><br>«با من چطور رفتار می‌کنی؟»</div>
  <div class="ear"><b>Appell</b><br>درخواست پنهان گوینده</div></div>
 <p class="gsub">قانون طلایی: فاصله ۱٫۵–۲ متر · نیم‌رخ · دست‌های باز و دیده‌شونده · صدای آرام · جمله کوتاه · Ich-Botschaft به‌جای Du-Botschaft · جایگزین پیشنهاد بده · کمک خبر کن · ثبت کن.</p>`;
 document.getElementById("gameOverlay").scrollTop=0;
}
function startLevel(i){
 const l=GLEVELS[i];
 G={li:i,round:0,stress:l.start,score:0,answered:false,log:[]};
 renderRound();
}
function renderRound(feedback){
 const l=GLEVELS[G.li],r=l.rounds[G.round];
 let h=gameHead(l.titleDe)+`<p class="gsub">${gesc(l.titleFa)} · سؤال ${G.round+1}/${l.rounds.length} · امتیاز مرحله: <b>${G.score}</b></p>`;
 if(G.round===0&&!feedback)h+=`<div class="weber"><b>Herr Weber:</b> ${gesc(l.introDe)}<br><span dir="rtl">${gesc(l.introFa)}</span></div>`;
 h+=`<div class="stressbox"><div class="stresslab"><span>🌡 Eskalations-Bar · نوار تنش</span><b>${G.stress}%</b></div>
 <div class="stressbar"><div class="stressfill" style="width:${G.stress}%;background:${stressColor(G.stress)}"></div></div>
 <div class="stresslab"><span>هدف: زیر ۲۰٪</span><span>۱۰۰٪ = درگیری و باخت</span></div></div>`;
 h+=`<div class="scene"><img src="${l.img}" alt=""><div class="guardface">${faceSVG(20,true)}</div><div class="npcface">${faceSVG(G.stress,false)}</div></div>`;
 h+=`<div class="bubble" id="npcBubble"><div class="who">${gesc(l.npc)} · ${gesc(l.npcFa)}</div>
 <div dir="ltr" style="text-align:left">${gesc(r.npcDe)}</div>
 <div class="fahelp">${gesc(r.npcFa)}</div></div>
 <button class="helpbtn" onclick="document.getElementById('npcBubble').classList.toggle('showfa')">راهنمای فارسی</button>
 <button class="helpbtn" onclick="speakGame()">🔊 Deutsch hören</button>`;
 if(feedback){
   const c=feedback;
   h+=`<div class="weber"><b>Herr Weber analysiert:</b><br><span dir="ltr">${gesc(c.weberDe)}</span><br><span dir="rtl">${gesc(c.weberFa)}</span><br>
   <b>تنش: ${c.delta>0?"+"+c.delta:c.delta}%</b> · امتیاز این انتخاب: <b>${c.delta<=-15?25:c.delta<0?15:c.delta<=8?5:0}</b></div>`;
   h+=`<button class="gbtn" onclick="nextRound()">${G.stress>=100?"نتیجه مرحله":G.round>=l.rounds.length-1?"تحلیل نهایی و پاسخ مدل امتحان":"ادامه ▶"}</button>`;
 }else{
   h+=`<p><b>${gesc(r.qDe)}</b><br><span class="gsub">${gesc(r.qFa)}</span></p>`+
   r.choices.map((c,i)=>`<button class="choice" onclick="choose(${i})"><span dir="ltr">${gesc(c.de)}</span><small>${gesc(c.fa)}</small></button>`).join("");
 }
 document.getElementById("gameWrap").innerHTML=h;
 document.getElementById("gameOverlay").scrollTop=0;
}
function choose(i){
 if(G.answered)return;G.answered=true;
 const l=GLEVELS[G.li],c=l.rounds[G.round].choices[i];
 G.stress=Math.max(0,Math.min(100,G.stress+c.delta));
 const pts=c.delta<=-15?25:c.delta<0?15:c.delta<=8?5:0;
 G.score+=pts;G.log.push({round:G.round+1,delta:c.delta,pts});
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
 ${win?"تنش زیر ۲۰٪ آمد؛ دقیقاً مثل امتحان فاخ‌کرفت.":"هدف تنش زیر ۲۰٪ است. تحلیل Herr Weber را بخوان و دوباره بازی کن."}</p>
 <div class="scene"><img src="${l.img}" alt=""><div class="guardface">${faceSVG(10,true)}</div><div class="npcface">${faceSVG(G.stress,false)}</div></div>
 <div class="weber"><b>تحلیل نهایی Herr Weber</b><br><span dir="ltr">${gesc(l.analysisDe)}</span><br><span dir="rtl">${gesc(l.analysisFa)}</span></div>
 <div class="wbox"><b>✍️ Schreiben wie in der IHK-Prüfung · نوشتن امتحانی آلمانی</b>
 <p dir="ltr" style="text-align:left">${gesc(GWRITE[l.id].taskDe)}</p><p class="gsub">${gesc(GWRITE[l.id].taskFa)}</p>
 <p class="gsub">اول خودت بنویس؛ بعد کلیدواژه، نمره از ۲۰، پاسخ مدل و توضیح فارسی را می‌بینی.${gstate.writing[l.id]!=null?" بهترین نمره نوشتن تو: <b>"+gstate.writing[l.id]+"/20</b>":""}</p>
 <textarea id="writeText" class="wtext" dir="ltr" rows="7" placeholder="Ich halte Abstand und spreche ruhig. Zuerst ... Dann ... Außerdem ... Am Ende dokumentiere ich den Vorfall."></textarea>
 <div id="writeMsg" class="gsub"></div>
 <button class="gbtn" onclick="checkWriting()">تصحیح و نمره بده</button>
 <div id="writeResult"></div></div>
 <button class="gbtn" onclick="startLevel(${G.li})">دوباره بازی</button>
 ${G.li<GLEVELS.length-1?`<button class="gbtn" onclick="startLevel(${G.li+1})">مرحله بعدی ▶</button>`:""}
 <button class="gghost" onclick="renderGameHome()">همه مرحله‌ها</button>
 <button class="gghost" onclick="closeGame()">برگشت به اپ</button>`;
 document.getElementById("gameOverlay").scrollTop=0;
}
function speakGame(){
 try{
  const l=GLEVELS[G.li],r=l.rounds[G.round];
  const u=new SpeechSynthesisUtterance(r.npcDe.replace(/[„“]/g,""));
  u.lang="de-DE";u.rate=.92;speechSynthesis.cancel();speechSynthesis.speak(u);
 }catch(e){}
}
window.openGame=openGame;window.closeGame=closeGame;window.startLevel=startLevel;
window.choose=choose;window.nextRound=nextRound;window.renderGameHome=renderGameHome;window.speakGame=speakGame;window.checkWriting=checkWriting;
