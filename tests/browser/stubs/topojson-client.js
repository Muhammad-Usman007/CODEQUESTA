// Test stub: one rectangular "land" polygon and one border line, enough to run the texture-painting code.
export const feature = () => ({ type: 'Feature', geometry: { type: 'Polygon', coordinates: [[[-100, 20], [-60, 20], [-60, 60], [-100, 60], [-100, 20]]] } });
export const mesh = () => ({ type: 'MultiLineString', coordinates: [[[-80, 20], [-80, 60]]] });
