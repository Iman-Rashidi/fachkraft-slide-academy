# Goldstadt Flight Operations v136

Adds pilot-card progression, flight exam, NPC co-pilot/crew seating, multi-role helicopter crews, emergency incidents, crash/fire/explosion states, and post-crash dispatch.

## Game rules
- The player officer must complete the fictional Fachkraft Flight Academy lessons and pass the in-game exam before receiving a pilot card.
- Licensed NPC pilots can fly as AI pilots; the player may sit beside them as co-pilot, medic, rescue specialist, military officer or observer when seats permit.
- Aircraft types: police, military, medical and rescue.
- Fictional damage events (including projectile-hit and collision) can create smoke/fire, critical flight state, crash, and explosion effects.
- A crash creates a scene and requests fire service, ambulance and police response.

## Integration boundary
This is a domain module only. It is not yet connected to the live flight controls, 3D aircraft, NPC schedule, mission dispatcher, city map or HUD. The previous v135 PR remains separate. No real-world pilot training or operational aviation procedures are represented.
