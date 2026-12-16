import createNextIntlPlugin from 'next-intl/plugin';
import { OLD_SITE, PLANNED_SLUGS } from './redirects.mjs';

const withNextIntl = createNextIntlPlugin('./i18n/request.ts');

// Client photos that lived in /images/miscellaneous until 2026-11-26, now filed by subject.
const MOVED_PHOTOS = {
  shipping: [
    'bulk-carton-boxes-industrial-packaging-santura.webp',
    'export-cartons-shrink-wrapped-shipping-container-santura.webp',
    'industrial-bulk-material-export-packaging-santura.webp',
    'industrial-components-carton-packaging-dispatch-santura.webp',
    'industrial-metal-components-packaging-santura.webp',
    'industrial-team-safety-uniforms-shipping-dispatch-santura.webp',
    'industrial-wooden-crates-bulk-material-container-loading-santura.webp',
    'industrial-worker-carton-packaging-warehouse-santura.webp',
    'metal-components-bulk-truck-loading-dispatch-santura.webp',
    'palletized-carton-shipment-loaded-shipping-container-santura.webp',
    'wooden-crate-protective-packaging-industrial-components-santura.webp'
  ],
  testing: [
    'handheld-xrf-analyzer-stainless-steel-alloy-composition-testing-santura.webp',
    'steel-alloy-composition-xrf-analyzer-quality-testing-santura.webp',
    'steel-rod-diameter-vernier-caliper-quality-inspection-santura.webp',
    'steel-wire-alloy-quality-testing-santura.webp',
    'steel-wire-diameter-vernier-caliper-inspection-santura.webp'
  ],
  company: [
    'santura-engineering-factory-exterior-manufacturing-facility.webp',
    'steel-components-workshop-storage-santura.webp',
    'industrial-steel-tubes-bulk-warehouse-storage-santura.webp',
    'industrial-steel-wire-coils-warehouse-storage-santura.webp',
    'steel-wire-coil-bulk-storage-industrial-warehouse-santura.webp',
    'steel-wire-coil-inventory-industrial-warehouse-santura.webp'
  ],
  'products/general': ['industrial-refractory-anchor-santura.webp', 'industrial-steel-bent-anchor-rods-santura.webp']
};

const LOCALES = 'ar|de|tr|pt-BR|es|it|fr|pl|nl';

/** All permanent redirects use 301 (Next's `permanent: true` would send 308). */
const r301 = (source, destination) => ({ source, destination, statusCode: 301 });

/** @type {import('next').NextConfig} */
const nextConfig = {
  async redirects() {
    return [
      // Old santuraeng.com pages and files (redirects.mjs). Listed first: the specific certificate
      // PDFs there must win over the /images/certificates/* rule below.
      ...OLD_SITE.map(([from, to]) => r301(from, to)),
      // Slugs planned in docs/dev-reference.md but built under another name, in every locale.
      ...PLANNED_SLUGS.flatMap(([from, to]) => [r301(from, to), r301(`/:locale(${LOCALES})${from}`, `/:locale${to}`)]),
      // Standard solution annealing is covered on the Bright Solution Annealing page.
      r301('/services/solution-annealing', '/services/bright-solution-annealing'),
      r301(`/:locale(${LOCALES})/services/solution-annealing`, '/:locale/services/bright-solution-annealing'),
      // Files moved within the new site on 2026-11-26.
      r301('/images/certificates/:file*', '/documents/certificates/:file*'),
      r301('/images/santura-engineering-factory-tarapur-boisar.jpg', '/images/company/santura-engineering-factory-tarapur-boisar.jpg'),
      ...Object.entries(MOVED_PHOTOS).flatMap(([dir, files]) => files.map((f) => r301(`/images/miscellaneous/${f}`, `/images/${dir}/${f}`)))
    ];
  }
};

export default withNextIntl(nextConfig);
