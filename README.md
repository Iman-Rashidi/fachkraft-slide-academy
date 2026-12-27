# Fachkraft Slide Academy v140 — Separate flight / ground HUD, map, tablet (local, not published)

v140 separates the flight and ground surfaces completely, without changing saved progress: on the ground the officer sees the ground HUD (XP, game money, energy, population, Stadtkasse, life), the ground minimap/big map with street route and destination pins, and the ground mission tablet (home/missions/contracts/team/score). In the helicopter the ground HUD, quickbar, radio, destination/Hbf buttons and ground nav label are hidden and only the separate blue flight HUD shows flight instruments (altitude, speed, fuel, compass heading in Persian/German, nearest helipad and distance, selected flight destination, camera mode, patient, low-fuel/low-altitude warnings) with flight-map and flight-tablet buttons. The flight map is the whole city at once with helipads first (selected pad ringed), key places only, no ground traffic/citizen clutter and a direct flight line to the selected helipad instead of the street route; choosing a helipad in the flight map sets the flight destination. The flight tablet (flight status / flight map & helipads / air missions / team-radio / server score) and the flight map open as compact sheets that keep air controls, joystick, minimap and flight HUD visible and usable, unlike full ground panels. A police drone on the ground keeps the ground HUD plus a small flight strip. Visible labels/cache/save unified to v140 (save migrates v139/v138/…; XP/money/stage preserved). Standalone `ihk-wohnung-3d.html` rebuilt v140 (contains personal face photo — share carefully). Tests pass locally; cloud WebGL and real-phone (S23 Ultra) visual confirmation still required after any authorised publish. Not published.

# Fachkraft Slide Academy v139 — Flight, HUD, map, tablet, labels fixes (local, not published)

v139 fixes flight/HUD/map/tablet/label defects without changing saved progress: panel state is now derived from the panel itself (`syncPanel139`/`closePanel139`), so choosing a big-map destination or boarding a helicopter can no longer leave the sticky panel-open class hiding HUD, minimap, joystick and flight controls; the mission tablet opens/closes through the same sync, with sticky bilingual Persian/German tabs (German under Persian), sticky close, active-tab state and German lines under Persian on home/missions. The v133/v134 save-key collision is fixed (v133 Golden House/vehicle state under its own key, legacy mixed saves migrated; flight counters/missions sanitised, no NaN/undefined). Flight HUD is one short line (altitude/speed/fuel, patient when aboard) and empty when not flying, empty HUD lines take no space, flying hides ground action buttons/quickbar/radio, air controls fit the phone width, landings count only after real takeoff and exit reports the nearest helipad/distance. Minimap building labels are shortened, priority-capped (6/8/10 by zoom, destination/mafia/Hbf/police first) and helipad/boat/beach/campus/bicycle icons now draw whenever in the city, not only during a police chase. Visible labels/cache/save unified to v139 (save migrates v138/v137/…; XP/money/stage preserved). Standalone `ihk-wohnung-3d.html` rebuilt v139 (contains personal face photo — share carefully). Tests pass locally; cloud WebGL and real-phone (S23 Ultra) visual confirmation still required after any authorised publish. Not published.

# Fachkraft Slide Academy v138 — Cloud overlay, HUD panels, bidi labels, graph (local, not published)

v138 fixes the cloud screenshot defects without changing saved progress: the dark-green toast is now compact (two lines maximum, truly hidden when inactive, full text in its title) and can no longer cover the centre as a large oval; prompt/companion/nav labels are likewise capped and hidden when empty. An open panel now owns the viewport inside the safe area with internal scrolling, while HUD, quickbar, minimap, destination/nav/toast/wanted/radio, action buttons, joystick and game buttons are hidden behind it (including panels opened directly, via `:has()`), so controls no longer lie over the City Control panel and its header/bottom lines are not clipped. Persian/German labels use plaintext bidi with isolated German, plate, coordinate and § runs; the graph legend is split into isolated items. The city graph has a fixed aspect ratio (`preserveAspectRatio="xMidYMid meet"`), halo labels clamped inside the viewBox, citizen dots and a player ring, so nodes/cars no longer stretch or disappear. Road congestion assigns each car to its nearest road segment once, so road-card counts sum to the traffic total even at intersections. Restricted parking bays (disabled/emergency/bus/taxi/loading) are shown as empty-but-reserved/forbidden, not public-free. Visible labels/cache/save unified to v138 (save migrates v137/v136/…; XP/money/stage preserved). Standalone `ihk-wohnung-3d.html` rebuilt v138 (contains personal face photo — share carefully). Tests pass locally; cloud WebGL and real-phone (S23 Ultra) visual confirmation still required after any authorised publish. Not published.

# Fachkraft Slide Academy v137 — City core stabilization: distracted stop, CI/version, bicycle, pedestrian, map bounds (local, not published)

v137 applies audit corrections to the Goldstadt core without changing saved progress: distracted AI drivers no longer speed up or ignore hazards — they brake later and weaker, but stop for red/yellow lights, pedestrians and left-turn yield, with a clear Persian/German reason and phone-danger lesson; four bicycle lanes (main street, north/harbor, school/mosque, police/barracks) with four named helmet/light cyclists (Lucia, Emre, Nora Yilmaz, Jonas Berg) moving in 3D, bright 2D/cloud and minimap, plus bicycle safety checks and existing 56-space central parking; pedestrian crossings deduplicated to ten unique crossings, crossing movement clamped inside city bounds, phone/red-light waiting preserved; minimap bounds widened separately from movement bounds so harbor water, beach and swim buoys remain visible and outside points clamp safely to the map edge; traffic panel gains a core-stabilization section; GitHub CI now uses read-only permissions, per-ref concurrency cancellation, a 10-minute timeout, Node 20 and an explicit version-consistency check across package.json, index.html, sw.js, save.js and README before `npm test`. Visible labels/cache/save unified to v137 (save migrates v136/v135/…; XP/money/stage preserved). Standalone `ihk-wohnung-3d.html` rebuilt v137 (contains personal face photo — share carefully). Tests pass locally; cloud WebGL and real-phone (S23 Ultra) visual confirmation still required after any authorised publish. Not published.

# Fachkraft Slide Academy v136 — Police HQ/academy, military garrison, refugee centre + bus, mafia estate, mosque/church, prevention, NGO volunteers (local, not published)

v136 connects seven Goldstadt campuses to existing anchors, with panels, actions, 22 go-and-return missions, 3D structures/people, bright 2D/cloud rendering, minimap icons, quickbar/HUD and Persian under German throughout: (1) Police HQ & Academy at the police building (Lena Meyer) with five floors (reception/Wachhabender, academy/StGB, Kripo/evidence, command, secure basement armory), early/late/night shifts, locked two-person armory issue rules and recruitment path with Mia Hoffmann; (2) separate military garrison (General Markus Wolf, eight named soldiers) with gate/visitor centre, barracks, canteen, medical, logistics, training ground, watchtower and guard shifts — army stays separate from police, city help only by lawful Amtshilfe; (3) dignified refugee centre (Maryam Ahmadi, six families / 25 residents) with private family rooms, kitchen with halal/veggie choice, confidential medical/legal rooms, language class, children/playground, laundry/showers, garden and Bus G1 running refugee centre → school → Jobcenter → hospital → Hbf; (4) Don Vito mafia estate with gate/villa/garden, public cover restaurant Trattoria Moretti (Roberto Esposito), cover garage/workshop, warehouse and accounting office — player observes only from public space, never joins or enters private areas, protects witnesses and reports to Lena Meyer/Claudia Berger/court, presumption of innocence stated; (5) mosque and church interiors and ceremonies (Imam Karimi prayer hall/mihrab/minbar/wudu/family/class/community; Father Matthias nave/pews/altar/cross/candles/organ/sacristy with Talar/Kollar/Stola, prayer, Nikah, Iftar, Sunday service, church wedding, funeral and interfaith meeting; legal marriage first at Standesamt, photos only with consent); (6) extremist-network prevention kept separate from mosque/church and strictly behaviour-based (online recruiter, hate speaker, threat sender, suspicious package at Hbf, vandal; no profiling by religion, nationality or appearance); (7) NGO humanitarian network and volunteers beside Rathaus (Maryam Ahmadi, six trained volunteers, coordination, warehouse, kitchen/food parcels, mobile medical team, logistics to refugee centre/hospital/harbor, transparent donations, safeguarding and training; aid by need with consent/privacy and volunteer safety). Visible labels/cache/save unified to v136 (save migrates v135/v134/…; XP/money/stage preserved). Standalone `ihk-wohnung-3d.html` rebuilt v136 (contains personal face photo — share carefully). Tests pass locally; cloud WebGL and real-phone (S23 Ultra) visual confirmation still required after any authorised publish. Not published.

# Fachkraft Slide Academy v135 — Goldstadt harbor, boats, beach swim, coast guard (local, not published)

v135 connects the harbor and waterfront to the existing Goldstadt sea geometry at the harbor anchor (x=84, z=-29): commercial/leisure harbor with terminal, ticket sales, marina, boat garage/workshop, coast-guard / Wasserschutz station, and a swimming beach west of the quay with sand, umbrellas, loungers, beach volleyball, changing rooms, showers, beach café, first-aid post and lifeguard Mia. Four boardable vessels with the partner always aboard: leisure/sail boat Goldwind (Lucia), speedboat Goldwelle (Marco), coast-guard boat Wasserschutz 1 (Lena Meyer) and passenger ferry Goldstadt Fähre (Jonas, 12 game-euro ticket). Phone-first boat controls (gas/brake/left/right/horn/mission/exit plus joystick), water bounds and shallow-water grounding at the quay, docking only slowly at the mooring, storm rules (small boats stay, coast guard/ferry slow), safe swim zone with buoys, stamina/depth and beach exit, and four coast-guard/harbor missions: swimmer rescue, ferry safety to the harbor mouth, smuggling observation/report at the cargo ship, and lost child at the beach. Harbor, boats, beach, staff and missions render in 3D, bright 2D/cloud and on the minimap; Persian under German throughout. Visible labels/cache/save unified to v135 (save migrates v134/v133/…; XP/money/stage preserved). Standalone `ihk-wohnung-3d.html` rebuilt v135 (contains personal face photo — share carefully). Tests pass locally; cloud WebGL and real-phone (S23 Ultra) visual confirmation still required after any authorised publish. Not published.

# Fachkraft Slide Academy v134 — helicopter flight, police/rescue, drone, airport campus (local, not published)

v134 adds Goldstadt air mobility to the existing city: police helicopter with searchlight, medical rescue helicopter, autonomous police drone patrol, and four helipads (airport, hospital, police, Hbf). The Fachkraft officer already holds a helicopter licence, so there is no flight training or academy gate — boarding is immediate after a safety check (storm blocks takeoff, fog/night means lights and slower flight). Flight controls are phone-first: ▲/▼ collective buttons, joystick forward/turn, R/F keys, chase/cockpit/top-down aerial cameras, whole-city view (camera far plane and fog extended), soft/hard landing detection, and exit only after landing. Four air missions: police search over Don Vito's warehouse, rescue patient transport park → hospital helipad, drone patrol over centre/Hbf, and airport security over runway 09/27. The airport campus connects runway 09/27 with markings and edge lights, passenger terminal with check-in/security, control tower, helicopter hangar, windsock, parking/taxi and the airport helipad in 3D, 2D/cloud and the flight panel. Visible labels/cache/save unified to v134 (save migrates v133/v132/…; XP/money/stage preserved). Standalone `ihk-wohnung-3d.html` rebuilt v134 (contains personal face photo — share carefully). Tests pass locally; cloud WebGL and real-phone (S23 Ultra) visual confirmation still required after any authorised publish. Not published.

# Fachkraft Slide Academy v133 — Golden House interior/consent/security, dynamic mafia crime/hostage/SEK/ambulance/forensic, weapon-shop ownership, open-combat health, enter-any-car + vehicle ownership/lock/impound 3D, vehicle damage/collision/tires/fire/explosion, cloud panel graph/count/parking fixes (local, not published)

v133 makes Golden House a real enterable licensed adults-only venue (33 registry buildings): red/purple neon north facade, curtained windows, controlled entrance with Lara door security and camera, 18+ signs, sidewalk, street lamp, taxi bay/parking, six adult workers and adult customers outside, and a walkable interior (reception/age control, waiting lounge/bar, six private rooms with closed doors, staff rest, management/booking, security monitoring, hygiene store, emergency exit). Consent is mutual and revocable at any moment, refusal is respected, age/ID is checked, privacy/no-filming, alarm, complaint and trafficking escalation to police are simulated; any private scene fades to black — no explicit content. Dynamic mafia crime: seeded daily Don Vito incidents (extortion, armed bank robbery, supermarket hostage, smuggling, arson threat, street shooting) with hostage steps, police negotiator + SEK decision, ambulance staging, injury outcomes (light/serious/critical, respectful death with forensic/prosecutor/cemetery when severe injury stays untreated), forensic evidence chain (CCTV, witnesses, fingerprints/DNA, casings, weapon, money) and security missions; the player evacuates, gives first aid, preserves evidence and reports — never joins the mafia, never armed entry. Weapon-shop ownership: buy the training/sport weapon shop for 60,000 game euros at 300+ XP, legal sales only to adults with ID + licence, refuse minors/no-licence/mafia (police report), locked inventory, robbery alarm/SEK response, 19% game tax on sales. Open-combat health: officer/partner/citizen health 100, punch/kick/weapon damage, guard defence, EMS/police/evidence consequences. GTA-style enter any car: own car legal, any NPC traffic/taxi/police/ambulance/fire/bus car can be entered/stolen with driver/owner reaction, alarm, plate/CCTV evidence and wanted stars; partner rides along. Vehicle RP ownership: every car has owner + plate in one registry, lock/alarm with owner key, locked-car steal delay, police impound lot beside the station with release fee/storage, and 3D connection — the stolen NPC car's own mesh is driven, stays where left, and is impounded to the lot after exit with wanted stars. Vehicle damage: nine parts (body, engine, four tires, fuel, windows, lights) with collision zones, tire puncture speed cap 30 km/h and steering pull, smoke, fuel leak, car fire with evacuate-30m/112/extinguisher, explosion after untreated fuel fire with distance-based injury, EMS/fire/police/forensic, tow/impound and full workshop repair; connected to player driving crash, traffic accidents and the vehicle panel. Cloud panel fixes: City Control graph now draws every counted node (42 = 9 intersections + 33 buildings) and edge (24) with key place labels and bounds from the nodes, counts break down intersections/buildings/roads, and parking labels carry bay id/kind/coordinates/status with per-kind free/occupied counts. Visible labels/cache/save unified to v133 (save migrates v132/v131/…; XP/money/stage preserved; audio module keeps city-audio-v131.js filename). Standalone rebuilt at v133 with 12 scripts (personal face photo inside — share carefully). Tests pass locally; cloud WebGL and Samsung S23 Ultra confirmation still required after any authorised publish. Not published.

# Fachkraft Slide Academy v132 — traffic regulations, AI drivers, road markings, parking, pedestrian AI, Goldstadt City Control System (local, not published)

v132 makes Goldstadt traffic obey the rules. AI drivers (cautious/normal/professional/emergency profiles, seatbelt on, no phone) drive right-hand lanes with speed limits (50 city, Tempo-30 zones at school/hospital/Rathaus/refugee home, pedestrian zone), indicator lead by profile, red-light stop behind the stop line, yellow-light decision (stop if safely possible, otherwise proceed slowly), queue gaps by speed/length, left-turn yield to oncoming traffic, Rettungsgasse for ambulance/fire/police, pedestrian stop + honk, and a city bus that serves the Hbf stop with doors and cooldown. Road markings and signs are rendered in 3D and 2D/cloud: edge/centre lines, stop lines and crosswalks on all four sides of every intersection, turn arrows, yield triangles, parking-bay outlines (disabled blue, emergency/bus red, taxi yellow), no-parking zigzags, bike lane, Tempo-30 roundels, bus-stop marking, 14 bilingual signs, pedestrian signals, indicator/brake lights. Parking: 25 marked bays (Parkplatz, Parkhaus, street parallel, hospital disabled/emergency, taxi, loading, bus); AI cars/taxis divert with indicator, manoeuvre slowly into a legal bay, park with engine off, then check the lane and pull out; the player gets a legality check on exit (legal bay reward, illegal parking training fine with StVO reference, simplified NEEDS_LEGAL_REVIEW values, not an official Bußgeldkatalog). Pedestrian AI waits at the curb, looks left-right-left, puts the phone away, crosses only on pedestrian green at marked crossings, children/elderly slower, never runs back. The Goldstadt City Control System panel (quickbar 🚦 ترافیک و پارکینگ) shows the map graph (41 nodes, 24 edges, intersections/buildings, live car dots), traffic/pedestrian/parking state, per-road congestion, an enforcement queue (security documents and reports; only police fine), all StVO rules and signs in Persian/German, live AI drivers with plate/profile/limit/reason, bay occupancy, central bicycle parking (4 racks, 56 places) and a signs/markings validation checklist. Cloud HUD fix: quickbar scrolls instead of covering the scene, toast/info stay clear on small screens, train labels shortened. Visible labels/cache/save unified to v132 (save migrates v131/v130/…; XP/money/stage preserved; audio module keeps its city-audio-v131.js filename). Standalone rebuilt at v132 with 12 scripts (personal face photo inside — share carefully). Tests pass locally; cloud WebGL and Samsung S23 Ultra confirmation still required after any authorised publish. Not published.

# Fachkraft Slide Academy v131 — Goldstadt city audio (CC0, offline), building interiors Issue #18, Hbf trains + Zugbegleiter Issue #19 (local, not published)

v131 adds a local offline city-audio system after the FoleyKit/Kenney proposal: 30 original in-project synthesised sounds (FoleyKit-style foley, Kenney-style UI), dedicated CC0-1.0, stored under `assets/audio/` (ambience city/residential/harbor/park/hospital/Hbf, weather rain/wind/storm/thunder, vehicles engine/honk/siren/brake/car-door/crash/train, citizens footsteps/chatter/laugh/applause/cheer, events Christmas bells/Silvester fireworks, UI click/confirm/back/notify/error/reward; 366 KB total) with `assets/audio/AUDIO_LICENSES.md` (hashes, rejected non-commercial/unclear sources — nothing copied from Game of Crowns). `city-audio-v131.js` provides a registry, licence audit, zone/district/weather/event ambience layers with crossfade, bus mix (master/ambience/weather/vehicles/citizens/events/UI) with panel ducking and night reduction, distance gain and stereo pan, persisted prefs, a Persian/German sound panel (quickbar 🔊 صدای شهر · Audio v131), and a procedural synth fallback if a file cannot be decoded. All audio files are service-worker precached (203 entries) so playback works offline; honk/crash/footsteps/door now use the local files with the old synth as fallback, ambience follows zone/district/weather/Christmas and Silvester fireworks play during the show. Building interiors (Issue #18): army, bank, hospital, police, museum, Rathaus and supermarket have detailed interiors (6-8 rooms each with Persian/German names, props, staff, access rules and three security missions each); museum and Rathaus are now real enterable buildings on the map (32 registry buildings, museum pin moved to its door), hospital keeps its full v130 floors, and interior ambience follows the building. Hbf trains + Zugbegleiter (Issue #19): a real train cycle SCHEDULED → ARRIVING → BOARDING (doors open at the platform) → DEPARTING → IN_TRANSIT → ARRIVED drives the Gleis-2 train mesh, announcements in Persian/German with train sound, crew Julia (Zugbegleiterin)/Lokführer/Leitstelle with per-phase duties, and four new missions (delay/crowding, seat dispute, medical emergency, unattended luggage) beside the five v118 missions; the player stays security and Julia is the train colleague. Visible labels/cache/save unified to v131 (save migrates v130/v129/…; XP/money/stage preserved). Standalone rebuilt at v131 with 12 scripts (personal face photo inside — share carefully). Tests pass locally; cloud WebGL, real audio playback and Samsung S23 Ultra confirmation still required after any authorised publish. Not published.

# Fachkraft Slide Academy v130 — HUD/reward fix, officer injury, disciplined lanes, car theft, interiors, full hospital, appearance/clothing, server world time/seasons, dynamic incidents, faction war, autonomous citizens, elections/protests/festivals, Christmas/Silvester (local, not published)

v130 fixes the cloud v129 defects and adds the requested city systems. HUD is a true three-column layout (left HUD+quickbar scroll internally, centre minimap/destination/Hbf/nav/toast/wanted/radio/prompt/enter/companion at 56% with 42vw width, right close/action column 23vw), so panels no longer cover the reward: the reward dialog is a centred modal above the panel (z-index 60), balance shown once, partial daily-cap rewards labelled, euro amounts thousand-separated, and toasts queue behind the reward instead of covering it. Accident consistency: the scheduled pedestrian now really crosses the main-road lanes at the crosswalk, traffic-light state comes from the nearest intersection ahead, responder ETA matches drive speed, the insurance deductible uses the correct player side and is marked paid, a parked player car hit while the officer is on foot is property damage (not player driving fault), pedestrian hits require ahead/lateral geometry, and accidents no longer auto-erase injury/help after 24 seconds. Bathroom/toilet/gym are walkable: the wardrobe collider ends before the toilet, the gym target is on the mat approach, and approach/target points are tested against colliders. Officer hit by a car: he falls, is injured (non-graphic blood, energy loss), cannot walk, the companion stays and helps, ambulance/police dispatch, the accident panel/report/insurance stay consistent, and he recovers via the hospital emergency entrance with Dr. Sara Lindner. Cars drive disciplined right-hand lanes: closed lane-centre loops, lateral lane correction, indicators before turns, stop lines, queue gaps by speed/length, no opposite-lane overtaking, seasonal grip. Citizens can steal cars (alarm, police stop, arrest, car returned, report reward) and the officer can steal civilian cars as well as police cars (stars, police pursuit, prison/fine loop preserved). The officer and companion enter every building interior through the door (missions open after entry, never instead of it). Hospital is a full standard: decorated exterior (main/emergency entrance, ambulance bay, barrier-free route, security post, assembly point) and interior with reception/triage, emergency, pharmacy, security (EG), ward, doctor, dental (OG1), surgery, maternity (OG2), bed elevator with floor selector, living staff/patients, eight security missions, walkable entry/exit and LOD thresholds for the S23. Hospital GLB audit: the registry entry is still planned/enabled:false/licenseStatus unverified, so no unclear-licence model is loaded; the procedural hospital stays, the r128 loader requires an injected GLTFLoader, LOD 28/55/95. Character appearance/uniform system covers citizen, security, police, army, fire, priest and mafia; civilian clothing varies deterministically by age (child/teen/adult/elderly), job and weather/season (raincoat/umbrella, winter coat/scarf/gloves, fog reflective vest, summer light clothes) in 2D, panels and labels. Server-authoritative world time/seasons architecture: Supabase `world_clock` singleton + `world_time_v1` RPC (local SQL `supabase-v2-2/schema_world_time_v1.sql`, not deployed), median offset sync, monotonic interpolation, offline fallback honestly marked, one city day = 600 real seconds, year = 360 days, season = 90 days, deterministic seeded weather, snow and season-aware daylight; weather/time buttons explain instead of setting time locally. Dynamic emergency incidents (accident, collapse, fire, car theft, suspicious bag, lost child, heat, ice, storm, crowd) are seeded by server world day/season/weather with secure→alarm→help→document→handover steps and anti-farm rewards. City crime faction war (Issue #13): three factions, territory and daily tension; the officer never joins or takes bribes — protect citizens, observe safely, report to police/prosecutor, tension falls with police pressure. Autonomous AI citizens (Issue #14): utility needs (sleep/food/work/social/safety/fun/health) by time/weather/season/morale, deterministic goals, relationships and officer trust shown when talking. Elections/protests/festivals (Issue #15): mayor election every 90 world days with secret vote, peaceful protest protected as a basic right (Art. 8 GG) with de-escalation missions, seasonal festivals with crowd-safety missions. Christmas/New Year (Issue #16): tree, lights, winter market and missions 20 Dec–1 Jan, automatically removed 2 January; Silvester fireworks season 27–31 Dec with the main show 31 Dec 18:00–1 Jan 01:00 and safety rules. Audit priorities P0 HUD/reward, accident/officer, lanes/theft, interiors/hospital, appearance/clothing, world time, incidents; P1 Hbf/train, tests/CI, hospital GLB; P2 GLB sample after licence + S23 test. Visible labels/cache/save unified to v130 (save migrates v129/v128/…; XP/money/stage preserved). Standalone rebuilt at v130 (personal face photo inside — share carefully). Tests pass locally; cloud WebGL and Samsung S23 Ultra visual confirmation still required after any authorised publish. Not published.

# Fachkraft Slide Academy v129 — realistic accidents, pedestrian safety, driving laws, daily life/gym/combat, HUD fix (local, not published)

v129 makes Goldstadt traffic physically realistic: oriented vehicle bodies (OBB) collide with closing speed and mass-based delta-v, damage percentage/parts/repair cost, smoke/fuel leak/airbag, occupant injury, fault (distracted phone driver, red-light runner, rear-end distance, speeding, shared fault), Haftpflicht/Kasko insurance with €300 deductible, police/ambulance/fire/tow dispatch driving to the scene with beacons, six correct help steps (secure scene, 112/110, first aid, photos/witnesses, insurance, report), a bilingual simulated Unfallbericht with claim number, saved accident history, blocked lanes and following traffic braking. Pedestrians cross at the crosswalk: normal drivers stop and honk, the player has a honk button/H key, a phone-distracted pedestrian or distracted/fast driver can cause a fall with visible non-graphic blood pool, pressure-bandage first aid, ambulance/police, hospital transport and report; no deaths. Driving laws are taught and enforced in simulation: 50 km/h city limit, red-light stop, distance, pedestrian priority, phone ban, seatbelt, accident duties, simplified training fines/Flensburg points/driving ban and a saved driving record (NEEDS_LEGAL_REVIEW, not an official Bußgeldkatalog). House life is visible and usable in 3D and 2D/cloud: bathroom/shower and toilet with signs/fixtures, tired/sleep on the bed, needs (energy/WC/hygiene), companion and citizens using toilet/bathroom/sleeping when tired, and an apartment gym (bench, barbell, dumbbells, punching bag, bike) with daily training that raises officer strength/level. Interactions add punch, kick, guard/defense (§32 Notwehr), lawful temporary arrest (§127 StPO conditions) and luggage search only with consent/danger/police, with protocol and rewards for correct legal help. Cloud HUD overlap/clipping is fixed with a compact HUD, true destination/Hbf row whose edges meet at centre without overlap, stacked nav/toast/wanted, quickbar below HUD, right action column clear of Hbf, five-column car controls above thumb controls, panel above buttons, and narrow/low-height variants. Visible labels/cache/save unified to v130 (save migrates v128/v127/…; XP/money/stage preserved; storage keys unchanged). Standalone `ihk-wohnung-3d.html` rebuilt at v130 (contains personal face photo — share carefully). Tests pass locally; cloud WebGL and real-phone (S23 Ultra) visual confirmation still required after any authorised publish. Not published.

# Fachkraft Slide Academy v128 — cloud v127 fixes: mafia visible, HUD, buttons (local, not published)

v128 fixes the cloud v127 defects. Mafia is now visible/findable: big-map pin **🕵️ مافیا · انبار دون ویتو / Mafia · Lager von Don Vito** at (70, 9.4), a real navigation destination (`mafia127`, gold route/arrow), a priority minimap label plus edge marker when off-view, and an ACT interaction at the warehouse that opens the Don Vito panel (15 members, observe/report missions; player still cannot join or take bribes). HUD: the Stadtkasse/mayor line no longer uses the panel-card style inside the narrow HUD column and is split by `hudBudgetLines128` into separate short lines — Stadtkasse balance, mayor Rayan Rashidi, tax/morale/crime-risk (fire as its own line) — so neither Stadtkasse nor mayor is clipped; population line shortened. Buttons clear of map labels: minimap top-centre, destination/Hbf buttons in one row below it, nav label below them, toast/wanted lower, quickbar moved below the HUD (was overlapping it), love/punch/weapon stacked at the right edge, panel above buttons. Visible labels/cache/save unified to v128 (save migrates v127/v126/…; XP/money/stage preserved; storage keys unchanged). Standalone `ihk-wohnung-3d.html` updated to v128 (contains personal face photo — share carefully). Tests pass locally; cloud WebGL and real-phone (S23 Ultra) visual confirmation still required after any authorised publish. Not published.

# Fachkraft Slide Academy v127 — Goldstadt services and people (local, not published)

v127 turns Goldstadt into a full city-services simulation. The player home is now **Officer Villa · ویلای افسر**; **Golden House · خانه طلایی** is the licensed adults-only (18+) venue with exactly six adult workers (Valentina, Roxana, Selin, Bianca, Noemi, Dalia), price **50 game euros**, consent/privacy/alarm rules, hygiene/condom/health supplies with stock/expiry checks, and regular 30-city-day health checks by **Dr. Sara Lindner** at the hospital (exterior security only, no explicit content or interior). Citizens and Golden House workers pay a simplified **19% game income tax** into the **Stadtkasse** (monthly tax €33,595, expenses €27,100, net €6,495, starting balance €250,000, ledger and honest note that real German income tax is progressive and 19% is the general VAT rate). **Goldstadt Bank** with manager **Sofia Klein** gives all 48 citizens and six workers checking/savings accounts (2% yearly savings interest) and player deposit/withdraw. Interim mayor is **Rayan Rashidi** (not Anna) with a 90-city-day mayoral election and player vote. Named authorities/people: prosecutor **Claudia Berger**, lawyer **Julian Krüger**, judge **Thomas Reiner**, police chief **Lena Meyer**, doctors Sara Lindner/Elias Hartmann, nurses Hanna/Nora/Maryam, army chief **General Markus Wolf**, taxi drivers Murat/Ali/Piotr, restaurant owner **Matteo Rossi**, mosque **Imam Karimi**. New/expanded places in panels, map pins, destinations, 3D and 2D/cloud fallback: bank, park/amusement park, sea/harbor with boats/ships, school, university, weekly market, airport runway 09/27 with flying planes, army barracks/soldiers/ranks/equipment/crisis Amtshilfe, humane refugee accommodation with six families (25 residents), yellow taxis, municipal cleaning with animated sweeper, stadium and **Goldstadt FC** (18 players with names/ages/shirt numbers, captain No. 9 Rayan Rashidi), fire station with HLF 20/six firefighters and deterministic random city fires that firefighters extinguish, cemetery/funerals, mosque, cinema, disco, Jobcenter, refugee citizenship grant/rejection/pending registry, library, museum, post office, mechanic repair shop, car shop and bicycle shop. Citizen morale and crime-risk factors, hotspots and remedies are modelled without nationality/refugee stereotyping. Fictional mafia **Don Vito Moretti** with exactly 15 members is an observe/report police-prosecutor investigation only (player cannot join or accept bribes), and extremist-individual missions are behaviour-based with no profiling. Visible labels/cache/save unified to v127 (save migrates v126/v125/…; XP/money/stage preserved; storage keys unchanged). Standalone `ihk-wohnung-3d.html` rebuilt at v127 (contains personal face photo — share carefully). Tests pass locally; cloud WebGL and real-phone (S23 Ultra) visual confirmation still required after any authorised publish. Not published.

# Fachkraft Slide Academy v126 — Goldstadt · شهر طلا (local, not published)

v126 names the living city **Goldstadt · شهر طلا** everywhere the player meets it: one shared `CITY_NAME126`/`cityName126(lang)` identity in `three3d.js`, the 3D HUD city-name line, city zone label (`Goldstadt · شهر طلا — district`), Goldstadt-Zentrum / مرکز شهر طلا district, exit-to-city button and arrival toast, city RP missions button/panel, minimap title/aria-label and big Goldstadt map, home Life Sim / 3D-world / crime-map buttons, crime-observation Goldstadt map heading, save-card city bit, and the page title/brand/footer. The superseded “Aftab Stadt / شهر آفتاب” name is not used. Visible labels/cache/save are unified to v126 (save migrates v125/v124/…; XP/money/stage preserved; storage keys unchanged), the 48 named citizens from v125 remain, and standalone `ihk-wohnung-3d.html` is rebuilt at v126 with the same Goldstadt identity (contains personal face photo — share carefully). Tests pass locally; cloud WebGL and real-phone (S23 Ultra) visual confirmation still required after any authorised publish. Not published.

# Fachkraft Slide Academy v125 — 48 named citizens (local, not published)

v126 (continued) adds Goldstadt family life: 16 married couples with 14 children (population 62 = 48 adults + 14 children, 16 singles), deterministic marriage/birth/population growth with caps (36 children / 96 population), citizen ageing (30 city days = 1 year, ages shown in talk panel, family panel and registry), a citizen ID registry (Melderegister simulation: fictional GOLD-ID, full name, age/birth year, job, fictional Goldstadt address, marital status, spouse/children/parents for every adult and child), and marriage ceremonies at the Rathaus/Standesamt with Frau Weber (legal registration) and in the new Goldstadt church with Father Matthias / پدر ماتیاس in priest clothing (black cassock/Talar, white collar/Kollar, gold stole/Stola, cross; church = celebration/blessing, legal marriage at the Standesamt first), with a simulated ceremony document. Children are visible in 3D and 2D walking beside a parent, sized by age with name/age labels. The city day now lasts 10 real minutes (1440 game minutes / 600 real seconds) with day/night cycle; each new city day advances families/ageing. Cloud/2D fix: citizens and traffic now exist and move in the 2D fallback too (`ensureCityLife2D126`), traffic lights at every intersection with east-west/north-south phases and cars stopping at the stop line on red (3D + 2D), HUD population line and single-source balances refreshed on the HUD tick including the prison panel, one currency (50 € fine, no $50). A licensed adults-only Rotlicht district (18+) is added as exterior only with classy neon facade and six exterior security missions (age check, privacy/no filming, drunk-guest de-escalation, worker-safety alarm, human-trafficking suspicion → police, emergency exit) — no explicit content and no interior. Tests pass locally; cloud WebGL and real-phone (S23 Ultra) visual confirmation still required after any authorised publish. Not published.


v125 more than doubles the living-city crowd from 22 to **48 named citizens** (26 female, 22 male), adding Maryam, Reza, Fatima, Ali, Zahra, Hassan, Leila, Karim, Yasmin, Ibrahim, Ayşe, Emre, Zeynep, Mehmet, Elif, Ivan, Olga, Piotr, Katarzyna, Linh, Priya, Amara, Mateo, Lucia, Hans and Greta — each with Persian name, job (fa/de), personality, home and workplace, so dialogue, routines, memory and reactions work for them exactly like the original roster. `CITIZEN_FEMALE125`/`citizenIsFemale125` is now the single source for female silhouettes in both 3D and 2D (the old hardcoded 11-name lists are gone). Spawns are spread deterministically along sidewalk route segments via `citizenSpawn125` instead of stacking on waypoints (all 48 spawn points distinct), safe/2D-fallback mode now shows 24 citizens (was 12), and citizens beyond 78 m are culled from drawing (`CITIZEN_CULL125`) on top of the existing LOD so the bigger crowd stays phone-friendly. Visible labels/cache/save unified to v125 (save migrates v124/v123/…; XP/money/stage preserved; storage keys unchanged). Standalone `ihk-wohnung-3d.html` updated to v125 with the same roster (contains personal face photo — share carefully). Tests pass locally (171 precache + v125 citizen tests); cloud WebGL and real-phone (S23 Ultra) visual/performance confirmation still required after any authorised publish. Not published.

# Fachkraft Slide Academy v124 — cloud import button, language, ID overlay (local, not published)

v124 fixes the v123 cloud import-button/language/ID-overlay issues: backup import is now an equal button-style label beside export (`.save-actions`), the native English file-picker control is visually hidden (accessible, focus-within outline) so it can no longer stretch/wrap/cover the export button, and the picker also accepts `text/plain` for Android/cloud pickers that grey out JSON. Language: saved language is validated (invalid → Persian), `setLang` only accepts fa/de, the header toggle announces `aria-pressed` with `lang=fa/de` and stays compact at ≤420px without squeezing the brand, and the save card + officer ID card follow the chosen UI language (German-first/dir=ltr in Deutsch mode, Persian-first otherwise, both languages still visible). ID overlay: the 360° badge now sits below the card instead of over the barcode/hologram, shine/watermark stay behind content, and the back face fills the card height. Visible labels/cache/save unified to v124 (save migrates v123/v122/…; XP/money/stage preserved; storage keys unchanged). Standalone `ihk-wohnung-3d.html` version-bumped v124 (contains personal face photo — share carefully). Tests pass locally; cloud WebGL and real-phone (S23 Ultra) visual confirmation still required after any authorised publish. Not published.

# Fachkraft Slide Academy v123 — cloud RTL bidi, ID card, backup import (local, not published)

v123 fixes the v122 cloud RTL/bidi, ID-card and import issues: every explicitly directed run is now a bidi isolate (`[dir=ltr]/[dir=rtl]{unicode-bidi:isolate}` plus `<bdi>`), so German words, § references, numbers and € amounts inside Persian text can no longer reorder or mirror. The officer ID card (Dienstausweis v123) is Persian-first (`dir=rtl lang=fa`) with German labels isolated (`lang=de`), Persian digits on both sides of level/XP/energy fractions (`faNum123`, no mixed Latin/Persian digit flip), isolated salary/XP runs, a back face that scrolls instead of clipping on short screens, and keyboard flip (focus + Enter/Space) beside drag/button. Backup import is robust: a UTF-8 BOM or surrounding whitespace no longer breaks JSON parsing, empty backups are rejected, restore is a true replace (known keys absent from the backup are removed instead of silently keeping newer progress, which made imports look ignored), a storage failure mid-import rolls back to the previous entries, the file picker accepts `.json` by extension as well as MIME type, reads via FileReader when `File.text()` is missing, resets the input so re-picking the same file after a failure fires again, and confirms before replacing progress. Export checksum is computed over exactly the exported entries. Visible labels/cache/save unified to v123 (save migrates v122/v121/…; XP/money/stage preserved; storage keys unchanged). Standalone `ihk-wohnung-3d.html` rebuilt v123 (contains personal face photo — share carefully). Tests pass locally; cloud WebGL and real-phone (S23 Ultra) visual confirmation still required after any authorised publish. Not published.

# Fachkraft Slide Academy v122 — cloud labels, duplicate cards, RTL (local, not published)

v122 fixes the v121 cloud label/duplicate-card/RTL issues: the duplicated v121 helper block in `three3d.js` (freshBalance/mapLabelLayout/routeCard defined twice) is removed so exactly one definition set remains; minimap labels are deduplicated (`dedupeLabels122`, emoji-insensitive, destination label wins over the same building label) before the priority layout, the fixed Hbf/Gericht boxes that duplicated their building/destination labels are gone (edge markers stay), and canvas labels set `direction="ltr"` so the RTL page cannot mirror them. Duplicate cards are removed across registries (`dedupeCards122`/`destKey122` with dest-/living- prefixes and police→polizei, bus→hbf, security-hq→office aliases): big-map pin cards are deduplicated, building destinations already in DESTS (academy/supermarket/mall/home/Hbf/police/hospital/…) are no longer added a second time, and mission/building destination lookup falls back via `destIndex122`. RTL: text panels/route cards/reward/prison/tablet are RTL-first with Persian start-aligned and German `dir=ltr` spans isolated (`unicode-bidi:isolate`), route-card grid stays two columns on phone (one column only ≤360px), and `bidiLabel122` isolates German/§ references inside mixed labels. Stale visible labels (inner v107 section headings, v112 house/life-sim, v121 home/HUD/wardrobe/income) are unified to v122; storage keys are unchanged. Visible labels/cache/save unified to v122 (save migrates v121/v120/…; XP/money/stage preserved). Standalone `ihk-wohnung-3d.html` rebuilt v122 (contains personal face photo — share carefully). Tests pass locally; cloud WebGL and real-phone (S23 Ultra) visual confirmation still required after any authorised publish. Not published.

# Fachkraft Slide Academy v121 — cloud stale balances, labels, route cards (local, not published)

v121 fixes the v120 cloud stale-balance/label/route-card issues: balances now come from the freshest source (`freshBalance121`: newest `updatedAt` wins, ties go to the persisted wallet, then in-memory GameWallet, then the range save), wallet writes stamp `updatedAt` and broadcast `ihk-wallet-changed`, GameWallet reloads a newer persisted wallet before every read/mutation (other surface/tab/standalone can no longer be overwritten by a stale in-memory copy), spend/energy operations refresh the HUD in every branch, and every open surface (HUD, wardrobe, armory, tablet economy, reward dialog, route card) carries a live `data-balance121`/`data-energy121` value refreshed on the HUD tick and on `storage` events. Minimap labels use measured text widths and one priority layout pass (`mapLabelLayout121`) including the destination label: labels try offsets around their anchor, the destination is always visible, and a label that cannot fit without overlap is hidden instead of stacked unreadable; the nav label is clamped to two lines and stale visible v107 labels (Dienstausweis/Starterpaket/Tagesbonus/Mein Haus) are unified to v121. Route cards (`routeCard121`) show only the remaining legs with remaining metres that sum to the total, name the intermediate exit first when indoors, show no fake distance indoors, mark the current destination, and the hospital pin now resolves to its destination (`pinDestId121`, it silently kept the old destination in v120); pin cards are a responsive grid (two columns, one on phone) and no longer mutate the shared pin registry. Visible labels/cache/save unified to v121 (save migrates v120/v119/v118/…; XP/money/stage preserved). Standalone `ihk-wohnung-3d.html` rebuilt v121 (contains personal face photo — share carefully). Tests pass locally; cloud WebGL and real-phone (S23 Ultra) visual confirmation still required after any authorised publish. Not published.

## Fachkraft Slide Academy v120 — cloud map labels, route, reward dialog (local, not published)

v120 fixes the v119 cloud map/route/reward/dialog issues: minimap building and destination labels are clamped pills laid out without overlap or clipping; a gold dashed two-leg route line (player → corner → destination pin) is drawn on the minimap, the nav label shows remaining route metres plus the next Persian/German step, the gold arrow follows the next route point, and the big city map shows the current route steps with pins sorted by route distance and wrapped labels. Rewards now use a dedicated closable reward dialog (separate from toast/companion) showing +XP/+€ and single-source balances, with already-claimed/capped states; a daily claim is no longer burned when nothing was actually given, partial daily-cap rewards say so, and quiz options disable after a correct answer (wrong choice disables only itself, retry stays). One dialog at a time: reward > panel > toast > companion, so companion dialogue never covers reward/panel/toast. Visible labels/cache/save unified to v120 (save migrates v119/v118/…; XP/money/stage preserved). Standalone `ihk-wohnung-3d.html` rebuilt v120 (contains personal face photo — share carefully). Tests pass locally; cloud WebGL and real-phone (S23 Ultra) visual confirmation still required after any authorised publish. Not published.

## Fachkraft Slide Academy v119 — cloud v118 fixes: Hbf findable, labels/HUD/text (local, not published)

v119 fixes the cloud v118 audit: Hbf is now findable everywhere — 🚉 Hbf quick button and labeled big city map (minimap click opens the overview with Hbf/police/academy/supermarket/mall/hospital pins and distances, zoom inside the map), Hbf + police edge markers on the minimap when off-view, Hbf pin on the crime-observation city map, and Hbf/police as officer destinations. Police-car button now reads “Einsteigen (unerlaubt, +2 Sterne)” instead of “stehlen” (mechanic and wanted stars unchanged). Visible version labels unified to v119 (home, wardrobe, HUD, virtual life, crime/report dialogs; storage keys unchanged, save migrates v118/v117/v116/v115/v114). HUD: nav/target label visible again under the destination/Hbf buttons, toast/wanted restacked below it, minimap clickable, clear 2D (kein WebGL) / 3D WebGL mode badge in the HUD. Virtual-life hero portraits no longer cover the German text. Arrow keys + WASD move via one normalized keyboard vector and no longer scroll the page. Radio position uses bidi-safe “(x=…, z=…)” so RTL cannot flip the coordinates. Standalone `ihk-wohnung-3d.html` rebuilt v119 (contains personal face photo — share carefully). Tests pass locally; cloud WebGL and real-phone (S23 Ultra) visual confirmation still required after any authorised publish. Not published.

## v118 (previous)

v116 fixes the cloud v114 flat look: responsive crisp 2D fallback
(desktop/cloud sees a whole street, phone portrait readable, DPR canvas);
roads with lane dashes/edge lines/crosswalks/traffic lights; buildings
painter-sorted with floor bands, side windows, storefront glass, entrance
steps and sign above the roof; detailed 2D people (readable face, cap,
vest stripes, radio/bodycam/handcuffs/shoes, citizen gender/skin/hair/
clothes variety); own patrol car + highlighted parked police cars visible
in cloud; richer apartment/academy/prison interiors; wardrobe two-figure
officer+partner preview and panels auto-close on scene transfer; final
HUD stack (minimap/destination/toast/wanted, radio/prompt/steal/car
controls) with driving/prison competing HUD hidden. Includes v115
building GLB registry/loader/manager/LOD/license audit/fallback
(buildings-v115.js, assets/buildings/README.md): 24 planned entries,
0 enabled/loadable, no third-party model downloaded or license-verified,
procedural city remains the fallback. Migration from v115,
XP/money/stage untouched. Cloud + Samsung S23 Ultra visual check still
required; not published.

## v115 (previous)

Building GLB registry/loader/manager/LOD/license audit/fallback plus
retained cloud fixes; see v116 note above.

## v114 (previous) — cloud v112 fixes

v114 fixes the cloud (2D fallback) findings on top of v113 characters:
2D buildings culled offscreen with fa·de sign pills on the facade,
sidewalks, awnings and street trees (no loose road labels); 2D cars
front-follows-travel heading (was mirrored on north–south roads),
mirrors/door seams/plate and POLIZEI/TAXI/ambulance-cross/fire-ladder
kinds, offscreen culling; wardrobe preview header (officer + partner,
equipped icons/names, sticky close) with scroll position preserved on
equip; companion dialog auto-closes after 5 s, has a ✕ button and never
covers an open panel; prison is non-modal so both walk behind the bars,
2D cell/bed/toilet labels as pills, bars drawn over the characters;
balances single-source (GameWallet > wallet-shop > range, standalone
syncs wallet-shop) on HUD/prison/armory/tablet; scrollable sheets opt
back into touch-action:pan-y (overlay joystick lock no longer blocks
wardrobe/tablet scrolling). Migration from v113, XP/money/stage
untouched. Cloud + Samsung S23 Ultra visual check still required.

## v113 (previous)

v113 characters (characters-v113.js, standard in
CHARACTER_VISUAL_QUALITY_STANDARD.md): original Nintendo-inspired
Stylized 3D art direction (no copied assets). Four reference characters
— male officer (pompadour, beard, full kit), female officer (long hair,
skirt uniform, full kit), male citizen, female citizen — plus police
variants and deterministic citizen variety (skin/hair/outfit/accessory/
height/build, seeded by id, no duplicated NPCs). Expressive faces (big
eyes, lashes, blush, smile), visible equipment (cap, radio, bodycam,
vest, badge, duty belt, flashlight, handcuffs, first-aid, holster),
pose clips idle/walk/run/talk/wave/punch/kick/guard/handcuff/sit,
expressions + blinking; player punch, partner talk, citizen talk wired.
Same animator skeleton/attach points; v107 builders remain fallback;
optional GLB drop-in unchanged. Migration from v112, XP/money/stage
untouched. Cloud + Samsung S23 Ultra visual check still required.

## v112 (previous)

v112 modular equipment (equipment-v112.js): registry of 29 items in 12
slots with attach points (head/chest/back/belt/thigh/hands/knees/feet/
sleeves/forearm), procedural 3D renderer attaching each equipped item to
the officer + partner joints, wardrobe inventory UI (equip/unequip,
locked items unlock by course XP), 5 presets (patrol/academy/medic/gala/
night) + 3 custom preset slots, save ihk-equipment-v112 in unified save.
Includes v111 buildings/cars/cloud fixes. Migration from v111.

v112 buildings + cars + cloud fixes: main-street buildings are full solid
blocks (mall/security-HQ had no body), saturated facades, framed windows,
floor bands, storefronts; realistic cars everywhere (shaped body, glass
cabin/windshield, 4 wheels with hub/spokes in arches, bumpers, grille,
head/taillights, mirrors, plates) for police/patrol/traffic; 2D cloud
fallback bright with pseudo-3D facades, car-shaped cars, small full
figures; XP single source ihk-course-xp-v1 on main + standalone; prison
annex + sign at police station, prison minimap mapping/marker; HUD
no-overlap final cascade. Migration from v110, XP/money/stage untouched.

Priority systems first (before further 3D upgrades):
- Radio teammate HUD: partner status, Elias dispatch / Julia police
  channel, district, server-score queue, quick position/backup/report.
- Mission tablet (📱): home, missions, security contracts, team/radio,
  server scoring. Five security contracts with objectives, reputation
  requirement and once-per-day idempotent payment.
- Server scoring with idempotency: every scored mission/event/story/
  contract is written to a persistent outbox with one stable
  `client_attempt_id`; retries reuse the same key. SQL migration
  `supabase-v2-2/schema_city_rp_v1.sql` (`submit_city_mission_v1`)
  recomputes rewards from an allowlist, unique (user, key) and
  (user, kind, ref, day), replay returns `idempotent_replay=true`.
  Not live: needs Supabase Project URL + anon key + user JWT through
  the secure flow; never service_role in the frontend. Offline scores
  stay safely queued locally and are never double-awarded.

Open world RP city (existing three3d extended, progress preserved):
- Districts centre/commercial/security/residential/industrial/
  transport/park; 24 registry buildings drive 3D, colliders, minimap,
  navigation and missions. Enterable police/fire/hospital/café/
  restaurant/warehouse/bus station with interiors; park/plaza/parking.
- Modern realistic minimalism, PBR materials (glass/metal/painted),
  muted palette, clean signs, shared materials for phone performance.
- 22 intelligent citizens: identity, job, personality, daily routine,
  memory/attitude, contextual Persian/German dialogue, incident
  reactions, LOD labels/animation. Traffic routes with traffic-light
  and pedestrian stopping; taxi/ambulance/fire/police vehicles.
- 10 city missions with legal basis, career/story chapters, team
  radio, reputation, economy, random events.
- Day/night + clear/cloudy/rain/fog, lamps, rain points, faces stay
  readable at night. Minimap zoom 1/2/3 with real coordinates.
- Optional GLB characters under `assets/characters/` with silent
  procedural fallback (see that folder's README). No GLB files yet.
- Characters bigger (scale 1.62, head 1.95); woman clearly feminine:
  long hair to the waist, A-line skirt with gold hem, fitted jacket,
  narrower shoulders/waist; officer broad chest/shoulders, trousers.
- Wardrobe & equipment clearly visible in the house (hanging uniforms,
  vest, radio, handcuffs, torch, first aid, boots) plus a wardrobe
  panel; exit to the city clearly marked with glowing green frame,
  sign, floor arrows, quickbar button and minimap marker.
- HUD no-overlap layout: stats top-left, minimap top-centre,
  close/face top-right, quickbar left, actions right, radio HUD
  bottom-centre above controls; redundant buttons moved into tablet.
- Save migration from v105 (`ihk-city-rp-v107` in unified save);
  XP/money/stage untouched. Legal content NEEDS_LEGAL_REVIEW,
  not official IHK. NOT published yet — phone/cloud test first.

# Fachkraft Slide Academy v105 — Steal a police car, drive & escape

- Officer + partner can steal either parked blue police car in the
  street: ENTER button (or ACT beside the car), both get in together,
  wanted stars +2 and the smart police chase starts. Crashing the
  stolen car adds another star (cooldown). Escape by driving/hiding
  until stars decay; arrest/prison/$50 fine unchanged. The stolen car
  stays where you park it when both get out.
- Car controls panel (own car and stolen police car): ◀ LEFT, ▲ GAS,
  ▼ BRAKE (then reverse), RIGHT ▶, 🔑 START, ⏹ STOP, 🚨 SIREN
  (red/blue lights + two-tone siren), 🚪 EXIT with partner. Engine
  sound cranks, idles and revs with gas/speed; no gas with engine off.
- v104 blue police cars / v103 officer+partner unchanged. Save
  migration from v104; XP/stage untouched.

## v104 — Blue police cars in the street

- Police cars (chase, armoured and two parked in the street) now match
  the blue uniform image: slate-blue body, gold side stripe, gold star
  badge on both doors and the hood, gold hubcaps, white POLIZEI lettering
  with gold frame, big red/blue light bar plus front/rear strobes
  flashing alternately. Parked cars flash in the street even without a
  wanted level. 2D fallback/minimap show blue body, gold badge/stripe
  and red/blue lights too.
- v103 officer + female partner (same big scale, blue uniform, long
  feminine hair) and wanted RP unchanged. Save migration from v103.

## v103 — Blue big-head security officer + female partner

- Officer and partner redesigned like the uploaded reference
  (1000306774): same big scale (×1.45) and proportions for both —
  oversized egg head (×1.85) with blue head band, slate-blue uniform
  (#2f4d7d), gold epaulettes/shoulder cord/cuffs/buckle, tie, chest
  pockets with gold trim, big pale C-hands, chunky arms/legs, thigh
  cargo pockets, segmented shin guards, big rounded blue shoes.
- Partner is a female character at exactly the officer's size: long
  feminine hair flowing to the waist (back + side strands, gold hair
  clip), female blue uniform with A-line skirt panel + gold hem,
  gold waist ring and collar trim. Face photos/hair identity kept.
- Wanted RP from v102 unchanged: stars, smart police chase, prison,
  $50 fine. Save migration from v102 preserved; XP/stage untouched.

## v102 — Wanted RP: police chase, stars, prison

- Weapon misuse in the city (🔫 button) or punching citizens/police raises
  wanted stars ★☆☆☆☆ → ★★★★★. Lawful target practice in the house range
  stays legal; no XP is ever deducted.
- Smart police AI escalates: 1★ = 2 police + 1 patrol car, 2★ = 4 police +
  2 patrol cars with sirens, 3★ = 6 police + armoured car + automatic
  training weapons + roadblocks, 4★ = 8 police + 2 armoured cars + police
  helicopter with search spotlight, 5★ = 10 special police + 3 armoured
  cars + full encirclement. Officers intercept, flank, block exits, take
  cover and close the rear; cars intercept on lanes and form roadblocks.
- Police wear the uploaded reference look: royal-blue uniform, big peaked
  cap with gold band and large gold badge, gold chest badge/nameplate/
  epaulettes, black belt with gold buckle, blue trousers, black shoes.
- Escape by running/driving/hiding until stars decay; otherwise arrest,
  prison behind bars together for 2 minutes, or pay a $50 game fine.
  The barred door slides open and both restart automatically in the apartment.
- Characters are much larger (officer ×1.38, partner ×1.30, police ×1.28)
  with a closer camera (city 5.3 m, FOV 50, larger 2D fallback).
- Fixed sign2 scope bug that could throw during 3D init and force 2D fallback.
- Save/cache/asset versions bumped to v105 with v101 migration fallbacks.

## v100 — Technical Audit Fixes (not published yet)

- Service Worker precache deduplicated (`assets/notwehr.webp` / `assets/nothilfe.webp` duplicates removed, 164 entries), all precache paths validated by automated test, and install is resilient per-file (`Promise.allSettled`) so one missing asset cannot block PWA install/offline.
- Unified save schema version 2 with checksum, entry validation (known keys only, size cap, JSON validity), corrupt-entry restore from snapshot (not only missing keys), migration from v100 snapshot/keys, visible save/import errors in the home save card, and export/import backup JSON (`fachkraft-save-v100.json`) for independent backup/restore.
- Automated tests: `npm test` (`tests/audit.test.js`) checks precache duplicates/paths, index references, save schema/corrupt restore/export-import/error visibility, XP/content flags, and syntax of all root JS. CI workflow `.github/workflows/ci.yml` runs it on push/PR.
- XP separation: learning/mastery XP only from assessed learning, exam-style decisions and reviewed reports; fun/game rewards are separate fictional money/energy and never prove IHK mastery or exam readiness. Game rank is not exam readiness.
- Content source flags: `NEEDS_LEGAL_REVIEW`, `officialIhk:false` — educational paraphrase; verify StGB/BGB/StPO/GewO/BewachV against current official sources. Supabase remains development-only, not operational multi-device sync.
- One current version **v100**; cache `fachkraft-slides-v100`. Not published, not phone-verified.

## v100 — Macro Writing + Incident Report Registration + Police Handover

- New Persian/German section **Makro-Schreiben & Ereignisbericht**: seven templates (fresh theft/§127 temporary detention, de-escalation, Hausrecht, lost child, blocked emergency exit/fire, first aid, shift handover), one-tap macro sentences with Persian under German, 5W fields, Sachverhalt, Maßnahmen, Polizeiübergabe, evidence, result and signature.
- Reports are registered and saved on-device in `ihk-incident-reports-v100`, included in the unified snapshot; saved reports can be reopened, copied, downloaded as TXT, printed/PDF or deleted with confirmation.
- Quality checklist (date/time, place, complete 5W, Sachverhalt, Maßnahmen, police/result, signature) plus a separate crime/legal-conditions accuracy check. XP/game money (+10 XP, +200 €, each template once per Berlin day) is awarded only when the report is at least 70/100 **and** the crime and all legal conditions are written accurately (for §127: fresh crime, flight or unknown identity, proportionate measure, police called immediately, handover and evidence).
- On accurate registration a police-car scene plays with siren: the police car arrives, the officer hands over the suspect, the suspect is taken into the car and the police car leaves.
- Exact past-exam cases are selectable in the report section: Sommer 2024 Konzert/Einkaufszentrum, Krankenhaus, Winter 2025/26 Freizeitpark/Konzert/Club-Disco, Sommer 2025 Werkschutz/Festival/Bar/Park. Selecting a case fills place, charge, legal basis and conditions; **Announce charge & conditions to suspect** speaks the German announcement, shows Persian underneath and writes it into the report. Accuracy/XP requires this announcement.
- One current version **v100**; cache `fachkraft-slides-v100`; snapshot/companion/citizen missions migrate from v89 without orphaning progress. Standalone version labels updated. Not yet phone-verified.

## v89 — Citizen Fachkraft Training + City Missions

- Officer and girlfriend together interact with citizens in the city and run Fachkraft training scenarios with townspeople: de-escalation, Hausrecht, fresh theft with temporary detention/handcuffs only under §127 StPO legal conditions (fresh crime + flight or unknown identity, proportionate, call police immediately and hand over), lost child, blocked emergency exit and first aid.
- Each scenario has two Persian/German dialogue decisions with citizen speech and companion support; wrong answers explain and allow retry with no XP deduction. Correct completion earns XP + fictional game money with daily anti-farm caps.
- Daily city mission: three exam-like incidents in sequence, 10 points each, progress/score saved, completion bonus +10 XP and 300 € game money. Citizen training button in HUD, citizen interact points in city, destination arrow to Bürger-Training.
- One current version **v89**; cache `fachkraft-slides-v89`; companion/snapshot migrate from v88 without orphaning progress. Standalone rebuilt and embeds face photo — share carefully. Not yet phone-verified.

## v88 — Fachkraft Academy in the City

- New Fachkraft für Schutz und Sicherheit training academy building in the city and on the minimap/destination arrow. Officer and girlfriend enter together into interior lobby/classrooms (Recht, Verhalten, Konzept/WiSo/Kunde) with whiteboards, desks, teachers and mission board. They attend class together; officer answers German/Persian questions and earns XP + fictional game money (daily anti-farm caps, wrong answer no XP deduction). Academy missions included. One current version **v88**; cache `fachkraft-slides-v88`; progress migrates from v88. Not yet phone-verified.

## v88 — Couple Together Everywhere + In-House Weapon & Shooting Rooms

- Both game characters updated from the uploaded couple reference: muscular officer in a fitted black shirt with vest and gold chest badge, slick pompadour and short beard; female companion with black high ponytail and professional closed black security uniform. Cropped professional avatars/poster (`assets/couple-poster.webp`, `assets/officer-couple-avatar.webp`, `assets/companion-avatar.webp`, face/thumb crops) are used in profile, home, HUD, participants/games, market/car, missions and range. Not sexualised.
- Man and woman are together everywhere: home/rooms, city, market/shopping, garage/car/driving, armory/range, missions, profile/ID, Hokm/Nard/PuzzleArcade/mini-games, Life Sim/Virtual Life and the 3D world (follow, walk/run, sit, dialogue, cinema, range).
- House now has an in-house weapon room and an in-house shooting room: enter together, pick a purchased weapon from the training cabinet (free training pistol; scoped rifle bought in the armory/house; AK only via the existing 750 XP / 12,000 € market collection), then enter the shooting room together and shoot only at the moving target with exact click/tap aim, hand/weapon following the aim, muzzle flash, shell, recoil marker, realistic WebAudio shot/reload sounds, ammo/spare mags/reload, score/best and a daily-capped fictional reward. Ownership/selection is shared with the 3D armory via `ihk-3d-range-v79`; companion state migrates `ihk-companion-v88` → `ihk-companion-v88`; unified snapshot migrates v85 → v88 without orphaning progress.
- 3D appearance is closer to the reference (broader muscular torso/arms, fitted black shirt, gold badge, officer face crop, companion ponytail/face crop, German+Iran sleeve patches retained). Honest limit: still a procedural low-poly PWA character with photo-face shells, not a photorealistic GLB/PUBG model. Optional fun only: targets only, no people, no real licence and no IHK-core progression. One current version **v88** everywhere; cache `fachkraft-slides-v88` including couple assets. Standalone embeds both faces/poster — share carefully. Not yet phone-verified on the Samsung S23 Ultra.

## v85 — Companion Always Beside the Officer + Fallen/Shadow Visibility Fix

- Urgent root-cause fix for the v84 phone screenshot (XP 135, state Fallen, character only a shadow): physics is now sanitised every frame — corrupt/NaN position, height, vertical velocity, delta-time, heading or camera yaw can no longer strand the officer below the floor or in a permanent Fallen state. Gravity/fall speed are clamped, airborne time is capped, spawn/restore always starts standing on the floor (y=0, grounded), impossible heights auto-recover to the floor, render position/scale are watchdog-checked, and the camera keeps the jumping officer framed with a larger minimum distance. Node visible/physics tests pass: corrupt spawn recovery, jump-and-land, impossible-fall recovery.
- Female companion always beside the officer in the 3D apartment/home, city street, armory, shooting range and 24-second cinematic, plus the 2D offline fallback. She follows on his right side, walks/runs with a mature gait, sits beside him (sofa/desk/bed/car), teleports with him between home and city, and speaks Persian/German dialogue lines by context (home/city/range/sit/study) in a bubble with her photo; tap her HUD chip to talk.
- Same face/hair/black uniform as the uploaded reference photo: `assets/companion-avatar.webp` (professional head-and-shoulders crop), `assets/companion-face.webp` (curved photo-face shell in 3D) and `assets/companion-thumb.webp` (HUD/range thumb), worn professionally — closed black security shirt, vest, trousers, boots, headset, radio, SECURITY patch, German flag patch with Iran flag patch below it on both upper arms. Not sexualised. Standalone embeds her face/thumb — share carefully.
- Realistic photo avatar in the 3D HUD chip + dialogue bubble, home save card, officer profile (Participants) and armory card, with live zone/sitting/talk count.
- Companion state (position, zone, heading, phase, sitting, dialogue line/context, talk count) saved in `ihk-companion-v88`, included in the unified snapshot; snapshot migrated from v84 without orphaning progress. One current version **v85** everywhere; service-worker cache `fachkraft-slides-v85` including the companion assets. Honest limit: procedural low-poly PWA character with a real face-photo shell, not a photorealistic GLB/PUBG model. Not yet phone-verified — both officer and companion visibility must be confirmed on the Samsung S23 Ultra.

## v84 — Realistic Shooting Range + 24s Cinematic + Character Visibility Fix + Luxury House
- Exact aim everywhere: drag to aim (hand + weapon smoothly follow the aim point), tap/click shoots exactly at that point — no spread, no crosshair drift. Fire button shoots at the current crosshair; ADS tap converts to the exact world point.
- Realistic range operation: layered WebAudio pistol/AK/scoped shots (crack, muzzle blast, chest thump, indoor reverb, slide/bolt cycle, brass shell tink), star muzzle flash + smoke, tracer, recoil climb + slide cycling, spinning ejected shells that bounce, torn-paper hit holes, target swing, staged reload (mag out → mag in → rack) with synced sounds and animation, auto-reload on empty.
- 24-second skippable cinematic in the armory: officer enters (door + footsteps), equips headset/vest/gloves, picks up the selected weapon, inserts magazine and racks, aims, shoots, reloads, shoots again, salutes. Persian/German captions, progress bar, natural shot/equip/reload sounds, +10 XP and 500 € game money once per Berlin day (anti-farming caps kept).
- Mini-game target range upgraded the same way: hand + pistol rotate/lean toward the aim, tap shoots exactly there, realistic pistol sound, muzzle flash and ejecting shell.
- Urgent visibility fix: character could appear invisible (only shadow) in the apartment. Stored height is now clamped positive (no scale-flip face culling), avatar colours validated, animated meshes are frustum-culling-free, opaque and double-sided, black uniform gets an emissive lift + gold rim light + brighter hemisphere, camera is clamped inside the apartment with a minimum player distance and snaps on the first frame instead of clipping through the body/walls. A per-frame watchdog keeps the character visible and resets corrupt positions.
- Luxury house progression: 25 furniture/lighting/decor/equipment items in visible tiers 1–4 (LED lighting, fireplace, wall aquarium, home cinema, smart kitchen, sauna/spa, focus pod, car lift, EV charger…), each XP-locked and bought with game money earned from answering questions. Placed items now appear inside the room scene with tier labels, lighting items visibly brighten the room (glow overlay), tier 3/4 rooms get gold frames, and a luxury-score dashboard (Basic → Comfort → Luxury → Royal Black Gold) shows progress to the next tier. House study questions expanded to 12 across all IHK domains; correct answers give XP + game money once per question (anti-farming), all saved in `ihk-house-v1` and the unified snapshot.
- One current version **v84** everywhere; service-worker cache `fachkraft-slides-v84`; unified-save snapshot migrated from v83 without orphaning progress. Optional fun only: targets, no people, no real licence, not IHK-core progression.

## v83 — One Unified Version + Automatic Save + Human-Like Character

- All confusing older visible version labels unified to the single current **v83** across home buttons, section headers, HUD, standalone title and asset query strings. Historical changelog entries below remain history only.
- One current service-worker cache (`fachkraft-slides-v83`); activation deletes every older cache. SW registered with `updateViaCache:"none"`.
- New `save.js` unified automatic save: existing module storage keys are preserved (no progress orphaned), missing keys are restored from the `ihk-unified-save-v83` snapshot, and stage/progress/XP/money/energy/position/avatar/life-sim state are re-snapshotted on change (2 s), page hide and close. Home shows a Persian/German “نسخه واحد v83 · ذخیره خودکار فعال” status card with XP/money/energy/zone.
- 3D position save now includes camera pitch/state, is validated/clamped on restore, saves every second and on pagehide/visibility-hidden; standalone restart intentionally forgets the backup position entry. Standalone `ihk-wohnung-3d.html` embeds the same unified save and auto-opens.
- Human-like character (procedural PWA limit): pore/noise skin texture with warm subsurface tint and clearcoat/sheen, brow ridge, jaw angles, chin, nose bridge/wings/nostrils, philtrum and lips, ears, Adam's apple and trapezius, layered hair strands with irregular hairline and sideburns, grey-mixed beard strands with mouth visible, adult proportions, slight forward posture and human asymmetry, uneven breathing with chest expansion and shoulder rise, mature walk with pelvis/leg sway and counter-rotating torso. Honest limit: still a procedural low-poly PWA character with a real face-photo shell, not a photorealistic GLB/PUBG model. Not yet phone-verified.

## v82 — Detailed Tactical Character: Anatomy, Clothing, Boots

- Body anatomy precisely modelled (procedural): pectorals/abdomen, deltoids/biceps/triceps, forearm flexors/extensors, glutes/hip flexors, quadriceps/hamstrings/adductors, calves/shins, natural proportions kept (~1.82 units, head ~1/7.5), real face photo shell kept.
- Tactical clothing detail: shirt centre seam + stitching, vest side panels/cummerbund/shoulder straps with buckles, full MOLLE grid front/back, triple mag pouches with flaps/straps/buttons/stitching, admin pouch, chest pockets with flaps/buttons, gold zipper with teeth, backpack with upper/lower pockets, zips, compression straps, drag handle and hydration tube.
- Duty belt with loops, framed gold buckle, belt pouches with flaps, training holster, dump pouch and carabiner; trousers with fly seam/stitching, slash pockets, cargo pockets with flaps/buttons/stitching and outer seams.
- Gloves with palm, knuckle guard, four fingers, thumb and wrist strap; watch with face; segmented knee pads with straps; bloused trouser cuffs.
- Tactical boots precisely built: outsole with tread lugs, heel block, toe cap, vamp, ankle shaft, padded collar, tongue, criss-cross laces with gold eyelets, stitching and pull loop. Range-canvas officer gains legs, cargo pocket, knee pads, laced boots, belt pouches, mag pouches and backpack.
- Animator indices preserved (elbow = arm children[3], knee = leg children[2]); version/cache bumped to v82; storage keys unchanged. Honest limit: still procedural low-poly PWA character, not a photorealistic GLB/PUBG model. Not yet phone-verified.

## v81 — Urgent Fix: Touch Direction, Cone Head, Black Tactical Officer

- Left/right touch fixed: joystick right now moves to camera/screen right (movement X sign was mirrored; tap-floor inverse corrected to match). Camera swipe unchanged (drag right = look right, as in the uploaded prototype).
- Huge cone head fixed: hair sphere scale.y was overwritten to 1 (unit sphere), producing the tall cone in the phone screenshot; now scaled proportionally, fringe reduced, saved mohawk migrates to short hair.
- Childish blue/green uniform removed: default and saved-avatar migration to black tactical uniform/vest (old non-black colours reset), black MOLLE vest with mag pouches and backpack, black gloves, knee pads, range headset with mic, radio kept.
- German flag patch kept on both upper arms and Iran flag patch added below it on both arms (3D curved patches + 2D fallback), per reference image.
- AK now held in hands in 3D near the armory/range with aiming pose; range canvas is now an indoor black-gold range with the officer (headset, patches, black uniform) holding the selected gun with black gloves.
- Walking footstep sounds synced to gait phase (alternate feet, louder/sharper when running/sprinting, silent while sitting/airborne/UI open); door open/close sounds (latch, hinge creak, thud) on apartment door, home door, wardrobe and armory cabinet. WebAudio, respects mute.
- Version/cache bumped to v81; storage keys unchanged. Honest limit: still procedural low-poly PWA character, not a photorealistic GLB/PUBG model; real face photo shell kept. Not yet phone-verified.

## v80 — German Flag Sleeve Patch

- German flag patch (black-red-gold, gold border) added on both upper arms of the 3D character, curved around the outer sleeve so it follows arm swing/animation; placement/colours per the reference image (procedural canvas texture, reference image itself not embedded). Also drawn on both arms in the 2D offline fallback and in standalone `ihk-wohnung-3d.html`.
- Version/cache bumped to v80; storage keys unchanged so progress/avatar/rewards are preserved. Not yet phone-verified.

## v79 — House Armory + Optional Shooting Range (uploaded prototype integrated)

- Uploaded house/range HTML inspected safely (24,640 bytes; only external ref Three.js r128 CDN; no other network calls found). Its features integrated into the existing 3D overlay, preserving joystick/camera/RUN/JUMP/CROUCH/SIT/ACT, real face photo, natural character/environment and storage keys.
- Apartment gains a training armory cabinet (east wall, target rings, collider) with ACT interaction; armory panel: training pistol (free, 7), AK Kalashnikov (30, auto) behind the existing market collection lock (750 XP / 12,000 € — uploaded 300 € bypass not used), scoped training rifle (5) buy 7,000 € / sell back half. Fictional game money via GameWallet (standalone: local save).
- Optional 60-second canvas shooting range: moving ring target with holes, drag aim, tap-to-fire, ADS zoom (scoped reticle for rifle), reload 1.6s with 3 spare mags, hold-to-fire auto for AK, recoil/muzzle flash/shells/particles, WebAudio shot/hit/reload sounds, ammo pips, score/hits HUD. Energy cost 10. Reward is fictional euros (score×5, session cap 1,500) plus 5 XP once daily, best score saved; targets only, no people.
- Tap-floor-to-walk and face-view button (previously standalone-only) now in the main overlay too; bed/fridge interactions actually restore energy. Standalone `ihk-wohnung-3d.html` regenerated from v79 code (close button restarts; contains the personal face photo — share carefully). Not yet phone-verified.
- World rewards: desk study +10 XP/200 €, office→mall mission +20 XP/500 €, patrol start/return/car +5 XP/100 € each, wardrobe/fridge/sofa +50 €, sleep +100 €, range completion +5 XP once daily + game euros. Connected to CourseXP (module caps) and GameWallet; HUD updates immediately. Anti-farming: each action once per Berlin day, world XP cap 30/day, world euro cap 1,500/day, range euro cap 3,000/day; repeats pay nothing.
- Mature realistic animation: blended walk/run/sprint with knee lift in swing-through, elbow drive, hip roll/yaw, counter-rotating torso, head stabilisation, turn lean, landing dip, jump/fall/crouch/sit poses, idle weight shift and breathing; all joints damped, no snapping.
- Chic black-gold environment upgrade (not the simple uploaded look): charcoal panelled walls with gold trim, dark walnut floor, black-gold rug, gold ring ceiling light and sconces, night-city window with curtains, headboard/cushions/gold pillows, mirror wardrobe, floor lamp, dusk city with lit windows, gold SECURITY/MALL signs, sidewalk planters.

## v78 — Real Face Photo + Natural 3D

- `face.js` defines `window.FACE` (uploaded 280x294 face photo) loaded before `three3d.js`; standalone `ihk-wohnung-3d.html` embeds it — share carefully, it contains a personal face photo.
- Curved sphere-shell face with source UV mapping (centre 130,135; scales 115/145), canvas feathered edges blending into skin, procedural face fallback if photo fails. Controls preserved (joystick, camera swipe, tap-floor + face view in standalone).
- Realistic proportions/materials, ACES lighting, soft shadows, wood/wall/rug canvas textures.

## v77 — Natural 3D Officer + Apartment Lighting/Textures

Procedural Three.js officer rebuilt with natural proportions: tapered torso, segmented arms/legs with hands and boots, detailed face (eye whites/iris/pupil/highlight, lids, brows, nose, lips, ears, cheekbones), layered hair and salt-and-pepper jaw beard, SECURITY chest patch, epaulettes, radio with antenna, belt pouches and watch. Apartment gained procedural canvas textures (wood-plank floor, subtle wall, patterned rug), warm ceiling/desk point lights with emissive shades, window fill light, ACES tone mapping, skirting boards and picture frames. Standalone `ihk-wohnung-3d.html` regenerated with the same character/scene (tap-floor walk and face view kept). Storage keys unchanged so saved progress/avatar survive. Not yet phone-verified.

## v76 — Optional AK Kalashnikov Collection Item
Market adds `AK Kalaschnikow · Sammlerstück / کلاشینکف AK · آیتم کلکسیونی` in the separate **Optionale Spaß-Sammlung / کلکسیون اختیاری سرگرمی** category: realistic supplied image (`assets/market-ak-kalashnikov.webp`) with existing drag/swipe 360° rotation, fictional price 12,000 € and 750 XP lock, Persian/German detail. It is optional fun/collection only and does not count toward IHK core progression, rank, medals, missions, or any real weapon licence.

## v75 — Three.js Third-Person Prototype (Phase 1)
Playable security officer in apartment + city street: virtual joystick, camera swipe, RUN/JUMP/CROUCH/SIT/ACT, movement state machine (idle/walk/run/sprint/jump/fall/land/crouch/sit/stand/interact), AABB collision, character customization (hair/beard/skin/uniform/vest/height, 3 save slots), apartment interactions (bed/desk/wardrobe/fridge/sofa/door), patrol car with engine sound, adaptive quality (pixel-ratio + shadow scaling), progress + avatar saved in localStorage. Three.js r128 loads lazily from CDN (cdnjs, jsDelivr fallback); offline/no-WebGL runs a playable 2D fallback with identical controls. Persian/German bilingual HUD. Not PUBG/Unity quality — procedural low-poly prototype inside the PWA.

# Iman Rashidi · Fachkraft Slide Academy (IDK Academy)

Simple Persian-German slide teaching for **Fachkraft für Schutz und Sicherheit**, IWCF model only:
module list 1-5 → chapter menu (Welcome / Module Introduction / Chapters / Module Conclusion / Final Exam / Thank You)
→ one slide at a time with labelled diagram scene (arrows + Persian/German labels), explanation, voice/autoplay,
knowledge-check question per chapter, final exam, progress bar, Back/Next, Save & Close, all modules/chapters/finals unlocked.

No certificate, no registration, no extra modes. Internal training only — kein offizielles IHK-Zertifikat.

Law module expanded: StGB property/person/public-order crimes, Rechtfertigungsgründe, BGB rights, Schuldfähigkeit (underage, alcohol/drugs, mental illness, Vollrausch). Each law slide has labelled German→Persian scene parts, paragraph, Persian+German explanation, correct guard behaviour, exam trick and its own question.

## Real scenario photos
Beautiful realistic photos with German→Persian labelled overlay chips, paragraph and guard behaviour:
`assets/theft.webp` (Diebstahl §242), `assets/forced-entry.webp` (Hausfriedensbruch §123),
`assets/fire.webp` (Feuer/Notruf 112), `assets/arrest-127.webp` (vorläufige Festnahme §127 StPO),
`assets/drunk-schuld.webp` (Alkohol/Schuldfähigkeit §§20–21, Vollrausch §323a),
`assets/notwehr.webp` (Notwehr §32 StGB), `assets/nothilfe.webp` (Nothilfe §32 StGB and Defensiver Notstand §228 BGB, dog danger),
`assets/notstand-34.webp` (Rechtfertigender Notstand §34 StGB, rescue through glass door),
`assets/aggressiver-notstand-904.webp` (Aggressiver Notstand §904 BGB, neighbour's ladder).
Separate individual slides: Notwehr §32, Nothilfe §32, Notstand §34, Aggressiver Notstand §904 BGB,
Defensiver Notstand §228 BGB, Selbsthilfe §229 BGB, vorläufige Festnahme §127 StPO — each with labelled
German→Persian parts, paragraph, explanation, guard behaviour, exam trick, memory shortcut and question.
No emoji/sticker visuals: every slide shows a topic-mapped real scenario photo (9 assets) or an animated CSS scene with moving guard/thief/fire/alarm/chart/scale/customer figures and German→Persian labels.
Cache/service worker: v8, photos included for offline use.


## Exam-level written tasks + App No. 2
Short multiple-choice checks replaced by situational written Fachkraft tasks: Persian+German scenario, sub-questions a/b/c, points, German writing fields, full-sentence model answers with paragraph/reasoning, Persian explanation, common mistakes and self-scoring rubric. Chapter tasks and timed written final exams (official module durations in metadata). Installable as **Fachkraft Slide Academy 2** with distinct gold “2” icon, install button and Chrome/iPhone instructions. Cache v8.

Voice v8: robust Android Chrome speechSynthesis — user-gesture buttons, voiceschanged loading,
fa-IR with ar/default fallback (visible status + install hint, no blocking alert), chunked text,
cancel/resume workaround, speaking/error status line, Persian/German test buttons on the home screen.
Autoplay reads Persian then German, advances, and stops at written exercises and exams.

Umgang mit Menschen v8: 11 new exam-level chapters in Situationsgerechtes Verhalten — drunk at train station, disco door, store detective/shoplifter, aggressive person, mocking/insulting guard, refugee accommodation conflict, queue, lost child, disabled person, racist insult, group pressure. Each with real photo (train/disco/accommodation/lost child + existing assets) or animated scene, German→Persian labels, explanation, paragraph, correct behaviour, exam trick, memory shortcut, ready German exam sentences and written a/b/c task with points, model answer and rubric; plus 2 final-exam tasks. Cache v8.

Umgang mit Menschen v9: 3 more exam scenarios — inexperienced colleague + group attack + drunk agitator, stadium entrance crowd pressure, ticket control/train companion fare evader. Real photos colleague-group/stadium-crowd/ticket-control, labels, paragraph, behaviour, trick, memory, a/b/c 20 points model/rubric. Cache v9.

Umgang mit Menschen v10: reception forced entry angry visitor scenario, real photo reception-forced, labels, paragraph, behaviour, trick, memory, a/b/c 20 points model/rubric. Cache v10.

## Umgang mit Menschen – Deeskalation Game (v14)
15 levels, stress bar, German dialogue with Persian help, Herr Weber analysis (4-Ohren-Modell, Eskalationsstufen, Ich-Botschaften), animated expressions, score. German exam writing at the end of every level: write first, keyword check (found/missing, German+Persian), score /20, side-by-side comparison with IHK model answer and Persian explanation; best writing score saved on device. Files: game.js, game.css.

Character exam cases v13: Marcus Becker (Diebstahl §242 StGB, Besitzwehr §859 BGB, vorläufige Festnahme §127 StPO), Kevin Schulz (Alkohol, Hausrecht/Besitzdiener §§855/859 BGB, Beleidigung §185, Hausfriedensbruch §123, Notwehr §32 StGB), Timo Wagner (Arbeitsunfall/Wegeunfall §8 SGB VII, Verbandbuch, Unfallanzeige §193, Sicherheitsbeauftragter §22, DGUV Vorschrift 1 und 23), Lena Meyer (Sachbeschädigung §303, Hausfriedensbruch §123, Besitzdiener §855 BGB, Spurensicherung) and Dr. Arnold (fremder Ausweis, §281/§267 StGB as suspicion, Datenschutz/Social Engineering). Each case has 4 dialogue decisions, stress/score, Herr Weber analysis, German writing /20 and IHK model answer with TOP prevention. Cache v13.

Character exam cases v14: Sophia Wolf (Betrug §263 StGB vs. Trickdiebstahl §242, Beweissicherung, §127 StPO), Lukas Klein (Unterschlagung §246, keine eigenmächtige Spind-/Handy-Durchsuchung, Datenschutz/Codes), Viktor Kovac (Nötigung §240, Bedrohung §241, stiller Alarm/NSL, Video sichern), Hannah Zimmermann (Erste Hilfe/112/AED, unterlassene Hilfeleistung §323c, Filmen §201a) and Dennis Kraus (Missbrauch/Beeinträchtigung von Notrufeinrichtungen §145, Sachbeschädigung §303, Fluchtweg/Spurensicherung). Each case has 4 dialogue decisions, stress/score, Herr Weber analysis, German writing /20 and IHK model answer with TOP prevention. Cache v14.

Security team v17: Sara Lindner (Deeskalation), Thomas Müller (Recht), Murat Yilmaz (TOP/SGB VII), consult button in every round, Deeskalation/Rechtssicherheit skill bars saved on phone, and 24 golden-sentence flashcards E-R-M-D-P with flip, known marking and Persian translation. Cache v18.

Strafanzeige legal panel v18: every one of the 15 game cases has a collapsible/expanded legal panel with crime name, case elements, exact paragraphs, Strafantrag vs. Offizialdelikt, suspect rights (silence, lawyer, interpreter, exculpatory evidence), how to reject the accusation, interactive lawyer/deny choices, and guard limits. Cache v18.


## v20 Security Academy
Optimized cinematic 3D mode (CSS 3D + lightweight canvas): Academy vocabulary, Law Simulator, realistic missions, timed written exam, instructor voice, performance and adaptive weak-topic training.

## v21 Game unlocked for control
All 15 story-game stages are open for control/testing (no sequential lock). The home screen shows prominent **GAME** and **MISSION 01 · Streifendienst** buttons at the top. Cache v21.

## v22 Kriminalanalyse Academy
Three missions (Ladendiebstahl, Einbruch/Tatortanalyse, Crime Pattern Analysis) with animated speaking characters, German dialogue with Persian help, important IHK exam note and ready-to-write sentence under every dialogue, free German writing, 100-point scoring (Delikt 20, Beweisanalyse 20, Rechtswissen 25, Entscheidung 20, Deutsch 15), error categories (Rechts-/Analyse-/Beweis-/Sprach-/Entscheidungsfehler), and Junior Investigator / Security Analyst / Senior Security Officer levels. Cache v22.


## v23 Semantic writing scoring
Writing is scored by meaning across Game, Mission/Streifendienst and Kriminalanalyse: synonyms, paraphrases, word order changes, stemming and small spelling differences count; the exact model sentence is not required. Negated prohibited actions are distinguished from positive actions. Cache v23.

## v24 All modules unlocked
All 5 modules, every chapter, Module Conclusion, Final Exam and Thank You are open for control/testing; no Locked badge and Next is never disabled by score (scoring/pass marking still works). Cache v24.

## v25 Security Business Simulator
Three scenarios — Objektschutz, Veranstaltungsschutz, Verkauf von Sicherheitsdienstleistungen — each with realistic photo/3D-tilt cards, speaking customer dialogue with Persian help and IHK exam note + ready sentence under every line, and the mandatory IHK 6-stage Sicherheitskonzept (Informationssammlung, Risikoanalyse with probability×damage matrix, Schutzzieldefinition, Maßnahmenkatalog TOP with risk-coverage check, Kostenrechnung, Empfehlung). Interactive calculator shows every step: Personalstunden (example 4×8×30=960 Std. × 25 € = 24.000 €), Nacht-/Sonn-/Feiertagszuschläge, Sachkosten, Verwaltung, Gewinn, Netto, 19 % Umsatzsteuer, Brutto, Einmalkosten and first-month total, plus own-calculation check. Generates training Angebot and Rechnung (fictional IDK Security Training GmbH, TRAINING watermark, hypothetical rates, not legally valid) and explains Angebot vs. Rechnung. Customer objections with professional defence, free German writing per stage with semantic scoring /100 and Gold only from 85. Files: business.js, business.css. Cache v25.

## v26 Technik & Sicherheitskonzept
New Technik module for Konzept analysis: 10 systems — Videoüberwachung/Kamera (PTZ, Nachtsicht, toter Winkel, DSGVO), Schranke & Zufahrt (Poller, Kennzeichenerkennung, Notöffnung, Feuerwehrzufahrt), Überfallmeldeanlage ÜMA (stiller Alarm, NSL, Täterbeschreibung), Einbruchmeldeanlage EMA (Bewegungs-/Öffnungs-/Glasbruchmelder, scharf/unscharf, Sabotageschutz, Fehlalarm, Intervention), Brandmeldeanlage & Alarmierung (112, Rettungswege, Räumung), Schlösser/Türen (RC2/RC3, Mehrfachverriegelung, Panikschloss, Schlüsselmanagement), Zaun & Perimeterschutz (Übersteigschutz, Beleuchtung, Sichtachse), Zutrittskontrolle (Ausweis, RFID, PIN, Biometrie, Drehkreuz, Besucherliste), Personal & Einsatzmittel (Funk, Wachbuch, Wächterkontrollsystem, PSA, AED, Dienstausweis §34a GewO) and Konzept-Analyse TOP (Schwachstellen, Wartung, USV, Redundanz, Kosten-Nutzen). Each system: realistic photo card, speaking character (Herr Yilmaz) with German line + Persian help, important IHK exam note and ready-to-write sentence under the dialogue, parts DE→FA with audio, weaknesses, duty checks and a Konzept sentence. Konzept-Analyse trainer (Lagerhalle bei Nacht): choose measures, live risk-coverage check for Einbruch/Diebstahl/Überfall/Zutritt/Brand/Vandalismus, free German Maßnahmenkatalog with semantic scoring /100 (coverage 30, Risiko 15, Technik 20, Organisation 15, Personal 10, TOP/Begründung 10; paraphrases count, exact model wording not required). 8-question Technik quiz. Entry buttons on home screen and in Academy nav. Files: technik.js, technik.css. Cache v26.


## v27 Realistic characters on every slide
Cartoon/stick figures removed. Four new photorealistic customer scenes (greeting with happy/curious customer, concerned needs consultation, skeptical price objection, satisfied agreement) show the security sales officer and customer with real faces, clothing, handshake/body language and emotion. Every module slide now resolves to a realistic scenario photo (no animated CSS people), with role + emotion bar (DE/FA) under the faces. Game/Kriminalanalyse/Academy/Technik character overlays use realistic portrait crops instead of SVG/CSS faces or emoji. Cache v27.


## v28 Exact Security Catalog for the customer
New exact catalog (catalog.js/catalog.css) with 16 real-photo positions in four groups: Personal (Objektschutz, Empfang/Zutritt, Einsatzleiter, Veranstaltungsschutz), Kameras (Dome, PTZ, Bullet-Nachtsicht, Leitstelle/NVR), Zutritt & Alarm (Schranke, Drehkreuz/RFID, EMA, ÜMA) and Ausrüstung (Funk, Wächterkontrollsystem/Tablet, AED/Erste Hilfe, Zaun/Tor/Beleuchtung). Four new photorealistic catalog sheets: assets/catalog-personnel.webp, catalog-cameras.webp, catalog-access-alarm.webp, catalog-equipment.webp; each card shows one quadrant photo, article code, German name, Persian meaning, specification, customer explanation/exam note, exact hypothetical net unit price and billing type. Quantities are editable with +/- and direct input; personnel also has total Einsatzstunden/Monat and shows Kräfte × Stunden × Satz. Three customer presets (Objektschutz Fabrik/Lager, Veranstaltung 3.000 Gäste, Verkauf Büro) preload exact quantities: e.g. Objektschutz 2 Kräfte + 1 Einsatzleiter, 12 Kameras (6 Dome + 2 PTZ + 4 Bullet) plus NVR, Schranke, Drehkreuz, EMA, 2× ÜMA, Funk, patrol system, AED and 120 m fence. Live summary shows Kräfte, Kameras, chosen positions, monthly net, one-time net, 19% VAT, monthly gross and first-month gross; full Kostenaufstellung lists every selected position with quantity, unit price, monthly/one-time and line total. Customer presentation mode shows chosen photo positions and a ready German sales sentence; catalog is linked from home, Academy nav, Business home and Konzept stages Maßnahmen/Kosten/Empfehlung, and selected catalog positions are appended to training Angebot/Rechnung. Prices are hypothetical training prices, not market rates. Cache v28.


## v29 WiSo Dual Exam Learning
New WiSo module (wiso.js/wiso.css) for Wirtschafts- und Sozialkunde with dual question formats: gebundene Aufgaben (single choice, multiple correct answers, matching/classification and calculation choices with feedback on every option) and ungebundene Aufgaben (free German writing with Nennen/Beschreiben/Erklären/Begründen/Berechnen/Vergleichen prompts, model answer only after the learner's attempt, semantic scoring by meaning/synonyms/paraphrase — exact model wording not required). Curriculum covers all 21 topics: Arbeitsrecht, Ausbildungsvertrag, Arbeitsvertrag, Tarifvertrag, Betriebsrat, Kündigungsschutz, Sozialversicherung, Kranken-, Renten-, Arbeitslosen- and Pflegeversicherung, gesetzliche Unfallversicherung, Steuern/Lohnabrechnung, Wirtschaftskreislauf, Angebot und Nachfrage, Unternehmensformen, Rechte/Pflichten of Arbeitnehmer and Arbeitgeber, Arbeitsschutz, Mitbestimmung and wirtschaftliche Grundbegriffe. Every topic follows the 9-step cycle: realistic photo introduction, maximum five new vocabulary items DE→FA with audio, simple German explanation with Persian translation and security-work example, understanding check, closed question, open German writing, correction with technical/terminology/structure/clarity subscores, spaced repetition of weak/missed concepts, and examination. Four new photorealistic 2×2 sheets (assets/wiso-work.webp, wiso-social.webp, wiso-economy.webp, wiso-law.webp) show contract signing, Ausbildung, Betriebsrat, payroll, doctor/pension/job-centre/care scenes, market/company/Arbeitsschutz scenes and labour-law negotiations; each topic card uses its matching quadrant. Mastery is Bronze (assisted), Silver (independent open answer ≥60) and Gold (≥85 with closed question correct), saved on device with weak-topic repetition due dates. Separate 60-minute WiSo exam simulation is German only with no Persian translation or hints before submission, configurable practice mix (12+4, 15+5 or 18+6 closed/open; no official split invented), question overview/navigation, separate technical-knowledge and German-writing scores, and full explanations/model answers after submission. Entry buttons on home screen, Academy nav and Academy home; all topics unlocked. Cache v30.


## v30 Persian crime/legal names
Every German crime and legal term shown in dialogue, Herr Weber analysis, legal panels and exam notes now displays its Persian name beside it, including paragraph references such as §243 StGB (سرقت مشدد), §303 StGB (تخریب مال دیگری), §123 StGB (ورود/ماندن غیرمجاز در محل) and §127 StPO (دستگیری موقت توسط هر شخص). A shared legal-fa dictionary/annotator covers crimes, justification grounds, procedure, evidence, guard limits and security-concept terminology; ready-to-write German sentences keep the German term first with the Persian meaning in gold parentheses. Cache v30.

## v31 Simple Persian under German learning text
Every German learning question, option, explanation, ready sentence and model answer now shows a simple Persian translation directly underneath (`ترجمه ساده:`), regardless of the FA/DE toggle. This covers the five slide modules (scenario, sub-questions, options, feedback, rubric and model), story game/Kriminalanalyse/Business/Technik/Catalog, Academy vocabulary/law/quiz, and all 21 WiSo topics: closed question + every option, open task, missed concepts and model answer. The timed WiSo exam simulation itself stays German-only before submission by design; after submission its questions, options, explanations and model answers also show Persian underneath. Files: fa-under.js, fa-under.css. Cache v31.

## v32 Legal Academy — StGB, Rechtfertigung, BGB, StPO separate
New Legal Academy (legal.js/legal.css) with four strictly separate departments so criminal law, justification grounds, civil law and criminal procedure are never mixed: StGB (18 offences incl. Diebstahl §242, Unterschlagung §246, Raub §249, räuberische Erpressung §255, Betrug §263, Sachbeschädigung §303, Hausfriedensbruch §123, Körperverletzung §§223–224, Freiheitsberaubung §239, Nötigung §240, Bedrohung §241, Beleidigung §185, unterlassene Hilfeleistung §323c, Urkundenfälschung §267, §248b, Hehlerei §259, Brandstiftung §§306 ff.), Rechtfertigungsgründe (Notwehr §32, Notstand §34, Selbsthilfe §§229–231 BGB, vorläufige Festnahme §127 StPO, Einwilligung, mutmaßliche Einwilligung, Rechtfertigung/Entschuldigung/Schuld), BGB (Besitz/Eigentum, Besitzdiener §855, verbotene Eigenmacht §858, Besitzwehr §859, §§861–862, Herausgabe §985, Schadensersatz §823, Pflichtverletzung §280, unerlaubte Handlung, vertragliche Haftung, Hausrecht roles) and StPO (§127 Abs. 1, Strafanzeige/Strafantrag, Verdacht vs. Tatsachen/Beweise, Beschuldigtenrechte and guard limits). Every one of the 40 lessons has a realistic photo, simple German with Persian underneath, maximum five vocabulary items, realistic example, legal elements, distinction from similar concepts, evidence, what security may/may not do, exam trap, memory aid, closed IHK question with feedback and open German writing scored semantically by meaning/synonyms/paraphrase (exact model wording not required) with technical/terminology/structure/clarity subscores and model answer after the attempt. Includes the six-step legal reasoning formula (Sachverhalt → Rechtsfrage → Rechtsgrundlage → Voraussetzungen → Subsumtion → Ergebnis), seven comparison tables for exam traps, 12 criminal-case scenarios with closed choice plus open German legal examination, a 30-minute mixed legal exam (8 closed + 2 open), Bronze/Silver/Gold mastery per department, weak-lesson repetition and an on-device error database. Entry buttons on home screen, Academy nav and Academy home; all lessons/scenarios unlocked. Educational simplified law; official statutory text and police/court decisions prevail, security staff have no Hoheitsrechte. Cache v32.

## v33 Master Sicherheitskonzept & Business Simulator
Business upgraded to IHK Master level: every core measure is justified in the full A–H structure (Maßnahme, Risiko, Begründung, Kundennutzen, Wirtschaftlichkeit, consequence without the measure, cheaper alternative, recommendation) with simple Persian underneath, TOP principle (technisch/organisatorisch/personell) and risk treatment (reduzieren/vermeiden/übertragen/Restrisiko akzeptieren; no 100% crime-prevention promise). Calculation masterclass separates Arbeitnehmer-Bruttolohn, Arbeitgeber-Gesamtkosten, Stundenverrechnungssatz, Gewinn and Umsatzsteuer, with the step-by-step training example 4 × 8 × 30 = 960 Std. × 25 € = 24.000 € netto + 4.560 € USt. = 28.560 € brutto and an interactive calculator; rates are hypothetical/configurable, no statutory or tariff wage invented. Document training distinguishes Angebot, Kostenvoranschlag, Auftragsbestätigung and Rechnung with §14 UStG invoice requirements and fictional training data only. Customer negotiation simulator covers six objections (too expensive, why security at all, cameras only, why four staff, cheaper competitor, only two staff) with free German answers scored semantically by technical/legal/economic/benefit/communication criteria and model defence after the attempt. Twenty progressive business cases (small office, factory/Werkschutz, logistics, shopping centre, construction, concert, fair, football, hotel, parking, hospital, campus, refugee accommodation, station, club, jeweller, data centre, city festival, car dealership, pharma warehouse) each include customer briefing, information collection, risk analysis, protection goals, TOP measures, justification, cost calculation, negotiation objection and written German Konzept scored /100 with separate language subscore. Separate 90-minute timed Konzept examination with six IHK tasks, countdown/auto-submit, semantic scoring and short/full model answer; Bronze/Silver/Gold mastery and best scores saved on device. Entry from Business home, Academy home and app home; all cases unlocked. Cache v33.

## v34 Netto/Brutto-Prüfungsformeln im Verkauf
Sales/Business and Master Konzept now include a dedicated Netto ⇄ Brutto exam trainer with simple Persian underneath: Netto = 100%, 19% Umsatzsteuer, Brutto = 119%; forward Brutto = Netto × 1.19 and USt. = Netto × 0.19; reverse Netto = Brutto ÷ 1.19; VAT contained in Brutto = Brutto − Netto or Brutto × 19/119. It explicitly warns against the exam trap Brutto − 19%, shows a 100% + 19% visual bar, cent rounding, a two-way interactive calculator with configurable VAT rate and generated German price announcement (Nettobetrag, zuzüglich Umsatzsteuer, Bruttobetrag), spoken model sentence, exam writing order Personalstunden → Netto → Umsatzsteuer → Brutto → Kontrolle, and six checked exercises including reverse calculation, extracting contained VAT and monthly plus one-time first-month gross. Best exercise progress is saved on device; all content remains unlocked. Cache v34.

## v35 Worked calculation examples — paper, calculator and invoices
The Netto ⇄ Brutto trainer now teaches the arithmetic itself in simple Persian, not only the final formula: German Addition/Subtraktion/Multiplikation/Division terminology, column addition and subtraction with decimal commas and carrying/borrowing, percentage multiplication as Netto × 19 ÷ 100, and reverse division as Brutto ÷ 1,19 = Brutto × 100 ÷ 119. The requested 3,000.00 € gross invoice is worked completely by the 119-parts method and long division (300,000 ÷ 119): 2,521.01 € net + 478.99 € contained 19% VAT = 3,000.00 € gross, with the wrong Brutto − 19% method explicitly checked and rejected. Additional worked forward/reverse examples cover 1,000 €, 2,500 €, 8,500 €, 1,190 € and 5,950 €. Exact calculator key sequences are shown for gross-to-net, contained VAT, control multiplication and chained personnel hours, including decimal comma/dot differences and a warning not to rely on the ambiguous % key. Four fictional training invoices show personnel hours (2 × 8 × 20 × 25 € = 8,000 € net, 9,520 € gross), multiple service lines (6,500 € net, 7,735 € gross), a fixed 3,000 € gross amount broken back into net/VAT without adding VAT twice, and monthly plus one-time costs for the first and following months. Four new checked exercises bring the trainer to ten, including both parts of the 3,000 € case. Cache v35.



## v36 Dozenten-Akademie — personal IHK master teacher
New independent **Dozenten-Akademie – Dein persönlicher IHK-Meisterlehrer** (`dozenten.js`/`dozenten.css`), opened from the home screen and Security Academy. All five examination modules are taught from zero in simple German with Persian explanation under the German text: A Situationsgerechtes Verhalten, B Rechtsgrundlagen (StGB/BGB/StPO/GewO/BewachV/DSGVO kept separate), C WiSo, D Sicherheitskonzept/Kalkulation and E Kundengespräch — 4 lessons per module, 20 lessons total, each with a real scenario photo, technical term, simple German definition, Persian explanation, practical example with translation, critical examination points, trap, memory technique, closed knowledge check with feedback, and independent German written practice scored semantically (synonyms/paraphrases count, exact model wording not required) across technical knowledge, terminology, sentence structure and clarity. German and Persian voice buttons speak the lesson. Dedicated **Prüfungsentscheidende Punkte** trap lists per module plus IHK command words and answer formula. Adaptive learning profile on the phone: best score per lesson, spaced repetition scheduling (same day/1/3/7/14 days by score), due reviews, weakest lessons and an error bank. **Prüfungsantwort-Trainer** for all five modules gives three outputs — the learner's answer with missing concepts, a short examination answer and a professional model with Persian explanation — and each module has a Modulprüfung (4 closed + 1 open). Everything unlocked for control. Cache v36.


## v38 Musterfragen — past-paper practice and completeness audit
New Musterfragen section (`musterfragen.js`/`musterfragen.css`) from learner-supplied past-paper photos, paraphrased in simple German (no long verbatim exam text): Sommer 2024 Verhalten (concert 50 + shopping centre 50), hospital law case Fall 2 (50; cover/Fall 1 missing), Winter 2025/26 Recht Freizeitpark Fall 1 (50; Fall 2 missing), Winter 2025/26 Verhalten (concert 50 + club/disco 50), Sommer 2025 Verhalten (Werkschutz visible 44 + festival 50; 6 points unclear/missing) and Sommer 2025 Recht (bar 50 + park 50). Every task shows points, German scenario/task with simple Persian underneath in learning mode, write-German-first practice, semantic scoring by meaning/synonyms/paraphrase, simple model answer, professional model, Persian explanation, exam trap and key terms. Timed simulations are German-only until submission (60 min Verhalten, 90 min Recht, 45 min Winter Recht partial), then Persian and models are revealed. Completeness table in the app states missing Teil 2 (Konzept/WiSo/Kundengespräch absent from all batches), missing hospital cover/Fall 1, missing Winter Recht Fall 2 and the Sommer 2025 Werkschutz point gap. Audit of the sample batches: 59 uploaded files, 43 unique file hashes, 16 exact duplicate copies; duplicates entered once. All tasks unlocked. Cache v38.

## v38 · IHK-Formular / فرم دقیق IHK
- Exact-style exam form practice: Kopfleiste letter boxes, Bereich 45, Berufsnummer 6556, IHK-Nummer, Prüfungsnummer, Termin, Abschlussprüfung.
- Bereich selector: 1 Verhalten 60 Min. / 2 Rechtsgrundlagen 90 Min.; Teil 1, 2 Fälle, 100 Punkte.
- Bearbeitungshinweise summarized in own words, German with simple Persian underneath.
- Bewertung Fall 1 / Fall 2 / Gesamtpunktzahl, Prüfungsort/Datum, Unterschrift, Prüfungszeit survey 1/2/3.
- Answer pages per Fall/Aufgabe/Punkte with ruled lines; write on phone, autosave in localStorage, add/remove Aufgaben.
- Print/PDF and download of the filled form (standalone HTML). Generic practice layout, not an official IHK document.
- Blank PDF template: workspace/your_files/fachkraft-musterfragen/ihk-formular-vorlage.pdf

## v39 · Wichtige Wörter & Sätze / کلمات و جملات مهم
- New vocabulary section (`vocab.js`/`vocab.css`) inside Musterfragen, also linked from home and Security Academy.
- 136 terms and 136 ready exam sentences from past-paper topics: Verhalten 48, Recht 52, English tasks 20, exam command words 16.
- Every entry: German term (English phrase in the English group), Persian meaning, simple German definition with Persian underneath, ready German exam sentence with Persian underneath.
- Audio for term, German sentence and Persian; search German/Persian; all entries unlocked.
- Flashcard SRS with boxes 0–5 and review after 10 minutes / 1 / 3 / 7 / 14 / 30 days, saved on the phone.
- Semantic writing drill: write your own German sentence first, synonyms/paraphrase accepted, missed concepts and model sentence after submission.
- Separate PDF: workspace/your_files/fachkraft-musterfragen/wichtige-woerter-saetze-fa-de.pdf
- Editable sources: workspace/your_files/fachkraft-musterfragen/build_vocab.py, vocab-data.json and wichtige-woerter-saetze-fa-de.md
- Cache and versioned files v39. Existing Musterfragen/Dozenten/IHK-form progress keys are preserved.

## v40 — Musterfragen complete visible index
- Audit vs PDF data: 10 cases, 51 tasks, 494 points in both; no task was missing, but tasks were only reachable after opening a case.
- Musterfragen home now shows a 51/51 checklist, search, year/set filter chips (Sommer 2024, Sommer 2025 Verhalten/Recht, Winter 2025/26 Verhalten/Recht, Krankenhaus) and every task as a direct numbered row grouped by case.
- Home and Academy buttons state all 51 tasks. Cache/versioned files v40; progress keys preserved.

## Update v41 — Micro-Cards (v2.2 learning flow, local mode)
New **MICRO-CARDS** section (`micro.js`/`micro.css`): one task per screen for Sommer 2024
Verhalten 1a/1b/2a (+2b INCOMPLETE_SOURCE): Scenario with German TTS + Persian toggle →
max 5 vocabulary → Language Lab (sentence builder + cloze) → timed free-text/voice answer →
result. Scaffolding slider L1 full Persian / L2 tap-word translation / L3 100% German.
INCOMPLETE_SOURCE is marked "In Vorbereitung" in Learn and excluded from Exam mode.
Local semantic rubric grading separates content points (MET/PARTIAL/MISSED/CONTRADICTED,
anti keyword-stuffing) from German language score 0-100; attempts and FSRS-like review
scheduling for missed/partial criteria are stored on the phone and labelled local.
Supabase v2.2 package (schema/RLS/seed/integrity tests/Edge Function) lives in
`supabase-v2-2/`; it is NOT live until a Supabase project URL + anon key are provided
through the secure flow. Service-role key is server-env only, never in the frontend.
Cache v41.

## Update v42 — Learning Loop (v2.3)
**LEARNING LOOP** (`loop.js`): WHY (why_it_matters per criterion) → SCENARIO → contextual
VOCAB → LAB → first ATTEMPT (hint only, no full answer; max 2 retries) → DIAGNOSTIC
micro-check where the learner chooses the root cause (CONCEPT/VOCABULARY/GRAMMAR/
EXAM_TECHNIQUE) → REMEDIATION by cause (max 3 language errors) → GRADUAL REVEAL
beginner/exam/pro with max 3 new terms highlighted + Persian gloss → independent
TRANSFER gate in a new environment (1a club, 1b hospital, 2a mall; pass >=70%).
Adaptive scaffolding: 3 consecutive passes raise level (less help), 2 failures lower it.
Mirrors `supabase-v2-2/schema_v2_3_delta.sql`; local until Supabase is connected. Cache v42.

## Update v43 — Atomic Skills (v3.0) + Zusatzfragen
**ATOMIC SKILLS** (`atomic.js`): 7-step flow diagnostic → single skill → contrast
(good vs red flag) → rapid decision → speak/edit/template/write → transfer →
interleaved timed review; weekly Persian summary. Five **Zusatzfragen** (separate
from the 51 past-paper tasks): Taschenkontrolle (consent/police only), §127 StPO,
WiSo Arbeitnehmerpflichten, Konzept TOP categories, Hausrecht/Besitzdiener — each
with rubric, red-flag cap, contrast, sentence template, gradual beginner/exam/pro
reveal and transfer. Mirrors schema_v3_0_delta.sql + seed_extra_questions.sql in
`supabase-v2-2/`; local until Supabase connected. Cache v43.

## Update v44 — Standard questions corrected + 2b complete
Sommer 2024 **2b is now COMPLETE** (four panic factors, rubric 1+1+1+1=4) in
Micro-Cards and Learning Loop. Zusatzfragen corrected to: §132 StGB Amtsanmaßung
(pretending official authority; uniform-like clothing alone insufficient),
Betriebsvereinbarung (can regulate voluntary controls, never physical force),
emergency-exit marking (never cover unlawfully; secure/report/escalate, approved
alternative + authority only), EMA/NSL/intervention, §127 StPO. Cache v44.

## Update v45 — FSRS dashboard, weekly summary, interleaved timed exam
FSRS due dashboard (due/upcoming cards), weekly Persian summary, interleaved timed
exam mixing Micro-Cards + Zusatzfragen with rubric hidden pre-answer; Micro-Cards
Exam mode jumps straight to the timed attempt (no vocab/lab/rubric before answering).
Speech-to-text transcript stays editable before submit. Cache v45.

## Update v46 — Full 60/90 exam simulation + 51 standardized seed
Full exam simulation: Verhalten 60 min / Recht 90 min, German only, no diagnostic/
contrast/help, rubric and answers hidden until final submit, total timer, autosave,
final report across the 5 domains (Verhalten/Recht/WiSo/Konzept/Kundengespräch).
All 51 past-paper tasks standardized programmatically into
`supabase-v2-2/seed_all_51_standardized.sql` (+ JSON): rubric, atomic skill, contrast,
template, transfer, vocabulary per task. Cache v46.

## Update v47 — Prüfungsfallen (educational taxonomy)
Trap module (`traps.js`): multi-span tap, why, legal conditions, counterfactual,
separate scores (detection/legal/operator). Categories incl. Unsicherheits-Falle;
corrected §242/§127, §32 insult vs attack, Hausrecht delegation, §239 non-automatic,
operator scoring from rubric, absolute words as review prompt. Labelled educational
taxonomy, not official IHK; seeds AI_VARIANT / NEEDS_LEGAL_REVIEW. Cache v47.

## Update v48 — Mini-Games gamification
Four mini-games (`games.js`): Term Match, Legal Swipe (JA/NEIN/DEPENDS with
explanation, no binary oversimplification), Case Cloze, Sequence; daily 7-minute
mission, local XP with anti-repeat, in-game career ranks (not official), streak
with freeze, thumb-zone actions. Mirrors schema_gamification.sql. Cache v48.

## Update v51 — IHK HOKM (Das Sicherheitskartenspiel)
**IHK HOKM** (`hokm.js`/`hokm.css`): real Iranian Hokm on an emerald felt
table — you (bottom fan, thumb zone) + AI teammate Murat (top) vs AI
opponents Sara/Lena (sides, card backs only). Hand size 5 / **7 default
fast** / 13 classic; Hakem sees 3/4/5 cards and chooses trump
(♠ StGB, ♥ BGB/Hausrecht, ♦ StPO, ♣ GewO/BewachV); follow suit if
possible; question appears **after** playing the card (tap raises it,
Persian question modal); correct = full power +10 XP, hint +5, wrong =
0 XP, no penalty, effective power 1 and non-trump for that trick only
(suit unchanged), Persian explanation after the trick. Knowledge XP and
trick score separate; trick +2, round +15; first team to 3/4/7 tricks.
Free educational mode (individual) included. Low cards 2–10 quick
MCQ/cloze, J/Q/K/A deep specials (§127, §242, Notwehr, Hausrecht).
No timer pressure, reduced-motion respected. Offline bots varied
(Lena .50 / Sara .68 / Murat .85); multiplayer with real friends later
via Supabase — server package `supabase-v2-2/schema_ihk_hokm_v3.sql` +
`seed_ihk_hokm_v3_28.sql` (28 fast cards 8–A, private solutions,
NEEDS_REVIEW, full paragraph URLs) + `engine_ihk_hokm_v3.sql`
(private hands all 4, server hint/evaluation/XP locks, idempotency)
+ `IHKHokmTable.tsx`. Dev only, designed/tested locally, not executed
in production. Cache/versioned files v51; v50 sections preserved.

## Update v52 — IHK HOKM mockup polish
Visual match to the latest mockup: emerald oval table with gold rim, Team
tricks badge top-left, trump badge top-right, avatar seats with hidden card
backs, IHK deck at left, central scenario card (suit/rank, scenario image,
German question + Persian), three large green/red/blue answer buttons with
German + Persian (colours rotate per card and never reveal the correct
answer), Wortschatz notebook, Tipp bottom-left and Weiter bottom-right in
the thumb zone, readable fan hand, real stored XP (no fake totals). Logic,
v50 sections and stored XP key preserved. Cache/versioned files v52.

## Update v53 — IHK NARD + Arcade choice + Iranian audio
**Arcade choice** on home: HOKM or NARD. **IHK NARD – Das
Einsatz-Brettspiel** (`nard.js`/`nard.css`): streamlined 12-point Persian
backgammon, 7 white security-action checkers vs 7 black risk checkers
(AI), bar + bear-off, two dice, doubles = 4 moves + 1 free-hint token
(moves not replaced), legal-move highlighting, cannot land on 2+
opponent checkers, hit sends single checker to bar, bar entry first,
bear-off only from home points 7–12 (exact or oversize if no checker
farther from off), max-dice-usage rule. Points map to the 5 IHK domains
(Verhalten/Recht/WiSo/Konzept/Kundengespräch). Question bank emphasises
crimes and paragraphs (StGB offences, BGB, StPO §127, GewO/BewachV) in
simple German + Persian with TTS: normal move correct confirms (+10 XP,
hint +5, free-hint token keeps +10), wrong cancels only that move (die
spent, no penalty) with Persian explanation; hit move = legal/trap
paragraph challenge (+15 XP); bear off all 7 wins (+20 XP). No timer.
Dice visibly shake/spin inside a bowl (کاسه), bowl tilts, dice pour out,
tumble and settle; generated WebAudio rattle stops at settle, optional
vibration, reduced-motion fallback, shared mute/volume. Traditional
Iranian music generated locally (`arcade-audio.js`: santur/setar-like
plucked strings, soft daf, win jingle; no external/copyrighted audio,
starts only after user tap, subtle loop). Hokm start now plays generated
card-shuffle/deal sound + same music. Server package
`supabase-v2-2/schema_ihk_nard.sql` (server dice/state/legal-move
validation, private answers with server-shuffled option ids, server
hint/XP, bot turn, idempotency) + `IHKNardBoard.tsx` (RPC only). Dev
only, tested locally (Node logic + 300 simulated games, DOM render,
PostgreSQL 16 full RPC game to a win), not executed in production.
Cache/versioned files v53; Hokm v52 and all sections preserved.

## Update v54 — HOKM bot-turn + phone layout fix
After the user answers, partner/opponents now play automatically in turn
(single guarded bot loop, game-token + idempotent trick resolution, no
double-play or stuck state); the trick winner leads the next trick and the
next trick auto-starts after a short explanation pause (Weiter still works).
Hakem leads the first trick. Follow-suit is enforced for everyone: legal
user cards are highlighted, illegal cards are disabled, and a Persian rule
banner explains that trump only cuts when the player has no lead suit;
highest trump wins, otherwise highest lead suit; wrong answer = effective
rank 1, non-trump. Phone layout compacted from the user's screenshot:
one-line score/trump strip, shorter table with partner and trump badge fully
visible, question/answers in the viewport (hand hidden during the question,
Wortschatz collapsed), sticky bottom controls clear of content.
Cache/versioned files v54.

## Update v55 — NARD bot bowl/turn + strict module questions + phone fit
Bot turn is token-guarded with a watchdog: the bot shakes the bowl, dice
pour/settle visibly (white, no fade-out), the bot moves automatically and
the turn returns to the user; throttled/interrupted timers or audio errors
recover instead of leaving the bowl stuck, and stale async loops cannot
mutate a recovered/new game. Questions are strictly module-bound: a normal
move asks only from the landed point's IHK module
(Verhalten/Recht/WiSo/Konzept/Kundengespräch; bear-off uses its home/source
point), labelled with module + point in German and Persian; a hit move is
always and only a Recht legal/trap challenge. Phone layout compacted from
the user's screenshot: one-line head/score, shorter board (top not clipped,
Kundengespräch shown as Kunde on points, full name in label/question),
smaller bowl/dice clear of the status text, and bottom controls are static
after the question instead of sticky over it. Hokm v54 preserved.
Cache/versioned files v55.


## v57 — Persian under every German question
IHKPuzzleArcade (swipe/cloze/match/sequence/simple/evidence), Trap Analyzer, Micro-Cards, Learning Loop and Atomic Skills now show a simple Persian translation directly under every German question/situation/option in learning mode. Bottom action bars are no longer sticky over content. Full-exam simulation remains German-only by design.


## v58 — Hokm learnability and bot questions
Persian step-by-step tutorial on first Hokm open plus a permanent help button.
Every Hokm card shows its German term with Persian meaning under it, a distinct
suit/module colour band and Persian suit name; legal follow-suit cards are
highlighted with the reason, illegal cards dimmed, trump cards gold-bordered.
A clear Persian turn banner says whose turn it is and what to do now. Partner
and opponent bot questions are shown visibly before the next player: module
label in the suit colour, German question with Persian translation, the bot's
chosen answer, correct/wrong, Persian explanation and knowledge XP; readable
pace with Weiter tap or auto-continue. Scoreboard shows knowledge XP per
player separately from tricks. After each trick a Persian explanation says who won and why. Module purity:
each suit is one legal module only (StGB crimes, BGB/Hausrecht, StPO,
GewO/BewachV); deck, user/bot questions and wrong options are built only from
that suit's bank, with module tags audited in tests. End-of-game Persian
report: tricks, knowledge XP, correct/wrong per module, user errors with
German question, Persian translation, correct answer/explanation, weak-module
practice recommendation, bot scores, practice-errors and new-game buttons.
Won tricks play generated applause/crowd cheer with an animated star to the
scoreboard (+1 star); lost tricks show a minus marker with a gentle generated
crowd "oh" (no harsh penalty); mute and reduced-motion respected, totals in
the end report.

## v59 — Hokm feedback banners and rewards
After every user answer a big RICHTIG ✅ درست / FALSCH ❌ غلط banner shows the
Persian explanation and correct answer; bot answers show the same big banner.
Correct user answer = animated star flying to the top scoreboard (+1 star);
won trick = animated crown (+1 crown), generated applause/crowd cheer and
German device-rotating TTS praise; wrong answer or lost trick = minus
marker with gentle crowd "Oh!" (no harsh penalty). Shared mute/volume and
reduced-motion respected. Scoreboard and end report total crowns, stars and
minuses. Hand/table cards are taller with the Persian meaning fully inside
the card, table smaller, hand rotation clipping removed. The same feedback
law now applies to ALL games (Hokm, Nard, PuzzleArcade, Trap Analyzer,
Micro-Cards, Learning Loop, Atomic Skills) via the shared GameFeedback
helper in arcade-audio.js: big RICHTIG/FALSCH banner with Persian, correct
answer = animated star, win/milestone = animated crown + applause + rotating German
TTS praise (Super! Toll! Fantastisch! Krass! Weiter so!), wrong = minus + gentle crowd "Oh!"; per-game session
totals in the scoreboard plus persisted global crowns/stars/minuses;
mute/volume and reduced-motion respected. Two saved collections across all
games, persisted in localStorage: ✅ درست‌ها and ❌ غلط‌ها for
cards/checkers/questions with German+Persian, correct answer and explanation;
review screen from every scoreboard and end report, practice-wrong mode
(reveal answer, mark learned moves it to درست‌ها), clear per collection with
confirmation, deduplicated, max 200 each. Cache v59.

## v60 — Feedback, profile avatar and missions in ALL app sections
The v59 feedback law (RICHTIG ✅ درست / FALSCH ❌ غلط banner + Persian,
correct = star ⭐, milestone/high score = crown 👑, wrong = minus −,
generated applause + rotating German TTS praise Super! Toll! Fantastisch!
Krass! Weiter so!, gentle crowd "Oh!", ✅ درست‌ها / ❌ غلط‌ها collections)
now applies beyond the games to every learning section via the new
feedback-all.js (loaded right after arcade-audio.js): the five module
lessons/quizzes and written rubric practice, Musterfragen writing,
vocabulary flashcards (SRS grade) and writing, Dozenten-Akademie
(closed/open/trainer/module exam), Legal Academy (closed/open/scenarios/
exam), WiSo (vocab check, closed, open, recall, exam), Konzept/Business
(calculation guess, Konzept evaluation, Master negotiation/cases,
Netto/Brutto), Umgang/story decisions, writing and flashcards,
Kriminalanalyse and Mission 01, Technik quiz and Konzept analysis, and
the Security Academy quiz. Written/open scores: >=85% crown, >=60% star,
below minus. Timed exams (Musterfragen, WiSo, Legal, Dozenten, Master
Konzept) give feedback only AFTER submit/finish, never during the exam.
A floating RICHTIG/FALSCH toast with star/crown/minus shows in every
section; scoreboard with crowns/stars/minuses and both collections is in
the home screen, module slides and every gameHead section header.
Profile avatar progression (CSS/SVG officer, no emoji/stick figure):
prominent profile card on home with avatar, rank title DE/FA, insignia,
medals, uniform per level and next-unlock progress bar. Levels
Praktikant → Sicherheitsmitarbeiter → Erfahrener Sicherheitsmitarbeiter →
Einsatzkoordinator → Prüfungsbereit (learning ranks only, not official
titles), points from correct answers + crowns + mission XP; each level
unlocks a new uniform colour, rank stripes, hairstyle (short/side/fade/
slick/official cap) and face options (beard/glasses), chosen in the
profile overlay, persisted in localStorage; level-up celebration with
crown, applause and "Fantastisch!". Medals for crowns/stars/correct totals.
Security missions daily/weekly (Europe/Berlin reset): daily complete a
lesson (5 correct), win Hokm, win Nard (or 3 correct), practice 3 errors,
5 vocab; weekly 25 correct, 5 crowns, 20 vocab, 5 errors learned, 3
Hokm/Nard wins. Each mission gives XP bonus points and unlocks a medal /
uniform piece (Dienstausweis, Schulterklappe, Funkgerät, Wachbuch,
Taschenlampe, Einsatzjacke, Einsatzmütze …); progress with Persian/German
labels and progress bars in the profile, summary on the home card,
completion celebration with applause. Cache v60.
Design proposals integrated: bot quick speech bubble (one-line golden
point, tap for the full bot question/answer), combo system (single ding +
quick banner; 3/5 correct streak = big applause + "Fantastisch!"), shift
story missions (Schichtbeginn → Kontrollgang → Vorfall → Bericht →
Schichtende) with rank/uniform unlocks, lifelines Einsatzleiter 50:50 and
Gesetzbuch-Blick in Hokm and module quizzes, adaptive Iranian music
ducking to 20% during German TTS/question, wrong collection as red-folder
"Offene Akten" with ERLEDIGT stamp, and locked module colours across the
app (StGB navy ♠, BGB/StPO crimson ♦, Verhalten emerald ♥, WiSo/GewO
amber ♣, Konzept/Kunde royal purple ★; home legend, module cards, Hokm
suits, feedback banners, domain dashboard).
Corrections: wrong answers never deduct XP and are not a punishment
(minus is only a marker); speed is not part of the knowledge score;
lifelines are EARNED by practice/missions/combo/error practice, never
bought with stars; an Offene Akte is resolved only after 3 correct
reviews on separate days (progress shown, then ERLEDIGT stamp and move to
✅ درست‌ها); Hokm's four suits are content categories only, while the
profile dashboard tracks mastery of the five official IHK domains
independently (Verhalten, Recht, Konzept, WiSo, Kundengespräch);
Prüfungsbereit is an internal learning rank only, not an official title
or qualification.

## v61 — Officer rank ladder: simple officer to General
Profile ranks redesigned as a beautiful 14-step internal game ladder with
Persian/German labels: Einfacher Offizier (افسر ساده, simple shirt) →
Westenträger (جلیقه‌پوش, tactical vest) → Sergeant (گروهبان, vest +
insignia) → Anzugträger (کت‌وشلوارپوش, suit) → Leutnant (ستوان) →
Oberleutnant (ستوان‌یکم) → Hauptmann (سروان) → Major (سرگرد) →
Oberstleutnant (سرهنگ دوم) → Oberst (سرهنگ) → Brigadegeneral (سرتیپ) →
Generalmajor (سرلشکر) → Generalleutnant (سپهبد) → General (ژنرال تمام,
crown). Each rank unlocks by learning points (correct answers, crowns,
mission XP) with its own SVG outfit stage (simple shirt / vest with
SECURITY patch and pockets / suit with tie / gala uniform with gold braid),
shoulder epaulettes with stars, rank stripes, gear and medals. Profile
shows the full rank ladder (current highlighted with crown, unlocked
tappable to wear, locked with points needed), next-unlock progress, and
the generated officer career poster (assets/officer-ranks-poster.webp) as
a collapsible reference. These are INTERNAL GAME RANKS ONLY — clearly
labelled in Persian/German as not official military ranks and not IHK
titles or certificates. Cache v61.

## v62 — Whole course rescaled to 1000 XP + realistic officer photos
The whole course is now exactly 1000 XP, divided by module caps:
Verhalten 200 + Recht 300 + WiSo 150 + Konzept 200 + Kundengespräch 150
= 1000. Awards: correct answer +10 XP, correct with hint +5, trick /
milestone +20, daily mission +30, weekly mission +100; wrong answers
give 0 XP and never deduct XP. Module XP never exceeds its cap and
total XP never exceeds 1000; mission XP fills the least-filled modules.
Existing progress is migrated into the new scale, capped at 1000.
Medals: bronze at 250 XP, silver at 500, gold at 750, main medal +
crown at 1000. The 14 internal ranks now use thresholds within
0–1000 XP: Praktikant (simple university trainee, casual shirt,
backpack and books — no suit/uniform) 0, Westenträger 50, Sergeant 100,
Anzugträger (suit only from this later rank) 150, Leutnant 225,
Oberleutnant 300, Hauptmann 400, Major 500, Oberstleutnant 600,
Oberst 700, Brigadegeneral 800, Generalmajor 875, Generalleutnant 950,
General 1000. Profile shows total XP/1000, each module's XP/cap and
progress bar, mastery, medals and next medal. The cartoon SVG avatar
is replaced by realistic officer photos cropped per stage from the
generated rank poster (assets/officer-stage-0..5.webp; stage 0 is the
university trainee) and exact medal crops from the generated medals
sheet (assets/medal-bronze/silver/gold/crown/star.webp) in home,
profile, rank ladder and unlock celebration. Every participant (user + Murat/Sara/Lena bots) has a realistic avatar
photo, rank, uniform stage, medal and XP progression shown in the
Hokm/Nard scoreboards and profile (assets/participant-murat/sara/lena.webp;
user photo changes with rank/medal stage). Cache v62.


## v63 — Natural realistic medals
Emoji/sticker medal icons in home, profile, missions, course dashboard and rank-unlock celebration are replaced by the realistic cropped medal images (assets/medal-bronze/silver/gold/crown/star.webp) at natural portrait size with soft shadow; every achievement (crowns, stars, correct-answer milestones) now has a real medal image. XP 60 correctly shows stage 2 Westenträger. Cache v63.

## v64 — Motivation panel
Home and profile show a Persian/German motivation panel: current rank and
level (of 14), XP still needed for the next level with progress bar, and
the next medal with its realistic medal image, XP still needed and
progress bar. Cache v64.
Each rank also shows a stronger uniform/appearance/gear and a fictional
in-game monthly salary in euro increasing per rank (800 € trainee to
12,000 € General), clearly labelled not a real job salary, on home,
profile, rank ladder and next-level motivation panel.

## v65 — Game wallet, security market, energy, garage and mini-games
Fictional in-game euro wallet (clearly labelled not real money): earn
1 € per course XP, +50 € win/milestone bonus, +100 € daily mission,
+300 € weekly mission, medal bonuses 250/500/750/1500 €, rank-promotion
bonuses and a once-per-month game-salary claim (rank salary/10).
Wrong answers never take money away. Market categories in Persian/German:
security equipment (radio, flashlight, headset, first-aid kit, bodycam,
gloves and a training baton explicitly labelled a non-lethal training
device), beautiful clothes/uniforms (vests, suits, gala uniform, jacket,
boots), food, drinks, energy/rest items, luxury cars at expensive
fictional prices (patrol 8,500 €, armored SUV 15,000 €, escort coupé
25,000 €, armored limousine 40,000 €), medal display, extra lifelines,
avatar accessories and table themes. Balance, prices, owned/equipped
state, XP locks, transactions and equipped gear are shown on home,
profile and in the shop. Item photos are realistic crops from the
generated security-market sheet (radio/flashlight/vest/suit/food/energy
drink/first-aid/headset) and luxury-car sheet (SUV/patrol/sport/limo),
with clear Persian/German details and a drag/swipe 360° rotateY view
with moving shine; no sticker/emoji item icons in the shop. Energy bar
0–100: answers/games/missions use energy, food/drinks/energy items and
a free daily rest (+50) refill it, daily recovery to at least 70;
learning is never locked at zero energy. Owned cars appear in the
profile garage and the active car is used in the driving mini-game.
Mini-games: safe target shooting range (round targets only, no people,
10 targets, 10 energy) and driving course with the bought car (touch
buttons/swipe/keyboard steering, cones and stars, 15 energy), both with
XP and fictional euro rewards in Persian/German. Cache v65.
Shooting range uses the exact generated range graphic
(assets/shooting-range.webp) with generated shot sound, pointer aim
crosshair movement, recoil animation, hit marker and ring scoring
(10/8/6/4/2 by distance from centre) feeding XP/euro rewards. Bow
archery mode plus Sportbogen shop item: hold to draw with power meter,
move aim, release for animated arrow flight with weak-draw drop, ring
score 10/8/6/4/2, XP/euro rewards, 10 energy per round.

## v66 — Officer house, furniture and room upgrades
Realistic house with exterior photo and five rooms (living room, bedroom,
kitchen/dining, home office, garage), each in four upgrade levels
(Basic/Comfort/Luxury/Royal Black Gold) cropped from the generated luxury
villa interior sheet (assets/house-exterior.webp,
assets/house-living/bedroom/kitchen/office/garage-1..4.webp). Furniture
and decorations (leather sofa, cinema TV, crystal chandelier, comfort bed,
plant, marble dining table, leather office chair, illuminated bookshelf,
marble bathtub; assets/house-furn-*.webp cropped from the generated
furniture sheet) are bought with fictional game euro earned from XP and
correct answers, placed/removed in their room, and raise house comfort.
Room upgrades cost game euro and need XP (level 2: 1,200 €/100 XP,
level 3: 4,500 €/400 XP, level 4: 12,000 €/750 XP). Resting at home once
per Berlin day refills energy based on bedroom level and comfort.
Persian/German labels throughout, realistic photos with drag/swipe 360°
rotateY view, house entry on home and in the wallet panel. Cache v66.

## v67 — Chic officer ID card
Home and profile show a realistic black-gold/emerald officer ID card
(Dienstausweis) with the current realistic stage photo, first name Iman,
last name Rashidi, current internal game rank, branch
Schutz & Sicherheit / حفاظت و امنیت, position by rank, level, XP/1000,
earned realistic medals, fictional monthly game salary and energy.
Persian/German labels throughout. Decorative barcode, hologram, chip and
QR-like pattern only; no real personal data and clearly labelled a game/
learning card, not an official ID, military rank or IHK certificate.
Drag/swipe rotates the card 360° with moving shine to a designed back
(next medal, crowns/stars/correct answers); flip button included. Cache v67.

## v68 — Interactive house presence
Animated officer character with clear face and current rank clothes/uniform inside realistic rooms. Tap bed to lie/sleep and charge energy, desk computer to sit and answer IHK study questions (German with Persian underneath, +10 XP/money for correct), sofa to sit, kitchen to eat/drink for energy, garage to stand by the bought car and drive. Walk animation between rooms, sit/lie/type/eat animations, speech bubble Persian/German. Cache v68.
Presence style inspired by city/house role-play games in general; all code and assets are original/generated for this app, no copied game code or assets.

## v69 — Character actions + driving cockpit
Animated officer walks between house, market, shooting range and driving course (destination buttons, walking scene across the screen, arrival message, Persian/German). Market purchases show the character shopping: item flies into the bag. Shooting/archery show the officer in shooting/bow pose with recoil/draw animation. Driving: character sits in the car with steering wheel, START button (engine crank + rev), hold GAS accelerator and BRAKE pedals, steering, realistic generated engine sound (firing pulses + sub + filtered noise, pitch follows RPM, revs with accelerator, respects mute), speedometer gauge with needle + digital km/h, RPM bar and gear. Cache v69.


## v70 — Virtual life of a Fachkraft security trainee
Daily-life hub (wake at home, study, security shift, market, rest) with the natural officer character walking via CharacterActions. Fachkraft exam missions for all five modules (Verhalten, Recht, Konzept, WiSo, Kundengespräch): 3 German questions each with Persian underneath, pass at 2/3, XP via CourseXP domain caps, first-pass 200 € fictional game-money bonus, retry without XP loss. Money/income panel in home, profile and life hub (balance, total income, total spending, monthly game salary, next medal, passed modules). Competition leaderboard vs Murat/Sara/Lena bots who also gain XP. Equipment buying via existing market, medals/ranks via existing profile. Educational practice only, not an official IHK exam; fictional money and internal ranks. Cache v70.

## v71 — Economy balance: higher income & salary
Prices were too high for the old income, so fictional game income was
raised substantially (prices unchanged): rank salaries 2,500 € (trainee)
to 40,000 € (General) and the monthly salary claim now pays the full
salary instead of one tenth. Each XP earns 20 € (correct answer 10 XP =
200 €), win +500 €, daily mission +1,000 €, weekly +3,000 €, Fachkraft
exam-mission first pass +2,000 €, medals +2,500/+5,000/+7,500/+15,000 €,
promotion bonus = full salary difference, mini-games 100 €/point and
50 €/driving star. New wallets start with 5,000 € + 20 €/XP + medal
bonuses; existing wallets get a one-time v71 boost of 5,000 € + 20 €/XP.
Income rates are shown Persian/German in the profile/life income panel,
wallet summary and shop. Market, house and car prices are now affordable
through learning progress. Fictional game money only. Cache v71.


## v72 — Starter pack + daily bonus cards/question
Attractive few-click start: home, profile wallet and shop show a starter
pack (one click claims +3,000 € fictional game money, +50 energy from
field ration + energy drink, Funkgerät and Erste-Hilfe-Set equipment;
already-owned equipment is compensated in game money and energy
overflow converts to game money). After claiming, a celebration overlay
(confetti, applause, Fantastisch) guides the first purchase with three
dynamic affordable choices (realistic photos, Persian/German); buying
one grants +500 € first-purchase cashback and next-step buttons to
virtual life, Hokm or shop. One-time only, persisted in the wallet.
Daily bonus once per Berlin day: three face-down random cards (stored
for the day, no reload reroll) hiding money 700/1,000/1,500 €, energy
+30/+50/+80 or course XP +10/+20/+30; tap to flip with celebration,
overflow converts to game money. Then one quick Fachkraft question
(German with Persian underneath, rotating pool) for +500 € and +5 XP
when correct, no deduction when wrong. Persian/German throughout,
fictional game money only. Cache v72.

## v73 — IHK Security Life Sim
Virtual life of a Fachkraft security trainee in Germany: 3-click
onboarding (wardrobe → coffee/basic radio → door/first shift at
14.50 €/hour sample wage + start bonus, 500 € Startguthaben top-up),
interactive apartment (bed sleep to 100% energy, computer desk to IHK
missions/Hokm/Nard, wardrobe equip owned uniform/gear, fridge food/
drink energy, door to shift/patrol), economy/energy/profile panel,
patrol car driving with existing START/GAS engine sound, and daily
random incident cards (3 deterministic Berlin-day cards, German with
Persian underneath, money/XP reward, wrong answers saved to Offene
Akten without XP deduction).
Core progression is IHK training centres only, each with 3 scenario
decisions (pass at 2/3, first-pass bonus): Notwehr-Akademie §32 StGB,
Gefahrenzentrum, Deeskalationszentrum, Einsatzsimulation and
Erste-Hilfe-Zentrum. No Schießstand/weapon/Waffensachkunde core
progression; bow/shooting mini-games are optional fun only and do not
affect ranks, medals or unlocks. Original code/assets only, no One
State RP code/assets. Persian/German throughout, fictional game money
and internal ranks, educational practice not an official IHK exam.
Database design saved as supabase-v2-2/schema_life_sim_v1.sql (profile
balance/energy/onboarding/apartment, market items, inventory, training
centres/progress, incident cards/results, RLS read-own/catalogue,
server-only writes; not live). Cache v73.

## v74 — Officer ID card mirrored-text fix
The officer ID card front could appear mirrored on the phone: the
`filter: drop-shadow(...)` on `.officer-id-card` is a grouping
property that forces `transform-style: flat` in mobile browsers,
breaking `backface-visibility`. The filter is removed (shadow moved
to the card faces), front/back faces use
`rotateY(0/180deg) translateZ(1px)` with
`backface-visibility: hidden`, dragging snaps back to exactly the
front or back on release, the flip button always lands on a face,
and the card height now follows its content with a compact,
readable phone layout (smaller photo/fields/stats/medals/barcode,
no clipped bottom row). Persian/German throughout. Cache v74.


## Crime Observation v100

Realistic game environment with full city map at the top, house/shooting room as rest place, and step-by-step security response to theft, armed robbery, vandalism, assault, burglary and drunk aggression: observe, assess, alarm, de-escalate, §127 decision, handcuff decision, macro report, police handover and XP.


## v101 beautiful house + training weapons

Bright house rooms/walls, TV, vases, daylight window, entrance/exit door, rugs, dining table, kitchen, bathroom/toilet and fridge. Officer and partner both carry holstered training weapons in normal mode, hold training weapons at the armory/range and shoot targets only. Handcuffs are used in missions only when the §127 StPO conditions are legally met and proportionate.

## v107 — Apartment / Exit / Face modules (local, not published)

- `apartment-v107.js`: single fixture registry (bed, desk, TV, window,
  wardrobe/equipment, sofa, dining, kitchen, fridge, armory, bathroom,
  toilet, door), bilingual fa/de labels, one exit coordinate set.
- `apartment-exit-v107.js`: animated hinged door at x=0, z=6.6; frame,
  interact point (0, 5.9), threshold (z=6.35), wall gap and dynamic
  collider all aligned; closed door blocks, open door lets both cross
  to the city, return via home door closes it.
- `character-face-v107.js`: one shared procedural face standard for
  officer (beard) and partner (lashes, long hair): eyelids, iris/pupil/
  highlight, brows, nose wings/nostrils, lips, ears. Base face stays
  visible under the photo shell, so identity never depends on the image.
- Duplicates removed: second rug, duplicate window, duplicate closed
  wardrobe/mirror, static door panel/frame/sign, duplicate room labels;
  kitchen shrunk so it no longer overlaps fridge/armory; equipment
  shelf moved out of the bathroom into the wardrobe wall.
- Save migration from v106 preserved; XP/money/stage untouched.
- Tests: `npm test` PASS incl. v107 apartment/exit/face; precache 168.
- Honest limit: procedural face/geometry, not photoreal GLB; cloud and
  Samsung S23 Ultra phone confirmation still needed before publishing.

## v112 — Separate ApartmentScene / CityScene (local, not published)

- Two independent `THREE.Scene` instances: `ApartmentScene` (interior,
  wardrobe/equipment, animated exit) and `CityScene` (streets, buildings,
  citizens, traffic, academy interior, prison).
- Exactly **one** `WebGLRenderer`; only the active scene is passed to
  `renderer.render()`. City NPC/traffic/wanted/living-world updates run
  only in CityScene; the apartment exit-door update runs only in
  ApartmentScene. Colliders and lights are split per scene.
- Transfer: apartment door → CityScene spawn in front of the house
  (60, 4.6, sidewalk, not mid-road); home door → ApartmentScene.
  Officer + partner groups move between scenes; player, companion,
  outfit/avatar, mission (cityRp) and progress/rewards objects are the
  same references before and after — XP/money/stage untouched.
- Save migration from v107 snapshot (`ihk-unified-save-v112`, old
  `ihk-unified-save-v107` read); existing v107 module storage keys kept.
- Tests: `npm test` PASS incl. v112 scene-state transfer (inactive scene
  renders/updates = 0, shared state identity preserved), exactly one
  renderer / two scenes / one active render call; precache 168.
- Not yet cloud/phone verified (Samsung S23 Ultra): enter/exit transfer,
  both characters visible in each scene, no HUD overlap.

## v112 — Compact HUD, physical buildings, prison walk (local, not published)
- HUD text shrunk to edge chips; wanted banner one line; prison small
  bottom sheet, non-essential HUD hidden in prison; minimap/steal/radio
  no longer overlap; centre scene stays clear.
- Every registry building: dark plinth, corner pillars, accent parapet,
  canopy, framed glass entrance, side windows, sign; street trees,
  planters, bench and awning stripes; brighter city lighting.
- Characters natural head (scale 1.38, headScale 1.18).
- Both walk inside prison behind bars (bounds z<=3.35, bars at z=3.8),
  joystick above panel. Save migration v109 -> v112.

## v117 cloud fixes (local, not published)
- Buildings: full footprint body + roof inset + sign on roof inside the plot (2D/cloud), German-first LTR sign text.
- Cars: larger body/wheels; POLIZEI/TAXI text counter-rotated upright, never mirrored or upside-down.
- Mirrored text: `bidiSafe117` isolates §-references (§127 never renders as 127§); canvas signs use `direction="ltr"`.
- Enter button: dedicated clickable 🚪 ورود · Eintreten / خروج · Ausgang button follows the nearest interact, hidden while driving/in prison.
- Characters: 2D figures always upright (heading shown by a foot arrow), larger and readable; interiors zoom so prison/apartment/academy fill the frame.
- Wardrobe: sticky preview with larger two-figure preview; panel below top HUD.
- Prison: sheet moved top-centre under the minimap so joystick, bars and both characters stay clear.
- HUD: prompt above enter button above radio; edges only, centre clear.
- Unified save v117 migrates v116/v115/v114 snapshots; XP/money/stage untouched.
- Standalone `ihk-wohnung-3d.html` rebuilt v117 (contains personal face photo — share carefully).
- Not published; cloud + Samsung S23 Ultra visual check still required.

## v118 (local, not published)
- Cloud fixes: clamped canvas labels (person/building/prison/car), buildings with shadow-behind/smaller roof/corner pillars and unsqueezed signs, HUD stacks/ellipsis, bigger 2D cars with wheels at body edge and text along the body (never mirrored), female long hair behind torso, bigger natural head, wardrobe preview/balance, prison one-balance snapshot, single clamped balance everywhere with periodic HUD refresh, stale visible v116/v117 labels unified to v118, save migration v117/v116/v115/v114.
- Hauptbahnhof Hbf: enter via the Hbf/Bus building; Gleis 1-4 platforms, tracks/rails/sleepers, yellow safety lines, benches, departure board + fictional training schedule (next departure, delays), clock, ticket machines, waiting passengers with luggage, Zugbegleiterin Julia, train at Gleis 2; train interior with aisle/seats/windows/luggage racks/doors/Notruf, seated passengers, Zugbegleiter; 5 lawful Zugbegleiter missions (ticket, drunk at platform edge, unattended bag, blocked door, lost child). Persian under German, wrong answer explains/retries, no XP deduction, daily anti-farm rewards.
- Polizeiwache: enter via police building; Wachhabender desk, 3 detention cells with bars/beds, fictional criminal case file, 4 detention steps (Belehrung/rights, judge deadline Art. 104 GG/§128 StPO, property/health protocol, release), StGB academy (§242, §223, §123, §303, §241, §127 StPO), release simulation document (Entlassungsprotokoll) with copy/TXT download/print, clearly marked simulation/not official.
- Staatsanwaltschaft + Gericht: prosecutor decision, courtroom, Geldstrafe Tagessätze calculator (days x daily net rate), Einspruch 2-week deadline calculator (§410 StPO), case profile document with copy/download/print. Simulation/educational, NEEDS_LEGAL_REVIEW, not legal advice.
- Living city districts: hospital, Rathaus, fire station, cinema, disco, airport (plane), harbor (crane), refugee accommodation, Stadthalle — NPC + lawful mission each, navigation destinations, minimap/2D markers, 3D signs/figures.
- Characters scaled +17% (officer/partner/citizens/police/NPCs, 2D+3D), natural head scale, camera pulled back (city 5.9 m, interior 4.0-2.7 m), collision radius 0.37, companion spacing widened.
- Standalone `ihk-wohnung-3d.html` rebuilt v118 (contains personal face photo — share carefully). Tests pass locally; cloud WebGL and real-phone (S23 Ultra) visual confirmation still required after any authorised publish. No real GLB train/building/character assets added.
