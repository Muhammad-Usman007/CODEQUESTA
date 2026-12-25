/** Small annotations around the globe: masthead caption, paradigm statistics, view-centre coordinates, WebGL fallback. */
import { L, YMIN, YMAX, S, $, esc } from '../core.js';

export function initStageNotes() {
  $('#cap').innerHTML = `Programming languages, ${YMIN} to ${YMAX}.<i>${L.length} records, each placed at its listed origin.</i>`;
}

/** Counts of the languages currently visible, by paradigm. Descriptive of this dataset only. */
export function updateStageNotes(v) {
  const counts = {};
  v.forEach(l => { counts[l.paradigm] = (counts[l.paradigm] || 0) + 1; });
  $('#plate').innerHTML =
    `<h2>${YMIN} to ${S.year}</h2><dl>${Object.keys(counts).map(k => `<div><dt>${esc(k)}</dt><dd>${counts[k]}</dd></div>`).join('')}</dl>`;
}

export const setCentre = text => { $('#cv').textContent = text; };

export function showGlobeUnavailable() {
  $('#stage').insertAdjacentHTML(
    'beforeend',
    '<p class="nogl">The 3D globe needs WebGL, which this browser has turned off or does not support. The index, records, timeline and comparison still work.</p>',
  );
  $('#coord').style.display = 'none';
}
