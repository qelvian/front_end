import site from '../../data/site.json';
import { SectionHead } from '../../components/SectionHead/SectionHead';
import { BandEdge } from '../../components/BandEdge/BandEdge';
import { OfficeLines } from '../../components/Office/OfficeLines';
import { OfficeMap } from '../../components/Office/OfficeMap';
import { ContactForm } from '../../components/ContactForm/ContactForm';
import './Contact.css';

export function Contact() {
  return (
    <section id="contact" className="contact band band--mint" data-nav="contact" aria-labelledby="contact-title">
      <BandEdge kind="torn" fill="var(--mint)" />
      <div className="wrap contact__grid">
        <div className="contact__about">
          <SectionHead id="contact-title" number="08" shape="half" colour="raspberry" title="About us, and how to reach us" />
          <p className="contact__founded">
            <span className="label">Founded</span>
            <span>{site.foundedLabel}</span>
          </p>
          <p className="contact__story">
            Qelvian was founded by {site.founder}. The company has two offices, one in Colombo and one in San Francisco.
          </p>
          {site.email && (
            <p className="contact__email">
              <span className="label">Email</span> <a href={`mailto:${site.email}`}>{site.email}</a>
            </p>
          )}
          {site.openingHours && <p>Opening hours: {site.openingHours}</p>}
          <div className="contact__offices">
            {site.offices.map((office, i) => (
              <div key={office.id} className={`office-tag office-tag--${i % 2 ? 'leaf' : 'luggage'}`}>
                <div className="office-tag__paper">
                  <p className="label office-tag__country">{office.country}</p>
                  <OfficeLines office={office} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div id="contact-form" className="contact__sheet paper">
          <h3 className="contact__form-title">Send us a message</h3>
          <p className="contact__form-intro">Tell us what you want to keep track of. A person reads every message.</p>
          <ContactForm />
        </div>
      </div>

      <div className="wrap contact__maps">
        <h3 className="contact__maps-title">Find the offices</h3>
        <div className="contact__maps-grid">
          {site.offices.map((office) => (
            <OfficeMap key={office.id} office={office} />
          ))}
        </div>
      </div>
    </section>
  );
}
