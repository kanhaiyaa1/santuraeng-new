import type { Metadata } from 'next';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { buildAlternates, buildCountryAlternates, siteUrl } from '@/lib/seo';
import { SITE, qualityArgs } from '@/lib/site';
import { truncate } from '@/lib/products';
import { getLocalizedProduct } from '@/content/product-i18n';
import { COUNTRIES, contentFor, getCountry, localized, type Country } from '@/content/countries';
import { PRODUCT_CATEGORIES, categoryHref } from '@/content/product-categories';
import { btnPrimary } from '@/lib/ui';
import WhatsAppLink from '@/components/WhatsAppLink';
import { SHIPPING_PHOTOS } from '@/lib/photos';
import PhotoGrid from '@/components/PhotoGrid';

type Props = { params: { locale: string; country: string } };

export const dynamicParams = false;

export function generateStaticParams() {
  return COUNTRIES.map((c) => ({ country: c.slug }));
}

function alternatesFor(country: Country, locale: string) {
  return buildCountryAlternates(`/${country.slug}`, locale, country.hreflang);
}

export async function generateMetadata({ params: { locale, country: slug } }: Props): Promise<Metadata> {
  const country = getCountry(slug);
  if (!country) return {};
  const t = await getTranslations({ locale, namespace: 'countryPage' });
  const names = await getTranslations({ locale, namespace: 'countries' });
  const content = contentFor(country, locale);
  const title = content.metaTitle ? localized(content.metaTitle, locale).text : t('metaTitle', { country: names(`names.${country.code}`) });
  const description = truncate(localized(content.metaDescription, locale, content.contentLang).text, 155);
  const alternates = alternatesFor(country, locale);

  return {
    title: { absolute: title },
    description,
    keywords: content.keywords,
    alternates,
    openGraph: { title, description, url: alternates.canonical, locale, type: 'website' }
  };
}

export default async function CountryPage({ params: { locale, country: slug } }: Props) {
  const country = getCountry(slug);
  if (!country) notFound();
  setRequestLocale(locale);

  const t = await getTranslations({ locale, namespace: 'countryPage' });
  const names = await getTranslations({ locale, namespace: 'countries' });
  const nav = await getTranslations({ locale, namespace: 'nav' });
  const common = await getTranslations({ locale, namespace: 'common' });
  const productPage = await getTranslations({ locale, namespace: 'productPage' });
  const trust = await getTranslations({ locale, namespace: 'trust' });
  const categoryNames = await getTranslations({ locale, namespace: 'productCategories' });
  const quality = qualityArgs(locale);

  const titleName = names(`names.${country.code}`);
  const name = locale === 'en' ? country.sentenceNameEn : titleName;
  const content = contentFor(country, locale);
  const contentLang = content.contentLang ?? 'en';
  const hero = localized(content.heroSubheading, locale, contentLang);
  const intro = localized(content.intro, locale, contentLang);
  const pageUrl = alternatesFor(country, locale).canonical;
  // Technical blocks keep their own language (usually English) and LTR direction on other-language pages.
  const en = locale === contentLang ? {} : ({ lang: contentLang, dir: 'ltr' } as const);
  const langAttrs = (lang: string) => (lang === locale ? {} : ({ lang, dir: 'ltr' } as const));

  const spotlight = content.spotlight;
  const products = content.products
    .map((p) => ({ ...p, product: getLocalizedProduct(p.slug, locale) }))
    .filter((p): p is typeof p & { product: NonNullable<typeof p.product> } => Boolean(p.product));
  const h1 = content.h1 ? localized(content.h1, locale).text : t('h1', { country: name });
  const alsoSupplied = (content.alsoSupplied ?? []).flatMap((s) => {
    const c = PRODUCT_CATEGORIES.find((x) => x.slug === s);
    return c ? [{ slug: s, href: categoryHref(c) }] : [];
  });
  const nearby = (content.nearby ?? []).map(getCountry).filter((c): c is Country => Boolean(c));

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: SITE.legalName,
      url: siteUrl,
      logo: `${siteUrl}/images/santura-engineering-logo.jpg`,
      foundingDate: String(SITE.foundingYear),
      email: SITE.generalEmail,
      telephone: SITE.phone.tel,
      address: {
        '@type': 'PostalAddress',
        streetAddress: SITE.headOffice.street,
        addressLocality: SITE.headOffice.locality,
        addressRegion: SITE.headOffice.region,
        postalCode: SITE.headOffice.postalCode,
        addressCountry: SITE.headOffice.country
      },
      areaServed: { '@type': 'Country', name: names(`names.${country.code}`), identifier: country.code }
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: nav('home'), item: buildAlternates('/', locale).canonical },
        { '@type': 'ListItem', position: 2, name: titleName, item: pageUrl }
      ]
    },
    ...(content.faq
      ? [
          {
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: content.faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } }))
          }
        ]
      : [])
  ];

  const rfqHref = { pathname: '/rfq', query: { country: country.slug } } as const;
  const h2 = 'text-2xl font-bold tracking-tight text-ink sm:text-3xl';

  return (
    <main className="bg-white">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <div className="border-b border-line bg-white">
        <nav aria-label={productPage('breadcrumb')} className="mx-auto max-w-6xl px-6 py-3 text-sm text-ink-muted">
          <ol className="flex flex-wrap items-center gap-2">
            <li>
              <Link href="/" className="hover:text-brand-500">{nav('home')}</Link>
            </li>
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="font-medium text-ink">{titleName}</li>
          </ol>
        </nav>
      </div>

      {/* Hero */}
      <section className="border-b border-line bg-surface-alt">
        <div className="mx-auto max-w-6xl px-6 py-16 sm:py-20">
          <p className="flex items-center gap-3 text-sm font-semibold uppercase tracking-wider text-brand-500">
            <span className={`fi fi-${country.code.toLowerCase()} rounded-sm text-lg`} aria-hidden="true" />
            {t('eyebrow', { country: titleName })}
          </p>
          <h1 className="mt-4 max-w-4xl text-3xl font-bold tracking-tight text-ink sm:text-5xl">{h1}</h1>
          <p {...langAttrs(hero.lang)} className="mt-6 max-w-3xl text-start text-lg leading-relaxed text-ink-body">
            {hero.text}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href={rfqHref} className={btnPrimary}>
              {t('rfqButton')}
            </Link>
            <WhatsAppLink>{common('whatsapp')}</WhatsAppLink>
          </div>
          <p className="mt-6 border-s-2 border-brand-500 ps-3 text-sm font-semibold text-ink">{common('facts')}</p>
        </div>
      </section>

      {/* Intro + verified client */}
      <section className="py-16">
        <div className="mx-auto grid max-w-6xl gap-10 px-6 lg:grid-cols-3">
          <div className="min-w-0 lg:col-span-2">
            <p {...langAttrs(intro.lang)} className="text-start text-lg leading-relaxed text-ink-body">
              {intro.text}
            </p>
            {locale !== contentLang && <p className="mt-4 text-sm italic text-ink-muted">{t('technicalEnglish')}</p>}
          </div>
          {(content.verifiedClient || content.regionalReferences) && (
            <div className="min-w-0 space-y-6">
              {content.verifiedClient && (
                <aside className="rounded-lg border border-line border-s-2 border-s-brand-500 bg-white p-6">
                  <h2 className="text-sm font-semibold uppercase tracking-wide text-brand-500">{t('clientTitle', { country: name })}</h2>
                  <p {...en} className="mt-3 text-start text-lg font-bold text-ink">{content.verifiedClient.name}</p>
                  <p {...en} className="mt-1 text-start text-sm text-ink-body">{content.verifiedClient.address}</p>
                  <p className="mt-4 text-xs text-ink-muted">{t(content.verifiedClient.evidence === 'client' ? 'clientNoteConfirmed' : 'clientNote')}</p>
                </aside>
              )}
              {content.regionalReferences && (
                <aside className="rounded-lg border border-line border-s-2 border-s-brand-500 bg-white p-6">
                  <h2 className="text-sm font-semibold uppercase tracking-wide text-brand-500">{t('referencesTitle')}</h2>
                  <ul {...en} className="mt-3 space-y-3 text-start">
                    {content.regionalReferences.map((r) => (
                      <li key={r.name}>
                        <p className="font-bold text-ink">{r.name}</p>
                        <p className="text-sm text-ink-body">{r.location}</p>
                      </li>
                    ))}
                  </ul>
                  <p className="mt-4 text-xs text-ink-muted">{t('referencesNote')}</p>
                </aside>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Country-specific technical focus */}
      {spotlight && (
      <section className="bg-surface-alt py-16">
        <div className="mx-auto max-w-6xl px-6">
          <p className="text-sm font-semibold uppercase tracking-wider text-brand-500">{t('spotlightEyebrow')}</p>
          <div {...en}>
            <h2 className={`mt-2 text-start ${h2}`}>{spotlight.title}</h2>
            <div className="mt-6 max-w-4xl space-y-4 text-start leading-relaxed text-ink-body">
              {spotlight.paragraphs.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
            {spotlight.table && (
              <div className="mt-8 overflow-x-auto rounded-lg border border-line">
                <table className="w-full min-w-[40rem] divide-y divide-line bg-white">
                  <thead className="bg-surface-alt">
                    <tr>
                      {spotlight.table.head.map((h) => (
                        <th key={h} scope="col" className="px-4 py-3 text-start text-xs font-semibold uppercase tracking-wide text-ink-muted">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {spotlight.table.rows.map(([zone, ...cells]) => (
                      <tr key={zone}>
                        <th scope="row" className="px-4 py-3 text-start text-sm font-semibold text-ink">{zone}</th>
                        {cells.map((c, i) => (
                          <td key={i} className="px-4 py-3 text-sm text-ink-body">{c}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </section>
      )}

      {/* Industries */}
      <section className="py-16">
        <div className="mx-auto max-w-6xl px-6">
          <h2 className={h2}>{t('industriesTitle', { country: name })}</h2>
          <p className="mt-2 text-sm text-ink-muted">{t('industriesNote')}</p>
          <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {content.industries.map((ind) => (
              <li key={ind.name} {...en} className="rounded-lg border border-line bg-white p-6 text-start">
                <h3 className="text-lg font-bold text-ink">
                  {/^(Oil|Refining|Petrochemicals|LNG|Gas-to-liquids|Chemicals and refining)/.test(ind.name) ? (
                    <Link href="/industries/oil-gas" className="hover:text-brand-500">{ind.name} →</Link>
                  ) : /^(Cement|Ciment)/.test(ind.name) ? (
                    <Link href="/industries/cement" className="hover:text-brand-500">{ind.name} →</Link>
                  ) : /^(Steel|Iron and steel|Electric arc|Stainless steel|Acier)/.test(ind.name) ? (
                    <Link href="/industries/steel" className="hover:text-brand-500">{ind.name} →</Link>
                  ) : /^(Power|Thermal power|Biomass and industrial)/.test(ind.name) ? (
                    <Link href="/industries/power" className="hover:text-brand-500">{ind.name} →</Link>
                  ) : /^(Energy-from-waste|Waste-to-energy)/.test(ind.name) ? (
                    <Link href="/industries/waste-to-energy" className="hover:text-brand-500">{ind.name} →</Link>
                  ) : (
                    ind.name
                  )}
                </h3>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {ind.companies.map((c) => (
                    <li key={c} className="rounded-full border border-line bg-surface-alt px-3 py-1 text-xs font-medium text-ink">{c}</li>
                  ))}
                </ul>
                <p className="mt-4 text-sm leading-relaxed text-ink-body">{ind.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Regions */}
      <section className="bg-surface-alt py-16">
        <div className="mx-auto max-w-6xl px-6">
          <h2 className={h2}>{t('regionsTitle')}</h2>
          <dl {...en} className="mt-8 grid gap-x-10 gap-y-6 text-start sm:grid-cols-2">
            {content.regions.map((r) => (
              <div key={r.name} className="rounded-lg border border-line border-s-2 border-s-brand-500 bg-white p-5">
                <dt className="font-semibold text-ink">{r.name}</dt>
                <dd className="mt-1 text-sm leading-relaxed text-ink-body">{r.text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Products */}
      <section className="py-16">
        <div className="mx-auto max-w-6xl px-6">
          <h2 className={h2}>{t('productsTitle')}</h2>
          <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {products.map(({ slug: pSlug, reason, product }) => (
              <li key={pSlug}>
                <Link
                  href={`/products/${pSlug}`}
                  className="group flex h-full flex-col overflow-hidden rounded-lg border border-line bg-white transition hover:border-brand-500 hover:shadow-md"
                >
                  <span className="relative block aspect-[4/3] bg-surface-alt">
                    {product.images[0] && (
                      <Image src={product.images[0]} alt="" fill sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" className="object-contain p-4" />
                    )}
                  </span>
                  <span className="flex flex-1 flex-col p-5">
                    {product.code && <span className="text-xs font-semibold tracking-wide text-brand-500">{product.code}</span>}
                    <span className="mt-1 font-bold text-ink">{product.name}</span>
                    <span {...en} className="mt-2 flex-1 text-start text-sm text-ink-body">{reason}</span>
                    <span className="mt-4 text-sm font-semibold text-ink group-hover:text-brand-500">{t('viewProduct')} →</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          {(alsoSupplied.length > 0 || nearby.length > 0) && (
            <div className="mt-10 grid gap-8 md:grid-cols-2">
              {alsoSupplied.length > 0 && (
                <div className="min-w-0">
                  <h3 className="text-lg font-bold text-ink">{t('alsoSuppliedTitle', { country: name })}</h3>
                  <ul className="mt-4 flex flex-wrap gap-2">
                    {alsoSupplied.map((c) => (
                      <li key={c.slug}>
                        <Link href={c.href} className="inline-block rounded-full border border-line bg-surface-alt px-4 py-2 text-sm font-medium text-ink hover:border-brand-500 hover:text-brand-500">
                          {categoryNames(`items.${c.slug}.name`)}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {nearby.length > 0 && (
                <div className="min-w-0">
                  <h3 className="text-lg font-bold text-ink">{t('nearbyTitle')}</h3>
                  <ul className="mt-4 flex flex-wrap gap-2">
                    {nearby.map((c) => (
                      <li key={c.slug}>
                        <Link href={`/${c.slug}`} className="inline-flex items-center gap-2 rounded-full border border-line bg-surface-alt px-4 py-2 text-sm font-medium text-ink hover:border-brand-500 hover:text-brand-500">
                          <span className={`fi fi-${c.code.toLowerCase()} rounded-sm`} aria-hidden="true" />
                          {names(`names.${c.code}`)}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Shipping + documents */}
      <section className="bg-surface-alt py-16">
        <div className="mx-auto grid max-w-6xl gap-12 px-6 lg:grid-cols-5">
          <div className="min-w-0 lg:col-span-3">
            <h2 className={h2}>{t('shippingTitle')}</h2>
            <p className="mt-3 text-ink-body">{t('shippingIntro')}</p>
            <div className="mt-6 overflow-x-auto rounded-lg border border-line">
              <table className="w-full min-w-[30rem] divide-y divide-line bg-white">
                <thead className="bg-surface-alt">
                  <tr>
                    <th scope="col" className="px-4 py-3 text-start text-xs font-semibold uppercase tracking-wide text-ink-muted">{t('destination')}</th>
                    <th scope="col" className="px-4 py-3 text-start text-xs font-semibold uppercase tracking-wide text-ink-muted">{t('route')}</th>
                    <th scope="col" className="px-4 py-3 text-start text-xs font-semibold uppercase tracking-wide text-ink-muted">{t('transit')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {content.shipping.routes.map((r) => (
                    <tr key={r.destination}>
                      <th scope="row" dir="auto" className="px-4 py-3 text-start text-sm font-semibold text-ink">{r.destination}</th>
                      <td dir="auto" className="px-4 py-3 text-sm text-ink-body">{r.route}</td>
                      <td dir="auto" className="whitespace-nowrap px-4 py-3 text-sm text-ink-body">{r.transit}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <ul {...en} className="mt-4 space-y-1 text-start text-sm text-ink-body">
              {content.shipping.notes.map((n) => (
                <li key={n}>{n}</li>
              ))}
            </ul>
            <div className="mt-6">
              <PhotoGrid keys={SHIPPING_PHOTOS} cols="grid-cols-2" />
            </div>
          </div>
          <div className="min-w-0 lg:col-span-2">
            <h2 className={h2}>{t('qualityTitle')}</h2>
            <ul className="mt-6 space-y-4">
              <li className="rounded-lg border border-line bg-white p-5">
                <p className="font-bold text-ink">{trust('items.iso.title')}</p>
                <p className="mt-1 text-sm leading-relaxed text-ink-body">{trust('items.iso.text', quality.iso)}</p>
              </li>
              <li className="rounded-lg border border-line bg-white p-5">
                <p className="font-bold text-ink">{trust('items.linde.title')}</p>
                <p className="mt-1 text-sm leading-relaxed text-ink-body">{trust('items.linde.text', quality.linde)}</p>
              </li>
            </ul>
            <h2 className={`mt-10 ${h2}`}>{t('documentsTitle')}</h2>
            <ul {...en} className="mt-6 space-y-3 text-start">
              {content.documents.map((d) => (
                <li key={d} className="flex gap-3 text-sm text-ink-body">
                  <span className="mt-0.5 text-brand-500" aria-hidden="true">✓</span>
                  <span>{d}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* FAQ (optional, content language) */}
      {content.faq && (
        <section className="py-16">
          <div className="mx-auto max-w-4xl px-6">
            <h2 className={h2}>{t('faqTitle')}</h2>
            <div {...en} className="mt-6 divide-y divide-line rounded-lg border border-line bg-white text-start">
              {content.faq.map((f) => (
                <details key={f.q} className="group p-5 [&_summary::-webkit-details-marker]:hidden">
                  <summary className="flex cursor-pointer items-start justify-between gap-4 font-semibold text-ink">
                    {f.q}
                    <span className="mt-0.5 shrink-0 text-brand-500 transition-transform group-open:rotate-45" aria-hidden="true">+</span>
                  </summary>
                  <p className="mt-3 leading-relaxed text-ink-body">{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* RFQ CTA */}
      <section className="py-16">
        <div className="mx-auto max-w-6xl px-6">
          <div className="rounded-lg border border-line border-s-4 border-s-brand-500 bg-white px-8 py-12 sm:px-12">
            <h2 className={h2}>{t('rfqTitle', { country: name })}</h2>
            <p className="mt-3 max-w-2xl text-ink-body">{t('rfqText')}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href={rfqHref} className={btnPrimary}>
                {t('rfqButton')}
              </Link>
              <WhatsAppLink>{common('whatsapp')}</WhatsAppLink>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
