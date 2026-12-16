import type { AbstractIntlMessages } from 'next-intl';

// Message paths used by 'use client' components. Only these are sent to the browser:
// passing every namespace put ~370 KB of JSON into the HTML of every page.
// When a client component starts using a new namespace (useTranslations('x') in a 'use client' file),
// add it here, or it will render the raw key in the browser.
export const CLIENT_MESSAGE_PATHS = [
  'nav', // LanguageSwitcher, MobileMenu, ProductMegaMenu, ServicesDropdown
  'common', // WhatsAppButton
  'search', // SiteSearch, MobileMenu
  'services', // MobileMenu, ServicesDropdown
  'productCategories', // MobileMenu, ProductMegaMenu
  'contactForm', // ContactForm
  'rfqForm', // RfqForm
  'newsletter', // NewsletterSignup
  'alloyGuidePage.table', // guides/AlloyComparisonTable
  'selectionGuidePage.wizard', // guides/AnchorSelectionWizard
  'weightCalcPage.calc', // tools/AnchorWeightCalculator
  'weightCalcPage.types' // tools/AnchorWeightCalculator
] as const;

/** Copies only the given dotted paths (e.g. 'weightCalcPage.calc') out of the full message tree. */
export function pickMessages(messages: AbstractIntlMessages, paths: readonly string[]): AbstractIntlMessages {
  const out: AbstractIntlMessages = {};
  for (const path of paths) {
    const keys = path.split('.');
    let src: unknown = messages;
    for (const k of keys) src = src && typeof src === 'object' ? (src as Record<string, unknown>)[k] : undefined;
    if (src === undefined) continue;
    let dst = out as Record<string, unknown>;
    keys.slice(0, -1).forEach((k) => {
      dst[k] = (dst[k] as Record<string, unknown>) ?? {};
      dst = dst[k] as Record<string, unknown>;
    });
    dst[keys[keys.length - 1]] = src;
  }
  return out;
}
