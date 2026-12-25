/**
 * Historical dock: viewing limit (draggable playhead), one dot per language at its real year,
 * decade ticks, and a flag that labels the selected language without covering anything else.
 */
import { S, L, byId, YMIN, YMAX, TMIN, TMAX, eraOf, $, $$, esc } from '../core.js';

let actions;
const px = y => ((y - TMIN) / (TMAX - TMIN)) * 100;

export function initTimeline(a) {
  actions = a;
  const decades = [];
  for (let y = Math.ceil(TMIN / 10) * 10; y <= TMAX; y += 10) decades.push(y);
  // The earliest record is always labelled; a decade label that would collide with it is left blank (its tick remains).
  $('#tks').innerHTML = [YMIN, ...decades]
    .map(y => `<div class="tc" style="left:${px(y)}%"><span>${y !== YMIN && y - YMIN < 6 ? '' : y}</span></div>`)
    .join('');
  const seen = {};
  $('#dots').innerHTML = L.map(l => {
    const k = (seen[l.year] = (seen[l.year] ?? -1) + 1); // same-year languages stack upward
    return `<button class="td${px(l.year) > 82 ? ' fl' : ''}" data-id="${esc(l.id)}" data-tip="${esc(l.name)}  ${l.year}" aria-label="${esc(l.name)}, ${l.year}" style="left:${px(l.year)}%;--k:${k}"></button>`;
  }).join('');

  const trk = $('#trk');
  trk.setAttribute('aria-valuemin', YMIN);
  trk.setAttribute('aria-valuemax', YMAX);
  let drag = false, scrub = false, startX = 0;
  const setFromPointer = e => {
    const r = trk.getBoundingClientRect();
    actions.setYear(Math.round(TMIN + ((e.clientX - r.left) / r.width) * (TMAX - TMIN)));
  };
  // A drag may begin anywhere, including on a marker or the playhead; a still tap on a marker selects it.
  trk.addEventListener('pointerdown', e => {
    drag = true; scrub = false; startX = e.clientX;
    if (!e.target.closest('.td')) { scrub = true; trk.setPointerCapture(e.pointerId); setFromPointer(e); }
  });
  trk.addEventListener('pointermove', e => {
    if (!drag) return;
    if (!scrub && Math.abs(e.clientX - startX) > 5) { scrub = true; trk.setPointerCapture(e.pointerId); }
    if (scrub) setFromPointer(e);
  });
  trk.addEventListener('pointerup', e => {
    const dot = drag && !scrub && e.target.closest && e.target.closest('.td');
    drag = scrub = false;
    if (dot) actions.go(dot.dataset.id);
  });
  trk.addEventListener('pointercancel', () => { drag = scrub = false; });
  trk.addEventListener('keydown', e => {
    const step = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1, PageDown: -10, PageUp: 10 }[e.key];
    if (e.key === 'Home') actions.setYear(YMIN);
    else if (e.key === 'End') actions.setYear(YMAX);
    else if (step) actions.setYear(S.year + step);
    else return;
    e.preventDefault();
  });
  $('#dots').addEventListener('click', e => { // keyboard activation only; pointer taps are handled on pointerup
    if (e.detail !== 0) return;
    const d = e.target.closest('.td');
    if (d) actions.go(d.dataset.id);
  });
  addEventListener('resize', layoutSelectedFlag);
  new ResizeObserver(layoutSelectedFlag).observe(trk);
  document.fonts?.ready?.then(layoutSelectedFlag);
}

export function updateTimeline(v, ids) {
  const sel = S.sel && byId.get(S.sel);
  $('#yl').textContent = S.year;
  $('#era').textContent = eraOf(S.year)[0];
  $('#sl').innerHTML = sel
    ? `<span class="lb">Selected</span><b>${esc(sel.name)}</b><span class="mono">· ${sel.year}</span>`
    : `<span class="lb">No language selected</span>`;
  $('#tv').textContent = `${v.length} of ${L.length} languages shown`;
  const pc = ((S.year - TMIN) / (TMAX - TMIN)) * 100;
  $('#ph').style.left = `${pc}%`;
  $('#fill').style.width = `${pc}%`;
  const trk = $('#trk');
  trk.setAttribute('aria-valuenow', S.year);
  trk.setAttribute('aria-valuetext', `Viewing through ${S.year}`);
  $$('.td').forEach(d => {
    const l = byId.get(d.dataset.id);
    d.classList.toggle('fut', l.year > S.year);
    d.classList.toggle('off', !ids.has(l.id));
    d.classList.toggle('on', l.id === S.sel);
  });
}

/** Selected-language flag: a pole from the dot to a lane above every other marker; the flag takes whichever side is free. */
export function layoutSelectedFlag() {
  const flag = $('#flag');
  const pole = $('#pole');
  const dot = S.sel && document.querySelector(`.td[data-id="${S.sel}"]`);
  if (!dot) { flag.style.visibility = pole.style.visibility = 'hidden'; return; }
  const track = $('#trk').getBoundingClientRect();
  const dr = dot.getBoundingClientRect();
  const l = byId.get(S.sel);
  const cx = dr.left + dr.width / 2 - track.left;
  const pad = parseFloat(getComputedStyle($('#tl')).paddingLeft) - 4;
  const obstacles = $$('.td').filter(e => e !== dot).map(e => e.getBoundingClientRect());
  obstacles.push($('#ph').getBoundingClientRect());
  const H = 14, bottom = track.bottom - 30, top = bottom - H, dotTop = track.bottom - dr.top;
  pole.style.left = `${cx - 0.5}px`;
  pole.style.bottom = `${dotTop}px`;
  pole.style.height = `${Math.max(0, 44 - dotTop)}px`;
  pole.style.visibility = 'visible';

  let best = null;
  for (const text of [`${esc(l.name)} <span class="mono">${l.year}</span>`, esc(l.name)]) { // full label first, name only if needed
    flag.innerHTML = text;
    const w = flag.offsetWidth;
    for (const side of ['r', 'l']) {
      const x0 = side === 'r' ? cx + 5 : cx - 5 - w;
      const absX = track.left + x0;
      let bad = x0 < -pad || x0 + w > track.width + pad ? 9 : 0;
      obstacles.forEach(r => { if (r.left < absX + w && r.right > absX && r.top < bottom && r.bottom > top) bad++; });
      if (!best || bad < best.bad) best = { bad, text, x0, side };
      if (bad === 0) break;
    }
    if (best.bad === 0) break;
  }
  flag.innerHTML = best.text;
  flag.className = best.side === 'l' ? 'l' : '';
  flag.style.left = `${best.x0}px`;
  flag.style.visibility = 'visible';
}
