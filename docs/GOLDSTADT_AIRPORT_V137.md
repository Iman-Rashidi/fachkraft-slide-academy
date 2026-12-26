# Goldstadt Flughafen v137

## Scope
Standalone procedural airport campus for the Goldstadt Three.js r128 game. Defines airport layout, low-poly exterior and terminal rooms as separate interior zones.

## Exterior
- Runway 09/27 with threshold, center markings and edge lights.
- Taxiway connectors and concrete apron.
- Three helicopter pads: general, medical and military.
- Passenger terminal, control tower, hangar, airport fire/rescue station, maintenance building and ground parking.

## Terminal interiors
Eight independently buildable rooms: check-in, departure hall, security control, waiting lounge, boarding gates, arrivals, staff room and restrooms. Each room is a separate group with room-local coordinates.

## Integration requirements
1. Load goldstadt-airport-v137.js after three.min.js and before three3d.js.
2. Add GoldstadtAirport137.buildAirportExterior(THREE) to the active CityScene once.
3. Register AIRPORT.helipads with GoldstadtAir135 flight operations. Reconcile the existing airport-main anchor at x=86,z=22 before replacing it; the new apron pads use x=72/86/100,z=40.
4. Register terminal and hangar doors with existing building/zone transition and collision systems.
5. On entering terminal, load the selected room group and provide room-to-room door transitions.
6. Add the airport to the 2D map and navigation registry using the same AIRPORT data.
7. Add terminal NPC schedules, flight information board, check-in interactions, baggage props and runway aircraft parking as follow-up work.

## Explicit limitations
- Procedural geometry only; no photorealistic or licensed airport asset pack.
- This module does not yet modify index.html, sw.js, three3d.js, city collision, mission routing or flight modules.
- Aircraft takeoff/landing validation, runway occupancy, ATC logic, aircraft animation, NPC boarding and Samsung S23 Ultra runtime/performance are not implemented or tested here.
- Runway and pad geometry are a game map layout, not real aviation engineering specifications.
- No changes to main, Production, database or deployment.