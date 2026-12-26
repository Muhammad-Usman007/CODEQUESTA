/** Comparison: up to three languages, a tray in the sidebar and a full comparison workspace. */
import { S, byId, kids, names, MAX_COMPARE, $, esc } from '../core.js';

let actions;
let lastFocus = null;

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function initComparator(a) {
  actions = a;

  $('#cbtn').addEventListener('click', openComparator);
  $('#cx').addEventListener('click', closeComparator);

  $('#cmp').addEventListener('click', e => {
    if (e.target === e.currentTarget) closeComparator();
  });

  $('#cb2').addEventListener('click', e => {
    const r = e.target.closest('[data-rm]');
    if (r) actions.removeCompare(r.dataset.rm);
  });

  $('#slots').addEventListener('click', e => {
    const r = e.target.closest('[data-rm]');
    if (r) actions.removeCompare(r.dataset.rm);
  });

  document.addEventListener('keydown', trapModalFocus);
}

function trapModalFocus(e) {
  if (e.key !== 'Tab' || !isComparatorOpen()) return;

  const modal = $('#cmp');

  const focusable = [...modal.querySelectorAll(FOCUSABLE)].filter(el =>
    !el.hidden &&
    el.getClientRects().length > 0 &&
    getComputedStyle(el).visibility !== 'hidden'
  );

  if (!focusable.length) {
    e.preventDefault();
    return;
  }

  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  const current = document.activeElement;

  if (!modal.contains(current)) {
    e.preventDefault();
    (e.shiftKey ? last : first).focus();
  } else if (e.shiftKey && current === first) {
    e.preventDefault();
    last.focus();
  } else if (!e.shiftKey && current === last) {
    e.preventDefault();
    first.focus();
  }
}

export function toggleCompare(id) {
  const i = S.cmp.indexOf(id);

  if (i >= 0) {
    S.cmp.splice(i, 1);
  } else if (S.cmp.length < MAX_COMPARE) {
    S.cmp.push(id);
  }
}

export const removeCompare = id => {
  S.cmp = S.cmp.filter(x => x !== id);
};

export const isComparatorOpen = () =>
  $('#cmp').classList.contains('open');

export function openComparator() {
  if (isComparatorOpen()) return;

  lastFocus = document.activeElement;

  renderTable();

  $('#cmp').classList.add('open');
  $('#cx').focus();
}

export function closeComparator() {
  if (!isComparatorOpen()) return;

  $('#cmp').classList.remove('open');

  const target = lastFocus;
  lastFocus = null;

  if (target?.isConnected && typeof target.focus === 'function') {
    target.focus({ preventScroll: true });
  }
}

/** Counts, sidebar tray and (when open) the table. */
export function updateComparator() {
  const n = S.cmp.length;

  $('#cc').textContent = n;
  $('#cc2').textContent = n;

  $('#slots').innerHTML = n
    ? S.cmp.map(i =>
        `<li><span>${esc(byId.get(i).name)}</span><button data-rm="${esc(i)}" aria-label="Remove ${esc(byId.get(i).name)}">&times;</button></li>`
      ).join('')
    : '';

  if (isComparatorOpen()) renderTable();
}

const ROWS = [
  ['Year', l => l.year],
  ['Paradigm', l => l.paradigm],
  ['Creator', l => l.creator],
  ['Origin', l => l.origin],
  ['Influenced by', l => names(l.influencedBy).join(', ') || 'None'],
  ['Influenced', l => names(kids(l.id).map(k => k.id)).join(', ') || 'None listed'],
];

function renderTable() {
  const A = S.cmp.map(i => byId.get(i));
  const body = $('#cb2');

  $('#cs').textContent = `${A.length} of ${MAX_COMPARE} selected`;

  if (!A.length) {
    body.innerHTML = `
      <div class="none" style="padding:10px 0">
        <b>Nothing to compare yet</b>
        Open a language record and choose “Add to comparison”.
        Up to three can be compared, and rows that differ are marked
        once two are selected.
      </div>`;
    return;
  }

  const several = A.length > 1;
  const years = A.map(l => l.year);

  const summary = several
    ? `<p class="sum mono">${Math.min(...years)} to ${Math.max(...years)}: ${Math.max(...years) - Math.min(...years)} years between the earliest and the latest.</p>`
    : `<p class="sum">Add one more language to see where they differ.</p>`;

  const head = A.map(l =>
    `<th scope="col"><span class="mono">${l.year}</span><b>${esc(l.name)}</b><button data-rm="${esc(l.id)}" aria-label="Remove ${esc(l.name)}">Remove</button></th>`
  ).join('');

  const rows = ROWS.map(([label, get]) => {
    const values = A.map(get);
    const differs = several && new Set(values).size > 1;

    return `
      <tr class="${differs ? 'df' : ''}">
        <th scope="row">${label}${differs ? '<em>differs</em>' : ''}</th>
        ${values.map(x => `<td>${esc(x)}</td>`).join('')}
      </tr>`;
  }).join('');

  const description = `
    <tr>
      <th scope="row">Description</th>
      ${A.map(l => `<td class="ds">${esc(l.description)}</td>`).join('')}
    </tr>`;

  const code = `
    <tr>
      <th scope="row">Code</th>
      ${A.map(l => `<td><pre>${esc(l.code)}</pre></td>`).join('')}
    </tr>`;

  body.innerHTML = `
    ${summary}
    <div class="tw">
      <table>
        <thead>
          <tr><th></th>${head}</tr>
        </thead>
        <tbody>
          ${rows}
          ${description}
          ${code}
        </tbody>
      </table>
    </div>`;
}