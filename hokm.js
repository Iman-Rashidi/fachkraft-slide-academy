"use strict";
/* IHK HOKM – Das Sicherheitskartenspiel v57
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
 {id:"spades",sym:"♠",name:"StGB",fa:"قانون کیفری",red:false,source:"https://www.gesetze-im-internet.de/stgb/"},
 {id:"hearts",sym:"♥",name:"BGB / Hausrecht",fa:"حقوق مدنی و حق صاحب مکان",red:true,source:"https://www.gesetze-im-internet.de/bgb/"},
 {id:"diamonds",sym:"♦",name:"StPO",fa:"آیین دادرسی کیفری",red:true,source:"https://www.gesetze-im-internet.de/stpo/"},
 {id:"clubs",sym:"♣",name:"GewO / BewachV",fa:"مقررات امنیتی",red:false,source:"https://www.gesetze-im-internet.de/gewo/__34a.html"}];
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
function buildDeck(){const d=[];SUITS.forEach(s=>RANKS.forEach((r,i)=>{const e=DATA[s.id][i];
 d.push({id:s.id+"-"+r,suit:s.id,sym:s.sym,red:s.red,rank:r,value:i+2,term:e[0],qDe:e[1],qFa:e[2],correct:e[3],explainFa:e[4],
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
  wrongs=[same[(idx+3)%12],same[(idx+7)%12]].map(c=>({text:c.correct,fa:c.explainFa,ok:false}));}
 const opts=[{text:card.correct,fa:card.explainFa,ok:true}].concat(wrongs);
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
const PLAYERS=[{name:"تو",fa:"شما",bot:false,skill:1},{name:"Sara 🤖",fa:"رقیب ۱ · متوسط",bot:true,skill:.68},
 {name:"Murat 🤖",fa:"هم‌تیمی تو · قوی",bot:true,skill:.85},{name:"Lena 🤖",fa:"رقیب ۲ · مبتدی",bot:true,skill:.5}];
let G=null;let gameSeq=0;
const reduced=()=>window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
const delay=ms=>new Promise(r=>setTimeout(r,reduced()?0:ms));
function head(){return `<div class="hk-wrap"><div class="hk-head"><h2>🂡 IHK HOKM v57 · Das Sicherheitskartenspiel</h2>
<p dir="rtl">حکم ایرانی واقعی: تو + هم‌تیمی هوش مصنوعی در برابر دو رقیب هوش مصنوعی (آفلاین). بازی با دوستان واقعی بعداً با Supabase می‌آید؛ دست‌های دیگران پنهان است. بدون تایمر و بدون جریمه.</p>
<p dir="rtl">⭐ XP دانشی تو: <b>${T.xp}</b> · دورها: ${T.rounds} · برد تیم تو: ${T.wins}</p></div>`;}
function compactHead(){return `<div class="hk-wrap"><div class="hk-topstrip" dir="rtl"><b>🂡 IHK HOKM v57</b><span>⭐ XP ${T.xp}</span><span>${G.mode==="free"?"آزاد":"تیمی ۲×۲"} · ${G.handSize} کارت</span></div>`;}
function home(){G=null;wrap().innerHTML=head()+`
<div class="hk-legend" dir="rtl">${SUITS.map(s=>`<span class="${s.red?"":""}"><b dir="ltr">${s.sym} ${esc(s.name)}</b><br>${esc(s.fa)}</span>`).join("")}</div>
<div class="hk-msg" dir="rtl"><b>قانون ساده:</b> حاکم چند کارت اول را می‌بیند و حکم را انتخاب می‌کند. اگر از خال شروع‌شده کارت داری باید همان خال را بازی کنی. بعد از انداختن کارت، سؤالش می‌آید: درست = قدرت کامل +۱۰ XP (با راهنما +۵)، اشتباه = ۰ XP و قدرت مؤثر کارت ۱ و غیرحکم فقط برای همان دست؛ خال کارت عوض نمی‌شود. امتیاز دانش جدا از امتیاز دست است؛ هر دست +۲ و برد دور +۱۵.</div>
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
  knowledge:[0,0,0,0],trickScore:[0,0,0,0],phase:"trump",pending:null,hintUsed:false,msg:"",lastExplain:"",roundDone:false,trickNo:1,id:++gameSeq,botRunning:false,botTimer:null,autoTimer:null,resolvedTrick:0};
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
 const trump=G.trump?`<span class="hk-chip trump-chip">حکم <b dir="ltr">${esc(suitLabel(G.trump))}</b></span>`:`<span class="hk-chip">حکم <b>—</b></span>`;
 if(G.mode==="hokm"){const tw=[G.tricksWon[0]+G.tricksWon[2],G.tricksWon[1]+G.tricksWon[3]];
  const tk=[G.knowledge[0]+G.knowledge[2],G.knowledge[1]+G.knowledge[3]];
  return `<div class="hk-score" dir="rtl"><span class="hk-chip mine">تیم تو <b>${tw[0]}/${targetTricks(G.handSize)} دست</b><small>دانش ${tk[0]} XP</small></span>${trump}<span class="hk-chip">Sara+Lena <b>${tw[1]} دست</b><small>دانش ${tk[1]} XP</small></span></div>`;}
 return `<div class="hk-score free" dir="rtl">${PLAYERS.map((p,i)=>`<span class="hk-chip">${esc(p.name)} <b>${G.tricksWon[i]} دست</b><small>${G.knowledge[i]} XP</small></span>`).join("")}${trump}</div>`;}
function backs(n){return `<div class="hk-backs">${Array.from({length:Math.min(n,7)},()=>'<span class="hk-back"></span>').join("")}</div>`;}
function table(){
 const avatar=p=>`<span class="hk-avatar a${p}" aria-hidden="true">${["🧑","👩","🧔","👱‍♀️"][p]}</span>`;
 const seat=(p,cls)=>`<div class="hk-seat ${cls}">${avatar(p)}<span class="who ${G.turn===p&&G.phase==="play"?"turn":""}">${esc(PLAYERS[p].name)} · ${G.hands[p].length} 🂠${G.hakem===p?" · حاکم":""}</span>${p!==0?backs(G.hands[p].length):""}</div>`;
 const played=G.trick.map(pl=>`<div class="hk-played p${pl.player} ${pl.card.red?"":""}" style="${pl.card.red?"color:#b51f2d":""}">
   <b>${pl.card.rank} ${pl.card.sym}</b><small dir="ltr">${esc(pl.card.term)}</small>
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
 return `${rule?`<p class="hk-rule" dir="rtl">${rule}</p>`:""}<p class="hk-handlabel" dir="rtl"><b>${G.phase==="trump"?hakemSees(G.handSize)+" کارت اول تو:":"دست تو ("+G.hands[0].length+" کارت) — کارت روشن مجاز، کارت خاموش ممنوع:"}</b></p>
 <div class="hk-hand" dir="ltr">${show.map(c=>`<button class="hk-card ${c.red?"red":""} ${legal.includes(c.id)?"legal":(G.phase==="play"&&G.turn===0?"illegal":"")} ${G.pending&&G.pending.id===c.id?"sel":""}"
  ${G.phase==="play"&&G.turn===0&&!legal.includes(c.id)?"disabled":""} onclick="hokmPlay('${c.id}')" aria-label="${c.rank} ${esc(c.term)}${G.phase==="play"&&G.turn===0&&!legal.includes(c.id)?" — ممنوع: باید از خال شروع بازی کنی":""}"><b>${c.rank}</b> <span class="suit">${c.sym}</span>
  <small>${esc(c.term)}</small><small>${c.deep?"⭐ ویژه":""}</small></button>`).join("")}</div>`;}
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
 <div class="hk-scenario-head" dir="ltr"><b class="${c.red?"red":""}">${c.sym} ${c.rank}</b><span>${esc(c.term)} ${c.deep?"· ⭐ Spezial":cloze?"· Lücke":"· Schnellfrage"}</span></div>
 <img class="hk-scenario-img" src="${SUIT_IMG[c.suit]}" alt="" loading="lazy">
 <p class="de">${cloze?esc(c.qDe)+" ______":esc(c.qDe)}</p><p class="fa">${esc(c.qFa)}</p></div>
 ${wortschatz(c)}
 ${G.hintUsed?`<p class="fa hk-hint">💡 Tipp: به «${esc(c.term)}» فکر کن؛ توضیح فارسی بعد از دست می‌آید. XP این کارت +۵ می‌شود.</p>`:""}
 <div class="hk-opts">${opts.map((o,i)=>`<button class="hk-opt ${o.color}" onclick="hokmAnswer(${i})"><span dir="ltr">${esc(o.text)}</span><small dir="rtl">${esc(o.fa)}</small></button>`).join("")}</div>
 <p class="fa">بدون تایمر؛ اشتباه جریمه ندارد، فقط قدرت این کارت در همین دست ۱ می‌شود.</p></div>`;}
function render(){
 let h=compactHead()+scoreBoard()+table();
 if(G.msg)h+=`<div class="hk-msg" dir="rtl">${esc(G.msg)}</div>`;
 if(G.phase==="trump"&&!PLAYERS[G.hakem].bot){
  const seen=G.hands[0].slice(0,hakemSees(G.handSize));
  h+=handHtml()+`<div class="hk-suits">${SUITS.map(s=>`<button class="hk-suit ${s.red?"red":""}" onclick="hokmTrump('${s.id}')">
   ${s.sym} ${esc(s.name)}<small>${esc(s.fa)} · در ${hakemSees(G.handSize)} کارت اول: ${seen.filter(c=>c.suit===s.id).length}</small></button>`).join("")}</div>`;
 }else if(G.phase==="question"){
  h+=questionHtml(); /* hand hidden: question + answers stay in the phone viewport */
 }else if(G.phase==="play"||G.phase==="trickDone"){
  h+=handHtml();
 }else if(G.phase==="roundDone"){
  h+=`<div class="hk-actions"><button class="hk-btn gold" onclick="hokmStart('${G.mode}',${G.handSize})">دور بعدی (حاکم بعدی)</button>
  <button class="hk-btn ghost" onclick="hokmHome()">منوی حکم</button></div>`;
 }
 if(G.lastExplain&&(G.phase==="trickDone"||G.phase==="roundDone"))h+=`<details class="hk-msg hk-explain" dir="rtl" open><summary>📖 توضیح کارت تو</summary>${G.lastExplain}</details>`;
 const weiter=G.phase==="trickDone"?`<button class="hk-btn weiter" onclick="hokmNextTrick()">Weiter →<small>دست بعدی</small></button>`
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
 G.pending=card;G.hintUsed=false;G.phase="question";
 G.trick.push({player:0,card,correct:null});
 G.msg="کارت را انداختی؛ حالا سؤالش را جواب بده تا قدرتش مشخص شود.";render();
};
window.hokmHint=function(){G.hintUsed=true;render();};
window.hokmAnswer=function(i){
 if(!G||G.phase!=="question"||!G.pending)return;
 const card=G.pending;const ok=optionsFor(card)[i].ok;
 const play=G.trick.find(p=>p.player===0);play.correct=ok;play.hint=G.hintUsed;
 const xp=ok?(G.hintUsed?5:10):0;G.knowledge[0]+=xp;T.xp+=xp;saveT();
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
  G.trick.push({player:p,card,correct,hint});
  G.knowledge[p]+=correct?(hint?5:10):0;
  G.msg=PLAYERS[p].name+" کارت "+card.rank+" "+card.sym+" ("+card.term+") را انداخت و "+
   (correct?"درست جواب داد.":"اشتباه جواب داد؛ قدرتش ۱ شد.");
  G.turn=(G.turn+1)%4;
  G.msg+=G.trick.length<4?(PLAYERS[G.turn].bot?" نوبت بعدی: "+PLAYERS[G.turn].name+"…":" نوبت توست؛ کارت روشن را بزن."):" دست کامل شد.";
  render();
 }
 if(G&&G.id===id&&G.trick.length===4)finishTrick();
 }finally{if(G&&G.id===id)G.botRunning=false;}
}
function finishTrick(){
 if(!G||G.trick.length!==4||G.resolvedTrick===G.trickNo)return;
 G.resolvedTrick=G.trickNo;
 const w=trickWinner(G.trick,G.trump);
 G.tricksWon[w]++;G.trickScore[w]+=2;G.leader=w;G.turn=w;G.phase="trickDone";
 const mine=G.trick.find(p=>p.player===0);
 G.lastExplain=(mine.correct?"✅ کارت تو درست بود. ":"❌ کارت تو اشتباه بود؛ قدرت ۱. ")+
  "<b dir='ltr'>"+esc(mine.card.correct)+"</b><br>"+esc(mine.card.explainFa);
 G.msg="دست را "+PLAYERS[w].name+" برد (+۲). برنده دست بعدی را شروع می‌کند؛ خودکار ادامه می‌دهیم…";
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
window.hokmNextTrick=function(){if(!G||G.phase!=="trickDone")return;
 if(G.autoTimer){clearTimeout(G.autoTimer);G.autoTimer=null;}
 G.trick=[];G.trickNo++;G.turn=G.leader;G.phase="play";G.lastExplain="";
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
 saveT();render();
}
window.openHokm=function(){if(typeof openGame==="function")openGame();home();};
})();
