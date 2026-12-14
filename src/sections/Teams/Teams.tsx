import { useRef } from 'react';
import { SectionHead } from '../../components/SectionHead/SectionHead';
import './Teams.css';

const scenarios = [
  {
    shape: 'arch',
    title: 'Before you change a product',
    question: 'What breaks if we retire this?',
    text: 'Open the product and see every department, document and other product linked to it. Everyone who should be asked is on the page before anyone signs off.',
    uses: ['Entities', 'Relationships', 'Graph view'],
  },
  {
    shape: 'tab',
    title: 'When a department changes hands',
    question: 'What does this team actually own?',
    text: 'When a new lead takes over, give them a clear view of the people, products and runbooks associated with the department, helping them understand its responsibilities and connected resources.',
    uses: ['Entities', 'Relationships', 'Search'],
  },
  {
    shape: 'circle',
    title: 'When a document turns up',
    question: 'Who owns this, and what does it cover?',
    text: 'Search for the document by name or tag. See the department that owns it, the products it describes and when those links were last edited.',
    uses: ['Search', 'Relationships'],
  },
];

function PaperClip() {
  return (
    <svg className="clip" viewBox="0 0 40 96" aria-hidden="true" focusable="false">
      <path
        d="M27 30 V74 a9 9 0 0 1 -18 0 V18 a13 13 0 0 1 26 0 V70"
        fill="none"
        stroke="var(--ink)"
        strokeWidth="7"
        strokeLinecap="round"
      />
      <path
        d="M27 30 V74 a9 9 0 0 1 -18 0 V18 a13 13 0 0 1 26 0 V70"
        fill="none"
        stroke="var(--mint)"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function Teams() {
  const strip = useRef<HTMLElement>(null);

  const scrollBy = (direction: 1 | -1) => {
    const el = strip.current;
    if (!el) return;
    const sheet = el.querySelector<HTMLElement>('.sheet');
    el.scrollBy({ left: direction * ((sheet?.offsetWidth ?? 400) + 32), behavior: 'smooth' });
  };

  return (
    <section id="teams" className="teams band band--paper" data-nav="" aria-labelledby="teams-title">
      <div className="wrap">
        <div className="teams__head">
          <SectionHead
            id="teams-title"
            number="03"
            shape="half"
            colour="rust"
            title="Built for teams like yours"
            lede="For data managers, knowledge engineers, information architects and business analysts. Three moments where a map of records saves a week of asking around."
          />
          <div className="teams__arrows needs-js">
            <button type="button" className="button button--paper button--small" onClick={() => scrollBy(-1)}>
              Previous<span className="visually-hidden"> scenario</span>
            </button>
            <button type="button" className="button button--paper button--small" onClick={() => scrollBy(1)}>
              Next<span className="visually-hidden"> scenario</span>
            </button>
          </div>
        </div>
      </div>

      <section className="teams__strip" ref={strip} tabIndex={0} aria-label="Scenarios, scroll sideways">
        {scenarios.map((s, i) => (
          <article key={s.title} className={`sheet sheet--${s.shape} paper reveal`} style={{ '--delay': `${i * 90}ms` } as React.CSSProperties}>
            <PaperClip />
            <p className="sheet__question">{s.question}</p>
            <h3 className="sheet__title">{s.title}</h3>
            <p>{s.text}</p>
            <p className="sheet__uses">
              <span className="label">Uses</span> {s.uses.join(', ')}
            </p>
          </article>
        ))}
      </section>
    </section>
  );
}
