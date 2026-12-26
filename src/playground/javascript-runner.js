/**
 * JavaScript runner. Each run gets a fresh Web Worker so sample code cannot block
 * the app's main thread. This is a responsiveness boundary, NOT a secure sandbox
 * for untrusted code. The worker applies best-effort API restrictions and is killed
 * on timeout or reset.
 */
import { assetUrl } from '../utils/dom.js';

export const JS_TIMEOUT_MS = 3000;
export const MAX_CODE_CHARS = 50000;
export const MAX_OUTPUT_CHARS = 20000;
const MAX_ERROR_CHARS = 2000;
const active = new Set();

function safeText(value, fallback = '', limit = MAX_OUTPUT_CHARS) {
  try {
    return String(value ?? fallback).slice(0, limit);
  } catch {
    return fallback;
  }
}

export function runJavaScript(code, { timeoutMs = JS_TIMEOUT_MS } = {}) {
  const source = typeof code === 'string' ? code : String(code ?? '');
  if (source.length > MAX_CODE_CHARS) {
    return Promise.resolve({
      ok: false,
      kind: 'too-large',
      out: '',
      err: `Code is too long (${source.length.toLocaleString()} characters). Limit: ${MAX_CODE_CHARS.toLocaleString()}.`,
    });
  }

  const duration = Number.isFinite(timeoutMs)
    ? Math.max(250, Math.min(timeoutMs, 30000))
    : JS_TIMEOUT_MS;

  return new Promise(resolve => {
    let worker;
    try {
      worker = new Worker(assetUrl('workers/js-worker.js'));
    } catch (error) {
      resolve({
        ok: false,
        kind: 'unavailable',
        out: '',
        err: `Web Workers are not available here (${safeText(error?.name, 'Error', 120)}).`,
      });
      return;
    }

    let timer = null;
    let settled = false;

    function finish(result) {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      worker.onmessage = null;
      worker.onerror = null;
      worker.onmessageerror = null;
      worker.terminate();
      active.delete(job);
      resolve(result);
    }

    const job = {
      cancel: () => finish({ ok: false, kind: 'cancelled', out: '', err: '' }),
    };

    active.add(job);
    timer = setTimeout(() => {
      finish({
        ok: false,
        kind: 'timeout',
        out: '',
        err: `Stopped after ${duration} ms (possible infinite loop).`,
      });
    }, duration);

    worker.onmessage = event => {
      const message = event.data || {};
      finish({
        ok: message.ok === true,
        kind: message.ok === true ? 'ok' : (message.kind || 'error'),
        out: safeText(message.out, '', MAX_OUTPUT_CHARS),
        err: safeText(message.err, '', MAX_ERROR_CHARS),
      });
    };

    worker.onerror = event => {
      finish({
        ok: false,
        kind: 'error',
        out: '',
        err: safeText(event.message, 'The JavaScript worker stopped unexpectedly.', MAX_ERROR_CHARS),
      });
    };

    worker.onmessageerror = () => {
      finish({ ok: false, kind: 'error', out: '', err: 'The JavaScript worker sent an unreadable result.' });
    };

    try {
      worker.postMessage({ code: source });
    } catch (error) {
      finish({
        ok: false,
        kind: 'unavailable',
        out: '',
        err: `Could not send code to the worker: ${safeText(error?.message, 'unknown error', MAX_ERROR_CHARS)}.`,
      });
    }
  });
}

export function cancelJavaScript() {
  [...active].forEach(job => job.cancel());
}