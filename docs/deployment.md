# Deployment Guide

CodeQuesta Atlas uses GitHub for source-code management and Cloudflare Pages for website hosting.

The application is built with Vite. Its production files are generated in the `dist` directory and served as a static website.

## 1. Hosting Architecture

The deployment process follows this structure:

```text
GitHub Repository
       |
       v
Cloudflare Pages
       |
       v
Install Dependencies
       |
       v
Build with Vite
       |
       v
Generate dist/
       |
       v
Publish Website
       |
       v
Public Cloudflare Pages URL
```

GitHub stores the source code, while Cloudflare Pages builds and hosts the published application.

## 2. Cloudflare Pages Configuration

The project uses the following build settings:

| Setting | Configuration |
|---|---|
| Framework preset | Vite |
| Production branch | `main` |
| Root directory | Repository root |
| Build command | `npm run build` |
| Build output directory | `dist` |

Cloudflare Pages installs the project's dependencies using its connected Git build environment and runs the configured build command.

The `dist` directory contains the production-ready files that Cloudflare Pages publishes.

## 3. GitHub Integration

Cloudflare Pages is connected to the public GitHub repository:

https://github.com/Muhammad-Usman007/CODEQUESTA

The production branch is `main`.

With Git integration enabled, pushing changes to the production branch triggers a new production build and deployment.

Other configured branches can be used for preview deployments.

## 4. Local Production Build

Before publishing changes, test the production build locally.

Install the dependencies:

```bash
npm ci
```

Run the automated tests:

```bash
npm test
```

Create the production build:

```bash
npm run build
```

The generated website files are placed in:

```text
dist/
```

To preview the production build locally:

```bash
npm exec vite -- preview
```

Vite prints the local preview address in the terminal.

## 5. Deployment Verification

After a Cloudflare Pages deployment completes, verify the public website.

The following areas should be checked:

- The main application loads without errors.
- The 3D globe renders correctly.
- Globe rotation and zoom work.
- Geographic markers appear and remain selectable.
- Marker clustering and language selection work.
- Search and paradigm filters work.
- The historical timeline updates the displayed languages.
- Language records and historical sources appear correctly.
- Language comparison works with up to three records.
- JavaScript and Python playgrounds execute their supported examples.
- Responsive layouts work on desktop, tablet, and mobile.
- Keyboard navigation and accessibility features remain functional.

The deployment should also be checked through the browser console and Cloudflare deployment logs.

## 6. Important Deployment Notes

### Cloudflare Pages versus Cloudflare Workers

CodeQuesta Atlas is a static Vite website and is hosted through Cloudflare Pages.

The Pages build configuration uses `npm run build` and publishes `dist`.

The command:

```bash
npx wrangler deploy
```

is used for deploying Cloudflare Workers, not for the normal Git-integrated Pages deployment configured for this project.

### Build failures

When a deployment fails:

1. Open the deployment in the Cloudflare dashboard.
2. Inspect the build logs.
3. Identify whether the error occurred during dependency installation, testing, or production compilation.
4. Fix the issue in the source repository.
5. Push the corrected changes and verify the next deployment.

### Source-code changes

The production website should be updated through the connected GitHub repository.

Changes pushed to `main` trigger the configured production deployment.

## 7. Published Website

**Hosting platform:** Cloudflare Pages

**Source repository:**

https://github.com/Muhammad-Usman007/CODEQUESTA

**Live website:**

[Add the verified Cloudflare Pages URL]

The live URL should be recorded after the successful Pages deployment has been tested.

---

**CodeQuesta Atlas**

*Built with Vite, hosted with Cloudflare Pages, and maintained on GitHub.*