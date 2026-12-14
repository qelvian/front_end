import type { Office } from './OfficeLines';
import './OfficeMap.css';

/** The address as one line, for Google Maps to look up. */
export function mapQuery(office: Office): string {
  const city = [office.locality, [office.region, office.postalCode].filter(Boolean).join(' ')].filter(Boolean).join(', ');
  return [office.street, city, office.countryName].filter(Boolean).join(', ');
}

export function mapEmbedUrl(office: Office): string {
  return `https://www.google.com/maps?q=${encodeURIComponent(mapQuery(office))}&output=embed`;
}

export function mapLinkUrl(office: Office): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapQuery(office))}`;
}

/**
 * A Google map of one office, shown with the page. The frame loads lazily, as the visitor
 * scrolls near it. The link below it opens the same place in Google Maps.
 */
export function OfficeMap({ office }: { office: Office }) {
  const place = office.locality || office.countryName;

  return (
    <figure className="office-map">
      <div className="office-map__frame">
        <iframe
          className="office-map__iframe"
          src={mapEmbedUrl(office)}
          title={`Map of the ${place} office`}
          loading="lazy"
          referrerPolicy="strict-origin-when-cross-origin"
        />
      </div>
      <figcaption className="office-map__caption">
        <span className="label">{place}</span>
        <a href={mapLinkUrl(office)} target="_blank" rel="noopener noreferrer">
          Open in Google Maps<span className="visually-hidden"> (opens in a new tab)</span>
        </a>
      </figcaption>
    </figure>
  );
}
