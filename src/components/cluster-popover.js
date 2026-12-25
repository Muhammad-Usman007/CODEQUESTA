/** The list that opens from a numbered marker cluster, so each language inside it can be chosen. */
import { $, esc } from '../core.js';

export function initClusterPopover(onSelect) {
  $('#pop').addEventListener('click', e => {
    const g = e.target.closest('[data-go]');
    if (g) onSelect(g.dataset.go);
  });
}

export function showClusterPopover({ members, x, y }) {
  const p = $('#pop');
  p.innerHTML =
    `<h4>${members.length} languages here</h4>` +
    members.map(l => `<button data-go="${esc(l.id)}"><span>${esc(l.name)}</span><span class="mono">${l.year}</span></button>`).join('');
  p.hidden = false;
  const stage = $('#stage');
  p.style.left = `${Math.min(x + 16, stage.clientWidth - 210)}px`;
  p.style.top = `${Math.max(8, Math.min(y - 20, stage.clientHeight - 30 - members.length * 32))}px`;
}

export const hideClusterPopover = () => { $('#pop').hidden = true; };
export const isClusterPopoverOpen = () => !$('#pop').hidden;
