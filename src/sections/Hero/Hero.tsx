import { Link } from 'react-router';
import { lazy, Suspense } from 'react';
import { BandEdge } from '../../components/BandEdge/BandEdge';
import './Hero.css';

// The interactive atlas is its own chunk. It is pre-rendered in full, so the page
// shows the drawing and the list before the chunk arrives, or without scripts at all.
const Atlas = lazy(() => import('../Atlas/Atlas'));

export function Hero() {
  return (
    <section className="hero band band--raspberry" aria-labelledby="hero-title">
      <div className="wrap hero__grid">
        <div className="hero__copy">
          <p className="label hero__kicker">Knowledge and relationship records for your organization</p>
          <h1 id="hero-title" className="hero__title">
            See who owns each record and everything it <span className="strip">touches.</span>
          </h1>
          <p className="hero__sub">
            Qelvian is a web-based platform where your team registers departments, people, products and documents, and
            records how they relate. You classify and search those records yourselves, then follow the connections on a
            graph.
          </p>
          <p className="hero__buttons">
            <Link className="button button--mint" to="/product">
              Qelvian Nexus X.1
            </Link>
            <a className="button button--paper" href="#how-it-works">
              See how it works
            </a>
          </p>
          <div className="hero__tabs">
            <div className="hero__tab hero__tab--keeps">
              <p className="label">Keeps</p>
              <p>Entities, relationships, categories and change histories.</p>
            </div>
            <div className="hero__tab hero__tab--not">
              <p className="label">Does not</p>
              <p>Pull data in from your other systems, or read meaning into records with AI.</p>
            </div>
          </div>
        </div>

        <div className="hero__atlas">
          <Suspense fallback={null}>
            <Atlas />
          </Suspense>
        </div>
      </div>
      <BandEdge kind="arch" fill="var(--raspberry)" side="bottom" />
    </section>
  );
}
