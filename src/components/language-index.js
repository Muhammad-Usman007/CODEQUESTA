/** Sidebar: search, paradigm filter, lineage toggle and the era-grouped historical index. */
import { S, L, ERAS, PARADIGMS, kids, byId, $, $$, esc } from '../core.js';

let actions;
let railKey = null;

export function renderParadigms() {
  $('#par').innerHTML = PARADIGMS.map(p => `<button data-p="${p}" aria-pressed="${p === S.par}">${p}</button>`).join('');
  $('#q').value = S.q;
}

export function initLanguageIndex(a) {
  actions = a;
  renderParadigms();
  $('#q').addEventListener('input', e => { S.q = e.target.value; actions.render(); });
  $('#par').addEventListener('click', e => {
    const b = e.target.closest('[data-p]');
    if (!b) return;
    S.par = b.dataset.p;
    renderParadigms();
    actions.render();
  });
  $('#arc').addEventListener('click', e => {
    S.arcs = !S.arcs;
    actions.setLineageVisible(S.arcs);
    e.currentTarget.setAttribute('aria-pressed', S.arcs);
    e.currentTarget.textContent = `Lineage lines: ${S.arcs ? 'shown' : 'hidden'}`;
  });
  $('#list').addEventListener('click', e => {
    const b = e.target.closest('.ri');
    if (b) actions.go(b.dataset.id);
    if (e.target.id === 'clr') actions.clearFilters();
  });
}

const eraSection = (era, members) => {
  const years = L.filter(l => l.year >= era[1] && l.year <= era[2]).map(l => l.year);
  const a = Math.min(...years);
  const b = Math.max(...years);
  const rows = members
    .map(l => `<button class="ri" data-id="${esc(l.id)}"><span class="y">${l.year}</span><span class="n">${esc(l.name)}</span><span class="tg mono"></span></button>`)
    .join('');
  return `<section><h3 class="era"><span>${era[0]}</span><span class="mono">${a === b ? a : `${a}–${b}`}</span></h3>${rows}</section>`;
};

const EMPTY = `<div class="none"><b>No languages match</b>Try another name, creator or city, or widen the paradigm and year filters.<br><button class="solid" id="clr" style="margin-top:12px">Clear filters</button></div>`;

/** `v` is the list of languages passing every filter. The list DOM is rebuilt only when that set changes. */
export function updateLanguageIndex(v) {
  $('#vc').textContent = `${v.length} of ${L.length}`;
  const key = v.map(l => l.id).join();
  if (key !== railKey) {
    railKey = key;
    $('#list').innerHTML = v.length
      ? ERAS.map(e => {
          const members = v.filter(l => l.year >= e[1] && l.year <= e[2]);
          return members.length ? eraSection(e, members) : '';
        }).join('')
      : EMPTY;
  }
  const ancestors = new Set(S.sel ? byId.get(S.sel).influencedBy : []);
  const descendants = new Set(S.sel ? kids(S.sel).map(k => k.id) : []);
  $$('.ri').forEach(b => {
    const id = b.dataset.id;
    b.classList.toggle('on', id === S.sel);
    b.setAttribute('aria-current', String(id === S.sel));
    b.lastChild.textContent = ancestors.has(id) ? 'ancestor' : descendants.has(id) ? 'descendant' : '';
  });
}
