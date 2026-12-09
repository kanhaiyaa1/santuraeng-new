import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { buildAlternates, siteUrl } from '@/lib/seo';
import { SITE } from '@/lib/site';
import { btnPrimary } from '@/lib/ui';
import { getLocalizedProduct } from '@/content/product-i18n';
import AnchorSelectionWizard, { type ProductRef } from '@/components/guides/AnchorSelectionWizard';
import WhatsAppLink from '@/components/WhatsAppLink';

// Guide page (Phase 2). Sizing rule (75–85% of lining, tip 25–50 mm behind the hot face) and spacing table
// from published refractory anchoring guidance. Every Santura anchor family is reachable from the type cards.

type Props = { params: { locale: string } };

const PATH = '/guides/anchor-selection';

type Icon = 'v' | 'y' | 'h' | 'bullhorn' | 'strip' | 'moveable' | 'stud' | 'brick' | 'other';
const CARDS: { key: string; icon: Icon; slugs: string[] }[] = [
  { key: 'v', icon: 'v', slugs: ['sepl-07-v-anchors', 'sepl-21-v-anchor-with-nut'] },
  { key: 'yRound', icon: 'y', slugs: ['sepl-17-round-y-anchors'] },
  { key: 'yFlat', icon: 'y', slugs: ['sepl-10-y-anchors-flat'] },
  { key: 'splitY', icon: 'y', slugs: ['sepl-06-split-y-anchors'] },
  { key: 'corrugatedV', icon: 'v', slugs: ['sepl-13-corrugated-v-round-anchors'] },
  { key: 'h', icon: 'h', slugs: ['sepl-09-corrugated-h-anchors'] },
  { key: 'bullhorn', icon: 'bullhorn', slugs: ['sepl-08-corrugated-bullhorn-anchors'] },
  { key: 'strip', icon: 'strip', slugs: ['sepl-18-strip-corrugated-anchors'] },
  { key: 'moveable', icon: 'moveable', slugs: ['sepl-15-moveable-anchors'] },
  { key: 'studs', icon: 'stud', slugs: ['sepl-24-fiber-stud-anchors', 'sepl-25-threaded-studs', 'sepl-23-slit-stud-anchors'] },
  { key: 'brick', icon: 'brick', slugs: ['sepl-01-brick-staples', 'sepl-02-brick-supports-consoles', 'sepl-03-brick-claws', 'sepl-04-scissor-clips', 'sepl-05-tie-back-anchors'] },
  {
    key: 'other',
    icon: 'other',
    slugs: ['sepl-11-flat-sectioned-anchors', 'sepl-14-multipurpose-anchors', 'sepl-20-dual-pin-anchors', 'sepl-22-screw-on-anchors', 'sepl-19-miscellaneous-anchors', 'sepl-16-shear-connectors']
  }
];

// Products the wizard can recommend (names passed in so the catalogue stays out of the client bundle).
const WIZARD_SLUGS = [
  'sepl-01-brick-staples', 'sepl-02-brick-supports-consoles', 'sepl-03-brick-claws', 'sepl-05-tie-back-anchors',
  'sepl-07-v-anchors', 'sepl-08-corrugated-bullhorn-anchors', 'sepl-09-corrugated-h-anchors', 'sepl-10-y-anchors-flat',
  'sepl-15-moveable-anchors', 'sepl-18-strip-corrugated-anchors', 'sepl-24-fiber-stud-anchors', 'sepl-25-threaded-studs'
];

// Spacing for castable linings, square pattern (published anchoring tables).
const SPACING: { loc: 'walls' | 'roof' | 'floor'; thickness: string; mm: number; perM2: number }[] = [
  { loc: 'walls', thickness: '50–100 mm (2–4 in)', mm: 150, perM2: 44 },
  { loc: 'walls', thickness: '100–200 mm (4–8 in)', mm: 225, perM2: 20 },
  { loc: 'walls', thickness: '200–300 mm (8–12 in)', mm: 300, perM2: 11 },
  { loc: 'roof', thickness: '100–200 mm (4–8 in)', mm: 175, perM2: 33 },
  { loc: 'roof', thickness: '> 200 mm (8 in)', mm: 250, perM2: 16 },
  { loc: 'floor', thickness: '50–100 mm (2–4 in)', mm: 300, perM2: 11 },
  { loc: 'floor', thickness: '100–225 mm (4–9 in)', mm: 450, perM2: 5 },
  { loc: 'floor', thickness: '> 225 mm (9 in)', mm: 500, perM2: 4 }
];

const INDUSTRIES = [
  { href: '/industries/cement', ns: 'cementPage' },
  { href: '/industries/oil-gas', ns: 'oilGasPage' },
  { href: '/industries/steel', ns: 'steelPage' },
  { href: '/industries/power', ns: 'powerPage' },
  { href: '/industries/waste-to-energy', ns: 'wtePage' }
] as const;

const RELATED = [
  { key: 'calculator', href: '/tools/anchor-weight-calculator' },
  { key: 'alloy', href: '/guides/alloy-comparison' },
  { key: 'fibres', href: '/products/steel-fibres' },
  { key: 'rfq', href: '/rfq' }
] as const;

function AnchorIcon({ icon }: { icon: Icon }) {
  const p = { fill: 'none', stroke: 'currentColor', strokeWidth: 2.5, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  return (
    <svg viewBox="0 0 48 48" className="h-12 w-12 text-brand-500" aria-hidden="true">
      <line x1="6" y1="42" x2="42" y2="42" stroke="currentColor" strokeWidth="3" className="text-ink-muted" opacity="0.4" />
      {icon === 'v' && <polyline {...p} points="12,8 24,40 36,8" />}
      {icon === 'y' && <path {...p} d="M24 40V22M24 22L12 8M24 22L36 8" />}
      {icon === 'h' && <path {...p} d="M14 40V8M34 40V8M14 24H34M14 14l4 3-4 3M34 14l-4 3 4 3" />}
      {icon === 'bullhorn' && <path {...p} d="M24 40V26M24 26C18 26 10 20 8 8M24 26C30 26 38 20 40 8" />}
      {icon === 'strip' && <path {...p} d="M20 40V30l8-4-8-4 8-4-8-4 8-4V6" />}
      {icon === 'moveable' && <path {...p} d="M18 40h12M24 40V30M24 30L14 8M24 30L34 8M20 30h8" />}
      {icon === 'stud' && <path {...p} d="M24 40V8M18 40h12M19 16h10" />}
      {icon === 'brick' && <path {...p} d="M8 40V14h32v26M8 26h32M20 14v12M30 26v14" />}
      {icon === 'other' && <path {...p} d="M12 40V20l12-12 12 12v20M24 8v32" />}
    </svg>
  );
}

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: 'selectionGuidePage' });
  const alternates = buildAlternates(PATH, locale);
  return {
    title: { absolute: t('metaTitle') },
    description: t('metaDescription'),
    alternates,
    openGraph: { title: t('metaTitle'), description: t('metaDescription'), url: alternates.canonical, locale, type: 'article' }
  };
}

export default async function AnchorSelectionPage({ params: { locale } }: Props) {
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'selectionGuidePage' });
  const common = await getTranslations({ locale, namespace: 'common' });
  const nav = await getTranslations({ locale, namespace: 'nav' });
  const productPage = await getTranslations({ locale, namespace: 'productPage' });
  const industryLinks = await Promise.all(
    INDUSTRIES.map(async (i) => ({ href: i.href, label: (await getTranslations({ locale, namespace: i.ns }))('navLabel') }))
  );

  const products: Record<string, ProductRef> = {};
  for (const s of WIZARD_SLUGS) {
    const p = getLocalizedProduct(s, locale);
    if (p) products[s] = { slug: s, code: p.code, name: p.name };
  }

  const faq = t.raw('faq') as { q: string; a: string }[];
  const pageUrl = buildAlternates(PATH, locale).canonical;
  const num = (n: number) => new Intl.NumberFormat(locale).format(n);
  const d = (k: string) => t(`diagram.${k}`);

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
  const th = 'px-4 py-3 text-start text-xs font-semibold uppercase tracking-wide text-ink-muted';
  const td = 'px-4 py-3 align-top text-sm leading-relaxed text-ink-body';
  const textLink = 'inline-block text-sm font-semibold text-brand-500 hover:text-brand-600';
  const bullet = (items: string[]) => (
    <ul className="mt-4 space-y-2">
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

      {/* Wizard */}
      <section className="mx-auto max-w-6xl px-6 py-12">
        <h2 className={h2}>{t('wizardTitle')}</h2>
        <div className="mt-6">
          <AnchorSelectionWizard products={products} />
        </div>
      </section>

      {/* Anchor types */}
      <section className="bg-surface-alt py-16">
        <div className="mx-auto max-w-6xl px-6">
          <h2 className={h2}>{t('typesTitle')}</h2>
          <p className="mt-4 max-w-4xl leading-relaxed text-ink-body">{t('typesIntro')}</p>
          <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {CARDS.map((c) => (
              <li key={c.key} className="flex flex-col rounded-lg border border-line bg-white p-6">
                <AnchorIcon icon={c.icon} />
                <h3 className="mt-3 text-lg font-bold text-ink">{t(`typeCards.${c.key}.name`)}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-body">{t(`typeCards.${c.key}.text`)}</p>
                <ul className="mt-4 space-y-1">
                  {c.slugs.map((s) => {
                    const p = getLocalizedProduct(s, locale);
                    return p ? (
                      <li key={s}>
                        <Link href={`/products/${s}`} className="text-sm font-semibold text-brand-500 hover:text-brand-600">
                          <span dir="ltr">{p.code}</span> {p.name}
                        </Link>
                      </li>
                    ) : null;
                  })}
                </ul>
              </li>
            ))}
          </ul>
          <Link href="/refractory-anchors" className={`mt-8 ${textLink}`}>{t('allAnchors')} →</Link>
        </div>
      </section>

      {/* Sizing and spacing */}
      <section className="mx-auto max-w-6xl px-6 py-16">
        <h2 className={h2}>{t('sizingTitle')}</h2>
        <p className="mt-4 max-w-4xl leading-relaxed text-ink-body">{t('sizingIntro')}</p>
        <div className="mt-8 grid items-start gap-8 lg:grid-cols-2">
          <div>{bullet(t.raw('sizingRules') as string[])}</div>
          <figure className="rounded-lg border border-line bg-surface-alt p-4">
            <svg viewBox="0 0 420 230" className="h-auto w-full" role="img" aria-label={t('sizingTitle')}>
              <rect x="40" y="180" width="340" height="16" fill="#9ca3af" />
              <rect x="40" y="50" width="340" height="130" fill="#f3e8e2" stroke="#d6c4b8" />
              <line x1="40" y1="50" x2="380" y2="50" stroke="#c81e1e" strokeWidth="3" />
              {[120, 210, 300].map((x) => (
                <polyline key={x} points={`${x - 22},78 ${x},180 ${x + 22},78`} fill="none" stroke="#374151" strokeWidth="4" strokeLinejoin="round" />
              ))}
              <line x1="395" y1="50" x2="395" y2="180" stroke="#374151" />
              <line x1="22" y1="78" x2="22" y2="180" stroke="#c81e1e" />
              <line x1="16" y1="78" x2="28" y2="78" stroke="#c81e1e" />
              <line x1="16" y1="180" x2="28" y2="180" stroke="#c81e1e" />
              <line x1="140" y1="50" x2="140" y2="78" stroke="#c81e1e" strokeDasharray="3 3" />
              <text x="44" y="40" fontSize="12" fill="#c81e1e" fontWeight="600">{d('hotFace')}</text>
              <text x="44" y="216" fontSize="12" fill="#374151">{d('shell')}</text>
              <text x="380" y="40" fontSize="12" fill="#374151" textAnchor="end">{d('lining')}</text>
              <text x="210" y="216" fontSize="12" fill="#c81e1e" textAnchor="middle" fontWeight="600">{d('height')}</text>
              <text x="150" y="68" fontSize="11" fill="#c81e1e">{d('tip')}</text>
            </svg>
          </figure>
        </div>

        <h3 className="mt-12 text-xl font-bold text-ink">{t('spacingTitle')}</h3>
        <div className="mt-4 overflow-x-auto rounded-lg border border-line">
          <table className="w-full min-w-[36rem] divide-y divide-line bg-white">
            <thead className="bg-surface-alt">
              <tr>
                <th scope="col" className={th}>{t('spacingCols.location')}</th>
                <th scope="col" className={th}>{t('spacingCols.thickness')}</th>
                <th scope="col" className={th.replace('text-start', 'text-end')}>{t('spacingCols.spacing')}</th>
                <th scope="col" className={th.replace('text-start', 'text-end')}>{t('spacingCols.perM2')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {SPACING.map((s) => (
                <tr key={s.loc + s.thickness}>
                  <th scope="row" className="px-4 py-3 text-start align-top text-sm font-semibold text-ink">{t(`locations.${s.loc}`)}</th>
                  <td dir="ltr" className={`${td} whitespace-nowrap text-start`}>{s.thickness}</td>
                  <td dir="ltr" className={`${td} whitespace-nowrap text-end tabular-nums`}>{num(s.mm)} mm ({num(Math.round(s.mm / 25.4))} in)</td>
                  <td className={`${td} text-end tabular-nums`}>≈ {num(s.perM2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-4 max-w-4xl text-sm leading-relaxed text-ink-muted">{t('spacingNote')}</p>
      </section>

      {/* Alloy */}
      <section className="bg-surface-alt py-16">
        <div className="mx-auto max-w-4xl px-6">
          <h2 className={h2}>{t('alloyTitle')}</h2>
          <p className="mt-4 leading-relaxed text-ink-body">{t('alloyIntro')}</p>
          {bullet(t.raw('alloyList') as string[])}
          <Link href="/guides/alloy-comparison" className={`mt-6 ${textLink}`}>{t('alloyLink')} →</Link>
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
            {industryLinks.map((i) => (
              <Link key={i.href} href={i.href} className={textLink}>{i.label} →</Link>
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
