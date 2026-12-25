# Verification report

Be clear about what has and has not been checked. The environment that built this project had **no internet access and no GPU**:
`npm install` could not run, so three.js, Vite and the fonts were never installed there.

## Machine-tested (Node, run for real)
`npm test` — 17 tests, all passing:
- Dataset: 17 unique records, full schema, valid coordinates, years 1957 to 2016 (1957 and 1958 present), every lineage reference exists, no parent younger than its child, only JavaScript and Python are executable, C++ coordinates agree with its origin.
- Geometry: flying to each language places it exactly at the centre of the view; the "centre of view" caption round-trips; cluster merging is order-independent and never leaves two badges overlapping.
- Integrity: every JS import resolves or is a declared dependency; every CSS `@import` resolves; `index.html` points at real files; worker URLs exist; every `#id` the code selects exists; every dependency is used.
Also: `node --check` on every module and script.

## Browser-tested with a three.js test double (real Chromium, 71 checks, 0 failures, two consecutive runs)
`npm run test:browser` serves the project and replaces `three` with `tests/browser/three-double.js`, which contains real vector/quaternion/matrix/projection maths but draws nothing.
This verifies the application logic, DOM, CSS and workers in a real browser:
boot without errors; index (17 languages, 5 eras); search by name, creator and origin; empty state and Clear filters; paradigm filter; clusters (merge, list members, select a member);
camera flight puts Python at the centre of the space left free by the record (within 3 px); globe size 80% of stage height on desktop and fits beside the record with no clipping;
timeline keys, Home/End, mouse drag starting on a marker, selection cleared when its year is hidden; dock height 86 px (80 px on phones); selected-language flag with zero collisions for all 17 languages;
comparison (3 maximum, button disabled when full, differing rows marked, Escape closes); JavaScript runs in a worker and prints real output; an infinite loop is stopped by the timeout and reported as such;
a thrown error is shown as an error; `fetch` is unavailable to sample code; Reset; Copy; Python reports a truthful failure when offline; static languages are read-only; lineage toggle;
`dispose()` stops the loop and removes the canvas and markers; WebGL-unavailable fallback keeps the app usable;
phones (390x844, 360x800): no overflow, fixed bottom navigation, dock directly above it, sheets sit above the dock and scroll independently, index shows 3+ readable rows, record close button reachable at the end of its scroll,
globe re-centres above an open sheet without being covered, comparison full-screen, touch drag on the timeline (Chromium touch events).

## Visually compared with the approved design
The project and the approved V2.2 artifact were rendered in the same browser at 1440x900, 1024x768, 390x844 and 360x800, in several states, and 636 element probes
(position, size and 23 computed style properties) were compared: **0 differences** apart from a caption that depends on WebGL being present.
This confirms the CSS split into five files preserved the cascade. It was done with fallback system fonts (the fonts could not be installed).

## NOT tested (needs your machine)
- `npm install` and `npm run build` / `npm run preview` — not run. The project has no `package-lock.json` for the same reason; `npm install` creates one.
- The real three.js globe: WebGL rendering, lighting, atmosphere shaders, the Earth texture, marker/arc appearance, camera feel. The globe code was ported from the approved artifact
  (which ran on three r128) to three 0.170: colour spaces and light intensities were adapted by reading the changes, not by running them.
- The Earth surface from `world-atlas`/`topojson-client` (the browser tests used a stub), and the optional photographic texture download.
- Self-hosted fonts through `@fontsource` (package and file names written from knowledge, not installed).
- Python execution: the Pyodide download and a successful Python run. Only the failure path was exercised (offline).
- Physical touch devices (touch was emulated), and browsers other than Chromium.
- `npm run fetch:earth` success path (only its offline failure path ran), and `npm run screenshots` against the real globe (its mechanics ran against the test server).

## Most likely first-run problems, and where to look
1. A typo or API difference in the globe on real three.js: the console shows `[CodeQuesta Atlas] The globe failed to initialise.` with a stack trace; the rest of the app keeps working. Files: `src/globe/*.js`.
2. A font package or file name mismatch: Vite reports an unresolved `@import` in `src/styles/main.css`.
3. Colours or light levels differing from the approved look: adjust `createLights` in `src/globe/atmosphere.js` and the ramps in `src/globe/earth.js`.
