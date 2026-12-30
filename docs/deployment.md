# Deployment Guide

CodeQuesta Atlas is a static web application built with Vite.

GitHub is used for source-code management, and Cloudflare Pages is the planned hosting platform.

## Hosting Configuration

The intended deployment architecture is:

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
```

The production build generates static website files in the `dist` directory.

## Cloudflare Pages Settings

Use the following configuration when creating the Cloudflare Pages project:

| Setting | Value |
|---|---|
| Framework preset | Vite |
| Production branch | `main` |
| Root directory | `/` |
| Build command | `npm run build` |
| Build output directory | `dist` |

Connect the project to the GitHub repository:

https://github.com/Muhammad-Usman007/CODEQUESTA

Keep `package.json` and `package-lock.json` in the repository so the build environment can install the project's dependencies.

Once Git integration is configured, pushes to `main` should trigger production deployments.

## Local Production Verification

Before publishing changes, run the following commands from the project directory.

Install dependencies:

```bash
npm ci
```

Run automated tests:

```bash
npm test
```

Build the production application:

```bash
npm run build
```

The generated production files are placed in:

```text
dist/
```

Preview the production build locally:

```bash
npm run preview
```

Open the local address displayed in the terminal to inspect the production version.

## Deployment Verification

After the first successful Cloudflare Pages deployment, check the public website.

Verify that:

- The application loads without errors.
- The 3D globe renders and responds to interaction.
- Geographic markers appear and remain selectable.
- Marker clustering works.
- Search and paradigm filters work.
- The historical timeline updates the displayed languages.
- Language records and historical sources appear correctly.
- Language comparison works with up to three records.
- JavaScript and Python playgrounds execute supported examples.
- Desktop, tablet, and mobile layouts work.
- Keyboard navigation and accessibility features remain functional.

Also inspect the browser console and Cloudflare deployment logs for errors.

## Troubleshooting

If a deployment fails:

1. Open the failed deployment in the Cloudflare dashboard.
2. Inspect the build logs.
3. Identify the failure during dependency installation or production compilation.
4. Fix the issue in the source repository.
5. Push the correction and inspect the next deployment.

## Project Information

**Hosting platform:** Cloudflare Pages (planned)

**Source repository:**

https://github.com/Muhammad-Usman007/CODEQUESTA

**Live website:** Not yet published or verified.

Add the public Cloudflare Pages URL here after the first successful deployment has been tested.

---

**CodeQuesta Atlas**

*Built with Vite and maintained on GitHub.*