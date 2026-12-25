/**
 * JavaScript runner. Each run uses a fresh Web Worker (public/workers/js-worker.js): it has no DOM and no
 * access to the application's variables, network APIs are removed, and it is terminated on timeout or reset.
 */
import { assetUrl } from '../utils/dom.js';

export const JS_TIMEOUT_MS = 3000;
const active = new Set();

export function runJavaScript(code, { timeoutMs = JS_TIMEOUT_MS } = {}) {
  return new Promise(resolve => {
    let worker;
    try {
      worker = new Worker(assetUrl('workers/js-worker.js'));
    } catch (e) {
      resolve({ ok: false, kind: 'unavailable', out: '', err: `Web Workers are not available here (${e.name}).` });
      return;
    }
    let timer = null;
    const job = { cancel: () => finish({ ok: false, kind: 'cancelled', out: '', err: '' }) };
    function finish(result) {
      clearTimeout(timer);
      worker.terminate();
      active.delete(job);
      resolve(result);
    }
    active.add(job);
    timer = setTimeout(() => finish({ ok: false, kind: 'timeout', out: '', err: `Stopped after ${timeoutMs} ms (possible infinite loop).` }), timeoutMs);
    worker.onmessage = e => {
      const m = e.data || {};
      finish({ ok: m.ok === true, kind: m.ok === true ? 'ok' : 'error', out: String(m.out ?? ''), err: String(m.err ?? '') });
    };
    worker.onerror = ev => finish({ ok: false, kind: 'error', out: '', err: ev.message || 'The worker stopped unexpectedly.' });
    worker.postMessage({ code });
  });
}

export function cancelJavaScript() {
  [...active].forEach(job => job.cancel());
}
