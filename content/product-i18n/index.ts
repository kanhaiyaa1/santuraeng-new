// Localized product content (names, descriptions, alloy-table "use" notes, material).
// Server-only: import from server components / route handlers, never from 'use client' files,
// so the translations are not shipped in the client bundle.
// English stays the source of truth in content/products.ts; any missing key falls back to it.
import { getProduct, PRODUCTS, type DescriptionBlock, type Product } from '../products';
import ar from './ar.json';
import de from './de.json';
import es from './es.json';
import fr from './fr.json';
import it from './it.json';
import nl from './nl.json';
import pl from './pl.json';
import ptBR from './pt-BR.json';
import tr from './tr.json';

type ProductI18n = {
  names: Record<string, string>;
  descriptions: Record<string, DescriptionBlock[]>;
  alloyUse: Record<string, string>;
  material: Record<string, string>;
};

const DATA: Record<string, ProductI18n> = {
  ar: ar as ProductI18n,
  de: de as ProductI18n,
  es: es as ProductI18n,
  fr: fr as ProductI18n,
  it: it as ProductI18n,
  nl: nl as ProductI18n,
  pl: pl as ProductI18n,
  'pt-BR': ptBR as ProductI18n,
  tr: tr as ProductI18n
};

/** Returns a copy of the product with name/description/alloy notes/material in the given locale. */
export function localizeProduct(p: Product, locale: string): Product {
  const d = DATA[locale];
  if (!d) return p;
  return {
    ...p,
    name: d.names[p.slug] ?? p.name,
    description: d.descriptions[p.slug] ?? p.description,
    alloyTable: p.alloyTable.map((r) => ({ ...r, use: d.alloyUse[r.use] ?? r.use })),
    material: p.material ? d.material[p.material] ?? p.material : null
  };
}

export function getLocalizedProduct(slug: string, locale: string): Product | undefined {
  const p = getProduct(slug);
  return p ? localizeProduct(p, locale) : undefined;
}

export function localizedProducts(locale: string): Product[] {
  return PRODUCTS.map((p) => localizeProduct(p, locale));
}

/** Localized product name only (for links and lists). */
export function productName(p: Product, locale: string): string {
  return DATA[locale]?.names[p.slug] ?? p.name;
}

/** True when the locale has its own translation (content is not English). */
export function hasProductTranslation(locale: string): boolean {
  return locale in DATA;
}
