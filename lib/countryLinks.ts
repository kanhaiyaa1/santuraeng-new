// Internal links to the country pages (audit G1: country URLs had no <a> links outside the About grid).
// Links always stay in the visitor's locale (/fr/saudi-arabia on French pages), so every locale
// version of every country page is reachable by crawlers from pages in the same language.
import { COUNTRIES, type Country } from '@/content/countries';
import { PHASE1_COUNTRIES } from '@/lib/site';

export type CountryRegion = 'middleEast' | 'europe' | 'americas';
export const REGION_ORDER: CountryRegion[] = ['middleEast', 'europe', 'americas'];

const REGION_BY_CODE: Record<string, CountryRegion> = {
  SA: 'middleEast', AE: 'middleEast', KW: 'middleEast', QA: 'middleEast', OM: 'middleEast', BH: 'middleEast',
  US: 'americas', CA: 'americas', MX: 'americas', BR: 'americas'
};

export function countryRegion(c: Country): CountryRegion {
  return REGION_BY_CODE[c.code] ?? 'europe';
}

/** Locales a country page is primarily written for (from the homepage/About selector), e.g. Belgium → nl, fr. */
export function nativeLocales(c: Country): string[] {
  return Array.from(new Set(PHASE1_COUNTRIES.filter((p) => p.slug === c.slug).map((p) => p.locale)));
}

/** Countries whose page recommends this product (content/countries.ts `products`). */
export function countriesForProduct(slug: string): Country[] {
  return COUNTRIES.filter((c) => c.products.some((p) => p.slug === slug));
}

export type IndustryKey = 'cement' | 'oilGas' | 'steel' | 'power' | 'wte';

// Matched against the industry headings each country page already covers (English source names).
const INDUSTRY_MATCH: Record<IndustryKey, RegExp> = {
  cement: /cement/i,
  oilGas: /refin|oil|\bLNG\b|gas|petrochem/i,
  steel: /steel|\biron\b|\bDRI\b/i,
  power: /power|boiler|\bCHP\b|district heating|desalination/i,
  wte: /waste|incinerat/i
};

/** Countries whose page has an industry section matching this industry page. */
export function countriesForIndustry(key: IndustryKey): Country[] {
  return COUNTRIES.filter((c) => c.industries.some((i) => INDUSTRY_MATCH[key].test(i.name)));
}

/** Hand-picked countries for an industry page plus every country whose page covers that industry. */
export function industryCountryList(key: IndustryKey, curated: readonly string[]): Country[] {
  const matched = new Set(countriesForIndustry(key).map((c) => c.slug));
  return COUNTRIES.filter((c) => curated.includes(c.slug) || matched.has(c.slug));
}

/** Countries in display order: by region, then alphabetically by localized name. */
export function sortCountries(list: Country[], nameOf: (c: Country) => string, locale: string): Country[] {
  const collator = new Intl.Collator(locale);
  return [...list].sort(
    (a, b) => REGION_ORDER.indexOf(countryRegion(a)) - REGION_ORDER.indexOf(countryRegion(b)) || collator.compare(nameOf(a), nameOf(b))
  );
}
