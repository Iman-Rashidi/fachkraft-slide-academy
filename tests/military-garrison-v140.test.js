const assert=require("node:assert/strict");const M=require("../military-garrison-v140.js");
assert.equal(M.createLayout().buildings.length,8);
assert.equal(M.canEnter({role:"visitor"},"visitor-reception"),true);assert.equal(M.canEnter({role:"visitor"},"commander-office"),false);
const roster=M.createRoster();assert.equal(M.assignDuty(roster,{id:"s1",role:"soldier"},"morning","gate").ok,true);assert.equal(M.assignDuty(roster,{id:"s1",role:"soldier"},"night","tower").reason,"DUTY_ALREADY_ASSIGNED");
const desk=M.createVisitorDesk();assert.equal(M.checkInVisitor(desk,{id:"v1",name:"Guest"},"Captain",false).ok,false);assert.equal(M.checkInVisitor(desk,{id:"v1",name:"Guest"},"Captain",true).ok,true);assert.equal(M.checkOutVisitor(desk,"v1").ok,true);
const log=M.createInspectionLog();assert.equal(M.recordInspection(log,"visitor:v1","guard-1","cleared","routine entry").ok,true);assert.equal(M.recordInspection(log,"x","g","invalid","").ok,false);
const tower=M.createTowerState();assert.equal(M.addObservation(tower,"incident","test").ok,false);assert.equal(M.setTowerGuard(tower,{id:"g1",role:"guard"}).ok,true);assert.equal(M.addObservation(tower,"incident","simulation").ok,true);
const tour=M.createTourPlan();assert.equal(M.startGuidedTour(tour,[{id:"v1",name:"Guest"}],true).ok,true);assert.equal(M.nextTourStop(tour).stop,"museum-gallery");assert.equal(M.nextTourStop(tour).stop,"training-exhibition");assert.equal(M.nextTourStop(tour).stop,"vehicle-display");assert.equal(M.nextTourStop(tour).finished,true);
console.log("v140 military garrison tests PASS");