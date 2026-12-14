import { Link } from 'react-router';
import { Keeps } from '../sections/Keeps/Keeps';
import { SectionHead } from '../components/SectionHead/SectionHead';
import { BandEdge } from '../components/BandEdge/BandEdge';
import { EntityIcon } from '../components/Shapes/EntityShape';
import { describe, entityById, entityTypeLabels, relationshipsOf, sampleGraph } from '../lib/graph';
import './Product.css';

// The worked example on this page is a record from the same sample organization the
// home page Atlas uses, so the two never disagree.
const SAMPLE_ID = 'doc1';

const notIncluded = [
  'Importing or syncing data from your other systems. Records are entered and kept by your team.',
  'AI or semantic search. Search matches names, categories, tags and fields.',
  'Reading meaning into records or filling them in for you.',
  'Large-scale graph processing. The graph shows the records your team has entered.',
];

export function Product() {
  const record = entityById(sampleGraph, SAMPLE_ID)!;
  const links = relationshipsOf(sampleGraph, SAMPLE_ID);

  return (
    <>
      <section className="product-head band band--raspberry" aria-labelledby="product-title">
        <div className="wrap product-head__grid">
          <div>
            <p className="label product-head__eyebrow">The product</p>
            <h1 id="product-title" className="product-head__title">
              Qelvian Nexus <span className="strip">X.1</span>
            </h1>
            <p className="lede product-head__lede">
              A web-based platform for your organization's records: departments, people, products and documents, and the
              typed relationships between them. Your team enters and maintains every record. Nexus X.1 keeps them in order,
              finds them again and shows how they connect.
            </p>
            <p className="product-head__buttons">
              <Link className="button button--mint" to="/#contact-form">
                Talk to us
              </Link>
              <Link className="button button--paper" to="/#plans">
                See the plans
              </Link>
            </p>
          </div>
          <div className="product-head__shapes" aria-hidden="true">
            <EntityIcon type="organization" size={112} />
            <EntityIcon type="department" size={96} />
            <EntityIcon type="person" size={104} />
            <EntityIcon type="product" size={120} />
            <EntityIcon type="document" size={96} />
          </div>
        </div>
        <BandEdge kind="arch" fill="var(--raspberry)" side="bottom" />
      </section>

      <Keeps />

      <section className="record band band--mint" aria-labelledby="record-title">
        <BandEdge kind="scallop" fill="var(--mint)" />
        <div className="wrap record__grid">
          <SectionHead
            id="record-title"
            number="02"
            shape="square"
            colour="amber"
            className="record__head"
            title={
              <>
                Inside one <span className="strip strip--amber">record</span>
              </>
            }
            lede="Every record holds the same parts, so records stay comparable and anyone can read them."
          />

          <article className="record__sheet paper" aria-labelledby="record-name">
            <p className="record__sample">
              <span className="label">Sample</span> A record from a fictional organization
            </p>
            <div className="record__top">
              <EntityIcon type={record.type} size={44} />
              <div>
                <h3 id="record-name" className="record__name">
                  {record.name}
                </h3>
                <p className="record__type">{entityTypeLabels[record.type]}</p>
              </div>
            </div>
            <dl className="record__fields">
              <div>
                <dt>Category</dt>
                <dd>{record.category}</dd>
              </div>
              <div>
                <dt>Tags</dt>
                <dd>{record.tags.join(', ')}</dd>
              </div>
              <div>
                <dt>Renewal</dt>
                <dd>1 March 2026</dd>
              </div>
            </dl>
            <h4 className="record__part">Relationships</h4>
            <ul className="record__links">
              {links.map((r) => (
                <li key={r.id}>
                  <span className={`record__swatch record__swatch--${r.type}`} aria-hidden="true" />
                  {describe(sampleGraph, r)}
                </li>
              ))}
            </ul>
            <h4 className="record__part">History</h4>
            <ol className="record__history">
              <li>
                <span className="record__when">3 Feb</span> Nadia K. created the record
              </li>
              <li>
                <span className="record__when">5 Feb</span> Nadia K. linked it to Field Sensor Kit
              </li>
              <li>
                <span className="record__when">12 Mar</span> Tomas R. changed the renewal date
              </li>
            </ol>
          </article>

          <ol className="record__parts">
            <li>
              <h3>A type and a name</h3>
              <p>Organization, department, person, product, document, or another type your organization needs.</p>
            </li>
            <li>
              <h3>A category, tags and fields</h3>
              <p>Sort records the way your teams talk about them, and add fields where a name is not enough.</p>
            </li>
            <li>
              <h3>Typed relationships</h3>
              <p>Each link says what it means: owns, reports to, supplies, documents. Open either end to follow it.</p>
            </li>
            <li>
              <h3>A history</h3>
              <p>Every change is written down: who made it, what changed and when.</p>
            </li>
          </ol>
        </div>
      </section>

      <section className="product-access band band--paper" aria-labelledby="access-title">
        <div className="wrap product-access__grid">
          <SectionHead
            id="access-title"
            number="03"
            shape="triangle"
            colour="rust"
            title="Who can see and change what"
            lede="Roles hold permissions. Permissions decide who can view records, who can edit them and who can change relationships."
          />
          <div className="product-access__rows">
            <p className="product-access__row product-access__row--view">
              <span className="label">View</span>
              Read records, search them and follow their links on the graph.
            </p>
            <p className="product-access__row product-access__row--edit">
              <span className="label">Edit</span>
              Add records, update fields, categories and tags.
            </p>
            <p className="product-access__row product-access__row--relate">
              <span className="label">Relate</span>
              Create, change and remove relationships between records.
            </p>
          </div>
        </div>
      </section>

      <section className="product-not band band--amber" aria-labelledby="not-title">
        <BandEdge kind="torn" fill="var(--amber)" />
        <div className="wrap product-not__grid">
          <SectionHead id="not-title" number="04" shape="half" colour="paper" title="What Nexus X.1 does not do" />
          <ul className="product-not__list">
            {notIncluded.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <p className="product-not__built">
            Nexus X.1 is a web application you open in the browser. Underneath it are PHP, Laravel and a SQL database.
          </p>
        </div>
      </section>

      <section className="product-next band band--paper" aria-labelledby="next-title">
        <div className="wrap product-next__inner">
          <h2 id="next-title" className="section-title">
            Try it with your own <span className="strip">records</span>
          </h2>
          <p className="lede">Tell us what you want to keep track of, and we will show you Nexus X.1 with it.</p>
          <p className="product-head__buttons">
            <Link className="button" to="/#contact-form">
              Talk to us
            </Link>
            <Link className="button button--paper" to="/#how-it-works">
              How it works
            </Link>
          </p>
        </div>
      </section>
    </>
  );
}
