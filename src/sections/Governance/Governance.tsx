import { SectionHead } from '../../components/SectionHead/SectionHead';
import { BandEdge } from '../../components/BandEdge/BandEdge';
import './Governance.css';

const history = [
  { when: '3 Mar', who: 'Priya S.', what: 'added', link: 'Legal owns Data Retention Policy' },
  { when: '12 Mar', who: 'Tomas R.', what: 'changed', link: 'Route Planner supplies Billing Portal' },
  { when: '20 Mar', who: 'Ben O.', what: 'removed', link: 'Finance owns Route Planner' },
];

export function Governance() {
  return (
    <section id="governance" className="gov band band--amber" data-nav="governance" aria-labelledby="gov-title">
      <BandEdge kind="steps" fill="var(--amber)" />
      <div className="wrap">
        <SectionHead
          id="gov-title"
          number="04"
          shape="square"
          colour="ink"
          title={
            <>
              Know who changed <span className="strip strip--paper">what</span>, and when
            </>
          }
        />

        <div className="gov__grid">
          <figure className="gov__nest reveal">
            <svg viewBox="0 0 420 400" role="img" aria-labelledby="gov-nest-title">
              <title id="gov-nest-title">
                Nested shapes: a role holds permissions, and permissions decide which records a person can view or edit.
              </title>
              <rect x="22" y="22" width="380" height="364" fill="var(--ink)" />
              <rect x="10" y="10" width="380" height="364" fill="var(--raspberry)" stroke="var(--ink)" strokeWidth="4" />
              <circle cx="212" cy="220" r="142" fill="var(--ink)" />
              <circle cx="204" cy="212" r="142" fill="var(--mint)" stroke="var(--ink)" strokeWidth="4" />
              <path d="M210 128 L290 268 H130 Z" fill="var(--ink)" transform="translate(7 7)" />
              <path d="M210 128 L290 268 H130 Z" fill="var(--sheet)" stroke="var(--ink)" strokeWidth="4" />
              <text x="30" y="48" className="gov__nest-label gov__nest-label--light">ROLE</text>
              <text x="204" y="104" textAnchor="middle" className="gov__nest-label">PERMISSIONS</text>
              <text x="210" y="248" textAnchor="middle" className="gov__nest-label">RECORD</text>
            </svg>
            <figcaption>Roles hold permissions. Permissions decide who sees a record and who may change it.</figcaption>
          </figure>

          <div className="gov__lines">
            <span className="gov__giant" aria-hidden="true">
              04
            </span>
            <ul>
              <li>
                <strong>Roles and permissions.</strong> Decide who can view records, who can edit them and who can change
                relationships.
              </li>
              <li>
                <strong>Activity logs.</strong> Track record updates, including who made changes, what was modified and when the changes occurred.
              </li>
              <li>
                <strong>Relationship history.</strong> Review relationship updates and maintain visibility into how connections between
                registered entities change over time.
              </li>
              <li>
                <strong>Structured records.</strong> Every entity has a type, a category and its own fields, so records
                stay comparable.
              </li>
            </ul>
          </div>
        </div>

        <div className="gov__history reveal">
          <p className="gov__history-title">
            <span className="label">Sample</span> Modification history of three relationships
          </p>
          <ol className="gov__ribbon">
            {history.map((h) => (
              <li key={h.when} className="gov__event" data-action={h.what}>
                <span className="gov__when">{h.when}</span>
                <span>
                  <strong>{h.who}</strong> {h.what} <em className="gov__link">{h.link}</em>
                </span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
