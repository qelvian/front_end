import { ShapeBadge, type BadgeShape } from '../components/Shapes/ShapeBadge';
import './LegalPage.css';

interface LegalPageProps {
  title: string;
  intro: string;
  updated: string;
  shape: BadgeShape;
  children: React.ReactNode;
}

export function LegalPage({ title, intro, updated, shape, children }: LegalPageProps) {
  return (
    <article className="legal">
      <header className="legal__head band band--raspberry">
        <div className="wrap legal__head-inner">
          <ShapeBadge shape={shape} colour="mint" size="lg" />
          <div>
            <h1 className="legal__title">{title}</h1>
            <p className="lede">{intro}</p>
            <p className="label legal__updated">Last updated {updated}</p>
          </div>
        </div>
      </header>
      <div className="band band--paper legal__body">
        <div className="wrap legal__text">{children}</div>
      </div>
    </article>
  );
}
