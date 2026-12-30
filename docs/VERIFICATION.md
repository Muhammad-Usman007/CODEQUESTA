# Verification & Testing

This document records the automated and manual testing performed on CodeQuesta Atlas.

The project was tested across its core functionality, responsive layouts, keyboard accessibility, screen-reader support, code playground, and production build.

## 1. Automated Testing

The project uses Node.js's built-in test runner.

Run the tests with:

```bash
npm test
```

Latest recorded results:

| Result | Count |
|---|---:|
| Total tests | 17 |
| Passed | 17 |
| Failed | 0 |
| Skipped | 0 |

The automated tests cover:

- Language dataset structure and unique identifiers.
- Historical timeline boundaries and dates.
- Language lineage references and chronology.
- Supported playground runtimes.
- Geographic coordinate calculations.
- Globe flight and view-centre calculations.
- Marker clustering behavior.
- JavaScript imports and CSS imports.
- HTML references and required DOM elements.
- Playground worker files.
- Package dependencies and application structure.

## 2. Production Build

The production build uses Vite.

Run:

```bash
npm run build
```

The latest recorded successful build used Vite 8.4.6.

Selected build output:

| Asset | Size | Gzip size |
|---|---:|---:|
| HTML entry | 5.59 kB | 1.94 kB |
| Main CSS | 24.27 kB | 5.98 kB |
| Main JavaScript | 47.94 kB | 17.81 kB |
| Globe JavaScript | 604.66 kB | 166.50 kB |

The globe is loaded as a separate JavaScript chunk to reduce the amount of JavaScript required for the initial application interface.

### Build warning

The globe chunk exceeds Vite's default 500 kB warning threshold after minification.

The build still completes successfully, but the warning indicates that further bundle optimization is possible.

The warning has not been hidden by increasing the configured size limit.

## 3. Dependency Security

The dependency audit was performed using:

```bash
npm audit
```

Latest recorded result:

- Zero reported vulnerabilities.

This result reflects the dependency tree at the time of the audit. It does not guarantee that future dependency versions or application code are vulnerability-free.

## 4. Manual Browser Testing

The application was manually checked in Google Chrome.

### Desktop

Tested at:

- 1366 × 768

Checked:

- Globe rendering and interaction.
- Search and paradigm filtering.
- Language selection.
- Inspector behavior.
- Timeline interaction.
- Comparison interface.
- Playground controls.
- Navigation and layout.
- Browser console.

### Tablet

Tested at:

- 768 × 1024
- Portrait and landscape orientation.

Checked:

- Responsive layout changes.
- Touch interactions.
- Navigation and panel sizing.
- Globe interaction.
- Language selection.

### Mobile

Tested at:

- 390 × 844
- 320 × 568

Checked:

- Mobile layout and navigation.
- Globe dragging and pinch zoom.
- Marker selection.
- Cluster interaction.
- Language index.
- Inspector content.
- Timeline controls.
- Touch-friendly controls.
- Overflow and small-screen layout.

### Additional visual checks

The following situations were also tested:

- Empty search results.
- Long Python language records.
- Comparison modal with JavaScript, Python, and Rust.
- Chrome browser zoom at 200%.
- Desktop layout after responsive changes.

## 5. Keyboard Accessibility

Keyboard navigation was tested throughout the application.

Verified interactions include:

- Moving between controls using Tab and Shift + Tab.
- Activating focused controls with Enter and Space.
- Closing relevant interface elements using Escape.
- Navigating the historical timeline with arrow keys.
- Using Home and End for timeline boundaries.
- Using Page Up and Page Down for larger timeline steps.
- Navigating language records and interface controls without a mouse.

## 6. Screen Reader Testing

Windows Narrator was used for manual accessibility testing.

The checks included:

- Reading interface labels.
- Navigating interactive controls.
- Reading language records.
- Following the historical archive content.
- Moving through the record and archive sections.

The full Narrator walkthrough was completed successfully during manual testing.

## 7. Code Playground Testing

The code playground supports JavaScript and Python examples.

### JavaScript

- Execute example code.
- Display output.
- Copy code.
- Reset examples.
- Handle execution errors.
- Apply worker execution timeouts and output limits.

### Python

- Load the Pyodide runtime.
- Execute Python examples.
- Display output.
- Copy and reset code.
- Handle runtime loading and execution errors.

The playground was manually tested with both supported languages.

Python's first runtime load requires downloading Pyodide resources, so the initial experience depends on network availability.

### Security and isolation limitation

Web Workers and execution limits improve responsiveness and isolate execution from the main interface, but they should not be considered a secure sandbox for running arbitrary hostile code.

## 8. Production Preview

The local production preview was started successfully after building the application.

Command:

```bash
npm exec vite -- preview
```

The resulting production version was opened in Chrome and manually checked.

This verifies the local production build, not the final hosted deployment.

## 9. Hosting and Deployment

The project uses GitHub as its public source-code repository.

The selected hosting platform is Cloudflare Pages, using the Vite production build.

Expected deployment configuration:

| Setting | Value |
|---|---|
| Framework | Vite |
| Production branch | `main` |
| Build command | `npm run build` |
| Build output directory | `dist` |
| Root directory | Repository root |

A successful local build does not by itself prove that the hosted deployment is working.

The live deployment should be opened and checked after the correct Cloudflare Pages project has been published.

## 10. Testing Limitations

Some areas have not received dedicated compatibility or performance testing.

- Firefox and Microsoft Edge have not received dedicated manual compatibility testing.
- The manual browser checks were primarily performed in Chrome.
- The automated tests do not replace testing on every physical device or graphics configuration.
- Globe rendering and performance can vary with browser, GPU, and device capabilities.
- Python runtime initialization depends on external resources being available.
- Further optimization of the globe JavaScript bundle is possible.

## 11. Verification Summary

The recorded local verification results are:

| Area | Result |
|---|---|
| Automated tests | 17 passed, 0 failed |
| Vite production build | Successful |
| Dependency audit | 0 reported vulnerabilities |
| Local production preview | Successful |
| Chrome desktop testing | Passed |
| Tablet testing | Passed |
| Mobile testing | Passed |
| Touch interactions | Passed |
| Keyboard navigation | Passed |
| Windows Narrator | Passed |
| 200% browser zoom | Passed |
| JavaScript playground | Passed |
| Python playground | Passed |

These results describe the latest recorded local testing. They should not be interpreted as a guarantee of compatibility across every browser, device, or environment.

---

**CodeQuesta Atlas**

*Tested, explored, and built to make programming history interactive.*