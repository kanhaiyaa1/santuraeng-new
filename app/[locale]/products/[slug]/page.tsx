import { Fragment } from 'react';
import type { Metadata } from 'next';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { buildAlternates, siteUrl } from '@/lib/seo';
import { SITE } from '@/lib/site';
import { PRODUCTS, type Product } from '@/content/products';
import { getLocalizedProduct, localizeProduct } from '@/content/product-i18n';
import { alloySummary, imageAltKind, productTitle, relatedProducts, truncate } from '@/lib/products';
import ProductGallery from '@/components/products/ProductGallery';
import AlloyTable from '@/components/products/AlloyTable';
import CategoryPlaceholder, { categoryMetadata } from '@/components/CategoryPlaceholder';
import { PLACEHOLDER_CATEGORIES, getPlaceholderCategory } from '@/content/product-categories';
import { btnPrimary } from '@/lib/ui';
import WhatsAppLink from '@/components/WhatsAppLink';
import CountryLinkList from '@/components/CountryLinkList';
import { countriesForProduct } from '@/lib/countryLinks';

type Props = { params: { locale: string; slug: string } };

export const dynamicParams = false;

// One route serves both SEPL product pages and the "Coming soon" category pages (slugs never overlap).
export function generateStaticParams() {
  return [...PRODUCTS.map((p) => ({ slug: p.slug })), ...PLACEHOLDER_CATEGORIES.map((c) => ({ slug: c.slug }))];
}

async function altFor(p: Product, locale: string) {
  const t = await getTranslations({ locale, namespace: 'productPage' });
  const title = productTitle(p);
  const alloys = alloySummary(p);
  const kind = imageAltKind(p);
  return alloys ? t(`imageAlt.${kind}`, { title, alloys }) : t(`imageAlt.${kind}Plain`, { title });
}

export async function generateMetadata({ params: { locale, slug } }: Props): Promise<Metadata> {
  const category = getPlaceholderCategory(slug);
  if (category) return categoryMetadata(category, locale);
  const product = getLocalizedProduct(slug, locale);
  if (!product) return {};
  const t = await getTranslations({ locale, namespace: 'productPage' });
  const products = await getTranslations({ locale, namespace: 'products' });
  const title = productTitle(product);
  const kind = imageAltKind(product);
  const description = truncate(t(`metaDescription.${kind}`, { title, lining: products(`linings.${product.lining}`) }));
  const alternates = buildAlternates(`/products/${slug}`, locale);
  // Long localized names: drop 'Engineering' from the brand suffix to stay under 60 characters.
  const fullTitle = t('metaTitle', { title });
  const metaTitle = fullTitle.length < 60 ? fullTitle : t('metaTitleShort', { title });

  return {
    title: { absolute: metaTitle },
    description,
    alternates,
    robots: product.comingSoon ? { index: false, follow: true } : undefined,
    openGraph: {
      title: metaTitle,
      description,
      url: alternates.canonical,
      locale,
      type: 'website',
      images: product.images[0] ? [{ url: product.images[0], alt: await altFor(product, locale) }] : undefined
    }
  };
}

export default async function ProductPage({ params: { locale, slug } }: Props) {
  const category = getPlaceholderCategory(slug);
  if (category) {
    setRequestLocale(locale);
    return <CategoryPlaceholder category={category} locale={locale} />;
  }
  const product = getLocalizedProduct(slug, locale);
  if (!product) notFound();
  setRequestLocale(locale);

  const t = await getTranslations({ locale, namespace: 'productPage' });
  const tp = await getTranslations({ locale, namespace: 'products' });
  const nav = await getTranslations({ locale, namespace: 'nav' });
  const categoryNames = await getTranslations({ locale, namespace: 'productCategories' });
  const common = await getTranslations({ locale, namespace: 'common' });
  const countriesPage = await getTranslations({ locale, namespace: 'countriesPage' });
  const markets = product.comingSoon ? [] : countriesForProduct(product.slug);

  const title = productTitle(product);
  const alt = await altFor(product, locale);
  const related = relatedProducts(product).map((r) => localizeProduct(r, locale));
  const pageUrl = buildAlternates(`/products/${slug}`, locale).canonical;
  const plainDescription = product.description
    .map((b) => (b.type === 'paragraph' ? b.text : b.items.join('; ')))
    .join(' ');

  // Steel fibres (SEPL-27 to 30) sit under their own category page; anchors and washers under /refractory-anchors.
  const isFibre = product.lining === 'fibres';
  const parentCrumbs = isFibre
    ? [
        { name: nav('products'), href: '/products' },
        { name: categoryNames('items.steel-fibres.name'), href: '/products/steel-fibres' }
      ]
    : [{ name: categoryNames('items.refractory-anchors.name'), href: '/refractory-anchors' }];

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: title,
      ...(product.code ? { sku: product.code, mpn: product.code } : {}),
      description: truncate(plainDescription || t('comingSoonText'), 500),
      image: product.images.map((src) => `${siteUrl}${src}`),
      category: tp(`linings.${product.lining}`),
      ...(alloySummary(product, 20) ? { material: alloySummary(product, 20) } : {}),
      brand: { '@type': 'Brand', name: 'Santura Engineering' },
      manufacturer: { '@type': 'Organization', name: SITE.legalName, url: siteUrl }
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: nav('home'), item: buildAlternates('/', locale).canonical },
        ...parentCrumbs.map((c, i) => ({ '@type': 'ListItem', position: i + 2, name: c.name, item: buildAlternates(c.href, locale).canonical })),
        { '@type': 'ListItem', position: parentCrumbs.length + 2, name: title, item: pageUrl }
      ]
    }
  ];

  const rfqHref = { pathname: '/rfq', query: { product: product.code ?? product.slug } } as const;

  return (
    <main className="bg-surface-alt pb-20">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <div className="border-b border-line bg-white">
        <nav aria-label={t('breadcrumb')} className="mx-auto max-w-6xl px-6 py-3 text-sm text-ink-muted">
          <ol className="flex flex-wrap items-center gap-2">
            <li>
              <Link href="/" className="hover:text-brand-500">{nav('home')}</Link>
            </li>
            <li aria-hidden="true">/</li>
            {parentCrumbs.map((c) => (
              <Fragment key={c.href}>
                <li>
                  <Link href={c.href} className="hover:text-brand-500">{c.name}</Link>
                </li>
                <li aria-hidden="true">/</li>
              </Fragment>
            ))}
            <li aria-current="page" className="font-medium text-ink">{title}</li>
          </ol>
        </nav>
      </div>

      <div className="mx-auto grid max-w-6xl gap-10 px-6 pt-10 lg:grid-cols-3">
        <article className="min-w-0 lg:col-span-2">
          <header>
            {product.code && <p className="text-sm font-semibold tracking-wide text-brand-500">{product.code}</p>}
            <h1 className="mt-1 text-3xl font-bold tracking-tight text-ink sm:text-4xl">{title}</h1>
            <div className="mt-4 flex flex-wrap gap-2">
              <span className="rounded-full border border-line bg-surface-alt px-3 py-1 text-xs font-medium text-ink">{tp(`linings.${product.lining}`)}</span>
              <span className="rounded-full bg-surface-footer px-3 py-1 text-xs font-medium text-ink-body">{t(`sections.${product.section}`)}</span>
              {product.comingSoon && (
                <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">{tp('comingSoon')}</span>
              )}
            </div>
          </header>

          <div className="mt-8">
            <ProductGallery images={product.images} alt={alt} label={t('gallery')} />
          </div>

          {product.comingSoon ? (
            <section className="mt-10 rounded-lg border border-amber-200 bg-amber-50 p-6">
              <h2 className="text-lg font-bold text-amber-900">{t('comingSoonTitle')}</h2>
              <p className="mt-2 text-amber-900/80">{t('comingSoonText')}</p>
            </section>
          ) : (
            <section className="mt-10" aria-labelledby="description-title">
              <h2 id="description-title" className="text-xl font-bold text-ink">{t('description')}</h2>
              <div className="mt-4 space-y-4 leading-relaxed text-ink-body">
                {product.description.map((b, i) =>
                  b.type === 'paragraph' ? (
                    <p key={i}>{b.text}</p>
                  ) : (
                    <ul key={i} className="list-disc space-y-2 ps-6">
                      {b.items.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  )
                )}
              </div>
            </section>
          )}

          <section className="mt-10">
            <dl className="grid gap-4 rounded-lg border border-line bg-white p-6 sm:grid-cols-3">
              {product.code && (
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wide text-ink-muted">{t('code')}</dt>
                  <dd className="mt-1 font-semibold text-ink">{product.code}</dd>
                </div>
              )}
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-ink-muted">{t('lining')}</dt>
                <dd className="mt-1 font-semibold text-ink">{tp(`linings.${product.lining}`)}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-ink-muted">{t('section')}</dt>
                <dd className="mt-1 font-semibold text-ink">{t(`sections.${product.section}`)}</dd>
              </div>
            </dl>
          </section>

          {!product.comingSoon && (
            <section className="mt-10" aria-labelledby="alloys-title">
              <h2 id="alloys-title" className="text-xl font-bold text-ink">
                {product.material ? t('material') : t('alloys')}
              </h2>
              <div className="mt-4">
                <AlloyTable product={product} />
              </div>
              {(product.alloys.length > 0 || product.alloyTable.length > 0) && (
                <p className="mt-3 text-xs text-ink-muted">
                  {t('alloyLegend')} · {t('otherAlloys')}
                </p>
              )}
            </section>
          )}

          <section className="mt-12 rounded-lg border border-line border-s-4 border-s-brand-500 bg-white p-8">
            <h2 className="text-2xl font-bold text-ink">{t('rfqTitle')}</h2>
            <p className="mt-2 text-ink-body">{t('rfqText', { title })}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href={rfqHref} className={btnPrimary}>
                {t('rfqButton')}
              </Link>
              <WhatsAppLink>{common('whatsapp')}</WhatsAppLink>
            </div>
          </section>

          {markets.length > 0 && (
            <section className="mt-10" aria-labelledby="markets-title">
              <h2 id="markets-title" className="text-xl font-bold text-ink">{countriesPage('productTitle')}</h2>
              <CountryLinkList countries={markets} className="mt-4" />
            </section>
          )}
        </article>

        {related.length > 0 && (
          <aside aria-labelledby="related-title" className="lg:col-span-1">
            <div className="rounded-lg border border-line bg-white p-5 lg:sticky lg:top-24">
              <h2 id="related-title" className="text-lg font-bold text-ink">{t('related')}</h2>
              <p className="text-sm text-ink-muted">{tp(`linings.${product.lining}`)}</p>
              <ul className="mt-4 divide-y divide-line">
                {related.map((r) => (
                  <li key={r.slug}>
                    <Link href={`/products/${r.slug}`} className="flex items-center gap-3 py-3 hover:text-brand-500">
                      <span className="relative h-14 w-14 shrink-0 overflow-hidden rounded-md border border-line bg-white">
                        {r.images[0] && <Image src={r.images[0]} alt="" fill sizes="56px" className="object-contain p-1" />}
                      </span>
                      <span className="min-w-0">
                        {r.code && <span className="block text-xs font-semibold text-brand-500">{r.code}</span>}
                        <span className="block truncate text-sm font-medium text-ink">{r.name}</span>
                        {r.comingSoon && <span className="text-xs text-amber-700">{tp('comingSoon')}</span>}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        )}
      </div>
    </main>
  );
}
