/** Code laboratory facade: only languages marked executable in the dataset can run; everything else stays read-only. */
import { runJavaScript, cancelJavaScript } from './javascript-runner.js';
import { runPython, cancelPython } from './python-runner.js';

export const isExecutable = runtime => runtime === 'javascript' || runtime === 'python';

/** Resolves to { ok, kind, out, err } where kind is ok | error | timeout | unavailable | cancelled | unsupported. */
export function runCode(runtime, code, hooks = {}) {
  if (runtime === 'javascript') return runJavaScript(code);
  if (runtime === 'python') return runPython(code, hooks);
  return Promise.resolve({ ok: false, kind: 'unsupported', out: '', err: 'This sample is for reading only; it cannot be executed in the browser.' });
}

export function cancelRun() {
  cancelJavaScript();
  cancelPython();
}

const LABELS = { timeout: 'Timed out', unavailable: 'Unavailable', error: 'Error', unsupported: 'Not executable' };

/** Text shown in the output panel. A failed run is never presented as a success. */
export function describeResult(r) {
  if (r.ok) return [r.out || (r.err ? '' : '(No output)'), r.err && `stderr:\n${r.err}`].filter(Boolean).join('\n');
  return [r.out, `${LABELS[r.kind] || 'Error'}: ${r.err || 'the run failed without a message'}`].filter(Boolean).join('\n');
}
