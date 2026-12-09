import type { MetadataRoute } from 'next';
import { routing } from '@/i18n/routing';
import { siteUrl } from '@/lib/seo';

// Served at /robots.txt. All crawlers allowed except site search (every locale) and the API.
export default function robots(): MetadataRoute.Robots {
  const searchPaths = routing.locales.map((locale) => (locale === routing.defaultLocale ? '/search' : `/${locale}/search`));

  return {
    rules: [{ userAgent: '*', allow: '/', disallow: [...searchPaths, '/api/'] }],
    sitemap: `${siteUrl}/sitemap.xml`
  };
}
