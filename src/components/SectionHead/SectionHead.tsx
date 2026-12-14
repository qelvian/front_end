import { ShapeBadge, type BadgeShape } from '../Shapes/ShapeBadge';
import './SectionHead.css';

interface SectionHeadProps {
  id: string;
  number: string;
  shape: BadgeShape;
  colour?: 'raspberry' | 'amber' | 'rust' | 'mint' | 'ink' | 'paper';
  title: React.ReactNode;
  lede?: React.ReactNode;
  className?: string;
}

export function SectionHead({ id, number, shape, colour = 'paper', title, lede, className = '' }: SectionHeadProps) {
  return (
    <div className={`section-head ${className}`}>
      <ShapeBadge shape={shape} colour={colour} size="lg" className="section-head__badge reveal">
        {number}
      </ShapeBadge>
      <div>
        <h2 id={id} className="section-title">
          {title}
        </h2>
        {lede && <p className="lede section-head__lede">{lede}</p>}
      </div>
    </div>
  );
}
