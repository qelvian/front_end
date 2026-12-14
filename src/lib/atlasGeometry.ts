import type { Entity } from './graph';

export const ATLAS_SIZE = 760;

/** A gently bent ribbon between two shapes. The bend comes from the id so it never changes. */
export function ribbonPath(a: Entity, b: Entity, id: string): string {
  const bend = ((id.split('').reduce((sum, ch) => sum + ch.charCodeAt(0), 0) % 5) - 2) * 16;
  const mx = (a.x + b.x) / 2;
  const my = (a.y + b.y) / 2;
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const length = Math.hypot(dx, dy) || 1;
  const cx = mx + (-dy / length) * bend;
  const cy = my + (dx / length) * bend;
  return `M${a.x} ${a.y} Q${cx.toFixed(1)} ${cy.toFixed(1)} ${b.x} ${b.y}`;
}

const arrowVectors: Record<string, [number, number]> = {
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
};

export function isArrowKey(key: string): boolean {
  return key in arrowVectors;
}

/** The connected shape that lies most nearly in the arrow's direction. */
export function neighbourInDirection(from: Entity, neighbours: Entity[], key: string): Entity | undefined {
  const [ax, ay] = arrowVectors[key] ?? [0, 0];
  let best: Entity | undefined;
  let bestScore = -Infinity;
  for (const n of neighbours) {
    const dx = n.x - from.x;
    const dy = n.y - from.y;
    const length = Math.hypot(dx, dy) || 1;
    const alignment = (dx * ax + dy * ay) / length;
    // Prefer shapes in the arrow's direction, then the closer one.
    const score = alignment - length / 4000;
    if (alignment > 0.2 && score > bestScore) {
      best = n;
      bestScore = score;
    }
  }
  return best;
}
