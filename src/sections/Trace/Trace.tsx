import { lazy, Suspense } from 'react';
import { SectionHead } from '../../components/SectionHead/SectionHead';
import { BandEdge } from '../../components/BandEdge/BandEdge';
import './Trace.css';

const PathTracer = lazy(() => import('./PathTracer'));

export function Trace() {
  return (
    <section id="trace" className="trace band band--rust" data-nav="how-it-works" aria-labelledby="trace-title">
      <BandEdge kind="torn" fill="var(--rust)" />
      <div className="wrap trace__grid">
        <div className="trace__intro">
          <SectionHead id="trace-title" number="02" shape="triangle" colour="paper" title="Trace a connection" />
          <p className="trace__lede">How is Nadia connected to the Route Planner? Pick any two records and see the shortest way between them.</p>
        </div>
        <div className="trace__sheet paper">
          <p className="trace__sample label">Sample data</p>
          <Suspense fallback={null}>
            <PathTracer />
          </Suspense>
        </div>
      </div>
    </section>
  );
}
