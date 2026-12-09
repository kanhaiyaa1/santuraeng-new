import createNextIntlPlugin from 'next-intl/plugin';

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

/** @type {import('next').NextConfig} */
const nextConfig = {
  async redirects() {
    // Standard solution annealing is covered on the Bright Solution Annealing page.
    return [
      { source: '/services/solution-annealing', destination: '/services/bright-solution-annealing', permanent: true },
      {
        source: '/:locale(ar|de|tr|pt-BR|es|it|fr|pl|nl)/services/solution-annealing',
        destination: '/:locale/services/bright-solution-annealing',
        permanent: true
      },
      // Old-site cement pages (dev-reference.md 301 map).
      { source: '/refractory-anchors-cement-plants.html', destination: '/industries/cement', permanent: true },
      { source: '/Boosting-UAE-Cement-Kiln-Thermal-Performance.html', destination: '/industries/cement', permanent: true },
      // Old-site oil & gas page, plus the slug the dev-reference map planned for it.
      { source: '/refractory-anchors-oil-gas-petrochemical.html', destination: '/industries/oil-gas', permanent: true },
      { source: '/industries/oil-gas-petrochemical', destination: '/industries/oil-gas', permanent: true },
      // Old-site steel page, plus the slug the dev-reference map planned for it.
      { source: '/refractory-anchors-steel-iron-plants.html', destination: '/industries/steel', permanent: true },
      { source: '/industries/steel-iron', destination: '/industries/steel', permanent: true },
      // Old-site power page, plus the slug the dev-reference map planned for it.
      { source: '/refractory-anchors-power-plants-boilers.html', destination: '/industries/power', permanent: true },
      { source: '/industries/power-boilers', destination: '/industries/power', permanent: true },
      // Old-site calculator and guides, plus the slugs the dev-reference map planned for them.
      { source: '/refractory-anchor-weight-calculator.html', destination: '/tools/anchor-weight-calculator', permanent: true },
      { source: '/how-to-select-refractory-anchors.html', destination: '/guides/anchor-selection', permanent: true },
      { source: '/guides/how-to-select-refractory-anchors', destination: '/guides/anchor-selection', permanent: true },
      { source: '/ss304-vs-ss310-vs-inconel-refractory-anchors.html', destination: '/guides/alloy-comparison', permanent: true },
      { source: '/guides/ss304-vs-ss310-vs-inconel', destination: '/guides/alloy-comparison', permanent: true },
      { source: '/Chemical-Composition.html', destination: '/guides/alloy-comparison', permanent: true },
      { source: '/chemical-composition-of-refractory-anchors.html', destination: '/guides/alloy-comparison', permanent: true },
      { source: '/guides/alloy-chemical-composition', destination: '/guides/alloy-comparison', permanent: true },
      // Certificate PDFs moved out of the images folder (2026-11-26).
      { source: '/images/certificates/:file*', destination: '/documents/certificates/:file*', permanent: true },
      {
        source: '/images/santura-engineering-factory-tarapur-boisar.jpg',
        destination: '/images/company/santura-engineering-factory-tarapur-boisar.jpg',
        permanent: true
      },
      ...Object.entries(MOVED_PHOTOS).flatMap(([dir, files]) =>
        files.map((f) => ({ source: `/images/miscellaneous/${f}`, destination: `/images/${dir}/${f}`, permanent: true }))
      )
    ];
  }
};

export default withNextIntl(nextConfig);
