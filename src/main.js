import { startApp } from './app.js';

const app = startApp();

// Diagnostic handle for the browser tests (open the page with ?debug). Not used by the application itself.
if (new URLSearchParams(location.search).has('debug')) window.__atlas = app;
