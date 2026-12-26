# Goldstadt Refugee Accommodation Centre v141

## Design intent
A humane, accessible, non-carceral reception and accommodation campus. Residents retain privacy, dignity, family unity and freedom of movement within applicable game rules.

## Campus
Welcome/admin building; family accommodation; single-resident accommodation; health and wellbeing centre; social support building; dining/laundry; education centre; staff/site services. Outdoor plan includes family play area, sports, quiet garden, bus stop, accessible paths and separate service/ambulance access.

## Systems
- Resident registration and household grouping.
- Room inventory with capacity checks and family/accessibility placement constraints.
- Role-based room access.
- Appointment booking for interpreters, social support, language classes, family support, legal information and health services.
- Meal scheduling.
- Confidential safeguarding concern intake and resolution.
- Host-approved visitor check-in/check-out.

## Privacy and safeguards
Do not expose sensitive resident case details to general NPCs or public displays. No routine surveillance of bedrooms or private consultation rooms. Security staff are for reception and incident response, not movement restriction. Avoid profiling by nationality, religion or ethnicity. The module stores minimal fictional game identifiers and does not model real asylum case decisions.

## Integration required
Domain module only. It is not yet loaded by index.html/sw.js and does not render Three.js buildings/interiors or connect NPC schedules, resident navigation, doors, elevators, minimap, sound, save data or missions. Visual/runtime integration, tests in CI and Samsung S23 Ultra performance remain unverified.

No changes to main, Production, database or deployment.