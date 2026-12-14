import './ShapeBadge.css';

export type BadgeShape = 'circle' | 'square' | 'triangle' | 'half' | 'arch';

interface ShapeBadgeProps {
  shape: BadgeShape;
  children?: React.ReactNode;
  colour?: 'raspberry' | 'amber' | 'rust' | 'mint' | 'ink' | 'paper';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const paths: Record<BadgeShape, string> = {
  circle: 'M50 4 A46 46 0 1 1 49.9 4 Z',
  square: 'M6 6 H94 V94 H6 Z',
  triangle: 'M50 4 L96 92 H4 Z',
  half: 'M4 78 A46 46 0 0 1 96 78 Z',
  arch: 'M8 96 V46 A42 42 0 0 1 92 46 V96 Z',
};

/** A cut-paper shape holding a number or a short label, with a hard shadow. */
export function ShapeBadge({ shape, children, colour = 'raspberry', size = 'md', className = '' }: ShapeBadgeProps) {
  return (
    <span className={`shape-badge shape-badge--${shape} shape-badge--${size} ${className}`} data-colour={colour}>
      <svg viewBox="0 0 100 100" aria-hidden="true" focusable="false">
        <path d={paths[shape]} transform="translate(5 5)" fill="var(--ink)" />
        <path d={paths[shape]} fill={`var(--${colour === 'paper' ? 'sheet' : colour})`} stroke="var(--ink)" strokeWidth="4" />
      </svg>
      {children != null && <span className="shape-badge__text">{children}</span>}
    </span>
  );
}
