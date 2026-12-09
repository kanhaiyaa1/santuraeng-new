import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { buildAlternates, siteUrl } from '@/lib/seo';
import { SITE } from '@/lib/site';
import { btnPrimary } from '@/lib/ui';
import { ALLOYS, CALC_TYPES, LB_PER_IN3_PER_G_CM3, typeMsgKey } from '@/lib/anchor-data';
import AnchorWeightCalculator from '@/components/tools/AnchorWeightCalculator';
import WhatsAppLink from '@/components/WhatsAppLink';

// Tool page (Phase 2). Calculator logic ported from the old site's weight calculator
// (reference/refractory-anchor-weight-calculator.html): cross-section × (arm × arms + weld leg) × density.

type Props = { params: { locale: string } };

const PATH = '/tools/anchor-weight-calculator';

const RELATED = [
  { key: 'alloy', href: '/guides/alloy-comparison' },
  { key: 'selection', href: '/guides/anchor-selection' },
  { key: 'anchors', href: '/refractory-anchors' },
  { key: 'fibres', href: '/products/steel-fibres' },
  { key: 'rfq', href: '/rfq' }
] as const;

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: 'weightCalcPage' });
  const alternates = buildAlternates(PATH, locale);
  return {
    title: { absolute: t('metaTitle') },
    description: t('metaDescription'),
    alternates,
    openGraph: { title: t('metaTitle'), description: t('metaDescription'), url: alternates.canonical, locale, type: 'website' }
  };
}

export default async function AnchorWeightCalculatorPage({ params: { locale } }: Props) {
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'weightCalcPage' });
  const common = await getTranslations({ locale, namespace: 'common' });
  const nav = await getTranslations({ locale, namespace: 'nav' });
  const productPage = await getTranslations({ locale, namespace: 'productPage' });

  const faq = t.raw('faq') as { q: string; a: string }[];
  const pageUrl = buildAlternates(PATH, locale).canonical;
  const num = (n: number, d: number) => new Intl.NumberFormat(locale, { minimumFractionDigits: d, maximumFractionDigits: d }).format(n);
  const productTypes = CALC_TYPES.filter((c) => c.slug);

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: t('h1'),
      description: t('metaDescription'),
      url: pageUrl,
      inLanguage: locale,
      applicationCategory: 'EngineeringApplication',
      operatingSystem: 'Web browser',
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
      provider: { '@type': 'Organization', name: SITE.legalName, url: siteUrl }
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
        { '@type': 'ListItem', position: 2, name: nav('refractoryAnchors'), item: buildAlternates('/refractory-anchors', locale).canonical },
        { '@type': 'ListItem', position: 3, name: t('breadcrumb'), item: pageUrl }
      ]
    }
  ];

  const h2 = 'text-2xl font-bold tracking-tight text-ink sm:text-3xl';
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
            <li><Link href="/refractory-anchors" className="hover:text-brand-500">{nav('refractoryAnchors')}</Link></li>
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="font-medium text-ink">{t('breadcrumb')}</li>
          </ol>
        </nav>
      </div>

      {/* Hero */}
      <section className="border-b border-line bg-surface-alt">
        <div className="mx-auto max-w-6xl px-6 py-14 sm:py-16">
          <p className="text-sm font-semibold uppercase tracking-wider text-brand-500">{t('eyebrow')}</p>
          <h1 className="mt-4 border-s-4 border-brand-500 ps-5 text-3xl font-bold tracking-tight text-ink sm:text-5xl">{t('h1')}</h1>
          <p className="mt-6 max-w-4xl text-lg leading-relaxed text-ink-body">{t('subheading')}</p>
        </div>
      </section>

      {/* Calculator */}
      <section className="mx-auto max-w-6xl px-6 py-12">
        <noscript>
          <p className="mb-4 rounded-lg border border-brand-500/30 bg-brand-50 p-4 text-sm text-ink">{t('noscript')}</p>
        </noscript>
        <AnchorWeightCalculator />
      </section>

      {/* Density reference */}
      <section className="bg-surface-alt py-16">
        <div className="mx-auto max-w-6xl px-6">
          <h2 className={h2}>{t('densityTitle')}</h2>
          <p className="mt-4 max-w-4xl leading-relaxed text-ink-body">{t('densityIntro')}</p>
          <div className="mt-6 overflow-x-auto rounded-lg border border-line">
            <table className="w-full min-w-[48rem] divide-y divide-line bg-white">
              <thead className="bg-surface-alt">
                <tr>
                  <th scope="col" className={th}>{t('densityCols.grade')}</th>
                  <th scope="col" className={th}>{t('densityCols.uns')}</th>
                  <th scope="col" className={th.replace('text-start', 'text-end')}>{t('densityCols.gcm3')}</th>
                  <th scope="col" className={th.replace('text-start', 'text-end')}>{t('densityCols.kgm3')}</th>
                  <th scope="col" className={th.replace('text-start', 'text-end')}>{t('densityCols.lbin3')}</th>
                  <th scope="col" className={th}>{t('densityCols.maxTemp')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {ALLOYS.map((a) => (
                  <tr key={a.key}>
                    <th scope="row" className="whitespace-nowrap px-4 py-3 text-start align-top text-sm font-semibold text-ink">
                      <span dir="ltr">{a.key === 'cs' ? t('calc.carbonSteel') : a.label}</span>
                      {a.onRequest ? <span className="ms-2 rounded bg-surface-alt px-1.5 py-0.5 text-xs font-medium text-ink-muted">{t('calc.onRequest')}</span> : null}
                    </th>
                    <td dir="ltr" className={`${td} whitespace-nowrap text-start`}>{a.uns ?? '—'}</td>
                    <td className={`${td} text-end tabular-nums`}>{num(a.density, 2)}</td>
                    <td className={`${td} text-end tabular-nums`}>{num(a.density * 1000, 0)}</td>
                    <td className={`${td} text-end tabular-nums`}>{num(a.density * LB_PER_IN3_PER_G_CM3, 3)}</td>
                    <td dir="ltr" className={`${td} whitespace-nowrap text-start`}>
                      {a.maxC ? `${num(a.maxC, 0)} °C (${num(a.maxF ?? 0, 0)} °F)` : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-4 max-w-4xl text-sm leading-relaxed text-ink-muted">{t('densityNote')}</p>
          <Link href="/guides/alloy-comparison" className={`mt-4 ${textLink}`}>{t('related.alloy')} →</Link>
        </div>
      </section>

      {/* Method */}
      <section className="mx-auto max-w-4xl px-6 py-16">
        <h2 className={h2}>{t('methodTitle')}</h2>
        <p className="mt-4 leading-relaxed text-ink-body">{t('methodIntro')}</p>
        {(['Wire', 'Flat', 'Stud'] as const).map((k) => (
          <div key={k} className="mt-6">
            <h3 className="text-lg font-bold text-ink">{t(`method${k}Title`)}</h3>
            <p className="mt-2 leading-relaxed text-ink-body">{t(`method${k}Text`)}</p>
          </div>
        ))}
        <p className="mt-6 rounded-lg border border-line bg-surface-alt p-4 text-sm leading-relaxed text-ink-body">{t('methodExample')}</p>
      </section>

      {/* Anchor types */}
      <section className="bg-surface-alt py-16">
        <div className="mx-auto max-w-6xl px-6">
          <h2 className={h2}>{t('typesTitle')}</h2>
          <p className="mt-4 max-w-4xl leading-relaxed text-ink-body">{t('typesIntro')}</p>
          <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {productTypes.map((c) => (
              <li key={c.key}>
                <Link href={`/products/${c.slug}`} className="flex h-full flex-col rounded-lg border border-line bg-white p-5 transition hover:border-brand-500">
                  <span className="text-xs font-semibold text-brand-500" dir="ltr">{c.code}</span>
                  <span className="mt-1 font-bold text-ink">{t(`types.${typeMsgKey(c.key)}`)}</span>
                  <span className="mt-2 text-sm leading-relaxed text-ink-body">{t(`typeUse.${typeMsgKey(c.key)}`)}</span>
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
          <h2 className="mt-12 text-xl font-bold text-ink">{t('relatedTitle')}</h2>
          <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2">
            {RELATED.map((r) => (
              <Link key={r.key} href={r.href} className={textLink}>{t(`related.${r.key}`)} →</Link>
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
              <Link href="/rfq" className={btnPrimary}>{t('ctaRfq')}</Link>
              <WhatsAppLink>{common('whatsapp')}</WhatsAppLink>
            </div>
            <Link href="/contact" className={`mt-5 ${textLink}`}>{t('ctaContact')} →</Link>
          </div>
        </div>
      </section>
    </main>
  );
}
