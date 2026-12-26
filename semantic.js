"use strict";
/* Semantic writing scorer v83: meaning, synonyms and paraphrases count.
   It deliberately does not require the model sentence or exact wording. */
(function(global){
const norm=s=>String(s||"").toLowerCase().replace(/ß/g,"ss").replace(/ä/g,"ae").replace(/ö/g,"oe").replace(/ü/g,"ue").normalize("NFD").replace(/[\u0300-\u036f]/g,"")
 .replace(/§/g," paragraph ").replace(/[^a-z0-9]+/g," ").replace(/\s+/g," ").trim();
const stem=w=>w.replace(/(ungen|heiten|keiten|ischen|ischem|ischer|isches|liche|lichem|licher|liches|enden|ender|endem|ende|en|er|es|em|e|n|s|t)$/,"");
const tokens=s=>norm(s).split(" ").filter(Boolean).map(stem);
const STOP=new Set("ich der die das den dem des ein eine einen einem einer und oder aber mit von zu zum zur im in am an auf fur fuer ist sind war wird werden habe hat als auch nicht kein keine keinem keinen meiner meinem meinen mich mir sie er es wir ihr bei nach vor durch uber ueber unter dass da weil deshalb zuerst danach dann".split(" "));
const SYN={
 polizei:["polizei","beamte","einsatzkraefte","110","notruf","bundespolizei","streife"],
 dokumentieren:["dokumentieren","dokumentation","aufschreiben","notieren","protokollieren","vermerken","festhalten","bericht","wachbuch","eintragen","schriftlich"],
 abstand:["abstand","entfernung","entfernt","distanz halten","armlaenge","meter","nicht zu nah","raeumlich trennen","distanz"],
 ruhig:["ruhig","sachlich","freundlich","gelassen","hoeflich","bestimmt","deeskalierend","nicht laut"],
 zuhoeren:["zuhoeren","anhoeren","ausreden","ausreden lassen","beide seiten","schilderung","erklaerung anhoeren"],
 eigenschutz:["eigenschutz","eigene sicherheit","selbst schuetzen","nicht gefaehrden","sichere position"],
 hausrecht:["hausrecht","hausverbot","zutrittsregel","besitzdiener","inhaber","eigentuemer","betreiber","darf nicht hinein","zugang verweigern"],
 diebstahl:["diebstahl","gestohlen","entwendet","weggenommen","ohne zu bezahlen","ohne bezahlung","nicht bezahlt","unbezahlt","fremde sache"],
 verdacht:["verdacht","vermutung","moeglicherweise","koennte","nicht sicher","ungeklaert"],
 beweis:["beweis","beweismittel","video","kamera","aufzeichnung","zeugen","spuren","foto","kassenbon","quittung"],
 sichern:["sichern","sicherstellen","aufbewahren","nicht loeschen","absperren","schuetzen"],
 verhaeltnismaessig:["verhaeltnismaessig","angemessen","mildeste mittel","nur so viel wie noetig","nicht mehr als noetig","geeignet und erforderlich"],
 festnahme:["festnahme","festhalten","festnehmen","127","frischer tat","fluchtgefahr","identitaet unbekannt"],
 durchsuchung:["durchsuchen","tasche oeffnen","koerper durchsuchen","taschenkontrolle","in die tasche greifen"],
 schutz:["schuetzen","sicherheit der personen","gefahrenzone","wegbringen","hilfe holen","retten"],
 hilfe:["hilfe","unterstuetzung","kollegen","einsatzleiter","schichtleiter","vorgesetzte","leitstelle","alarmieren","rufen"],
 erstehilfe:["erste hilfe","112","rettungsdienst","notarzt","atmung","bewusstsein","seitenlage","herzdruckmassage","aed"],
 top:["top","technisch","organisatorisch","personenbezogen","praevention","vorbeugen","wiederholung verhindern"],
 schulung:["schulung","training","unterweisung","einweisung","ueben"],
 kamera:["kamera","cctv","videoueberwachung","aufzeichnung"],
 datenschutz:["datenschutz","dsgvo","personenbezogene daten","nur notwendige daten","zweckbindung","keine kopie"],
 unfall:["arbeitsunfall","wegeunfall","unfallanzeige","verbandbuch","berufsgenossenschaft","193"],
 brand:["brand","feuer","rauch","feuerwehr","112","loeschen","evakuieren","rettungsweg"],
 spur:["spur","spuren","fussabdruck","fingerabdruck","tatort","nicht anfassen","absperren","bereich absperren","sperre ab","abriegeln"],
 hypothese:["hypothese","vermutung","muster","haeufung","korrelation","kausalitaet","kein beweis"],
 beobachtung:["beobachtung","gesehen","tatsache","festgestellt","zeuge","video"],
 alternative:["alternative","angebot","warten","empfangsbereich","loesung anbieten","anderen weg"],
 vorurteil:["vorurteil","vorurteilsfrei","gleich behandeln","nicht diskriminieren","neutral"],
 ausweis:["ausweis","identitaet","karte","berechtigung","anmeldung","registrierung"],
 beleidigung:["beleidigung","beschimpfung","185","ehrverletzung"],
 hausfriedensbruch:["hausfriedensbruch","123","unerlaubt betreten","trotz aufforderung geblieben"],
 sachbeschaedigung:["sachbeschaedigung","303","beschaedigt","zerstoert","graffiti"],
 unterschlagung:["unterschlagung","246","anvertraut","behalten","nicht zurueckgegeben"],
 betrug:["betrug","263","taeuschung","getaeuscht","irrtum","falscher bon"],
 noetigung:["noetigung","240","gezwungen","drohung","bedrohung","241"],
 notwehr:["notwehr","32","gegenwaertiger angriff","angriff abwehren","verteidigen"],
};
const NEG=/\b(nicht|kein|keine|keinem|keinen|niemals|nie|ohne|vermeide|vermeiden|unterlasse|darf nicht|wird nicht|werde nicht)\b/;
function lev(a,b){const m=a.length,n=b.length;if(!m)return n;if(!n)return m;let p=Array.from({length:n+1},(_,i)=>i);for(let i=1;i<=m;i++){let c=[i];for(let j=1;j<=n;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));p=c;}return p[n];}
function wordMatch(a,b){a=norm(a);b=norm(b);if(!a||!b)return false;const as=stem(a),bs=stem(b);if(a===b||as===bs||a===bs||as===b)return true;if(as.length>=5&&bs.length>=5&&(as.startsWith(bs)||bs.startsWith(as)))return true;return as.length>=6&&bs.length>=6&&lev(as,bs)<=Math.max(1,Math.floor(Math.max(as.length,bs.length)*.18));}
function clauses(text){return norm(text).split(/\b(?:und|aber|sondern|waehrend|danach|zuerst)\b|[,;]/).map(x=>x.trim()).filter(Boolean);}
function phraseIn(text,phrase){
 const p=norm(phrase),t=norm(text);if(!p)return false;if(t.includes(p))return true;
 const pw=p.split(" ").filter(w=>!STOP.has(w)),tw=tokens(t);
 if(!pw.length)return false;
 const hits=pw.filter(w=>tw.some(x=>wordMatch(x,w))).length;
 return hits===pw.length || (pw.length>2&&hits>=pw.length-1);
}
function conceptVariants(term){
 const n=norm(term),out=new Set([term]);
 Object.entries(SYN).forEach(([key,vals])=>{
   if(n.includes(key)||vals.some(v=>n.includes(norm(v))||norm(v).includes(n))) vals.forEach(v=>out.add(v));
 });
 // Split long key phrases into meaningful concepts, so paraphrases can match parts.
 n.split(" ").filter(w=>w.length>4&&!STOP.has(w)).forEach(w=>out.add(w));
 return [...out];
}
function match(text,term){
 const raw=String(text||""),n=norm(raw),target=norm(term);
 if(!n||!target)return 0;
 const wantsNegation=/\b(nicht|kein|keine|keinen|ohne)\b/.test(target);
 const cleanTarget=target.replace(/\b(nicht|kein|keine|keinem|keinen|ohne)\b/g," ").trim();
 const variants=conceptVariants(cleanTarget||target);
 let best=0;
 for(const clause of clauses(raw)){
   const neg=NEG.test(clause);
   for(const v of variants){
     if(!phraseIn(clause,v))continue;
     // "Ich durchsuche die Tasche" must not satisfy "keine Durchsuchung";
     // "Ich rufe keine Polizei" must not satisfy "Polizei".
     const variantNeg=/\b(nicht|kein|keine|ohne)\b/.test(norm(v)); const negatedCore=neg&&variants.some(x=>/\b(nicht|kein|keine|ohne)\b/.test(norm(x))&&phraseIn(clause,norm(x).replace(/\b(nicht|kein|keine|ohne)\b/g," "))); if(wantsNegation!==neg && !variantNeg && !negatedCore) continue;
     const exact=norm(v)===target;
     best=Math.max(best,exact?1:.92);
   }
 }
 if(best)return best;
 // Partial semantic credit for a sentence conveying most content words.
 const content=target.split(" ").filter(w=>w.length>3&&!STOP.has(w));
 if(content.length>1){
   const hits=content.filter(w=>conceptVariants(w).some(v=>phraseIn(raw,v))).length;
   if(hits)best=Math.max(best,Math.min(.85,hits/content.length));
 }
 return best;
}
function anyMatch(text,alternatives){
 const vals=Array.isArray(alternatives)?alternatives:String(alternatives||"").split("|");
 return Math.max(0,...vals.map(v=>match(text,v.trim())));
}
function groupScore(text,terms,maxPoints,needed){
 const strengths=(terms||[]).map(t=>match(text,t)).sort((a,b)=>b-a);
 const need=Math.max(1,needed||Math.min(3,terms.length||1));
 const ratio=Math.min(1,strengths.slice(0,need).reduce((a,b)=>a+b,0)/need);
 return {points:Math.round(maxPoints*ratio),ratio,strengths};
}
global.SemanticScore={norm,tokens,match,anyMatch,groupScore,conceptVariants};
})(window);
