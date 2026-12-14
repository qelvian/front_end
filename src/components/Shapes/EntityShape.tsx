import type { EntityType } from '../../lib/graph';

interface EntityShapeProps {
  type: EntityType;
  x: number;
  y: number;
  /** Scale, 1 is the size used in the atlas */
  scale?: number;
  className?: string;
  shadow?: number;
}

export const entityFill: Record<EntityType, string> = {
  organization: 'var(--raspberry)',
  department: 'var(--amber)',
  person: 'var(--rust)',
  product: 'var(--ink)',
  document: 'var(--sheet)',
};

/** Outline of each entity type, drawn around 0,0 */
export function entityPath(type: EntityType): string {
  switch (type) {
    case 'organization':
      return 'M0 -40 A40 40 0 1 1 -0.1 -40 Z';
    case 'department':
      return 'M-31 -31 H31 V31 H-31 Z';
    case 'person':
      return 'M-36 20 A36 36 0 0 1 36 20 Z';
    case 'product':
      return 'M0 -40 L40 30 H-40 Z';
    case 'document':
      return 'M-40 -28 H-12 L-5 -20 H40 V28 H-40 Z';
  }
}

/** One cut-paper entity shape with its hard shadow. */
export function EntityShape({ type, x, y, scale = 1, className = '', shadow = 5 }: EntityShapeProps) {
  const d = entityPath(type);
  return (
    <g className={`entity-shape ${className}`} transform={`translate(${x} ${y}) scale(${scale})`}>
      <path className="entity-shape__shadow" d={d} transform={`translate(${shadow} ${shadow})`} fill="var(--ink)" />
      <path className="entity-shape__face" d={d} fill={entityFill[type]} stroke="var(--ink)" strokeWidth={3 / scale} />
    </g>
  );
}

/** Small standalone shape, used in keys and lists. */
export function EntityIcon({ type, size = 22 }: { type: EntityType; size?: number }) {
  return (
    <svg className="entity-icon" width={size} height={size} viewBox="-48 -48 100 100" aria-hidden="true" focusable="false">
      <path d={entityPath(type)} transform="translate(6 6)" fill="var(--ink)" />
      <path d={entityPath(type)} fill={entityFill[type]} stroke="var(--ink)" strokeWidth="6" />
    </svg>
  );
}
