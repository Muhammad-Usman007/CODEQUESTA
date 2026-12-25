/**
 * Python runner (Pyodide, WebAssembly). The runtime lives in a Web Worker (public/workers/python-worker.js)
 * and is downloaded from jsDelivr on first use (about 10 MB, then cached by the browser).
 * Two watchdogs: one for loading, one for the run itself; either terminates the worker, which is rebuilt on the next run.
 */
import { assetUrl } from '../utils/dom.js';

export const PY_LOAD_TIMEOUT_MS = 60000;
export const PY_RUN_TIMEOUT_MS = 10000;

let worker = null;
let pending = null;
let nextId = 1;

function terminateWorker() {
  if (worker) { worker.terminate(); worker = null; }
}

export function runPython(code, { onStatus } = {}) {
  cancelPython();
  return new Promise(resolve => {
    const id = nextId++;
    let timer = null;
    const finish = result => {
      clearTimeout(timer);
      if (pending && pending.id === id) pending = null;
      resolve(result);
    };
    const arm = (ms, err) => {
      clearTimeout(timer);
      timer = setTimeout(() => { terminateWorker(); finish({ ok: false, kind: 'timeout', out: '', err }); }, ms);
    };
    pending = { id, finish };

    try {
      worker ??= new Worker(assetUrl('workers/python-worker.js'));
    } catch (e) {
      finish({ ok: false, kind: 'unavailable', out: '', err: `Could not start the Python worker (${e.message}).` });
      return;
    }
    worker.onmessage = e => {
      const m = e.data;
      if (!m || m.id !== id) return;
      if (m.type === 'status') {
        onStatus?.(String(m.text));
        if (m.phase === 'running') arm(PY_RUN_TIMEOUT_MS, `Stopped after ${PY_RUN_TIMEOUT_MS / 1000} s (possible infinite loop).`);
      } else if (m.type === 'done') {
        finish({ ok: m.ok === true, kind: m.ok === true ? 'ok' : 'error', out: String(m.out ?? ''), err: String(m.err ?? '') });
      }
    };
    worker.onerror = ev => {
      terminateWorker();
      finish({ ok: false, kind: 'unavailable', out: '', err: ev.message || 'The Python runtime could not be loaded. Pyodide is downloaded from jsDelivr on first use, so an internet connection is required once.' });
    };
    arm(PY_LOAD_TIMEOUT_MS, 'The Python runtime did not finish loading in time. Check your internet connection and try again.');
    worker.postMessage({ id, type: 'run', code });
  });
}

export function cancelPython() {
  if (!pending) return;
  const p = pending;
  terminateWorker();
  p.finish({ ok: false, kind: 'cancelled', out: '', err: '' });
}
