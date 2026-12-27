/**
 * Application wiring: owns the render cycle and the actions components call.
 * The 3D engine is loaded after the first interface paint so the archive UI can appear first.
 */
import { S, byId, YMIN, YMAX, mob, visible, $, $$ } from './core.js';
import { initLanguageIndex, updateLanguageIndex, renderParadigms } from './components/language-index.js';
import { initInspector, updateInspector } from './components/inspector.js';
import { initTimeline, updateTimeline, layoutSelectedFlag } from './components/timeline.js';
import {
  initComparator,
  updateComparator,
  toggleCompare,
  removeCompare,
  openComparator as showComparator,
  closeComparator,
  isComparatorOpen
} from './components/comparator.js';
import {
  initStageNotes,
  updateStageNotes,
  setCentre,
  showGlobeUnavailable
} from './components/stage-notes.js';
import {
  initClusterPopover,
  showClusterPopover,
  hideClusterPopover,
  isClusterPopoverOpen
} from './components/cluster-popover.js';

const NO_GLOBE = {
  fly() {},
  filter() {},
  active() {},
  arcs() {},
  shift() {},
  dispose() {},
  setAutoRotate() { return false; },
  getAutoRotate() { return false; },
  getMetrics: () => null,
};

export function startApp() {
  let globe = NO_GLOBE;
  let globeLoadStarted = false;

  let resolveGlobeReady;

  const globeReady = new Promise(resolve => {
    resolveGlobeReady = resolve;
  });

  const autoRotateButton = $('#autorotate');

  function syncAutoRotateButton() {
    if (!autoRotateButton) return;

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

  /** The globe stays centred in the stage area an open panel leaves free. */
  function layoutGlobe() {
    const view = document.body.dataset.v;

    const sheet =
      mob.matches && (view === 'index' || view === 'record')
        ? $(view === 'index' ? '#idx' : '#insp').offsetHeight
        : 0;

    globe.shift(
      S.sel && !mob.matches ? $('#insp').offsetWidth / 2 : 0,
      sheet / 2
    );
  }

  function setView(view) {
    hideClusterPopover();

    document.body.dataset.v = view;

    $$('#tabs button').forEach(button => {
      button.setAttribute(
        'aria-current',
        String(button.dataset.v === view)
      );
    });

    layoutGlobe();
  }

  function render() {
    hideClusterPopover();

    const languages = visible();
    const ids = new Set(languages.map(language => language.id));

    if (S.sel && !ids.has(S.sel)) {
      S.sel = null;
    }

    globe.filter(ids);
    globe.active(S.sel);

    layoutGlobe();

    updateLanguageIndex(languages);
    updateTimeline(languages, ids);
    updateInspector();
    updateStageNotes(languages);
    updateComparator();

    document.body.classList.toggle('hs', !!S.sel);

    layoutSelectedFlag();
  }

  function go(id) {
    const language = byId.get(id);
    if (!language) return;

    hideClusterPopover();

    if (!visible().some(item => item.id === id)) {
      S.q = '';
      S.par = 'All';
      S.year = Math.max(S.year, language.year);

      renderParadigms();
    }

    S.sel = id;

    globe.fly(id);

    setView('record');
    render();
  }

  const actions = {
    render,

    openComparator() {
      hideClusterPopover();
      showComparator();
    },

    go,

    setYear(year) {
      S.year = Math.max(YMIN, Math.min(YMAX, year));
      render();
    },

    setLineageVisible(flag) {
      globe.arcs(flag);
    },

    clearFilters() {
      S.q = '';
      S.par = 'All';
      S.year = YMAX;

      renderParadigms();
      render();
    },

    closeRecord() {
      S.sel = null;

      setView('atlas');
      render();
    },

    toggleCompare(id) {
      toggleCompare(id);
      render();
    },

    removeCompare(id) {
      removeCompare(id);
      render();
    },
  };

  initStageNotes();
  initLanguageIndex(actions);
  initInspector(actions);
  initTimeline(actions);
  initComparator(actions);
  initClusterPopover(go);

  async function loadGlobe() {
    if (globeLoadStarted) return;

    globeLoadStarted = true;

    try {
      const { createGlobe } = await import('./globe/globe.js');

      globe = createGlobe({
        host: $('#stage'),
        labelsEl: $('#lbl'),
        languages: [...byId.values()],
        isCompact: () => mob.matches,

        onPick: go,
        onCluster: showClusterPopover,
        onBackground: hideClusterPopover,
        onCentre: setCentre,

        onSurface: kind =>
          console.info('[CodeQuesta Atlas] Earth surface:', kind),

        canAutoRotate: () =>
          !S.sel &&
          !isClusterPopoverOpen() &&
          !isComparatorOpen(),
      });

      // Re-apply changes users made while the 3D engine was downloading.
      render();

      globe.arcs(S.arcs);

      if (S.sel) {
        globe.fly(S.sel);
      }

      syncAutoRotateButton();

      resolveGlobeReady({ ok: true });

    } catch (error) {
      console.error(
        '[CodeQuesta Atlas] Globe initialization failed.',
        error
      );

      showGlobeUnavailable();
      syncAutoRotateButton();

      resolveGlobeReady({ ok: false });
    }
  }

  autoRotateButton?.addEventListener('click', () => {
    globe.setAutoRotate(!globe.getAutoRotate());
    syncAutoRotateButton();
  });

  syncAutoRotateButton();

  $$('#tabs button').forEach(button => {
    button.addEventListener('click', () => (
      button.dataset.v === 'cmp'
        ? actions.openComparator()
        : setView(button.dataset.v)
    ));
  });

  addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;

    if (isComparatorOpen()) {
      closeComparator();
    } else if (isClusterPopoverOpen()) {
      hideClusterPopover({ restoreFocus: true });
    } else if (S.sel) {
      actions.closeRecord();
    }
  });

  addEventListener('resize', layoutGlobe);
  mob.addEventListener('change', render);

  // Paint the useful archive UI before requesting the 3D engine chunk.
  render();

  requestAnimationFrame(() => {
    requestAnimationFrame(loadGlobe);
  });

  return {
    actions,
    getGlobe: () => globe,

    // Used by browser tests so lazy loading does not introduce timing races.
    whenGlobeReady: () => globeReady,
  };
}