"use strict";
/* Prüfungsfallen v85 — educational taxonomy, NOT official IHK classification.
   Multi-span tap: learner taps suspected trap spans, then why + legal conditions
   + counterfactual. Separate scores: trap detection / legal reasoning / operator.
   Absolute words prompt review, never auto-wrong. Operator scoring from rubric. */
(function(){
const esc=s=>String(s==null?"":s).replace(/[&<>\"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const TRAPS=[
{id:"t242-127",cat:"RECHTSFALLE",title:"§242 Diebstahl ≠ §127 Festnahme",
 text:"Der Täter stiehlt ein Handy und flieht. Die Sicherheitskraft hält ihn fest und ruft die Polizei.",
 spans:[{t:"stiehlt ein Handy",trap:true,why:"§242: fremde bewegliche Sache + Wegnahme + Zueignungsabsicht."},
        {t:"flieht",trap:true,why:"Fluchtgefahr ist eine §127-Bedingung, kein Diebstahlselement."},
        {t:"ruft die Polizei",trap:false,why:"Richtig: unverzüglich Polizei, keine Bestrafung."}],
 legalDe:"§242 prüft die Tat, §127 Abs. 1 StPO nur die vorläufige Festnahme: frische Tat + Identität unbekannt oder Fluchtgefahr + sofort Polizei.",
 legalFa:"§242 خود جرم را بررسی می‌کند؛ §127 فقط بازداشت موقت با شرایط خودش است. این دو را قاطی نکن.",
 counterDe:"Wäre die Identität bekannt und keine Fluchtgefahr, wäre §127 nicht erfüllt — der Diebstahl bliebe trotzdem §242.",
 counterFa:"اگر هویت معلوم و خطر فرار نبود، §127 کامل نمی‌شد ولی سرقت همچنان §242 بود.",confidence:.9},
{id:"t32-insult",cat:"RECHTSFALLE",title:"§32 Notwehr: Beleidigung ≠ Angriff",
 text:"Ein Besucher beleidigt die Sicherheitskraft laut. Diese schlägt ihn und beruft sich auf Notwehr.",
 spans:[{t:"beleidigt",trap:true,why:"Beleidigung kann §185 sein, ist aber kein gegenwärtiger körperlicher Angriff."},
        {t:"schlägt ihn",trap:true,why:"Schlag gegen Worte ist nicht erforderlich/verhältnismäßig."},
        {t:"Notwehr",trap:true,why:"§32 braucht gegenwärtigen rechtswidrigen Angriff."}],
 legalDe:"Notwehr §32 setzt einen gegenwärtigen rechtswidrigen Angriff voraus. Worte allein rechtfertigen keine Gewalt; deeskalieren, Abstand, ggf. Anzeige wegen §185.",
 legalFa:"دفاع مشروع حمله فعلی غیرقانونی می‌خواهد؛ توهین به‌تنهایی مجوز زدن نیست.",
 counterDe:"Würde er mit der Faust zuschlagen, wäre Abwehr des Angriffs als Notwehr zu prüfen.",
 counterFa:"اگر مشت می‌زد، دفاع در برابر حمله بررسی می‌شد.",confidence:.92},
{id:"t-hausrecht",cat:"ROLLENFALLE",title:"Hausrecht: Besitzdiener, keine Hoheitsrechte",
 text:"Die Sicherheitskraft sagt: „Ich habe Hausrecht wie die Polizei und durchsuche jetzt Ihre Tasche.“",
 spans:[{t:"wie die Polizei",trap:true,why:"Private haben keine Hoheitsrechte."},
        {t:"durchsuche jetzt Ihre Tasche",trap:true,why:"Durchsuchung nur mit Einwilligung oder durch Polizei."},
        {t:"Hausrecht",trap:false,why:"Hausrecht übt der Besitzdiener für den Inhaber aus: Zutritt verweigern ist möglich."}],
 legalDe:"Der Besitzdiener handelt im Auftrag des Inhabers. Zutrittsverweigerung ja, Zwangsdurchsuchung nein.",
 legalFa:"تو نماینده صاحب مکان هستی؛ منع ورود بله، بازرسی اجباری نه.",
 counterDe:"Mit freiwilliger Einwilligung wäre die Taschenkontrolle als Zutrittsbedingung zulässig.",
 counterFa:"با رضایت داوطلبانه، کنترل کیف به‌عنوان شرط ورود مجاز بود.",confidence:.9},
{id:"t239",cat:"UNSICHERHEITS_FALLE",title:"§239 Freiheitsberaubung nicht automatisch",
 text:"Die Sicherheitskraft hält einen fliehenden Dieb kurz fest, bis die Polizei eintrifft. Ein Kollege sagt: „Das ist immer Freiheitsberaubung.“",
 spans:[{t:"kurz fest",trap:true,why:"Kurze rechtmäßige Festnahme nach §127 ist gerechtfertigt."},
        {t:"immer",trap:true,why:"Absolutwort: prüfen, nicht automatisch falsch/richtig."},
        {t:"Freiheitsberaubung",trap:true,why:"§239 hängt von Rechtswidrigkeit, Dauer und Intensität ab."}],
 legalDe:"§239 ist nicht automatisch erfüllt. Rechtmäßige vorläufige Festnahme ist ein Rechtfertigungsgrund; langes Einsperren ohne Grundlage wäre anders zu bewerten.",
 legalFa:"§239 خودکار نیست؛ بازداشت کوتاه قانونی توجیه دارد، حبس طولانی بی‌دلیل نه.",
 counterDe:"Würde er stundenlang in einem Raum eingesperrt, wäre §239 ernsthaft zu prüfen.",
 counterFa:"اگر ساعت‌ها در اتاق حبس می‌شد، §239 جدی بررسی می‌شد.",confidence:.85},
{id:"t-operator",cat:"OPERATOR_FALLE",title:"Operator: Erläutern braucht Fallbezug",
 text:"Aufgabe: Erläutern Sie Frustration und Aggression anhand des Fallbeispiels. Antwort: Frustration ist ein Gefühl. Aggression ist ein Verhalten.",
 spans:[{t:"Erläutern",trap:true,why:"Erläutern = erklären + am Fall zeigen."},
        {t:"anhand des Fallbeispiels",trap:true,why:"Ohne Fallbezug fehlen Rubrikpunkte — Höhe aus der Rubrik, nicht fix."},
        {t:"Gefühl",trap:false,why:"Definition richtig, aber unvollständig."}],
 legalDe:"Die Punktzahl für fehlenden Fallbezug ergibt sich aus der Rubrik der Aufgabe, nicht aus einer festen Regel.",
 legalFa:"نمره مثال از روبریک همان سؤال می‌آید، نه عدد ثابت.",
 counterDe:"Mit einem Satz zum Konzertfall wäre der Operator erfüllt.",
 counterFa:"با یک جمله درباره پرونده کنسرت، فعل سؤال کامل می‌شد.",confidence:.88},
{id:"t-absolute",cat:"ABSOLUTWORT_FALLE",title:"Absolutwörter: prüfen, nicht automatisch falsch",
 text:"„Sicherheitskräfte dürfen niemals Gewalt anwenden und müssen immer die Polizei rufen.“",
 spans:[{t:"niemals",trap:true,why:"Absolutwort: Notwehr/Nothilfe kann Gewalt rechtfertigen — prüfen."},
        {t:"immer",trap:true,why:"Polizei rufen ist oft richtig, aber nicht in jeder Kleinigkeit Pflicht."},
        {t:"Gewalt",trap:false,why:"Gewalt ist nur unter engen Voraussetzungen zulässig."}],
 legalDe:"Absolute Aussagen sind ein Prüfsignal, kein automatischer Fehler. Entscheidend sind Voraussetzungen und Verhältnismäßigkeit.",
 legalFa:"کلمه‌های مطلق علامت بررسی‌اند، نه خطای خودکار.",
 counterDe:"„Nur bei gegenwärtigem Angriff und verhältnismäßig“ wäre präzise.",
 counterFa:"«فقط هنگام حمله فعلی و متناسب» دقیق بود.",confidence:.87},
{id:"twin-a",cat:"UNSICHERHEITS_FALLE",title:"Supermarkt A: Identität nicht annehmen",
 text:"Eine unbekannte Person steht lange am Regal. Die Sicherheitskraft denkt: Das ist sicher ein Dieb, ich halte ihn fest.",
 spans:[{t:"unbekannte Person",trap:true,why:"Identität und Tat sind unbekannt; nichts annehmen."},
        {t:"sicher ein Dieb",trap:true,why:"Verdacht ist kein Beweis; beobachten statt beschuldigen."},
        {t:"halte ihn fest",trap:true,why:"Ohne frische Tat keine §127-Festnahme."}],
 legalDe:"Beobachten, Verhalten dokumentieren, erst bei konkreten Tatsachen handeln. Identität wird nicht angenommen.",
 legalFa:"هویت و جرم را فرض نکن؛ مشاهده و ثبت کن.",
 counterDe:"Sähe man die Wegnahme einer Ware, läge eine frische Tat vor.",
 counterFa:"اگر برداشتن کالا دیده می‌شد، جرم تازه مطرح بود.",confidence:.9},
{id:"twin-b",cat:"RECHTSFALLE",title:"Supermarkt B: Verdacht vs. §127",
 text:"Nach beobachtetem Diebstahl flieht die Person, zeigt dann aber ihren Ausweis. Die Kraft sagt: Mit Ausweis ist §127 immer ausgeschlossen.",
 spans:[{t:"beobachtetem Diebstahl",trap:false,why:"Frische Tat als Situation getrennt prüfen."},
        {t:"flieht",trap:true,why:"Fluchtgefahr ist eigener Festnahmegrund."},
        {t:"immer ausgeschlossen",trap:true,why:"Ausweis beseitigt nur den Identitätsgrund, nicht Flucht/Situation."}],
 legalDe:"§127 getrennt prüfen: Situation (frische Tat), Gründe (Identität unbekannt ODER Fluchtgefahr), Verhältnismäßigkeit. Ausweis negiert nur den Identitätsgrund.",
 legalFa:"موقعیت، دلیل بازداشت و تناسب جدا بررسی می‌شوند؛ کارت شناسایی فقط دلیل هویت را حذف می‌کند، نه فرار را.",
 counterDe:"Ohne Flucht und mit bekannter Identität wäre §127 nicht erfüllt.",
 counterFa:"بدون فرار و با هویت معلوم، §127 کامل نمی‌شد.",confidence:.9},
];

const TRAP_FA={"t242-127": {"titleFa": "سرقت ماده ۲۴۲ با بازداشت ماده ۱۲۷ یکی نیست", "textFa": "مرتکب تلفن همراه می‌دزدد و فرار می‌کند. نگهبان او را نگه می‌دارد و پلیس را خبر می‌کند.", "whyFa": ["«تلفن می‌دزدد»: مال منقول دیگری، برداشتن و قصد تصاحب.", "«فرار می‌کند»: خطر فرار شرط بازداشت است، نه عنصر سرقت.", "«پلیس را خبر می‌کند»: درست؛ پلیس فوری، بدون مجازات شخصی."]}, "t32-insult": {"titleFa": "دفاع مشروع ماده ۳۲: توهین با حمله یکی نیست", "textFa": "بازدیدکننده با صدای بلند به نگهبان توهین می‌کند. نگهبان او را می‌زند و می‌گوید دفاع مشروع بود.", "whyFa": ["«توهین می‌کند»: ممکن است ماده ۱۸۵ باشد، اما حمله بدنی فعلی نیست.", "«او را می‌زند»: ضربه در برابر کلمات لازم و متناسب نیست.", "«دفاع مشروع»: حمله غیرقانونیِ در حال وقوع می‌خواهد."]}, "t-hausrecht": {"titleFa": "حق صاحب مکان: نماینده مالک، بدون اختیارات دولتی", "textFa": "نگهبان می‌گوید: «من مثل پلیس حق صاحب مکان دارم و حالا کیفتان را بازرسی می‌کنم.»", "whyFa": ["«مثل پلیس»: افراد خصوصی اختیارات حاکمیتی ندارند.", "«کیفتان را بازرسی می‌کنم»: فقط با رضایت یا توسط پلیس.", "«حق صاحب مکان»: نگهبان آن را برای صاحب محل اعمال می‌کند؛ منع ورود ممکن است."]}, "t239": {"titleFa": "سلب آزادی ماده ۲۳۹ خودکار نیست", "textFa": "نگهبان سارق در حال فرار را کوتاه نگه می‌دارد تا پلیس برسد. همکار می‌گوید: «این همیشه سلب آزادی است.»", "whyFa": ["«کوتاه نگه می‌دارد»: بازداشت قانونی کوتاه طبق ماده ۱۲۷ توجیه دارد.", "«همیشه»: کلمه مطلق؛ بررسی کن، خودکار درست یا غلط نیست.", "«سلب آزادی»: به غیرقانونی بودن، مدت و شدت بستگی دارد."]}, "t-operator": {"titleFa": "فعل سؤال: «توضیح بده» مثال پرونده می‌خواهد", "textFa": "تکلیف: ناکامی و پرخاشگری را با مثال پرونده توضیح بدهید. پاسخ: ناکامی یک احساس است. پرخاشگری یک رفتار است.", "whyFa": ["«توضیح بدهید»: یعنی توضیح + نشان دادن در پرونده.", "«با مثال پرونده»: بدون ارتباط با پرونده نمره روبریک کم می‌شود.", "«احساس»: تعریف درست است، اما ناقص است."]}, "t-absolute": {"titleFa": "کلمه‌های مطلق: بررسی کن، خودکار غلط نیست", "textFa": "«نیروهای امنیتی هرگز نباید خشونت به کار ببرند و همیشه باید پلیس را خبر کنند.»", "whyFa": ["«هرگز»: دفاع مشروع می‌تواند خشونت را توجیه کند؛ بررسی کن.", "«همیشه»: خبر کردن پلیس اغلب درست است، اما در هر موضوع کوچکی وظیفه نیست.", "«خشونت»: فقط با شرایط محدود مجاز است."]}, "twin-a": {"titleFa": "سوپرمارکت الف: هویت را فرض نکن", "textFa": "شخص ناشناسی مدت زیادی کنار قفسه ایستاده است. نگهبان فکر می‌کند: حتماً سارق است، نگهش می‌دارم.", "whyFa": ["«شخص ناشناس»: هویت و جرم معلوم نیست؛ چیزی فرض نکن.", "«حتماً سارق»: ظن مدرک نیست؛ مشاهده کن، متهم نکن.", "«نگهش می‌دارم»: بدون جرم مشهود، بازداشت ماده ۱۲۷ نیست."]}, "twin-b": {"titleFa": "سوپرمارکت ب: ظن در برابر ماده ۱۲۷", "textFa": "بعد از سرقتِ دیده‌شده شخص فرار می‌کند، اما بعد کارت شناسایی نشان می‌دهد. نگهبان می‌گوید: با کارت، ماده ۱۲۷ همیشه منتفی است.", "whyFa": ["«سرقت دیده‌شده»: وضعیت جرم مشهود را جدا بررسی کن.", "«فرار می‌کند»: خطر فرار دلیل مستقل بازداشت است.", "«همیشه منتفی»: کارت فقط دلیل هویت را حذف می‌کند، نه فرار و وضعیت را."]}};
TRAPS.forEach(t=>{const f=TRAP_FA[t.id];t.titleFa=f.titleFa;t.textFa=f.textFa;t.spans.forEach((sp,i)=>sp.whyFa=f.whyFa[i]);});
let V={trap:null,tapped:new Set(),checked:false};
const wrap=()=>document.getElementById("gameWrap");
const GF=()=>window.GameFeedback;
const fb=(ok,fa,milestone,item)=>{const g=GF();if(g)g.record("trap",ok,fa,{milestone:!!milestone,item});};
const fbHtml=()=>{const g=GF();return g?g.score("trap")+g.banner("trap"):"";};

function home(){V.trap=null;wrap().innerHTML=`<div class="mc-wrap"><div class="mc-head"><h2>🪤 IHKTrapAnalyzer v85</h2>`+fbHtml()+`
<p><span class="mc-local">طبقه‌بندی آموزشی ما — رسمی IHK نیست · Educational taxonomy, not official IHK</span></p>
<p>روی عبارت‌های مشکوک بزن، بعد چرا، شرایط قانونی و حالت خلاف واقع را ببین. نمره‌ها جدا: تشخیص دام / استدلال حقوقی / فعل سؤال.</p></div>`+
TRAPS.map(t=>`<button class="mc-q" onclick="trapOpen('${t.id}')"><b dir="ltr">${esc(t.title)}</b><small class="fa-under" dir="rtl" lang="fa">${esc(t.titleFa)}</small><br><small>${esc(t.cat)} · NEEDS_LEGAL_REVIEW · اطمینان ${Math.round(t.confidence*100)}٪</small></button>`).join("")+"</div>";}
window.trapOpen=id=>{V={trap:TRAPS.find(t=>t.id===id),tapped:new Set(),checked:false};render();};
function render(){const t=V.trap;let text=esc(t.text);
 t.spans.forEach((s,i)=>{text=text.replace(esc(s.t),`<button type="button" class="mc-word" style="${V.tapped.has(i)?"background:#c9a227;color:#111":""}" onclick="trapTap(${i})">${esc(s.t)}</button>`);});
 let result="";
 if(V.checked){const tp=t.spans.filter((s,i)=>s.trap&&V.tapped.has(i)).length;
  const fp=t.spans.filter((s,i)=>!s.trap&&V.tapped.has(i)).length;
  const traps=t.spans.filter(s=>s.trap).length;
  const detect=Math.max(0,Math.round((tp-fp)/traps*100));
  result=`<div class="mc-score"><div>تشخیص دام<b>${detect}%</b></div><div>استدلال حقوقی<b>${tp}/${traps}</b></div><div>فعل/روش<b>${t.cat==="OPERATOR_FALLE"?(tp?"بررسی شد":"جا افتاد"):"—"}</b></div></div>`+
  t.spans.map(s=>`<div class="mc-crit">${s.trap?"🪤":"✅"} <b dir="ltr">${esc(s.t)}</b><br><span dir="ltr">${esc(s.why)}</span><small class="fa-under" dir="rtl" lang="fa">${esc(s.whyFa)}</small></div>`).join("")+
  `<h3>شرایط قانونی</h3><div class="mc-de" dir="ltr">${esc(t.legalDe)}</div><div class="mc-fa" dir="rtl">${esc(t.legalFa)}</div>
   <h3>اگر برعکس بود؟</h3><div class="mc-de" dir="ltr">${esc(t.counterDe)}</div><div class="mc-fa" dir="rtl">${esc(t.counterFa)}</div>`;}
 wrap().innerHTML=`<div class="mc-wrap"><div class="mc-head"><h2>🪤 <span dir="ltr">${esc(t.title)}</span><small class="fa-under" dir="rtl" lang="fa">${esc(t.titleFa)}</small></h2>`+fbHtml()+`
 <p><span class="mc-local">${esc(t.cat)} · AI_VARIANT · NEEDS_LEGAL_REVIEW · طبقه‌بندی آموزشی، نه رسمی IHK</span></p></div>
 <div class="mc-card"><p dir="rtl">عبارت‌های دام را لمس کن:</p><div class="mc-de" dir="ltr">${text}<small class="fa-under" dir="rtl" lang="fa"><b>ترجمه ساده:</b> ${esc(t.textFa)}</small></div>${result}</div>
 <div class="mc-actions"><button class="mc-btn ghost" onclick="trapHome()">فهرست دام‌ها</button>
 <button class="mc-btn" onclick="trapCheck()">بررسی ✅</button></div></div>`;}
window.trapTap=i=>{V.tapped.has(i)?V.tapped.delete(i):V.tapped.add(i);render();};
window.trapCheck=()=>{if(V.checked)return;V.checked=true;const t=V.trap;
 const tp=t.spans.filter((s,i)=>s.trap&&V.tapped.has(i)).length;
 const fp=t.spans.filter((s,i)=>!s.trap&&V.tapped.has(i)).length;
 const traps=t.spans.filter(s=>s.trap).length;
 const detect=Math.max(0,Math.round((tp-fp)/traps*100));
 fb(detect>=70,"تشخیص دام "+detect+"٪؛ دلیل هر عبارت را پایین بخوان.",detect===100,{term:t.title,de:t.text,fa:t.textFa,correctDe:t.legalDe,correctFa:t.legalFa,explainFa:t.counterFa});
 render();};
window.trapHome=home;
window.openTraps=function(){if(typeof openGame==="function")openGame();home();};
window.EXAM_TRAPS=TRAPS;
})();
