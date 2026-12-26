"use strict";
/* IHK NARD – Das Einsatz-Brettspiel v83
   Streamlined 12-point Persian backgammon trainer: 7 white security-action
   checkers (you) vs 7 black risk/incident checkers (AI). Bar + bear-off,
   two dice, doubles = 4 moves + 1 free-hint token (moves are NOT replaced).
   Points are mapped to the 5 IHK domains. Question bank emphasises crimes
   and paragraphs (StGB offences, BGB, StPO §127, GewO/BewachV) in simple
   German + Persian. Normal move: vocab/concept/paragraph card, correct
   confirms the move (+10 XP, hint +5, free-hint token keeps +10), wrong
   cancels ONLY that move (die is spent, checker stays, no penalty) with a
   Persian explanation. Hit move: legal/trap paragraph challenge (+10 XP, hint +5).
   Win: bear off all 7 (+20 XP). No timer. Dice shake in a bowl (کاسه),
   pour out, tumble and settle, with generated WebAudio rattle + subtle
   Iranian music (arcade-audio.js). Offline MVP; online server state/RPC in
   supabase-v2-2/schema_ihk_nard.sql (private answers never to browser). */
(function(){
/* ---------- pure board logic (also exported for Node tests) ---------- */
const DOMAINS=[
 {id:"verhalten",de:"Verhalten",fa:"رفتار در موقعیت"},
 {id:"recht",de:"Recht",fa:"حقوق و پاراگراف‌ها"},
 {id:"wiso",de:"WiSo",fa:"اقتصاد و اجتماع"},
 {id:"konzept",de:"Konzept",fa:"طرح امنیتی"},
 {id:"kunde",de:"Kundengespräch",short:"Kunde",fa:"گفت‌وگو با مشتری"}];
/* point index 0..11 -> IHK domain */
const POINT_DOMAIN=[0,1,2,3,4,0,1,2,3,4,0,1];
function initialBoard(){
 /* signed points: +white, -black. White moves 0->11 then off;
    black moves 11->0 then off. White home 6..11, black home 0..5. */
 const p=new Array(12).fill(0);
 p[0]=2;p[2]=2;p[4]=2;p[5]=1;      /* white 7 */
 p[11]=-2;p[9]=-2;p[7]=-2;p[6]=-1; /* black 7 */
 return {points:p,barW:0,barB:0,offW:0,offB:0};
}
const clone=b=>({points:b.points.slice(),barW:b.barW,barB:b.barB,offW:b.offW,offB:b.offB});
function allInHome(b,player){
 if(player==="w"){if(b.barW)return false;
  return b.points.slice(0,6).every(v=>v<=0);}
 if(b.barB)return false;
 return b.points.slice(6,12).every(v=>v>=0);
}
/* raw moves for one die, before max-dice-usage filtering */
function rawMoves(b,player,die){
 const moves=[],opp=player==="w"?"b":"w";
 const blocked=i=>opp==="w"?b.points[i]>=2:b.points[i]<=-2;
 const hitAt=i=>opp==="w"?b.points[i]===1:b.points[i]===-1;
 const bar=player==="w"?b.barW:b.barB;
 if(bar>0){ /* must enter from bar first */
  const to=player==="w"?die-1:12-die;
  if(!blocked(to))moves.push({from:-1,to,die,hit:hitAt(to)});
  return moves;
 }
 const home=allInHome(b,player);
 for(let i=0;i<12;i++){
  const mine=player==="w"?b.points[i]>0:b.points[i]<0;
  if(!mine)continue;
  const to=player==="w"?i+die:i-die;
  if(to>=0&&to<=11){if(!blocked(to))moves.push({from:i,to,die,hit:hitAt(to)});continue;}
  if(!home)continue;
  /* bear off: exact, or oversize only if no checker farther from off */
  const dist=player==="w"?12-i:i+1;
  if(die===dist)moves.push({from:i,to:"off",die,hit:false});
  else if(die>dist){
   let farther=false;
   for(let j=0;j<12;j++){
    const m2=player==="w"?b.points[j]>0:b.points[j]<0;
    if(!m2)continue;
    const d2=player==="w"?12-j:j+1;
    if(d2>dist)farther=true;
   }
   if(!farther)moves.push({from:i,to:"off",die,hit:false});
  }
 }
 return moves;
}
function applyMove(b,player,m){
 const n=clone(b);
 if(m.from===-1){if(player==="w")n.barW--;else n.barB--;}
 else n.points[m.from]+=player==="w"?-1:1;
 if(m.to==="off"){if(player==="w")n.offW++;else n.offB++;}
 else{
  if(m.hit){n.points[m.to]=0;if(player==="w")n.barB++;else n.barW++;}
  n.points[m.to]+=player==="w"?1:-1;
 }
 return n;
}
function maxUsable(b,player,dice){
 if(!dice.length)return 0;
 let best=0;const seen=new Set();
 dice.forEach((d,i)=>{
  if(seen.has(d))return;seen.add(d);
  const rest=dice.slice(0,i).concat(dice.slice(i+1));
  rawMoves(b,player,d).forEach(m=>{
   best=Math.max(best,1+maxUsable(applyMove(b,player,m),player,rest));
  });
 });
 return best;
}
/* legal moves honouring: use as many dice as possible (standard rule) */
function legalMoves(b,player,dice){
 const target=maxUsable(b,player,dice);if(!target)return[];
 const out=[],seen=new Set();
 dice.forEach((d,i)=>{
  const rest=dice.slice(0,i).concat(dice.slice(i+1));
  rawMoves(b,player,d).forEach(m=>{
   const key=m.from+">"+m.to+"d"+d;if(seen.has(key))return;seen.add(key);
   if(1+maxUsable(applyMove(b,player,m),player,rest)>=target)out.push(m);
  });
 });
 return out;
}
function rollDice(rng){const r=rng||Math.random;
 return [1+Math.floor(r()*6),1+Math.floor(r()*6)];}
function diceMoves(dice){return dice[0]===dice[1]?[dice[0],dice[0],dice[0],dice[0]]:dice.slice();}
function winner(b){return b.offW>=7?"w":b.offB>=7?"b":null;}
function checkerCount(b,player){
 let n=player==="w"?b.barW+b.offW:b.barB+b.offB;
 b.points.forEach(v=>{if(player==="w"&&v>0)n+=v;if(player==="b"&&v<0)n+=-v;});
 return n;
}
const LOGIC={DOMAINS,POINT_DOMAIN,initialBoard,clone,allInHome,rawMoves,
 applyMove,maxUsable,legalMoves,rollDice,diceMoves,winner,checkerCount};
if(typeof module!=="undefined"&&module.exports)module.exports=LOGIC;
if(typeof document==="undefined")return;

/* ---------- question bank: crimes & paragraphs, simple DE + FA ---------- */
/* [term, qDe, qFa, correctDe, correctFa, wrong1De, wrong1Fa, wrong2De, wrong2Fa, hintFa, explainFa] */
const Q={
verhalten:[
["Eigenschutz","Erste Regel bei Gefahr?","قاعده اول هنگام خطر چیست؟","Eigenschutz und Abstand halten","حفاظت از خود و فاصله","Sofort zuschlagen","فوراً زدن","Wegschauen","نگاه نکردن","اول خودت امن باش.","حفاظت از خود و فاصله ایمنی همیشه اول است."],
["Deeskalation","Ein Gast schreit. Du sprichst ruhig und hältst Abstand. Das ist …","مهمان داد می‌زند؛ آرام حرف می‌زنی و فاصله می‌گیری. این چیست؟","Deeskalation","تنش‌زدایی","Notwehr","دفاع مشروع","Festnahme","بازداشت","آرام‌کردن وضعیت.","تنش‌زدایی یعنی آرام صحبت‌کردن و کم‌کردن تنش."],
["Panikstarre","Eine Person erstarrt vor Angst und bewegt sich nicht. Das heißt …","شخص از ترس خشکش می‌زند و حرکت نمی‌کند؛ نامش چیست؟","Panikstarre","انجماد ناشی از وحشت","Paniksturm","هجوم وحشت","Flucht","فرار","بدن قفل می‌شود.","Panikstarre یعنی بی‌حرکتی از وحشت؛ Paniksturm هجوم جمعیت است."],
["Notausgang","Ein Notausgang ist mit Kisten blockiert. Was tust du?","خروجی اضطراری با جعبه بسته شده؛ چه می‌کنی؟","Sofort freimachen lassen und melden","فوراً آزاد و گزارش کن","So lassen","همان‌طور بماند","Nur fotografieren","فقط عکس بگیر","راه فرار باید آزاد باشد.","خروجی اضطراری باید همیشه آزاد و مشخص باشد؛ آزادسازی و گزارش فوری."]],
recht:[
["Diebstahl §242","Welcher Paragraf ist Diebstahl?","سرقت کدام ماده است؟","§ 242 StGB","ماده ۲۴۲ قانون کیفری","§ 223 StGB","ماده ۲۲۳","§ 185 StGB","ماده ۱۸۵","242 = Diebstahl.","سرقت §242 StGB است و عمد و قصد تصاحب می‌خواهد."],
["Körperverletzung §223","Jemand schlägt einen Besucher. Das ist …","کسی بازدیدکننده را می‌زند؛ این چیست؟","Körperverletzung § 223 StGB","آسیب بدنی، ماده ۲۲۳","Beleidigung § 185","توهین، ماده ۱۸۵","Diebstahl § 242","سرقت، ماده ۲۴۲","Schlagen = Körper.","زدن و آسیب بدنی §223 StGB است."],
["Beleidigung §185","Grobe Beschimpfung ist …","فحاشی شدید چیست؟","Beleidigung § 185 StGB","توهین، ماده ۱۸۵","Bedrohung § 241","تهدید، ماده ۲۴۱","Nötigung § 240","اجبار، ماده ۲۴۰","Worte gegen die Ehre.","توهین §185 است؛ به‌تنهایی مجوز زدن نیست."],
["Hausfriedensbruch §123","Trotz Hausverbot betritt er den Club. Das ist …","با وجود ممنوعیت وارد کلاب می‌شود؛ این چیست؟","Hausfriedensbruch § 123 StGB","ورود غیرمجاز، ماده ۱۲۳","Unterschlagung § 246","تصاحب مال، ماده ۲۴۶","Betrug § 263","کلاهبرداری، ماده ۲۶۳","Gegen den Willen eindringen.","ورود برخلاف میل صاحب حق §123 StGB است."],
["Sachbeschädigung §303","Er zerstört absichtlich ein Fenster. Das ist …","عمداً پنجره را خراب می‌کند؛ این چیست؟","Sachbeschädigung § 303 StGB","تخریب مال، ماده ۳۰۳","Diebstahl § 242","سرقت، ماده ۲۴۲","Hausrecht","حق صاحب مکان","Sache kaputt machen.","تخریب عمدی مال §303 StGB است."],
["Unterschlagung §246","Gefundene Geldbörse behalten ist …","نگه‌داشتن کیف پول پیداشده چیست؟","Unterschlagung § 246 StGB","تصاحب مال دیگری، ماده ۲۴۶","Erlaubt","مجاز است","Notwehr","دفاع مشروع","Fund muss abgegeben werden.","مال پیداشده باید تحویل شود؛ نگه‌داشتنش §246 است."],
["Betrug §263","Mit Lügen Geld bekommen ist …","با دروغ پول گرفتن چیست؟","Betrug § 263 StGB","کلاهبرداری، ماده ۲۶۳","Diebstahl § 242","سرقت، ماده ۲۴۲","Nötigung § 240","اجبار، ماده ۲۴۰","Täuschung + Schaden.","فریب و خسارت مالی یعنی Betrug §263."],
["Notwehr §32","Notwehr braucht einen … Angriff.","دفاع مشروع به حمله‌ای … نیاز دارد.","Gegenwärtigen rechtswidrigen","فعلی و غیرقانونی","Alten","قدیمی","Nur geplanten","فقط برنامه‌ریزی‌شده","Gegenwärtig = jetzt.","دفاع مشروع §32 حمله فعلی و غیرقانونی می‌خواهد."]],
wiso:[
["Arbeitsvertrag","Der Arbeitsvertrag regelt …","قرارداد کار چه را مشخص می‌کند؟","Arbeit, Lohn und Arbeitszeit","کار، دستمزد و ساعت کاری","Nur Urlaub","فقط مرخصی","Nur die Uniform","فقط یونیفرم","Arbeit + Lohn.","قرارداد کار وظیفه، دستمزد و ساعت کاری را مشخص می‌کند."],
["Sozialversicherung","Kranken- und Rentenversicherung gehören zur …","بیمه درمان و بازنشستگی جزو چیست؟","Sozialversicherung","بیمه‌های اجتماعی","Hausrecht","حق صاحب مکان","Sachkunde","صلاحیت تخصصی","Sozial = Gesellschaft.","بیمه درمان، بازنشستگی و بیکاری بیمه اجتماعی‌اند."],
["Netto / Brutto","Brutto minus Abzüge ist …","ناخالص منهای کسورات چیست؟","Netto","خالص","MwSt.","مالیات بر ارزش افزوده","Rabatt","تخفیف","Netto kommt aufs Konto.","Netto مبلغی است که به حساب می‌آید."],
["Betriebsrat","Der Betriebsrat vertritt …","شورای کارکنان نماینده کیست؟","Die Arbeitnehmer im Betrieb","کارکنان شرکت","Die Kunden","مشتریان","Die Polizei","پلیس","Rat der Belegschaft.","شورای کارکنان نماینده کارکنان است."]],
konzept:[
["Risikoanalyse","Erster Schritt im Sicherheitskonzept?","گام اول طرح امنیتی چیست؟","Risikoanalyse","تحلیل ریسک","Rechnung schreiben","صدور صورتحساب","Uniform kaufen","خرید یونیفرم","Erst Gefahr kennen.","اول خطر و ریسک را بشناس، بعد اقدام انتخاب کن."],
["TOP-Prinzip","TOP heißt Technik, Organisation und …","TOP یعنی فنی، سازمانی و …","Personal","نیروی انسانی","Polizei","پلیس","Preis","قیمت","T-O-P.","تدابیر فنی، سازمانی و نیروی انسانی."],
["EMA / NSL","Der EMA-Alarm geht an die …","هشدار دزدگیر به کجا می‌رود؟","Notruf- und Serviceleitstelle (NSL)","مرکز دریافت هشدار","Kasse","صندوق","Kantine","غذاخوری","NSL alarmiert Intervention.","هشدار به مرکز NSL می‌رود و نیروی مداخله اعزام می‌شود."],
["Schutzziel","Ein Schutzziel beschreibt …","هدف حفاظتی چه را توصیف می‌کند؟","Was geschützt werden soll","چه چیزی باید محافظت شود","Den Preis","قیمت را","Den Dienstplan","برنامه شیفت را","Ziel = was schützen?","هدف حفاظتی مشخص می‌کند چه چیزی و چقدر محافظت شود."]],
kunde:[
["Begrüßung","Guter Anfang im Kundengespräch?","شروع خوب گفت‌وگو با مشتری؟","Freundlich begrüßen und Bedarf fragen","خوشامد مؤدبانه و پرسش نیاز","Sofort Preis nennen","فوراً قیمت گفتن","Kunde unterbrechen","قطع حرف مشتری","Erst hören.","اول خوشامد و شنیدن نیاز مشتری."],
["Einwand","Kunde: „Zu teuer!“ Beste Antwort?","مشتری: «گران است!» بهترین پاسخ؟","Nutzen ruhig erklären","فایده را آرام توضیح بده","Laut werden","صدا را بلند کن","Gehen","برو","Nutzen statt Streit.","اعتراض قیمت با توضیح فایده و آرامش پاسخ داده می‌شود."],
["Bedarf","Bedarfsermittlung heißt …","نیازسنجی یعنی…","Fragen, was der Kunde braucht","پرسیدن نیاز مشتری","Alles verkaufen","فروختن همه‌چیز","Vertrag verstecken","پنهان‌کردن قرارداد","Fragen statt raten.","نیاز مشتری را با سؤال مشخص کن."],
["Abschluss","Nach der Einigung kommt …","بعد از توافق چه می‌آید؟","Angebot / Vertrag schriftlich","پیشنهاد/قرارداد کتبی","Nichts","هیچ‌چیز","Nur Handschlag ohne Papier","فقط دست‌دادن بدون سند","Schriftlich ist sicher.","توافق باید کتبی در پیشنهاد و قرارداد بیاید."]]};
/* hit = legal / trap paragraph challenges */
const TRAP=[
["§127 StPO","Dieb zeigt Ausweis, rennt aber weg. Festhalten nach § 127?","سارق کارت نشان می‌دهد ولی فرار می‌کند؛ نگه‌داشتن طبق ۱۲۷؟","Ja: frische Tat + Fluchtverdacht (ODER im Gesetz)","بله: جرم مشهود + ظن فرار (شرط‌ها با «یا»)","Nein, Ausweis reicht immer","نه، کارت همیشه کافی است","Nur mit Handschellen","فقط با دستبند","Fluchtverdacht allein genügt.","ظن فرار به‌تنهایی کافی است؛ شرط‌ها جایگزین یکدیگرند."],
["§127 StPO","Kundin vergisst Kaffee, bleibt stehen, will zahlen. Festnahme?","مشتری قهوه را فراموش کرده، می‌ایستد و پرداخت می‌کند؛ بازداشت؟","Nein: kein Vorsatz erkennbar, keine Flucht","نه: عمد و فراری دیده نمی‌شود","Ja, immer festhalten","بله، همیشه نگه دار","Tasche durchsuchen","کیف را بازرسی کن","§242 braucht Zueignungsabsicht.","سرقت قصد تصاحب می‌خواهد؛ همکاری و پرداخت خلاف آن است."],
["Durchsuchung","Dieb ist festgehalten. Rucksack gegen seinen Willen öffnen?","سارق نگه داشته شده؛ کوله را برخلاف میلش باز کنی؟","Nein, § 127 erlaubt nur Festhalten","نه، ۱۲۷ فقط نگه‌داشتن است","Ja, das gehört dazu","بله، جزو آن است","Nur Bargeld nehmen","فقط پول را بردار","Durchsuchung = Polizei.","بازرسی کار پلیس است، نه نگهبان."],
["Notwehr §32","Mann beleidigt nur mit Worten, Hände unten. Schlagen?","مرد فقط فحش می‌دهد و دست‌هایش پایین است؛ بزنی؟","Nein, kein gegenwärtiger Angriff","نه، حمله فعلی نیست","Ja, als Notwehr","بله، دفاع مشروع","Ja, nach Warnung","بله، بعد از هشدار","Abstand + deeskalieren.","توهین به‌تنهایی مجوز زدن نیست؛ فاصله و آرام‌سازی."],
["Hausrecht","Gast filmt trotz Verbot und geht nicht. Beste Reihenfolge?","مهمان با وجود ممنوعیت فیلم می‌گیرد و نمی‌رود؛ ترتیب درست؟","Hausrecht erklären, Frist, dann Polizei","توضیح حق صاحب مکان، مهلت، بعد پلیس","Handy wegnehmen","گوشی را بگیر","Sofort schlagen","فوراً بزن","Keine Gewalt ohne Grundlage.","بدون مبنای قانونی خشونت و ضبط گوشی مجاز نیست."],
["§34a GewO","§ 34a Abs. 5 GewO gibt dem Wachdienst …","بند ۵ ماده ۳۴a به نگهبانی چه می‌دهد؟","Keine Polizeirechte, nur Jedermanns- und übertragene Rechte","حق پلیس نه؛ حقوق عمومی و واگذارشده","Alle Polizeirechte","همه اختیارات پلیس","Richterliche Rechte","اختیارات قضایی","Privater Dienst ≠ Polizei.","نگهبانی خصوصی اختیارات پلیس ندارد."],
["Amtsanmaßung §132","Wachmann ruft: „Polizei! Ausweis her!“ Risiko?","نگهبان فریاد می‌زند: «پلیس! کارت را بده!» خطر چیست؟","Amtsanmaßung § 132 StGB","غصب عنوان دولتی، ماده ۱۳۲","Keine Folgen","پیامدی ندارد","Nur Lob","فقط تشویق","Nicht als Polizei ausgeben.","خود را پلیس جا زدن §132 StGB است."],
["Freiheitsberaubung §239","Kunde ohne Grund eine Stunde einsperren ist …","حبس مشتری بدون دلیل به مدت یک ساعت چیست؟","Freiheitsberaubung § 239 StGB","سلب آزادی، ماده ۲۳۹","Erlaubte Selbsthilfe","خودیاری مجاز","Hausrecht","حق صاحب مکان","Einsperren ohne Grund = Straftat.","حبس بدون مبنای قانونی می‌تواند §239 باشد."],
["ASR A2.3 Notausgang","Notausgang blockiert, Paletten schwer. Richtig?","خروجی اضطراری بسته و پالت‌ها سنگین‌اند؛ درست چیست؟","Nicht allein heben: sichern, melden, Alternative zeigen","تنها بلند نکن: ایمن کن، گزارش بده، راه جایگزین نشان بده","Ausgang aufgeben","خروجی را رها کن","Allein alles tragen","همه را تنها حمل کن","Eigenschutz + Eskalation.","خودت را به خطر نینداز؛ ایمن‌سازی، گزارش و راه جایگزین."],
["Kinder §19 StGB","Kind, 11 Jahre, nimmt Süßigkeiten. § 127 Festnahme?","کودک ۱۱ ساله شکلات برمی‌دارد؛ بازداشت طبق ۱۲۷؟","Nein, unter 14 schuldunfähig (§ 19 StGB)","نه، زیر ۱۴ سال مسئولیت کیفری ندارد","Ja, wie Erwachsene","بله، مثل بزرگسال","24 Stunden festhalten","۲۴ ساعت نگه دار","Unter 14 = kein Strafverfahren.","کودک زیر ۱۴ سال مسئولیت کیفری ندارد."]];

/* ---------- UI ---------- */
const KEY="ihk-nard-v1";
let T={xp:0,wins:0,rounds:0};
try{Object.assign(T,JSON.parse(localStorage.getItem(KEY)||"{}"));}catch(e){}
const saveT=()=>{try{localStorage.setItem(KEY,JSON.stringify(T));}catch(e){}};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const wrap=()=>document.getElementById("gameWrap");
const GF=()=>window.GameFeedback;
const fb=(ok,fa,milestone,item,opts)=>{const g=GF();if(g)g.record("nard",ok,fa,{milestone:!!milestone,item,...(opts||{})});};
const fbHtml=()=>{const g=GF();return g?g.score("nard")+g.banner("nard"):"";};

const reduced=()=>window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const delay=ms=>new Promise(r=>setTimeout(r,reduced()?Math.min(ms,120):ms));
let G=null,qCursor={},gameSeq=0,watchdogTimer=null;
function audio(){return window.ArcadeAudio||null;}
function soundBar(){
 const a=audio();if(!a)return"";
 return `<span class="nd-sound"><button class="nd-mini" onclick="nardMute()" aria-label="صدا">${a.muted?"🔇":"🔊"}</button>
 <button class="nd-mini ${a.music&&!a.muted?"on":""}" onclick="nardMusic()" aria-label="موسیقی">🎵</button>
 <button class="nd-mini" onclick="nardVolume()" aria-label="بلندی صدا">${Math.round(a.volume*100)}٪</button></span>`;
}
window.nardMute=function(){const a=audio();if(a){a.unlock();a.setMuted(!a.muted);}render();};
window.nardMusic=function(){const a=audio();if(a){a.unlock();a.setMusic(!a.music);}render();};
window.nardVolume=function(){const a=audio();if(!a)return;a.unlock();
 const steps=[.35,.7,1];const i=steps.findIndex(v=>Math.abs(v-a.volume)<.01);
 a.setVolume(steps[(i+1)%steps.length]);render();};
function head(compact){
 if(compact)return `<div class="nd-head nd-head-compact" dir="rtl"><h2>🎲 IHK NARD · تخته‌نرد</h2><span>⭐ ${T.xp} XP ${soundBar()}</span></div>`;
 return `<div class="nd-head" dir="rtl"><h2>🎲 IHK NARD · تخته‌نرد امنیتی</h2>
 <p dir="ltr"><b>Das Einsatz-Brettspiel</b> · Weiß = Sicherheitsaktionen · Schwarz = Risiken</p>
 <p>⭐ Wissens-XP تو: <b>${T.xp}</b> · دورها: ${T.rounds} · بردها: ${T.wins} ${soundBar()}</p></div>`;
}
function arcadeChoice(){
 gameSeq++;stopWatchdog();G=null;if(typeof openGame==="function")openGame();
 wrap().innerHTML=head()+`<div class="nd-msg" dir="rtl"><b>Arcade را انتخاب کن:</b>
 دو بازی ایرانی، هر دو با سؤال‌های IHK و بدون تایمر.</div>
 <div class="nd-actions">
 <button class="nd-btn gold" onclick="openHokm()">🂡 IHK HOKM<br><small>حکم ایرانی · سریع ۷ / کلاسیک ۱۳</small></button>
 <button class="nd-btn" onclick="nardHome()">🎲 IHK NARD<br><small>تخته‌نرد ۱۲ خانه · ۷ مهره سفید در برابر ۷ مهره سیاه</small></button></div>
 <p dir="rtl">صدا و موسیقی ایرانی (سنتور/دف ساخته‌شده با WebAudio، بدون فایل خارجی) فقط بعد از لمس تو شروع می‌شود و با دکمه‌های بالا خاموش/کم‌وزیاد می‌شود.</p>`;
}
window.openArcadeChoice=arcadeChoice;
function home(){
 gameSeq++;stopWatchdog();G=null;if(typeof openGame==="function"&&!wrap())openGame();
 wrap().innerHTML=head()+`
 <div class="nd-msg" dir="rtl"><b>قانون ساده:</b> تو مهره‌های <b>سفید</b> (اقدام‌های امنیتی) هستی و از خانه ۱ به ۱۲ می‌روی و خارج می‌کنی؛ ربات مهره‌های <b>سیاه</b> (خطرها) را برعکس می‌برد. هر خانه یک حوزه IHK است: رفتار، حقوق، WiSo، طرح امنیتی، گفت‌وگو با مشتری.
 <br>🎲 دو تاس در <b>کاسه</b> تکان می‌خورند و روی تخته می‌ریزند. جفت (دو تاس برابر) = <b>۴ حرکت</b> + یک <b>توکن راهنمای رایگان</b>.
 <br>روی خانه‌ای با ۲ مهره سیاه یا بیشتر نمی‌توانی بنشینی. اگر تک‌مهره سیاه را بزنی، به <b>Bar</b> می‌رود و اول باید از Bar وارد شود. خارج‌کردن (Bear-off) فقط وقتی همه مهره‌هایت در خانه‌های ۷ تا ۱۲ باشند.
 <br>📚 هر حرکت یک سؤال دارد: درست = حرکت انجام می‌شود (+۱۰ XP، با راهنما +۵)، اشتباه = فقط همان حرکت لغو می‌شود، بدون جریمه و با توضیح فارسی. حرکتِ زدن، چالش حقوقی/پاراگرافی دارد (+۱۵ XP). برنده کسی است که هر ۷ مهره را خارج کند (+۲۰ XP).</div>
 <div class="nd-actions"><button class="nd-btn gold" onclick="nardStart()">🎲 شروع بازی نرد</button>
 <button class="nd-btn ghost" onclick="openArcadeChoice()">🂡 انتخاب Arcade: حکم یا نرد</button></div>
 <p dir="rtl">سؤال‌ها روی جرم‌ها و پاراگراف‌ها تمرکز دارند: StGB، BGB، ‏§127 StPO، ‏GewO/BewachV؛ آلمانی ساده + فارسی، بدون تایمر. محتوای آموزشی NEEDS_REVIEW است، نه رسمی IHK.</p>`;
}
window.nardHome=home;
window.openNard=function(){if(typeof openGame==="function")openGame();home();};
window.nardStart=function(){
 if(GF())GF().resetSession("nard");
 const a=audio();if(a){a.unlock();a.startMusic();}
 const seq=++gameSeq;
 G={seq,b:initialBoard(),turn:"w",dice:[],rolled:[],phase:"roll",selected:null,
  pending:null,hintUsed:false,freeHints:0,xp:0,botXp:0,msg:"نوبت توست؛ تاس‌ها را در کاسه تکان بده و بریز.",
  explain:"",rolling:null,lastRoll:null,botRunning:false,progressAt:Date.now(),recoveries:0};
 startWatchdog(seq);render();
};
function pips(n){
 const map={1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]};
 return `<span class="nd-die" aria-label="${n}">${Array.from({length:9},(_,i)=>
  `<i class="${map[n].includes(i)?"on":""}"></i>`).join("")}</span>`;
}
function bowlHtml(){
 if(G.phase==="rolling"&&G.rolling){
  const faces=G.rolling.faces;
  return `<div class="nd-bowl-zone ${G.rolling.stage}" aria-live="polite">
   <div class="nd-bowl"><span class="nd-bowl-dice">${pips(faces[0])}${pips(faces[1])}</span></div>
   <p dir="rtl">${G.rolling.stage==="shake"?"کاسه تکان می‌خورد… 🎲":"کاسه کج شد؛ تاس‌ها روی تخته می‌ریزند…"}</p></div>`;
 }
 if(G.rolled.length)
  return `<div class="nd-bowl-zone settled"><div class="nd-board-dice">${pips(G.rolled[0])}${pips(G.rolled[1])}</div>
  <p dir="rtl">تاس: <b dir="ltr">${G.rolled[0]} + ${G.rolled[1]}</b>${G.rolled[0]===G.rolled[1]?" · جفت! ۴ حرکت + توکن راهنمای رایگان 🎁":""}
  · حرکت‌های مانده: <b dir="ltr">${G.dice.join(" · ")||"—"}</b></p></div>`;
 return `<div class="nd-bowl-zone"><div class="nd-bowl idle"><span class="nd-bowl-dice">${pips(3)}${pips(5)}</span></div>
 <p dir="rtl">کاسه آماده است.</p></div>`;
}
function checkerStack(v){
 if(!v)return"";
 const cls=v>0?"white":"black",n=Math.abs(v);
 const shown=Math.min(n,4);
 return `<span class="nd-stack ${cls}">${Array.from({length:shown},()=>'<i class="nd-checker"></i>').join("")}
 ${n>4?`<b class="nd-count">${n}</b>`:""}</span>`;
}
function pointHtml(i,top){
 const v=G.b.points[i],dom=DOMAINS[POINT_DOMAIN[i]];
 const moves=G.phase==="move"&&G.turn==="w"?legalMoves(G.b,"w",G.dice):[];
 const selectable=moves.some(m=>m.from===i);
 const target=G.selected!==null&&moves.some(m=>m.from===G.selected&&m.to===i);
 const cls=["nd-point",top?"top":"bottom",(i%2)?"gold":"emerald",
  selectable?"selectable":"",target?"target":"",G.selected===i?"selected":""].join(" ");
 return `<button class="${cls}" data-point="${i+1}" data-domain="${dom.id}" onclick="nardPoint(${i})" aria-label="خانه ${i+1} ${esc(dom.de)}" title="${esc(dom.de)}">
  <span class="nd-tri"></span>${checkerStack(v)}
  <span class="nd-pt-label"><b>${i+1}</b><small dir="ltr">${esc(dom.short||dom.de)}</small></span></button>`;
}
function boardHtml(){
 const top=[0,1,2,3,4,5],bottom=[11,10,9,8,7,6];
 const moves=G.phase==="move"&&G.turn==="w"?legalMoves(G.b,"w",G.dice):[];
 const barSel=moves.some(m=>m.from===-1);
 const offTarget=G.selected!==null&&moves.some(m=>m.from===G.selected&&m.to==="off");
 return `<div class="nd-board" dir="ltr">
  <div class="nd-row">${top.map(i=>pointHtml(i,true)).join("")}</div>
  <div class="nd-bar">
   <button class="nd-bar-btn ${barSel?"selectable":""} ${G.selected===-1?"selected":""}" onclick="nardPoint(-1)">
    Bar ⚪ ${G.b.barW}${G.b.barW?" · اول وارد شو":""}</button>
   <span class="nd-bar-mid">⚪ ${G.b.offW}/7 خارج · ⚫ ${G.b.offB}/7 خارج</span>
   <span class="nd-bar-btn black">Bar ⚫ ${G.b.barB}</span>
  </div>
  <div class="nd-row">${bottom.map(i=>pointHtml(i,false)).join("")}</div>
  <button class="nd-off ${offTarget?"target":""}" onclick="nardOff()" dir="rtl">
   🏁 Bear-off · خارج‌کردن مهره سفید (${G.b.offW}/7)${offTarget?" ← اینجا بزن":""}</button>
 </div>`;
}
function scoreHtml(){
 const participants=window.Participants?window.Participants.html({
  user:{xp:G.xp,tricks:G.b.offW,active:G.turn==="w"},
  sara:{xp:G.botXp||0,tricks:G.b.offB,active:G.turn==="b"},
  murat:{},lena:{}}):"";
 return participants+`<div class="nd-score" dir="rtl">
 <span>⚪ تو · اقدام امنیتی<b>${G.b.offW}/7 خارج</b>Bar: ${G.b.barW}</span>
 <span>⭐ دانش این دور<b>${G.xp} XP</b>توکن راهنمای رایگان: ${G.freeHints} 🎁</span>
 <span>⚫ Sara · خطرها<b>${G.b.offB}/7 خارج</b>Bar: ${G.b.barB} · دانش Sara ${G.botXp||0} XP</span></div>`;
}
function questionHtml(){
 if(!G.pending)return"";
 const q=G.pending.q;
 return `<div class="nd-q" dir="rtl">
 <div class="nd-q-head" dir="ltr"><b>${G.pending.move.hit?"⚔️ Recht · Legal/Trap Challenge":"📚 Modul: "+esc(q.domainDe)}</b><span dir="rtl">${esc(q.domainFa)}${q.pointLabel?" · "+esc(q.pointLabel):""}</span>
 <span>${esc(q.term)} · +${G.hintUsed&&!G.pending.freeHint?5:10} XP</span></div>
 <p class="de" dir="ltr">${esc(q.qDe)}
 <button class="nd-mini" onclick="nardSpeak()" aria-label="تلفظ آلمانی">🔊</button></p>
 <p class="fa">${esc(q.qFa)}</p>
 ${G.hintUsed?`<p class="nd-hint">💡 راهنما: ${esc(q.hintFa)}${G.pending.freeHint?" (توکن رایگان؛ XP کامل می‌ماند)":""}</p>`:""}
 <div class="nd-opts">${q.options.map((o,i)=>`<button class="nd-opt" onclick="nardAnswer(${i})">
  <span dir="ltr">${esc(o.de)}</span><small>${esc(o.fa)}</small></button>`).join("")}</div>
 <p class="fa">بدون تایمر؛ اشتباه جریمه ندارد، فقط همین حرکت لغو می‌شود و تاس آن حرکت مصرف می‌شود.</p></div>`;
}
function render(){
 if(!G){home();return;}
 G.progressAt=Date.now();
 let h=head(true)+scoreHtml()+fbHtml()+boardHtml()+bowlHtml();
 if(G.msg)h+=`<div class="nd-msg" dir="rtl">${esc(G.msg)}</div>`;
 if(G.explain)h+=`<div class="nd-msg nd-explain" dir="rtl">📖 ${G.explain}</div>`;
 h+=questionHtml();
 const canRoll=G.phase==="roll"&&G.turn==="w";
 const canHint=G.phase==="question"&&!G.hintUsed;
 h+=`<div class="nd-bottombar">
 <button class="nd-btn tipp" ${canHint?"":"disabled"} onclick="nardHint()">💡 Tipp<small>راهنمایی${G.freeHints?" · توکن رایگان داری 🎁":""}</small></button>
 <button class="nd-btn ghost" onclick="nardHome()">🎲 منو</button>
 ${G.phase==="done"
  ?`<button class="nd-btn gold" onclick="nardStart()">دور بعدی 🎲</button>`
  :`<button class="nd-btn gold" ${canRoll?"":"disabled"} onclick="nardRoll()">🎲 کاسه را تکان بده<small>${canRoll?"تاس بریز":G.turn==="b"?"نوبت ربات":"مهره را حرکت بده"}</small></button>`}
 </div>`;
 wrap().innerHTML=h;
 const o=document.getElementById("gameOverlay");
 if(o&&(G.phase==="question"))o.scrollTop=o.scrollHeight;
}
function pickQuestion(move){
 let raw,domainDe,domainFa,domainId,pointLabel;
 if(move.hit){
  /* Hit challenge is always and only Recht, whatever point was landed on. */
  const i=(qCursor.trap=(qCursor.trap||0)+1)%TRAP.length;
  raw=TRAP[i];domainDe="Recht";domainFa="حقوق و پاراگراف‌ها";domainId="recht";
  pointLabel=move.to==="off"?"Bear-off":"خانه "+(move.to+1);
 }else{
  /* Strict module rule: question bank = landed point's domain only.
     Bear-off has no landed point, so its home/source point domain is used. */
  const point=move.to==="off"?move.from:move.to;
  const dom=DOMAINS[POINT_DOMAIN[point]];
  const bank=Q[dom.id];const i=(qCursor[dom.id]=(qCursor[dom.id]||0)+1)%bank.length;
  raw=bank[i];domainDe=dom.de;domainFa=dom.fa;domainId=dom.id;
  pointLabel=move.to==="off"?"Bear-off از خانه "+(point+1):"خانه "+(point+1);
 }
 const opts=[{de:raw[3],fa:raw[4],ok:true},{de:raw[5],fa:raw[6],ok:false},
  {de:raw[7],fa:raw[8],ok:false}];
 for(let i=opts.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));
  [opts[i],opts[j]]=[opts[j],opts[i]];}
 return {term:raw[0],qDe:raw[1],qFa:raw[2],options:opts,hintFa:raw[9],
  explainFa:raw[10],correctDe:raw[3],domainDe,domainFa,domainId,pointLabel};
}
async function animateRoll(player,seq){
 seq=seq||G.seq;
 const rolled=rollDice();
 const a=audio();const total=reduced()?250:1500;
 G.phase="rolling";G.rolling={stage:"shake",faces:[1+Math.floor(Math.random()*6),1+Math.floor(Math.random()*6)]};
 render();
 try{
  if(a){a.unlock();a.diceRattle(total);}
  if(navigator.vibrate&&!reduced())navigator.vibrate([40,60,40,60,80]);
  const shakeMs=total*.58,t0=Date.now();
  while(Date.now()-t0<shakeMs){
   if(!G||G.seq!==seq)return rolled;
   G.rolling.faces=[1+Math.floor(Math.random()*6),1+Math.floor(Math.random()*6)];
   render();await delay(110);
  }
  if(!G||G.seq!==seq)return rolled;
  G.rolling.stage="pour";render();
  const t1=Date.now();
  while(Date.now()-t1<total-shakeMs){
   if(!G||G.seq!==seq)return rolled;
   G.rolling.faces=[1+Math.floor(Math.random()*6),1+Math.floor(Math.random()*6)];
   render();await delay(130);
  }
 }catch(e){/* animation/audio failure must never block the turn */}
 if(!G||G.seq!==seq)return rolled;
 G.rolling=null;G.rolled=rolled;G.dice=diceMoves(rolled);
 G.phase=player==="w"?"move":"ai";
 if(rolled[0]===rolled[1]&&player==="w")G.freeHints++;
 render();
 return rolled;
}
window.nardRoll=async function(){
 if(!G||G.phase!=="roll"||G.turn!=="w")return;
 const seq=G.seq;G.explain="";const rolled=await animateRoll("w",seq);
 if(!G||G.seq!==seq)return;
 const moves=legalMoves(G.b,"w",G.dice);
 if(!moves.length){G.msg=`تاس ${rolled.join("+")} آمد ولی حرکت قانونی نداری؛ نوبت ربات است.`;
  G.phase="ai";render();await delay(900);if(!G||G.seq!==seq)return;return aiTurn(seq);}
 G.phase="move";G.selected=null;
 G.msg=(G.b.barW?"مهره‌ات در Bar است؛ اول باید واردش کنی. ":"")+
  "یک مهره سفید روشن را بزن، بعد خانه مقصد روشن را انتخاب کن.";
 render();
};
window.nardPoint=function(i){
 if(!G||G.phase!=="move"||G.turn!=="w")return;
 const moves=legalMoves(G.b,"w",G.dice);
 if(G.selected!==null){
  const m=moves.find(x=>x.from===G.selected&&x.to===i);
  if(m)return startQuestion(m);
 }
 if(moves.some(m=>m.from===i)){G.selected=i;
  G.msg="مقصد روشن را بزن"+(moves.some(m=>m.from===i&&m.to==="off")?" یا دکمه Bear-off را.":".");
  render();return;}
 G.msg=G.b.barW?"اول مهره Bar را وارد کن.":"این مهره با تاس‌های مانده حرکت قانونی ندارد.";
 render();
};
window.nardOff=function(){
 if(!G||G.phase!=="move"||G.selected===null)return;
 const m=legalMoves(G.b,"w",G.dice).find(x=>x.from===G.selected&&x.to==="off");
 if(m)startQuestion(m);
};
function startQuestion(move){
 G.pending={move,q:pickQuestion(move),freeHint:false};
 G.hintUsed=false;G.phase="question";
 G.msg=move.hit?"تک‌مهره سیاه را می‌زنی! چالش حقوقی/پاراگرافی را جواب بده تا به Bar برود."
  :"برای تأیید این حرکت، سؤال را جواب بده.";
 render();
}
window.nardHint=function(){
 if(!G||G.phase!=="question"||G.hintUsed)return;
 G.hintUsed=true;
 if(G.freeHints>0){G.freeHints--;G.pending.freeHint=true;}
 render();
};
window.nardSpeak=function(){
 if(!G||!G.pending||!("speechSynthesis" in window))return;
 const u=new SpeechSynthesisUtterance(G.pending.q.term+". "+G.pending.q.qDe);
 u.lang="de-DE";u.rate=.88;speechSynthesis.cancel();speechSynthesis.speak(u);
};
function spendDie(die){const i=G.dice.indexOf(die);if(i>=0)G.dice.splice(i,1);}
window.nardAnswer=async function(idx){
 if(!G||G.phase!=="question")return;
 const seq=G.seq;G.phase="answering";
 const {move,q,freeHint}=G.pending;const ok=q.options[idx].ok;
 spendDie(move.die);G.pending=null;G.selected=null;
 if(ok){
  const xp=(G.hintUsed&&!freeHint?5:10);
  G.b=applyMove(G.b,"w",move);G.xp+=xp;T.xp+=xp;saveT();
  G.explain=`✅ درست! +${xp} XP. <b dir="ltr">${esc(q.correctDe)}</b><br>${esc(q.explainFa)}`;
  G.msg=move.hit?"زیدی! مهره سیاه به Bar رفت. ⚔️":
   move.to==="off"?"مهره خارج شد! 🏁":"حرکت انجام شد.";
  fb(true,q.explainFa,false,{term:q.term,de:q.qDe,fa:q.qFa,correctDe:q.correctDe,explainFa:q.explainFa,domainId:q.domainId},{hint:!!(G.hintUsed&&!freeHint),domainId:q.domainId});
 }else{
  G.explain=`❌ اشتباه، جریمه نیست؛ فقط همین حرکت لغو شد. پاسخ درست: <b dir="ltr">${esc(q.correctDe)}</b><br>${esc(q.explainFa)}`;
  G.msg="مهره سر جایش ماند؛ با تاس‌های مانده ادامه بده.";
  fb(false,q.explainFa,false,{term:q.term,de:q.qDe,fa:q.qFa,correctDe:q.correctDe,explainFa:q.explainFa,domainId:q.domainId},{domainId:q.domainId});
 }
 if(winner(G.b)==="w")return finish("w");
 if(!G.dice.length||!legalMoves(G.b,"w",G.dice).length){
  if(G.dice.length)G.msg+=" حرکت قانونی دیگری نداری؛ نوبت ربات است.";
  G.phase="ai";render();await delay(1000);
  if(!G||G.seq!==seq)return;return aiTurn(seq);
 }
 G.phase="move";render();
};
function aiChoose(moves){
 const score=m=>(m.hit?100:0)+(m.to==="off"?60:0)+
  (m.to!=="off"&&G.b.points[m.to]===-1?40:0)+
  (m.from===-1?50:0)+Math.random()*8;
 return moves.slice().sort((a,b)=>score(b)-score(a))[0];
}
async function aiTurn(seq){
 seq=seq||(G&&G.seq);
 if(!G||G.seq!==seq||winner(G.b)||G.botRunning)return;
 G.botRunning=true;
 try{
  G.turn="b";G.selected=null;G.phase="ai";
  G.msg="نوبت ربات است؛ کاسه را تکان می‌دهد…";render();
  await delay(450);if(!G||G.seq!==seq)return;
  const rolled=await animateRoll("b",seq);
  if(!G||G.seq!==seq)return;
  G.phase="ai";
  G.msg=`ربات تاس ${rolled.join("+")} آورد${rolled[0]===rolled[1]?" (جفت، ۴ حرکت)":""}.`;
  render();await delay(650);if(!G||G.seq!==seq)return;
  let guard=0;
  while(G.dice.length&&guard++<8){
   const moves=legalMoves(G.b,"b",G.dice);
   if(!moves.length){G.msg="ربات حرکت قانونی ندارد.";G.dice=[];break;}
   const m=aiChoose(moves);spendDie(m.die);
   const correct=Math.random()<(m.hit?.62:.78);
   if(correct){G.botXp=(G.botXp||0)+10;G.b=applyMove(G.b,"b",m);
    G.msg=m.hit?"ربات مهره سفیدت را زد و به Bar فرستاد! ⚔️":
     m.to==="off"?"ربات یک مهره خارج کرد.":"ربات حرکت کرد.";}
   else G.msg="ربات سؤال را اشتباه جواب داد؛ حرکتش لغو شد. 🎉";
   render();await delay(800);if(!G||G.seq!==seq)return;
   if(winner(G.b)==="b"){finish("b");return;}
  }
  G.turn="w";G.dice=[];G.rolled=[];G.phase="roll";
  G.msg="نوبت توست؛ کاسه را تکان بده و تاس بریز. 🎲";render();
 }catch(e){
  /* Watchdog/recovery: never leave the bowl or bot turn stuck. */
  if(G&&G.seq===seq&&!winner(G.b)){
   G.rolling=null;G.dice=[];G.rolled=[];G.turn="w";G.phase="roll";
   G.msg="نوبت ربات تمام شد؛ نوبت توست، کاسه را تکان بده. 🎲";render();
  }
 }finally{
  if(G&&G.seq===seq)G.botRunning=false;
 }
}
/* Watchdog: if a timer/animation was throttled or interrupted (tab switch,
   audio error, double tap), force the bot turn to completion. */
function startWatchdog(seq){
 stopWatchdog();
 watchdogTimer=setInterval(()=>{
  if(!G||G.seq!==seq){stopWatchdog();return;}
  const stuck=(G.phase==="ai"||G.phase==="rolling")&&G.turn==="b"&&
   Date.now()-(G.progressAt||0)>7000;
  if(!stuck)return;
  G.recoveries=(G.recoveries||0)+1;
  /* Invalidate any hung bot/animation async loop so it cannot mutate
     the recovered state later, then watchdog the new sequence. */
  const newSeq=++gameSeq;G.seq=newSeq;G.botRunning=false;startWatchdog(newSeq);seq=newSeq;
  G.rolling=null;
  if(!G.rolled.length){aiTurn(seq);return;}
  let guard=0;
  while(G.dice.length&&guard++<8){
   const moves=legalMoves(G.b,"b",G.dice);
   if(!moves.length){G.dice=[];break;}
   const m=aiChoose(moves);spendDie(m.die);
   if(Math.random()<.78)G.b=applyMove(G.b,"b",m);
  }
  if(winner(G.b)==="b"){finish("b");return;}
  G.turn="w";G.dice=[];G.rolled=[];G.phase="roll";
  G.msg="نوبت ربات تمام شد؛ نوبت توست، کاسه را تکان بده. 🎲";render();
 },1000);
}
function stopWatchdog(){if(watchdogTimer){clearInterval(watchdogTimer);watchdogTimer=null;}}
function finish(w){
 stopWatchdog();G.phase="done";T.rounds++;
 if(w==="w"){T.wins++;G.xp+=20;T.xp+=20;
  G.msg="🏆 بردی! هر ۷ مهره سفید خارج شد؛ +۲۰ XP جایزه برد.";
  fb(true,"هر ۷ مهره سفید خارج شد؛ برنده نرد تویی.",true);
  const a=audio();if(a)a.winJingle();
  if(navigator.vibrate&&!reduced())navigator.vibrate([80,60,120]);
 }else{G.msg="ربات هر ۷ مهره سیاه را خارج کرد. دور بعدی را امتحان کن؛ دانشی که گرفتی ماند. 💪";
  fb(false,"ربات برنده شد؛ دانشی که گرفتی ماند، دور بعدی را امتحان کن.");}
 saveT();render();
}
window.__nardTest={LOGIC,Q,TRAP,pickQuestion,get G(){return G;},
 set G(v){G=v;},aiTurn,animateRoll,startWatchdog,stopWatchdog};
})();
