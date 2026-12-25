/**
 * Shared application state and dataset selectors.
 * One mutable state object (S) is owned by app.js; components read it and call actions to change it.
 */
import { LANGUAGES } from './data/languages.js';

export { $, $$, esc } from './utils/dom.js';

export const L = LANGUAGES;
export const byId = new Map(L.map(l => [l.id, l]));

export const YMIN = Math.min(...L.map(l => l.year));
export const YMAX = Math.max(...L.map(l => l.year));
/** The timeline axis runs from the earliest record to the end of the decade of the latest one. */
export const TMIN = YMIN;
export const TMAX = Math.ceil(YMAX / 10) * 10;

export const MAX_COMPARE = 3;
export const PARADIGMS = ['All', 'Systems', 'Scripting', 'Object-Oriented', 'Functional', 'Query'];

/** Editorial groupings. Only the year ranges are data; the names are framing, not claims about each language. */
export const ERAS = [
  ['Early computing', 1950, 1969],
  ['Structured programming and relational data', 1970, 1979],
  ['The personal computing era', 1980, 1994],
  ['The web era', 1995, 2008],
  ['Modern languages', 2009, 2099],
];
export const eraOf = year => ERAS.find(e => year >= e[1] && year <= e[2]) || ERAS[0];

export const kids = id => L.filter(l => l.influencedBy.includes(id));
export const names = ids => ids.map(i => byId.get(i).name);

export const S = { q: '', par: 'All', year: YMAX, sel: null, arcs: true, cmp: [] };
export const mob = matchMedia('(max-width:900px)');

/** Languages that pass the search, paradigm and viewing-year filters. */
export function visible() {
  const q = S.q.trim().toLowerCase();
  return L.filter(
    l =>
      l.year <= S.year &&
      (S.par === 'All' || l.paradigm === S.par) &&
      (!q || [l.name, l.creator, l.origin].some(x => x.toLowerCase().includes(q))),
  );
}
