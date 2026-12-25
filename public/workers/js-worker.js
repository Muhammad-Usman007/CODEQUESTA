/* Sandboxed JavaScript runner (classic Web Worker). Receives { code }, replies { ok, out, err }. */
'use strict';
const post = self.postMessage.bind(self);
const MAX_CHARS = 20000;

const format = v => {
  if (typeof v === 'string') return v;
  try { return typeof v === 'object' && v !== null ? JSON.stringify(v) : String(v); } catch { return String(v); }
};

self.onmessage = e => {
  const lines = [];
  let size = 0;
  const push = (prefix, args) => {
    if (size > MAX_CHARS) return;
    const line = prefix + args.map(format).join(' ');
    size += line.length;
    lines.push(line);
  };
  const sandboxConsole = {
    log: (...a) => push('', a),
    info: (...a) => push('', a),
    warn: (...a) => push('WARN: ', a),
    error: (...a) => push('ERR: ', a),
  };
  // Remove ways to reach the network or other threads from the sample code.
  for (const name of ['fetch', 'XMLHttpRequest', 'WebSocket', 'EventSource', 'importScripts', 'indexedDB', 'caches', 'BroadcastChannel', 'SharedWorker', 'Worker', 'postMessage']) {
    try { Object.defineProperty(self, name, { value: undefined, configurable: true }); } catch { /* ignore */ }
  }
  const tail = () => (size > MAX_CHARS ? '\n… output truncated' : '');
  try {
    new Function('console', `"use strict";\n${String(e.data && e.data.code)}`)(sandboxConsole);
    post({ ok: true, out: lines.join('\n') + tail() });
  } catch (x) {
    post({ ok: false, out: lines.join('\n') + tail(), err: `${(x && x.name) || 'Error'}: ${(x && x.message) || x}` });
  }
};
