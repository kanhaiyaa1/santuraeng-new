import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { buildAlternates, siteUrl } from '@/lib/seo';
import { SITE } from '@/lib/site';
import { btnPrimary } from '@/lib/ui';
import { COMPARE } from '@/lib/anchor-data';
import AlloyComparisonTable from '@/components/guides/AlloyComparisonTable';
import WhatsAppLink from '@/components/WhatsAppLink';

// Guide page (Phase 2). Compositions: ASTM A240 and producer datasheets. Temperatures: see lib/anchor-data.ts.

type Props = { params: { locale: string } };

const PATH = '/guides/alloy-comparison';

const INDUSTRIES = {
  cement: { href: '/industries/cement', ns: 'cementPage' },
  oilGas: { href: '/industries/oil-gas', ns: 'oilGasPage' },
  steel: { href: '/industries/steel', ns: 'steelPage' },
  power: { href: '/industries/power', ns: 'powerPage' },
  wte: { href: '/industries/waste-to-energy', ns: 'wtePage' }
} as const;
type IndustryKey = keyof typeof INDUSTRIES;

const PROFILE_INDUSTRIES: Record<string, IndustryKey[]> = {
  ss304: ['cement', 'power', 'oilGas'],
  ss304l: ['oilGas', 'power'],
  ss310s: ['cement', 'steel', 'wte'],
  ss316: ['oilGas', 'wte'],
  ss321: ['oilGas', 'power'],
  ss347: ['power', 'oilGas'],
  incoloy800: ['oilGas'],
  inconel601: ['cement', 'steel', 'wte'],
  inconel625: ['wte', 'power']
};

const RELATED = [
  { key: 'calculator', href: '/tools/anchor-weight-calculator' },
  { key: 'selection', href: '/guides/anchor-selection' },
  { key: 'anchors', href: '/refractory-anchors' },
  { key: 'rfq', href: '/rfq' }
] as const;

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: 'alloyGuidePage' });
  const alternates = buildAlternates(PATH, locale);
  return {
    title: { absolute: t('metaTitle') },
    description: t('metaDescription'),
    alternates,
    openGraph: { title: t('metaTitle'), description: t('metaDescription'), url: alternates.canonical, locale, type: 'article' }
  };
}

export default async function AlloyComparisonPage({ params: { locale } }: Props) {
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'alloyGuidePage' });
  const common = await getTranslations({ locale, namespace: 'common' });
  const nav = await getTranslations({ locale, namespace: 'nav' });
  const productPage = await getTranslations({ locale, namespace: 'productPage' });
  const industryLabels: Record<IndustryKey, string> = {} as Record<IndustryKey, string>;
  for (const [k, v] of Object.entries(INDUSTRIES) as [IndustryKey, (typeof INDUSTRIES)[IndustryKey]][]) {
    industryLabels[k] = (await getTranslations({ locale, namespace: v.ns }))('navLabel');
  }

  const faq = t.raw('faq') as { q: string; a: string }[];
  const pageUrl = buildAlternates(PATH, locale).canonical;

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'TechArticle',
      headline: t('h1'),
      description: t('metaDescription'),
      inLanguage: locale,
      url: pageUrl,
      mainEntityOfPage: pageUrl,
      author: { '@type': 'Organization', name: SITE.legalName, url: siteUrl },
      publisher: { '@type': 'Organization', name: SITE.legalName, url: siteUrl, logo: { '@type': 'ImageObject', url: `${siteUrl}/images/santura-engineering-logo.jpg` } }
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
  const textLink = 'inline-block text-sm font-semibold text-brand-500 hover:text-brand-600';
  const bullet = (items: string[]) => (
    <ul className="mt-3 space-y-2">
      {items.map((x) => (
        <li key={x} className="flex gap-3 leading-relaxed text-ink-body">
          <span className="text-brand-500" aria-hidden="true">•</span>
          <span>{x}</span>
        </li>
      ))}
    </ul>
  );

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

      {/* Comparison table */}
      <section className="mx-auto max-w-6xl px-6 py-12">
        <h2 className={h2}>{t('tableTitle')}</h2>
        <p className="mt-4 max-w-4xl leading-relaxed text-ink-body">{t('tableIntro')}</p>
        <div className="mt-6">
          <AlloyComparisonTable />
        </div>
      </section>

      {/* How to choose */}
      <section className="bg-surface-alt py-16">
        <div className="mx-auto max-w-6xl px-6">
          <h2 className={h2}>{t('chooseTitle')}</h2>
          <p className="mt-4 max-w-4xl leading-relaxed text-ink-body">{t('chooseIntro')}</p>
          <div className="mt-8 grid gap-6 lg:grid-cols-3">
            {(['byTemp', 'byEnv', 'byCost'] as const).map((k) => (
              <div key={k} className="rounded-lg border border-line bg-white p-6">
                <h3 className="text-lg font-bold text-ink">{t(`${k}Title`)}</h3>
                {bullet(t.raw(k) as string[])}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Profiles */}
      <section className="mx-auto max-w-6xl px-6 py-16">
        <h2 className={h2}>{t('profilesTitle')}</h2>
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {COMPARE.map((a) => {
            const p = t.raw(`profiles.${a.key}`) as { text: string; points: string[] };
            return (
              <article key={a.key} id={a.key} className="rounded-lg border border-line border-s-2 border-s-brand-500 bg-white p-6">
                <h3 className="text-xl font-bold text-ink">
                  <span dir="ltr">{a.label} ({a.uns})</span>
                </h3>
                {a.onRequest ? <p className="mt-1 text-xs font-semibold uppercase tracking-wide text-ink-muted">{t('onRequestNote')}</p> : null}
                <p className="mt-3 leading-relaxed text-ink-body">{p.text}</p>
                {bullet(p.points)}
                <p className="mt-4 text-sm text-ink-body">
                  <span className="font-semibold text-ink">{t('industriesLabel')}</span>{' '}
                  {PROFILE_INDUSTRIES[a.key].map((k, i) => (
                    <span key={k}>
                      {i > 0 ? ' · ' : ''}
                      <Link href={INDUSTRIES[k].href} className="text-brand-500 hover:text-brand-600">{industryLabels[k]}</Link>
                    </span>
                  ))}
                </p>
                <Link href={a.onRequest ? '/rfq' : '/refractory-anchors'} className={`mt-3 ${textLink}`}>
                  {t(a.onRequest ? 'onRequestLink' : 'catalogueLink')} →
                </Link>
              </article>
            );
          })}
        </div>
      </section>

      {/* FAQ */}
      <section className="bg-surface-alt py-16">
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
      <section className="py-16">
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
