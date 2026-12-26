"use strict";
/* IHK HOKM – Das Sicherheitskartenspiel v91
   Real Iranian Hokm, offline MVP: you + AI teammate vs 2 AI opponents.
   Multiplayer with real friends later via Supabase (server private hands);
   offline questions are cached in the bundle, online answers stay private.
   Rules: hand 5/7(default fast)/13, Hakem sees 3/4/5 cards and chooses
   trump, follow suit if possible, question AFTER playing the card,
   correct = full power +10 XP (hint +5), wrong = 0 XP, no penalty,
   effective rank drops to 1 and card is non-trump for this trick only
   (suit itself never changes; follow-suit duty unchanged).
   First team to majority tricks (3/4/7) wins round: trick +2, round +15.
   Knowledge score and trick score are separate. No timer pressure. */
(function(){
const SUITS=[
 {id:"spades",sym:"♠",name:"StGB",fa:"قانون کیفری",red:false,source:"https://www.gesetze-im-internet.de/stgb/",color:"#14264c",icon:"⚖️",moduleFa:"ماژول حقوق کیفری"},
 {id:"hearts",sym:"♥",name:"BGB / Hausrecht",fa:"حقوق مدنی و حق صاحب مکان",red:true,source:"https://www.gesetze-im-internet.de/bgb/",color:"#a41623",icon:"🏠",moduleFa:"ماژول حقوق مدنی و حق صاحب مکان"},
 {id:"diamonds",sym:"♦",name:"StPO",fa:"آیین دادرسی کیفری",red:true,source:"https://www.gesetze-im-internet.de/stpo/",color:"#a41623",icon:"🚔",moduleFa:"ماژول آیین دادرسی کیفری"},
 {id:"clubs",sym:"♣",name:"GewO / BewachV",fa:"مقررات امنیتی",red:false,source:"https://www.gesetze-im-internet.de/gewo/__34a.html",color:"#b7791f",icon:"🛡️",moduleFa:"ماژول مقررات نگهبانی"}];
const RANKS=["2","3","4","5","6","7","8","9","10","J","Q","K","A"];
/* [term, question DE, question FA, correct DE, explanation FA] per rank 2..A.
   Low cards (2-10): quick MCQ / cloze. J/Q/K/A: deep special scenarios. */
const DATA={
spades:[
["Wegnahme","Was ist eine Wegnahme?","برداشتن مال دیگری یعنی چه؟","Eine fremde Sache gegen den Willen des Besitzers nehmen.","برداشتن مال دیگری برخلاف میل صاحب آن."],
["Vorsatz","Was bedeutet Vorsatz?","عمد یعنی چه؟","Man weiß, was man tut, und will es auch.","شخص می‌داند چه می‌کند و همان را می‌خواهد."],
["Fahrlässigkeit","Was ist Fahrlässigkeit?","بی‌احتیاطی یعنی چه؟","Man ist nicht sorgfältig genug und verursacht einen Schaden.","دقت کافی نکردن و باعث خسارت شدن."],
["Körperverletzung §223","Ein Mann schlägt einen Besucher. Welcher Paragraf passt?","مردی بازدیدکننده را می‌زند؛ کدام ماده؟","§ 223 StGB Körperverletzung","آسیب بدنی، ماده ۲۲۳ قانون کیفری."],
["Sachbeschädigung §303","Jemand zerstört absichtlich ein Fenster. Das ist …","کسی عمداً پنجره را خراب می‌کند؛ این چیست؟","Sachbeschädigung nach § 303 StGB","تخریب مال، ماده ۳۰۳."],
["Hausfriedensbruch §123","Ein Gast bleibt trotz Aufforderung im geschlossenen Bereich. Das kann … sein.","مهمان با وجود تذکر در بخش بسته می‌ماند؛ می‌تواند چه باشد؟","Hausfriedensbruch nach § 123 StGB","ورود/ماندن غیرمجاز، ماده ۱۲۳."],
["Beleidigung §185","Jemand beschimpft den Mitarbeiter grob. Das ist …","کسی به نگهبان فحش می‌دهد؛ این چیست؟","Eine Beleidigung nach § 185 StGB","توهین، ماده ۱۸۵؛ به‌تنهایی مجوز زدن نیست."],
["Bedrohung §241","„Ich bringe dich um!“ – das ist eine …","«می‌کشمت!» این یک … است","Bedrohung nach § 241 StGB","تهدید به جرم، ماده ۲۴۱."],
["Nötigung §240","Jemand droht, damit die Tür geöffnet wird. Das ist …","کسی تهدید می‌کند تا در باز شود؛ این چیست؟","Nötigung nach § 240 StGB","اجبار با تهدید، ماده ۲۴۰."],
["Unterschlagung §246","Ein Mitarbeiter behält eine gefundene Geldbörse für sich. Prüfe: Fund + Behalten = ?","نگهبان کیف پول پیداشده را برای خودش نگه می‌دارد؛ بررسی کن","Unterschlagung § 246 StGB: fremde Sache sich zueignen, Fund muss abgegeben werden.","تصاحب مال پیداشده ماده ۲۴۶ است؛ باید تحویل داده شود."],
["Notstand §34","Feuer! Du brichst eine fremde Tür auf, um ein Kind zu retten. Abwägung: Leben gegen Tür – erlaubt?","آتش! برای نجات کودک درِ دیگری را می‌شکنی؛ جان در برابر در؟","Ja, § 34 StGB: Das gerettete Leben wiegt deutlich schwerer als die Tür.","بله، ضرورت ماده ۳۴: جان بسیار سنگین‌تر از در است."],
["Notwehr §32","SPEZIAL: Ein Mann beleidigt dich nur mit Worten, Hände unten. Darfst du ihn schlagen?","ویژه: مرد فقط فحش می‌دهد و دست‌هایش پایین است؛ می‌توانی بزنی؟","Nein. § 32 braucht einen gegenwärtigen rechtswidrigen Angriff; Beleidigung allein erlaubt keinen Schlag. Abstand, deeskalieren, dokumentieren.","نه؛ دفاع مشروع حمله فعلی می‌خواهد. فاصله، آرام‌سازی، ثبت."],
["Diebstahl §242","SPEZIAL: Kundin vergisst Kaffee in der Tasche, bleibt stehen, will zahlen. Diebstahl § 242?","ویژه: مشتری قهوه را فراموش کرده، می‌ایستد و می‌خواهد پرداخت کند؛ سرقت؟","Nicht ohne Weiteres: § 242 braucht Vorsatz und Zueignungsabsicht; Vergessen + Kooperation sprechen dagegen.","نه به‌سادگی؛ سرقت عمد و قصد تصاحب می‌خواهد؛ فراموشی و همکاری خلاف آن است."]],
hearts:[
["Eigentum §903","Wem gehört eine Sache? Das regelt …","مالکیت یک چیز را چه چیزی مشخص می‌کند؟","Das Eigentum, § 903 BGB","مالکیت، ماده ۹۰۳ قانون مدنی."],
["Besitz","Wer eine Sache gerade in der Hand hat, hat …","کسی که چیزی را در دست دارد، … دارد","Besitz (tatsächliche Gewalt über die Sache)","تصرف واقعی بر مال."],
["Hausrecht","Was erlaubt das Hausrecht?","حق صاحب مکان چه اجازه‌ای می‌دهد؟","Entscheiden, wer das Grundstück betreten darf","تعیین اینکه چه کسی وارد محل شود."],
["Besitzstörung","Jemand stört immer wieder den Eingang. Der Besitzer kann …","کسی مدام ورودی را مختل می‌کند؛ متصرف می‌تواند…","Die Störung abwehren und Unterlassung verlangen","دفع مزاحمت و درخواست توقف."],
["Selbsthilfe §229","Ein Schuldner will fliehen, kein Gericht erreichbar. § 229 erlaubt nur …","بدهکار فرار می‌کند و دادگاه در دسترس نیست؛ ماده ۲۲۹ فقط…","Enge Selbsthilfe zur Sicherung des Anspruchs, sofort Gericht/Polizei","خودیاری محدود برای حفظ حق، با مراجعه فوری به دادگاه/پلیس."],
["Defensiver Notstand §228","Ein fremder Hund greift an. Du wehrst dich gegen den Hund. Das ist …","سگ دیگری حمله می‌کند و از خودت دفاع می‌کنی؛ این چیست؟","Defensiver Notstand § 228 BGB","ضرورت دفاعی در برابر مال/حیوان، ماده ۲۲۸ مدنی."],
["Aggressiver Notstand §904","Du nutzt eine fremde Leiter, um einen Brand zu löschen. Eigentümer muss …","از نردبان دیگری برای خاموش‌کردن آتش استفاده می‌کنی؛ مالک باید…","Die Nutzung dulden, wenn die Gefahr viel größer ist (§ 904 BGB)","تحمل کند اگر خطر بسیار بزرگ‌تر است، ماده ۹۰۴."],
["Schadensersatz §823","Wer schuldhaft fremdes Eigentum beschädigt, muss …","کسی با تقصیر مال دیگری را خراب کند باید…","Schadensersatz zahlen (§ 823 BGB)","خسارت بپردازد، ماده ۸۲۳."],
["Vertrag","Ein Sicherheitsauftrag entsteht meist durch …","قرارداد خدمات امنیتی معمولاً با چه چیزی ایجاد می‌شود؟","Einen Vertrag zwischen Auftraggeber und Firma","قرارداد میان کارفرما و شرکت."],
["Delegiertes Hausrecht","Der Eigentümer gibt dem Wachdienst Hausrecht im Vertrag. Der Mitarbeiter darf dann …","مالک در قرارداد حق صاحب مکان را به نگهبانی می‌دهد؛ نگهبان می‌تواند…","Im übertragenen Rahmen Zutritt verweigern und zum Gehen auffordern","در چارچوب واگذارشده از ورود جلوگیری و درخواست ترک کند."],
["Herausgabe §985","Der Eigentümer verlangt seine Sache vom Besitzer ohne Recht. Anspruch aus …","مالک مالش را از متصرف بدون حق می‌خواهد؛ مبنا چیست؟","§ 985 BGB Herausgabeanspruch","درخواست استرداد مال، ماده ۹۸۵."],
["Besitzdiener §855","Der Wachmann hält Schlüssel für den Eigentümer. Er ist …","نگهبان کلیدها را برای مالک نگه می‌دارد؛ او چیست؟","Besitzdiener (§ 855 BGB), er handelt für den Besitzer","متصرف تبعی؛ برای صاحب مال عمل می‌کند."],
["Hausrecht SPEZIAL","SPEZIAL: Gast filmt trotz Verbot und geht nicht. Beste Reihenfolge?","ویژه: مهمان با وجود ممنوعیت فیلم می‌گیرد و نمی‌رود؛ ترتیب درست؟","Hausrecht erklären, freundlich zum Gehen auffordern, Frist setzen, bei Weigerung Polizei – keine Gewalt ohne Rechtsgrundlage.","حق صاحب مکان را توضیح بده، مؤدبانه بخواه برود، مهلت بده، در صورت امتناع پلیس؛ بدون مبنا خشونت نه."]],
diamonds:[
["Tatverdacht","Was ist ein Tatverdacht?","ظن وقوع جرم یعنی چه؟","Konkrete Hinweise, dass eine Straftat passiert ist","نشانه‌های مشخص وقوع جرم."],
["Strafanzeige","Wer erstattet eine Strafanzeige?","شکایت کیفری را چه کسی ثبت می‌کند؟","Jede Person kann eine Straftat bei der Polizei anzeigen","هر کسی می‌تواند به پلیس گزارش دهد."],
["Beweise sichern","Nach einem Diebstahl: Video und Spuren …","بعد از سرقت: ویدیو و ردها را…","Sichern, nicht löschen, der Polizei geben","حفظ کن، پاک نکن، به پلیس بده."],
["Zeugen","Warum Zeugen notieren?","چرا شاهدان را یادداشت کنیم؟","Sie können den Ablauf später bestätigen","بعداً جریان را تأیید می‌کنند."],
["Identität","Wer darf die Identität mit Zwang feststellen?","چه کسی با اجبار هویت را احراز می‌کند؟","Die Polizei, nicht der private Wachdienst","پلیس، نه نگهبانی خصوصی."],
["Durchsuchung","Tasche gegen den Willen durchsuchen darf …","بازرسی کیف برخلاف میل را چه کسی می‌تواند؟","Nur die Polizei mit Rechtsgrundlage; Wachdienst nur mit Einwilligung","فقط پلیس با مبنای قانونی؛ نگهبان فقط با رضایت."],
["Festnahmesituation","§ 127 Abs. 1 StPO beginnt mit: Täter …","ماده ۱۲۷ با چه وضعی شروع می‌شود؟","Auf frischer Tat betroffen oder verfolgt","در حال جرم مشهود یا تعقیب بلافاصله."],
["Fluchtverdacht","Fluchtverdacht heißt: Die Person …","ظن فرار یعنی شخص…","Will sich der Strafverfolgung entziehen","می‌خواهد از پیگرد فرار کند."],
["Frische Tat","„Auf frischer Tat“ bedeutet …","«در حال ارتکاب» یعنی…","Gerade bei der Tat oder direkt danach verfolgt","همان لحظه جرم یا تعقیب بلافاصله بعد از آن."],
["Verhältnismäßigkeit","Festhalten muss immer … sein.","نگه‌داشتن همیشه باید … باشد","Verhältnismäßig: nur so viel Zwang wie nötig","متناسب؛ فقط به اندازه لازم."],
["Polizei unverzüglich","Nach dem Festhalten musst du …","بعد از نگه‌داشتن باید…","Sofort die Polizei rufen und übergeben","فوراً پلیس را خبر کنی و تحویل دهی."],
["Keine Durchsuchung","SPEZIAL: Dieb ist festgehalten. Rucksack gegen seinen Willen öffnen?","ویژه: سارق نگه داشته شده؛ کوله را برخلاف میلش باز کنی؟","Nein. § 127 erlaubt Festhalten, keine Durchsuchung. Polizei abwarten.","نه؛ ماده ۱۲۷ فقط نگه‌داشتن است، نه بازرسی. منتظر پلیس بمان."],
["§127 StPO SPEZIAL","SPEZIAL: Dieb zeigt Ausweis, rennt aber weg. § 127 möglich?","ویژه: سارق کارت نشان می‌دهد ولی فرار می‌کند؛ ماده ۱۲۷ ممکن است؟","Ja, wenn frische Tat + Fluchtverdacht: Die Gründe stehen mit ODER im Gesetz; Identität allein schließt § 127 nicht aus.","بله اگر جرم مشهود و ظن فرار هست؛ شرط‌ها با «یا» آمده‌اند."]],
clubs:[
["Sachkunde §34a","Für viele Wachaufgaben braucht man …","برای بسیاری از کارهای نگهبانی لازم است…","Die Sachkundeprüfung nach § 34a GewO","آزمون صلاحیت ماده ۳۴a."],
["Dienstausweis","Der Dienstausweis zeigt …","کارت خدمت نشان می‌دهد…","Name, Firma und Aufgabe des Mitarbeiters","نام، شرکت و وظیفه نگهبان."],
["Keine Polizei","Die Uniform darf nicht …","یونیفرم نباید…","Mit Polizei verwechselt werden","با پلیس اشتباه گرفته شود."],
["Wachbuch","Im Wachbuch steht …","در دفتر نگهبانی نوشته می‌شود…","Zeit, Ort, Vorfall und Maßnahmen","زمان، مکان، حادثه و اقدام‌ها."],
["Dienstanweisung","Die Dienstanweisung sagt …","دستورالعمل خدمت می‌گوید…","Was der Mitarbeiter am Objekt genau tun muss","نگهبان در محل دقیقاً چه کند."],
["Eigenschutz","Erste Regel im Einsatz?","قاعده اول در مأموریت؟","Eigenschutz und Sicherheitsabstand","حفاظت از خود و فاصله ایمنی."],
["Deeskalation","Deeskalation heißt …","تنش‌زدایی یعنی…","Ruhig sprechen, Abstand halten, Lage beruhigen","آرام صحبت، فاصله، آرام‌کردن وضعیت."],
["Notausgang","Ein Notausgang muss immer …","خروجی اضطراری همیشه باید…","Frei und erkennbar bleiben","آزاد و قابل تشخیص بماند."],
["EMA / NSL","EMA-Alarm geht an …","هشدار دزدگیر به کجا می‌رود؟","Die Notruf- und Serviceleitstelle (NSL), dann Intervention","مرکز دریافت هشدار و سپس نیروی مداخله."],
["Revierdienst","Revierdienst bedeutet …","گشت دوره‌ای یعنی…","Kontrollen zu wechselnden Zeiten, Lücken bleiben möglich","بازرسی در زمان‌های متغیر؛ فاصله‌های بدون نظارت ممکن است."],
["Zuverlässigkeit","BewachV verlangt vom Personal …","مقررات نگهبانی از نیرو چه می‌خواهد؟","Zuverlässigkeit und geordnete Verhältnisse","قابل اعتماد بودن و شرایط منظم."],
["§34a Abs.5","SPEZIAL: § 34a Abs. 5 GewO gibt dem Wachdienst …","ویژه: بند ۵ ماده ۳۴a به نگهبانی چه می‌دهد؟","Keine Polizeirechte; nur Jedermannsrechte, übertragene Rechte und besondere Befugnisse","حق پلیس نه؛ فقط حقوق عمومی هر شهروند، حقوق واگذارشده و اختیارات خاص."],
["Sicherheitskonzept","SPEZIAL: Gutes Konzept für ein Lager: Reihenfolge?","ویژه: طرح خوب برای انبار؛ ترتیب چیست؟","Risikoanalyse → Schutzziele → TOP-Maßnahmen (Technik, Organisation, Personal) → Kosten und Empfehlung","تحلیل ریسک، هدف‌ها، تدابیر فنی/سازمانی/نیرویی، هزینه و پیشنهاد."]]}
;
const SPECIAL_WRONGS={
"spades-K":["Ja, Beleidigung ist immer ein Angriff, ein Schlag ist erlaubt.","Ja, aber nur ein leichter Schlag."],
"spades-A":["Ja, Ware in der Tasche ist immer Diebstahl, Festnahme sofort.","Ja, aber nur wenn die Ware teuer ist."],
"hearts-A":["Handy wegnehmen und Gast mit Gewalt hinausziehen.","Nichts tun, Hausrecht gibt es für Wachdienste nie."],
"diamonds-Q":["Ja, § 127 erlaubt auch die Durchsuchung.","Ja, wenn Zeugen zuschauen."],
"diamonds-A":["Nein, Ausweis gezeigt heißt nie § 127.","Nur wenn beide Gründe zusammen vorliegen."],
"clubs-K":["Volle Polizeirechte wie ein Beamter.","Gar keine Rechte, nicht einmal Notwehr."],
"clubs-A":["Zuerst Kameras kaufen, Analyse später.","Nur mehr Personal, Technik ist unwichtig."]};

const TERM_FA={"spades-2":"برداشتن مال دیگری","spades-3":"عمد","spades-4":"بی‌احتیاطی","spades-5":"آسیب بدنی §223","spades-6":"تخریب مال §303","spades-7":"ورود غیرمجاز §123","spades-8":"توهین §185","spades-9":"تهدید §241","spades-10":"اجبار §240","spades-J":"تصاحب مال دیگری §246","spades-Q":"حالت ضرورت §34","spades-K":"دفاع مشروع §32","spades-A":"سرقت §242",
"hearts-2":"مالکیت §903","hearts-3":"تصرف","hearts-4":"حق صاحب مکان","hearts-5":"مزاحمت در تصرف","hearts-6":"خودیاری §229","hearts-7":"ضرورت دفاعی §228","hearts-8":"ضرورت تعرضی §904","hearts-9":"جبران خسارت §823","hearts-10":"قرارداد","hearts-J":"حق صاحب مکان واگذارشده","hearts-Q":"استرداد مال §985","hearts-K":"متصرف تبعی §855","hearts-A":"حق صاحب مکان، ویژه",
"diamonds-2":"ظن وقوع جرم","diamonds-3":"شکایت کیفری","diamonds-4":"حفظ مدارک","diamonds-5":"شاهدان","diamonds-6":"هویت","diamonds-7":"بازرسی","diamonds-8":"وضعیت بازداشت","diamonds-9":"ظن فرار","diamonds-10":"جرم مشهود","diamonds-J":"تناسب","diamonds-Q":"پلیس، فوراً","diamonds-K":"بازرسی ممنوع","diamonds-A":"بازداشت موقت §127، ویژه",
"clubs-2":"صلاحیت تخصصی §34a","clubs-3":"کارت خدمت","clubs-4":"پلیس نیست","clubs-5":"دفتر نگهبانی","clubs-6":"دستورالعمل خدمت","clubs-7":"حفاظت از خود","clubs-8":"تنش‌زدایی","clubs-9":"خروجی اضطراری","clubs-10":"دزدگیر / مرکز هشدار","clubs-J":"گشت دوره‌ای","clubs-Q":"قابل اعتماد بودن","clubs-K":"اختیارات نگهبان §34a","clubs-A":"طرح امنیتی"};
const CORRECT_FA={"spades-2":"گرفتن مال دیگری برخلاف میل متصرف.","spades-3":"شخص می‌داند چه می‌کند و همان را می‌خواهد.","spades-4":"دقت کافی نکردن و باعث خسارت شدن.","spades-5":"§223 قانون کیفری: آسیب بدنی","spades-6":"تخریب مال طبق §303 قانون کیفری","spades-7":"ورود یا ماندن غیرمجاز طبق §123 قانون کیفری","spades-8":"توهین طبق §185 قانون کیفری","spades-9":"تهدید طبق §241 قانون کیفری","spades-10":"اجبار طبق §240 قانون کیفری","spades-J":"تصاحب مال دیگری §246: مال پیداشده باید تحویل داده شود.","spades-Q":"بله، §34: جان نجات‌یافته بسیار سنگین‌تر از در است.","spades-K":"نه. §32 حمله غیرقانونی فعلی می‌خواهد؛ توهین به‌تنهایی اجازه زدن نمی‌دهد. فاصله بگیر، آرام کن، ثبت کن.","spades-A":"نه به‌سادگی: §242 عمد و قصد تصاحب می‌خواهد؛ فراموشی و همکاری خلاف سرقت است.",
"hearts-2":"مالکیت، §903 قانون مدنی","hearts-3":"تصرف، یعنی سلطه واقعی بر مال","hearts-4":"تصمیم‌گیری درباره اینکه چه کسی وارد زمین/محل شود","hearts-5":"دفع مزاحمت و درخواست توقف آن","hearts-6":"خودیاری محدود برای حفظ حق، با مراجعه فوری به دادگاه/پلیس","hearts-7":"ضرورت دفاعی §228 قانون مدنی","hearts-8":"استفاده را تحمل کند، اگر خطر بسیار بزرگ‌تر است (§904).","hearts-9":"جبران خسارت بپردازد (§823 قانون مدنی).","hearts-10":"قرارداد میان کارفرما و شرکت","hearts-J":"در چارچوب واگذارشده از ورود جلوگیری و درخواست ترک محل کند.","hearts-Q":"حق استرداد مال طبق §985 قانون مدنی","hearts-K":"متصرف تبعی (§855)؛ برای متصرف اصلی عمل می‌کند.","hearts-A":"حق صاحب مکان را توضیح بده، مؤدبانه بخواه برود، مهلت بده، در صورت امتناع پلیس؛ بدون مبنای قانونی خشونت نه.",
"diamonds-2":"نشانه‌های مشخص که جرمی رخ داده است.","diamonds-3":"هر شخص می‌تواند جرم را به پلیس گزارش دهد.","diamonds-4":"حفظ کن، پاک نکن و به پلیس بده.","diamonds-5":"بعداً می‌توانند جریان را تأیید کنند.","diamonds-6":"پلیس، نه نگهبانی خصوصی.","diamonds-7":"فقط پلیس با مبنای قانونی؛ نگهبان فقط با رضایت.","diamonds-8":"در حال جرم مشهود دیده‌شده یا تعقیب‌شده","diamonds-9":"می‌خواهد از پیگرد کیفری فرار کند.","diamonds-10":"همان هنگام جرم یا تعقیب بلافاصله پس از آن","diamonds-J":"متناسب: فقط به اندازه لازم اجبار","diamonds-Q":"فوراً پلیس را خبر کن و تحویل بده.","diamonds-K":"نه. §127 اجازه نگه‌داشتن می‌دهد، نه بازرسی. منتظر پلیس بمان.","diamonds-A":"بله، اگر جرم مشهود و ظن فرار باشد: شرط‌ها در قانون با «یا» آمده‌اند؛ هویت به‌تنهایی §127 را منتفی نمی‌کند.",
"clubs-2":"آزمون صلاحیت تخصصی طبق §34a قانون صنفی","clubs-3":"نام، شرکت و وظیفه نگهبان","clubs-4":"با پلیس اشتباه گرفته شود.","clubs-5":"زمان، مکان، حادثه و اقدام‌ها","clubs-6":"نگهبان در محل دقیقاً چه کاری باید بکند.","clubs-7":"حفاظت از خود و فاصله ایمنی","clubs-8":"آرام صحبت کردن، فاصله گرفتن و آرام‌کردن وضعیت","clubs-9":"آزاد و قابل تشخیص بماند.","clubs-10":"مرکز دریافت هشدار و خدمات (NSL)، سپس نیروی مداخله","clubs-J":"بازرسی در زمان‌های متغیر؛ فاصله‌های بدون نظارت ممکن است بماند.","clubs-Q":"قابل اعتماد بودن و شرایط منظم","clubs-13":"حق پلیس نه؛ فقط حقوق هر شهروند، حقوق واگذارشده و اختیارات خاص","clubs-K":"حق پلیس نه؛ فقط حقوق هر شهروند، حقوق واگذارشده و اختیارات خاص","clubs-A":"تحلیل ریسک ← هدف‌های حفاظتی ← تدابیر فنی، سازمانی و نیرویی ← هزینه و پیشنهاد"};
function buildDeck(){const d=[];SUITS.forEach(s=>RANKS.forEach((r,i)=>{const e=DATA[s.id][i];
 d.push({id:s.id+"-"+r,suit:s.id,moduleId:s.id,moduleName:s.name,moduleFa:s.moduleFa,moduleColor:s.color,moduleIcon:s.icon,sym:s.sym,red:s.red,rank:r,value:i+2,term:e[0],termFa:TERM_FA[s.id+"-"+r]||e[0],qDe:e[1],qFa:e[2],correct:e[3],correctFa:CORRECT_FA[s.id+"-"+r]||e[4],explainFa:e[4],
  deep:i>=9,special:!!SPECIAL_WRONGS[s.id+"-"+r],wrongs:SPECIAL_WRONGS[s.id+"-"+r]||null,
  type:i>=9?"deep":(i%2===0?"cloze":"mcq"),review:"NEEDS_REVIEW",source:s.source});}));return d;}
const SPECIAL_WRONGS_FA={
"spades-K":["بله، توهین همیشه حمله است و زدن مجاز است.","بله، ولی فقط یک ضربه سبک."],
"spades-A":["بله، کالا در کیف همیشه سرقت است؛ بازداشت فوری.","بله، ولی فقط اگر کالا گران باشد."],
"hearts-A":["تلفن را بگیر و مهمان را با زور بیرون بکش.","هیچ کاری نکن؛ نگهبانی هرگز حق صاحب مکان ندارد."],
"diamonds-Q":["بله، ماده ۱۲۷ بازرسی را هم اجازه می‌دهد.","بله، اگر شاهدان نگاه کنند."],
"diamonds-A":["نه، نشان دادن کارت یعنی هرگز ماده ۱۲۷ نیست.","فقط اگر هر دو شرط با هم باشند."],
"clubs-K":["اختیارات کامل پلیس مثل یک مأمور دولتی.","هیچ حقی ندارد، حتی دفاع مشروع هم نه."],
"clubs-A":["اول دوربین بخر، تحلیل بعداً.","فقط نیروی بیشتر؛ فناوری مهم نیست."]};
function optionsFor(card){let wrongs;
 if(card.wrongs){const fa=SPECIAL_WRONGS_FA[card.id]||[];
  wrongs=card.wrongs.map((w,i)=>({text:w,fa:fa[i]||"ترجمه: این گزینه را با دقت بررسی کن.",ok:false}));}
 else{const same=buildDeck().filter(c=>c.suit===card.suit&&c.id!==card.id);
  const idx=RANKS.indexOf(card.rank);
  wrongs=[same[(idx+3)%12],same[(idx+7)%12]].map(c=>({text:c.correct,fa:c.correctFa,ok:false}));}
 const opts=[{text:card.correct,fa:card.correctFa,ok:true}].concat(wrongs);
 const seed=[...card.id].reduce((a,c)=>a+c.charCodeAt(0),0);
 const shuffled=opts.map((o,i)=>[((seed*(i+3))%7),o]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
 /* Choice colours rotate by card seed: green/red/blue never reveal the answer. */
 const cols=["green","red","blue"],rot=seed%3;
 shuffled.forEach((o,i)=>o.color=cols[(i+rot)%3]);
 return shuffled;}
function shuffle(a,rng){a=a.slice();rng=rng||Math.random;for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function deal(handSize,rng){const deck=shuffle(buildDeck(),rng);const hands=[[],[],[],[]];
 for(let n=0;n<handSize;n++)for(let p=0;p<4;p++)hands[p].push(deck[n*4+p]);
 hands.forEach(h=>h.sort((a,b)=>SUITS.findIndex(s=>s.id===a.suit)-SUITS.findIndex(s=>s.id===b.suit)||b.value-a.value));
 return{hands,unused:deck.slice(handSize*4)};}
function legalCards(hand,ledSuit){if(!ledSuit)return hand.slice();
 const follow=hand.filter(c=>c.suit===ledSuit);return follow.length?follow:hand.slice();}
function effectivePower(play,trump,ledSuit){/* wrong: rank 1, non-trump, suit unchanged */
 if(!play.correct)return 1;
 if(play.card.suit===trump)return 100+play.card.value;
 if(play.card.suit===ledSuit)return 10+play.card.value;
 return play.card.value/100;}
function trickWinner(plays,trump){const led=plays[0].card.suit;let best=plays[0],bp=effectivePower(plays[0],trump,led);
 plays.slice(1).forEach(p=>{const pw=effectivePower(p,trump,led);if(pw>bp){best=p;bp=pw;}});return best.player;}
const targetTricks=h=>Math.floor(h/2)+1; /* 5→3, 7→4, 13→7 */
const hakemSees=h=>h===13?5:(h===7?4:3);
const LOGIC={SUITS,RANKS,buildDeck,optionsFor,deal,legalCards,effectivePower,trickWinner,targetTricks,hakemSees,shuffle};
if(typeof module!=="undefined"&&module.exports)module.exports=LOGIC;
if(typeof window==="undefined")return;
window.HOKM_LOGIC=LOGIC;
const KEY="fachkraft-hokm-v51";
let T=JSON.parse(localStorage.getItem(KEY)||"{}");T.xp=T.xp||0;T.rounds=T.rounds||0;T.wins=T.wins||0;
const saveT=()=>localStorage.setItem(KEY,JSON.stringify(T));
const esc=s=>String(s==null?"":s).replace(/[&<>\"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const wrap=()=>document.getElementById("gameWrap");
const PLAYERS=[{id:"user",name:"تو",fa:"شما",bot:false,skill:1},{id:"sara",name:"Sara",fa:"رقیب ۱ · متوسط",bot:true,skill:.68},
 {id:"murat",name:"Murat",fa:"هم‌تیمی تو · قوی",bot:true,skill:.85},{id:"lena",name:"Lena",fa:"رقیب ۲ · مبتدی",bot:true,skill:.5}];
let G=null;let gameSeq=0;
let showTutorial=!localStorage.getItem("fachkraft-hokm-tutorial-seen");let tutorialStep=0;
const TUTORIAL=[
["۱) حاکم و حکم","حاکم چند کارت اولش را می‌بیند و یک خال را «حکم» انتخاب می‌کند. هر خال فقط یک ماژول است و سؤال‌ها قاطی نمی‌شوند: ♠ فقط جرم‌های قانون کیفری، ♥ فقط حقوق مدنی و حق صاحب مکان، ♦ فقط آیین دادرسی کیفری، ♣ فقط مقررات نگهبانی."],
["۲) کارت اول و پیروی از خال","برنده دست قبلی کارت اول را می‌اندازد. خال آن کارت «خال شروع» است. اگر از همان خال کارت داری، باید همان خال را بازی کنی؛ کارت‌های مجاز روشن و کارت‌های ممنوع خاموش‌اند."],
["۳) حکم کی می‌بُرد؟","حکم فقط وقتی می‌بُرد که از خال شروع کارت نداشته باشی. اگر خال شروع را داری، انداختن حکم ممنوع است."],
["۴) چه کسی دست را می‌برد؟","اگر حکمِ درست بازی شده باشد، بزرگ‌ترین حکم می‌برد. اگر حکم نباشد، بزرگ‌ترین کارتِ خال شروع می‌برد. آس بزرگ‌ترین و ۲ کوچک‌ترین است."],
["۵) سؤال هر کارت","بعد از انداختن کارت، سؤال آلمانی با ترجمه فارسی می‌آید. پاسخ درست یعنی قدرت کامل کارت و +۱۰ XP دانش (با راهنما +۵). پاسخ اشتباه جریمه ندارد، ولی قدرت کارت در همان دست ۱ می‌شود و حکم هم حساب نمی‌شود."],
["۶) از ربات‌ها هم یاد بگیر","سؤال هم‌تیمی و رقیب‌ها را هم می‌بینی: جواب انتخابی آن‌ها، درست یا غلط و توضیح فارسی. لازم نیست جواب بدهی؛ فقط بخوان و بعد Weiter را بزن."],
["۷) برد دور","در بازی سریع ۷ کارتی، تیمی که اول ۴ دست ببرد برنده است. در حکم کلاسیک ۱۳ کارتی، اول ۷ دست. امتیاز دانش هر بازیکن جدا از دست‌های برده‌شده شمرده می‌شود."]];
function tutorialHtml(){if(!showTutorial)return"";
 const st=TUTORIAL[tutorialStep];
 return `<div class="hk-tutorial-backdrop" role="dialog" aria-modal="true" aria-label="آموزش بازی حکم" dir="rtl"><div class="hk-tutorial">
 <div class="hk-tutorial-top"><b>🎓 آموزش حکم · گام ${tutorialStep+1} از ${TUTORIAL.length}</b><button class="hk-tutorial-x" onclick="hokmTutorialClose()" aria-label="بستن آموزش">✕</button></div>
 <div class="hk-tutorial-dots">${TUTORIAL.map((_,i)=>`<span class="${i===tutorialStep?"on":""}"></span>`).join("")}</div>
 <h3>${st[0]}</h3><p>${st[1]}</p>
 <div class="hk-tutorial-actions">
 ${tutorialStep>0?`<button class="hk-btn ghost" onclick="hokmTutorialStep(${tutorialStep-1})">← قبلی</button>`:""}
 ${tutorialStep<TUTORIAL.length-1?`<button class="hk-btn gold" onclick="hokmTutorialStep(${tutorialStep+1})">بعدی →</button>`
 :`<button class="hk-btn gold" onclick="hokmTutorialClose()">فهمیدم، بازی کنیم 🂡</button>`}
 </div><small>هر وقت خواستی با دکمه «❓ آموزش» دوباره ببین.</small></div></div>`;}
window.hokmHelp=function(){showTutorial=true;tutorialStep=0;if(G)render();else home();};
window.hokmTutorialStep=function(n){tutorialStep=Math.max(0,Math.min(TUTORIAL.length-1,n));if(G)render();else home();};
window.hokmTutorialClose=function(){showTutorial=false;localStorage.setItem("fachkraft-hokm-tutorial-seen","1");if(G)render();else home();};
function suitOf(id){return SUITS.find(x=>x.id===id);}
function turnBanner(){
 if(!G)return"";
 let txt="";
 if(G.botQuestion)txt=`📚 سؤال ${PLAYERS[G.botQuestion.player].name} را بخوان؛ لازم نیست جواب بدهی. بعد «Weiter» را بزن.`;
 else if(G.phase==="trump")txt=PLAYERS[G.hakem].bot?`👑 حاکم ${PLAYERS[G.hakem].name} است؛ دارد حکم را انتخاب می‌کند…`:`👑 تو حاکمی؛ یک خال را به‌عنوان حکم انتخاب کن.`;
 else if(G.phase==="question")txt=`❓ نوبت توست: سؤال کارتت را جواب بده. درست = قدرت کامل، اشتباه = قدرت ۱.`;
 else if(G.phase==="trickDone")txt=`🏁 دست تمام شد؛ دلیل برد را بخوان. برنده دست بعدی را شروع می‌کند.`;
 else if(G.phase==="practice")txt=`🎯 تمرین خطاها: سؤال‌های اشتباهت را دوباره جواب بده؛ نتیجه بازی عوض نمی‌شود.`;
 else if(G.phase==="roundDone")txt=`🏆 دور تمام شد؛ گزارش فارسی، خطاها و پیشنهاد تمرین را ببین.`;
 else if(G.turn===0){const led=G.trick.length?G.trick[0].card.suit:null;
  txt=led?(G.hands[0].some(c=>c.suit===led)?`👉 نوبت توست: خال شروع ${suitLabel(led)} است؛ فقط کارت روشنِ همان خال را بزن.`:`👉 نوبت توست: از خال شروع نداری؛ می‌توانی با حکم ببُری یا کارت دیگری رد بدهی.`)
  :`👉 نوبت توست و تو شروع می‌کنی؛ هر کارتی بزنی، خالش «خال شروع» می‌شود.`;}
 else txt=`⏳ نوبت ${PLAYERS[G.turn].name} است؛ کارت و سؤالش را تماشا کن و یاد بگیر.`;
 return `<div class="hk-turnbanner" dir="rtl">${txt}</div>`;}
window.hokmBotExpand=function(){if(G){G.botExpanded=true;render();}};
function botQuestionHtml(){
 if(!G||!G.botQuestion)return"";
 const b=G.botQuestion,c=b.card,su=suitOf(c.suit);
 if(!G.botExpanded){
  const golden=(c.explainFa||"").split(/[.!؟]/)[0];
  return `<button class="hk-botbubble" dir="rtl" onclick="hokmBotExpand()" aria-label="سؤال کامل ربات را نشان بده">
   <img class="hk-bubble-photo" src="${window.Participants?window.Participants.imgFor(PLAYERS[b.player].id):""}" alt="${esc(PLAYERS[b.player].name)}" loading="lazy">
   <span class="hk-golden"><b>${PLAYERS[b.player].name}</b> ${b.correct?"✅ RICHTIG":"❌ FALSCH"} ·
   <b dir="ltr">${esc(c.term)}</b> — ${esc(golden)}.
   <br><small>👆 بزن تا سؤال کامل و جوابش بیاید · نکته طلایی همین یک خط است</small></span>
   <span>${c.rank} ${c.sym}</span></button>`;
 }
 return `<div class="hk-botq" dir="rtl" style="--suit:${su.color}">
 <div class="hk-botq-head"><b>${PLAYERS[b.player].name} کارت ${c.rank} ${c.sym} را انداخت</b>
 <span class="hk-module" style="background:${su.color}">${su.icon} ${su.sym} ${esc(su.name)} · ${esc(su.moduleFa)}</span></div>
 <p class="hk-botq-term"><b dir="ltr">${esc(c.term)}</b> · ${esc(c.termFa)}</p>
 <p class="de" dir="ltr">${esc(c.qDe)}</p><p class="fa">${esc(c.qFa)}</p>
 <div class="hk-bigbanner ${b.correct?"ok":"bad"}" role="status"><span dir="ltr">${b.correct?"RICHTIG ✅":"FALSCH ❌"}</span><b>${b.correct?"درست":"غلط"} · ${PLAYERS[b.player].name}</b></div>
 <div class="hk-botq-answer ${b.correct?"ok":"bad"}">
 <b>${b.correct?"✅ درست جواب داد":"❌ اشتباه جواب داد"} · +${b.xp} XP دانش</b>
 <p>جواب انتخابی او: <span dir="ltr">${esc(b.chosen.text)}</span></p><p>${esc(b.chosen.fa)}</p>
 ${b.correct?"":`<p>جواب درست: <span dir="ltr">${esc(c.correct)}</span></p><p>${esc(c.correctFa)}</p>`}
 <p>📖 ${esc(c.explainFa)}</p>
 <p>${b.correct?"پس کارت با قدرت کامل "+c.value+" بازی می‌شود.":"پس قدرت کارت در این دست ۱ می‌شود و حکم حساب نمی‌شود."}</p>
 </div><p class="hk-botq-next">خواندی؟ دکمه سبز <b>Weiter</b> را بزن؛ اگر نزنی، خودش بعد از چند ثانیه ادامه می‌دهد.</p></div>`;}

const reduced=()=>window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
const delay=ms=>new Promise(r=>setTimeout(r,reduced()?0:ms));
function head(){return `<div class="hk-wrap"><div class="hk-head"><h2>🂡 IHK HOKM v91 · Das Sicherheitskartenspiel</h2>
<p dir="rtl">حکم ایرانی واقعی: تو + هم‌تیمی هوش مصنوعی در برابر دو رقیب هوش مصنوعی (آفلاین). بازی با دوستان واقعی بعداً با Supabase می‌آید؛ دست‌های دیگران پنهان است. بدون تایمر و بدون جریمه.</p>
<p dir="rtl">⭐ XP دانشی تو: <b>${T.xp}</b> · دورها: ${T.rounds} · برد تیم تو: ${T.wins}</p></div>`;}
function compactHead(){return `<div class="hk-wrap"><div class="hk-topstrip" dir="rtl"><b>🂡 IHK HOKM v91</b><span>⭐ XP ${T.xp}</span><span>${G.mode==="free"?"آزاد":"تیمی ۲×۲"} · ${G.handSize} کارت</span><button class="hk-helpmini" onclick="hokmHelp()">❓ آموزش</button></div>`;}
function home(){G=null;wrap().innerHTML=head()+tutorialHtml()+`<button class="hk-btn gold hk-helpbtn" onclick="hokmHelp()">❓ آموزش قدم‌به‌قدم بازی حکم</button>`+`
<div class="hk-legend" dir="rtl">${SUITS.map(s=>`<span class="${s.red?"":""}"><b dir="ltr">${s.sym} ${esc(s.name)}</b><br>${esc(s.fa)}</span>`).join("")}</div>
<div class="hk-msg" dir="rtl"><b>قانون ساده:</b> حاکم چند کارت اول را می‌بیند و حکم را انتخاب می‌کند. اگر از خال شروع‌شده کارت داری باید همان خال را بازی کنی. بعد از انداختن کارت، سؤالش می‌آید: درست = قدرت کامل +۱۰ XP (با راهنما +۵)، اشتباه = ۰ XP و قدرت مؤثر کارت ۱ و غیرحکم فقط برای همان دست؛ خال کارت عوض نمی‌شود. امتیاز دانش جدا از امتیاز دست است؛ هر دست +۲ امتیاز بازی و برد دست +۲۰ XP دوره (سقف حقوق ۳۰۰ از ۱۰۰۰).</div>
<p dir="rtl"><b>حالت تیمی حکم (۲ در برابر ۲):</b></p>
<div class="hk-actions">
<button class="hk-btn gold" onclick="hokmStart('hokm',7)">⚡ سریع ۷ کارتی (پیش‌فرض) · اول به ۴ دست</button>
<button class="hk-btn" onclick="hokmStart('hokm',13)">🂡 کلاسیک ۱۳ کارتی · اول به ۷ دست</button>
<button class="hk-btn ghost" onclick="hokmStart('hokm',5)">۵ کارتی · اول به ۳ دست</button></div>
<p dir="rtl"><b>حالت آزاد آموزشی (هرکس برای خودش، همه دست‌ها):</b></p>
<div class="hk-actions">
<button class="hk-btn" onclick="hokmStart('free',7)">🎓 آزاد ۷ کارتی</button>
<button class="hk-btn ghost" onclick="hokmStart('free',13)">🎓 آزاد ۱۳ کارتی</button></div>
<p dir="rtl">کارت‌های پایین (۲ تا ۱۰) سؤال سریع یا جای خالی‌اند؛ J/Q/K/A ویژه و عمیق‌اند، مثل §127، §242، Notwehr و Hausrecht. همه سؤال‌ها NEEDS_REVIEW آموزشی‌اند، نه رسمی IHK.</p>
</div>`;}
window.hokmHome=home;
window.hokmStart=function(mode,handSize){if(window.ArcadeAudio){ArcadeAudio.unlock();ArcadeAudio.shuffle();ArcadeAudio.startMusic();}
 const hakem=G? (G.hakem+1)%4 : 0;
 const d=deal(handSize);
 G={mode,handSize,hands:d.hands,hakem,trump:null,leader:hakem,turn:hakem,trick:[],tricksWon:[0,0,0,0],
  knowledge:[0,0,0,0],trickScore:[0,0,0,0],phase:"trump",pending:null,hintUsed:false,msg:"",lastExplain:"",roundDone:false,trickNo:1,id:++gameSeq,botRunning:false,botTimer:null,autoTimer:null,resolvedTrick:0,botQuestion:null,botWaitResolve:null,botWaitTimer:null,lastWhy:"",
  stats:Object.fromEntries(SUITS.map(x=>[x.id,{correct:0,wrong:0}])),errors:[],stars:0,crowns:0,minuses:0,feedbackFx:null,answerFeedback:null,practice:null};
 if(PLAYERS[hakem].bot){const seen=G.hands[hakem].slice(0,hakemSees(handSize));
  const counts={};seen.forEach(c=>counts[c.suit]=(counts[c.suit]||0)+1);
  G.trump=Object.keys(counts).sort((a,b)=>counts[b]-counts[a])[0];G.phase="play";
  G.msg=`حاکم ${PLAYERS[hakem].name} است و حکم را انتخاب کرد: ${suitLabel(G.trump)}`;
  render();scheduleBots();}
 else{G.msg=`تو حاکمی! ${hakemSees(handSize)} کارت اولت را ببین و خال حکم را انتخاب کن.`;render();}
};
function suitLabel(id){const s=SUITS.find(x=>x.id===id);return s.sym+" "+s.name+" · "+s.fa;}
window.hokmTrump=function(suit){if(!G||G.phase!=="trump")return;G.trump=suit;G.phase="play";
 G.leader=G.hakem;G.turn=G.hakem;G.msg="حکم انتخاب شد: "+suitLabel(suit)+" — حاکم شروع می‌کند؛ یک کارت بزن.";render();};
function teamOf(p){return p%2;}
function scoreBoard(){
 const trump=G.trump?`<span class="hk-chip trump-chip" style="--suit:${suitOf(G.trump).color}">👑 حکم <b dir="ltr">${esc(suitLabel(G.trump))}</b></span>`:`<span class="hk-chip">👑 حکم <b>هنوز انتخاب نشده</b></span>`;
 const players=window.Participants?window.Participants.html({
  user:{xp:G.knowledge[0],tricks:G.tricksWon[0],active:G.turn===0},
  sara:{xp:G.knowledge[1],tricks:G.tricksWon[1],active:G.turn===1},
  murat:{xp:G.knowledge[2],tricks:G.tricksWon[2],active:G.turn===2},
  lena:{xp:G.knowledge[3],tricks:G.tricksWon[3],active:G.turn===3}})
  :PLAYERS.map((p,i)=>`<span class="hk-chip player-chip ${i===0?"mine":""}">${esc(p.name)} <b>${G.tricksWon[i]} دست</b><small>⭐ دانش ${G.knowledge[i]} XP</small></span>`).join("");
 if(G.mode==="hokm"){const tw=[G.tricksWon[0]+G.tricksWon[2],G.tricksWon[1]+G.tricksWon[3]];
  return `${players}<div class="hk-score players" dir="rtl"></div><div class="hk-score teamline" dir="rtl"><span class="hk-chip mine">تیم تو <b>${tw[0]}/${targetTricks(G.handSize)} دست</b></span>${trump}<span class="hk-chip">Sara+Lena <b>${tw[1]} دست</b></span><span class="hk-chip hk-rewards">👑 ${G.crowns} · ⭐ ${G.stars} · − ${G.minuses}</span></div>`;}
 return `${players}<div class="hk-score players" dir="rtl"></div><div class="hk-score teamline" dir="rtl">${trump}<span class="hk-chip">حالت آزاد: هرکس برای خودش</span></div>`;}
function backs(n){return `<div class="hk-backs">${Array.from({length:Math.min(n,7)},()=>'<span class="hk-back"></span>').join("")}</div>`;}
function table(){
 const avatar=p=>`<img class="hk-avatar-photo a${p}" src="${window.Participants?window.Participants.imgFor(PLAYERS[p].id):""}" alt="${esc(PLAYERS[p].name)}" loading="lazy">`;
 const seat=(p,cls)=>`<div class="hk-seat ${cls}">${avatar(p)}<span class="who ${G.turn===p&&G.phase==="play"?"turn":""}">${esc(PLAYERS[p].name)} · ${G.hands[p].length} 🂠${G.hakem===p?" · حاکم":""}</span>${p!==0?backs(G.hands[p].length):""}</div>`;
 const played=G.trick.map(pl=>`<div class="hk-played p${pl.player} suit-${pl.card.suit} ${G.trump===pl.card.suit?"is-trump":""}" style="--suit:${suitOf(pl.card.suit).color}">
   <span class="hk-suitband">${suitOf(pl.card.suit).icon} ${pl.card.sym} ${esc(suitOf(pl.card.suit).name)}</span>
   <b>${pl.card.rank} ${pl.card.sym}</b><small dir="ltr">${esc(pl.card.term)}</small><small class="term-fa" dir="rtl">${esc(pl.card.termFa)}</small>
   <span class="pow ${pl.correct?"ok":"bad"}">${pl.correct===null?"منتظر پاسخ":pl.correct?"قدرت "+pl.card.value:"قدرت ۱"}</span></div>`).join("");
 const tw=[G.tricksWon[0]+G.tricksWon[2],G.tricksWon[1]+G.tricksWon[3]];
 return `<div class="hk-table ${G.phase==="question"?"qmode":""}"><span class="hk-badge team" dir="ltr">🏆 Team A<br><b>${tw[0]}</b> / ${targetTricks(G.handSize)} Hands · Team B ${tw[1]}</span>
 <span class="hk-badge trump" dir="ltr">Hokm: ${G.trump?esc(suitLabel(G.trump)):"—"}</span>
 <span class="hk-deck" aria-hidden="true"><i>IHK</i></span>
 ${seat(2,"top")}${seat(1,"right")}${seat(3,"left")}${seat(0,"bottom")}
 <div class="hk-center"><div class="hk-trick">${played||'<p style="color:#fff;text-align:center;line-height:1.8" dir="rtl">میز خالی است؛<br>کارت اول را بزن.</p>'}</div></div></div>`;}
function handHtml(){
 const led=G.trick.length?G.trick[0].card.suit:null;
 const legal=G.phase==="play"&&G.turn===0?legalCards(G.hands[0],led).map(c=>c.id):[];
 const show=G.phase==="trump"?G.hands[0].slice(0,hakemSees(G.handSize)):G.hands[0];
 const rule=G.phase==="play"&&G.turn===0?(led?(G.hands[0].some(c=>c.suit===led)?`خال شروع <b dir="ltr">${esc(suitLabel(led))}</b> است؛ فقط همان خال مجاز است. حکم فقط وقتی می‌بُرد که از خال شروع نداشته باشی.`:`از خال شروع <b dir="ltr">${esc(suitLabel(led))}</b> نداری؛ می‌توانی با حکم <b dir="ltr">${esc(suitLabel(G.trump))}</b> ببُری یا کارت دیگری رد بدهی.`):`تو شروع می‌کنی؛ هر کارتی مجاز است. خال کارت تو «خال شروع» می‌شود.`):"";
 const reason=c=>{
  if(G.phase!=="play"||G.turn!==0)return G.trump===c.suit?"👑 حکم":"";
  if(!led)return "✅ مجاز: تو شروع می‌کنی";
  if(c.suit===led)return "✅ مجاز: همان خال شروع";
  if(G.hands[0].some(x=>x.suit===led))return "⛔ ممنوع: خال شروع داری";
  return c.suit===G.trump?"✅ مجاز: با حکم می‌بُری":"✅ مجاز: رد دادن کارت";};
 return `${rule?`<p class="hk-rule" dir="rtl">${rule}</p>`:""}<p class="hk-handlabel" dir="rtl"><b>${G.phase==="trump"?hakemSees(G.handSize)+" کارت اول تو:":"دست تو ("+G.hands[0].length+" کارت) — کارت روشن مجاز، کارت خاموش ممنوع:"}</b></p>
 <div class="hk-hand" dir="ltr">${show.map(c=>`<button class="hk-card suit-${c.suit} ${G.trump===c.suit?"is-trump":""} ${legal.includes(c.id)?"legal":(G.phase==="play"&&G.turn===0?"illegal":"")} ${G.pending&&G.pending.id===c.id?"sel":""}"
  style="--suit:${suitOf(c.suit).color}" ${G.phase==="play"&&G.turn===0&&!legal.includes(c.id)?"disabled":""} onclick="hokmPlay('${c.id}')" aria-label="${c.rank} ${esc(c.term)} ${esc(c.termFa)} ${reason(c)}">
  <span class="hk-suitband">${suitOf(c.suit).icon} ${c.sym} ${esc(suitOf(c.suit).name)}<i dir="rtl">${esc(suitOf(c.suit).fa)}</i></span>
  <b>${c.rank}</b> <span class="suit">${c.sym}</span>
  <small dir="ltr">${esc(c.term)}</small><small class="term-fa" dir="rtl">${esc(c.termFa)}</small>
  <small class="legal-reason" dir="rtl">${reason(c)}${c.deep?" · ⭐ ویژه":""}</small></button>`).join("")}</div>`;}
const GLOSS={Diebstahl:"سرقت",Absicht:"قصد",Eigentum:"مالکیت",Strafrecht:"حقوق کیفری",Notwehr:"دفاع مشروع",Angriff:"حمله",Hausrecht:"حق صاحب مکان",Festnahme:"بازداشت",Flucht:"فرار",Identität:"هویت",Durchsuchung:"بازرسی",Polizei:"پلیس",Sicherheit:"امنیت",Mitarbeiter:"کارمند/نگهبان",Besucher:"بازدیدکننده",Gast:"مهمان",Vertrag:"قرارداد",Besitz:"تصرف",Schaden:"خسارت",Gefahr:"خطر",Abstand:"فاصله",Frage:"سؤال",Antwort:"پاسخ",Hinweis:"راهنما",Wachbuch:"دفتر نگهبانی",Notausgang:"خروجی اضطراری",Uniform:"یونیفرم",Aufgabe:"وظیفه"};
const SUIT_IMG={spades:"assets/theft.webp",hearts:"assets/customer-greeting.webp",diamonds:"assets/arrest-127.webp",clubs:"assets/reception-forced.webp"};
function wortschatz(c){const text=c.term+" "+c.qDe+" "+c.correct;const found=Object.keys(GLOSS).filter(w=>text.includes(w)).slice(0,4);
 const rows=found.length?found.map(w=>[w,GLOSS[w]]):[[c.term,"اصطلاح این کارت"],["Frage","سؤال"],["Antwort","پاسخ"]];
 return `<details class="hk-note" dir="ltr"><summary>📓 Wortschatz · واژه‌ها</summary>${rows.map(r=>`<p><b>${esc(r[0])}</b> – <span dir="rtl">${esc(r[1])}</span></p>`).join("")}</details>`;}
function questionHtml(){
 if(!G.pending)return"";
 const c=G.pending;const opts=optionsFor(c);
 const cloze=c.type==="cloze";
 return `<div class="hk-q" id="hkQuestion" dir="rtl"><div class="hk-scenario">
 <div class="hk-module" style="background:${suitOf(c.suit).color}">${suitOf(c.suit).icon} ${c.sym} ${esc(suitOf(c.suit).name)} · ${esc(suitOf(c.suit).moduleFa)}</div>
 <div class="hk-scenario-head" dir="ltr"><b class="${c.red?"red":""}">${c.sym} ${c.rank}</b><span>${esc(c.term)} · <span dir="rtl">${esc(c.termFa)}</span> ${c.deep?"· ⭐ Spezial · ویژه":cloze?"· Lücke · جای خالی":"· Schnellfrage · سؤال سریع"}</span></div>
 <img class="hk-scenario-img" src="${SUIT_IMG[c.suit]}" alt="" loading="lazy">
 <p class="de">${cloze?esc(c.qDe)+" ______":esc(c.qDe)}</p><p class="fa">${esc(c.qFa)}</p></div>
 ${wortschatz(c)}
 ${G.hintUsed?`<p class="fa hk-hint">💡 Tipp: به «${esc(c.term)}» فکر کن؛ توضیح فارسی بعد از دست می‌آید. XP این کارت +۵ می‌شود.</p>`:""}
 ${window.Lifelines?Lifelines.barHtml("hokmLifeline"):""}
 ${G.lawHint?`<p class="fa hk-hint">📖 Gesetzbuch-Blick · نکته طلایی: ${esc((c.explainFa||"").split(/[.!؟]/)[0])}. <span dir="ltr">${esc(suitOf(c.suit).name)}</span></p>`:""}
 <div class="hk-opts">${opts.map((o,i)=>G.lifelineHidden&&G.lifelineHidden.includes(i)
   ?`<button class="hk-opt" disabled><span dir="ltr">— حذف شد · 50:50 —</span></button>`
   :`<button class="hk-opt ${o.color}" onclick="hokmAnswer(${i})"><span dir="ltr">${esc(o.text)}</span><small dir="rtl">${esc(o.fa)}</small></button>`).join("")}</div>
 <p class="fa">بدون تایمر و سرعت نمره دانش نیست؛ اشتباه XP کم نمی‌کند و جریمه ندارد، فقط قدرت این کارت در همین دست ۱ می‌شود.</p></div>`;}
window.hokmLifelineFifty=function(){
 if(!G||G.phase!=="question"||!G.pending)return;
 if(G.lifelineHidden&&G.lifelineHidden.length)return;
 if(window.Lifelines&&!Lifelines.spend("fifty"))return;
 const opts=optionsFor(G.pending);
 const wrong=opts.map((o,i)=>o.ok?-1:i).filter(i=>i>=0);
 G.lifelineHidden=[wrong[0]];render();};
window.hokmLifelineLaw=function(){
 if(!G||G.phase!=="question"||G.lawHint)return;
 if(window.Lifelines&&!Lifelines.spend("law"))return;
 G.lawHint=true;render();};

function reportHtml(){
 const tw=[G.tricksWon[0]+G.tricksWon[2],G.tricksWon[1]+G.tricksWon[3]];
 const weak=SUITS.map(su=>({su,st:G.stats[su.id]}))
  .filter(x=>x.st.wrong>0).sort((a,b)=>b.st.wrong-a.st.wrong||a.st.correct-b.st.correct);
 const rec=weak.length?weak.map(x=>`<li><b style="color:${x.su.color}">${x.su.icon} ${esc(x.su.name)} · ${esc(x.su.moduleFa)}</b>: ${x.st.wrong} اشتباه و ${x.st.correct} درست. پیشنهاد: اول خطاهای همین ماژول را تمرین کن، بعد یک دور سریع ۷ کارتی بزن و روی همین خال تمرکز کن.</li>`).join("")
  :"<li>آفرین؛ در این دور اشتباهی نداشتی. برای چالش بیشتر، حکم کلاسیک ۱۳ کارتی را امتحان کن.</li>";
 return `<div class="hk-report" dir="rtl"><h3>📋 گزارش پایان بازی</h3>
 <div class="hk-report-grid">
 <span>🏆 دست‌های تو<b>${G.tricksWon[0]}</b></span>
 <span>🤝 دست‌های تیم تو<b>${tw[0]}</b></span>
 <span>⭐ XP دانش تو<b>${G.knowledge[0]}</b></span>
 <span>👑 تاج‌های برد دست<b>${G.crowns}</b></span>
 <span>⭐ ستاره‌های پاسخ درست<b>${G.stars}</b></span>
 <span>− منفی‌ها (اشتباه/باخت)<b>${G.minuses}</b></span>
 <span>❌ اشتباه‌های تو<b>${G.errors.length}</b></span></div>
 <h4>امتیاز همه بازیکنان</h4>
 ${window.Participants?window.Participants.html({user:{xp:G.knowledge[0],tricks:G.tricksWon[0]},sara:{xp:G.knowledge[1],tricks:G.tricksWon[1]},murat:{xp:G.knowledge[2],tricks:G.tricksWon[2]},lena:{xp:G.knowledge[3],tricks:G.tricksWon[3]}}):""}
 <h4>درست و اشتباه تو در هر ماژول</h4>
 ${SUITS.map(su=>{const st=G.stats[su.id];return `<p class="hk-report-module" style="--suit:${su.color}"><b>${su.icon} ${su.sym} ${esc(su.name)} · ${esc(su.moduleFa)}</b><span>✅ ${st.correct} درست · ❌ ${st.wrong} اشتباه</span></p>`;}).join("")}
 <h4>🎯 پیشنهاد تمرین</h4><ul>${rec}</ul>
 <h4>❌ خطاهای تو (${G.errors.length})</h4>
 ${G.errors.length?G.errors.map((e,i)=>`<div class="hk-error" style="--suit:${suitOf(e.card.suit).color}">
   <b>${i+1}) ${e.card.rank} ${e.card.sym} <span dir="ltr">${esc(e.card.term)}</span> · ${esc(e.card.termFa)}</b>
   <span class="hk-module" style="background:${suitOf(e.card.suit).color}">${suitOf(e.card.suit).icon} ${esc(e.card.moduleFa)}</span>
   <p dir="ltr">${esc(e.card.qDe)}</p><p>${esc(e.card.qFa)}</p>
   <p>جواب تو: <span dir="ltr">${esc(e.chosen.text)}</span> · ${esc(e.chosen.fa)}</p>
   <p>✅ جواب درست: <span dir="ltr">${esc(e.card.correct)}</span></p><p>${esc(e.card.correctFa)}</p>
   <p>📖 ${esc(e.card.explainFa)}</p></div>`).join("")
  :"<p>خطایی ثبت نشده است. آفرین! 🎉</p>"}
 <div class="hk-actions">
 ${G.errors.length?`<button class="hk-btn gold" onclick="hokmPracticeErrors()">🎯 تمرین خطاها (${G.errors.length})</button>`:""}
 <button class="hk-btn" onclick="hokmStart('${G.mode}',${G.handSize})">🂡 بازی جدید</button>
 <button class="hk-btn ghost" onclick="hokmHome()">منوی حکم</button></div>
 <div class="hk-actions">
 <button class="hk-btn" onclick="GameFeedback.openCollections('correct')">✅ درست‌ها</button>
 <button class="hk-btn" onclick="GameFeedback.openCollections('wrong')">❌ غلط‌ها · تمرین</button></div></div>`;}
function practiceHtml(){
 const pr=G.practice;if(!pr)return"";
 if(pr.index>=pr.queue.length)return `<div class="hk-report" dir="rtl"><h3>🎯 تمرین خطاها تمام شد</h3>
  <p>از ${pr.queue.length} سؤال، ${pr.right} تا را این بار درست جواب دادی. نتیجه بازی قبلی عوض نشده است.</p>
  <div class="hk-actions"><button class="hk-btn gold" onclick="hokmStart('${G.mode}',${G.handSize})">🂡 بازی جدید</button>
  <button class="hk-btn ghost" onclick="hokmBackReport()">برگشت به گزارش</button></div></div>`;
 const c=pr.queue[pr.index],su=suitOf(c.suit);
 return `<div class="hk-botq hk-practice" dir="rtl" style="--suit:${su.color}">
 <div class="hk-botq-head"><b>🎯 تمرین خطا ${pr.index+1} از ${pr.queue.length}</b>
 <span class="hk-module" style="background:${su.color}">${su.icon} ${su.sym} ${esc(su.name)} · ${esc(su.moduleFa)}</span></div>
 <p class="hk-botq-term"><b dir="ltr">${esc(c.term)}</b> · ${esc(c.termFa)}</p>
 <p class="de" dir="ltr">${esc(c.qDe)}</p><p class="fa">${esc(c.qFa)}</p>
 ${pr.feedback?`<div class="hk-bigbanner ${pr.feedback.ok?"ok":"bad"}" role="status"><span dir="ltr">${pr.feedback.ok?"RICHTIG ✅":"FALSCH ❌"}</span><b>${pr.feedback.ok?"درست":"غلط"}</b></div><div class="hk-botq-answer ${pr.feedback.ok?"ok":"bad"}"><b>${pr.feedback.ok?"✅ این بار درست شد!":"❌ هنوز اشتباه است؛ اشکالی ندارد."}</b>
  <p>✅ جواب درست: <span dir="ltr">${esc(c.correct)}</span></p><p>${esc(c.correctFa)}</p><p>📖 ${esc(c.explainFa)}</p></div>
  <button class="hk-btn gold" onclick="hokmPracticeNext()">سؤال بعدی →</button>`
 :`<div class="hk-opts">${optionsFor(c).map((o,i)=>`<button class="hk-opt ${o.color}" onclick="hokmPracticeAnswer(${i})"><span dir="ltr">${esc(o.text)}</span><small dir="rtl">${esc(o.fa)}</small></button>`).join("")}</div>`}
 </div>`;}
window.hokmPracticeErrors=function(){if(!G||!G.errors.length)return;
 G.practice={queue:G.errors.map(e=>e.card),index:0,right:0,feedback:null};G.phase="practice";render();};
window.hokmPracticeAnswer=function(i){const pr=G&&G.practice;if(!pr||pr.feedback)return;
 const c=pr.queue[pr.index],ok=optionsFor(c)[i].ok;if(ok)pr.right++;pr.feedback={ok};render();};
window.hokmPracticeNext=function(){const pr=G&&G.practice;if(!pr)return;pr.index++;pr.feedback=null;render();};
window.hokmBackReport=function(){if(!G)return;G.practice=null;G.phase="roundDone";render();};
function feedbackFxHtml(){
 if(!G||!G.feedbackFx)return"";
 const f=G.feedbackFx;
 if(f.type==="crown")return `<div class="hk-fx crown" role="status"><span>👑</span><b>🏆 دست را بردی! <span dir="ltr">${esc(G.lastPraise||"Super!")}</span> · +۱ تاج · مجموع 👑 ${f.n}</b></div>`;
 if(f.type==="star")return `<div class="hk-fx star" role="status"><span>⭐</span><b>+۱ ستاره پاسخ درست · <span dir="ltr">${esc(G.lastPraise||"Super!")}</span> · مجموع ⭐ ${f.n}</b></div>`;
 return `<div class="hk-fx minus" role="status"><span>−</span><b>${f.label||"−۱ منفی"} · مجموع − ${f.n} · جریمه نیست</b></div>`;}
function answerBannerHtml(){
 if(!G||!G.answerFeedback)return"";
 const a=G.answerFeedback,c=a.card;
 return `<div class="hk-bigbanner ${a.ok?"ok":"bad"}" role="status" dir="rtl">
 <span dir="ltr">${a.ok?"RICHTIG ✅":"FALSCH ❌"}</span><b>${a.ok?"درست! آفرین ⭐":"غلط؛ اشکالی ندارد −"}</b>
 <p>${a.ok?"+"+a.xp+" XP دانش؛ کارت با قدرت کامل "+c.value+" بازی می‌شود.":"۰ XP؛ قدرت کارت در این دست ۱ می‌شود و حکم حساب نمی‌شود."}</p>
 <p>جواب درست: <span dir="ltr">${esc(c.correct)}</span></p><p>${esc(c.correctFa)}</p>
 <p>📖 ${esc(c.explainFa)}</p></div>`;}
function render(){
 let h=compactHead()+tutorialHtml()+scoreBoard()+turnBanner()+answerBannerHtml()+feedbackFxHtml()+table()+botQuestionHtml();
 if(G.msg)h+=`<div class="hk-msg" dir="rtl">${esc(G.msg)}</div>`;
 if(G.phase==="trump"&&!PLAYERS[G.hakem].bot){
  const seen=G.hands[0].slice(0,hakemSees(G.handSize));
  h+=handHtml()+`<div class="hk-suits">${SUITS.map(s=>`<button class="hk-suit ${s.red?"red":""}" onclick="hokmTrump('${s.id}')">
   ${s.sym} ${esc(s.name)}<small>${esc(s.fa)} · در ${hakemSees(G.handSize)} کارت اول: ${seen.filter(c=>c.suit===s.id).length}</small></button>`).join("")}</div>`;
 }else if(G.phase==="question"){
  h+=questionHtml(); /* hand hidden: question + answers stay in the phone viewport */
 }else if(G.phase==="play"||G.phase==="trickDone"){
  h+=handHtml();
 }else if(G.phase==="practice"){
  h+=practiceHtml();
 }else if(G.phase==="roundDone"){
  h+=reportHtml();
 }
 if(G.lastWhy&&(G.phase==="trickDone"||G.phase==="roundDone"))h+=`<div class="hk-msg hk-why" dir="rtl"><b>🏁 چرا این دست را برد؟</b><br>${G.lastWhy}</div>`;
 if(G.lastExplain&&(G.phase==="trickDone"||G.phase==="roundDone"))h+=`<details class="hk-msg hk-explain" dir="rtl" open><summary>📖 توضیح کارت تو</summary>${G.lastExplain}</details>`;
 const weiter=G.botQuestion?`<button class="hk-btn weiter" onclick="hokmBotWeiter()">Weiter →<small>خواندم، بازیکن بعدی</small></button>`:G.phase==="trickDone"?`<button class="hk-btn weiter" onclick="hokmNextTrick()">Weiter →<small>دست بعدی</small></button>`
  :G.phase==="roundDone"?`<button class="hk-btn weiter" onclick="hokmStart('${G.mode}',${G.handSize})">Weiter →<small>دور بعدی</small></button>`
  :`<button class="hk-btn weiter" disabled>Weiter →<small>${G.phase==="question"?"اول پاسخ بده":(G.turn===0?"کارت بزن":"ربات‌ها بازی می‌کنند…")}</small></button>`;
 h+=`<div class="hk-bottombar"><button class="hk-btn tipp" ${G.phase==="question"&&!G.hintUsed?"":'disabled'} onclick="hokmHint()">💡 Tipp<small>راهنمایی${G.phase==="question"?" (XP ۵)":""}</small></button>
 <button class="hk-btn ghost hk-menu" onclick="hokmHome()">🂡 منو</button>${weiter}</div></div>`;
 wrap().innerHTML=h;
 if(G.phase==="question"){const q=document.getElementById("hkQuestion");if(q&&q.scrollIntoView)q.scrollIntoView({block:"start",behavior:reduced()?"auto":"smooth"});}
}
window.hokmPlay=function(id){
 if(!G||G.phase!=="play"||G.turn!==0)return;
 const card=G.hands[0].find(c=>c.id===id);if(!card)return;
 const led=G.trick.length?G.trick[0].card.suit:null;
 if(!legalCards(G.hands[0],led).some(c=>c.id===id)){
  G.msg="باید از خال شروع‌شده بازی کنی: "+suitLabel(led)+" — کارت روشن را بزن.";render();return;}
 G.hands[0]=G.hands[0].filter(c=>c.id!==id);
 G.pending=card;G.hintUsed=false;G.lifelineHidden=[];G.lawHint=false;G.answerFeedback=null;G.feedbackFx=null;G.phase="question";
 if(window.ArcadeAudio&&ArcadeAudio.duckMusic)ArcadeAudio.duckMusic(true);
 G.trick.push({player:0,card,correct:null});
 G.msg="کارت را انداختی؛ حالا سؤالش را جواب بده تا قدرتش مشخص شود.";render();
};
window.hokmHint=function(){G.hintUsed=true;render();};
window.hokmAnswer=function(i){
 if(!G||G.phase!=="question"||!G.pending)return;
 if(window.ArcadeAudio&&ArcadeAudio.duckMusic)ArcadeAudio.duckMusic(false);
 const card=G.pending;const chosen=optionsFor(card)[i];const ok=chosen.ok;
 G.stats[card.suit][ok?"correct":"wrong"]++;
 if(!ok)G.errors.push({card,chosen});
 const play=G.trick.find(p=>p.player===0);play.correct=ok;play.hint=G.hintUsed;
 const xp=ok?(G.hintUsed?5:10):0;G.knowledge[0]+=xp;T.xp+=xp;saveT();
 if(ok){G.stars++;G.feedbackFx={type:"star",n:G.stars};
  if(window.ArcadeAudio){if(ArcadeAudio.applauseCheer)ArcadeAudio.applauseCheer();
   G.lastPraise=ArcadeAudio.praise?ArcadeAudio.praise():"Super!";}}
 else{G.minuses++;G.feedbackFx={type:"minus",n:G.minuses,label:"−۱ منفی پاسخ اشتباه"};}
 G.answerFeedback={ok,card,chosen,xp};
 if(window.GameFeedback)GameFeedback.record("hokm",ok,card.explainFa,{silent:true,hint:!!G.hintUsed,domainId:"recht",
  item:{game:"hokm",term:card.term+" · "+card.termFa,de:card.qDe,fa:card.qFa,
   correctDe:card.correct,correctFa:card.correctFa,explainFa:card.explainFa}});
 G.lastExplain=(ok?"✅ درست! +"+xp+" XP. ":"❌ اشتباه، جریمه نیست؛ قدرت کارت ۱ شد. ")+
  "<b dir='ltr'>"+esc(card.correct)+"</b><br>"+esc(card.explainFa);
 G.pending=null;G.phase="play";G.turn=(G.turn+1)%4;G.msg=(ok?"✅ درست! +"+xp+" XP؛ کارت با قدرت کامل است. ":"❌ اشتباه، جریمه نیست؛ قدرت کارت ۱ شد. ")+(G.trick.length<4?"حالا بازیکن بعدی خودکار بازی می‌کند…":"دست کامل شد.");
 render();scheduleBots();
};
function botChoose(p){
 const led=G.trick.length?G.trick[0].card.suit:null;
 const legal=legalCards(G.hands[p],led).slice().sort((a,b)=>a.value-b.value);
 if(!G.trick.length){const nonTrump=legal.filter(c=>c.suit!==G.trump);
  return (nonTrump.length?nonTrump:legal)[Math.floor((nonTrump.length?nonTrump:legal).length/2)];}
 const curWinner=trickWinner(G.trick.filter(x=>x.correct!==null),G.trump);
 const partnerWinning=G.mode==="hokm"&&teamOf(curWinner)===teamOf(p);
 if(partnerWinning)return legal[0];
 const winning=legal.filter(c=>effectivePower({card:c,correct:true},G.trump,led)>
   Math.max(...G.trick.map(x=>effectivePower(x,G.trump,led))));
 return winning.length?winning[0]:legal[0];
}
function scheduleBots(){
 if(!G||G.phase!=="play")return;
 if(G.trick.length===4){finishTrick();return;}
 if(!PLAYERS[G.turn].bot||G.botRunning||G.botTimer)return;
 const id=G.id;
 G.botTimer=setTimeout(()=>{if(G&&G.id===id){G.botTimer=null;botLoop();}},reduced()?60:650);
}
async function botLoop(){
 if(!G||G.botRunning)return;const id=G.id;G.botRunning=true;
 try{
 while(G&&G.id===id&&G.phase==="play"&&PLAYERS[G.turn].bot&&G.trick.length<4){
  await delay(750);if(!G||G.id!==id||G.phase!=="play")return;
  const p=G.turn;const card=botChoose(p);
  G.hands[p]=G.hands[p].filter(c=>c.id!==card.id);
  const skill=PLAYERS[p].skill-(card.deep?.18:0);
  const correct=Math.random()<skill;const hint=correct&&Math.random()<.2;
  const opts=optionsFor(card);
  const chosen=correct?opts.find(o=>o.ok):opts.filter(o=>!o.ok)[Math.floor(Math.random()*2)];
  const xp=correct?(hint?5:10):0;
  G.trick.push({player:p,card,correct,hint});
  G.knowledge[p]+=xp;
  G.botQuestion={player:p,card,chosen,correct,hint,xp};G.botExpanded=false;
  G.msg=PLAYERS[p].name+" کارت "+card.rank+" "+card.sym+" ("+card.term+" · "+card.termFa+") را انداخت. سؤالش را بخوان و یاد بگیر.";
  render();
  await new Promise(resolve=>{G.botWaitResolve=resolve;
   G.botWaitTimer=setTimeout(()=>{if(G&&G.id===id)hokmBotWeiter();},reduced()?1400:4200);});
  if(!G||G.id!==id||G.phase!=="play")return;
  G.turn=(G.turn+1)%4;
  G.msg=(correct?"✅ "+PLAYERS[p].name+" درست جواب داد. ":"❌ "+PLAYERS[p].name+" اشتباه جواب داد؛ قدرتش ۱ شد. ")+
   (G.trick.length<4?(PLAYERS[G.turn].bot?"نوبت بعدی: "+PLAYERS[G.turn].name+"…":"نوبت توست؛ کارت روشن را بزن."):"دست کامل شد.");
  render();
 }
 if(G&&G.id===id&&G.trick.length===4)finishTrick();
 }finally{if(G&&G.id===id)G.botRunning=false;}
}
function finishTrick(){
 if(!G||G.trick.length!==4||G.resolvedTrick===G.trickNo)return;
 G.resolvedTrick=G.trickNo;
 const w=trickWinner(G.trick,G.trump);
 const led=G.trick[0].card.suit;const wp=G.trick.find(x=>x.player===w);
 const trumpPlays=G.trick.filter(x=>x.correct&&x.card.suit===G.trump);
 G.lastWhy=PLAYERS[w].name+" با کارت "+wp.card.rank+" "+wp.card.sym+" ("+wp.card.term+" · "+wp.card.termFa+") برد، چون "+
  (trumpPlays.length?"بزرگ‌ترین حکمِ درست را داشت؛ حکم فقط وقتی می‌بُرد که بازیکن از خال شروع ("+suitLabel(led)+") کارت نداشته باشد."
   :"حکمِ درستی بازی نشد و کارت او بزرگ‌ترین کارتِ خال شروع ("+suitLabel(led)+") بود.")+
  " کارت‌های اشتباه قدرت ۱ داشتند و حکم حساب نشدند.";
 G.tricksWon[w]++;G.trickScore[w]+=2;G.leader=w;G.turn=w;G.phase="trickDone";
 const mine=G.trick.find(p=>p.player===0);
 G.lastExplain=(mine.correct?"✅ کارت تو درست بود. ":"❌ کارت تو اشتباه بود؛ قدرت ۱. ")+
  "<b dir='ltr'>"+esc(mine.card.correct)+"</b><br>"+esc(mine.card.explainFa);
 const userWon=G.mode==="hokm"?teamOf(w)===0:w===0;
 if(userWon){G.crowns++;G.feedbackFx={type:"crown",n:G.crowns};
  if(window.GameFeedback)GameFeedback.record("hokm",true,"دست حکم را بردی 👑",{silent:true,milestone:true,domainId:"recht",label:"برد دست حکم +۲۰ XP دوره"});
  if(window.ArcadeAudio){if(ArcadeAudio.applauseCheer)ArcadeAudio.applauseCheer();
   G.lastPraise=ArcadeAudio.praise?ArcadeAudio.praise():"Super!";}}
 else{G.minuses++;G.feedbackFx={type:"minus",n:G.minuses,label:"😮 Oh! −۱ منفی باخت دست"};
  if(window.ArcadeAudio){if(ArcadeAudio.crowdOh)ArcadeAudio.crowdOh();
   if(ArcadeAudio.speakPraise)ArcadeAudio.speakPraise("Oh!");}}
 G.msg="دست را "+PLAYERS[w].name+" برد (+۲ امتیاز بازی"+(userWon?" و +۲۰ XP دوره":"")+"). "+(userWon?"👏 "+(G.lastPraise||"Super!")+" یک تاج گرفتی 👑":"اشکالی ندارد؛ یک علامت − گرفتی، جریمه‌ای نیست.")+" برنده دست بعدی را شروع می‌کند…";
 const target=targetTricks(G.handSize);
 const teamTricks=[G.tricksWon[0]+G.tricksWon[2],G.tricksWon[1]+G.tricksWon[3]];
 if(G.mode==="hokm"&&(teamTricks[0]>=target||teamTricks[1]>=target))return finishRound(teamTricks[0]>=target?0:1);
 if(G.hands[0].length===0){
  if(G.mode==="free"){const best=Math.max(...G.tricksWon);return finishRound(G.tricksWon.indexOf(best));}
  return finishRound(teamTricks[0]>teamTricks[1]?0:1);}
 render();
 const id=G.id,tn=G.trickNo;
 G.autoTimer=setTimeout(()=>{if(G&&G.id===id&&G.phase==="trickDone"&&G.trickNo===tn)hokmNextTrick();},reduced()?900:2600);
}
window.hokmBotWeiter=function(){if(!G||!G.botQuestion)return;
 if(G.botWaitTimer){clearTimeout(G.botWaitTimer);G.botWaitTimer=null;}
 G.botQuestion=null;const r=G.botWaitResolve;G.botWaitResolve=null;if(r)r();};
window.hokmNextTrick=function(){if(!G||G.phase!=="trickDone")return;
 if(G.autoTimer){clearTimeout(G.autoTimer);G.autoTimer=null;}
 G.trick=[];G.trickNo++;G.turn=G.leader;G.phase="play";G.lastExplain="";G.lastWhy="";G.feedbackFx=null;G.answerFeedback=null;
 G.msg="دست "+G.trickNo+"؛ برنده دست قبل، "+PLAYERS[G.leader].name+"، شروع می‌کند."+(PLAYERS[G.turn].bot?" ربات خودکار بازی می‌کند…":" کارت بزن.");
 render();scheduleBots();};
function finishRound(winner){
 G.phase="roundDone";T.rounds++;
 if(G.mode==="hokm"){const members=winner===0?[0,2]:[1,3];members.forEach(p=>G.trickScore[p]+=15);
  if(winner===0)T.wins++;
  G.msg=(winner===0?"🏆 تیم تو دور را برد! +۱۵ امتیاز تیمی.":"تیم رقیب دور را برد؛ +۱۵ امتیاز تیمی گرفت.")+
   " امتیاز دانش جدا ثبت شده است.";}
 else{G.trickScore[winner]+=15;if(winner===0)T.wins++;
  G.msg="🏆 برنده آزاد: "+PLAYERS[winner].name+" (+۱۵). دانش و دست جدا شمرده شدند.";}
 if((G.mode==="hokm"&&winner===0)||(G.mode!=="hokm"&&winner===0)){
  if(window.GameFeedback)GameFeedback.record("hokm",true,"دور حکم را بردی 🏆",{silent:true,milestone:true,domainId:"recht",label:"برد دور حکم +۲۰ XP دوره"});}
 saveT();render();
}
window.openHokm=function(){if(typeof openGame==="function")openGame();home();};
})();
