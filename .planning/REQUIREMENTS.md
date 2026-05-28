# Scoped Requirements: Liqua Sto Finder

## Functional Requirements

### Core UI & Aesthetics (Vibe-Coded)
- **REQ-01 (Compass Home UI):** A single large rotating compass ring, a fixed pointer pointing to the active store, bearing display at the top (e.g. `SW 225°`), targeted store metadata, large distance display (e.g. `1.2 km`), and coordinates footer.
- **REQ-02 (Stores List Screen):** A dense vertical list of up to 20 nearby stores, sorted with `OPEN` stores first (by distance) and `CLOSED` stores dimmed below (by distance).
- **REQ-03 (Jersey 25 Typography):** Use `@expo-google-fonts/jersey-25` for all text elements. No exceptions.
- **REQ-04 (Brutalist Aesthetics):** Dark background (`#0A0A0A`), card background (`#141414`), red needle/closed accents (`#FF3B30`), green open accents (`#22C55E`), and gold stars (`#FFD700`).

### Compass & Directional Logic
- **REQ-05 (Sensor Integration):** Read real-world device heading via `expo-sensors` (Magnetometer) at an update rate of 10 Hz.
- **REQ-06 (Bearing Calculation):** Compute relative bearing between user coords and targeted store coordinates using standard bearing formula.
- **REQ-07 (Reanimated Rotation):** Rotate compass ring smoothly via `react-native-reanimated` spring animation based on calculated target bearing and device heading.
- **REQ-08 (Distance Calculation):** Calculate distance using the Haversine formula in pure JS. Format: `< 1000 m` as `"340 m"`, `>= 1000 m` as `"1.2 km"`.
- **REQ-09 (Coordinates DMS):** Convert user coordinates to Degrees, Minutes, Seconds (DMS) format for the footer.

### Data Fetching & Enrichment (Open Source Only)
- **REQ-10 (OSM Overpass API):** Fetch liquor stores within a 10km radius using Overpass API queries (`node[amenity=alcohol]`, `node[shop=alcohol]`, etc.).
- **REQ-11 (Opening Hours Parsing):** Parse the OSM `opening_hours` tag using `opening_hours.js` to determine current open/closed status.
- **REQ-12 (Deterministic Ratings):** Generate stable, mock rating scores (0-5 stars) and review counts deterministically from OSM store ID and name hash.
- **REQ-13 (Targeting State):** Store active targeted store in a global React Context. Tapping `[ AIM → ]` on any store card selects it as active and routes back to the compass.

### Actions & Gestures
- **REQ-14 (Long Press Refresh):** Long pressing anywhere on the Compass screen triggers location update and refreshes store data.
- **REQ-15 (Proximity Haptic):** Heavy haptic pulse via `expo-haptics` triggers exactly once when the user gets within 100 meters of the active store.
- **REQ-16 (Error & Empty States):** Gracefully handle cases with no stores found (`"DESERT. NO LUCK."`, distance `"?? km"`) or location permissions denied.

---

## Out of Scope (v1.0)
- Foursquare Places API integration (replaced with OSM-only approach)
- Turn-by-turn navigation or maps
- Custom search bar or saving favorite stores

---

## Traceability Matrix

| Requirement | Phase | Status |
|-------------|-------|--------|
| REQ-01 (Compass Home UI) | Phase 2 | Pending |
| REQ-02 (Stores List Screen) | Phase 5 | Pending |
| REQ-03 (Jersey 25 Typography) | Phase 1 | Pending |
| REQ-04 (Brutalist Aesthetics) | Phase 1 | Pending |
| REQ-05 (Sensor Integration) | Phase 2 | Pending |
| REQ-06 (Bearing Calculation) | Phase 4 | Pending |
| REQ-07 (Reanimated Rotation) | Phase 2 | Pending |
| REQ-08 (Distance Calculation) | Phase 4 | Pending |
| REQ-09 (Coordinates DMS) | Phase 2 | Pending |
| REQ-10 (OSM Overpass API) | Phase 3 | Pending |
| REQ-11 (Opening Hours Parsing) | Phase 3 | Pending |
| REQ-12 (Deterministic Ratings) | Phase 3 | Pending |
| REQ-13 (Targeting State) | Phase 1 | Pending |
| REQ-14 (Long Press Refresh) | Phase 4 | Pending |
| REQ-15 (Proximity Haptic) | Phase 4 | Pending |
| REQ-16 (Error & Empty States) | Phase 3 | Pending |
