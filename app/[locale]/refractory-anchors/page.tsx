import type { Metadata } from 'next';
import { Link } from '@/i18n/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { buildAlternates } from '@/lib/seo';
import { LINING_ORDER } from '@/content/products';
import { localizedProducts } from '@/content/product-i18n';
import { LINING_ANCHOR } from '@/lib/products';
import ProductCard from '@/components/products/ProductCard';
import ProductFilter, { type FilterGroup } from '@/components/products/ProductFilter';
import PopularSearches from '@/components/PopularSearches';

// The SEPL refractory anchor listing (moved here from /products; /products is now the category overview).
type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: 'products.meta' });
  const alternates = buildAlternates('/refractory-anchors', locale);

  return {
    title: { absolute: t('title') },
    description: t('description'),
    alternates,
    openGraph: { title: t('title'), description: t('description'), url: alternates.canonical, locale, type: 'website' }
  };
}

const CATEGORY_INTRO_KEYS = { brick: 'brick', castable: 'castable', double: 'double', ceramic: 'ceramic' } as const;

export default async function RefractoryAnchorsPage({ params: { locale } }: Props) {
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'products' });
  const categories = await getTranslations({ locale, namespace: 'categories' });
  const nav = await getTranslations({ locale, namespace: 'nav' });
  const cat = await getTranslations({ locale, namespace: 'productCategories' });
  const calcPage = await getTranslations({ locale, namespace: 'weightCalcPage' });
  const alloyGuide = await getTranslations({ locale, namespace: 'alloyGuidePage' });
  const selectionGuide = await getTranslations({ locale, namespace: 'selectionGuidePage' });
  const pageName = cat('items.refractory-anchors.name');

  const groups: FilterGroup[] = LINING_ORDER.map((lining) => {
    const items = localizedProducts(locale).filter((p) => p.lining === lining);
    const intro =
      lining === 'washers' || lining === 'fibres'
        ? t(`liningIntro.${lining}`)
        : categories(`items.${CATEGORY_INTRO_KEYS[lining]}.description`);
    return {
      key: lining,
      anchor: LINING_ANCHOR[lining],
      label: t(`linings.${lining}`),
      intro,
      count: items.length,
      content: (
        <>
          {lining === 'fibres' && (
            <Link
              href="/products/steel-fibres"
              className="mb-6 block rounded-lg border border-line border-s-4 border-s-brand-500 bg-white p-6 hover:border-brand-500"
            >
              <span className="block text-lg font-bold text-ink">{cat('items.steel-fibres.name')} →</span>
              <span className="mt-1 block text-sm leading-relaxed text-ink-body">{cat('items.steel-fibres.description')}</span>
            </Link>
          )}
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {items.map((p) => (
              <li key={p.slug}>
                <ProductCard product={p} />
              </li>
            ))}
          </ul>
        </>
      )
    };
  });

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: nav('home'), item: buildAlternates('/', locale).canonical },
      { '@type': 'ListItem', position: 2, name: pageName, item: buildAlternates('/refractory-anchors', locale).canonical }
    ]
  };

  return (
    <main className="bg-surface-alt pb-20">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div className="border-b border-line bg-white">
        <div className="mx-auto max-w-6xl px-6 py-16">
          <p className="text-sm font-semibold uppercase tracking-wider text-brand-500">{t('eyebrow')}</p>
          <h1 className="mt-2 text-4xl font-bold tracking-tight text-ink sm:text-5xl">{t('title')}</h1>
          <p className="mt-4 max-w-2xl text-lg text-ink-body">{t('intro')}</p>
          <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2">
            <Link href="/guides/anchor-selection" className="text-sm font-semibold text-brand-500 hover:text-brand-600">{selectionGuide('navLabel')} →</Link>
            <Link href="/tools/anchor-weight-calculator" className="text-sm font-semibold text-brand-500 hover:text-brand-600">{calcPage('navLabel')} →</Link>
            <Link href="/guides/alloy-comparison" className="text-sm font-semibold text-brand-500 hover:text-brand-600">{alloyGuide('navLabel')} →</Link>
          </div>
        </div>
      </div>
      <div className="mx-auto max-w-6xl px-6 pt-10">
        <ProductFilter groups={groups} allLabel={t('all')} filterLabel={t('filterLabel')} />
        <PopularSearches className="mt-14 border-t border-line pt-10" />
      </div>
    </main>
  );
}

