/* Python runner (classic Web Worker + Pyodide). Pyodide is fetched from jsDelivr the first time it is needed. */
const PYODIDE_BASE = 'https://cdn.jsdelivr.net/pyodide/v0.27.5/full/';
let pyodide = null;

const reply = (id, message) => self.postMessage({ id, ...message });

self.onmessage = async e => {
  const { id, type, code } = e.data || {};
  if (type !== 'run') return;
  try {
    if (!pyodide) {
      reply(id, { type: 'status', phase: 'loading', text: 'Loading the Python runtime (first run only, about 10 MB)…' });
      importScripts(`${PYODIDE_BASE}pyodide.js`);
      pyodide = await loadPyodide({ indexURL: PYODIDE_BASE });
    }
    reply(id, { type: 'status', phase: 'running', text: 'Running…' });
    const out = [];
    const err = [];
    pyodide.setStdout({ batched: s => out.push(s) });
    pyodide.setStderr({ batched: s => err.push(s) });
    const globals = pyodide.globals.get('dict')(); // a fresh namespace per run
    try {
      await pyodide.runPythonAsync(String(code), { globals });
      reply(id, { type: 'done', ok: true, out: out.join('\n'), err: err.join('\n') });
    } catch (x) {
      reply(id, { type: 'done', ok: false, out: out.join('\n'), err: String((x && x.message) || x) });
    } finally {
      globals.destroy();
    }
  } catch (x) {
    reply(id, { type: 'done', ok: false, out: '', err: `Could not start the Python runtime: ${(x && x.message) || x}` });
  }
};
