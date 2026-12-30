# CodeQuesta Atlas — Project Overview

**CodeQuesta Atlas** is an interactive educational project exploring the history of programming languages through a 3D globe, historical timeline, and language archive.

Instead of presenting programming languages as a long list, the project connects their history with the people, places, milestones, and ideas behind them.

Visitors can explore geographic origins, discover relationships between languages, compare programming languages, and experiment with JavaScript and Python directly in the browser.

## How the Project Started

CodeQuesta didn't start as an atlas.

My original plan was to build a programming game inspired by the idea behind CodeCombat, where people could learn programming through interactive gameplay instead of just reading explanations and writing exercises.

During development, I started working on a 3D globe. After completing it, I realized that the globe could become much more than a game element.

It could be the main way to explore the history of programming languages: where they originated, when they appeared, who created them, and which ideas influenced their design.

That changed the direction of the project.

Instead of continuing with the original game concept, I developed CodeQuesta into an interactive programming history atlas.

The original idea changed, but the goal stayed similar: make learning about programming more interesting and interactive.

## Project Information

| Detail | Information |
|---|---|
| Project name | CodeQuesta Atlas |
| Version | 2.3.0 |
| Project type | Interactive educational website |
| Main technologies | HTML, CSS, JavaScript, Three.js |
| Development tool | Vite |
| Source repository | GitHub |
| Hosting platform | Cloudflare Pages |
| Historical coverage | 1957–2016 |
| Language records | 17 |

## Main Features

### 1. Interactive 3D Globe

- Realistic Earth surface with an optional Blue Marble texture.
- Geographic markers for programming languages.
- Globe rotation and zoom controls.
- Touch support for mobile devices.
- Automatic rotation with interaction-aware pausing.
- Marker clustering for nearby geographic locations.
- Visual connections between related programming languages.
- Geographic coordinates and view-centre information.

### 2. Programming Language Archive

The archive contains 17 selected programming languages.

Each record provides historical and technical information, including:

- Language name and creator information.
- Timeline milestones.
- Geographic context.
- Programming paradigm.
- Historical description.
- Documented design influences.
- Historical source references.

### 3. Language Navigation and Search

- Search by language name, creator, and origin.
- Filter by programming paradigm.
- Browse the language index.
- Select languages directly from the globe.
- Explore clustered markers and their individual records.

### 4. Historical Timeline

The bottom timeline covers 1957 to 2016.

Visitors can move through the archive chronologically and explore programming languages according to their historical milestones.

Timeline interaction is connected to the language archive, allowing the displayed records to change as the selected year changes.

### 5. Language Comparison

The comparison interface supports up to three programming languages at once.

It provides a way to examine differences in:

- Historical milestones.
- Creators.
- Programming paradigms.
- Geographic context.
- Language descriptions.
- Documented influences.

### 6. In-Browser Code Playground

The playground supports two executable languages:

- **JavaScript:** Runs through a Web Worker.
- **Python:** Runs through Pyodide.

Additional controls include:

- Editable code examples.
- Copy and reset controls.
- Output display.
- Execution timeouts.
- Output limits.
- Read-only examples for languages without an implemented runtime.

### 7. Accessibility and Responsive Design

The application includes:

- Desktop, tablet, and mobile layouts.
- Touch-friendly globe interaction.
- Keyboard navigation.
- Accessible interface labels and focus indicators.
- Screen-reader announcements.
- Comparison and cluster interaction support.
- Reduced-motion considerations.

Windows Narrator was used during manual accessibility testing.

## Technology Stack

| Technology | Purpose |
|---|---|
| HTML | Application structure |
| CSS | Visual design and responsive layouts |
| Vanilla JavaScript | Application logic and interactions |
| Three.js | 3D globe rendering |
| Vite | Development server and production builds |
| Web Workers | Separate code execution from the main interface |
| Pyodide | Python execution in the browser |
| npm | Dependency management |
| Git and GitHub | Version control and source hosting |

## Engineering and Development

The application is organized into separate modules for the globe, language data, interface components, and code playground.

Some of the more challenging parts of development included:

- Rendering and controlling a 3D Earth.
- Positioning language markers using geographic coordinates.
- Keeping nearby markers selectable through clustering.
- Building a language influence graph.
- Synchronizing the timeline, search, filters, and language records.
- Running JavaScript and Python examples in the browser.
- Improving keyboard navigation and screen-reader accessibility.
- Making the interface work across desktop, tablet, and mobile layouts.

Several rounds of testing, debugging, and redesign helped shape the final application.

## Verification

The latest recorded local verification results include:

| Check | Result |
|---|---|
| Automated tests | 17 passed, 0 failed |
| Production build | Successful |
| Vite version | 8.4.6 |
| Dependency audit | 0 reported vulnerabilities |
| Production preview | Successful |
| Chrome desktop testing | Passed |
| Tablet testing | Passed |
| Mobile testing | Passed |
| Touch interactions | Passed |
| Keyboard navigation | Passed |
| Windows Narrator | Passed |
| 200% browser zoom | Passed |

The globe JavaScript bundle still produces a Vite chunk-size warning. Firefox and Edge have not received dedicated compatibility testing.

More details are available in `docs/VERIFICATION.md`.

## Project Structure

```text
CODEQUESTA/
├── .github/
│   └── workflows/
├── public/
│   ├── assets/
│   └── workers/
├── src/
│   ├── components/
│   ├── data/
│   ├── globe/
│   ├── playground/
│   └── styles/
├── tests/
├── docs/
├── scripts/
├── screenshots/
├── index.html
├── package.json
├── package-lock.json
├── vite.config.js
├── README.md
└── THIRD_PARTY_NOTICES.md
```

## Hosting and Source Code

The source code is maintained on GitHub:

https://github.com/Muhammad-Usman007/CODEQUESTA

Cloudflare Pages is the selected hosting platform for the website. The project uses Vite to generate the production files in the `dist` directory.

The live website address will be added once the correct Cloudflare Pages deployment has been verified.

## Documentation

- `README.md` — project introduction, features, technologies, and installation instructions.
- `docs/DATA_NOTES.md` — historical research, timeline meanings, sources, and geographic methodology.
- `docs/VERIFICATION.md` — automated and manual testing results.
- `THIRD_PARTY_NOTICES.md` — third-party dependencies, licenses, and external resources.
- `screenshots/README.md` — project screenshot and GIF information.

## AI Use

AI tools, including ChatGPT and Claude, assisted with architecture discussions, code generation, debugging, research organization, accessibility improvements, and documentation.

Generated suggestions were integrated into the project, tested, and revised during development.

The development process involved making design and technical decisions, testing features, tracking down bugs, and improving the application through multiple iterations.

---

**CodeQuesta Atlas**

*Programming has a history. Let's explore where it began.*