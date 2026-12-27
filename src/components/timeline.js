/**
 * Accessible historical timeline.
 * Native range input handles keyboard interaction.
 * Individual language markers remain independent buttons.
 * Pointer dragging and selected-language flags are preserved.
 */
import {
  S, L, byId, YMIN, YMAX, TMIN, TMAX,
  eraOf, $, $$, esc
} from '../core.js';

let actions;

const px = year =>
  ((year - TMIN) / (TMAX - TMIN)) * 100;

export function initTimeline(a) {
  actions = a;

  const track = $('#trk');
  const yearInput = $('#year-input');

  /* ----------------------------------
     DECADE TICKS
  ---------------------------------- */

  const decades = [];

  for (
    let year = Math.ceil(TMIN / 10) * 10;
    year <= TMAX;
    year += 10
  ) {
    decades.push(year);
  }

  $('#tks').innerHTML = [YMIN, ...decades]
    .map(year => `
      <div class="tc" style="left:${px(year)}%">
        <span>${year !== YMIN && year - YMIN < 6 ? '' : year}</span>
      </div>
    `)
    .join('');

  /* ----------------------------------
     LANGUAGE MARKERS
  ---------------------------------- */

  const seen = {};

  $('#dots').innerHTML = L.map(language => {
    const stack = (
      seen[language.year] =
        (seen[language.year] ?? -1) + 1
    );

    return `
      <button
        type="button"
        class="td${px(language.year) > 82 ? ' fl' : ''}"
        data-id="${esc(language.id)}"
        data-tip="${esc(language.name)} ${language.year}"
        aria-label="${esc(language.name)}, ${language.year}"
        aria-pressed="false"
        style="left:${px(language.year)}%;--k:${stack}"
      ></button>
    `;
  }).join('');

  /* ----------------------------------
     NATIVE KEYBOARD SLIDER
  ---------------------------------- */

  yearInput.min = String(YMIN);
  yearInput.max = String(YMAX);
  yearInput.step = '1';
  yearInput.value = String(S.year);

  yearInput.setAttribute(
    'aria-valuetext',
    `Show languages through ${S.year}`
  );

  // Screen readers and native slider interactions.
  yearInput.addEventListener('input', () => {
    const value = Number(yearInput.value);

    if (Number.isFinite(value)) {
      actions.setYear(value);
    }
  });

  // Explicitly handle keys rather than depending on browser defaults.
  yearInput.addEventListener('keydown', event => {
    const current = Number(yearInput.value);

    let next;

    switch (event.key) {

      case 'ArrowRight':
      case 'ArrowUp':
        next = current + 1;
        break;

      case 'ArrowLeft':
      case 'ArrowDown':
        next = current - 1;
        break;

      case 'PageUp':
        next = current + 10;
        break;

      case 'PageDown':
        next = current - 10;
        break;

      case 'Home':
        next = YMIN;
        break;

      case 'End':
        next = YMAX;
        break;

      default:
        return;
    }

    event.preventDefault();

    next = Math.max(
      YMIN,
      Math.min(YMAX, next)
    );

    actions.setYear(next);
  });

  /* ----------------------------------
     POINTER AND TOUCH DRAGGING
  ---------------------------------- */

  let dragging = false;
  let scrubbing = false;
  let startX = 0;

  const setFromPointer = event => {
    const rect = track.getBoundingClientRect();

    if (!rect.width) return;

    const fraction = Math.max(
      0,
      Math.min(1, (event.clientX - rect.left) / rect.width)
    );

    const year = Math.round(
      TMIN + fraction * (TMAX - TMIN)
    );

    actions.setYear(
      Math.max(YMIN, Math.min(YMAX, year))
    );
  };

  track.addEventListener('pointerdown', event => {
    const target = event.target instanceof Element
      ? event.target
      : null;

    dragging = true;
    scrubbing = false;
    startX = event.clientX;

    // A click on a marker selects it.
    // A click elsewhere on the timeline scrubs the year.
    if (!target?.closest('.td')) {
      scrubbing = true;
      track.setPointerCapture(event.pointerId);
      setFromPointer(event);
    }
  });

  track.addEventListener('pointermove', event => {
    if (!dragging) return;

    if (
      !scrubbing &&
      Math.abs(event.clientX - startX) > 5
    ) {
      scrubbing = true;
      track.setPointerCapture(event.pointerId);
    }

    if (scrubbing) {
      setFromPointer(event);
    }
  });

  track.addEventListener('pointerup', event => {
    const target = event.target instanceof Element
      ? event.target
      : null;

    const dot = dragging && !scrubbing
      ? target?.closest('.td')
      : null;

    dragging = false;
    scrubbing = false;

    if (dot) {
      actions.go(dot.dataset.id);
    }
  });

  track.addEventListener('pointercancel', () => {
    dragging = false;
    scrubbing = false;
  });

  /* ----------------------------------
     KEYBOARD LANGUAGE SELECTION
  ---------------------------------- */

  $('#dots').addEventListener('click', event => {
    const target = event.target instanceof Element
      ? event.target
      : null;

    const dot = target?.closest('.td');

    if (dot) {
      actions.go(dot.dataset.id);
    }
  });

  /* ----------------------------------
     RESIZE AND SELECTED FLAG
  ---------------------------------- */

  addEventListener('resize', layoutSelectedFlag);

  const observer = new ResizeObserver(layoutSelectedFlag);
  observer.observe(track);

  document.fonts?.ready?.then(layoutSelectedFlag);
}

/* ----------------------------------
   UPDATE TIMELINE
---------------------------------- */

export function updateTimeline(visibleLanguages, ids) {
  const selected = S.sel && byId.get(S.sel);

  $('#yl').textContent = S.year;
  $('#era').textContent = eraOf(S.year)[0];

  $('#sl').innerHTML = selected
    ? `
      <span class="lb">Selected</span>
      <b>${esc(selected.name)}</b>
      <span class="mono">· ${selected.year}</span>
    `
    : `<span class="lb">No language selected</span>`;

  $('#tv').textContent =
    `${visibleLanguages.length} of ${L.length} languages shown`;

  const percent =
    ((S.year - TMIN) / (TMAX - TMIN)) * 100;

  $('#ph').style.left = `${percent}%`;
  $('#fill').style.width = `${percent}%`;

  const yearInput = $('#year-input');

  yearInput.value = String(S.year);

  yearInput.setAttribute(
    'aria-valuetext',
    `Show languages through ${S.year}`
  );

  $$('.td').forEach(dot => {
    const language = byId.get(dot.dataset.id);
    const isSelected = language.id === S.sel;

    dot.classList.toggle(
      'fut',
      language.year > S.year
    );

    dot.classList.toggle(
      'off',
      !ids.has(language.id)
    );

    dot.classList.toggle(
      'on',
      isSelected
    );

    dot.setAttribute(
      'aria-pressed',
      String(isSelected)
    );
  });
}

/* ----------------------------------
   SELECTED LANGUAGE FLAG
---------------------------------- */

export function layoutSelectedFlag() {
  const flag = $('#flag');
  const pole = $('#pole');

  const dot = S.sel
    ? document.querySelector(`.td[data-id="${S.sel}"]`)
    : null;

  if (!dot) {
    flag.style.visibility = 'hidden';
    pole.style.visibility = 'hidden';
    return;
  }

  const track = $('#trk').getBoundingClientRect();
  const dotRect = dot.getBoundingClientRect();
  const language = byId.get(S.sel);

  const centerX =
    dotRect.left + dotRect.width / 2 - track.left;

  const padding =
    parseFloat(getComputedStyle($('#tl')).paddingLeft) - 4;

  const obstacles = $$('.td')
    .filter(element => element !== dot)
    .map(element => element.getBoundingClientRect());

  obstacles.push($('#ph').getBoundingClientRect());

  const H = 14;
  const bottom = track.bottom - 30;
  const top = bottom - H;
  const dotTop = track.bottom - dotRect.top;

  pole.style.left = `${centerX - 0.5}px`;
  pole.style.bottom = `${dotTop}px`;
  pole.style.height = `${Math.max(0, 44 - dotTop)}px`;
  pole.style.visibility = 'visible';

  let best = null;

  const labels = [
    `${esc(language.name)} <span class="mono">${language.year}</span>`,
    esc(language.name)
  ];

  for (const text of labels) {
    flag.innerHTML = text;

    const width = flag.offsetWidth;

    for (const side of ['r', 'l']) {
      const x = side === 'r'
        ? centerX + 5
        : centerX - 5 - width;

      const absoluteX = track.left + x;

      let collisions =
        x < -padding || x + width > track.width + padding
          ? 9
          : 0;

      obstacles.forEach(rect => {
        if (
          rect.left < absoluteX + width &&
          rect.right > absoluteX &&
          rect.top < bottom &&
          rect.bottom > top
        ) {
          collisions++;
        }
      });

      if (!best || collisions < best.collisions) {
        best = { collisions, text, x, side };
      }

      if (collisions === 0) break;
    }

    if (best.collisions === 0) break;
  }

  flag.innerHTML = best.text;
  flag.className = best.side === 'l' ? 'l' : '';
  flag.style.left = `${best.x}px`;
  flag.style.visibility = 'visible';
}