// Shared data for the anchor guides and the weight calculator (language-neutral; labels live in messages/*.json).
// Densities: ASTM / producer datasheets. Max anchor-tip temperatures: published refractory anchoring guidance,
// adopted site-wide (304 816 °C, 309 871 °C, 310S 927 °C, Inconel 625 982 °C, Inconel 601 1,093 °C).
// 253MA is given at its producer's maximum service temperature in air (1,150 °C). Grades with no published
// anchor-tip limit in that guidance (CS, 314, 330, Inconel 600) show no figure rather than an invented one.
// onRequest: not a standard catalogue grade; supplied to order.

export type AlloyGroup = 'carbon' | 'stainless' | 'nickel';

export type Alloy = {
  key: string;
  label: string;
  uns: string | null;
  density: number; // g/cm³
  maxC: number | null;
  maxF: number | null;
  group: AlloyGroup;
  onRequest: boolean;
};

export const ALLOYS: Alloy[] = [
  { key: 'cs', label: 'Carbon steel (CS)', uns: null, density: 7.85, maxC: null, maxF: null, group: 'carbon', onRequest: false },
  { key: 'ss304', label: 'SS 304', uns: 'S30400', density: 7.93, maxC: 816, maxF: 1500, group: 'stainless', onRequest: false },
  { key: 'ss304l', label: 'SS 304L', uns: 'S30403', density: 7.93, maxC: 816, maxF: 1500, group: 'stainless', onRequest: true },
  { key: 'ss309s', label: 'SS 309S', uns: 'S30908', density: 7.98, maxC: 871, maxF: 1600, group: 'stainless', onRequest: false },
  { key: 'ss310s', label: 'SS 310S', uns: 'S31008', density: 7.98, maxC: 927, maxF: 1700, group: 'stainless', onRequest: false },
  { key: 'ss314', label: 'SS 314', uns: 'S31400', density: 7.72, maxC: null, maxF: null, group: 'stainless', onRequest: false },
  { key: 'ss316', label: 'SS 316', uns: 'S31600', density: 7.98, maxC: 816, maxF: 1500, group: 'stainless', onRequest: false },
  { key: 'ss316l', label: 'SS 316L', uns: 'S31603', density: 7.98, maxC: 816, maxF: 1500, group: 'stainless', onRequest: true },
  { key: 'ss321', label: 'SS 321', uns: 'S32100', density: 7.93, maxC: 816, maxF: 1500, group: 'stainless', onRequest: false },
  { key: 'ss330', label: 'SS 330', uns: 'N08330', density: 8.08, maxC: null, maxF: null, group: 'stainless', onRequest: false },
  { key: 'ss347', label: 'SS 347', uns: 'S34700', density: 7.98, maxC: 816, maxF: 1500, group: 'stainless', onRequest: true },
  { key: 'ss253ma', label: '253MA', uns: 'S30815', density: 7.8, maxC: 1150, maxF: 2102, group: 'stainless', onRequest: false },
  { key: 'incoloy800', label: 'Incoloy 800', uns: 'N08800', density: 7.94, maxC: 816, maxF: 1500, group: 'nickel', onRequest: false },
  { key: 'inconel600', label: 'Inconel 600', uns: 'N06600', density: 8.47, maxC: null, maxF: null, group: 'nickel', onRequest: false },
  { key: 'inconel601', label: 'Inconel 601', uns: 'N06601', density: 8.11, maxC: 1093, maxF: 2000, group: 'nickel', onRequest: false },
  { key: 'inconel625', label: 'Inconel 625', uns: 'N06625', density: 8.44, maxC: 982, maxF: 1800, group: 'nickel', onRequest: true }
];

export const getAlloy = (key: string) => ALLOYS.find((a) => a.key === key);

export type CalcSection = 'round' | 'flat';

// Anchor types in the weight calculator (ported from the old site's calculator).
// Weight = cross-section × (arm length × legs + weld leg) × density.
export const CALC_TYPES: { key: string; code: string | null; slug: string | null; section: CalcSection; legs: number }[] = [
  { key: 'v-round', code: 'SEPL-07', slug: 'sepl-07-v-anchors', section: 'round', legs: 2 },
  { key: 'y-round', code: 'SEPL-17', slug: 'sepl-17-round-y-anchors', section: 'round', legs: 3 },
  { key: 'y-flat', code: 'SEPL-10', slug: 'sepl-10-y-anchors-flat', section: 'flat', legs: 3 },
  { key: 'split-y', code: 'SEPL-06', slug: 'sepl-06-split-y-anchors', section: 'flat', legs: 3 },
  { key: 'bullhorn', code: 'SEPL-08', slug: 'sepl-08-corrugated-bullhorn-anchors', section: 'round', legs: 4 },
  { key: 'corrugated-v', code: 'SEPL-13', slug: 'sepl-13-corrugated-v-round-anchors', section: 'round', legs: 2 },
  { key: 'h-anchor', code: 'SEPL-09', slug: 'sepl-09-corrugated-h-anchors', section: 'flat', legs: 4 },
  { key: 'stud', code: 'SEPL-24/25', slug: 'sepl-24-fiber-stud-anchors', section: 'round', legs: 1 },
  { key: 'custom-round', code: null, slug: null, section: 'round', legs: 2 },
  { key: 'custom-flat', code: null, slug: null, section: 'flat', legs: 2 }
];

// Message keys cannot contain dashes conveniently, so map type keys to camelCase.
export const typeMsgKey = (key: string) => key.replace(/-([a-z])/g, (_, c: string) => c.toUpperCase());

export const LB_PER_IN3_PER_G_CM3 = 0.0361273;
export const LB_PER_KG = 2.20462;

// Compositions: ASTM A240 (stainless steels) and producer datasheets (nickel alloys), % by weight.
// Max anchor-tip temperatures: published refractory anchoring guidance (see lib/anchor-data.ts).
export type CompareAlloy = {
  key: string;
  label: string;
  uns: string;
  cr: string;
  ni: string;
  fe: string; // 'bal' is translated
  mo: string;
  c: string;
  other: string;
  density: number;
  maxC: number;
  maxF: number;
  cost: number;
  onRequest: boolean;
};

export const COMPARE: CompareAlloy[] = [
  { key: 'ss304', label: 'SS 304', uns: 'S30400', cr: '18–20', ni: '8–10.5', fe: 'bal', mo: '—', c: '0.08', other: '—', density: 7.93, maxC: 816, maxF: 1500, cost: 1, onRequest: false },
  { key: 'ss304l', label: 'SS 304L', uns: 'S30403', cr: '18–20', ni: '8–12', fe: 'bal', mo: '—', c: '0.03', other: '—', density: 7.93, maxC: 816, maxF: 1500, cost: 1, onRequest: true },
  { key: 'ss310s', label: 'SS 310S', uns: 'S31008', cr: '24–26', ni: '19–22', fe: 'bal', mo: '—', c: '0.08', other: '—', density: 7.98, maxC: 927, maxF: 1700, cost: 2, onRequest: false },
  { key: 'ss316', label: 'SS 316', uns: 'S31600', cr: '16–18', ni: '10–14', fe: 'bal', mo: '2–3', c: '0.08', other: '—', density: 7.98, maxC: 816, maxF: 1500, cost: 2, onRequest: false },
  { key: 'ss321', label: 'SS 321', uns: 'S32100', cr: '17–19', ni: '9–12', fe: 'bal', mo: '—', c: '0.08', other: 'Ti ≥ 5 × (C + N)', density: 7.93, maxC: 816, maxF: 1500, cost: 2, onRequest: false },
  { key: 'ss347', label: 'SS 347', uns: 'S34700', cr: '17–19', ni: '9–13', fe: 'bal', mo: '—', c: '0.08', other: 'Nb ≥ 10 × C', density: 7.98, maxC: 816, maxF: 1500, cost: 2, onRequest: true },
  { key: 'incoloy800', label: 'Incoloy 800', uns: 'N08800', cr: '19–23', ni: '30–35', fe: '≥ 39.5', mo: '—', c: '0.10', other: 'Al 0.15–0.60, Ti 0.15–0.60', density: 7.94, maxC: 816, maxF: 1500, cost: 3, onRequest: false },
  { key: 'inconel601', label: 'Inconel 601', uns: 'N06601', cr: '21–25', ni: '≥ 58', fe: 'bal', mo: '—', c: '0.10', other: 'Al 1.0–1.7', density: 8.11, maxC: 1093, maxF: 2000, cost: 4, onRequest: false },
  { key: 'inconel625', label: 'Inconel 625', uns: 'N06625', cr: '20–23', ni: '≥ 58', fe: '≤ 5', mo: '8–10', c: '0.10', other: 'Nb 3.15–4.15', density: 8.44, maxC: 982, maxF: 1800, cost: 5, onRequest: true }
];
