# Goldstadt Military Garrison v140

## Scope
Standalone fictional game-domain module for a city military base. This does not represent real Bundeswehr facility plans or operational procedures.

## Campus
- Main command building, gatehouse, barracks, training centre, logistics/equipment building, medical centre, watchtower and vehicle garage.
- Perimeter fence, separate staff/visitor gates, visitor and military parking, parade ground, visitor centre and medical access.

## Gameplay systems
- Role-based access to rooms.
- Morning/evening/night duty roster for gate, barracks, tower, patrol, visitor desk and training posts.
- Visitor approval, check-in/check-out and audit trail.
- Abstract entry inspection records.
- Watchtower guard assignment and non-tactical observation log.
- Guided public tour with controlled visitor route and check-out.

## Integration required
Not yet connected to the live Three.js scene, player/NPC navigation, building doors, elevators, visitor UI, shift AI, minimap, sound, save data or service-worker cache. Add visual geometry and runtime integration in a separate PR after dependency review. Test execution, browser rendering and Samsung S23 Ultra performance are not verified.

No changes to main, Production, database or deployment.