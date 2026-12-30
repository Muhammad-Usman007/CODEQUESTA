# Third-Party Notices

CodeQuesta Atlas uses open-source libraries, typefaces, geographic data, and external runtime resources.

This document identifies the principal third-party components and their licenses. It is a summary, not an exhaustive list of every transitive dependency or a replacement for the original license notices.

## 1. JavaScript Dependencies

| Package | Declared version | Purpose | License |
|---|---|---|---|
| [Three.js](https://github.com/mrdoob/three.js) | `0.170.0` | 3D globe rendering | MIT |
| [topojson-client](https://github.com/topojson/topojson-client) | `^3.1.0` | Processing geographic geometry | ISC |
| [world-atlas](https://github.com/topojson/world-atlas) | `^2.0.2` | Geographic country and land data | ISC |
| [Vite](https://github.com/vitejs/vite) | `8.4.6` | Development server and production build | MIT |

Vite is a development dependency. The other listed packages are application dependencies.

The versions shown are the declarations in `package.json`. The lockfile records the resolved dependency versions.

The package distributions contain their own license and copyright information.

## 2. Fonts and Typography

The project uses the following typefaces through Fontsource:

| Typeface | Package | Declared version | License |
|---|---|---|---|
| IBM Plex Sans | `@fontsource/ibm-plex-sans` | `^5.0.0` | SIL Open Font License 1.1 |
| IBM Plex Mono | `@fontsource/ibm-plex-mono` | `^5.0.0` | SIL Open Font License 1.1 |
| Newsreader | `@fontsource/newsreader` | `^5.0.0` | SIL Open Font License 1.1 |

Original typeface projects:

- [IBM Plex](https://github.com/IBM/plex)
- [Newsreader](https://github.com/productiontype/NewsReader)

The fonts are bundled into the website through the installed Fontsource packages.

When redistributing font files, retain their applicable copyright and SIL Open Font License notices.

## 3. Python Runtime

The Python playground uses **Pyodide 0.27.5**.

| Resource | Purpose | License |
|---|---|---|
| [Pyodide](https://github.com/pyodide/pyodide/tree/0.27.5) | Running Python in the browser through WebAssembly | MPL-2.0 |

Pyodide is loaded from jsDelivr:

`https://cdn.jsdelivr.net/pyodide/v0.27.5/full/`

It is an external runtime resource rather than a direct npm dependency.

An internet connection is required for the initial runtime download.

The Pyodide distribution and its included packages may contain additional license and attribution notices. Those notices remain applicable to their respective components.

## 4. Geographic Data

The globe's default surface is generated from country and land geometry supplied by `world-atlas`.

Two separate licenses apply:

- The `world-atlas` npm package is distributed under the ISC license.
- Its underlying Natural Earth geographic data is public domain.

The project uses this geometry to draw:

- Country shapes.
- Land areas.
- Country borders.
- Geographic latitude and longitude references.

Sources:

- [Natural Earth Terms of Use](https://www.naturalearthdata.com/about/terms-of-use/)
- [World Atlas](https://github.com/topojson/world-atlas)

Natural Earth data may be used under its published public-domain terms.

## 5. Optional NASA Blue Marble Texture

The project can optionally use a photographic Earth texture instead of its generated vector surface.

The optional download command is:

```bash
npm run fetch:earth
```

The download script retrieves the image from the three-globe example asset distribution:

`https://unpkg.com/three-globe/example/img/earth-blue-marble.jpg`

The project's download script identifies this image as NASA Blue Marble imagery and includes credit to NASA Earth Observatory.

Because the configured URL serves a package-distributed copy rather than a direct NASA download, verify the exact image provenance and applicable usage conditions before redistributing the downloaded file.

The application works without this optional image and uses its generated geographic surface by default.

## 6. Project License

The original CodeQuesta Atlas project code is licensed under the **MIT License**.

See the `LICENSE` file in the repository root for the complete license text and copyright notice.

The project license does not replace or override the separate licenses governing third-party libraries, fonts, geographic data, runtime components, or external assets.

## 7. Maintaining These Notices

When adding or updating third-party components:

- Check the component's official license and copyright notices.
- Review any additional notices required by bundled assets or runtime packages.
- Update this document when the project's principal third-party components change.
- Preserve applicable upstream notices when redistributing third-party files.

This document summarizes the principal components used by the project. The original package and asset licenses remain authoritative.

---

**CodeQuesta Atlas**

Third-party components remain subject to the licenses and terms of their respective authors and publishers.