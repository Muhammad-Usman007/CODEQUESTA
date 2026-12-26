/**
 * Application wiring: owns the render cycle and the actions components call.
 * Components never import each other; they receive `actions` at init, so there are no import cycles.
 */
import { S, byId, YMIN, YMAX, mob, visible, $, $$ } from './core.js';
import { createGlobe, GlobeUnavailableError } from './globe/globe.js';
import { initLanguageIndex, updateLanguageIndex, renderParadigms } from './components/language-index.js';
import { initInspector, updateInspector } from './components/inspector.js';
import { initTimeline, updateTimeline, layoutSelectedFlag } from './components/timeline.js';
import { initComparator, updateComparator, toggleCompare, removeCompare, openComparator as showComparator, closeComparator, isComparatorOpen } from './components/comparator.js';
import { initStageNotes, updateStageNotes, setCentre, showGlobeUnavailable } from './components/stage-notes.js';
import { initClusterPopover, showClusterPopover, hideClusterPopover, isClusterPopoverOpen } from './components/cluster-popover.js';

const NO_GLOBE = {
  fly() {},
  filter() {},
  active() {},
  arcs() {},
  shift() {},
  setAutoRotate() { return false; },
  getAutoRotate: () => false,
  dispose() {},
  getMetrics: () => null
};

export function startApp() {
  let globe = NO_GLOBE;

  /** The globe stays centred in the stage area an open panel leaves free (inspector on desktop, sheets on phones). */
  function layoutGlobe() {
    const v = document.body.dataset.v;
    const sheet = mob.matches && (v === 'index' || v === 'record') ? $(v === 'index' ? '#idx' : '#insp').offsetHeight : 0;
    globe.shift(S.sel && !mob.matches ? $('#insp').offsetWidth / 2 : 0, sheet / 2);
  }

  function setView(v) {
    hideClusterPopover();
    document.body.dataset.v = v;
    $$('#tabs button').forEach(b => b.setAttribute('aria-current', String(b.dataset.v === v)));
    layoutGlobe();
  }

  function render() {
    hideClusterPopover(); // filters and selections can invalidate the cluster currently being inspected
    const v = visible();
    const ids = new Set(v.map(l => l.id));
    if (S.sel && !ids.has(S.sel)) S.sel = null; // a language hidden by a filter cannot stay selected
    globe.filter(ids);
    globe.active(S.sel);
    layoutGlobe();
    updateLanguageIndex(v);
    updateTimeline(v, ids);
    updateInspector();
    updateStageNotes(v);
    updateComparator();
    document.body.classList.toggle('hs', !!S.sel);
    layoutSelectedFlag();
  }

  function go(id) {
    const l = byId.get(id);
    if (!l) return;
    hideClusterPopover();
    if (!visible().some(x => x.id === id)) { // selecting something the filters hide relaxes the filters
      S.q = '';
      S.par = 'All';
      S.year = Math.max(S.year, l.year);
      renderParadigms();
    }
    S.sel = id;
    globe.fly(id);
    setView('record');
    render();
  }

  const actions = {
    render,
    openComparator() { hideClusterPopover(); showComparator(); },
    go,
    setYear(y) { S.year = Math.max(YMIN, Math.min(YMAX, y)); render(); },
    setLineageVisible(flag) { globe.arcs(flag); },
    clearFilters() { S.q = ''; S.par = 'All'; S.year = YMAX; renderParadigms(); render(); },
    closeRecord() { S.sel = null; setView('atlas'); render(); },
    toggleCompare(id) { toggleCompare(id); render(); },
    removeCompare(id) { removeCompare(id); render(); },
  };

  initStageNotes();
  initLanguageIndex(actions);
  initInspector(actions);
  initTimeline(actions);
  initComparator(actions);
  initClusterPopover(go);

  try {
    globe = createGlobe({
      host: $('#stage'),
      labelsEl: $('#lbl'),
      languages: [...byId.values()],
      isCompact: () => mob.matches,
      onPick: go,
      onCluster: showClusterPopover,
      onBackground: hideClusterPopover,
      onCentre: setCentre,
      onSurface: kind => console.info('[CodeQuesta Atlas] Earth surface:', kind),
      canAutoRotate: () =>
        !S.sel &&
        !isClusterPopoverOpen() &&
        !isComparatorOpen(),
    });
  } catch (err) {
    if (err instanceof GlobeUnavailableError) console.warn('[CodeQuesta Atlas]', err.message, err.cause ?? '');
    else console.error('[CodeQuesta Atlas] The globe failed to initialise.', err);
    showGlobeUnavailable();
  }

  const autoRotateButton = $('#autorotate');

  function syncAutoRotateButton() {
    const enabled = globe.getAutoRotate();

    autoRotateButton.setAttribute(
      'aria-pressed',
      String(enabled)
    );

    autoRotateButton.textContent =
      `Auto-rotate: ${enabled ? 'On' : 'Off'}`;

    autoRotateButton.setAttribute(
      'aria-label',
      enabled
        ? 'Turn automatic globe rotation off'
        : 'Turn automatic globe rotation on'
    );

    autoRotateButton.title = enabled
      ? 'Pause automatic globe rotation'
      : 'Resume automatic globe rotation';

    autoRotateButton.disabled = globe === NO_GLOBE;
  }

  autoRotateButton.addEventListener('click', () => {
    globe.setAutoRotate(!globe.getAutoRotate());
    syncAutoRotateButton();
  });

  syncAutoRotateButton();

  $$('#tabs button').forEach(b => b.addEventListener('click', () => (b.dataset.v === 'cmp' ? actions.openComparator() : setView(b.dataset.v))));
  addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    if (isComparatorOpen()) closeComparator();
    else if (isClusterPopoverOpen()) hideClusterPopover({ restoreFocus: true });
    else if (S.sel) actions.closeRecord();
  });
  addEventListener('resize', layoutGlobe);
  mob.addEventListener('change', render);

  render();
  return { actions, getGlobe: () => globe };
}
