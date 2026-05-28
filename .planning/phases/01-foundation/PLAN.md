---
phase: 01-foundation
plan: 01
type: execute
wave: 1
depends_on: []
files_modified: [
  "package.json",
  "app.json",
  "app/_layout.tsx",
  "app/index.tsx",
  "app/stores.tsx",
  "src/context/StoreContext.tsx",
  "src/constants/theme.ts"
]
autonomous: false
requirements: ["REQ-03", "REQ-04", "REQ-13", "REQ-14"]

must_haves:
  truths:
    - "App launches into a black screen (#0A0A0A) with the Jersey 25 font loaded and displayed."
    - "User can navigate between the home screen and stores list screen using expo-router."
    - "Global StoreContext provides shared targeted store ID and stores list."
  artifacts:
    - path: "package.json"
      provides: "dependencies for font loading, routing, location, sensors, haptics, reanimated, and svg"
    - path: "app/_layout.tsx"
      provides: "root navigation layout, font loading logic, and StoreProvider wiring"
    - path: "src/context/StoreContext.tsx"
      provides: "React Context for global state of nearby stores and active target"
    - path: "src/constants/theme.ts"
      provides: "Theme colors for the dark brutalist pixel styling"
    - path: "app/index.tsx"
      provides: "Home screen scaffolding with Jersey 25 typography and Stores List link"
    - path: "app/stores.tsx"
      provides: "Nearby stores screen scaffolding"
  key_links:
    - from: "app/_layout.tsx"
      to: "src/context/StoreContext.tsx"
      via: "wrapping routes in StoreProvider"
      pattern: "StoreProvider"
    - from: "app/index.tsx"
      to: "src/context/StoreContext.tsx"
      via: "consuming StoreContext"
      pattern: "useStore"
---

<objective>
Scaffold the React Native Expo application, configure dependencies, set up file-based expo-router navigation, design the core styling tokens, load the Jersey 25 pixel font, and configure the global targeted store context.

Purpose: Foundation for the entire application, enabling screen navigation and shared store targeting state.
Output: Initialized Expo app with navigation and global state context.
</objective>

<execution_context>
@~/.gemini/antigravity/get-shit-done/workflows/execute-plan.md
@~/.gemini/antigravity/get-shit-done/templates/summary.md
</execution_context>

<context>
@.planning/PROJECT.md
@.planning/ROADMAP.md
@.planning/STATE.md
</context>

<tasks>

<task type="auto">
  <name>Task 1: Setup dependencies and configurations</name>
  <files>package.json, app.json</files>
  <action>
    Create a package.json and app.json for Expo SDK 54.
    Configure dependencies to include:
    - "expo": "^54.0.0"
    - "expo-router": "~6.0.23"
    - "expo-location": "~19.0.8"
    - "expo-sensors": "~15.0.8"
    - "expo-haptics": "~15.0.8"
    - "react-native-reanimated": "~4.1.1"
    - "react-native-svg": "15.12.1"
    - "react-native-safe-area-context": "~5.6.0"
    - "react-native-screens": "~4.16.0"
    - "@expo-google-fonts/jersey-25": "latest"
    - "expo-font": "~14.0.11"
    - "opening_hours": "^3.8.0"
    
    Make sure to write these configurations properly and install using npm.
  </action>
  <verify>
    <automated>npm run -v</automated>
  </verify>
  <done>package.json created, expo configuration prepared, and npm dependencies installed successfully.</done>
</task>

<task type="auto">
  <name>Task 2: Implement Context, Theme, and Font Loading</name>
  <files>src/constants/theme.ts, src/context/StoreContext.tsx, app/_layout.tsx</files>
  <action>
    1. Create src/constants/theme.ts containing styling colors matching the PRD spec:
       - Background: #0A0A0A
       - Card BG: #141414
       - Card Border: #222222
       - Needle Red: #FF3B30
       - Open Green: #22C55E
       - Star Gold: #FFD700
    2. Create src/context/StoreContext.tsx defining:
       - Store interface (id, name, lat, lng, rating, reviewCount, openStatus, hours, address)
       - StoreContextState (stores, selectedStoreId, setSelectedStoreId, userLocation, isLocating, refreshStores)
       - StoreProvider which initializes with dummy stores for now (to test UI) and handles target selection.
    3. Create app/_layout.tsx to:
       - Load the Google Jersey 25 font via expo-font and @expo-google-fonts/jersey-25.
       - Render a SplashScreen or null while fonts load.
       - Provide the StoreProvider at the root.
       - Render Stack router navigation.
  </action>
  <verify>
    <automated>npx tsc --noEmit</automated>
  </verify>
  <done>Theme created, StoreProvider defined, and layout configured to load Jersey 25 and render stack navigation.</done>
</task>

<task type="auto">
  <name>Task 3: Create Scaffolding for Index and Stores Screens</name>
  <files>app/index.tsx, app/stores.tsx</files>
  <action>
    1. Create app/index.tsx representing Screen 1 (Compass). In this step, build the layout scaffolding:
       - Background #0A0A0A
       - Title: "LIQUA STO FINDER" small, top center (#555555)
       - Top-right Stores list navigation button (unicode/character hamburger or icon)
       - Current selected store name (Jersey 25, 28sp)
       - Temporary placeholder for compass dial
       - Distance text (Jersey 25, 80sp)
       - Coordinates footer placeholder (Jersey 25, 13sp, #666666)
    2. Create app/stores.tsx representing Screen 2 (Nearby Stores List):
       - Header: "NEARBY STORES" with a Back link
       - Loop through dummy stores from context and display basic card layout.
       - Add [ AIM -> ] button on each card that sets the store as active in context and navigates back to index.
  </action>
  <verify>
    <automated>npx tsc --noEmit</automated>
  </verify>
  <done>Screens scaffolded with correct font styles, navigation between index and stores working via Link/router, and state shared via context.</done>
</task>

<task type="checkpoint:human-verify" gate="blocking">
  <what-built>React Native / Expo foundation project with page navigation, theme, font, and shared context.</what-built>
  <how-to-verify>
    1. Run: npm run web (or npx expo start)
    2. Open in browser or Expo Go.
    3. Verify that the font Jersey 25 is applied to all text.
    4. Verify that clicking the navigation menu takes you to the Stores List and back.
    5. Verify that clicking [ AIM -> ] on a store card updates the selected store name on the home screen.
  </how-to-verify>
  <resume-signal>approved</resume-signal>
</task>

</tasks>

<verification>
Verify typescript compilation.
</verification>

<success_criteria>
App builds successfully, displays brutalist pixel text (Jersey 25), navigates between index.tsx and stores.tsx, and updates target store context correctly.
</success_criteria>

<output>
After completion, create `.planning/phases/01-foundation/01-01-SUMMARY.md`
</output>
