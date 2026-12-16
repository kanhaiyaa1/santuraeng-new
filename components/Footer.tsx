import Image from 'next/image';
import { useLocale, useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { SITE } from '@/lib/site';
import { COUNTRIES } from '@/content/countries';
import { PRODUCT_CATEGORIES, categoryHref } from '@/content/product-categories';
import { SERVICES } from '@/content/services';
import { sortCountries } from '@/lib/countryLinks';
import NewsletterSignup from '@/components/NewsletterSignup';

type FooterLink = { href: string; label: string };

const heading = 'text-sm font-semibold text-ink';
const linkClass = 'hover:text-brand-500';
const moreClass = 'font-semibold text-brand-500 hover:text-brand-600';
const arrow = (
  <span aria-hidden="true" className="inline-block rtl:rotate-180">
    →
  </span>
);

function LinkList({ links, className = '' }: { links: FooterLink[]; className?: string }) {
  return (
    <ul className={`mt-3 gap-x-6 text-sm ${className}`}>
      {links.map((l) => (
        <li key={l.href} className="mb-2 break-inside-avoid">
          <Link href={l.href} className={linkClass}>
            {l.label}
          </Link>
        </li>
      ))}
    </ul>
  );
}

// Server component: every product category, service, industry, guide and country page is linked from
// every page in the visitor's locale (audit: footer enhancement, G1 orphaned country pages).
export default function Footer() {
  const t = useTranslations('footer');
  const nav = useTranslations('nav');
  const common = useTranslations('common');
  const categories = useTranslations('productCategories');
  const services = useTranslations('services');
  const cement = useTranslations('cementPage');
  const oilGas = useTranslations('oilGasPage');
  const steel = useTranslations('steelPage');
  const power = useTranslations('powerPage');
  const wte = useTranslations('wtePage');
  const calcPage = useTranslations('weightCalcPage');
  const alloyGuide = useTranslations('alloyGuidePage');
  const selectionGuide = useTranslations('selectionGuidePage');
  const countriesPage = useTranslations('countriesPage');
  const countryNames = useTranslations('countries');
  const newsletter = useTranslations('newsletter');
  const locale = useLocale();
  const countries = sortCountries(COUNTRIES, (c) => countryNames(`names.${c.code}`), locale);
  const year = new Date().getFullYear();

  const productLinks = PRODUCT_CATEGORIES.map((c) => ({ href: categoryHref(c), label: categories(`items.${c.slug}.name`) }));
  const serviceLinks = SERVICES.map((s) => ({ href: `/services/${s.slug}`, label: services(`items.${s.slug}.name`) }));
  const industryLinks = [
    { href: '/industries/cement', label: cement('navLabel') },
    { href: '/industries/oil-gas', label: oilGas('navLabel') },
    { href: '/industries/steel', label: steel('navLabel') },
    { href: '/industries/power', label: power('navLabel') },
    { href: '/industries/waste-to-energy', label: wte('navLabel') }
  ];
  const companyLinks = [
    { href: '/', label: nav('home') },
    { href: '/about', label: nav('about') },
    { href: '/quality', label: nav('quality') },
    { href: '/rfq', label: nav('rfq') },
    { href: '/contact', label: nav('contact') }
  ];
  const resourceLinks = [
    { href: '/tools/anchor-weight-calculator', label: calcPage('navLabel') },
    { href: '/guides/alloy-comparison', label: alloyGuide('navLabel') },
    { href: '/guides/anchor-selection', label: selectionGuide('navLabel') }
  ];

  return (
    <footer className="border-t border-line bg-surface-footer text-ink-body">
      {/* Newsletter */}
      <div className="border-b border-line">
        <div className="mx-auto grid max-w-6xl items-center gap-6 px-6 py-10 lg:grid-cols-2">
          <div>
            <h2 className="text-lg font-semibold text-ink">{newsletter('title')}</h2>
            <p className="mt-2 text-sm leading-relaxed">{newsletter('text')}</p>
          </div>
          <NewsletterSignup />
        </div>
      </div>

      {/* Link columns: Products, Services, Company, Countries */}
      <div className="mx-auto grid max-w-6xl gap-10 px-6 py-16 sm:grid-cols-2 lg:grid-cols-5">
        <nav aria-labelledby="footer-products">
          <h2 id="footer-products" className={heading}>
            {nav('products')}
          </h2>
          {/* Two columns on phones only, to keep the footer short; one column inside the wider grid. */}
          <LinkList links={productLinks} className="columns-2 sm:columns-1" />
          <p className="mt-1 text-sm">
            <Link href="/products" className={moreClass}>
              {categories('viewAll')} {arrow}
            </Link>
          </p>
        </nav>

        <nav aria-labelledby="footer-services">
          <h2 id="footer-services" className={heading}>
            {nav('services')}
          </h2>
          <LinkList links={serviceLinks} />
          <h2 className={`mt-8 ${heading}`}>{t('industries')}</h2>
          <LinkList links={industryLinks} />
        </nav>

        <nav aria-labelledby="footer-company">
          <h2 id="footer-company" className={heading}>
            {t('company')}
          </h2>
          <LinkList links={companyLinks} />
          <h2 className={`mt-8 ${heading}`}>{t('resources')}</h2>
          <LinkList links={resourceLinks} />
        </nav>

        {/* Every country page in the visitor's locale, so each locale version has internal links (audit G1). */}
        <nav aria-labelledby="footer-countries" className="sm:col-span-2">
          <h2 id="footer-countries" className={heading}>
            <Link href="/countries" className={linkClass}>
              {countriesPage('navLabel')}
            </Link>
          </h2>
          <ul className="mt-3 columns-2 gap-x-6 text-sm">
            {countries.map((c) => (
              <li key={c.slug} className="mb-2 break-inside-avoid">
                <Link href={`/${c.slug}`} className={linkClass}>
                  {countryNames(`names.${c.code}`)}
                </Link>
              </li>
            ))}
            <li className="mb-2 break-inside-avoid">
              <Link href="/countries" className={moreClass}>
                {countriesPage('allCountries')} {arrow}
              </Link>
            </li>
          </ul>
        </nav>
      </div>

      {/* Company details and contact */}
      <div className="border-t border-line">
        <div className="mx-auto grid max-w-6xl gap-10 px-6 py-12 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <div className="flex items-center gap-3">
              <span className="p-1">
                <Image src="/images/santura-engineering-logo.jpg" alt={SITE.legalName} width={20} height={32} />
              </span>
              <span className="text-lg font-semibold text-ink">{SITE.legalName}</span>
            </div>
            <p className="mt-4 text-sm leading-relaxed">{t('tagline')}</p>
            <p className="mt-3 text-xs font-semibold text-ink">{common('facts')}</p>
            <p className="mt-4 text-xs text-ink-muted">
              {t('cin')}: {SITE.cin}
            </p>
          </div>

          <div>
            <h2 className={heading}>{t('headOffice')}</h2>
            <address className="mt-3 text-sm not-italic leading-relaxed">
              {SITE.headOffice.lines.map((l) => (
                <span key={l} className="block">
                  {l}
                </span>
              ))}
            </address>
            <h2 className={`mt-6 ${heading}`}>{t('works')}</h2>
            <address className="mt-3 text-sm not-italic leading-relaxed">
              {SITE.works.lines.map((l) => (
                <span key={l} className="block">
                  {l}
                </span>
              ))}
            </address>
          </div>

          <div>
            <h2 className={heading}>{t('contact')}</h2>
            <dl className="mt-3 space-y-3 text-sm">
              <div>
                <dt className="text-ink-muted">{t('email')}</dt>
                <dd>
                  <a href={`mailto:${SITE.generalEmail}`} className={`break-words ${linkClass}`}>
                    {SITE.generalEmail}
                  </a>
                </dd>
              </div>
              <div>
                <dt className="text-ink-muted">{t('phone')}</dt>
                <dd>
                  <a href={`tel:${SITE.phone.tel}`} className={`block ${linkClass}`} dir="ltr">
                    {SITE.phone.display}
                  </a>
                </dd>
              </div>
              {SITE.contacts.map((c) => (
                <div key={c.name}>
                  <dt className="text-ink-muted">{c.name}</dt>
                  <dd>
                    <a href={`mailto:${c.email}`} className={`block break-words ${linkClass}`}>
                      {c.email}
                    </a>
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          <div>
            <h2 className={heading}>{t('hours')}</h2>
            <p className="mt-3 text-sm">{t('hoursValue')}</p>
          </div>
        </div>
      </div>

      <div className="border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-6 py-6 text-xs text-ink-muted">
          <p>
            © {year} {SITE.legalName} {t('rights')}
          </p>
          <nav aria-label={t('legal')} className="flex gap-4">
            <Link href="/privacy-policy" className={linkClass}>
              {nav('privacy')}
            </Link>
            <Link href="/disclaimer" className={linkClass}>
              {nav('disclaimer')}
            </Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}
