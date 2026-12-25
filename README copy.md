# CodeQuesta Atlas 2.3

An interactive 3D atlas of programming-language history. Explore a globe of language origins, follow who influenced whom,
scrub a historical timeline, read an archive-style record for each language, run the JavaScript and Python samples,
and compare up to three languages.

Plain HTML, CSS and vanilla JavaScript (ES modules) with [three.js](https://threejs.org) and [Vite](https://vitejs.dev). No framework.

> **Read `docs/VERIFICATION.md` first.** It lists exactly what was tested while this project was built and what could not be
> (the build environment had no internet, so `npm install`, `npm run build` and the real WebGL globe were not run there).
> Section "First run" below is the quickest way to confirm everything on your machine.

---

## 1. Install Node.js
Install the current **LTS** release (Node 18 or newer) from <https://nodejs.org>. Check it in a terminal:

```bash
node -v    # v18.x, v20.x or v22.x
npm -v
```

## 2. Open the project in VS Code
1. Extract `CodeQuesta-Atlas-2.3.zip`.
2. VS Code: **File → Open Folder…** and choose the extracted `CodeQuesta-Atlas` folder.
3. Open the integrated terminal: **Terminal → New Terminal** (or <kbd>Ctrl</kbd>+<kbd>`</kbd>).

## 3. Install and run
```bash
npm install        # downloads three.js, Vite, fonts and map data (needs internet once)
npm run dev        # starts the dev server
```
Vite prints a local address, normally **http://localhost:5173/**. Open it in your browser (<kbd>Ctrl</kbd>/<kbd>Cmd</kbd>+click the link in the terminal).
Stop the server with <kbd>Ctrl</kbd>+<kbd>C</kbd>.

## 4. Build for production
```bash
npm run build      # creates dist/
npm run preview    # serves dist/ locally so you can check the production build
```
`dist/` is plain static files (the build uses relative paths), so it can be hosted on any static host or opened from a sub-folder.

## First run: what to check
- The globe appears with coastlines and numbered markers; drag to rotate, scroll or pinch to zoom, click a marker or list entry to fly to it.
- Select **Python**: the record opens on the right, the globe re-centres in the remaining space, ancestors are solid ivory lines and descendants dashed bronze.
- Open the browser console (F12). You should see `[CodeQuesta Atlas] Earth surface: vector` and no errors.
- Run `npm test` (offline checks) and, optionally, `npm run test:browser` (see below).

## Features
Search by name, creator or origin; paradigm filter; era-grouped index; draggable and keyboard-operable timeline (arrow keys, Page Up/Down, Home, End);
lineage highlighting; clusters (numbered markers open a list of their languages); archive record with creator, origin, coordinates and lineage;
comparison workspace (0 to 3 languages, differing rows marked); code laboratory (copy, reset, run).
Phones get a bottom navigation (Globe, Index, Record, Compare) with sheets that never cover the timeline.

### Code laboratory
- **JavaScript** runs in a Web Worker per run (no DOM, no access to the app, network APIs removed, 3 s timeout, output capped, terminated on reset).
- **Python** runs through [Pyodide](https://pyodide.org) (WebAssembly) in a worker. The runtime (~10 MB) is downloaded from jsDelivr the first time you press Run
  (internet required once, then cached by the browser). Load and run time-outs apply; a failed start is reported as a failure, never as success.
- All other languages are read-only; they are labelled "not executable" and have no Run button.

## Project layout
```
index.html                 page markup (all ids/classes the code and CSS rely on)
vite.config.js             base './' so the build works from any folder
public/
  workers/                 js-worker.js, python-worker.js (classic workers, served as-is)
  assets/earth/            optional photographic Earth texture (see README there)
src/
  main.js                  entry
  app.js                   state wiring: render cycle and the actions components call
  core.js                  dataset selectors, shared state, search/filter logic
  data/languages.js        the 17-language dataset
  globe/                   globe.js (scene, loop, public API), controls.js, earth.js, atmosphere.js, markers.js, lineage.js
  components/              language-index, inspector, timeline, comparator, stage-notes, cluster-popover
  playground/              playground.js, javascript-runner.js, python-runner.js
  utils/                   dom.js, geometry.js (pure maths, unit-tested)
  styles/                  tokens, base, layout, components, responsive (+ main.css which imports them and the fonts)
tests/                     data, geometry and import-integrity tests (Node) + tests/browser (Playwright)
scripts/                   fetch-earth-texture.mjs, capture-screenshots.mjs
docs/                      VERIFICATION.md, DATA_NOTES.md
screenshots/               reference screenshots of the approved design
```

## Earth surface
By default the globe paints its surface from real country geometry (Natural Earth through the `world-atlas` package) and needs no download.
For a photographic Earth run `npm run fetch:earth` (NASA Blue Marble) or drop an equirectangular image at `public/assets/earth/earth-blue-marble.jpg`.
See `public/assets/earth/README.md`.

## Tests
```bash
npm test                                   # dataset, geometry/clustering maths, import and DOM-id integrity (no browser, no install needed)
npm i -D playwright && npx playwright install chromium
npm run test:browser                       # real Chromium; uses a three.js test double, so it checks app logic, not WebGL rendering
npm run screenshots                        # with `npm run dev` running: real screenshots into screenshots/
```

## Design notes
- Palette: ivory #E9E3D5, paper #DAD2C0, ink #202724, forest #455B50, rust #A9503D, bronze #A88658, grey #77776F. Fonts: Newsreader, IBM Plex Sans, IBM Plex Mono (self-hosted through `@fontsource`, no CDN).
- Components never import each other: `app.js` passes them `actions`, which keeps the module graph free of cycles.
- The globe rotates the Earth under fixed lights and only dollies the camera. Zoom is stored relative to the size that fits the free stage area, so resizing or opening a panel never leaves the globe too small or clipped.
- **OrbitControls is not used.** `src/globe/controls.js` is the custom orbit controller from the approved design (drag, wheel, pinch, flights). Replacing it with
  `three/addons/controls/OrbitControls.js` is a contained change if you prefer the stock controller, but it changes behaviour that was visually approved.
- Markers sit at their true coordinates and are never displaced; nearby ones merge into clusters. Lineage arcs use real parent and child positions along great circles lifted above the surface.

## Troubleshooting
| Problem | Fix |
|---|---|
| `npm: command not found` | Install Node.js (step 1), then reopen the terminal/VS Code. |
| `npm install` fails or hangs | Check your internet/proxy. Try `npm config get registry` (should be https://registry.npmjs.org/). |
| Port 5173 is in use | Vite picks the next free port and prints it, or run `npm run dev -- --port 3000`. |
| Message "The 3D globe needs WebGL" | Enable hardware acceleration in your browser, update graphics drivers, or try another browser. The rest of the app still works. |
| Globe is a plain painted Earth, not a photo | That is the default. Run `npm run fetch:earth` for the photo texture. |
| Python "Run" says Unavailable | The Pyodide runtime is downloaded from cdn.jsdelivr.net on first use; check your connection and any content blocker, then run again. |
| Fonts look different | The fonts come from npm (`@fontsource`). If `npm install` was interrupted, run it again. |
| Build opens blank from `file://` | Use `npm run preview` (or any static server); browsers restrict module and worker loading from `file://`. |

## Third-party software and data
See `THIRD_PARTY_NOTICES.md`.
