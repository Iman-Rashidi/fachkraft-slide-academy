# Goldstadt Humanitarian NGO Network v144

## Scope
A standalone game-domain module for a fictional humanitarian campus and city-wide NGO network. Organizations are inspired by familiar humanitarian and welfare service categories; in-game branches, staff and events are fictional and do not claim affiliation with real organizations.

## Included
- Ten service organizations: emergency relief, first aid, medical outreach, social counselling, family and child support, refugee integration, food bank and volunteer coordination.
- Eleven campus/building footprints and shared public spaces.
- Role-based access for reception, counselling, medical rooms, food storage, volunteer training, child spaces, private casework and dispatch.
- Volunteer onboarding requiring safeguarding, privacy and role-boundary orientation.
- Consent-gated aid request assignment and minimal service outcome records.
- Eight ordered, non-violent humanitarian missions, including food delivery, first-aid event support, interpreter appointment, shelter setup, mobile clinic, elder visit and child safeguarding.
- Focused Node assertion tests.

## Safeguarding and privacy
- A person must consent before a volunteer is assigned to their aid request.
- Child-protection scenarios use authorized-service handover; volunteers do not independently investigate or verify guardians.
- Private casework rooms are not open to general visitors.
- Store only minimal operational outcome summaries; do not model sensitive medical, asylum, religious or ethnicity profiles.
- Emergency medical response remains coordinated with the game's ambulance/hospital systems.

## Integration boundary
This is a domain foundation only. It is not yet rendered in Three.js, registered in the city map, loaded by index.html or sw.js, connected to NPC schedules, building doors, collision, mission HUD, audio, minimap or save data. Coordinates are provisional and must be checked against the live city map before visual integration.

## Validation
Test source is included at tests/humanitarian-ngo-v144.test.js. Test execution, CI, browser rendering and Samsung S23 Ultra performance are not verified by creating this PR.

No changes to main, Production, database or deployment. Keep this PR Draft until review, integration and runtime validation.
