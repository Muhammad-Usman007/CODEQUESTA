# Verification & Testing

This document records automated and manual testing performed on CodeQuesta Atlas.

## Automated Tests

The project uses Node.js's built-in test runner.

Run:

```bash
npm test
```

Latest recorded results:

| Result | Count |
|---|---:|
| Passed | 17 |
| Failed | 0 |
| Skipped | 0 |

Tests cover:

- Language dataset structure and historical dates.
- Language lineage and chronology.
- Supported playground runtimes.
- Geographic calculations and globe interactions.
- Marker clustering.
- JavaScript and CSS imports.
- Required HTML elements and worker files.
- Package dependencies and application structure.

## Production Build

The production build uses Vite.

Run:

```bash
npm run build
```

The latest recorded successful build used Vite 8.4.6.

The globe JavaScript chunk exceeds Vite's default 500 kB warning threshold. The build still completes successfully, but further bundle optimization may be beneficial.

## Dependency Audit

Run:

```bash
npm audit
```

The latest recorded audit reported zero vulnerabilities.

This reflects the dependency tree at the time of the audit and does not guarantee that future dependencies or application code are vulnerability-free.

## Manual Testing

Manual testing was primarily performed in Google Chrome.

### Desktop

Tested at 1366 × 768.

Checked:

- Globe rendering and interaction.
- Search, filtering, and language selection.
- Inspector and comparison interfaces.
- Timeline and playground controls.
- Navigation and browser console.

### Tablet

Tested at:

- 768 × 1024.
- Portrait and landscape orientations.

Checked responsive layouts, touch interactions, globe controls, and panel sizing.

### Mobile

Tested at:

- 390 × 844.
- 320 × 568.

Checked:

- Responsive layout and navigation.
- Globe dragging and pinch zoom.
- Marker and cluster selection.
- Language index and inspector.
- Timeline controls.
- Touch targets and horizontal overflow.

### Additional Checks

- Empty search results.
- Long language records.
- JavaScript, Python, and Rust comparison.
- Browser zoom at 200%.
- Responsive layout changes.

## Accessibility

Keyboard navigation and Windows Narrator were manually tested.

Checks included:

- Tab and Shift + Tab navigation.
- Enter and Space activation.
- Escape handling.
- Timeline arrow-key navigation.
- Home, End, Page Up, and Page Down controls.
- Screen-reader labels and language record navigation.

## Code Playground

The playground supports JavaScript and Python.

Both runtimes were manually tested for:

- Code execution.
- Output display.
- Copy and reset controls.
- Error handling.

Execution limits and Web Workers help protect the interface from unresponsive code.

**Security limitation:** Web Workers are not a secure sandbox for arbitrary hostile code. The playground should not be considered safe for executing untrusted code.

Python execution uses Pyodide and requires external resources to load the runtime. Its initial startup depends on network availability.

## Production Preview

The local production build was opened and checked in Chrome.

Run:

```bash
npm run preview
```

A successful local production preview does not prove that the hosted deployment works.

## Known Limitations

- Dedicated Firefox and Microsoft Edge compatibility testing has not been completed.
- Browser automation tests are not currently part of the deployment pipeline.
- Globe performance can vary with browser, GPU, and device capabilities.
- Python runtime initialization depends on external resources.
- The globe bundle could benefit from further optimization.
- Live deployment verification remains separate from local testing.

## Verification Summary

| Area | Latest recorded result |
|---|---|
| Automated tests | 17 passed, 0 failed |
| Production build | Successful |
| Dependency audit | 0 reported vulnerabilities |
| Local production preview | Successful |
| Chrome desktop | Tested |
| Tablet and mobile | Tested |
| Touch interactions | Tested |
| Keyboard navigation | Tested |
| Windows Narrator | Tested |
| 200% browser zoom | Tested |
| JavaScript playground | Tested |
| Python playground | Tested |

These results describe recorded testing, not a guarantee of compatibility across every browser, device, or environment.