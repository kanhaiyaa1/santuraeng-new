import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { buildAlternates, buildCountryAlternates, siteUrl } from '@/lib/seo';
import { SITE } from '@/lib/site';
import { btnPrimary } from '@/lib/ui';
import { COUNTRIES } from '@/content/countries';
import { REGION_ORDER, countryRegion, nativeLocales, sortCountries } from '@/lib/countryLinks';
import WhatsAppLink from '@/components/WhatsAppLink';

// Overview of every country page (audit G1). Each card links to the page in the visitor's locale,
// plus the page in the country's own language when that differs.

type Props = { params: { locale: string } };

const PATH = '/countries';

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: 'countriesPage' });
  const alternates = buildAlternates(PATH, locale);
  return {
    title: { absolute: t('metaTitle') },
    description: t('metaDescription'),
    alternates,
    openGraph: { title: t('metaTitle'), description: t('metaDescription'), url: alternates.canonical, locale, type: 'website' }
  };
}

/** The language's own name in that language, e.g. "Deutsch", "العربية". */
function endonym(code: string): string {
  try {
    const name = new Intl.DisplayNames([code], { type: 'language' }).of(code) ?? code;
    return name.charAt(0).toLocaleUpperCase(code) + name.slice(1);
  } catch {
    return code;
  }
}

export default async function CountriesPage({ params: { locale } }: Props) {
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'countriesPage' });
  const names = await getTranslations({ locale, namespace: 'countries' });
  const nav = await getTranslations({ locale, namespace: 'nav' });
  const common = await getTranslations({ locale, namespace: 'common' });
  const productPage = await getTranslations({ locale, namespace: 'productPage' });

  const nameOf = (code: string) => names(`names.${code}`);
  const sorted = sortCountries(COUNTRIES, (c) => nameOf(c.code), locale);
  const pageUrl = buildAlternates(PATH, locale).canonical;

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: t('h1'),
      description: t('metaDescription'),
      inLanguage: locale,
      url: pageUrl,
      publisher: { '@type': 'Organization', name: SITE.legalName, url: siteUrl },
      mainEntity: {
        '@type': 'ItemList',
        numberOfItems: sorted.length,
        itemListElement: sorted.map((c, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          name: nameOf(c.code),
          url: buildCountryAlternates(`/${c.slug}`, locale, c.hreflang).canonical
        }))
      }
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: nav('home'), item: buildAlternates('/', locale).canonical },
        { '@type': 'ListItem', position: 2, name: t('breadcrumb'), item: pageUrl }
      ]
    }
  ];

  const h2 = 'text-2xl font-bold tracking-tight text-ink sm:text-3xl';

  return (
    <main className="bg-white">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <div className="border-b border-line bg-white">
        <nav aria-label={productPage('breadcrumb')} className="mx-auto max-w-6xl px-6 py-3 text-sm text-ink-muted">
          <ol className="flex flex-wrap items-center gap-2">
            <li><Link href="/" className="hover:text-brand-500">{nav('home')}</Link></li>
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="font-medium text-ink">{t('breadcrumb')}</li>
          </ol>
        </nav>
      </div>

      <section className="border-b border-line bg-surface-alt">
        <div className="mx-auto max-w-6xl px-6 py-14 sm:py-16">
          <p className="text-sm font-semibold uppercase tracking-wider text-brand-500">{t('eyebrow')}</p>
          <h1 className="mt-4 border-s-4 border-brand-500 ps-5 text-3xl font-bold tracking-tight text-ink sm:text-5xl">{t('h1')}</h1>
          <p className="mt-6 max-w-4xl text-lg leading-relaxed text-ink-body">{t('intro')}</p>
        </div>
      </section>

      {REGION_ORDER.map((region) => {
        const list = sorted.filter((c) => countryRegion(c) === region);
        if (!list.length) return null;
        return (
          <section key={region} className="mx-auto max-w-6xl px-6 py-12" aria-labelledby={`region-${region}`}>
            <h2 id={`region-${region}`} className={h2}>{t(`regions.${region}`)}</h2>
            <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {list.map((c) => {
                const native = nativeLocales(c).filter((l) => l !== locale);
                return (
                  <li key={c.slug} className="flex flex-col rounded-lg border border-line bg-white transition hover:border-brand-500 hover:shadow-md">
                    <Link href={`/${c.slug}`} className="flex items-center gap-3 px-4 pb-2 pt-4">
                      <span className={`fi fi-${c.code.toLowerCase()} shrink-0 rounded-sm text-2xl shadow-sm`} aria-hidden="true" />
                      <span className="font-semibold text-ink hover:text-brand-500">{nameOf(c.code)}</span>
                    </Link>
                    <p className="px-4 pb-4 text-sm text-ink-muted">
                      {native.length > 0
                        ? native.map((l, i) => (
                            <span key={l}>
                              {i > 0 && ' · '}
                              <Link href={`/${c.slug}`} locale={l} hrefLang={l} className="hover:text-brand-500">
                                {t('inLanguage', { language: endonym(l) })}
                              </Link>
                            </span>
                          ))
                        : t('viewPage')}
                    </p>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}

      <section className="mx-auto max-w-6xl px-6 pb-20 pt-4">
        <div className="rounded-lg border border-line border-s-4 border-s-brand-500 bg-surface-alt p-8">
          <h2 className="text-2xl font-bold text-ink">{t('ctaTitle')}</h2>
          <p className="mt-2 max-w-3xl text-ink-body">{t('ctaText')}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/rfq" className={btnPrimary}>{nav('rfq')}</Link>
            <WhatsAppLink>{common('whatsapp')}</WhatsAppLink>
          </div>
        </div>
      </section>
    </main>
  );
}
