import type { Metadata } from 'next';
import Image from 'next/image';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { buildAlternates, siteUrl } from '@/lib/seo';
import { SITE } from '@/lib/site';
import { btnPrimary } from '@/lib/ui';
import { getLocalizedProduct } from '@/content/product-i18n';
import { industryCountryList, sortCountries } from '@/lib/countryLinks';
import WhatsAppLink from '@/components/WhatsAppLink';

// Industry page (Phase 2, section D). Serves every country, so hreflang is plain language codes.
// Technical basis: published refractory anchoring guidance; temperatures are approximate and zone-dependent,
// alloy limits are anchor-tip temperatures. No Santura project figures beyond the client-confirmed CEMEX supplies.

type Props = { params: { locale: string } };
type Zone = { name: string; temp: string; lining: string; stress: string; anchor: string; alloy: string; notes: string };
type KilnRow = { zone: string; temp: string; lining: string; anchors: string };

const PATH = '/industries/cement';

// Anchor selection rows: language-neutral product slugs and alloys; texts come from messages.
const SELECTION = [
  { key: 'v', products: ['sepl-07-v-anchors'], alloys: '304 · 310' },
  { key: 'corrugatedV', products: ['sepl-13-corrugated-v-round-anchors'], alloys: '310' },
  { key: 'flatY', products: ['sepl-10-y-anchors-flat'], alloys: '304 · 310' },
  { key: 'splitY', products: ['sepl-06-split-y-anchors'], alloys: '304 · 310' },
  { key: 'h', products: ['sepl-09-corrugated-h-anchors'], alloys: '310' },
  { key: 'bullhorn', products: ['sepl-08-corrugated-bullhorn-anchors'], alloys: '310' },
  { key: 'brick', products: ['sepl-02-brick-supports-consoles', 'sepl-03-brick-claws', 'sepl-01-brick-staples'], alloys: '310' }
] as const;

// Approximate maximum anchor-tip temperatures in continuous service (published anchoring guidance).
const ALLOYS = [
  { key: '304', grade: 'AISI 304', temp: '≈ 816 °C' },
  { key: '309', grade: 'AISI 309', temp: '≈ 871 °C' },
  { key: '310', grade: 'AISI 310', temp: '≈ 927 °C' },
  { key: '253MA', grade: '253MA', temp: '≈ 1,150 °C' },
  { key: '601', grade: 'Inconel 601', temp: '≈ 1,093 °C' }
] as const;

// Country pages whose content covers cement producers.
const CEMENT_COUNTRIES = ['austria', 'czechia', 'germany', 'spain', 'turkiye', 'brazil', 'mexico', 'sweden', 'norway', 'finland'] as const;

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: 'cementPage' });
  const alternates = buildAlternates(PATH, locale);
  return {
    title: { absolute: t('metaTitle') },
    description: t('metaDescription'),
    alternates,
    openGraph: {
      title: t('metaTitle'),
      description: t('metaDescription'),
      url: alternates.canonical,
      locale,
      type: 'website',
      images: [{ url: '/images/home/industries/cement-industry-raw-meal-powder.jpg' }]
    }
  };
}

export default async function CementIndustryPage({ params: { locale } }: Props) {
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'cementPage' });
  const common = await getTranslations({ locale, namespace: 'common' });
  const nav = await getTranslations({ locale, namespace: 'nav' });
  const selectionGuide = await getTranslations({ locale, namespace: 'selectionGuidePage' });
  const productPage = await getTranslations({ locale, namespace: 'productPage' });
  const countryNames = await getTranslations({ locale, namespace: 'countries' });
  const industries = await getTranslations({ locale, namespace: 'industries' });
  const oilGas = await getTranslations({ locale, namespace: 'oilGasPage' });
  const steel = await getTranslations({ locale, namespace: 'steelPage' });
  const power = await getTranslations({ locale, namespace: 'powerPage' });
  const wte = await getTranslations({ locale, namespace: 'wtePage' });

  const zones = t.raw('zones') as Zone[];
  const kiln = t.raw('kiln') as KilnRow[];
  const faq = t.raw('faq') as { q: string; a: string }[];
  const whyUs = t.raw('whyUs') as { title: string; text: string }[];
  const pageUrl = buildAlternates(PATH, locale).canonical;
  const rfqHref = '/rfq';
  const countries = sortCountries(industryCountryList('cement', CEMENT_COUNTRIES), (c) => countryNames(`names.${c.code}`), locale);

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: t('h1'),
      description: t('metaDescription'),
      url: pageUrl,
      inLanguage: locale,
      about: { '@type': 'Thing', name: 'Refractory anchors for cement and lime manufacturing' },
      publisher: { '@type': 'Organization', name: SITE.legalName, url: siteUrl }
    },
    {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: SITE.legalName,
      url: siteUrl,
      logo: `${siteUrl}/images/santura-engineering-logo.jpg`,
      foundingDate: String(SITE.foundingYear),
      email: SITE.generalEmail,
      telephone: SITE.phone.tel,
      areaServed: 'Worldwide',
      address: { '@type': 'PostalAddress', addressLocality: SITE.headOffice.locality, addressCountry: SITE.headOffice.country }
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } }))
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
  const card = 'rounded-lg border border-line bg-white p-6';
  const th = 'px-4 py-3 text-start text-xs font-semibold uppercase tracking-wide text-ink-muted';
  const td = 'px-4 py-3 align-top text-sm leading-relaxed text-ink-body';
  const textLink = 'inline-block text-sm font-semibold text-brand-500 hover:text-brand-600';
  const fields = ['temp', 'lining', 'stress', 'anchor', 'alloy'] as const;

  return (
    <main className="bg-white">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <div className="border-b border-line bg-white">
        <nav aria-label={productPage('breadcrumb')} className="mx-auto max-w-6xl px-6 py-3 text-sm text-ink-muted">
          <ol className="flex flex-wrap items-center gap-2">
            <li><Link href="/" className="hover:text-brand-500">{nav('home')}</Link></li>
            <li aria-hidden="true">/</li>
            <li><Link href={{ pathname: '/', hash: 'industries' }} className="hover:text-brand-500">{industries('eyebrow')}</Link></li>
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="font-medium text-ink">{t('breadcrumb')}</li>
          </ol>
        </nav>
      </div>

      {/* Hero */}
      <section className="border-b border-line bg-surface-alt">
        <div className="mx-auto grid max-w-6xl gap-10 px-6 py-16 sm:py-20 lg:grid-cols-5 lg:items-center">
          <div className="min-w-0 lg:col-span-3">
            <p className="text-sm font-semibold uppercase tracking-wider text-brand-500">{t('eyebrow')}</p>
            <h1 className="mt-4 border-s-4 border-brand-500 ps-5 text-3xl font-bold tracking-tight text-ink sm:text-5xl">{t('h1')}</h1>
            <p className="mt-6 text-lg leading-relaxed text-ink-body">{t('subheading')}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href={rfqHref} className={btnPrimary}>{t('ctaHero')}</Link>
              <WhatsAppLink>{common('whatsapp')}</WhatsAppLink>
            </div>
          </div>
          <div className="relative aspect-[4/3] min-w-0 overflow-hidden rounded-lg border border-line bg-white lg:col-span-2">
            <Image
              src="/images/home/industries/cement-industry-raw-meal-powder.jpg"
              alt={industries('items.cement.imageAlt')}
              fill
              priority
              sizes="(min-width: 1024px) 40vw, 100vw"
              className="object-cover"
            />
          </div>
        </div>
      </section>

      {/* Why anchors */}
      <section className="mx-auto max-w-4xl px-6 py-16">
        <h2 className={h2}>{t('whyTitle')}</h2>
        <div className="mt-6 space-y-4 leading-relaxed text-ink-body">
          {(t.raw('why') as string[]).map((p) => <p key={p}>{p}</p>)}
        </div>
      </section>

      {/* Equipment zones */}
      <section className="bg-surface-alt py-16">
        <div className="mx-auto max-w-6xl px-6">
          <h2 className={h2}>{t('zonesTitle')}</h2>
          <p className="mt-4 max-w-4xl leading-relaxed text-ink-body">{t('zonesIntro')}</p>
          <ol className="mt-8 grid gap-5 lg:grid-cols-2">
            {zones.map((z, i) => (
              <li key={z.name} className={`${card} min-w-0`}>
                <h3 className="flex items-start gap-3 text-lg font-bold text-ink">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-500 text-sm font-bold text-white">{i + 1}</span>
                  <span className="min-w-0">{z.name}</span>
                </h3>
                <dl className="mt-4 divide-y divide-line text-sm">
                  {fields.map((f) => (
                    <div key={f} className="grid gap-1 py-2 sm:grid-cols-3 sm:gap-4">
                      <dt className="font-semibold text-ink">{t(`labels.${f}`)}</dt>
                      <dd className="leading-relaxed text-ink-body sm:col-span-2">{z[f]}</dd>
                    </div>
                  ))}
                </dl>
                <p className="mt-3 rounded-md bg-surface-alt p-3 text-sm leading-relaxed text-ink-body">{z.notes}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Rotary kiln */}
      <section className="mx-auto max-w-6xl px-6 py-16">
        <h2 className={h2}>{t('kilnTitle')}</h2>
        <p className="mt-4 max-w-4xl leading-relaxed text-ink-body">{t('kilnIntro')}</p>
        <div className="mt-6 overflow-x-auto rounded-lg border border-line">
          <table className="w-full min-w-[40rem] divide-y divide-line bg-white">
            <thead className="bg-surface-alt">
              <tr>
                <th scope="col" className={th}>{t('kilnCols.zone')}</th>
                <th scope="col" className={th}>{t('kilnCols.temp')}</th>
                <th scope="col" className={th}>{t('kilnCols.lining')}</th>
                <th scope="col" className={th}>{t('kilnCols.anchors')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {kiln.map((r, i) => (
                <tr key={r.zone} className={i === 2 ? 'bg-brand-50' : undefined}>
                  <th scope="row" className="px-4 py-3 text-start align-top text-sm font-semibold text-ink">{r.zone}</th>
                  <td className={td}>{r.temp}</td>
                  <td className={td}>{r.lining}</td>
                  <td className={td}>{r.anchors}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-6 rounded-lg border border-brand-500/30 bg-brand-50 p-5 text-sm leading-relaxed text-ink-body">{t('kilnNote')}</div>
      </section>

      {/* Anchor selection */}
      <section className="bg-surface-alt py-16">
        <div className="mx-auto max-w-6xl px-6">
          <h2 className={h2}>{t('selectionTitle')}</h2>
          <div className="mt-6 overflow-x-auto rounded-lg border border-line">
            <table className="w-full min-w-[56rem] divide-y divide-line bg-white">
              <thead className="bg-surface-alt">
                <tr>
                  <th scope="col" className={th}>{t('selectionCols.type')}</th>
                  <th scope="col" className={th}>{t('selectionCols.product')}</th>
                  <th scope="col" className={th}>{t('selectionCols.bestFor')}</th>
                  <th scope="col" className={th}>{t('selectionCols.alloys')}</th>
                  <th scope="col" className={th}>{t('selectionCols.advantage')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {SELECTION.map((s) => (
                  <tr key={s.key}>
                    <th scope="row" className="px-4 py-3 text-start align-top text-sm font-semibold text-ink">{t(`selection.${s.key}.type`)}</th>
                    <td className={td}>
                      <ul className="space-y-1">
                        {s.products.map((slug) => {
                          const p = getLocalizedProduct(slug, locale);
                          return p ? (
                            <li key={slug}>
                              <Link href={`/products/${slug}`} className="font-semibold text-brand-500 hover:text-brand-600">
                                <span dir="ltr">{p.code}</span> {p.name}
                              </Link>
                            </li>
                          ) : null;
                        })}
                      </ul>
                    </td>
                    <td className={td}>{t(`selection.${s.key}.bestFor`)}</td>
                    <td dir="ltr" className={`${td} whitespace-nowrap text-start`}>{s.alloys}</td>
                    <td className={td}>{t(`selection.${s.key}.advantage`)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Alloys */}
      <section className="mx-auto max-w-6xl px-6 py-16">
        <h2 className={h2}>{t('alloyTitle')}</h2>
        <div className="mt-6 overflow-x-auto rounded-lg border border-line">
          <table className="w-full min-w-[36rem] divide-y divide-line bg-white">
            <thead className="bg-surface-alt">
              <tr>
                <th scope="col" className={th}>{t('alloyCols.grade')}</th>
                <th scope="col" className={th}>{t('alloyCols.temp')}</th>
                <th scope="col" className={th}>{t('alloyCols.use')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {ALLOYS.map((a) => (
                <tr key={a.key} className={a.key === '310' ? 'bg-brand-50' : undefined}>
                  <th scope="row" dir="ltr" className="whitespace-nowrap px-4 py-3 text-start align-top text-sm font-semibold text-ink">{a.grade}</th>
                  <td dir="ltr" className={`${td} whitespace-nowrap text-start`}>{a.temp}</td>
                  <td className={td}>{t(`alloyUse.${a.key}`)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-4 max-w-4xl text-sm leading-relaxed text-ink-muted">{t('alloyNote')}</p>
        <Link href="/guides/alloy-comparison" className={`mt-3 ${textLink}`}>{selectionGuide('alloyLink')} →</Link>
      </section>

      {/* Lime */}
      <section className="bg-surface-alt py-16">
        <div className="mx-auto max-w-4xl px-6">
          <h2 className={h2}>{t('limeTitle')}</h2>
          <div className="mt-6 space-y-4 leading-relaxed text-ink-body">
            {(t.raw('lime') as string[]).map((p) => <p key={p}>{p}</p>)}
          </div>
        </div>
      </section>

      {/* Why Santura */}
      <section className="mx-auto max-w-6xl px-6 py-16">
        <h2 className={h2}>{t('whyUsTitle')}</h2>
        <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {whyUs.map((w) => (
            <li key={w.title} className="rounded-lg border border-line border-s-2 border-s-brand-500 bg-white p-6">
              <h3 className="font-bold text-ink">{w.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-body">{w.text}</p>
            </li>
          ))}
        </ul>
        <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2">
          <Link href="/refractory-anchors" className={textLink}>{t('allAnchors')} →</Link>
          <Link href="/products/sepl-27-melt-extract-needles" className={textLink}>{t('steelFibres')} →</Link>
          <Link href="/industries/oil-gas" className={textLink}>{oilGas('navLabel')} →</Link>
          <Link href="/industries/steel" className={textLink}>{steel('navLabel')} →</Link>
          <Link href="/industries/power" className={textLink}>{power('navLabel')} →</Link>
          <Link href="/industries/waste-to-energy" className={textLink}>{wte('navLabel')} →</Link>
          <Link href="/about" className={textLink}>{nav('about')} →</Link>
          <Link href="/quality" className={textLink}>{nav('quality')} →</Link>
        </div>
      </section>

      {/* Country pages */}
      <section className="bg-surface-alt py-16">
        <div className="mx-auto max-w-6xl px-6">
          <h2 className={h2}>{t('countriesTitle')}</h2>
          <p className="mt-4 max-w-4xl leading-relaxed text-ink-body">{t('countriesText')}</p>
          <ul className="mt-6 flex flex-wrap gap-3">
            {countries.map((c) => (
              <li key={c.slug}>
                <Link
                  href={`/${c.slug}`}
                  className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-4 py-2 text-sm font-medium text-ink transition hover:border-brand-500 hover:text-brand-500"
                >
                  <span className={`fi fi-${c.code.toLowerCase()} rounded-sm`} aria-hidden="true" />
                  {countryNames(`names.${c.code}`)}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-16">
        <div className="mx-auto max-w-4xl px-6">
          <h2 className={h2}>{t('faqTitle')}</h2>
          <div className="mt-6 divide-y divide-line rounded-lg border border-line bg-white">
            {faq.map((f) => (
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

      {/* CTA */}
      <section className="bg-surface-alt py-16">
        <div className="mx-auto max-w-6xl px-6">
          <div className="rounded-lg border border-line border-s-4 border-s-brand-500 bg-white px-8 py-12 sm:px-12">
            <h2 className={h2}>{t('ctaTitle')}</h2>
            <p className="mt-3 max-w-2xl text-ink-body">{t('ctaText')}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href={rfqHref} className={btnPrimary}>{t('ctaRfq')}</Link>
              <WhatsAppLink>{common('whatsapp')}</WhatsAppLink>
            </div>
            <Link href="/contact" className={`mt-5 ${textLink}`}>{t('ctaContact')} →</Link>
          </div>
        </div>
      </section>
    </main>
  );
}
