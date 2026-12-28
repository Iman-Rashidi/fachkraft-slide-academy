# Goldstadt Police Headquarters & Academy v139

## Scope
Standalone, data-driven police headquarters and academy domain module. It is not yet loaded by the game and is not visible/playable until a separate integration change.

## Building
- Exterior: public and staff entrances, controlled screening, patrol/unmarked parking, garage, wash bay, dispatch bay and perimeter cameras.
- B1: secure parking, equipment store, maintenance and lockers.
- Ground: reception, screening, waiting, complaints, elevator lobby and controlled custody transfer.
- Floors 1–5: patrol/leadership, criminal investigation/interviews/evidence, equipment issue and armory, HR/recruitment, and dispatch/communications/CCTV.

## Gameplay
Role-based room access and elevator floor checks; morning/evening/night rosters; auditable equipment issue/return; applicant interview scoring; academy enrollment, module completion and graduation.

## Safety and realism boundary
The armory is an inventory and authorization ledger only. No real-world weapons handling instructions are represented. The academy is fictional game progression, not official German police recruitment or qualification advice.

## Integration required
1. Add script to index.html after Three.js core and before three3d.js only after checking actual script order.
2. Add file to service-worker precache and bump cache version.
3. Build exterior/interior meshes and connect room doors, elevator UI, player role, NPC shift scheduler, armory interactions, recruitment missions and academy UI.
4. Add 2D map markers and save-state migration.
5. Run Node tests/CI and verify on Samsung S23 Ultra.

No main, Production, database or deployment changes.