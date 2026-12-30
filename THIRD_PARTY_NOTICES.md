# Third-Party Notices

CodeQuesta Atlas uses several open-source libraries, typefaces, and external resources.

This file identifies the main third-party components used by the project and their respective licenses.

The versions listed below reflect the dependencies declared in `package.json` or the exact external runtime version used by the application.

## 1. JavaScript Dependencies

| Package | Version | Purpose | License |
|---|---|---|---|
| [Three.js](https://github.com/mrdoob/three.js) | 0.170.0 | 3D globe rendering | MIT |
| [topojson-client](https://github.com/topojson/topojson-client) | ^3.1.0 | Converting and processing map geometry | ISC |
| [world-atlas](https://github.com/topojson/world-atlas) | ^2.0.2 | Geographic country and land data | ISC |
| [Vite](https://github.com/vitejs/vite) | 8.4.6 | Development server and production build | MIT |

Vite is a development dependency. The other listed packages are application dependencies.

The package lockfile records the resolved dependency versions.

## 2. Fonts and Typography

The project uses the following typefaces through Fontsource:

| Typeface | Package | License |
|---|---|---|
| IBM Plex Sans | `@fontsource/ibm-plex-sans` | SIL Open Font License 1.1 |
| IBM Plex Mono | `@fontsource/ibm-plex-mono` | SIL Open Font License 1.1 |
| Newsreader | `@fontsource/newsreader` | SIL Open Font License 1.1 |

Original typeface projects:

- [IBM Plex](https://github.com/IBM/plex)
- [Newsreader](https://github.com/productiontype/NewsReader)

The fonts are bundled into the website through the installed Fontsource packages.

When redistributing the font files separately, retain the applicable copyright and SIL Open Font License notices.

## 3. Python Runtime

The Python playground uses **Pyodide 0.27.5**.

| Resource | Purpose | License |
|---|---|---|
| [Pyodide](https://github.com/pyodide/pyodide/tree/0.27.5) | Running Python in the browser through WebAssembly | MPL-2.0 |

Pyodide is loaded from jsDelivr when the visitor first uses the Python playground:

`https://cdn.jsdelivr.net/pyodide/v0.27.5/full/`

An internet connection is required for the initial runtime download.

The Pyodide distribution includes additional components that may carry their own notices and licenses. Refer to the license files included with the exact distribution when redistributing those components.

## 4. Geographic Data

The globe's default surface is generated from country and land geometry supplied by `world-atlas`.

The data originates from **Natural Earth**, which provides public-domain geographic datasets.

The project uses this geometry to draw its own Earth surface, including:

- Country shapes.
- Land areas.
- Country borders.
- Geographic latitude and longitude references.

Sources:

- [Natural Earth](https://www.naturalearthdata.com/)
- [World Atlas](https://github.com/topojson/world-atlas)

The `world-atlas` package itself is distributed under the ISC license. Its underlying Natural Earth geographic data is public domain.

## 5. Optional NASA Blue Marble Texture

The project can optionally use a photographic Earth texture instead of the generated vector surface.

The optional download script is:

`npm run fetch:earth`

It retrieves the image from the three-globe example asset distribution:

`https://unpkg.com/three-globe/example/img/earth-blue-marble.jpg`

The image is identified by the project download script as NASA Blue Marble imagery.

Credit: **NASA Earth Observatory.**

NASA imagery is generally public domain, but the source and usage conditions of the exact image should be checked before redistributing it.

The application works without this optional image and uses its generated geographic surface by default.

## 6. Dependency License Information

The dependency packages contain their own license and attribution information.

Installing dependencies with:

```bash
npm ci
```

restores the packages from `package-lock.json`, including their package metadata and license files.

When updating dependencies, review their license information and update this document when the project's third-party components change.

## 7. Project-Owned Material

The following project-specific material was created or assembled for CodeQuesta Atlas:

- Application interface and layouts.
- Globe interaction and marker system.
- Language archive and its data structure.
- Timeline and comparison interface.
- Playground integration and interface.
- Project-specific styles and visual design.
- Project documentation and screenshots.

Historical facts and geographic datasets retain their respective source attribution and licensing conditions.

## 8. Project License

This document identifies third-party licenses. It does not grant a license to reuse the original CodeQuesta Atlas application code.

The repository does not currently declare a separate open-source license for the project's own code. A public GitHub repository should not be assumed to mean that its original contents are public domain.

---

**CodeQuesta Atlas**

Third-party components remain the property of their respective authors and are used under their applicable licenses.