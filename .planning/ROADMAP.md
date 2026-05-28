# Project Roadmap: Liqua Sto Finder

## Phases

- [ ] **Phase 1: Foundation & Navigation** - Scaffolding Expo app, routers, theme, context state, and Jersey 25 font.
- [ ] **Phase 2: Sensors & Compass Dial** - Integrating magnetometer sensors, user coords DMS display, and basic rotating SVG dial.
- [ ] **Phase 3: OSM Data & Hours Parsing** - Querying Overpass API, parsing hours using opening_hours.js, and generating deterministic ratings.
- [ ] **Phase 4: Compass Aiming & Proximity** - Computing bearing to active store, tracking distance, and handling proximity haptics.
- [ ] **Phase 5: Nearby Stores List** - Designing the stores list, card states, active target borders, sorting, and target selectors.

---

## Phase Details

### Phase 1: Foundation & Navigation
**Goal**: Set up the React Native Expo app with file-based routing, global target store context, theme colors, and Google Fonts.
**Depends on**: Nothing
**Requirements**: REQ-03, REQ-04, REQ-13, REQ-14
**Success Criteria**:
1. Expo project is initialized and builds successfully using Expo SDK 54.
2. The custom `@expo-google-fonts/jersey-25` font is loaded on startup and applied to all text components.
3. Users can navigate smoothly between the Home (Compass) screen and the Nearby Stores list screen via expo-router.
4. Global `StoreContext` is established at the root, sharing the selected store ID and list of stores.

### Phase 2: Sensors & Compass Dial
**Goal**: Implement real-time device orientation tracking and display the rotating compass dial.
**Depends on**: Phase 1
**Requirements**: REQ-01, REQ-05, REQ-07, REQ-09
**Success Criteria**:
1. Device orientation is read using `expo-sensors` Magnetometer at 10 Hz rate.
2. An SVG compass ring renders on screen and rotates smoothly via `react-native-reanimated` in response to magnetometer heading changes.
3. User coordinates footer formats the location into DMS strings (e.g. `NL 33°31'20" EL 71°34'2"`).

### Phase 3: OSM Data & Hours Parsing
**Goal**: Fetch nearby liquor stores from OSM Overpass API, parse opening hours, and enrich stores with ratings.
**Depends on**: Phase 2
**Requirements**: REQ-10, REQ-11, REQ-12, REQ-16
**Success Criteria**:
1. App requests GPS permission on launch, and displays clean fallback layout if denied (`"NEED LOCATION TO FIND LIQUOR"`).
2. Nearby liquor stores are fetched from OSM Overpass API dynamically using user's location.
3. OSM `opening_hours` tags are parsed using `opening_hours.js` to determine live open/closed states.
4. Rating scores (0.0 to 5.0) and review counts are generated deterministically based on the store's OSM ID so they are stable across refreshes.
5. If no stores are nearby, a `"DESERT. NO LUCK."` state is displayed.

### Phase 4: Compass Aiming & Proximity
**Goal**: Calculate store bearing and relative distance, animate the compass dial to target, and handle haptics.
**Depends on**: Phase 3
**Requirements**: REQ-06, REQ-08, REQ-14, REQ-15
**Success Criteria**:
1. The relative bearing from user coordinates to the targeted store is calculated and displayed in cardinal direction format (e.g. `"SW 225°"`).
2. The compass ring rotates so that the fixed needle points towards the targeted store.
3. Distance display updates dynamically as the user moves, switching formatting (e.g. `340 m` vs `1.2 km`).
4. Long pressing the screen updates location and re-fetches store list, defaulting targeting to the nearest open store.
5. Haptic feedback triggers once using `expo-haptics` when distance to targeted store drops below 100 meters.

### Phase 5: Nearby Stores List
**Goal**: Build the Nearby Stores list screen, displaying detailed cards with active state borders, open sorting, and target select buttons.
**Depends on**: Phase 4
**Requirements**: REQ-02, REQ-13
**Success Criteria**:
1. Nearby stores list is sorted with `OPEN` stores at the top (sorted by distance) and `CLOSED` stores dimmed below (sorted by distance).
2. Each store card shows: name, rating stars, distance, open status pill, hours blurb, address, and an `[ AIM → ]` button.
3. The targeted store card has a distinct red border and displays `[ AIMED ✓ ]`.
4. Tapping `[ AIM → ]` on a card changes the global compass target, redirects back to the Home (Compass) screen, and immediately re-aims the needle.

---

## Progress Table

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 1. Foundation & Navigation | 1/1 | Under Verification | - |
| 2. Sensors & Compass Dial | 0/1 | Not started | - |
| 3. OSM Data & Hours Parsing | 0/1 | Not started | - |
| 4. Compass Aiming & Proximity | 0/1 | Not started | - |
| 5. Nearby Stores List | 0/1 | Not started | - |
