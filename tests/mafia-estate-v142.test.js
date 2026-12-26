const assert=require("node:assert/strict");const M=require("../mafia-estate-v142.js");
const estate=M.createEstate();assert.equal(estate.buildings.length,4);assert.equal(estate.buildings[0].floors.length,5);
assert.equal(M.canEnter({role:"visitor"},"restaurant-hall"),true);assert.equal(M.canEnter({role:"visitor"},"boss-office"),false);assert.equal(M.canEnter({role:"member"},"members-lounge"),true);
const roster=M.createRoster();assert.equal(M.addMember(roster,{id:"npc1",role:"boss"}).ok,true);assert.equal(M.addMember(roster,{id:"npc1",role:"boss"}).reason,"ALREADY_EXISTS");
assert.equal(M.assignRoom({role:"member"},"boss-office").reason,"ACCESS_DENIED");assert.equal(M.assignRoom({role:"leadership"},"boss-office").ok,true);
const cars=M.createVehicleRegistry();assert.equal(M.registerVehicle(cars,{id:"car1",type:"luxury"}).ok,true);assert.equal(M.moveVehicle(cars,"car1","maintenance-bay").ok,true);
const board=M.createEventBoard();assert.equal(M.scheduleSocialEvent(board,{id:"ev1",type:"restaurant-night",startAt:"20:00",capacity:1}).ok,true);assert.equal(M.joinEvent(board,"ev1","npc1").ok,true);assert.equal(M.joinEvent(board,"ev1","npc2").reason,"EVENT_FULL");assert.equal(M.closeEvent(board,"ev1").ok,true);
console.log("v142 mafia estate tests PASS");