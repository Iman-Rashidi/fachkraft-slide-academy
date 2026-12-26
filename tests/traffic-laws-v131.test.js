const assert = require("node:assert/strict");
const t3 = require("../three3d.js");

assert.equal(t3.TRAFFIC_LAWS130.citySpeedKmh, 50);
assert.equal(t3.TRAFFIC_LAWS130.schoolZoneKmh, 30);
assert.equal(t3.TRAFFIC_LAWS130.pedestrianZoneKmh, 7);

const city = t3.trafficLawDecision130({ cruise: 40 }, {});
assert.equal(city.speedLimitKmh, 50);
assert.ok(city.targetMps <= 50 / 3.6 + 1e-9);

const school = t3.trafficLawDecision130({ x: 42.5, z: 24.8, cruise: 40 }, {});
assert.equal(school.speedLimitKmh, 30);
assert.equal(school.speedZone, "school");
const market = t3.trafficLawDecision130({ x: 60, z: 16.5, cruise: 40 }, {});
assert.equal(market.speedLimitKmh, 20);
assert.equal(market.speedZone, "weekly-market");
const pedestrianZone = t3.trafficLawDecision130({ cruise: 40 }, { pedestrianZone: true });
assert.equal(pedestrianZone.speedLimitKmh, 7);

assert.ok(
  t3.trafficStoppingDistance130(10, 0.5) > t3.trafficStoppingDistance130(10, 1),
  "low grip must increase stopping distance"
);

let redLightCar = {
  x: 36, z: 3.25, route: [[94, 3.25]], wpi: 0,
  speed: 5, cruise: 5, heading: Math.PI / 2, distractedT129: 2
};
for (let i = 0; i < 100; i++)
  redLightCar = t3.trafficStep(redLightCar, 0.05, { t: 15, people: [] });
assert.ok(redLightCar.x < 42 && redLightCar.speed < 0.2,
  "distraction must not bypass a red light");

let pedestrianCar = {
  x: 60, z: 3.25, route: [[94, 3.25]], wpi: 0,
  speed: 5, cruise: 5, heading: Math.PI / 2, distractedT129: 2
};
for (let i = 0; i < 40; i++)
  pedestrianCar = t3.trafficStep(pedestrianCar, 0.05, {
    t: 1, people: [{ x: 63, z: 3.25 }]
  });
assert.equal(pedestrianCar.speed, 0, "AI must yield to a pedestrian");

const stopState = { x: 0, z: 0, speed: 0 };
let stopDecision = true;
for (let i = 0; i < 30 && stopDecision; i++)
  stopDecision = t3.trafficStopSignDecision130(
    stopState, { roadSigns: [{ id: "STOP-1", type: "stop", x: 3, z: 0 }] },
    1, 0, 0.05
  );
assert.equal(stopDecision, false);
assert.equal(stopState.stopSignPassed130, "STOP-1");

let stopSignCar = {
  x: 0, z: 0, route: [[20, 0]], wpi: 0,
  speed: 5, cruise: 5, heading: Math.PI / 2
};
for (let i = 0; i < 150; i++)
  stopSignCar = t3.trafficStep(stopSignCar, 0.05, {
    t: 1, people: [], roadSigns: [{ id: "STOP-A", type: "stop", x: 10, z: 0 }]
  });
assert.equal(stopSignCar.stopSignPassed130, "STOP-A");
assert.ok(stopSignCar.x < 10, "AI must stop before proceeding through a stop sign");

let rightPriorityCar = {
  x: 0, z: 0, route: [[20, 0], [20, 10], [0, 10], [0, 0]], wpi: 0,
  speed: 2, cruise: 5, heading: Math.PI / 2
};
rightPriorityCar = t3.trafficStep(rightPriorityCar, 0.05, {
  t: 1, people: [],
  vehicles: [rightPriorityCar, { x: 4, z: 2, speed: 2, heading: 0 }],
  uncontrolledIntersections: [{ x: 4, z: 0 }]
});
assert.equal(rightPriorityCar.rightOfWayYield130, true,
  "AI must yield to traffic from the right at uncontrolled junctions");

const emergency = { x: -6, z: 0, blueBeaconOn130: true, sirenOn130: true };
assert.ok(t3.trafficEmergencyYield130({ x: 0, z: 0 }, [emergency], 1, 0));
assert.equal(
  t3.trafficEmergencyYield130({ x: 0, z: 0 }, [{ x: -6, z: 0, sirenOn130: true }], 1, 0),
  null,
  "blue beacon alone is not enough; both blue beacon and siren are required"
);
let pullRightCar = {
  x: 5, z: 0, route: [[20, 0], [20, 10], [0, 10], [0, 0]], wpi: 0,
  speed: 2, cruise: 5, heading: Math.PI / 2
};
pullRightCar = t3.trafficStep(pullRightCar, 0.05, {
  t: 1, people: [],
  vehicles: [pullRightCar, { x: 0, z: 0, blueBeaconOn130: true, sirenOn130: true }]
});
assert.equal(pullRightCar.emergencyYield130, true);
assert.ok(pullRightCar.z > 0, "AI must move right to make room for an emergency vehicle");

const fastCar = {
  x: 30, z: 32, route: [[90, 32]], wpi: 0,
  speed: 0, cruise: 40, heading: Math.PI / 2
};
let capped = fastCar;
for (let i = 0; i < 200; i++)
  capped = t3.trafficStep(capped, 0.05, { t: 1, people: [], speedLimitKmh: 30 });
assert.ok(capped.speed <= 30 / 3.6 + 0.05, "trafficStep must enforce the posted limit");
assert.equal(t3.routeLaneAudit130(t3.TRAFFIC_ROUTES).ok, true);

console.log("v131 AI traffic-law regression tests PASS");
