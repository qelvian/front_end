import site from '../data/site.json';
import { mapQuery } from '../components/Office/OfficeMap';
import { telHref, unbreakable } from '../lib/text';

// Company details for the Privacy Policy and the Terms and Conditions, read from site.json
// so the legal pages always match the contact section and the footer.

const [lk, us] = site.offices;
const postal = (office: typeof lk) => `${office.legalName}, ${mapQuery(office)}`;

/** "Qelvian, acting through ... and ..." as used in both definitions of the Company. */
export const companyEntities = `${site.name}, acting through ${postal(lk)}, and ${postal(us)}`;

export const websiteUrl = `${site.url}/`;

/** The closing "Contact Us" block shared by both pages. */
export function ContactUs({ about }: { about: string }) {
  return (
    <>
      <p>If You have any questions about {about}, You can contact Us:</p>
      <ul>
        {site.email && (
          <li>
            By email: <a href={`mailto:${site.email}`}>{site.email}</a>
          </li>
        )}
        <li>
          By visiting this page on our website: <a href="/#contact">{`${site.url}/#contact`}</a>
        </li>
        <li>
          By phone:
          <ul>
            {site.offices.map((o) => (
              <li key={o.id}>
                {o.country}: <a href={telHref(o.phone)}>{unbreakable(o.phone)}</a>
              </li>
            ))}
          </ul>
        </li>
        <li>
          By mail:
          <ul>
            {site.offices.map((o) => (
              <li key={o.id}>
                {o.country}: {postal(o)}
              </li>
            ))}
          </ul>
        </li>
      </ul>
    </>
  );
}
