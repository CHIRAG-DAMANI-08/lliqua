---
phase: 02-sensors-compass
plan: 01
type: execute
wave: 1
depends_on: ["01-foundation-01"]
files_modified: [
  "src/hooks/useCompass.ts",
  "src/utils/formatDMS.ts",
  "src/components/CompassRing.tsx",
  "src/components/NeedlePointer.tsx",
  "src/components/BearingDisplay.tsx",
  "src/components/CoordFooter.tsx",
  "app/index.tsx"
]
autonomous: true
requirements: ["REQ-01", "REQ-05", "REQ-07", "REQ-09"]

must_haves:
  truths:
    - "Compass ring rotates smoothly in response to device heading changes"
    - "Bearing display shows cardinal direction and degrees (e.g. SW 225°)"
    - "User coordinates footer displays DMS format"
    - "Fixed red needle pointer always points up"
  artifacts:
    - path: "src/hooks/useCompass.ts"
      provides: "Magnetometer subscription returning filtered heading angle"
    - path: "src/components/CompassRing.tsx"
      provides: "SVG compass ring with cardinal directions and tick marks"
    - path: "src/components/NeedlePointer.tsx"
      provides: "Fixed red triangle pointer above compass ring"
    - path: "src/components/BearingDisplay.tsx"
      provides: "Cardinal direction + degrees text display"
    - path: "src/components/CoordFooter.tsx"
      provides: "User coordinates in DMS format"
---
