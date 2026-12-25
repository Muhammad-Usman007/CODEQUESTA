# Third-party notices

Installed by `npm install` (their licences travel with the packages in `node_modules/`):

| Package | Used for | Licence |
|---|---|---|
| three | 3D rendering | MIT |
| topojson-client | decoding map geometry | ISC |
| world-atlas | country and land geometry, derived from Natural Earth (public domain) | ISC (data: public domain) |
| @fontsource/newsreader | Newsreader typeface | package MIT; font SIL Open Font Licence 1.1 |
| @fontsource/ibm-plex-sans, @fontsource/ibm-plex-mono | IBM Plex typefaces | package MIT; fonts SIL Open Font Licence 1.1 |
| vite (dev dependency) | dev server and build | MIT |

Loaded at runtime only when you use the feature:

| Resource | Used for | Licence |
|---|---|---|
| Pyodide v0.27.5 (cdn.jsdelivr.net) | running the Python sample in the browser | MPL-2.0 |

Optional, not bundled:

| Resource | Used for | Licence |
|---|---|---|
| NASA Blue Marble Earth image (`npm run fetch:earth`, via the three-globe examples) | photographic Earth surface | NASA imagery is generally public domain; credit NASA Earth Observatory. Confirm the licence of the exact file you use before redistributing. |

The programming-language dataset (`src/data/languages.js`) is the project's own; see `docs/DATA_NOTES.md` for its provenance caveats.
