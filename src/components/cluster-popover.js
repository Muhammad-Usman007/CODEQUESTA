/** The list that opens from a numbered marker cluster, so each language inside it can be chosen. */
import { $, esc } from '../core.js';

let activeTrigger = null;
let anchor = { x: 0, y: 0 };

function positionPopover() {
  const p = $('#pop');
  const stage = $('#stage');
  if (p.hidden) return;

  const gap = 12;
  const popWidth = p.offsetWidth;
  const popHeight = p.offsetHeight;
  const stageWidth = stage.clientWidth;
  const stageHeight = stage.clientHeight;

  // Prefer the right of the cluster, then the left. Clamp using the real rendered dimensions.
  let left = anchor.x + 16;
  if (left + popWidth > stageWidth - gap) left = anchor.x - popWidth - 16;
  left = Math.max(gap, Math.min(left, stageWidth - popWidth - gap));

  let top = anchor.y - 20;
  top = Math.max(gap, Math.min(top, stageHeight - popHeight - gap));

  p.style.left = `${left}px`;
  p.style.top = `${top}px`;
}

export function initClusterPopover(onSelect) {
  const p = $('#pop');
  p.addEventListener('click', e => {
    const button = e.target.closest('button[data-go]');
    if (!button || !p.contains(button)) return;
    onSelect?.(button.dataset.go);
    $('#cl')?.focus({ preventScroll: true });
  });

  window.addEventListener('resize', positionPopover, { passive: true });
}

export function showClusterPopover({ members = [], x = 0, y = 0, trigger = null }) {
  if (!members.length) return;

  const p = $('#pop');
  if (activeTrigger && activeTrigger !== trigger) activeTrigger.setAttribute('aria-expanded', 'false');
  activeTrigger = trigger;
  activeTrigger?.setAttribute('aria-expanded', 'true');

  const count = members.length;
  const heading = count === 1 ? '1 language here' : `${count} languages here`;
  p.innerHTML =
    `<h4>${heading}</h4>` +
    members.map(l => `<button type="button" data-go="${esc(l.id)}"><span>${esc(l.name)}</span><span class="mono">${esc(l.year)}</span></button>`).join('');

  anchor = { x, y };
  p.hidden = false;
  p.style.left = '0px';
  p.style.top = '0px';
  positionPopover();
  p.querySelector('button[data-go]')?.focus({ preventScroll: true });
}

export function hideClusterPopover({ restoreFocus = false } = {}) {
  $('#pop').hidden = true;
  if (activeTrigger) {
    activeTrigger.setAttribute('aria-expanded', 'false');
    if (restoreFocus && activeTrigger.isConnected) activeTrigger.focus({ preventScroll: true });
  }
  activeTrigger = null;
}

export const isClusterPopoverOpen = () => !$('#pop').hidden;
