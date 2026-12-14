import { telHref, unbreakable } from '../../lib/text';

export interface Office {
  id: string;
  country: string;
  legalName: string;
  street: string;
  locality: string;
  region: string;
  postalCode: string;
  countryName: string;
  phone: string;
}

/** Legal name, address and phone. Empty values are left out rather than shown blank. */
export function OfficeLines({ office, headingLevel = 'h3' }: { office: Office; headingLevel?: 'h2' | 'h3' | 'p' }) {
  const Heading = headingLevel;
  const cityLine = [office.locality, [office.region, office.postalCode].filter(Boolean).join(' ')]
    .filter(Boolean)
    .join(', ');
  return (
    <div className="office">
      <Heading className="office__name">{office.legalName}</Heading>
      <address className="office__address">
        {office.street && <span>{office.street}</span>}
        {cityLine && <span>{cityLine}</span>}
        {office.countryName && <span>{office.countryName}</span>}
        {office.phone && (
          <a className="office__phone" href={telHref(office.phone)}>
            {unbreakable(office.phone)}
          </a>
        )}
      </address>
    </div>
  );
}
