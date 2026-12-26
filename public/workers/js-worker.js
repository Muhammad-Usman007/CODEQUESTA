/*
 * JavaScript sample worker. This keeps synchronous examples and infinite loops
 * off the app's main thread. API restrictions below are best-effort only; a Web
 * Worker is NOT a security sandbox for arbitrary untrusted code.
 */
'use strict';

const send = self.postMessage.bind(self);
const MAX_CODE_CHARS = 50000;
const MAX_OUTPUT_CHARS = 20000;
const MAX_OUTPUT_LINES = 1000;
const MAX_ERROR_CHARS = 2000;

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
      // A browser may expose a non-configurable property. This is best-effort.
    }
  }
}

function safeFormat(value) {
  try {
    if (typeof value === 'string') return value;
    if (typeof value === 'bigint' || typeof value === 'symbol') return String(value);
    const json = JSON.stringify(value);
    return json === undefined ? String(value) : json;
  } catch {
    try {
      return String(value);
    } catch {
      return '[Unprintable value]';
    }
  }
}

self.onmessage = event => {
  const source = String(event.data?.code ?? '');
  if (source.length > MAX_CODE_CHARS) {
    send({
      ok: false,
      kind: 'too-large',
      out: '',
      err: `Code exceeds the ${MAX_CODE_CHARS.toLocaleString()} character limit.`,
    });
    return;
  }

  const lines = [];
  let size = 0;
  let truncated = false;

  const push = (prefix, args) => {
    if (lines.length >= MAX_OUTPUT_LINES) {
      truncated = true;
      return;
    }

    const line = prefix + args.map(safeFormat).join(' ');
    const separatorLength = lines.length ? 1 : 0;
    const remaining = MAX_OUTPUT_CHARS - size - separatorLength;
    if (remaining <= 0) {
      truncated = true;
      return;
    }

    const kept = line.slice(0, remaining);
    lines.push(kept);
    size += separatorLength + kept.length;
    if (kept.length < line.length) truncated = true;
  };

  const sandboxConsole = Object.freeze({
    log: (...args) => push('', args),
    info: (...args) => push('', args),
    warn: (...args) => push('WARN: ', args),
    error: (...args) => push('ERR: ', args),
  });

  restrictCommonNetworkApis();

  try {
    new Function('console', `"use strict";\n${source}`)(sandboxConsole);
    let out = lines.join('\n');
    if (truncated) {
      const marker = '\n… output truncated';
      out = out.slice(0, Math.max(0, MAX_OUTPUT_CHARS - marker.length)) + marker;
    }
    send({ ok: true, kind: 'ok', out, err: '' });
  } catch (error) {
    let out = lines.join('\n');
    if (truncated) {
      const marker = '\n… output truncated';
      out = out.slice(0, Math.max(0, MAX_OUTPUT_CHARS - marker.length)) + marker;
    }
    let err;
    try {
      err = `${error?.name || 'Error'}: ${error?.message || error}`;
    } catch {
      err = 'The sample threw an unreadable error.';
    }
    send({ ok: false, kind: 'error', out, err: String(err).slice(0, MAX_ERROR_CHARS) });
  }
};