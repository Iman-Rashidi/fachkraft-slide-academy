# Goldstadt Harbor & Waterfront v138

## Layout
Uses the existing harbor interaction anchor (x=84,z=-29) as a provisional placement reference. The water and shore rectangles are configurable and must be reconciled with the actual city coastline before visual integration.

## Exterior
- Marina with three piers and dedicated speedboat, yacht and ferry berths.
- Passenger terminal, marina office, coast guard station and boathouse.
- Beach sand strip, parasols, loungers, volleyball court and beach interaction points.

## Interior zones
Ticket/information hall, passenger waiting lounge, harbor office, changing room, showers and first-aid room. Each room is generated as an independent Three.js group.

## Gameplay API
- createBoat / createBoatFleet
- boardBoat / leaveBoat
- setBoatControls / stepBoat / moorBoat
- swimStart / swimStep / exitWater
- leisureAction
- buildHarborExterior / buildBoatMesh / buildRoom

## Integration boundary
This is a standalone domain and procedural geometry module. It is not yet loaded by index.html or sw.js and is not connected to three3d.js, player controls, city collision, NPC schedules, quests, sound, minimap or save data. Boats are not yet visible/playable in the app. No actual water/coastline mesh was inspected or modified. The coordinates and water boundary are provisional. Tests are included but CI execution and mobile performance are not verified.

No changes to main, Production, database or deployment.