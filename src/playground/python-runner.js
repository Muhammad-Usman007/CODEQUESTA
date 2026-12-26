/**
 * Python runner (Pyodide in a Web Worker). The worker is reused after successful runs
 * to avoid downloading/reinitialising Pyodide every time. It is terminated on timeout,
 * cancellation, or worker failure. A worker protects UI responsiveness; it is NOT a
 * security sandbox for arbitrary untrusted Python code.
 */
import { assetUrl } from '../utils/dom.js';

export const PY_LOAD_TIMEOUT_MS = 60000;
export const PY_RUN_TIMEOUT_MS = 10000;
export const PY_MAX_CODE_CHARS = 50000;

const MAX_OUTPUT_CHARS = 20000;
const MAX_ERROR_CHARS = 4000;

let worker = null;
let pending = null;
let nextId = 1;

function safeText(value, fallback = '', limit = MAX_OUTPUT_CHARS) {
  try {
    return String(value ?? fallback).slice(0, limit);
  } catch {
    return fallback;
  }
}

function terminateWorker(target = worker) {
  if (!target || target !== worker) return;
  target.terminate();
  worker = null;
}

export function runPython(code, { onStatus } = {}) {
  cancelPython();

  const source = typeof code === 'string' ? code : String(code ?? '');
  if (source.length > PY_MAX_CODE_CHARS) {
    return Promise.resolve({
      ok: false,
      kind: 'too-large',
      out: '',
      err: `Code is too long (${source.length.toLocaleString()} characters). Limit: ${PY_MAX_CODE_CHARS.toLocaleString()}.`,
    });
  }

  return new Promise(resolve => {
    const id = nextId++;
    let timer = null;
    let settled = false;
    let currentWorker = null;

    const finish = result => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      if (pending?.id === id) pending = null;
      resolve(result);
    };

    const arm = (ms, err) => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        terminateWorker(currentWorker);
        finish({ ok: false, kind: 'timeout', out: '', err });
      }, ms);
    };

    pending = { id, finish };

    try {
      worker ??= new Worker(assetUrl('workers/python-worker.js'));
      currentWorker = worker;
    } catch (error) {
      finish({
        ok: false,
        kind: 'unavailable',
        out: '',
        err: `Could not start the Python worker (${safeText(error?.message, 'unknown error', 300)}).`,
      });
      return;
    }

    currentWorker.onmessage = event => {
      const message = event.data;
      if (!message || message.id !== id || settled) return;

      if (message.type === 'status') {
        try {
          onStatus?.(safeText(message.text, '', 300));
        } catch {
          // A UI status callback must not strand the run promise.
        }
        if (message.phase === 'running') {
          arm(PY_RUN_TIMEOUT_MS, `Stopped after ${PY_RUN_TIMEOUT_MS / 1000} s (possible infinite loop).`);
        }
      } else if (message.type === 'done') {
        finish({
          ok: message.ok === true,
          kind: message.kind || (message.ok === true ? 'ok' : 'error'),
          out: safeText(message.out, '', MAX_OUTPUT_CHARS),
          err: safeText(message.err, '', MAX_ERROR_CHARS),
        });
      }
    };

    currentWorker.onerror = event => {
      terminateWorker(currentWorker);
      finish({
        ok: false,
        kind: 'unavailable',
        out: '',
        err: safeText(
          event.message,
          'The Python runtime could not be loaded. It is downloaded from jsDelivr on first use, so an internet connection is required once.',
          MAX_ERROR_CHARS,
        ),
      });
    };

    currentWorker.onmessageerror = () => {
      terminateWorker(currentWorker);
      finish({ ok: false, kind: 'unavailable', out: '', err: 'The Python worker sent an unreadable result.' });
    };

    arm(PY_LOAD_TIMEOUT_MS, 'The Python runtime did not finish loading in time. Check your internet connection and try again.');

    try {
      currentWorker.postMessage({ id, type: 'run', code: source });
    } catch (error) {
      terminateWorker(currentWorker);
      finish({
        ok: false,
        kind: 'unavailable',
        out: '',
        err: `Could not send code to the Python worker: ${safeText(error?.message, 'unknown error', MAX_ERROR_CHARS)}.`,
      });
    }
  });
}

export function cancelPython() {
  if (!pending) return;
  const current = pending;
  terminateWorker();
  current.finish({ ok: false, kind: 'cancelled', out: '', err: '' });
}