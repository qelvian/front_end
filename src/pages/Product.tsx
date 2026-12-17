import { Link } from 'react-router';
import { SectionHead } from '../components/SectionHead/SectionHead';
import { BandEdge } from '../components/BandEdge/BandEdge';
import { EntityIcon } from '../components/Shapes/EntityShape';
import { ProductPreview } from '../components/ProductPreview/ProductPreview';
import './Product.css';

const CORE_MODULES = [
  {
    num: '01',
    title: 'Entity & Record Management',
    body: 'Register organizations, departments, people, products, and documents with standardized types, descriptions, categories, custom fields, and lifecycle profiles.',
  },
  {
    num: '02',
    title: 'Typed Relationship Management',
    body: 'Create, update, and retire directional, typed connections (owns, reports to, supplies, documents) between registered records with full permission checks.',
  },
  {
    num: '03',
    title: 'Knowledge Classification & Metadata',
    body: 'Organize records using hierarchical categories, tags, and structured metadata attributes tailored to internal team terminology.',
  },
  {
    num: '04',
    title: 'Knowledge Graph & Discovery',
    body: 'Search records by name, category, or metadata, and traverse outward across linked nodes to assess blast radius and dependencies.',
  },
  {
    num: '05',
    title: 'Administration, Audit Logs & Reporting',
    body: 'Manage user roles and granular permissions, inspect immutable activity logs and relationship histories, and generate entity/relationship summaries.',
  },
];

const ARCHITECTURE_LAYERS = [
  {
    layer: 'Layer 01',
    name: 'Presentation & Discovery Layer',
    status: 'ACTIVE IN MVP',
    proposed: false,
    description:
      'Responsive web interface for entity registries, metadata filtering, multi-hop path tracing, and interactive graph exploration.',
  },
  {
    layer: 'Layer 02',
    name: 'Application & Workflow Layer (PHP / Laravel)',
    status: 'ACTIVE IN MVP',
    proposed: false,
    description:
      'Handles entity CRUD workflows, relationship validation, classification logic, search queries, and role-based access enforcement.',
  },
  {
    layer: 'Layer 03',
    name: 'Governance & Audit Layer',
    status: 'ACTIVE IN MVP',
    proposed: false,
    description:
      'Tracks record mutations, relationship creation/modification/removal diffs, user attribution, and permission boundaries.',
  },
  {
    layer: 'Layer 04',
    name: 'Structured Persistence Layer (SQL Database)',
    status: 'ACTIVE IN MVP',
    proposed: false,
    description:
      'Relational storage for entity profiles, typed relationship edges, categories, tags, metadata schemas, audit logs, and user accounts.',
  },
  {
    layer: 'Layer 05',
    name: 'Future Acceleration & Retrieval Layer',
    status: 'PROPOSED — NOT ACTIVE IN MVP',
    proposed: true,
    description:
      'Architectural extension point designed for future GPU-accelerated graph analytics and enterprise semantic retrieval.',
  },
];

const NOT_INCLUDED = [
  'Importing or syncing data from external systems automatically. Records are entered and kept by your team.',
  'AI or semantic search in the MVP. Search matches names, categories, tags, and structured fields.',
  'Reading meaning into records or filling them in automatically.',
  'Large-scale automated graph processing. The graph shows the records your team has explicitly entered.',
];

const NVIDIA_SHOWCASE = [
  {
    name: 'NVIDIA NeMo Retriever',
    description:
      'Proposed enterprise information retrieval pipeline for indexing and querying large-scale organizational documents and metadata records.',
  },
  {
    name: 'NVIDIA NIM',
    description:
      'Proposed standardized inference microservices for deploying and serving future semantic discovery models with predictable latency.',
  },
  {
    name: 'NVIDIA RAPIDS',
    description:
      'Proposed GPU-accelerated data processing libraries for high-throughput preparation and transformation of structured entity and relationship datasets.',
  },
  {
    name: 'NVIDIA cuGraph',
    description:
      'Proposed GPU-accelerated graph analytics library for executing complex centrality, community detection, and multi-hop dependency algorithms at enterprise scale.',
  },
  {
    name: 'NVIDIA CUDA',
    description:
      'Proposed parallel GPU computing foundation underlying accelerated data processing and graph analytics workloads.',
  },
];

const USE_CASES = [
  {
    role: 'Data Managers & Knowledge Engineers',
    title: 'Product Retirement & Impact Analysis',
    description:
      'Inspect every linked department, downstream product, and governing document before decommissioning a system or product.',
  },
  {
    role: 'Information Architects',
    title: 'Department Handover & Ownership Audits',
    description:
      'Equip incoming team leads with an immediate, structured map of personnel, owned products, and operational runbooks.',
  },
  {
    role: 'Business Analysts',
    title: 'Document Provenance & Coverage Verification',
    description:
      'Locate policies or technical specs by tag or metadata to verify the owning department, covered products, and last relationship edit.',
  },
];

const ROADMAP_MILESTONES = [
  {
    num: '01',
    title: 'Core Entity & Relationship Registry Hardening',
    description:
      'Expand validation rules, custom metadata schemas, and bulk administrative tooling for core organizational entities and typed relationships within the PHP/Laravel and SQL foundation.',
  },
  {
    num: '02',
    title: 'Advanced Multi-Hop Graph Traversal & Filtering',
    description:
      'Enhance interactive graph exploration with deeper pathfinding filters, dependency impact views, and saved topology queries for information architects and analysts.',
  },
  {
    num: '03',
    title: 'Granular Governance & Audit Reporting Exports',
    description:
      'Introduce structured audit export summaries, role permission templates, and extended relationship diff reporting for enterprise governance reviews.',
  },
  {
    num: '04',
    title: 'GPU-Accelerated Graph Analytics Feasibility (cuGraph & RAPIDS)',
    description:
      'Evaluate NVIDIA RAPIDS and NVIDIA cuGraph workflows for accelerating large-scale dependency analysis and graph topology computations on high-density enterprise datasets.',
  },
  {
    num: '05',
    title: 'Semantic Retrieval Architecture Evaluation (NeMo Retriever & NIM)',
    description:
      'Assess NVIDIA NeMo Retriever and NVIDIA NIM microservices to support opt-in semantic search across registered documents and entity metadata without compromising human-curated governance.',
  },
  {
    num: '06',
    title: 'Controlled External Connector & Synchronization Framework',
    description:
      'Design an opt-in, permission-gated ingestion and synchronization architecture for connecting external enterprise repositories while preserving Qelvian’s strict change-history controls.',
  },
];

export function Product() {
  return (
    <>
      {/* Section 1: Product Hero */}
      <section className="product-head band band--raspberry" aria-labelledby="product-title">
        <div className="wrap product-head__grid">
          <div>
            <p className="label product-head__eyebrow">
              QELVIAN NEXUS X.1 · PRODUCT ARCHITECTURE &amp; CAPABILITIES
            </p>
            <h1 id="product-title" className="product-head__title">
              Qelvian Nexus <span className="strip">X.1</span>
            </h1>
            <p className="product-head__subhead">
              Structured Knowledge Records and Relationship Governance for Enterprise Teams
            </p>
            <p className="lede product-head__lede">
              Centralize organizations, departments, people, products, and documents in a governed PHP/Laravel and SQL
              platform—enabling teams to classify records, trace multi-hop dependencies on an interactive graph, and audit
              every relationship change without opaque AI guesswork.
            </p>
            <p className="product-head__buttons">
              <a
                className="button button--mint"
                href="https://central.qelvian.net"
                target="_blank"
                rel="noopener noreferrer"
              >
                Launch the Workspace
              </a>
              <Link className="button button--paper" to={{ hash: "technical-architecture" }}>
                Explore Architecture
              </Link>
            </p>
          </div>

          <aside className="hero-schema paper" aria-label="Illustrative entity taxonomy and relationship schema">
            <p className="hero-schema__head">
              <span className="label hero-schema__badge">Sample</span>
              <span>Illustrative Schema Preview</span>
            </p>
            <div className="hero-schema__group">
              <p className="label">Entity Taxonomy (5 Core Types)</p>
              <ul className="hero-schema__entities">
                <li>
                  <EntityIcon type="organization" size={28} />
                  <span>Organization</span>
                </li>
                <li>
                  <EntityIcon type="department" size={28} />
                  <span>Department</span>
                </li>
                <li>
                  <EntityIcon type="person" size={28} />
                  <span>Person</span>
                </li>
                <li>
                  <EntityIcon type="product" size={28} />
                  <span>Product</span>
                </li>
                <li>
                  <EntityIcon type="document" size={28} />
                  <span>Document</span>
                </li>
              </ul>
            </div>
            <div className="hero-schema__group">
              <p className="label">Typed Relationship Schema</p>
              <ul className="hero-schema__rels">
                <li>
                  <span className="record__swatch record__swatch--owns" aria-hidden="true" />
                  <span>owns</span>
                </li>
                <li>
                  <span className="record__swatch record__swatch--reports" aria-hidden="true" />
                  <span>reports to</span>
                </li>
                <li>
                  <span className="record__swatch record__swatch--supplies" aria-hidden="true" />
                  <span>supplies</span>
                </li>
                <li>
                  <span className="record__swatch record__swatch--documents" aria-hidden="true" />
                  <span>documents</span>
                </li>
              </ul>
            </div>
          </aside>
        </div>
        <BandEdge kind="arch" fill="var(--raspberry)" side="bottom" />
      </section>

      {/* Section 2: Interactive Application Preview & Multi-Hop Trace Explorer */}
      <section id="product-preview" className="product-preview band band--paper" aria-labelledby="preview-title">
        <div className="wrap">
          <SectionHead
            id="preview-title"
            number="01"
            shape="circle"
            colour="raspberry"
            title={
              <>
                Interactive Application <span className="strip">Preview</span>
              </>
            }
            lede="Explore sample records, trace shortest-path dependencies across hops, and inspect the audit history ledger—all running locally in the browser."
          />
          <ProductPreview />
        </div>
      </section>

      {/* Section 3: Core Product Modules (5 Modules) */}
      <section id="keeps" className="product-modules band band--mint" aria-labelledby="modules-title">
        <BandEdge kind="scallop" fill="var(--mint)" />
        <div className="wrap">
          <SectionHead
            id="modules-title"
            number="02"
            shape="square"
            colour="amber"
            title={
              <>
                Core Product <span className="strip strip--amber">Modules</span>
              </>
            }
            lede="Five integrated modules built for human-curated knowledge governance, structured classification, and multi-hop discovery."
          />

          <div className="modules-grid">
            {CORE_MODULES.map((mod) => (
              <article key={mod.num} className="module-card paper paper--lifts">
                <span className="module-card__num">{mod.num}</span>
                <h3 className="module-card__title">{mod.title}</h3>
                <p>{mod.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Section 4: System & Technical Architecture */}
      <section
        id="technical-architecture"
        className="product-arch band band--paper"
        aria-labelledby="arch-title"
      >
        <div className="wrap">
          <SectionHead
            id="arch-title"
            number="03"
            shape="triangle"
            colour="rust"
            title="System & Technical Architecture"
            lede="A layered PHP / Laravel and SQL architecture with explicit MVP boundaries and a clear extension point for future GPU-accelerated analytics."
          />

          <div className="arch-stack">
            {ARCHITECTURE_LAYERS.map((item) => (
              <article
                key={item.layer}
                className={`arch-layer paper${item.proposed ? ' arch-layer--proposed' : ''}`}
              >
                <div className="arch-layer__meta">
                  <span className="label">{item.layer}</span>
                  <span className={`arch-layer__badge${item.proposed ? ' is-proposed' : ''}`}>
                    {item.status}
                  </span>
                </div>
                <h3 className="arch-layer__title">{item.name}</h3>
                <p>{item.description}</p>
              </article>
            ))}
          </div>

          <div className="arch-boundaries paper">
            <h3 className="arch-boundaries__title">What Nexus X.1 does not do</h3>
            <ul className="product-not__list">
              {NOT_INCLUDED.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Section 5: Technology Foundation — Proposed NVIDIA Showcase */}
      <section className="nvidia-showcase band band--amber" aria-labelledby="nvidia-title">
        <BandEdge kind="torn" fill="var(--amber)" />
        <div className="wrap">
          <SectionHead
            id="nvidia-title"
            number="04"
            shape="half"
            colour="paper"
            title="Technology Foundation"
            lede="Proposed NVIDIA Technical Showcase for future semantic retrieval and GPU-accelerated graph analytics."
          />

          <p className="nvidia-banner paper">
            <strong>Architecture Note:</strong> Qelvian’s production MVP runs on <strong>PHP / Laravel</strong> and{' '}
            <strong>SQL</strong>. The NVIDIA technologies below represent proposed future architectural capabilities and
            are not active in the current MVP.
          </p>

          <div className="nvidia-grid">
            {NVIDIA_SHOWCASE.map((tech) => (
              <article key={tech.name} className="nvidia-card paper">
                <div className="nvidia-card__head">
                  <h3 className="nvidia-card__name">{tech.name}</h3>
                  <span className="status-badge status-badge--proposed">PROPOSED</span>
                </div>
                <p>{tech.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Section 6: Governance & Enterprise Readiness */}
      <section className="product-access band band--paper" aria-labelledby="access-title">
        <div className="wrap product-access__grid">
          <SectionHead
            id="access-title"
            number="05"
            shape="circle"
            colour="raspberry"
            title="Governance & Enterprise Readiness"
            lede="Built-in access boundaries and chronological audit trails—every record and link is intentionally curated by authorized team members."
          />
          <div className="product-access__rows">
            <p className="product-access__row product-access__row--view">
              <span className="label">Permissions</span>
              Role-based access controls determine who can view records, edit metadata, or modify relationships.
            </p>
            <p className="product-access__row product-access__row--edit">
              <span className="label">History</span>
              Relationship modification history records who added, updated, or removed links and when.
            </p>
            <p className="product-access__row product-access__row--relate">
              <span className="label">Activity</span>
              Auditable record activity logs track changes across entity profiles, categories, and tags.
            </p>
            <p className="product-access__row">
              <span className="label">Provenance</span>
              Explicit human-curated provenance eliminates unverified automated ingestion or hallucinated AI links.
            </p>
          </div>
        </div>
      </section>

      {/* Section 7: Enterprise Operational Use Cases */}
      <section className="product-usecases band band--mint" aria-labelledby="usecases-title">
        <BandEdge kind="scallop" fill="var(--mint)" />
        <div className="wrap">
          <SectionHead
            id="usecases-title"
            number="06"
            shape="square"
            colour="amber"
            title="Enterprise Operational Use Cases"
            lede="Practical workflows for Data Managers, Knowledge Engineers, Information Architects, and Business Analysts."
          />
          <div className="usecases-grid">
            {USE_CASES.map((uc) => (
              <article key={uc.title} className="usecase-card paper paper--lifts">
                <p className="label usecase-card__role">{uc.role}</p>
                <h3 className="usecase-card__title">{uc.title}</h3>
                <p>{uc.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Section 8: Advanced Technology Roadmap — Q3–Q4 Plan (MANDATORY) */}
      <section className="roadmap band band--plum" aria-labelledby="roadmap-title">
        <div className="wrap">
          <p className="roadmap__eyebrow">// TECHNICAL_ROADMAP :: Q3-Q4_EXECUTION_PLAN</p>
          <h2 id="roadmap-title" className="section-title roadmap__title">
            Advanced Technology Roadmap — Q3–Q4 Plan
          </h2>
          <p className="lede roadmap__subtitle">Planned Milestones &amp; Development Stages.</p>

          <div className="roadmap__grid">
            {ROADMAP_MILESTONES.map((m) => (
              <article key={m.num} className="roadmap-card">
                <div className="roadmap-card__head">
                  <span className="roadmap-card__num">{m.num}</span>
                  <span className="roadmap-card__badge">PLANNED</span>
                </div>
                <h3 className="roadmap-card__title">{m.title}</h3>
                <p className="roadmap-card__body">{m.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Closing CTA */}
      <section className="product-next band band--paper" aria-labelledby="next-title">
        <div className="wrap product-next__inner">
          <h2 id="next-title" className="section-title">
            Launch or explore with your own <span className="strip">records</span>
          </h2>
          <p className="lede">
            Open the live workspace at central.qelvian.net, or talk to our team about your organization’s entity and
            relationship requirements.
          </p>
          <p className="product-head__buttons">
            <a
              className="button"
              href="https://central.qelvian.net"
              target="_blank"
              rel="noopener noreferrer"
            >
              Launch the Workspace
            </a>
            <Link className="button button--paper" to="/#contact-form">
              Talk to us
            </Link>
          </p>
        </div>
      </section>
    </>
  );
}
