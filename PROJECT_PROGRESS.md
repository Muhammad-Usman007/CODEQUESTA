# Project progress checkpoint

Status: **feature-complete; awaiting first run on a networked machine.** See docs/VERIFICATION.md for what was and was not tested.

## Done
- Complete Vite project (index.html, src/, public/, tests/, scripts/, docs/, README, third-party notices).
- Dataset (17 records, one documented coordinate correction), CSS split into five files (rendering identical to the approved V2.2 across 636 probes).
- Globe (earth, atmosphere, markers with order-independent clustering, great-circle lineage, custom orbit controls), components, playground workers.
- Offline tests (17), browser tests with a three.js double (71), screenshot and texture scripts.

## Not yet done / needs a networked machine
1. `npm install`, `npm run dev`, `npm run build`, `npm run preview` (never run: no internet in the build environment).
2. Look at the real globe; compare with screenshots/reference-v2.2/. Tune lighting/colours if it differs.
3. `npm run screenshots` to capture real screenshots into screenshots/.
4. Confirm a Python run succeeds online (Pyodide download).
5. Optional: `npm run fetch:earth`; verify the @fontsource file names resolve.

## Known limits
- OrbitControls (three/addons) intentionally not used; custom controller retained (see README).
- No package-lock.json (created by the first `npm install`).
- Dataset provenance doubts are listed in docs/DATA_NOTES.md; none were silently changed.
