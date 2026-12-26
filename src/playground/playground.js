/** Code laboratory facade: only languages marked executable in the dataset can run. */
import { runJavaScript, cancelJavaScript } from './javascript-runner.js';
import { runPython, cancelPython } from './python-runner.js';

export const MAX_CODE_CHARS = 50000;
const MAX_DISPLAY_CHARS = 20000;

export const isExecutable = runtime => runtime === 'javascript' || runtime === 'python';

function safeText(value, limit = MAX_DISPLAY_CHARS) {
  try {
    return String(value ?? '').slice(0, limit);
  } catch {
    return '';
  }
}

/** Resolves to { ok, kind, out, err }; worker failures are returned, never leaked as rejections. */
export async function runCode(runtime, code, hooks = {}) {
  const source = typeof code === 'string' ? code : String(code ?? '');

  if (source.length > MAX_CODE_CHARS) {
    return {
      ok: false,
      kind: 'too-large',
      out: '',
      err: `Code is too long. Limit: ${MAX_CODE_CHARS.toLocaleString()} characters.`,
    };
  }

  try {
    if (runtime === 'javascript') return await runJavaScript(source);
    if (runtime === 'python') return await runPython(source, hooks);
    return {
      ok: false,
      kind: 'unsupported',
      out: '',
      err: 'This sample is for reading only; it cannot be executed in the browser.',
    };
  } catch (error) {
    return {
      ok: false,
      kind: 'unavailable',
      out: '',
      err: safeText(error?.message || error, 2000) || 'The code runner failed unexpectedly.',
    };
  }
}

export function cancelRun() {
  cancelJavaScript();
  cancelPython();
}

const LABELS = {
  timeout: 'Timed out',
  unavailable: 'Unavailable',
  error: 'Error',
  unsupported: 'Not executable',
  'too-large': 'Input too large',
  cancelled: 'Cancelled',
};

/** Formats a bounded result. A failed run is never presented as a success. */
export function describeResult(result = {}) {
  const out = safeText(result.out);
  const err = safeText(result.err, 4000);
  let text;

  if (result.ok === true) {
    text = [out || (err ? '' : '(No output)'), err && `stderr:\n${err}`].filter(Boolean).join('\n');
  } else {
    const label = LABELS[result.kind] || 'Error';
    text = [out, `${label}: ${err || 'the run failed without a message'}`].filter(Boolean).join('\n');
  }

  if (text.length <= MAX_DISPLAY_CHARS) return text;
  const marker = '\n… display truncated';
  return text.slice(0, MAX_DISPLAY_CHARS - marker.length) + marker;
}