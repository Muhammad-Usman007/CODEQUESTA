/** The language record: history, sources, lineage, comparison and code laboratory. */
import { S, byId, kids, MAX_COMPARE, $, esc } from '../core.js';
import { runCode, cancelRun, describeResult, isExecutable } from '../playground/playground.js';

let actions;
let shown;

const links = ids => {
  const records = ids.map(id => byId.get(id)).filter(Boolean);

  return records.length
    ? records.map(l =>
        `<button data-go="${esc(l.id)}">${esc(l.name)}</button>`
      ).join('')
    : '<span class="none">None listed</span>';
};

/** Only allow normal HTTP(S) links from the dataset. */
function safeSourceUrl(value) {
  try {
    const url = new URL(String(value));

    return url.protocol === 'https:' || url.protocol === 'http:'
      ? url.href
      : null;
  } catch {
    return null;
  }
}

function renderSources(sources) {
  if (!Array.isArray(sources)) return '';

  const items = sources.map(source => {
    const href = safeSourceUrl(source?.url);
    const title = String(source?.title ?? '').trim();

    if (!href || !title) return '';

    const domain = new URL(href).hostname.replace(/^www\./, '');

    return `<li>
      <a class="source-link"
         href="${esc(href)}"
         target="_blank"
         rel="noopener noreferrer">
        <span>${esc(title)}</span>
        <span class="source-domain">${esc(domain)}</span>
      </a>
      ${source.note ? `<p>${esc(source.note)}</p>` : ''}
    </li>`;
  }).filter(Boolean);

  if (!items.length) return '';

  return `<section class="historical-sources" aria-label="Historical sources">
    <h3>Historical sources</h3>
    <ul class="source-list">${items.join('')}</ul>
    <p class="sources-caption">
      References for the historical details in this record.
      Links open in a new tab.
    </p>
  </section>`;
}

function renderRecord() {
  const l = byId.get(S.sel);

  $('#insp').classList.toggle('open', !!l);

  if (!l) {
    $('#ib').innerHTML = `
      <div class="none" style="padding:18px 0">
        <b>No record open</b>
        Select a marker on the globe or a language in the index.
      </div>`;
    return;
  }

  const run = isExecutable(l.runtime);

  const milestone = l.milestone
    ? `<section class="milestone" aria-label="Historical milestone">
        <div class="milestone-kicker">Historical milestone</div>
        <p>${esc(l.milestone)}</p>
        ${l.releaseYear
          ? `<div class="milestone-extra">Version 1.0 release: ${esc(l.releaseYear)}</div>`
          : ''}
      </section>`
    : '';

  const locationNote = l.locationNote
    ? `<p class="record-note">
        <strong>Map note</strong>
        ${esc(l.locationNote)}
      </p>`
    : '';

  const influenceNote = l.influenceNote
    ? `<p class="record-note influence-note">
        <strong>Lineage note</strong>
        ${esc(l.influenceNote)}
      </p>`
    : '';

  $('#ib').innerHTML = `
    <div class="ih">
      <span>Archive record</span>
      <button class="x" id="cl" aria-label="Close record">&times;</button>
    </div>

    <div class="yr">${esc(l.year)}</div>
    <h2>${esc(l.name)}</h2>
    <p class="pg">${esc(l.paradigm)}</p>
    <p class="lede">${esc(l.description)}</p>

    ${milestone}

    <dl class="meta">
      <div><dt>Creator</dt><dd>${esc(l.creator)}</dd></div>
      <div><dt>Origin</dt><dd>${esc(l.origin)}</dd></div>
      <div><dt>Coordinates</dt><dd class="mono">${esc(l.lat)}, ${esc(l.lng)}</dd></div>
    </dl>

    ${locationNote}

    <h3>Lineage</h3>

    <div class="lin">
      <span>Influenced by</span>
      <div>${links(l.influencedBy)}</div>
    </div>

    <div class="lin">
      <span>Influenced</span>
      <div>${links(kids(l.id).map(k => k.id))}</div>
    </div>

    ${influenceNote}

    ${renderSources(l.sources)}

    <button id="cadd" class="solid"></button>

    <h3>Specimen</h3>

    <div class="lh">
      <span>${run ? `${esc(l.name)} runner` : 'Snippet, not executable'}</span>
      <button id="cp">Copy</button>
    </div>

    <p class="lab-hint">
      ${run
        ? '<strong>Try it yourself.</strong> Edit this sample, experiment with the code, and press Run to see what happens. Reset restores the original.'
        : '<strong>Explore this example.</strong> This language is read-only here. Copy the snippet to experiment in its own environment.'}
    </p>

    <textarea
      id="code"
      spellcheck="false"
      aria-label="${esc(l.name)} code sample"
      ${run ? '' : 'readonly'}
    >${esc(l.code)}</textarea>

    ${run
      ? `<div class="acts">
          <button id="run">Run</button>
          <button id="rs">Reset</button>
        </div>`
      : ''}

    <pre id="out" role="status" hidden></pre>
  `;

  $('#insp').scrollTop = 0;
}

/** Comparison button label and state for the open record. */
export function syncCompareButton() {
  const b = $('#cadd');
  if (!b) return;

  const n = S.cmp.length;
  const has = S.cmp.includes(S.sel);

  b.disabled = !has && n >= MAX_COMPARE;

  b.textContent = has
    ? 'Remove from comparison'
    : n >= MAX_COMPARE
      ? `Comparison is full (${MAX_COMPARE} of ${MAX_COMPARE})`
      : `Add to comparison (${n} of ${MAX_COMPARE})`;
}

export function updateInspector() {
  if (shown !== S.sel) {
    shown = S.sel;
    cancelRun();
    renderRecord();
  }

  syncCompareButton();
}

async function copyText(button, text) {
  let ok = false;

  try {
    await navigator.clipboard.writeText(text);
    ok = true;
  } catch {
    try {
      const t = document.createElement('textarea');
      t.value = text;
      document.body.append(t);
      t.select();
      ok = document.execCommand('copy');
      t.remove();
    } catch {
      // Clipboard unavailable.
    }
  }

  button.textContent = ok ? 'Copied' : 'Copy blocked';

  setTimeout(() => {
    if (button.isConnected) button.textContent = 'Copy';
  }, 1400);
}

async function runSample(l, button) {
  const out = $('#out');

  out.hidden = false;
  out.textContent = 'Starting…';
  button.disabled = true;

  const result = await runCode(l.runtime, $('#code').value, {
    onStatus: text => {
      if (S.sel === l.id) out.textContent = text;
    }
  });

  if (S.sel !== l.id || result.kind === 'cancelled') return;

  out.textContent = describeResult(result);
  button.disabled = false;
}

export function initInspector(a) {
  actions = a;

  $('#ib').addEventListener('click', e => {
    const t = e.target;
    const l = byId.get(S.sel);

    if (!l) return;

    const go = t.closest('[data-go]');

    if (go) return actions.go(go.dataset.go);
    if (t.id === 'cl') return actions.closeRecord();
    if (t.id === 'cadd') return actions.toggleCompare(S.sel);
    if (t.id === 'cp') return copyText(t, $('#code').value);

    if (t.id === 'rs') {
      cancelRun();
      $('#code').value = l.code;
      $('#out').hidden = true;
      $('#run').disabled = false;
      return;
    }

    if (t.id === 'run') return runSample(l, t);
  });
}