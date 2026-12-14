import faq from '../../data/faq.json';
import { BandEdge } from '../../components/BandEdge/BandEdge';
import { ShapeBadge } from '../../components/Shapes/ShapeBadge';
import './Faq.css';

// Native details/summary: works with the keyboard and without scripts. The same text
// feeds the FAQPage structured data at build time, so the two always match.
export function Faq() {
  return (
    <section id="faq" className="faq band band--raspberry" data-nav="faq" aria-labelledby="faq-title">
      <BandEdge kind="scallop" fill="var(--raspberry)" />
      <div className="wrap faq__grid">
        <div className="faq__side">
          <ShapeBadge shape="triangle" colour="mint" size="lg">
            07
          </ShapeBadge>
          <h2 id="faq-title" className="section-title">
            Straight answers
          </h2>
          <p className="faq__side-text">Including the things Qelvian does not do.</p>
          <a className="button button--mint" href="#contact-form">
            Ask us something else
          </a>
        </div>
        <div className="faq__list">
          {faq.map((item) => (
            <details key={item.id} className="faq__item" id={`faq-${item.id}`}>
              <summary>
                <span>{item.question}</span>
              </summary>
              <p>{item.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
