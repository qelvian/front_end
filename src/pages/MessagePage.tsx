import { ShapeBadge } from '../components/Shapes/ShapeBadge';
import './MessagePage.css';

/**
 * Pre-rendered once as the page the PHP handlers send back after a form is posted
 * without scripts. The handlers replace the three placeholders with escaped text.
 */
export function MessagePage() {
  return (
    <section className="message-page band band--mint" aria-labelledby="message-title">
      <div className="wrap message-page__inner">
        <ShapeBadge shape="square" colour="raspberry" size="lg" />
        <div className="message-page__sheet paper">
          <h1 id="message-title">%%TITLE%%</h1>
          <div className="message-page__body">%%BODY%%</div>
          <p>
            <a className="button" href="%%BACK_HREF%%">
              %%BACK_LABEL%%
            </a>
          </p>
        </div>
      </div>
    </section>
  );
}
