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
// Technical basis: published refractory anchoring guidance; temperatures are approximate, alloy limits are anchor-tip
// temperatures. Silicon carbide tile systems and Inconel 625 overlay are named as context: Santura supplies tile
// supports (shear connectors) to the tile supplier's drawing, not tiles or overlay.
// Market table: CEWEP, Waste-to-Energy in Europe in 2023 (hazardous waste incinerators excluded).

type Props = { params: { locale: string } };
type Row = { component: string; temp: string; lining: string; anchors: string };
type Unit = { name: string; intro: string; rows: Row[]; notes: string[] };

const PATH = '/industries/waste-to-energy';

const SELECTION = [
  { key: 'shear', products: ['sepl-16-shear-connectors'], alloys: '304 · 310' },
  { key: 'strip', products: ['sepl-18-strip-corrugated-anchors'], alloys: '304 · 310' },
  { key: 'v', products: ['sepl-07-v-anchors'], alloys: '310 · 253MA' },
  { key: 'corrugatedV', products: ['sepl-13-corrugated-v-round-anchors'], alloys: '310 · 253MA' },
  { key: 'y', products: ['sepl-10-y-anchors-flat', 'sepl-06-split-y-anchors'], alloys: '310 · 253MA' },
  { key: 'h', products: ['sepl-09-corrugated-h-anchors'], alloys: '310' },
  { key: 'fibre', products: ['sepl-24-fiber-stud-anchors', 'sepl-25-threaded-studs', 'sepl-26-ceramic-ferrule-washers'], alloys: '304 · 310' }
] as const;

// Approximate maximum anchor-tip temperatures in continuous service (published anchoring guidance).
const ALLOYS = [
  { key: '304', grade: 'AISI 304', temp: '≈ 816 °C' },
  { key: '309', grade: 'AISI 309', temp: '≈ 871 °C' },
  { key: '310', grade: 'AISI 310', temp: '≈ 927 °C' },
  { key: '253MA', grade: '253MA', temp: '≈ 1,150 °C' },
  { key: '601', grade: 'Inconel 601', temp: '≈ 1,093 °C' }
] as const;

const ACCESSORIES = [
  { key: 'fibres', href: '/products/steel-fibres' },
  { key: 'doors', href: '/products/observation-peep-doors' },
  { key: 'gaskets', href: '/products/ceramic-gaskets' },
  { key: 'pmi', href: '/services/pmi-testing' }
] as const;

// CEWEP, Waste-to-Energy in Europe in 2023: plants and million tonnes of residual waste thermally treated.
// Countries without a name in the countries namespace (Denmark, Switzerland) and Spain (figure includes Andorra) are left out.
const MARKET = [
  { code: 'DE', plants: 92, mt: 25.75 },
  { code: 'GB', plants: 60, mt: 16.12 },
  { code: 'FR', plants: 116, mt: 14.0 },
  { code: 'NL', plants: 12, mt: 7.39 },
  { code: 'SE', plants: 37, mt: 6.8 },
  { code: 'IT', plants: 36, mt: 6.23 },
  { code: 'BE', plants: 17, mt: 3.45 },
  { code: 'AT', plants: 12, mt: 2.7 },
  { code: 'FI', plants: 10, mt: 1.54 },
  { code: 'NO', plants: 15, mt: 1.51 },
  { code: 'PL', plants: 8, mt: 1.16 },
  { code: 'CZ', plants: 4, mt: 0.86 }
] as const;

// Country pages for the main WtE markets.
const WTE_COUNTRIES = ['united-kingdom', 'france', 'netherlands', 'germany', 'belgium', 'sweden', 'norway', 'finland', 'czechia', 'uae'] as const;

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: 'wtePage' });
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
      images: [{ url: '/images/home/industries/power-transmission-lines-industry.jpg' }]
    }
  };
}

export default async function WasteToEnergyIndustryPage({ params: { locale } }: Props) {
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'wtePage' });
  const common = await getTranslations({ locale, namespace: 'common' });
  const nav = await getTranslations({ locale, namespace: 'nav' });
  const selectionGuide = await getTranslations({ locale, namespace: 'selectionGuidePage' });
  const productPage = await getTranslations({ locale, namespace: 'productPage' });
  const countryNames = await getTranslations({ locale, namespace: 'countries' });
  const industries = await getTranslations({ locale, namespace: 'industries' });

  const units = t.raw('units') as Unit[];
  const faq = t.raw('faq') as { q: string; a: string }[];
  const whyUs = t.raw('whyUs') as { title: string; text: string }[];
  const corrosion = t.raw('corrosion') as { title: string; text: string }[];
  const protect = t.raw('protect') as { system: string; where: string; how: string; anchoring: string; supply: string }[];
  const num = new Intl.NumberFormat(locale, { maximumFractionDigits: 2 });
  const pageUrl = buildAlternates(PATH, locale).canonical;
  const rfqHref = '/rfq';
  const countries = sortCountries(industryCountryList('wte', WTE_COUNTRIES), (c) => countryNames(`names.${c.code}`), locale);

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: t('h1'),
      description: t('metaDescription'),
      url: pageUrl,
      inLanguage: locale,
      about: { '@type': 'Thing', name: 'Refractory anchors for waste-to-energy plants' },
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
              src="/images/home/industries/power-transmission-lines-industry.jpg"
              alt={industries('items.power.imageAlt')}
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

      {/* Corrosion */}
      <section className="mx-auto max-w-6xl px-6 pb-16">
        <div className="rounded-lg border border-brand-500/30 bg-brand-50 p-6">
          <h2 className="text-xl font-bold text-ink">{t('corrosionTitle')}</h2>
          <ul className="mt-4 grid gap-4 md:grid-cols-3">
            {corrosion.map((n) => (
              <li key={n.title} className="text-sm leading-relaxed text-ink-body">
                <span className="block font-semibold text-ink">{n.title}</span>
                {n.text}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Tube-wall protection systems */}
      <section className="mx-auto max-w-6xl px-6 pb-16">
        <h2 className={h2}>{t('protectTitle')}</h2>
        <p className="mt-4 max-w-4xl leading-relaxed text-ink-body">{t('protectIntro')}</p>
        <div className="mt-6 overflow-x-auto rounded-lg border border-line">
          <table className="w-full min-w-[56rem] divide-y divide-line bg-white">
            <thead className="bg-surface-alt">
              <tr>
                <th scope="col" className={th}>{t('protectCols.system')}</th>
                <th scope="col" className={th}>{t('protectCols.where')}</th>
                <th scope="col" className={th}>{t('protectCols.how')}</th>
                <th scope="col" className={th}>{t('protectCols.anchoring')}</th>
                <th scope="col" className={th}>{t('protectCols.supply')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {protect.map((r) => (
                <tr key={r.system}>
                  <th scope="row" className="w-[16%] px-4 py-3 text-start align-top text-sm font-semibold text-ink">{r.system}</th>
                  <td className={`${td} w-[18%]`}>{r.where}</td>
                  <td className={`${td} w-[24%]`}>{r.how}</td>
                  <td className={`${td} w-[18%]`}>{r.anchoring}</td>
                  <td className={td}>{r.supply}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Process units */}
      <section className="bg-surface-alt py-16">
        <div className="mx-auto max-w-6xl px-6">
          <h2 className={h2}>{t('unitsTitle')}</h2>
          <p className="mt-4 max-w-4xl leading-relaxed text-ink-body">{t('unitsIntro')}</p>
          <ol className="mt-8 space-y-8">
            {units.map((u, i) => (
              <li key={u.name} className={`${card} min-w-0`}>
                <h3 className="flex items-start gap-3 text-xl font-bold text-ink">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-500 text-sm font-bold text-white">{i + 1}</span>
                  <span className="min-w-0">{u.name}</span>
                </h3>
                <p className="mt-3 max-w-4xl leading-relaxed text-ink-body">{u.intro}</p>
                <div className="mt-5 overflow-x-auto rounded-lg border border-line">
                  <table className="w-full min-w-[48rem] divide-y divide-line bg-white">
                    <thead className="bg-surface-alt">
                      <tr>
                        <th scope="col" className={th}>{t('cols.component')}</th>
                        <th scope="col" className={th}>{t('cols.temp')}</th>
                        <th scope="col" className={th}>{t('cols.lining')}</th>
                        <th scope="col" className={th}>{t('cols.anchors')}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-line">
                      {u.rows.map((r) => (
                        <tr key={r.component}>
                          <th scope="row" className="w-[18%] px-4 py-3 text-start align-top text-sm font-semibold text-ink">{r.component}</th>
                          <td className={`${td} w-[22%]`}>{r.temp}</td>
                          <td className={`${td} w-[25%]`}>{r.lining}</td>
                          <td className={td}>{r.anchors}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <ul className="mt-4 space-y-2">
                  {u.notes.map((n) => (
                    <li key={n} className="flex gap-3 text-sm leading-relaxed text-ink-body">
                      <span className="text-brand-500" aria-hidden="true">•</span>
                      <span>{n}</span>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Anchor selection */}
      <section className="mx-auto max-w-6xl px-6 py-16">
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
      </section>

      {/* Alloys */}
      <section className="bg-surface-alt py-16">
        <div className="mx-auto max-w-6xl px-6">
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
        </div>
      </section>

      {/* European market */}
      <section className="mx-auto max-w-6xl px-6 py-16">
        <h2 className={h2}>{t('marketTitle')}</h2>
        <p className="mt-4 max-w-4xl leading-relaxed text-ink-body">{t('marketIntro')}</p>
        <div className="mt-6 max-w-2xl overflow-x-auto rounded-lg border border-line">
          <table className="w-full min-w-[28rem] divide-y divide-line bg-white">
            <thead className="bg-surface-alt">
              <tr>
                <th scope="col" className={th}>{t('marketCols.country')}</th>
                <th scope="col" className={th.replace('text-start', 'text-end')}>{t('marketCols.plants')}</th>
                <th scope="col" className={th.replace('text-start', 'text-end')}>{t('marketCols.tonnes')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {MARKET.map((m) => (
                <tr key={m.code}>
                  <th scope="row" className="px-4 py-3 text-start align-top text-sm font-semibold text-ink">
                    <span className={`fi fi-${m.code.toLowerCase()} me-2 rounded-sm`} aria-hidden="true" />
                    {countryNames(`names.${m.code}`)}
                  </th>
                  <td className={`${td} text-end tabular-nums`}>{num.format(m.plants)}</td>
                  <td className={`${td} text-end tabular-nums`}>{num.format(m.mt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-4 max-w-4xl text-sm leading-relaxed text-ink-muted">{t('marketNote')}</p>
      </section>

      {/* Related products */}
      <section className="bg-surface-alt py-16">
        <div className="mx-auto max-w-6xl px-6">
          <h2 className={h2}>{t('accessoriesTitle')}</h2>
          <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {ACCESSORIES.map((a) => (
              <li key={a.key}>
                <Link href={a.href} className="flex h-full items-center justify-between gap-3 rounded-lg border border-line bg-white px-4 py-3 text-sm font-semibold text-ink transition hover:border-brand-500 hover:text-brand-500">
                  <span>{t(`accessories.${a.key}`)}</span>
                  <span aria-hidden="true" className="text-brand-500">→</span>
                </Link>
              </li>
            ))}
          </ul>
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
          <Link href="/industries/cement" className={textLink}>{t('relatedCement')} →</Link>
          <Link href="/industries/oil-gas" className={textLink}>{t('relatedOilGas')} →</Link>
          <Link href="/industries/steel" className={textLink}>{t('relatedSteel')} →</Link>
          <Link href="/industries/power" className={textLink}>{t('relatedPower')} →</Link>
          <Link href="/quality" className={textLink}>{nav('quality')} →</Link>
          <Link href="/about" className={textLink}>{nav('about')} →</Link>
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
