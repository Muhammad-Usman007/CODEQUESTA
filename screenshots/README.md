# Screenshots

## `reference-v2.2/`
Five real browser screenshots of the approved V2.2 design (the Claude Artifact), supplied by the project owner.
They are the visual reference for this project: desktop default, desktop with the Python record, and the phone Globe, Index and Record states
(`mobile-record-empty.png` shows the Record tab before any language is selected).

## Capturing screenshots of this application
The build environment that produced this project had no internet and no GPU, so **screenshots of the running application with the real
three.js globe were not captured there.** Capture them on your machine:

```bash
npm run dev                     # terminal 1
npm run screenshots             # terminal 2 (needs: npm i -D playwright && npx playwright install chromium)
```

This writes `desktop-globe.png`, `desktop-python-record.png`, `mobile-globe.png`, `mobile-index.png` and `mobile-python-record.png`
into this folder, from the live app at http://localhost:5173/. Compare them with `reference-v2.2/`.
