/* v119 City Mobility Adapter: independent route/spawn helpers for this game's six-road grid. */
(function(root){
  "use strict";
  function finite(v,f){return Number.isFinite(v)?v:f;}
  function clamp(v,a,b){return Math.max(a,Math.min(b,v));}
  function validBounds(b){return b&&Number.isFinite(b.minX)&&Number.isFinite(b.maxX)&&Number.isFinite(b.minZ)&&Number.isFinite(b.maxZ)&&b.maxX>b.minX&&b.maxZ>b.minZ;}
  function buildPedestrianRoutes(roads,bounds,sidewalkOffset){
    if(!Array.isArray(roads)||!validBounds(bounds))return [];
    var offset=Math.max(0.8,finite(sidewalkOffset,1.4)),routes=[];
    roads.forEach(function(r){
      if(!r||!Array.isArray(r.lanes)||!Number.isFinite(r.width))return;
      var margin=Math.max(1.5,r.width*0.25),clearance=r.width/2+offset;
      if(r.axis==="x"){
        var x1=clamp(finite(r.from,bounds.minX)+margin,bounds.minX,bounds.maxX),x2=clamp(finite(r.to,bounds.maxX)-margin,bounds.minX,bounds.maxX);
        var z1=clamp(finite(r.at,0)-clearance,bounds.minZ,bounds.maxZ),z2=clamp(finite(r.at,0)+clearance,bounds.minZ,bounds.maxZ);
        if(x2-x1>8&&Math.abs(z2-z1)>2)routes.push([[x1,z1],[x2,z1],[x2,z2],[x1,z2]]);
      }else if(r.axis==="z"){
        var za=clamp(finite(r.from,bounds.minZ)+margin,bounds.minZ,bounds.maxZ),zb=clamp(finite(r.to,bounds.maxZ)-margin,bounds.minZ,bounds.maxZ);
        var xa=clamp(finite(r.at,0)-clearance,bounds.minX,bounds.maxX),xb=clamp(finite(r.at,0)+clearance,bounds.minX,bounds.maxX);
        if(zb-za>8&&Math.abs(xb-xa)>2)routes.push([[xa,za],[xa,zb],[xb,zb],[xb,za]]);
      }
    });
    return routes;
  }
  function buildTrafficRoutes(roads,bounds,marginMeters){
    if(!Array.isArray(roads)||!validBounds(bounds))return [];
    var margin=Math.max(3,finite(marginMeters,4.5)),routes=[];
    roads.forEach(function(r){
      if(!r||!Array.isArray(r.lanes)||r.lanes.length<2)return;
      var a=finite(r.lanes[0],NaN),b=finite(r.lanes[1],NaN);
      if(!Number.isFinite(a)||!Number.isFinite(b)||Math.abs(a-b)<0.8)return;
      if(r.axis==="x"){
        var x1=clamp(finite(r.from,bounds.minX)+margin,bounds.minX,bounds.maxX),x2=clamp(finite(r.to,bounds.maxX)-margin,bounds.minX,bounds.maxX);
        if(x2-x1>12)routes.push([[x1,a],[x2,a],[x2,b],[x1,b]]);
      }else if(r.axis==="z"){
        var z1=clamp(finite(r.from,bounds.minZ)+margin,bounds.minZ,bounds.maxZ),z2=clamp(finite(r.to,bounds.maxZ)-margin,bounds.minZ,bounds.maxZ);
        if(z2-z1>12)routes.push([[a,z1],[a,z2],[b,z2],[b,z1]]);
      }
    });
    return routes;
  }
  function spawnSlot(index,routes){
    if(!Array.isArray(routes)||!routes.length)return {routeIndex:0,startIndex:0};
    var i=Math.max(0,Math.floor(finite(index,0))),routeIndex=i%routes.length,route=routes[routeIndex]||[];
    return {routeIndex:routeIndex,startIndex:route.length?Math.floor(i/routes.length)%route.length:0};
  }
  var api={VERSION:"v119",buildPedestrianRoutes:buildPedestrianRoutes,buildTrafficRoutes:buildTrafficRoutes,spawnSlot:spawnSlot};
  if(typeof module==="object"&&module.exports)module.exports=api;
  if(root)root.CityMobilityV119=api;
})(typeof window!=="undefined"?window:globalThis);
