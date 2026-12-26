# Goldstadt Mafia Estate v142

## Architecture
Four connected but distinct buildings: private European-style mansion, public restaurant/night club, private multi-bay garage and commercial office frontage. Exterior includes gated driveway, landscaped courtyard, fountain, night lighting, separate service yard and visitor/staff parking.

## Interior
Mansion: foyer, guest lounge, meeting room, dining room, kitchen, leadership offices, accounting office, members lounge, bedrooms, bathrooms, utility room and roof terrace.
Club: public restaurant, bar lounge, dance floor, kitchen, event room, manager and staff rooms.
Garage: vehicle bays, display area, maintenance and wash bays.
Office frontage: shopfront, customer area, reception, offices, meeting room and records room.

## Gameplay systems
Role-based room access; fictional NPC roster; vehicle display/parking registry; scheduled social events and capacity-limited attendance.

## Safety and integration boundary
Criminal activities are represented as fictional narrative/mission states, not real-world operational instructions. Public business areas remain accessible to ordinary citizens. This is a domain module only: it is not yet loaded by index.html/sw.js, rendered in Three.js, connected to NPC AI, doors, collision, missions, minimap, audio or save data. Tests are authored but not executed by verified CI. Mobile performance is unverified.

No changes to main, Production, database or deployment.