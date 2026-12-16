import { useLocale, useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import type { Country } from '@/content/countries';
import { sortCountries } from '@/lib/countryLinks';

/** Flag chips linking to country pages in the current locale. Used on product and industry pages. */
export default function CountryLinkList({ countries, className = '' }: { countries: Country[]; className?: string }) {
  const names = useTranslations('countries');
  const locale = useLocale();
  const sorted = sortCountries(countries, (c) => names(`names.${c.code}`), locale);

  return (
    <ul className={`flex flex-wrap gap-2 ${className}`}>
      {sorted.map((c) => (
        <li key={c.slug}>
          <Link
            href={`/${c.slug}`}
            className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-3 py-1.5 text-sm font-medium text-ink hover:border-brand-500 hover:text-brand-500"
          >
            <span className={`fi fi-${c.code.toLowerCase()} shrink-0 rounded-sm`} aria-hidden="true" />
            {names(`names.${c.code}`)}
          </Link>
        </li>
      ))}
    </ul>
  );
}
