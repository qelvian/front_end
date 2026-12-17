import services from '../data/services.json';

declare global {
  interface Window {
    chatwootSettings?: Record<string, unknown>;
    chatwootSDK?: { run(options: { websiteToken: string; baseUrl: string }): void };
  }
}

/**
 * Adds the Chatwoot chat button. It loads once the browser is idle after the page has
 * hydrated, so it never slows down the first view of a page.
 */
export function startChatwoot() {
  const { baseUrl, websiteToken } = services.chatwoot;
  if (!websiteToken || window.chatwootSDK) return;
  window.chatwootSettings = { position: 'right', type: 'standard', launcherTitle: '' };
  const load = () => {
    const script = document.createElement('script');
    script.src = `${baseUrl}/packs/js/sdk.js`;
    script.async = true;
    script.onload = () => window.chatwootSDK?.run({ websiteToken, baseUrl });
    document.head.append(script);
  };
  if ('requestIdleCallback' in window) window.requestIdleCallback(load, { timeout: 4000 });
  else setTimeout(load, 2000);
}
