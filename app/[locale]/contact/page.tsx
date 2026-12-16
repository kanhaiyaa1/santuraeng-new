import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { siteUrl } from '@/lib/seo';
import { breadcrumbJsonLd, pageMetadata } from '@/lib/page';
import { SITE } from '@/lib/site';
import PageHeader from '@/components/PageHeader';
import ContactForm from '@/components/ContactForm';
import WhatsAppLink from '@/components/WhatsAppLink';
import ConsentMap from '@/components/ConsentMap';
import Image from 'next/image';
import { PHOTOS } from '@/lib/photos';

type Props = { params: { locale: string } };

const MAP_QUERY = encodeURIComponent(`Santura Engineering, ${SITE.headOffice.lines.join(', ')}`);
// Head office coordinates (from the old site's Google Maps embed); also the centre of the static map image.
const MAP_CENTER = '18.975331,72.848109';

export function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return pageMetadata(locale, 'contactPage', '/contact');
}

export default async function ContactPage({ params: { locale } }: Props) {
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'contactPage' });
  const footer = await getTranslations({ locale, namespace: 'footer' });
  const photos = await getTranslations({ locale, namespace: 'photos' });

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'ContactPage',
      name: t('h1'),
      mainEntity: {
        '@type': 'Organization',
        name: SITE.legalName,
        url: siteUrl,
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
        contactPoint: [{ '@type': 'ContactPoint', name: SITE.phone.contact, telephone: SITE.phone.tel, contactType: 'sales' }]
      }
    },
    await breadcrumbJsonLd(locale, '/contact', t('h1'))
  ];

  const card = 'rounded-lg border border-line bg-white p-6';
  const label = 'text-xs font-semibold uppercase tracking-wide text-ink-muted';

  return (
    <main className="bg-surface-alt pb-20">
      <PageHeader locale={locale} title={t('h1')} intro={t('intro')} jsonLd={jsonLd} />

      <div className="mx-auto grid max-w-6xl gap-8 px-6 pt-12 lg:grid-cols-5">
        <div className="space-y-6 lg:col-span-2">
          <section className={card}>
            <div className="relative -mx-6 -mt-6 mb-5 aspect-[16/9] overflow-hidden rounded-t-lg bg-surface-alt">
              <Image src={PHOTOS.factoryExterior.src} alt={photos('factoryExterior')} fill sizes="(min-width: 1024px) 40vw, 100vw" className="object-cover" />
            </div>
            <h2 className="text-lg font-bold text-ink">{SITE.legalName}</h2>
            <p className={`mt-4 ${label}`}>{t('officeTitle')}</p>
            <address className="mt-1 text-sm not-italic leading-relaxed text-ink-body">
              {SITE.headOffice.lines.map((l) => (
                <span key={l} className="block">{l}</span>
              ))}
            </address>
            <p className={`mt-4 ${label}`}>{t('worksTitle')}</p>
            <address className="mt-1 text-sm not-italic leading-relaxed text-ink-body">
              {SITE.works.lines.map((l) => (
                <span key={l} className="block">{l}</span>
              ))}
            </address>
            <p className={`mt-4 ${label}`}>{t('hoursTitle')}</p>
            <p className="mt-1 text-sm text-ink-body">{footer('hoursValue')}</p>
          </section>

          <section className={card}>
            <p className={label}>{t('emailTitle')}</p>
            <dl className="mt-2 space-y-3 text-sm">
              <div>
                <dt className="text-ink-muted">{t('generalEmail')}</dt>
                <dd><a href={`mailto:${SITE.generalEmail}`} className="font-medium text-ink hover:text-brand-500">{SITE.generalEmail}</a></dd>
              </div>
              {SITE.contacts.map((c) => (
                <div key={c.email}>
                  <dt className="text-ink-muted">{c.name}</dt>
                  <dd><a href={`mailto:${c.email}`} className="font-medium text-ink hover:text-brand-500">{c.email}</a></dd>
                </div>
              ))}
            </dl>
            <p className={`mt-5 ${label}`}>{t('phoneTitle')}</p>
            <ul className="mt-2 space-y-2 text-sm">
              <li>
                <a href={`tel:${SITE.phone.tel}`} dir="ltr" className="font-medium text-ink hover:text-brand-500">{SITE.phone.display}</a>
                <span className="text-ink-muted"> · {SITE.phone.contact}</span>
              </li>
            </ul>
            <p className={`mt-5 ${label}`}>{t('whatsappTitle')}</p>
            <WhatsAppLink className="mt-2">{t('whatsappText')} · <span dir="ltr">{SITE.phone.display}</span></WhatsAppLink>
          </section>
        </div>

        <div className="space-y-6 lg:col-span-3">
          <section className={card}>
            <h2 className="text-xl font-bold text-ink">{t('formTitle')}</h2>
            <div className="mt-4 rounded-lg border border-brand-500/20 bg-brand-50 p-4 text-sm text-ink">
              {t('rfqNote')}{' '}
              <Link href="/rfq" className="font-semibold text-brand-600 underline hover:text-brand-500">{t('rfqLink')} →</Link>
            </div>
            <div className="mt-6">
              <ContactForm />
            </div>
          </section>
        </div>
      </div>

      <section className="mx-auto max-w-6xl px-6 pt-8">
        <div className={card}>
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-xl font-bold text-ink">{t('mapTitle')}</h2>
            <a
              href={`https://www.google.com/maps/search/?api=1&query=${MAP_QUERY}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm font-semibold text-ink hover:text-brand-500"
            >
              {t('openMap')} →
            </a>
          </div>
          <ConsentMap
            // ll + z=16 open at street level on the head office, matching the static preview
            // (with z alone Google ignores the query and centres elsewhere).
            embedSrc={`https://www.google.com/maps?q=${MAP_QUERY}&ll=${MAP_CENTER}&z=16&output=embed`}
            iframeTitle={t('mapIframeTitle')}
            image={{ src: '/images/company/santura-engineering-head-office-location-map.webp', alt: t('mapStaticAlt') }}
            attribution={
              <>
                ©{' '}
                <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer" className="underline hover:text-brand-500">
                  OpenStreetMap
                </a>{' '}
                {t('mapContributors')}
              </>
            }
            notice={
              <>
                {t('mapNotice')}{' '}
                <Link href="/privacy-policy" className="underline hover:text-brand-500">
                  {t('mapPrivacyLink')}
                </Link>
              </>
            }
            buttonLabel={t('mapLoad')}
          />
        </div>
      </section>
    </main>
  );
}
