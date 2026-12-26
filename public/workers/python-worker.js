/*
 * Pyodide worker. The runtime is loaded before sample-code restrictions are applied.
 * The restrictions reduce accidental access to worker capabilities; they do NOT turn
 * Pyodide or a Web Worker into a secure sandbox for arbitrary untrusted Python code.
 */
const PYODIDE_BASE = 'https://cdn.jsdelivr.net/pyodide/v0.27.5/full/';
const MAX_CODE_CHARS = 50000;
const MAX_OUTPUT_CHARS = 20000;
const MAX_ERROR_CHARS = 4000;

const nativePostMessage = self.postMessage.bind(self);
const reply = (id, message) => nativePostMessage({ id, ...message });
let pyodide = null;

function safeText(value, fallback = '', limit = MAX_ERROR_CHARS) {
  try {
    return String(value ?? fallback).slice(0, limit);
  } catch {
    return fallback;
  }
}

function restrictCommonNetworkApis() {
  const names = [
    'fetch', 'XMLHttpRequest', 'WebSocket', 'EventSource', 'importScripts',
    'indexedDB', 'caches', 'BroadcastChannel', 'SharedWorker', 'Worker',
    'postMessage', 'close', 'WebTransport', 'RTCPeerConnection',
  ];

  for (const name of names) {
    try {
      Object.defineProperty(self, name, {
        value: undefined,
        writable: false,
        configurable: false,
      });
    } catch {
      // Best-effort only; browser globals can differ.
    }
  }
}

function createOutputCapture() {
  const stdout = [];
  const stderr = [];
  let remaining = MAX_OUTPUT_CHARS;
  let truncated = false;

  const append = (target, value) => {
    let chunk;
    try {
      chunk = String(value ?? '');
    } catch {
      chunk = '[Unprintable output]';
    }
    if (remaining <= 0) {
      truncated = true;
      return;
    }

    const kept = chunk.slice(0, remaining);
    target.push(kept);
    remaining -= kept.length;
    if (kept.length < chunk.length) truncated = true;
  };

  return {
    stdout: value => append(stdout, value),
    stderr: value => append(stderr, value),
    result() {
      let out = stdout.join('');
      let err = stderr.join('');

      if (truncated) {
        const marker = '\n… output truncated';
        const budget = MAX_OUTPUT_CHARS - marker.length;
        if (out.length) {
          out = out.slice(0, Math.max(0, budget - err.length)) + marker;
        } else {
          err = err.slice(0, budget) + marker;
        }
      }

      return { out, err };
    },
  };
}

self.onmessage = async event => {
  const { id, type, code } = event.data || {};
  if (type !== 'run') return;

  const source = String(code ?? '');
  if (source.length > MAX_CODE_CHARS) {
    reply(id, {
      type: 'done',
      ok: false,
      kind: 'too-large',
      out: '',
      err: `Code exceeds the ${MAX_CODE_CHARS.toLocaleString()} character limit.`,
    });
    return;
  }

  try {
    if (!pyodide) {
      reply(id, { type: 'status', phase: 'loading', text: 'Loading the Python runtime (first run only, about 10 MB)…' });
      importScripts(`${PYODIDE_BASE}pyodide.js`);
      pyodide = await loadPyodide({ indexURL: PYODIDE_BASE });
    }

    // Pyodide needs network access to load. Remove common network and worker APIs
    // only after the runtime has finished loading and before running the sample.
    restrictCommonNetworkApis();

    reply(id, { type: 'status', phase: 'running', text: 'Running…' });

    const capture = createOutputCapture();
    pyodide.setStdout({ batched: capture.stdout });
    pyodide.setStderr({ batched: capture.stderr });

    const globals = pyodide.globals.get('dict')();
    try {
      await pyodide.runPythonAsync(source, { globals });
      const { out, err } = capture.result();
      reply(id, { type: 'done', ok: true, kind: 'ok', out, err });
    } catch (error) {
      const captured = capture.result();
      const message = safeText(error?.message || error, 'Python execution failed.', MAX_ERROR_CHARS);
      reply(id, {
        type: 'done',
        ok: false,
        kind: 'error',
        out: captured.out,
        err: [captured.err, message].filter(Boolean).join('\n').slice(0, MAX_ERROR_CHARS),
      });
    } finally {
      try {
        globals.destroy();
      } catch {
        // A cleanup failure should not turn an otherwise completed run into a second result.
      }
    }
  } catch (error) {
    reply(id, {
      type: 'done',
      ok: false,
      kind: 'unavailable',
      out: '',
      err: `Could not start the Python runtime: ${safeText(error?.message || error, 'unknown error', MAX_ERROR_CHARS)}`,
    });
  }
};