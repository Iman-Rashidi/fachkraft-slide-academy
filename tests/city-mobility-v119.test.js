const assert=require('node:assert/strict');
const Mobility=require('../city-mobility-v119.js');
const t3=require('../three3d.js');
assert.equal(Mobility.VERSION,'v119');
const pedestrianRoutes=Mobility.buildPedestrianRoutes(t3.CITY_ROADS,t3.CITY_BOUNDS);
const trafficRoutes=Mobility.buildTrafficRoutes(t3.CITY_ROADS,t3.CITY_BOUNDS);
assert.equal(pedestrianRoutes.length,6);
assert.equal(trafficRoutes.length,6);
for(const route of pedestrianRoutes.concat(trafficRoutes)){
  assert.equal(route.length,4);
  for(const point of route){
    assert.equal(point.length,2);
    assert.ok(Number.isFinite(point[0])&&Number.isFinite(point[1]));
    assert.ok(point[0]>=t3.CITY_BOUNDS.minX&&point[0]<=t3.CITY_BOUNDS.maxX);
    assert.ok(point[1]>=t3.CITY_BOUNDS.minZ&&point[1]<=t3.CITY_BOUNDS.maxZ);
  }
}
function uniqueSlots(count,routes){return new Set(Array.from({length:count},(_,i)=>{const s=Mobility.spawnSlot(i,routes);return s.routeIndex+':'+s.startIndex;})).size;}
assert.equal(uniqueSlots(22,pedestrianRoutes),22);
assert.equal(uniqueSlots(8,trafficRoutes),8);
assert.equal(Mobility.spawnSlot(0,[]).routeIndex,0);
const pslot=Mobility.spawnSlot(0,pedestrianRoutes),pr=pedestrianRoutes[pslot.routeIndex];
let ped={x:pr[0][0],z:pr[0][1],state:'walking',route:pr,wpi:1,speed:1.2,phase:0};
for(let i=0;i<20;i++)ped=t3.npcStep(ped,0.05,{others:[]});
assert.ok(Math.hypot(ped.x-pr[0][0],ped.z-pr[0][1])>0.1);
const cslot=Mobility.spawnSlot(0,trafficRoutes),cr=trafficRoutes[cslot.routeIndex];
let car={x:cr[0][0],z:cr[0][1],route:cr,wpi:1,speed:0,cruise:4,heading:0};
for(let i=0;i<20;i++)car=t3.trafficStep(car,0.05,{t:1,people:[]});
assert.ok(Math.hypot(car.x-cr[0][0],car.z-cr[0][1])>0.05);
const fs=require('node:fs'),path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'..','three3d.js'),'utf8');
assert.ok(source.includes('CityMobilityV119.buildPedestrianRoutes'));
assert.ok(source.includes('CityMobilityV119.buildTrafficRoutes'));
assert.ok(source.includes('routeSlot.startIndex'));
console.log('v119 city mobility adapter tests PASS');
