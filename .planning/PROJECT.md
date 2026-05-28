# Project Context: Liqua Sto Finder

## Core Value Proposition
Liqua Sto Finder is a specialized React Native (Expo) mobile compass pointing users to the nearest liquor store. Inspired by the iOS Compass app, it features a stark brutalist pixel-art aesthetic and relies exclusively on a 100% free, open-source stack with zero paid API keys or proprietary services.

## Vision & Brand Identity
- **Brutalist Pixel Minimal:** Near-pure black `#0A0A0A` background with hard white text, red needle accents, and sharp borders.
- **Jersey 25 Everywhere:** A bold, pixelated Google Font defines all textual elements.
- **Directional Intent:** The entire UI revolves around a rotating compass ring that points straight to the active store.

## Technical Constraints & Decoupling
- **OpenStreetMap (OSM) Only:** As requested, we will bypass the proprietary Foursquare Places API. All store data (name, coordinates, and opening hours) will be fetched using the Overpass API (OSM).
- **Deterministic Ratings:** Since OSM lacks standardized rating systems, we will generate consistent, deterministic rating scores (e.g. 4.2 stars, 128 reviews) using a hashing algorithm based on the store's unique OSM ID and name. This preserves the premium retro-GPS UI without requiring any proprietary API keys.
- **Device Sensors:** Uses `expo-sensors` (Magnetometer) to align the compass dial with the device's real-world orientation.
