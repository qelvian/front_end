import { Link } from 'react-router';
import { ShapeBadge } from '../components/Shapes/ShapeBadge';
import './NotFound.css';

export function NotFound() {
  return (
    <section className="not-found band band--mint" aria-labelledby="nf-title">
      <div className="wrap not-found__inner">
        <div className="not-found__shapes" aria-hidden="true">
          <ShapeBadge shape="circle" colour="raspberry" size="lg">
            4
          </ShapeBadge>
          <ShapeBadge shape="square" colour="amber" size="lg">
            0
          </ShapeBadge>
          <ShapeBadge shape="triangle" colour="paper" size="lg">
            4
          </ShapeBadge>
        </div>
        <h1 id="nf-title" className="not-found__title">
          This page has no connections.
        </h1>
        <p className="lede">The address may be mistyped, or the page has moved. Everything else is still where it was.</p>
        <p className="not-found__actions">
          <Link to="/" className="button">
            Back to the home page
          </Link>
          <a href="/#contact-form" className="button button--paper">
            Talk to us
          </a>
        </p>
      </div>
    </section>
  );
}
