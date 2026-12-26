"use strict";
/* WiSo Dual Exam Learning v89 — gebundene + ungebundene Aufgaben.
   Learning: simple German + Persian, realistic photos, 9-step cycle.
   Exam simulation: 60 minutes, German only, no hints before submission. */
const WKEY="wiso-dual-v29";
let wstate=JSON.parse(localStorage.getItem(WKEY)||"{}");
wstate.topics=wstate.topics||{};wstate.exams=wstate.exams||[];
const wsave=()=>localStorage.setItem(WKEY,JSON.stringify(wstate));
const WIMG={work:"assets/wiso-work.webp",social:"assets/wiso-social.webp",economy:"assets/wiso-economy.webp",law:"assets/wiso-law.webp"};
function WT(id,de,fa,img,q,vocab,simple,faText,exDe,exFa,closed,open){return{id,de,fa,img:WIMG[img],q,vocab,simple,faText,exDe,exFa,closed,open};}
const WTOPICS=[
WT("arbeitsrecht","Arbeitsrecht","حقوق کار","law",0,
[["der Arbeitnehmer","کارگر/کارمند"],["der Arbeitgeber","کارفرما"],["der Arbeitsvertrag","قرارداد کار"],["die Arbeitszeit","ساعت کار"],["der Urlaub","مرخصی"]],
"Das Arbeitsrecht regelt Rechte und Pflichten von Arbeitnehmer und Arbeitgeber. Wichtige Themen sind Arbeitsvertrag, Arbeitszeit, Urlaub, Lohn und Kündigung. Gesetze schützen besonders den Arbeitnehmer.",
"حقوق کار، حقوق و وظایف کارگر و کارفرما را تنظیم می‌کند: قرارداد، ساعت کار، مرخصی، دستمزد و اخراج. قانون به‌ویژه از کارگر حمایت می‌کند.",
"Ein Sicherheitsmitarbeiter arbeitet nach Dienstplan. Er bekommt Lohn, Pausen und Urlaub nach Gesetz und Vertrag.",
"نیروی امنیت طبق برنامه شیفت کار می‌کند و دستمزد، استراحت و مرخصی او طبق قانون و قرارداد است.",
["single","Was regelt das Arbeitsrecht hauptsächlich?",["Rechte und Pflichten im Arbeitsverhältnis","Nur die Preise im Supermarkt","Nur den Straßenverkehr"],[0],"Arbeitsrecht betrifft das Verhältnis zwischen Arbeitnehmer und Arbeitgeber.","حقوق کار رابطه کارگر و کارفرما را تنظیم می‌کند؛ قیمت فروشگاه و ترافیک موضوع آن نیست."],
["Erklären Sie, warum das Arbeitsrecht Arbeitnehmer schützt.",["Arbeitnehmer|Arbeiter","Arbeitgeber|Firma","Rechte|Pflichten","Arbeitsvertrag|Vertrag","Lohn|Urlaub|Arbeitszeit"],"Das Arbeitsrecht schützt den Arbeitnehmer, weil der Arbeitgeber wirtschaftlich stärker ist. Es regelt zum Beispiel Arbeitsvertrag, Lohn, Arbeitszeit, Urlaub und Kündigung. So hat der Arbeitnehmer klare Rechte und Pflichten."]),

WT("ausbildungsvertrag","Ausbildungsvertrag","قرارداد آموزش حرفه‌ای","work",1,
[["der Auszubildende","کارآموز"],["der Ausbildungsbetrieb","شرکت آموزش‌دهنده"],["die Probezeit","دوره آزمایشی"],["die Vergütung","حق‌الزحمه آموزش"],["die Berufsschule","مدرسه حرفه‌ای"]],
"Der Ausbildungsvertrag wird zwischen Auszubildendem und Ausbildungsbetrieb geschlossen. Er regelt Beruf, Dauer, Probezeit, Vergütung, Urlaub und Ausbildungszeit. Grundlage ist das Berufsbildungsgesetz (BBiG).",
"قرارداد آموزش بین کارآموز و شرکت بسته می‌شود و حرفه، مدت، دوره آزمایشی، حقوق آموزش، مرخصی و زمان آموزش را مشخص می‌کند. مبنا قانون BBiG است.",
"Eine Fachkraft für Schutz und Sicherheit lernt im Betrieb und in der Berufsschule. Der Vertrag nennt Beginn, Ende und Vergütung.",
"کارآموز فاخ‌کرفت در شرکت و مدرسه حرفه‌ای یاد می‌گیرد؛ قرارداد شروع، پایان و حقوق را نوشته است.",
["multiple","Welche Angaben gehören in einen Ausbildungsvertrag? Mehrere Antworten sind richtig.",["Ausbildungsberuf und Dauer","Vergütung und Urlaub","Lieblingsfarbe des Auszubildenden","Probezeit"],[0,1,3],"Beruf, Dauer, Vergütung, Urlaub und Probezeit sind wesentliche Vertragsinhalte.","حرفه، مدت، حقوق، مرخصی و دوره آزمایشی مهم‌اند؛ رنگ مورد علاقه ربطی ندارد."],
["Beschreiben Sie drei Inhalte eines Ausbildungsvertrags.",["Ausbildungsberuf|Beruf","Dauer|Beginn|Ende","Vergütung|Geld","Urlaub","Probezeit|Berufsschule"],"Ein Ausbildungsvertrag nennt den Ausbildungsberuf, Beginn und Dauer der Ausbildung sowie die Vergütung. Außerdem stehen Probezeit, Urlaub und die Pflicht zum Besuch der Berufsschule im Vertrag."]),

WT("arbeitsvertrag","Arbeitsvertrag","قرارداد کار","work",0,
[["die Tätigkeit","نوع کار/وظیفه"],["die Kündigungsfrist","مهلت اخراج/فسخ"],["das Gehalt","حقوق ماهانه"],["befristet","مدت‌دار"],["unbefristet","بدون مدت/دائم"]],
"Der Arbeitsvertrag regelt Tätigkeit, Arbeitsort, Arbeitszeit, Lohn oder Gehalt, Urlaub und Kündigungsfristen. Er kann befristet oder unbefristet sein. Beide Seiten müssen den Vertrag einhalten.",
"قرارداد کار نوع کار، محل، ساعت، حقوق، مرخصی و مهلت فسخ را مشخص می‌کند و می‌تواند مدت‌دار یا دائم باشد. هر دو طرف باید آن را رعایت کنند.",
"Im Vertrag einer Sicherheitskraft stehen Objektschutz, Schichtdienst, Stundenlohn und 24 Urlaubstage.",
"در قرارداد نیروی امنیت، حفاظت ساختمان، شیفت، دستمزد ساعتی و ۲۴ روز مرخصی آمده است.",
["single","Was bedeutet „unbefristeter Arbeitsvertrag“?",["Der Vertrag endet automatisch nach einem Monat","Es gibt kein festes Enddatum","Man arbeitet ohne Lohn"],[1],"Unbefristet heißt: kein von Anfang an festgelegtes Vertragsende.","دائم یعنی تاریخ پایان از ابتدا تعیین نشده است."],
["Nennen Sie vier Inhalte eines Arbeitsvertrags und erklären Sie einen Inhalt.",["Tätigkeit|Aufgabe","Arbeitszeit|Schicht","Lohn|Gehalt","Urlaub","Kündigungsfrist|Arbeitsort"],"Ein Arbeitsvertrag enthält Tätigkeit, Arbeitszeit, Lohn und Urlaub. Die Arbeitszeit ist wichtig, weil Schichtbeginn, Pausen und Überstunden klar geregelt sein müssen."]),

WT("tarifvertrag","Tarifvertrag","قرارداد تعرفه‌ای جمعی","law",1,
[["die Gewerkschaft","اتحادیه کارگری"],["der Arbeitgeberverband","انجمن کارفرمایان"],["der Tariflohn","دستمزد تعرفه‌ای"],["der Streik","اعتصاب"],["die Tarifverhandlung","مذاکره تعرفه"]],
"Ein Tarifvertrag wird zwischen Gewerkschaft und Arbeitgeberverband oder einem einzelnen Arbeitgeber geschlossen. Er regelt zum Beispiel Lohn, Arbeitszeit und Urlaub für viele Arbeitnehmer.",
"قرارداد تعرفه بین اتحادیه کارگری و انجمن کارفرمایان یا یک کارفرما بسته می‌شود و دستمزد، ساعت کار و مرخصی بسیاری از کارکنان را تنظیم می‌کند.",
"In der Sicherheitsbranche kann ein Tarifvertrag Mindestlöhne und Zuschläge für Nachtarbeit festlegen.",
"در بخش امنیت، تعرفه می‌تواند حداقل دستمزد و فوق‌العاده شب‌کاری را تعیین کند.",
["matching","Ordnen Sie richtig zu. Mehrere Antworten sind richtig.",["Gewerkschaft → vertritt Arbeitnehmer","Arbeitgeberverband → vertritt Arbeitgeber","Tarifvertrag → regelt nur eine einzelne Person","Streik → Arbeitskampfmittel"],[0,1,3],"Tarifverträge gelten für Gruppen, nicht nur für eine einzelne Person.","اتحادیه نماینده کارگران و انجمن نماینده کارفرمایان است؛ تعرفه برای گروه است، نه یک نفر."],
["Erklären Sie den Unterschied zwischen Arbeitsvertrag und Tarifvertrag.",["Arbeitsvertrag|einzelner Arbeitnehmer","Tarifvertrag|viele Arbeitnehmer","Gewerkschaft","Arbeitgeberverband|Arbeitgeber","Lohn|Arbeitszeit|Urlaub"],"Ein Arbeitsvertrag gilt für einen einzelnen Arbeitnehmer und seinen Arbeitgeber. Ein Tarifvertrag wird von Gewerkschaft und Arbeitgeberverband für viele Arbeitnehmer geschlossen und regelt zum Beispiel Lohn, Arbeitszeit und Urlaub."]),

WT("betriebsrat","Betriebsrat","شورای کارکنان","work",2,
[["die Belegschaft","مجموع کارکنان"],["die Wahl","انتخاب"],["die Mitbestimmung","مشارکت در تصمیم"],["die Betriebsvereinbarung","توافق داخلی شرکت"],["der Kündigungsschutz","حمایت در برابر اخراج"]],
"Der Betriebsrat vertritt die Interessen der Belegschaft gegenüber dem Arbeitgeber. Er wird von den Arbeitnehmern gewählt. Bei sozialen Fragen, Arbeitszeit und Kündigungen hat er Mitbestimmungs- oder Anhörungsrechte.",
"شورای کارکنان نماینده منافع کارکنان نزد کارفرماست و توسط کارکنان انتخاب می‌شود. در موضوعات اجتماعی، ساعت کار و اخراج حق مشارکت یا شنیده‌شدن دارد.",
"Vor einer Kündigung muss der Arbeitgeber den Betriebsrat anhören, wenn es einen Betriebsrat gibt.",
"اگر شورای کارکنان وجود داشته باشد، کارفرما قبل از اخراج باید نظر آن را بشنود.",
["single","Wer wählt den Betriebsrat?",["Nur der Arbeitgeber","Die Arbeitnehmer des Betriebs","Die Kunden"],[1],"Der Betriebsrat wird von der Belegschaft gewählt.","شورا را کارکنان انتخاب می‌کنند، نه کارفرما یا مشتری."],
["Beschreiben Sie zwei Aufgaben des Betriebsrats.",["Interessen|Belegschaft|Arbeitnehmer","Arbeitgeber","Mitbestimmung|Arbeitszeit","Kündigung|Anhörung","Betriebsvereinbarung"],"Der Betriebsrat vertritt die Interessen der Arbeitnehmer gegenüber dem Arbeitgeber. Er wirkt bei Arbeitszeit und sozialen Fragen mit und muss vor einer Kündigung angehört werden."]),

WT("kuendigungsschutz","Kündigungsschutz","حمایت در برابر اخراج","law",3,
[["die Kündigung","اخراج/فسخ"],["sozial gerechtfertigt","از نظر اجتماعی موجه"],["die Abmahnung","اخطار رسمی"],["die Klagefrist","مهلت شکایت"],["das Arbeitsgericht","دادگاه کار"]],
"Das Kündigungsschutzgesetz gilt grundsätzlich in Betrieben mit mehr als zehn Arbeitnehmern und nach sechs Monaten Beschäftigung. Eine Kündigung muss sozial gerechtfertigt sein. Der Arbeitnehmer kann innerhalb von drei Wochen Klage beim Arbeitsgericht erheben.",
"قانون حمایت اخراج اصولاً در شرکت‌های بیش از ده کارمند و پس از شش ماه کار اعمال می‌شود. اخراج باید موجه باشد و کارگر سه هفته برای شکایت در دادگاه کار فرصت دارد.",
"Nach einer Kündigung sollte die Sicherheitskraft sofort das Datum prüfen und Beratung suchen.",
"پس از اخراج، نیروی امنیت باید فوراً تاریخ را بررسی و مشاوره بگیرد.",
["single","Innerhalb welcher Frist muss man gegen eine Kündigung klagen?",["Drei Tage","Drei Wochen","Ein Jahr"],[1],"Die Klagefrist beträgt drei Wochen ab Zugang der Kündigung.","مهلت شکایت سه هفته از رسیدن نامه اخراج است."],
["Erklären Sie, wann das Kündigungsschutzgesetz gilt und was ein Arbeitnehmer nach einer Kündigung tun kann.",["mehr als zehn|Betrieb","sechs Monate|Beschäftigung","sozial gerechtfertigt","drei Wochen|Klagefrist","Arbeitsgericht|Klage"],"Das Kündigungsschutzgesetz gilt grundsätzlich in Betrieben mit mehr als zehn Arbeitnehmern und nach sechs Monaten Beschäftigung. Die Kündigung muss sozial gerechtfertigt sein. Der Arbeitnehmer kann innerhalb von drei Wochen beim Arbeitsgericht Klage erheben."]),

WT("sozialversicherung","Sozialversicherung","بیمه اجتماعی","social",2,
[["der Beitrag","حق بیمه"],["die Solidarität","همبستگی"],["die Krankenversicherung","بیمه درمان"],["die Rentenversicherung","بیمه بازنشستگی"],["die Pflegeversicherung","بیمه مراقبت"]],
"Die Sozialversicherung schützt Arbeitnehmer bei Krankheit, Alter, Arbeitslosigkeit, Pflegebedürftigkeit und Arbeitsunfall. Arbeitnehmer und Arbeitgeber zahlen Beiträge. Das Prinzip ist Solidarität: Viele zahlen, Betroffene erhalten Leistungen.",
"بیمه اجتماعی در بیماری، پیری، بیکاری، نیاز به مراقبت و حادثه کاری حمایت می‌کند. کارگر و کارفرما حق بیمه می‌دهند؛ اصل آن همبستگی است.",
"Auf der Lohnabrechnung sieht man Beiträge zur Kranken-, Renten-, Arbeitslosen- und Pflegeversicherung.",
"در فیش حقوقی حق بیمه درمان، بازنشستگی، بیکاری و مراقبت دیده می‌شود.",
["multiple","Welche Versicherungen gehören zur Sozialversicherung? Mehrere Antworten sind richtig.",["Krankenversicherung","Rentenversicherung","Hausratversicherung","Arbeitslosenversicherung","Pflegeversicherung"],[0,1,3,4],"Kranken-, Renten-, Arbeitslosen-, Pflege- und Unfallversicherung bilden die Sozialversicherung.","درمان، بازنشستگی، بیکاری، مراقبت و حادثه کاری بیمه اجتماعی‌اند؛ بیمه وسایل خانه نیست."],
["Nennen Sie die fünf Zweige der Sozialversicherung und erklären Sie das Solidaritätsprinzip.",["Krankenversicherung","Rentenversicherung","Arbeitslosenversicherung","Pflegeversicherung","Unfallversicherung|Solidarität|Beiträge"],"Die fünf Zweige sind Kranken-, Renten-, Arbeitslosen-, Pflege- und Unfallversicherung. Beim Solidaritätsprinzip zahlen viele Versicherte Beiträge, damit Betroffene im Krankheits-, Alters- oder Pflegefall Leistungen erhalten."]),

WT("krankenversicherung","Krankenversicherung","بیمه درمان","social",0,
[["die Behandlung","درمان"],["der Arzt","پزشک"],["das Krankengeld","پول دوران بیماری"],["die Arbeitsunfähigkeit","ناتوانی از کار"],["die Lohnfortzahlung","ادامه پرداخت حقوق"]],
"Die Krankenversicherung bezahlt notwendige medizinische Behandlung. Bei Krankheit zahlt der Arbeitgeber grundsätzlich bis zu sechs Wochen Lohn weiter; danach kann Krankengeld von der Krankenkasse kommen.",
"بیمه درمان هزینه درمان لازم را می‌پردازد. در بیماری، کارفرما اصولاً تا شش هفته حقوق را ادامه می‌دهد و بعد ممکن است بیمه پول بیماری بدهد.",
"Eine kranke Sicherheitskraft meldet sich sofort beim Arbeitgeber und geht zum Arzt.",
"نیروی امنیت بیمار فوراً به کارفرما خبر می‌دهد و نزد پزشک می‌رود.",
["single","Wer zahlt bei längerer Krankheit nach der Lohnfortzahlung grundsätzlich Krankengeld?",["Die Krankenkasse","Der Kunde","Die Polizei"],[0],"Nach der Lohnfortzahlung kann die Krankenkasse Krankengeld zahlen.","پس از ادامه حقوق توسط کارفرما، صندوق درمان ممکن است پول بیماری بدهد."],
["Beschreiben Sie, was ein Arbeitnehmer bei Krankheit tun muss und wer zuerst den Lohn weiterzahlt.",["Arbeitgeber|melden|informieren","Arzt|Arbeitsunfähigkeit","sechs Wochen|Lohnfortzahlung","Krankenkasse|Krankengeld"],"Der Arbeitnehmer muss sich sofort beim Arbeitgeber krankmelden und seine Arbeitsunfähigkeit nachweisen. Der Arbeitgeber zahlt grundsätzlich bis zu sechs Wochen Lohn weiter. Danach kann die Krankenkasse Krankengeld zahlen."]),

WT("rentenversicherung","Rentenversicherung","بیمه بازنشستگی","social",1,
[["die Rente","حق بازنشستگی"],["das Alter","پیری/سن"],["der Rentenbeitrag","حق بیمه بازنشستگی"],["die Erwerbsminderung","کاهش توان کار"],["die Hinterbliebenenrente","حق بازماندگان"]],
"Die Rentenversicherung sichert Einkommen im Alter. Sie kann auch bei Erwerbsminderung und für Hinterbliebene zahlen. Arbeitnehmer und Arbeitgeber zahlen Beiträge vom Lohn.",
"بیمه بازنشستگی درآمد دوران پیری را تأمین می‌کند و در کاهش توان کار یا برای بازماندگان هم پرداخت دارد. کارگر و کارفرما از حقوق حق بیمه می‌دهند.",
"Wer viele Jahre Beiträge zahlt, erwirbt Ansprüche auf eine Altersrente.",
"کسی که سال‌ها حق بیمه می‌دهد، حق بازنشستگی پیدا می‌کند.",
["single","Wofür ist die Rentenversicherung hauptsächlich da?",["Einkommen im Alter","Reparatur des Autos","Urlaubsreise"],[0],"Sie sichert vor allem Einkommen im Alter und bei Erwerbsminderung.","هدف اصلی درآمد پیری و کاهش توان کار است."],
["Erklären Sie Zweck und Finanzierung der Rentenversicherung.",["Alter|Rente","Erwerbsminderung|Hinterbliebene","Beiträge","Arbeitnehmer","Arbeitgeber|Lohn"],"Die Rentenversicherung sichert Einkommen im Alter und kann bei Erwerbsminderung oder für Hinterbliebene zahlen. Finanziert wird sie durch Beiträge von Arbeitnehmer und Arbeitgeber aus dem Lohn."]),

WT("arbeitslosenversicherung","Arbeitslosenversicherung","بیمه بیکاری","social",2,
[["die Arbeitslosigkeit","بیکاری"],["das Arbeitslosengeld","حق بیکاری"],["die Agentur für Arbeit","اداره کار"],["die Vermittlung","کاریابی/معرفی شغل"],["die Weiterbildung","آموزش تکمیلی"]],
"Die Arbeitslosenversicherung zahlt Arbeitslosengeld, wenn Voraussetzungen erfüllt sind. Die Agentur für Arbeit vermittelt Arbeit und kann Weiterbildung fördern. Arbeitslose müssen sich melden und aktiv Arbeit suchen.",
"بیمه بیکاری با وجود شرایط حق بیکاری می‌دهد. اداره کار شغل معرفی و آموزش تکمیلی را حمایت می‌کند؛ فرد بیکار باید ثبت‌نام و فعالانه دنبال کار باشد.",
"Nach einer Kündigung meldet man sich frühzeitig bei der Agentur für Arbeit.",
"پس از اخراج باید زود به اداره کار مراجعه و ثبت‌نام کرد.",
["multiple","Welche Aufgaben hat die Agentur für Arbeit? Mehrere Antworten sind richtig.",["Arbeitsvermittlung","Arbeitslosengeld prüfen","Weiterbildung fördern","Strafen für Diebstahl verhängen"],[0,1,2],"Vermittlung, Leistungen und Förderung sind Aufgaben der Agentur für Arbeit.","کاریابی، بررسی حق بیکاری و آموزش تکمیلی وظیفه اداره کار است؛ مجازات دزدی نیست."],
["Beschreiben Sie zwei Pflichten eines Arbeitslosen und zwei Hilfen der Agentur für Arbeit.",["melden|Agentur für Arbeit","Arbeit suchen|bewerben","Arbeitslosengeld","Vermittlung|Stelle","Weiterbildung"],"Ein Arbeitsloser muss sich bei der Agentur für Arbeit melden und aktiv Arbeit suchen. Die Agentur kann Arbeitslosengeld zahlen, Stellen vermitteln und Weiterbildung fördern."]),

WT("pflegeversicherung","Pflegeversicherung","بیمه مراقبت","social",3,
[["pflegebedürftig","نیازمند مراقبت"],["der Pflegegrad","درجه مراقبت"],["die häusliche Pflege","مراقبت در خانه"],["das Pflegeheim","خانه سالمندان/مراقبت"],["die Angehörigen","بستگان"]],
"Die Pflegeversicherung hilft Menschen, die wegen Krankheit oder Alter dauerhaft Hilfe im Alltag brauchen. Leistungen hängen vom Pflegegrad ab und können häusliche Pflege oder ein Pflegeheim unterstützen.",
"بیمه مراقبت به افرادی کمک می‌کند که به‌علت بیماری یا پیری دائماً در زندگی روزانه کمک می‌خواهند. خدمات به درجه مراقبت بستگی دارد.",
"Eine Pflegekraft hilft einer älteren Person beim Waschen, Essen und Anziehen.",
"پرستار/مراقب به فرد سالمند در شست‌وشو، غذا و لباس کمک می‌کند.",
["single","Wovon hängen Leistungen der Pflegeversicherung besonders ab?",["Vom Pflegegrad","Von der Automarke","Vom Wetter"],[0],"Der Pflegegrad beschreibt den Hilfebedarf und bestimmt Leistungen mit.","درجه مراقبت میزان نیاز و خدمات را مشخص می‌کند."],
["Erklären Sie, wem die Pflegeversicherung hilft und welche zwei Pflegeformen es gibt.",["pflegebedürftig|Hilfe im Alltag","Krankheit|Alter","Pflegegrad","häusliche Pflege|zu Hause","Pflegeheim"],"Die Pflegeversicherung hilft Menschen, die wegen Krankheit oder Alter dauerhaft Hilfe im Alltag brauchen. Die Leistungen hängen vom Pflegegrad ab. Pflege ist zu Hause oder in einem Pflegeheim möglich."]),

WT("unfallversicherung","Gesetzliche Unfallversicherung","بیمه حوادث کاری قانونی","economy",3,
[["der Arbeitsunfall","حادثه کاری"],["der Wegeunfall","حادثه مسیر کار"],["die Berufsgenossenschaft","انجمن بیمه حوادث حرفه‌ای"],["die Unfallanzeige","گزارش حادثه"],["das Verbandbuch","دفتر ثبت کمک اولیه"]],
"Die gesetzliche Unfallversicherung schützt bei Arbeitsunfällen, Wegeunfällen und Berufskrankheiten. Der Arbeitgeber zahlt die Beiträge an die Berufsgenossenschaft. Unfälle müssen dokumentiert und bei längerer Arbeitsunfähigkeit angezeigt werden.",
"بیمه حوادث قانونی در حادثه کاری، مسیر کار و بیماری شغلی حمایت می‌کند. کارفرما حق بیمه را به Berufsgenossenschaft می‌دهد؛ حادثه باید ثبت و در ناتوانی طولانی گزارش شود.",
"Eine Sicherheitskraft rutscht im Dienst aus und verletzt den Knöchel: Das ist ein Arbeitsunfall.",
"نیروی امنیت در شیفت لیز می‌خورد و مچش آسیب می‌بیند: حادثه کاری است.",
["single","Wer zahlt die Beiträge zur gesetzlichen Unfallversicherung?",["Nur der Arbeitnehmer","Der Arbeitgeber","Der Kunde"],[1],"Der Arbeitgeber finanziert die gesetzliche Unfallversicherung.","حق بیمه حوادث کاری را کارفرما می‌پردازد."],
["Unterscheiden Sie Arbeitsunfall und Wegeunfall und nennen Sie zwei Pflichten nach einem Unfall.",["Arbeitsunfall|während der Arbeit","Wegeunfall|Weg zur Arbeit","Erste Hilfe|112","Verbandbuch|dokumentieren","Unfallanzeige|Berufsgenossenschaft"],"Ein Arbeitsunfall passiert während der Arbeit, ein Wegeunfall auf dem direkten Weg zur oder von der Arbeit. Nach einem Unfall leistet man Erste Hilfe, dokumentiert den Vorfall im Verbandbuch und meldet ihn bei längerer Arbeitsunfähigkeit mit einer Unfallanzeige."]),

WT("steuern-lohn","Steuern und Lohnabrechnung","مالیات و فیش حقوقی","work",3,
[["das Bruttogehalt","حقوق ناخالص"],["das Nettogehalt","حقوق خالص"],["die Lohnsteuer","مالیات حقوق"],["der Sozialbeitrag","حق بیمه اجتماعی"],["die Abzüge","کسورات"]],
"Brutto ist der Lohn vor Abzügen. Netto ist der Betrag, der ausgezahlt wird. Abzüge sind zum Beispiel Lohnsteuer und Sozialversicherungsbeiträge. Die Lohnabrechnung zeigt alle Beträge.",
"Brutto حقوق قبل از کسورات و Netto مبلغ پرداختی است. مالیات حقوق و حق بیمه اجتماعی کم می‌شود؛ فیش حقوقی همه را نشان می‌دهد.",
"Brutto 2.500 Euro, Abzüge 700 Euro: Netto sind 1.800 Euro.",
"ناخالص ۲۵۰۰ و کسورات ۷۰۰ یورو؛ خالص ۱۸۰۰ یورو است.",
["calc","Berechnen Sie: Brutto 3.000 €, Abzüge 900 €. Wie hoch ist das Netto?",["2.100 €","3.900 €","900 €"],[0],"Netto = Brutto − Abzüge = 3.000 − 900 = 2.100 Euro.","خالص = ناخالص منهای کسورات: ۳۰۰۰−۹۰۰=۲۱۰۰ یورو."],
["Berechnen und erklären Sie: Brutto 2.800 €, Lohnsteuer 350 €, Sozialbeiträge 550 €. Wie hoch ist das Netto?",["Brutto|2.800","Lohnsteuer|350","Sozialbeiträge|550","Abzüge|900","Netto|1.900"],"Die Abzüge betragen 350 Euro Lohnsteuer plus 550 Euro Sozialbeiträge, also 900 Euro. Das Nettogehalt ist 2.800 Euro minus 900 Euro, also 1.900 Euro."]),

WT("wirtschaftskreislauf","Wirtschaftskreislauf","چرخه اقتصادی","economy",1,
[["der Haushalt","خانوار"],["das Unternehmen","شرکت"],["der Staat","دولت"],["das Einkommen","درآمد"],["der Konsum","مصرف"]],
"Im Wirtschaftskreislauf arbeiten Haushalte in Unternehmen und erhalten Einkommen. Mit dem Einkommen kaufen sie Waren und Dienstleistungen. Unternehmen produzieren, der Staat erhält Steuern und finanziert öffentliche Aufgaben.",
"در چرخه اقتصادی خانوارها در شرکت کار و درآمد می‌گیرند و با آن کالا و خدمت می‌خرند. شرکت تولید می‌کند و دولت مالیات می‌گیرد و وظایف عمومی را تأمین می‌کند.",
"Eine Sicherheitskraft erhält Lohn und kauft Lebensmittel; der Supermarkt zahlt Löhne und Steuern.",
"نیروی امنیت حقوق می‌گیرد و غذا می‌خرد؛ فروشگاه حقوق و مالیات می‌پردازد.",
["matching","Ordnen Sie richtig zu. Mehrere Antworten sind richtig.",["Haushalte → bieten Arbeitskraft an","Unternehmen → zahlen Einkommen","Staat → erhält Steuern","Haushalte → produzieren nur Maschinen"],[0,1,2],"Haushalte arbeiten und konsumieren; Unternehmen produzieren und zahlen Einkommen.","خانوار نیروی کار و مصرف دارد؛ شرکت درآمد می‌دهد و دولت مالیات می‌گیرد."],
["Beschreiben Sie den einfachen Wirtschaftskreislauf zwischen Haushalten und Unternehmen.",["Haushalte|Arbeitskraft","Unternehmen|Produktion","Einkommen|Lohn","kaufen|Konsum","Waren|Dienstleistungen"],"Haushalte bieten ihre Arbeitskraft an und erhalten von Unternehmen Einkommen. Mit diesem Einkommen kaufen sie Waren und Dienstleistungen. So fließen Arbeitskraft, Geld und Güter im Kreis."]),

WT("angebot-nachfrage","Angebot und Nachfrage","عرضه و تقاضا","economy",0,
[["das Angebot","عرضه"],["die Nachfrage","تقاضا"],["der Preis","قیمت"],["der Markt","بازار"],["die Konkurrenz","رقابت"]],
"Angebot ist die Menge, die Verkäufer anbieten. Nachfrage ist die Menge, die Käufer kaufen wollen. Hohe Nachfrage bei knappem Angebot kann den Preis erhöhen; viel Konkurrenz kann ihn senken.",
"عرضه مقدار ارائه‌شده فروشنده و تقاضا مقدار مورد خواست خریدار است. تقاضای زیاد و عرضه کم قیمت را بالا می‌برد؛ رقابت زیاد ممکن است قیمت را کم کند.",
"Viele Kunden wollen ein Konzert besuchen, aber es gibt wenige Karten: Die Preise steigen.",
"مشتری زیاد و بلیت کم است؛ قیمت بالا می‌رود.",
["calc","Ein Sicherheitsdienst bietet 100 Stunden an, Kunden fragen 150 Stunden nach. Was passiert eher mit dem Preis?",["Er kann steigen","Er muss null sein","Er verschwindet"],[0],"Nachfrage größer als Angebot kann den Preis erhöhen.","تقاضا بیشتر از عرضه است؛ قیمت می‌تواند بالا برود."],
["Erklären Sie, wie Angebot und Nachfrage den Preis beeinflussen. Geben Sie ein Beispiel.",["Angebot|Verkäufer","Nachfrage|Käufer","Preis","knapp|wenig Angebot","Konkurrenz|Beispiel"],"Das Angebot kommt von Verkäufern, die Nachfrage von Käufern. Ist die Nachfrage hoch und das Angebot knapp, kann der Preis steigen. Bei viel Konkurrenz kann der Preis sinken, zum Beispiel bei mehreren Sicherheitsfirmen."]),

WT("unternehmensformen","Unternehmensformen","انواع شرکت","economy",1,
[["das Einzelunternehmen","شرکت انفرادی"],["die GmbH","شرکت با مسئولیت محدود"],["die Haftung","مسئولیت مالی"],["das Stammkapital","سرمایه اولیه"],["der Gesellschafter","شریک شرکت"]],
"Beim Einzelunternehmen haftet der Inhaber auch mit Privatvermögen. Bei einer GmbH haftet grundsätzlich die Gesellschaft mit ihrem Vermögen; dafür ist Stammkapital nötig. Die Rechtsform beeinflusst Haftung, Kosten und Organisation.",
"در شرکت انفرادی مالک با دارایی شخصی هم مسئول است. در GmbH اصولاً شرکت با دارایی خود مسئول است و سرمایه اولیه لازم دارد.",
"Eine kleine Sicherheitsfirma kann als GmbH gegründet werden, um private Haftung zu begrenzen.",
"شرکت کوچک امنیتی می‌تواند GmbH شود تا مسئولیت شخصی محدود شود.",
["single","Bei welcher Form haftet der Inhaber grundsätzlich auch privat?",["Einzelunternehmen","GmbH","Genossenschaft"],[0],"Der Einzelunternehmer haftet unbeschränkt auch mit Privatvermögen.","مالک شرکت انفرادی با دارایی شخصی هم مسئول است."],
["Vergleichen Sie Einzelunternehmen und GmbH bei Haftung und Gründung.",["Einzelunternehmen|Inhaber","Privatvermögen|unbeschränkt","GmbH|Gesellschaft","Stammkapital","Haftung|begrenzt"],"Beim Einzelunternehmen haftet der Inhaber unbeschränkt auch mit Privatvermögen. Bei einer GmbH haftet grundsätzlich die Gesellschaft, aber Gründung und Stammkapital sind aufwendiger."]),

WT("rechte-arbeitnehmer","Rechte und Pflichten von Arbeitnehmern","حقوق و وظایف کارکنان","law",0,
[["die Arbeitspflicht","وظیفه کار"],["die Treuepflicht","وظیفه وفاداری"],["das Weisungsrecht","حق دستور کارفرما"],["die Lohnzahlung","پرداخت دستمزد"],["der Arbeitsschutz","ایمنی کار"]],
"Arbeitnehmer haben Rechte auf Lohn, Urlaub, Pausen und Arbeitsschutz. Ihre Pflichten sind Arbeit leisten, Anweisungen beachten, sorgfältig arbeiten und Betriebsgeheimnisse wahren.",
"کارکنان حق دستمزد، مرخصی، استراحت و ایمنی دارند. وظیفه‌شان انجام کار، رعایت دستور، دقت و حفظ اسرار شرکت است.",
"Eine Sicherheitskraft trägt PSA, folgt der Dienstanweisung und meldet Gefahren.",
"نیروی امنیت وسایل ایمنی می‌پوشد، دستورالعمل را رعایت و خطر را گزارش می‌کند.",
["multiple","Welche Pflichten hat ein Arbeitnehmer? Mehrere Antworten sind richtig.",["Sorgfältig arbeiten","Betriebsgeheimnisse wahren","Ohne Grund zu Hause bleiben","Anweisungen beachten"],[0,1,3],"Arbeit, Sorgfalt, Weisungen und Verschwiegenheit sind Arbeitnehmerpflichten.","کار دقیق، حفظ اسرار و رعایت دستور وظیفه است؛ غیبت بدون دلیل نیست."],
["Nennen Sie je zwei Rechte und zwei Pflichten eines Arbeitnehmers.",["Lohn|Gehalt","Urlaub|Pause|Arbeitsschutz","arbeiten|Arbeitspflicht","Anweisungen|Dienstanweisung","sorgfältig|Geheimnisse"],"Ein Arbeitnehmer hat Rechte auf Lohn, Urlaub und Arbeitsschutz. Seine Pflichten sind, die vereinbarte Arbeit sorgfältig zu leisten, Anweisungen zu beachten und Betriebsgeheimnisse zu wahren."]),

WT("rechte-arbeitgeber","Rechte und Pflichten von Arbeitgebern","حقوق و وظایف کارفرما","law",0,
[["die Fürsorgepflicht","وظیفه مراقبت"],["die Lohnzahlungspflicht","وظیفه پرداخت حقوق"],["das Direktionsrecht","حق مدیریت و دستور"],["die Gleichbehandlung","رفتار برابر"],["die Unterweisung","آموزش ایمنی"]],
"Arbeitgeber dürfen Arbeit organisieren und Anweisungen geben. Sie müssen Lohn pünktlich zahlen, Arbeitsschutz sichern, Urlaub gewähren und Arbeitnehmer gleich behandeln.",
"کارفرما می‌تواند کار را سازمان دهد و دستور بدهد؛ باید حقوق را به‌موقع بدهد، ایمنی و مرخصی را تأمین و با کارکنان برابر رفتار کند.",
"Die Sicherheitsfirma stellt Funkgerät und PSA und unterweist die Kraft vor dem Einsatz.",
"شرکت امنیتی بی‌سیم و وسایل ایمنی می‌دهد و قبل از مأموریت آموزش می‌دهد.",
["single","Welche Pflicht hat der Arbeitgeber?",["Lohn pünktlich zahlen","Urlaub immer verbieten","Gefahren verstecken"],[0],"Lohnzahlung, Arbeitsschutz und Urlaub sind Arbeitgeberpflichten.","پرداخت به‌موقع حقوق، ایمنی و مرخصی وظیفه کارفرماست."],
["Beschreiben Sie zwei Rechte und drei Pflichten eines Arbeitgebers.",["organisieren|Anweisungen|Direktionsrecht","Lohn|pünktlich zahlen","Arbeitsschutz|sicher","Urlaub","gleich behandeln|Unterweisung"],"Der Arbeitgeber darf die Arbeit organisieren und Anweisungen geben. Er muss Lohn pünktlich zahlen, für Arbeitsschutz sorgen, Urlaub gewähren und Arbeitnehmer gleich behandeln."]),

WT("arbeitsschutz","Arbeitsschutz","ایمنی و حفاظت کار","economy",2,
[["die Gefährdung","خطر/آسیب احتمالی"],["die PSA","وسایل حفاظت فردی"],["die Unterweisung","آموزش ایمنی"],["der Rettungsweg","راه نجات"],["die Gefährdungsbeurteilung","ارزیابی خطر"]],
"Arbeitsschutz verhindert Unfälle und Krankheiten. Der Arbeitgeber beurteilt Gefährdungen, trifft Maßnahmen und unterweist Beschäftigte. Arbeitnehmer nutzen PSA und melden Gefahren sofort.",
"ایمنی کار از حادثه و بیماری جلوگیری می‌کند. کارفرما خطر را ارزیابی، اقدام تعیین و آموزش می‌دهد؛ کارگر وسایل ایمنی را استفاده و خطر را فوری گزارش می‌کند.",
"Vor dem Kontrollgang prüft die Kraft Taschenlampe, Funkgerät, Schuhe und Rettungswege.",
"قبل از گشت، چراغ، بی‌سیم، کفش و راه‌های نجات بررسی می‌شود.",
["multiple","Was gehört zum Arbeitsschutz? Mehrere Antworten sind richtig.",["Gefährdungsbeurteilung","Unterweisung","PSA benutzen","Rettungswege blockieren"],[0,1,2],"Beurteilung, Unterweisung und PSA schützen; blockierte Rettungswege sind gefährlich.","ارزیابی خطر، آموزش و وسایل ایمنی درست است؛ بستن راه نجات خطرناک است."],
["Erklären Sie, wie Arbeitgeber und Arbeitnehmer gemeinsam für Arbeitsschutz sorgen.",["Arbeitgeber|Gefährdungsbeurteilung","Maßnahmen|Unterweisung","Arbeitnehmer|PSA","Gefahren melden","Unfälle|Krankheiten verhindern"],"Der Arbeitgeber beurteilt Gefährdungen, trifft Schutzmaßnahmen und unterweist die Beschäftigten. Arbeitnehmer benutzen die PSA, beachten Anweisungen und melden Gefahren sofort. So werden Unfälle und Krankheiten verhindert."]),

WT("mitbestimmung","Mitbestimmung","مشارکت کارکنان در تصمیم","law",2,
[["die Anhörung","شنیدن نظر"],["die Zustimmung","موافقت"],["die Betriebsversammlung","جمع عمومی کارکنان"],["die Jugendvertretung","نمایندگی جوانان"],["die Schwerbehindertenvertretung","نمایندگی معلولان شدید"]],
"Mitbestimmung bedeutet: Arbeitnehmer wirken über Betriebsrat und andere Vertretungen an Entscheidungen mit. Besonders bei Arbeitszeit, sozialen Fragen und Betriebsänderungen ist Beteiligung wichtig.",
"مشارکت یعنی کارکنان از راه شورای کارکنان و نمایندگی‌ها در تصمیم‌ها اثر می‌گذارند؛ به‌ویژه ساعت کار، موضوعات اجتماعی و تغییرات شرکت.",
"Ein neuer Schichtplan wird mit dem Betriebsrat besprochen, bevor er gilt.",
"برنامه شیفت جدید قبل از اجرا با شورای کارکنان بررسی می‌شود.",
["single","Warum ist Mitbestimmung wichtig?",["Arbeitnehmerinteressen werden berücksichtigt","Nur Kunden entscheiden","Gesetze gelten nicht mehr"],[0],"Mitbestimmung bringt Arbeitnehmerinteressen in Entscheidungen ein.","مشارکت منافع کارکنان را وارد تصمیم می‌کند."],
["Erklären Sie Mitbestimmung und nennen Sie zwei Themen, bei denen der Betriebsrat beteiligt wird.",["Arbeitnehmer|Interessen","Betriebsrat","Entscheidungen|mitwirken","Arbeitszeit|Schichtplan","Kündigung|soziale Fragen"],"Mitbestimmung bedeutet, dass Arbeitnehmer über den Betriebsrat an Entscheidungen mitwirken. Der Betriebsrat wird zum Beispiel bei Arbeitszeit, Schichtplänen, sozialen Fragen und Kündigungen beteiligt."]),

WT("grundbegriffe","Wirtschaftliche Grundbegriffe","مفاهیم پایه اقتصادی","economy",0,
[["der Umsatz","فروش/گردش مالی"],["der Gewinn","سود"],["die Kosten","هزینه‌ها"],["die Investition","سرمایه‌گذاری"],["die Produktivität","بهره‌وری"]],
"Umsatz ist der Verkaufswert. Gewinn ist Umsatz minus Kosten. Investitionen sollen zukünftige Leistung verbessern. Produktivität beschreibt, wie viel Leistung mit Arbeit und Mitteln entsteht.",
"Umsatz ارزش فروش، Gewinn سود پس از هزینه، Investition سرمایه‌گذاری برای آینده و Produktivität میزان کار انجام‌شده با منابع است.",
"Eine Firma kauft Funkgeräte: Das ist eine Investition; danach arbeitet das Team schneller.",
"خرید بی‌سیم سرمایه‌گذاری است و تیم سریع‌تر کار می‌کند.",
["calc","Berechnen Sie: Umsatz 50.000 €, Kosten 42.000 €. Wie hoch ist der Gewinn?",["8.000 €","92.000 €","42.000 €"],[0],"Gewinn = Umsatz − Kosten = 50.000 − 42.000 = 8.000 Euro.","سود = فروش منهای هزینه: ۵۰۰۰۰−۴۲۰۰۰=۸۰۰۰ یورو."],
["Berechnen und erklären Sie: Umsatz 80.000 €, Kosten 65.000 €. Was ist der Gewinn und was bedeutet Produktivität?",["Umsatz|80.000","Kosten|65.000","Gewinn|15.000","Produktivität|Leistung","Arbeit|Mittel|Zeit"],"Der Gewinn beträgt 80.000 Euro Umsatz minus 65.000 Euro Kosten, also 15.000 Euro. Produktivität beschreibt, wie viel Leistung mit Arbeit, Zeit und Mitteln erreicht wird."])
];


/* v89: simple Persian under every German WiSo question, option, open task and model answer. */
const WFA={
arbeitsrecht:{q:"حقوق کار عمدتاً چه چیزی را تنظیم می‌کند؟",o:["حقوق و وظایف در رابطه کاری","فقط قیمت‌های سوپرمارکت","فقط ترافیک جاده"],open:"توضیح بده چرا حقوق کار از کارگر حمایت می‌کند.",model:"حقوق کار از کارگر حمایت می‌کند، چون کارفرما از نظر اقتصادی قوی‌تر است. قرارداد کار، دستمزد، ساعت کار، مرخصی و اخراج تنظیم می‌شود تا حقوق و وظایف روشن باشد.",missed:["کارگر","کارفرما/شرکت","حقوق/وظایف","قرارداد کار","دستمزد/مرخصی/ساعت کار"]},
ausbildungsvertrag:{q:"کدام اطلاعات باید در قرارداد آموزش باشد؟ چند پاسخ درست است.",o:["حرفه آموزشی و مدت آموزش","حقوق آموزش و مرخصی","رنگ مورد علاقه کارآموز","دوره آزمایشی"],open:"سه مورد از محتوای قرارداد آموزش را توضیح بده.",model:"در قرارداد آموزش، حرفه، شروع و مدت آموزش و حقوق آموزش نوشته می‌شود. دوره آزمایشی، مرخصی و وظیفه رفتن به مدرسه حرفه‌ای هم در قرارداد است.",missed:["حرفه آموزشی","مدت/شروع/پایان","حقوق آموزش","مرخصی","دوره آزمایشی/مدرسه حرفه‌ای"]},
arbeitsvertrag:{q:"«قرارداد کار دائم» یعنی چه؟",o:["قرارداد بعد از یک ماه خودکار تمام می‌شود","تاریخ پایان ثابت ندارد","بدون دستمزد کار می‌کنی"],open:"چهار مورد از قرارداد کار را نام ببر و یکی را توضیح بده.",model:"قرارداد کار شامل نوع کار، ساعت کار، دستمزد و مرخصی است. ساعت کار مهم است، چون شروع شیفت، استراحت و اضافه‌کاری باید روشن باشد.",missed:["نوع کار/وظیفه","ساعت کار/شیفت","دستمزد/حقوق","مرخصی","مهلت فسخ/محل کار"]},
tarifvertrag:{q:"درست وصل کن. چند پاسخ درست است.",o:["اتحادیه کارگری ← نماینده کارگران","انجمن کارفرمایان ← نماینده کارفرمایان","قرارداد تعرفه ← فقط برای یک نفر","اعتصاب ← وسیله فشار در اختلاف کاری"],open:"تفاوت قرارداد کار و قرارداد تعرفه را توضیح بده.",model:"قرارداد کار برای یک کارگر و کارفرمای اوست. قرارداد تعرفه را اتحادیه و انجمن کارفرمایان برای کارگران زیاد می‌بندند و مثلاً دستمزد، ساعت کار و مرخصی را تنظیم می‌کند.",missed:["قرارداد کار/یک کارگر","قرارداد تعرفه/کارگران زیاد","اتحادیه کارگری","انجمن کارفرمایان","دستمزد/ساعت کار/مرخصی"]},
betriebsrat:{q:"چه کسی شورای کارکنان را انتخاب می‌کند؟",o:["فقط کارفرما","کارکنان شرکت","مشتری‌ها"],open:"دو وظیفه شورای کارکنان را توضیح بده.",model:"شورای کارکنان از منافع کارگران نزد کارفرما دفاع می‌کند. در ساعت کار و موضوعات اجتماعی مشارکت دارد و قبل از اخراج باید نظرش شنیده شود.",missed:["منافع کارکنان","کارفرما","مشارکت/ساعت کار","اخراج/شنیدن نظر شورا","توافق داخلی شرکت"]},
kuendigungsschutz:{q:"برای اعتراض به اخراج در چه مهلتی باید شکایت کرد؟",o:["سه روز","سه هفته","یک سال"],open:"توضیح بده قانون حمایت از اخراج کی اعمال می‌شود و کارگر بعد از اخراج چه می‌تواند بکند.",model:"قانون حمایت از اخراج اصولاً در شرکت‌های بیش از ده کارمند و بعد از شش ماه کار اعمال می‌شود. اخراج باید از نظر اجتماعی موجه باشد. کارگر می‌تواند ظرف سه هفته در دادگاه کار شکایت کند.",missed:["بیش از ده نفر/شرکت","شش ماه کار","موجه از نظر اجتماعی","سه هفته/مهلت شکایت","دادگاه کار/شکایت"]},
sozialversicherung:{q:"کدام بیمه‌ها جزو بیمه اجتماعی هستند؟ چند پاسخ درست است.",o:["بیمه درمان","بیمه بازنشستگی","بیمه وسایل خانه","بیمه بیکاری","بیمه مراقبت"],open:"پنج بخش بیمه اجتماعی را نام ببر و اصل همبستگی را توضیح بده.",model:"پنج بخش بیمه اجتماعی درمان، بازنشستگی، بیکاری، مراقبت و حوادث کاری است. در اصل همبستگی، افراد زیادی حق بیمه می‌دهند تا افراد نیازمند هنگام بیماری، پیری یا مراقبت کمک بگیرند.",missed:["بیمه درمان","بیمه بازنشستگی","بیمه بیکاری","بیمه مراقبت","بیمه حوادث/همبستگی/حق بیمه"]},
krankenversicherung:{q:"در بیماری طولانی، بعد از ادامه پرداخت حقوق توسط کارفرما، اصولاً چه کسی پول بیماری می‌دهد؟",o:["صندوق بیمه درمان","مشتری","پلیس"],open:"توضیح بده کارگر هنگام بیماری چه باید بکند و اول چه کسی حقوق را ادامه می‌دهد.",model:"کارگر باید فوراً بیماری را به کارفرما خبر دهد و ناتوانی از کار را ثابت کند. کارفرما اصولاً تا شش هفته حقوق می‌دهد. بعد از آن صندوق درمان می‌تواند پول بیماری بدهد.",missed:["خبر دادن به کارفرما","پزشک/ناتوانی از کار","شش هفته ادامه حقوق","صندوق درمان/پول بیماری"]},
rentenversicherung:{q:"بیمه بازنشستگی عمدتاً برای چیست؟",o:["درآمد در پیری","تعمیر خودرو","سفر مرخصی"],open:"هدف و روش تأمین مالی بیمه بازنشستگی را توضیح بده.",model:"بیمه بازنشستگی درآمد پیری را تأمین می‌کند و هنگام کاهش توان کار یا برای بازماندگان هم پرداخت می‌کند. پول آن از حق بیمه کارگر و کارفرما از حقوق تأمین می‌شود.",missed:["پیری/حق بازنشستگی","کاهش توان کار/بازماندگان","حق بیمه","کارگر","کارفرما/دستمزد"]},
arbeitslosenversicherung:{q:"اداره کار چه وظایفی دارد؟ چند پاسخ درست است.",o:["کاریابی","بررسی حق بیکاری","حمایت از آموزش تکمیلی","مجازات سرقت"],open:"دو وظیفه فرد بیکار و دو کمک اداره کار را توضیح بده.",model:"فرد بیکار باید در اداره کار ثبت‌نام کند و فعالانه دنبال کار باشد. اداره کار می‌تواند حق بیکاری بدهد، شغل معرفی کند و آموزش تکمیلی را حمایت کند.",missed:["ثبت‌نام در اداره کار","جست‌وجوی کار/درخواست شغل","حق بیکاری","کاریابی/شغل","آموزش تکمیلی"]},
pflegeversicherung:{q:"خدمات بیمه مراقبت به‌ویژه به چه چیزی بستگی دارد؟",o:["درجه مراقبت","برند خودرو","هوا"],open:"توضیح بده بیمه مراقبت به چه کسی کمک می‌کند و دو شکل مراقبت چیست.",model:"بیمه مراقبت به افرادی کمک می‌کند که به‌علت بیماری یا پیری دائماً در زندگی روزانه کمک می‌خواهند. خدمات به درجه مراقبت بستگی دارد. مراقبت در خانه یا خانه سالمندان ممکن است.",missed:["نیازمند مراقبت/کمک روزانه","بیماری/پیری","درجه مراقبت","مراقبت در خانه","خانه مراقبت/سالمندان"]},
unfallversicherung:{q:"چه کسی حق بیمه حوادث کاری قانونی را می‌پردازد؟",o:["فقط کارگر","کارفرما","مشتری"],open:"حادثه کاری و حادثه مسیر کار را از هم جدا کن و دو وظیفه بعد از حادثه را نام ببر.",model:"حادثه کاری هنگام کار و حادثه مسیر کار در راه مستقیم رفتن یا برگشتن از کار رخ می‌دهد. بعد از حادثه کمک اولیه می‌دهیم، حادثه را در دفتر پانسمان ثبت می‌کنیم و در ناتوانی طولانی گزارش رسمی می‌فرستیم.",missed:["حادثه کاری/هنگام کار","حادثه مسیر/راه کار","کمک اولیه/۱۱۲","دفتر پانسمان/ثبت","گزارش حادثه/بیمه حوادث"]},
"steuern-lohn":{q:"حساب کن: حقوق ناخالص ۳۰۰۰ یورو و کسورات ۹۰۰ یورو است. حقوق خالص چقدر است؟",o:["۲۱۰۰ یورو","۳۹۰۰ یورو","۹۰۰ یورو"],open:"حساب و توضیح بده: ناخالص ۲۸۰۰، مالیات حقوق ۳۵۰ و حق بیمه اجتماعی ۵۵۰ یورو؛ خالص چقدر است؟",model:"کسورات ۳۵۰ یورو مالیات و ۵۵۰ یورو حق بیمه، یعنی ۹۰۰ یورو است. حقوق خالص ۲۸۰۰ منهای ۹۰۰، یعنی ۱۹۰۰ یورو است.",missed:["ناخالص ۲۸۰۰","مالیات ۳۵۰","حق بیمه ۵۵۰","کسورات ۹۰۰","خالص ۱۹۰۰"]},
wirtschaftskreislauf:{q:"درست وصل کن. چند پاسخ درست است.",o:["خانوارها ← نیروی کار می‌دهند","شرکت‌ها ← درآمد پرداخت می‌کنند","دولت ← مالیات می‌گیرد","خانوارها ← فقط ماشین تولید می‌کنند"],open:"چرخه ساده اقتصادی بین خانوارها و شرکت‌ها را توضیح بده.",model:"خانوارها نیروی کار می‌دهند و از شرکت‌ها درآمد می‌گیرند. با این درآمد کالا و خدمت می‌خرند. پس نیروی کار، پول و کالا در یک چرخه حرکت می‌کند.",missed:["خانوار/نیروی کار","شرکت/تولید","درآمد/دستمزد","خرید/مصرف","کالا/خدمت"]},
"angebot-nachfrage":{q:"یک شرکت امنیتی ۱۰۰ ساعت عرضه می‌کند و مشتری‌ها ۱۵۰ ساعت می‌خواهند. قیمت احتمالاً چه می‌شود؟",o:["می‌تواند بالا برود","باید صفر شود","ناپدید می‌شود"],open:"توضیح بده عرضه و تقاضا چطور روی قیمت اثر می‌گذارد و مثال بزن.",model:"عرضه از فروشنده و تقاضا از خریدار می‌آید. اگر تقاضا زیاد و عرضه کم باشد، قیمت می‌تواند بالا برود. با رقابت زیاد، مثل چند شرکت امنیتی، قیمت می‌تواند پایین بیاید.",missed:["عرضه/فروشنده","تقاضا/خریدار","قیمت","عرضه کم","رقابت/مثال"]},
unternehmensformen:{q:"در کدام نوع شرکت، مالک اصولاً با دارایی شخصی هم مسئول است؟",o:["شرکت انفرادی","شرکت با مسئولیت محدود GmbH","تعاونی"],open:"شرکت انفرادی و GmbH را از نظر مسئولیت و تأسیس مقایسه کن.",model:"در شرکت انفرادی مالک بدون محدودیت و با دارایی شخصی مسئول است. در GmbH اصولاً خود شرکت مسئول است، اما تأسیس و سرمایه اولیه سخت‌تر است.",missed:["شرکت انفرادی/مالک","دارایی شخصی/نامحدود","GmbH/شرکت","سرمایه اولیه","مسئولیت محدود"]},
"rechte-arbeitnehmer":{q:"کارگر چه وظایفی دارد؟ چند پاسخ درست است.",o:["دقیق کار کردن","حفظ اسرار شرکت","بدون دلیل در خانه ماندن","رعایت دستورها"],open:"دو حق و دو وظیفه کارگر را نام ببر.",model:"کارگر حق دستمزد، مرخصی و ایمنی کار دارد. وظیفه او انجام دقیق کار توافق‌شده، رعایت دستورها و حفظ اسرار شرکت است.",missed:["دستمزد/حقوق","مرخصی/استراحت/ایمنی","کار کردن","دستور/دستورالعمل خدمت","دقت/حفظ اسرار"]},
"rechte-arbeitgeber":{q:"کارفرما چه وظیفه‌ای دارد؟",o:["پرداخت به‌موقع دستمزد","همیشه ممنوع‌کردن مرخصی","پنهان‌کردن خطرها"],open:"دو حق و سه وظیفه کارفرما را توضیح بده.",model:"کارفرما می‌تواند کار را سازمان دهد و دستور بدهد. باید دستمزد را به‌موقع بدهد، ایمنی کار را تأمین کند، مرخصی بدهد و با کارگران برابر رفتار کند.",missed:["سازمان کار/دستور","پرداخت به‌موقع دستمزد","ایمنی کار","مرخصی","رفتار برابر/آموزش ایمنی"]},
arbeitsschutz:{q:"چه چیزی جزو ایمنی کار است؟ چند پاسخ درست است.",o:["ارزیابی خطر","آموزش ایمنی","استفاده از وسایل حفاظت فردی","بستن راه‌های نجات"],open:"توضیح بده کارفرما و کارگر چطور با هم ایمنی کار را تأمین می‌کنند.",model:"کارفرما خطرها را ارزیابی می‌کند، اقدام حفاظتی تعیین می‌کند و کارکنان را آموزش می‌دهد. کارگران وسایل ایمنی را استفاده می‌کنند، دستورها را رعایت می‌کنند و خطر را فوراً خبر می‌دهند. این‌گونه از حادثه و بیماری جلوگیری می‌شود.",missed:["کارفرما/ارزیابی خطر","اقدام/آموزش ایمنی","کارگر/وسایل ایمنی","خبر دادن خطر","جلوگیری از حادثه و بیماری"]},
mitbestimmung:{q:"چرا مشارکت کارکنان در تصمیم مهم است؟",o:["منافع کارکنان در نظر گرفته می‌شود","فقط مشتری‌ها تصمیم می‌گیرند","قانون دیگر اجرا نمی‌شود"],open:"مشارکت کارکنان را توضیح بده و دو موضوع را نام ببر که شورای کارکنان در آن دخالت دارد.",model:"مشارکت یعنی کارکنان از راه شورای کارکنان در تصمیم‌ها اثر می‌گذارند. شورا مثلاً در ساعت کار، برنامه شیفت، موضوعات اجتماعی و اخراج دخالت دارد.",missed:["کارکنان/منافع","شورای کارکنان","تصمیم/مشارکت","ساعت کار/برنامه شیفت","اخراج/موضوعات اجتماعی"]},
grundbegriffe:{q:"حساب کن: فروش ۵۰٬۰۰۰ یورو و هزینه ۴۲٬۰۰۰ یورو است. سود چقدر است؟",o:["۸٬۰۰۰ یورو","۹۲٬۰۰۰ یورو","۴۲٬۰۰۰ یورو"],open:"حساب و توضیح بده: فروش ۸۰٬۰۰۰ و هزینه ۶۵٬۰۰۰ یورو؛ سود چقدر است و بهره‌وری یعنی چه؟",model:"سود ۸۰٬۰۰۰ یورو فروش منهای ۶۵٬۰۰۰ یورو هزینه، یعنی ۱۵٬۰۰۰ یورو است. بهره‌وری یعنی با کار، زمان و امکانات چه مقدار کار انجام می‌شود.",missed:["فروش ۸۰٬۰۰۰","هزینه ۶۵٬۰۰۰","سود ۱۵٬۰۰۰","بهره‌وری/عملکرد","کار/امکانات/زمان"]}
};
function wFa(t){return WFA[t.id]||{q:"",o:[],open:"",model:"",missed:[]};}

let wTopic=0,wStep=1,wCheckSel=null,wClosedSel=new Set(),wAssisted=false,wLastOpen=null,wExam=null,wExamTimer=null;
const WSTEPS=["1 Bild","2 Wörter","3 Erklärung","4 Verstehen","5 Gebunden","6 Offen","7 Korrektur","8 Wiederholung","9 Prüfung"];
const WSTEPS_FA=["تصویر","واژگان","توضیح","درک","بسته","باز","تصحیح","تکرار","آزمون"];
function wPhoto(t,cls){const pos=["0% 0%","100% 0%","0% 100%","100% 100%"][t.q];return `<span class="wiso-photo ${cls||""}" style="background-image:url('${t.img}');background-position:${pos}" role="img" aria-label="${esc(t.de)}"><em>${esc(t.de)}</em></span>`;}
function wHead(title){return aHead("WiSo Dual · "+title);}
function wProg(id){return wstate.topics[id]||{};}
function wMastery(p){if(!p||p.openScore==null)return"○ شروع نشده";if(p.openScore>=85&&p.closedOk)return"🥇 Gold · مستقل و مستدل";if(p.openScore>=60)return"🥈 Silver · مستقل";return"🥉 Bronze · با کمک/تمرین بیشتر";}
function wDue(p){return p&&p.due&&Date.now()>=p.due;}
function openWiso(){openGame();wisoHome();}
function wisoHome(){clearInterval(wExamTimer);
 const done=WTOPICS.filter(t=>wProg(t.id).openScore!=null).length;
 const weak=WTOPICS.map((t,i)=>[t,i,wProg(t.id)]).filter(x=>wDue(x[2])||(x[2].openScore!=null&&x[2].openScore<70));
 document.getElementById("gameWrap").innerHTML=wHead("Wirtschafts- und Sozialkunde")+
 `<section class="wiso-hero"><img src="assets/wiso-work.webp" alt="Arbeitsvertrag, Ausbildung, Betriebsrat und Lohnabrechnung"><div><span>IHK WiSo · DUAL EXAM LEARNING</span><h2>اول یاد بگیر، بعد بسته و باز امتحان بده</h2><p>هر موضوع: تصویر واقعی ← حداکثر ۵ واژه ← توضیح ساده آلمانی/فارسی ← سؤال درک ← سؤال بسته ← نوشتن آزاد آلمانی ← تصحیح ← تکرار ← آزمون ۶۰ دقیقه‌ای فقط آلمانی.</p><b>${done}/${WTOPICS.length} موضوع با پاسخ باز تمرین شده · همه باز، بدون قفل</b></div></section>
 <div class="academy-card"><b>🎯 قانون طلایی WiSo</b><p>فقط تست چهارگزینه‌ای کافی نیست. در سؤال باز باید خودت آلمانی بنویسی؛ معنی و جمله قابل قبول نمره می‌گیرد، نه کپی عین پاسخ مدل.</p>
 <div class="biz-nav"><button class="gbtn" onclick="wisoExamSetup()">⏱ آزمون WiSo · ۶۰ دقیقه · فقط آلمانی</button><button class="gghost" onclick="wisoTopic(0,1)">▶ شروع از موضوع اول</button></div></div>
 ${weak.length?`<div class="academy-card wiso-weak"><b>🔁 تکرار فاصله‌دار · موضوع‌های ضعیف/سررسید</b><p>${weak.map(x=>`<button class="gghost" onclick="wisoTopic(${x[1]},8)">${esc(x[0].de)} · ${x[2].openScore??"—"}</button>`).join(" ")}</p></div>`:""}
 <div class="wiso-grid">${WTOPICS.map((t,i)=>{const p=wProg(t.id);return `<button class="wiso-topic" onclick="wisoTopic(${i},1)">${wPhoto(t)}<span><b dir="ltr">${i+1}. ${esc(t.de)}</b><small>${esc(t.fa)}</small><em>${wMastery(p)}${p.openScore!=null?" · باز "+p.openScore+"/100":""}${p.closedOk?" · بسته ✓":""}</em></span></button>`;}).join("")}</div>
 <p class="gsub">آموزش ساده‌شده برای آمادگی آزمون است؛ قانون و مقررات جاری ملاک نهایی‌اند. نسبت رسمی سؤال بسته/باز حدس زده نمی‌شود؛ ترکیب آزمون تمرینی قابل تنظیم است.</p>`;
 document.getElementById("gameOverlay").scrollTop=0;}
function wisoTopic(i,step){wTopic=i;wStep=step||1;wCheckSel=null;wClosedSel=new Set();wAssisted=false;wLastOpen=null;renderWisoTopic();}
function wGo(step){wStep=step;renderWisoTopic();}
function wStepper(){return `<nav class="wiso-steps">${WSTEPS.map((s,i)=>`<button class="${wStep===i+1?"on":""}" onclick="wGo(${i+1})">${s}<small>${WSTEPS_FA[i]}</small></button>`).join("")}</nav>`;}
function wNav(){return `<div class="biz-nav"><button class="gghost" onclick="wisoHome()">همه موضوع‌ها</button>${wStep>1?`<button class="gghost" onclick="wGo(${wStep-1})">◀ قبلی</button>`:""}${wStep<9?`<button class="gbtn" onclick="wGo(${wStep+1})">مرحله بعد ▶</button>`:`<button class="gbtn" onclick="wisoExamSetup()">شروع آزمون ۶۰ دقیقه‌ای</button>`}</div>`;}
function renderWisoTopic(){const t=WTOPICS[wTopic],p=wProg(t.id);let body="";
 if(wStep===1){body=`<section class="wiso-visual">${wPhoto(t,"big")}<div><span>STEP 1 · VISUAL INTRODUCTION</span><h2 dir="ltr">${esc(t.de)}</h2><p>${esc(t.fa)}</p><p dir="ltr">${esc(t.exDe)}</p><p>${esc(t.exFa)}</p><button class="gghost" onclick="speakText('${esc(t.de)}. ${esc(t.exDe)}')">🔊 Deutsch hören</button></div></section>`;}
 else if(wStep===2){body=`<div class="academy-card"><b>STEP 2 · VOCABULARY · فقط ${t.vocab.length} واژه جدید</b>${t.vocab.map(v=>`<div class="wiso-vocab"><b dir="ltr">${esc(v[0])}</b><span>${esc(v[1])}</span><button class="gghost" onclick="speakText('${esc(v[0])}')">🔊</button></div>`).join("")}<p>⭐ نکته امتحان: همین واژه‌ها را در پاسخ باز خودت استفاده کن.</p></div>`;}
 else if(wStep===3){body=`<div class="academy-card"><b>STEP 3 · SIMPLE EXPLANATION</b><p dir="ltr" class="wiso-de">${esc(t.simple)}</p><p>${esc(t.faText)}</p><div class="krim-note"><b>Beispiel / مثال:</b><p dir="ltr">${esc(t.exDe)}</p><p>${esc(t.exFa)}</p></div><button class="gghost" onclick="speakText('${esc(t.simple)}')">🔊 توضیح آلمانی</button></div>`;}
 else if(wStep===4){const opts=wCheckOptions(t);body=`<div class="academy-card"><b>STEP 4 · UNDERSTANDING CHECK</b><p dir="ltr">Was bedeutet „${esc(t.vocab[0][0])}“?</p>${faUnder("«"+t.vocab[0][0]+"» یعنی چه؟")}<p>ترجمه ساده گزینه‌ها زیر هر گزینه آمده است.</p>${opts.map((o,i)=>`<button class="option-btn ${wCheckSel===i?(o===t.vocab[0][1]?"wiso-ok":"wiso-bad"):""}" onclick="wCheck(${i})">${esc(o)}</button>`).join("")}<div id="wCheckFb"></div></div>`;}
 else if(wStep===5){const c=t.closed;body=`<div class="academy-card"><b>STEP 5 · GEBUNDENE AUFGABE · ${esc(c[0])}</b><p dir="ltr" class="wiso-de">${esc(c[1])}</p>${faUnder(wFa(t).q)}<p>${c[3].length>1?"چند پاسخ درست است؛ همه را انتخاب کن.":"یک پاسخ درست را انتخاب کن."}</p>${c[2].map((o,i)=>`<button class="option-btn ${wClosedSel.has(i)?"wiso-sel":""}" onclick="wToggleClosed(${i})"><span dir="ltr">${wClosedSel.has(i)?"☑":"☐"} ${esc(o)}</span>${faUnder(wFa(t).o[i])}</button>`).join("")}<button class="gbtn" onclick="wSubmitClosed()">تصحیح کن</button><div id="wClosedFb"></div></div>`;}
 else if(wStep===6){const o=t.open;body=`<div class="academy-card"><b>STEP 6 · UNGEBUNDENE AUFGABE · پاسخ باز آلمانی</b><p dir="ltr" class="wiso-de">${esc(o[0])}</p>${faUnder(wFa(t).open)}<p>اول خودت بنویس؛ پاسخ مدل قبل از تلاش نشان داده نمی‌شود. مترادف و جمله‌بندی متفاوت قبول است.</p><textarea id="wOpenText" dir="ltr" rows="7" placeholder="Schreiben Sie Ihre Antwort auf Deutsch ..."></textarea><p><span id="wWordCount">0 Wörter</span></p><div class="biz-nav"><button class="gghost" onclick="wHint()">کمک واژگان (Bronze)</button><button class="gbtn" onclick="wSubmitOpen()">تصحیح پاسخ من</button></div><div id="wHintBox"></div></div>`;}
 else if(wStep===7){body=wLastOpen?wCorrectionHTML(t,wLastOpen):`<div class="academy-card"><b>STEP 7 · CORRECTION</b><p>اول در مرحله ۶ پاسخ آلمانی خودت را بنویس؛ بعد تصحیح و پاسخ مدل اینجا می‌آید.</p><button class="gbtn" onclick="wGo(6)">رفتن به نوشتن باز</button></div>`;}
 else if(wStep===8){const missed=p.missed||[];body=`<div class="academy-card"><b>STEP 8 · REPETITION · تکرار با مثال دیگر</b><p dir="ltr">${esc(t.exDe)}</p><p>${esc(t.exFa)}</p>${missed.length?`<p>مفهوم‌های جاافتاده:</p>${missed.map((m,i)=>`<p dir="ltr"><b>${esc(m)}</b>${faUnder(wFa(t).missed[t.open[1].findIndex(c=>c.split("|")[0]===m)]||"این مفهوم را در پاسخ آلمانی اضافه کن.")}</p>`).join("")}`:""}<p>بدون نگاه‌کردن، واژه آلمانی «${esc(t.vocab[0][1])}» را بنویس:</p><input id="wRecall" dir="ltr" placeholder="Deutsches Wort"><button class="gbtn" onclick="wRecallCheck()">بررسی</button><div id="wRecallFb"></div><p>واژه‌های کلیدی:</p>${t.vocab.map(v=>`<p dir="ltr"><b>${esc(v[0])}</b>${faUnder(v[1])}</p>`).join("")}</div>`;}
 else{body=`<div class="academy-card"><b>STEP 9 · EXAMINATION</b><p>حالا بدون کمک: آزمون WiSo شصت دقیقه‌ای، سؤال بسته + باز، فقط آلمانی و بدون ترجمه فارسی.</p><button class="gbtn" onclick="wisoExamSetup()">⏱ ورود به آزمون WiSo</button><p>وضعیت این موضوع: ${wMastery(p)}${p.openScore!=null?" · پاسخ باز "+p.openScore+"/100":""}</p></div>`;}
 document.getElementById("gameWrap").innerHTML=wHead(t.de)+wStepper()+body+wNav();
 const ta=document.getElementById("wOpenText");if(ta)ta.oninput=()=>{document.getElementById("wWordCount").textContent=(ta.value.trim()?ta.value.trim().split(/\s+/).length:0)+" Wörter";};
 document.getElementById("gameOverlay").scrollTop=0;}
function wCheckOptions(t){const others=WTOPICS.filter(x=>x.id!==t.id).slice(wTopic%7,wTopic%7+3).map(x=>x.vocab[0][1]);const opts=[t.vocab[0][1],...others];return opts.sort((a,b)=>(a.length+b.length)%3-1);}
function wCheck(i){const t=WTOPICS[wTopic],opts=wCheckOptions(t);wCheckSel=i;
 if(window.fbAll)fbAll("wiso",opts[i]===t.vocab[0][1],t.vocab[0][0]+" یعنی "+t.vocab[0][1],{game:"WiSo واژگان",de:t.vocab[0][0],fa:t.vocab[0][1],correctDe:t.vocab[0][0],correctFa:t.vocab[0][1]});
 renderWisoTopic();const fb=document.getElementById("wCheckFb");if(fb)fb.innerHTML=(window.fbAllHtml?fbAllHtml("wiso"):"")+(opts[i]===t.vocab[0][1]?`<p class="wiso-good">✅ درست: <b dir="ltr">${esc(t.vocab[0][0])}</b> یعنی ${esc(t.vocab[0][1])}.</p>`:`<p class="wiso-wrong">❌ نه؛ <b dir="ltr">${esc(t.vocab[0][0])}</b> یعنی ${esc(t.vocab[0][1])}. دوباره در جمله مثال ببین.</p>`);}
function wToggleClosed(i){wClosedSel.has(i)?wClosedSel.delete(i):wClosedSel.add(i);renderWisoTopic();}
function wSubmitClosed(){const t=WTOPICS[wTopic],c=t.closed,sel=[...wClosedSel].sort(),ok=JSON.stringify(sel)===JSON.stringify([...c[3]].sort());
 if(window.fbAll)fbAll("wiso",ok,c[5],{game:"WiSo سؤال بسته",de:c[0]||t.titleDe||"WiSo-Frage",fa:c[5],correctDe:c[4],explainFa:c[5]});
 const p=wstate.topics[t.id]=wProg(t.id);p.closedOk=ok;p.closedAttempts=(p.closedAttempts||0)+1;p.last=Date.now();p.due=Date.now()+(ok?7:1)*864e5;wsave();
 const fb=document.getElementById("wClosedFb");fb.innerHTML=(window.fbAllHtml?fbAllHtml("wiso"):"")+`<div class="wiso-feedback"><b>${ok?"✅ درست":"❌ هنوز درست نیست"}</b><p dir="ltr">${esc(c[4])}</p><p>${esc(c[5])}</p>${c[2].map((o,i)=>`<p dir="ltr">${c[3].includes(i)?"✅":"✗"} ${esc(o)}${c[3].includes(i)?" — richtige Antwort":" — passt hier nicht"}${faUnder((wFa(t).o[i]||"")+(c[3].includes(i)?" — پاسخ درست است.":" — اینجا پاسخ درست نیست."))}</p>`).join("")}<p>واژگان مهم:</p>${t.vocab.map(v=>`<p dir="ltr"><b>${esc(v[0])}</b>${faUnder(v[1])}</p>`).join("")}<button class="gbtn" onclick="wGo(6)">حالا پاسخ باز بنویس ▶</button></div>`;}
function wHint(){wAssisted=true;const t=WTOPICS[wTopic];document.getElementById("wHintBox").innerHTML=`<p>کمک واژگان:</p>${t.vocab.map(v=>`<p dir="ltr"><b>${esc(v[0])}</b>${faUnder(v[1])}</p>`).join("")}`;}
function wScoreOpen(t,text){const concepts=t.open[1];const strengths=concepts.map(c=>window.SemanticScore?SemanticScore.anyMatch(text,c):0);
 const conceptRatio=strengths.reduce((a,b)=>a+b,0)/concepts.length;
 const vocabHits=t.vocab.filter(v=>window.SemanticScore&&SemanticScore.match(text,v[0].replace(/^(der|die|das)\s+/,""))>.5).length;
 const words=text.trim()?text.trim().split(/\s+/).length:0;
 const sentences=(text.match(/[.!?]+/g)||[]).length;
 const technical=Math.round(conceptRatio*60),terminology=Math.round(Math.min(1,vocabHits/3)*15);
 const structure=Math.round(Math.min(1,sentences/3)*15),clarity=Math.round(Math.min(1,words/45)*10);
 const total=Math.min(100,technical+terminology+structure+clarity);
 const missed=concepts.filter((c,i)=>strengths[i]<.5).map(c=>c.split("|")[0]);
 return{total,technical,terminology,structure,clarity,words,sentences,missed,strengths};}
function wSubmitOpen(){const t=WTOPICS[wTopic],text=document.getElementById("wOpenText").value.trim();
 if(text.split(/\s+/).filter(Boolean).length<5){alert("Bitte schreiben Sie zuerst mindestens einen vollständigen Satz auf Deutsch.");return;}
 const r=wScoreOpen(t,text);r.text=text;r.assisted=wAssisted;wLastOpen=r;
 if(window.fbAllScore)fbAllScore("wiso",r.total,"پاسخ باز WiSo ارزیابی شد."+(r.missed.length?" جاافتاده: "+r.missed.join("، "):""),{game:"WiSo پاسخ باز",de:t.titleDe||"WiSo offene Antwort",correctDe:t.modelDe||""});
 const p=wstate.topics[t.id]=wProg(t.id);p.openScore=Math.max(p.openScore||0,r.total);p.lastOpen=r.total;p.missed=r.missed;p.assisted=wAssisted;p.last=Date.now();p.due=Date.now()+(r.total>=85?14:r.total>=60?7:1)*864e5;wsave();
 wStep=7;renderWisoTopic();}
function wCorrectionHTML(t,r){return `<div class="academy-card"><b>STEP 7 · CORRECTION · نمره پاسخ باز: ${r.total}/100</b>
 <div class="wiso-score"><span>دانش فنی و کامل‌بودن<b>${r.technical}/60</b></span><span>اصطلاحات تخصصی<b>${r.terminology}/15</b></span><span>ساختار جمله<b>${r.structure}/15</b></span><span>وضوح و طول<b>${r.clarity}/10</b></span></div>
 <p>${r.total>=85?"🥇 Gold: مستقل، کامل و مستدل نوشتی.":r.total>=60?"🥈 Silver: مستقل نوشتی؛ مفهوم‌های جاافتاده را اضافه کن.":"🥉 Bronze: ایده شروع شده؛ با واژگان و پاسخ مدل دوباره تمرین کن."}</p>
 ${r.missed.length?`<p>جا افتاده:</p>${r.missed.map(m=>`<p dir="ltr"><b>${esc(m)}</b>${faUnder(wFa(t).missed[t.open[1].findIndex(c=>c.split("|")[0]===m)]||"این مفهوم را اضافه کن.")}</p>`).join("")}`:`<p>✅ همه مفهوم‌های مهم با جمله خودت آمده است.</p>`}
 <p><b>پاسخ تو:</b></p><p dir="ltr" class="wiso-answer">${esc(r.text)}</p>
 <p><b>Musterantwort / پاسخ مدل:</b></p><p dir="ltr" class="wiso-model">${esc(t.open[2])}</p>${faUnder(wFa(t).model)}
 <button class="gghost" onclick="speakText('${esc(t.open[2])}')">🔊 پاسخ مدل آلمانی</button>
 <div class="biz-nav"><button class="gghost" onclick="wGo(6)">دوباره بنویس</button><button class="gbtn" onclick="wGo(8)">تکرار فاصله‌دار ▶</button></div></div>`;}
function wRecallCheck(){const t=WTOPICS[wTopic],v=document.getElementById("wRecall").value,ok=window.SemanticScore&&SemanticScore.match(v,t.vocab[0][0].replace(/^(der|die|das)\s+/,""))>.7;
 if(window.fbAll)fbAll("wiso",!!ok,t.vocab[0][0]+" یعنی "+t.vocab[0][1],{game:"WiSo یادآوری",de:t.vocab[0][1],fa:t.vocab[0][1],correctDe:t.vocab[0][0],correctFa:t.vocab[0][1]});
 document.getElementById("wRecallFb").innerHTML=(window.fbAllHtml?fbAllHtml("wiso"):"")+(ok?`<p class="wiso-good">✅ درست: <b dir="ltr">${esc(t.vocab[0][0])}</b></p>`:`<p class="wiso-wrong">❌ پاسخ: <b dir="ltr">${esc(t.vocab[0][0])}</b> یعنی ${esc(t.vocab[0][1])}. فردا دوباره تکرار کن.</p>`);}
function wShuffle(a){a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function wisoExamSetup(){clearInterval(wExamTimer);document.getElementById("gameWrap").innerHTML=wHead("Prüfungssimulation")+
 `<section class="wiso-hero small"><img src="assets/wiso-law.webp" alt="WiSo Prüfung"><div><span>60 MINUTEN · NUR DEUTSCH</span><h2>آزمون WiSo: بسته + باز</h2><p>در آزمون ترجمه فارسی و راهنما نیست. پاسخ مدل فقط بعد از تحویل دیده می‌شود. ترکیب تمرینی را انتخاب کن؛ نسبت رسمی حدس زده نمی‌شود.</p></div></section>
 <div class="academy-card"><b>ترکیب تمرین</b><div class="diffgrid">
 <button onclick="wStartExam(12,4)">12 gebunden + 4 offen</button>
 <button onclick="wStartExam(15,5)">15 gebunden + 5 offen</button>
 <button onclick="wStartExam(18,6)">18 gebunden + 6 offen</button></div>
 <p>زمان همه حالت‌ها ۶۰ دقیقه است. دانش فنی و نگارش آلمانی جدا نمره می‌گیرند.</p>
 <button class="gghost" onclick="wisoHome()">برگشت به آموزش</button></div>`;
 document.getElementById("gameOverlay").scrollTop=0;}
function wStartExam(nClosed,nOpen){if(window.fbExamLock)fbExamLock(true);const closed=wShuffle(WTOPICS).slice(0,nClosed).map(t=>({type:"closed",topic:t}));
 const open=wShuffle(WTOPICS).slice(0,nOpen).map(t=>({type:"open",topic:t}));
 wExam={qs:[...closed,...open],i:0,sec:3600,closed:{},open:{},started:Date.now()};
 clearInterval(wExamTimer);wExamTimer=setInterval(()=>{if(!wExam)return clearInterval(wExamTimer);wExam.sec--;const e=document.getElementById("wExamTime");if(e)e.textContent=wFmtTime(wExam.sec);if(wExam.sec<=0)wFinishExam();},1000);
 renderWExam();}
function wFmtTime(s){return Math.floor(s/60)+":"+String(s%60).padStart(2,"0");}
function wSaveExamText(){const ta=document.getElementById("wExamOpen");if(ta&&wExam)wExam.open[wExam.i]=ta.value;}
function renderWExam(){const q=wExam.qs[wExam.i],t=q.topic;let body="";
 if(q.type==="closed"){const c=t.closed,sel=new Set(wExam.closed[wExam.i]||[]);
  body=`<p class="wiso-exam-kind">Gebundene Aufgabe · ${esc(c[0])}${c[3].length>1?" · Mehrere Antworten sind richtig.":""}</p><p dir="ltr" class="wiso-de">${esc(c[1])}</p>${c[2].map((o,i)=>`<button class="option-btn ${sel.has(i)?"wiso-sel":""}" dir="ltr" onclick="wExamToggle(${i})">${sel.has(i)?"☑":"☐"} ${esc(o)}</button>`).join("")}`;}
 else{body=`<p class="wiso-exam-kind">Ungebundene Aufgabe · Schreiben Sie auf Deutsch.</p><p dir="ltr" class="wiso-de">${esc(t.open[0])}</p><textarea id="wExamOpen" dir="ltr" rows="8" placeholder="Ihre Antwort ...">${esc(wExam.open[wExam.i]||"")}</textarea>`;}
 document.getElementById("gameWrap").innerHTML=`<div class="game-head"><button class="gghost" onclick="wExamAbort()">✕</button><b>WiSo Prüfungssimulation</b><span>⏱ <b id="wExamTime">${wFmtTime(wExam.sec)}</b></span></div>
 <p class="gsub" dir="ltr">Aufgabe ${wExam.i+1} von ${wExam.qs.length} · ${esc(t.de)} · Keine Hilfen, keine Übersetzung.</p>
 <nav class="wiso-exam-nav">${wExam.qs.map((x,i)=>`<button class="${i===wExam.i?"on":""} ${(x.type==="closed"?(wExam.closed[i]||[]).length:(wExam.open[i]||"").trim())?"done":""}" onclick="wExamGo(${i})">${i+1}</button>`).join("")}</nav>
 <div class="academy-card">${body}<div class="biz-nav">
 ${wExam.i>0?`<button class="gghost" onclick="wExamGo(${wExam.i-1})">◀ Zurück</button>`:""}
 ${wExam.i<wExam.qs.length-1?`<button class="gbtn" onclick="wExamGo(${wExam.i+1})">Weiter ▶</button>`:`<button class="gbtn" onclick="wFinishExam()">Prüfung abgeben</button>`}
 </div></div>`;
 document.getElementById("gameOverlay").scrollTop=0;}
function wExamToggle(i){const sel=new Set(wExam.closed[wExam.i]||[]);sel.has(i)?sel.delete(i):sel.add(i);wExam.closed[wExam.i]=[...sel];renderWExam();}
function wExamGo(i){wSaveExamText();wExam.i=i;renderWExam();}
function wExamAbort(){if(confirm("Prüfung wirklich abbrechen?")){clearInterval(wExamTimer);wExam=null;if(window.fbExamLock)fbExamLock(false);wisoHome();}}
function wFinishExam(){if(!wExam)return;wSaveExamText();clearInterval(wExamTimer);
 let closedOk=0,closedN=0,openScores=[],details=[];
 wExam.qs.forEach((q,i)=>{const t=q.topic;
  if(q.type==="closed"){closedN++;const sel=[...(wExam.closed[i]||[])].sort(),ok=JSON.stringify(sel)===JSON.stringify([...t.closed[3]].sort());if(ok)closedOk++;
   details.push({type:"closed",t,ok,sel});const p=wstate.topics[t.id]=wProg(t.id);p.closedOk=ok;p.last=Date.now();p.due=Date.now()+(ok?7:1)*864e5;}
  else{const text=wExam.open[i]||"",r=wScoreOpen(t,text);openScores.push(r);details.push({type:"open",t,r,text});
   const p=wstate.topics[t.id]=wProg(t.id);p.openScore=Math.max(p.openScore||0,r.total);p.missed=r.missed;p.last=Date.now();p.due=Date.now()+(r.total>=85?14:r.total>=60?7:1)*864e5;}});
 const closedPct=closedN?closedOk/closedN*100:0;
 const openAvg=openScores.length?openScores.reduce((a,r)=>a+r.total,0)/openScores.length:0;
 const technical=Math.round(closedPct*.55+openAvg*.45);
 const writing=openScores.length?Math.round(openScores.reduce((a,r)=>a+(r.terminology+r.structure+r.clarity)/40*100,0)/openScores.length):0;
 const total=Math.round(technical*.75+writing*.25);
 wstate.exams.push({date:new Date().toISOString(),total,technical,writing,closedOk,closedN,openAvg:Math.round(openAvg)});wsave();
 if(window.fbAllScore)fbAllScore("wiso",total,"آزمون WiSo تحویل داده شد؛ حالا نتیجه و تشویق.",{game:"WiSo Prüfung",de:"WiSo Prüfungssimulation"},"آزمون WiSo تمام شد!");
 document.getElementById("gameWrap").innerHTML=wHead("Prüfungsergebnis")+(window.fbAllHtml?fbAllHtml("wiso"):"")+
 `<div class="academy-card"><b>WiSo Prüfung: ${total}/100</b><div class="wiso-score"><span>دانش فنی<b>${technical}/100</b></span><span>نگارش آلمانی<b>${writing}/100</b></span><span>بسته<b>${closedOk}/${closedN}</b></span><span>باز میانگین<b>${Math.round(openAvg)}/100</b></span></div>
 <p>${total>=85?"🥇 Gold: آماده سؤال جدید و توضیح مستدل آلمانی هستی.":total>=60?"🥈 Silver: مستقل پاسخ می‌دهی؛ موضوع‌های ضعیف را تکرار کن.":"🥉 Bronze: اول آموزش و تکرار فاصله‌دار، بعد آزمون دوباره."}</p>
 <div class="biz-nav"><button class="gbtn" onclick="wisoHome()">موضوع‌های ضعیف و تکرار</button><button class="gghost" onclick="wisoExamSetup()">آزمون جدید</button></div></div>`+
 details.map((d,i)=>d.type==="closed"?`<div class="academy-card"><b>${i+1}. ${esc(d.t.de)} · ${d.ok?"✅":"❌"}</b><p dir="ltr">${esc(d.t.closed[1])}</p>${faUnder(wFa(d.t).q)}${d.t.closed[2].map((o,j)=>`<p dir="ltr">${d.t.closed[3].includes(j)?"✅":"✗"} ${esc(o)}${faUnder(wFa(d.t).o[j])}</p>`).join("")}<p dir="ltr">${esc(d.t.closed[4])}</p><p>${esc(d.t.closed[5])}</p></div>`
 :`<div class="academy-card"><b>${i+1}. ${esc(d.t.de)} · باز ${d.r.total}/100</b><p dir="ltr">${esc(d.t.open[0])}</p>${faUnder(wFa(d.t).open)}<p><b>پاسخ تو:</b></p><p dir="ltr" class="wiso-answer">${esc(d.text||"—")}</p>${d.r.missed.length?`<p>جا افتاده:</p>${d.r.missed.map(m=>`<p dir="ltr"><b>${esc(m)}</b>${faUnder(wFa(d.t).missed[d.t.open[1].findIndex(c=>c.split("|")[0]===m)]||"این مفهوم را اضافه کن.")}</p>`).join("")}`:""}<p><b>Musterantwort:</b></p><p dir="ltr" class="wiso-model">${esc(d.t.open[2])}</p>${faUnder(wFa(d.t).model)}</div>`).join("");
 wExam=null;document.getElementById("gameOverlay").scrollTop=0;}
window.openWiso=openWiso;window.wisoHome=wisoHome;window.wisoTopic=wisoTopic;window.wGo=wGo;window.wCheck=wCheck;
window.wToggleClosed=wToggleClosed;window.wSubmitClosed=wSubmitClosed;window.wHint=wHint;window.wSubmitOpen=wSubmitOpen;
window.wRecallCheck=wRecallCheck;window.wisoExamSetup=wisoExamSetup;window.wStartExam=wStartExam;window.wExamToggle=wExamToggle;
window.wExamGo=wExamGo;window.wExamAbort=wExamAbort;window.wFinishExam=wFinishExam;window.WTOPICS=WTOPICS;window.WFA=WFA;window.wScoreOpen=wScoreOpen;
