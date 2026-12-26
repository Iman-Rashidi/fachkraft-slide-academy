"use strict";
/* fa-under v85 — simple Persian translation directly under German learning text. */
(function(){
 const esc=s=>String(s??"").replace(/[&<>\"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
 window.faUnder=fa=>fa?`<small class="fa-under" dir="rtl" lang="fa"><b>ترجمه ساده:</b> ${esc(fa)}</small>`:"";
 window.deFa=(de,fa)=>`<span class="de-fa"><span dir="ltr" lang="de">${esc(de)}</span>${window.faUnder(fa)}</span>`;
 window.faUnderVersion=31;
})();
