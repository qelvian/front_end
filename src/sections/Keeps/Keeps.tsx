import { SectionHead } from '../../components/SectionHead/SectionHead';
import { EntityIcon } from '../../components/Shapes/EntityShape';
import './Keeps.css';

export function Keeps() {
  return (
    <section id="keeps" className="keeps band band--paper" aria-labelledby="keeps-title">
      <div className="wrap">
        <SectionHead
          id="keeps-title"
          number="01"
          shape="circle"
          colour="raspberry"
          title={
            <>
              What Nexus X.1 <span className="strip">keeps</span>
            </>
          }
          lede="Five kinds of record, in one place. Your team writes them down; Qelvian keeps them in order and lets you see how they connect."
        />

        <div className="keeps__mosaic">
          <article className="tile tile--entities paper paper--lifts reveal">
            <div className="tile__icon" aria-hidden="true">
              <EntityIcon type="organization" size={40} />
              <EntityIcon type="department" size={40} />
              <EntityIcon type="person" size={40} />
              <EntityIcon type="product" size={40} />
              <EntityIcon type="document" size={40} />
            </div>
            <h3 className="tile__title">Entities</h3>
            <p>
              Organizations, departments, people, products, documents, and any other business entity you need to keep
              track of. Each one gets its own record, so there is one place to point at when someone asks what it is.
            </p>
            <p className="tile__sample">
              <span className="label">Sample</span> Procurement / department / category Operations
            </p>
          </article>

          <article className="tile tile--relationships paper paper--lifts reveal" style={{ '--delay': '60ms' } as React.CSSProperties}>
            <svg className="tile__icon tile__icon--wide" viewBox="0 0 160 60" aria-hidden="true" focusable="false">
              <path d="M24 34 C 60 4, 100 60, 136 26" fill="none" stroke="var(--ink)" strokeWidth="14" strokeLinecap="round" />
              <path d="M24 34 C 60 4, 100 60, 136 26" fill="none" stroke="var(--raspberry)" strokeWidth="8" strokeLinecap="round" />
              <path d="M2 50 A22 22 0 0 1 46 50 Z" fill="var(--rust)" stroke="var(--ink)" strokeWidth="3" />
              <rect x="116" y="6" width="40" height="40" fill="var(--amber)" stroke="var(--ink)" strokeWidth="3" />
            </svg>
            <h3 className="tile__title">Relationships</h3>
            <p>
              Connect two records and say what the link means: owns, reports to, supplies, documents. Typed links answer
              "Where does this contract connect to?" without a meeting.
            </p>
            <p className="tile__sample">
              <span className="label">Sample</span> Nadia K. reports to Procurement
            </p>
          </article>

          <article className="tile tile--classify paper paper--lifts reveal" style={{ '--delay': '120ms' } as React.CSSProperties}>
            <h3 className="tile__title">Categories, tags and metadata</h3>
            <p>Sort records the way your organization talks about them. Add fields where a name is not enough.</p>
            <dl className="tile__meta">
              <div>
                <dt>Category</dt>
                <dd>Contract</dd>
              </div>
              <div>
                <dt>Tags</dt>
                <dd>suppliers, 2025</dd>
              </div>
              <div>
                <dt>Renewal</dt>
                <dd>1 March 2026</dd>
              </div>
            </dl>
            <p className="tile__sample">
              <span className="label">Sample</span> Supplier Contract 2025
            </p>
          </article>

          <article className="tile tile--graph paper paper--lifts reveal" style={{ '--delay': '60ms' } as React.CSSProperties}>
            <h3 className="tile__title">Graph view</h3>
            <p>
              Open any record and see it in the middle of everything it touches. Follow a link to the next record, and the
              next.
            </p>
            <p className="tile__sample">
              <span className="label">Sample</span> Field Sensor Kit: 5 connections
            </p>
          </article>

          <article className="tile tile--search paper paper--lifts reveal" style={{ '--delay': '120ms' } as React.CSSProperties}>
            <h3 className="tile__title">Search and discovery</h3>
            <p>
              Find records by name, category or metadata. Dashboards and summaries show what is recorded, and what has
              nothing connected to it yet.
            </p>
            <div className="tile__search" aria-hidden="true">
              <span className="tile__query">sensor</span>
              <span>Field Sensor Kit</span>
              <span>Sensor Kit Spec</span>
            </div>
            <p className="tile__sample">
              <span className="label">Sample</span> Search "sensor": 2 records
            </p>
          </article>
        </div>
      </div>
    </section>
  );
}
