import { approvedTestimonials, type Testimonial } from '../../lib/content';
import './Testimonials.css';

/**
 * Renders only real, approved quotes. With none approved, it renders nothing at all,
 * and the nav item disappears with it (see lib/nav.ts).
 */
export function Testimonials({ items = approvedTestimonials() }: { items?: Testimonial[] }) {
  if (!items.length) return null;
  return (
    <section id="testimonials" className="quotes band band--mint" data-nav="testimonials" aria-labelledby="quotes-title">
      <div className="wrap">
        <h2 id="quotes-title" className="section-title">
          In their words
        </h2>
        <ul className="quotes__list">
          {items.map((t) => (
            <li key={`${t.name}-${t.company}`} className="quote">
              <figure>
                <blockquote className="quote__bubble">
                  <p>{t.quote}</p>
                </blockquote>
                <figcaption>
                  <strong>{t.name}</strong>
                  {[t.role, t.company].filter(Boolean).join(', ')}
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
