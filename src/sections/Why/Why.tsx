import { SectionHead } from '../../components/SectionHead/SectionHead';
import { BandEdge } from '../../components/BandEdge/BandEdge';
import './Why.css';

const reasons = [
  {
    title: 'Reduce information fragmentation',
    text: 'Bring important organizational records into a centralized structure, making information easier to organize and access.',
  },
  {
    title: 'Understand business dependencies',
    text: 'Gain clearer visibility into how departments, people, products and documents relate to one another.',
  },
  {
    title: 'Support informed decisions',
    text: 'Explore connected information and relevant record details to help teams make better-informed business decisions.',
  },
];

export function Why() {
  return (
    <section id="why" className="why band band--plum" aria-labelledby="why-title">
      <BandEdge kind="wave" fill="var(--ink)" />
      <div className="wrap why__grid">
        <SectionHead
          id="why-title"
          number="05"
          shape="triangle"
          colour="mint"
          title={
            <>
              Why connected knowledge <span className="strip">matters</span>
            </>
          }
          lede="Bring organizational information into context. Qelvian helps teams move beyond isolated records by making connections between business entities easier to understand, explore and maintain."
        />
        <ol className="why__list">
          {reasons.map((r, i) => (
            <li key={r.title} className={`why__item why__item--${i + 1} reveal`} style={{ '--delay': `${i * 80}ms` } as React.CSSProperties}>
              <span className="why__num" aria-hidden="true">
                {String(i + 1).padStart(2, '0')}
              </span>
              <h3>{r.title}</h3>
              <p>{r.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
