/**
 * Lineage arcs. Each arc joins the real parent position to the real child position along a
 * great circle, lifted above the surface so it can never pass through the Earth
 * (radius = R + base + lift * sin(pi * t) >= R). Arcs never attach to cluster centres.
 *
 * Styles: background (faint), dimmed (another language is selected),
 *         ancestors of the selection (solid ivory), descendants (dashed bronze).
 */
import * as THREE from 'three';

const LIFT_BASE = 0.025;
const LIFT_PER_RADIAN = 0.1;
const SEGMENTS = 48;

export function createLineage({ languages, anchors, radius }) {
  const group = new THREE.Group();
  const materials = {
    background: new THREE.LineBasicMaterial({ color: 0x9fb8b0, transparent: true, opacity: 0.085 }),
    dimmed: new THREE.LineBasicMaterial({ color: 0x9fb8b0, transparent: true, opacity: 0.03 }),
    ancestor: new THREE.LineBasicMaterial({ color: 0xe9e3d5, transparent: true, opacity: 0.95 }),
    descendant: new THREE.LineDashedMaterial({ color: 0xd1ae78, dashSize: 0.05, gapSize: 0.04, transparent: true, opacity: 0.85 }),
  };
  const turn = new THREE.Quaternion();
  const step = new THREE.Quaternion();

  for (const child of languages) {
    for (const parentId of child.influencedBy) {
      const from = anchors.get(parentId)?.position;
      const to = anchors.get(child.id)?.position;
      if (!from || !to) continue;
      const a = from.clone().normalize();
      const b = to.clone().normalize();
      turn.setFromUnitVectors(a, b);
      const lift = LIFT_BASE + LIFT_PER_RADIAN * a.angleTo(b);
      const points = [];
      for (let i = 0; i <= SEGMENTS; i++) {
        const t = i / SEGMENTS;
        step.identity().slerp(turn, t);
        points.push(a.clone().applyQuaternion(step).multiplyScalar(radius + 0.012 + lift * Math.sin(Math.PI * t)));
      }
      const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(points), materials.background);
      line.computeLineDistances();
      line.userData = { parent: parentId, child: child.id };
      group.add(line);
    }
  }

  return {
    group,
    /** Hide arcs whose endpoints are filtered out. */
    setFilter(ids) { group.children.forEach(a => { a.visible = ids.has(a.userData.parent) && ids.has(a.userData.child); }); },
    setActive(id) {
      group.children.forEach(a => {
        a.material = !id ? materials.background
          : a.userData.child === id ? materials.ancestor
          : a.userData.parent === id ? materials.descendant
          : materials.dimmed;
      });
    },
    setVisible(flag) { group.visible = flag; },
    dispose() {
      group.children.forEach(a => a.geometry.dispose());
      Object.values(materials).forEach(m => m.dispose());
    },
  };
}
