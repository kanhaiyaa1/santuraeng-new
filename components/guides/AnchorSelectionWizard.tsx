'use client';

import { useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { getAlloy } from '@/lib/anchor-data';

// Four-question anchor selection. Rules: anchor height 75–85% of the lining with the tip at least 25 mm behind
// the hot face (and no more than 50 mm behind it for linings over 175 mm); spacing from published anchoring tables.

export type ProductRef = { slug: string; code: string | null; name: string };

const STEPS = {
  app: ['furnace', 'boiler', 'ladle', 'duct', 'rotaryKiln', 'fibre'],
  temp: ['t800', 't1000', 't1200', 't1400', 't1400plus'],
  lining: ['castable', 'twoComponent', 'plastic', 'fibre', 'brick'],
  thick: ['lt50', 't50', 't100', 't150', 't200', 'gt300']
} as const;
type StepKey = keyof typeof STEPS;
const ORDER: StepKey[] = ['app', 'temp', 'lining', 'thick'];
type Answers = Partial<Record<StepKey, string>>;

// Representative thickness (mm) used to show a worked anchor height for each band.
const BAND_T: Record<string, number | null> = { lt50: null, t50: 75, t100: 125, t150: 175, t200: 250, gt300: 350 };
const WALL: Record<string, [number, number] | null> = { lt50: null, t50: [150, 44], t100: [225, 20], t150: [225, 20], t200: [300, 11], gt300: null };
const ROOF: Record<string, [number, number] | null> = { lt50: null, t50: null, t100: [175, 33], t150: [175, 33], t200: [250, 16], gt300: [250, 16] };

type Pick = { type: string; slugs: string[]; calc: string | null; reason?: string };
type Rec = { primary: Pick; alternative: Pick | null; alloy: string; notes: string[]; castable: boolean };

function recommend(a: Required<Answers>): Rec {
  const notes: string[] = [];
  const thin = a.thick === 'lt50' || a.thick === 't50' || a.thick === 't100';
  let alloy = a.temp === 't800' ? 'ss304' : a.temp === 't1000' || a.temp === 't1200' ? 'ss310s' : 'inconel601';
  if (a.temp === 't1200') notes.push('tip1200');
  if (a.temp === 't1400' || a.temp === 't1400plus') notes.push('tipHigh');

  if (a.lining === 'fibre' || a.app === 'fibre') {
    notes.push('fibre');
    return { primary: { type: 'stud', slugs: ['sepl-24-fiber-stud-anchors', 'sepl-25-threaded-studs'], calc: 'stud' }, alternative: null, alloy, notes, castable: false };
  }
  if (a.lining === 'brick') {
    notes.push('brick');
    return {
      primary: { type: 'brick', slugs: ['sepl-01-brick-staples', 'sepl-02-brick-supports-consoles', 'sepl-03-brick-claws'], calc: null },
      alternative: { type: 'tieBack', slugs: ['sepl-05-tie-back-anchors'], calc: null, reason: 'tieBack' },
      alloy,
      notes,
      castable: false
    };
  }
  if (a.app === 'rotaryKiln') {
    if (alloy === 'ss304') alloy = 'ss310s';
    notes.push('kiln');
    return {
      primary: { type: 'v', slugs: ['sepl-07-v-anchors'], calc: 'v-round' },
      alternative: { type: 'moveable', slugs: ['sepl-15-moveable-anchors'], calc: null, reason: 'moveable' },
      alloy,
      notes,
      castable: true
    };
  }
  if (a.app === 'ladle') {
    alloy = a.temp === 't800' ? 'ss304' : 'ss310s';
    notes.push('ladle');
    return {
      primary: { type: 'bullhorn', slugs: ['sepl-08-corrugated-bullhorn-anchors'], calc: 'bullhorn' },
      alternative: { type: 'y', slugs: ['sepl-10-y-anchors-flat'], calc: 'y-flat', reason: 'yMedium' },
      alloy,
      notes,
      castable: true
    };
  }
  if (a.app === 'duct') {
    notes.push('duct');
    return {
      primary: { type: 'v', slugs: ['sepl-07-v-anchors'], calc: 'v-round' },
      alternative: { type: 'y', slugs: ['sepl-10-y-anchors-flat'], calc: 'y-flat', reason: 'yRoof' },
      alloy,
      notes,
      castable: true
    };
  }
  if (a.lining === 'plastic') notes.push('plastic');
  let primary: Pick;
  let alternative: Pick;
  if (a.lining === 'twoComponent') {
    notes.push('twoComponent');
    primary = { type: 'y', slugs: ['sepl-10-y-anchors-flat'], calc: 'y-flat' };
    alternative = { type: 'h', slugs: ['sepl-09-corrugated-h-anchors'], calc: 'h-anchor', reason: 'hDense' };
  } else if (thin) {
    primary = { type: 'v', slugs: ['sepl-07-v-anchors'], calc: 'v-round' };
    alternative = { type: 'h', slugs: ['sepl-09-corrugated-h-anchors'], calc: 'h-anchor', reason: 'hDense' };
    if (a.app === 'furnace') notes.push('roofY');
  } else {
    primary = { type: 'y', slugs: ['sepl-10-y-anchors-flat'], calc: 'y-flat' };
    alternative = { type: 'bullhorn', slugs: ['sepl-08-corrugated-bullhorn-anchors'], calc: 'bullhorn', reason: 'bullhornThick' };
  }
  if (a.app === 'boiler') {
    notes.push('boiler');
    alternative = { type: 'strip', slugs: ['sepl-18-strip-corrugated-anchors'], calc: null, reason: 'stripTube' };
  }
  return { primary, alternative, alloy, notes, castable: true };
}

function heightFor(band: string): [number, number] | null {
  const T = BAND_T[band];
  if (!T) return null;
  let max = Math.min(0.85 * T, T - 25);
  let min = Math.min(0.75 * T, max);
  if (T > 175) min = Math.max(min, T - 50);
  if (min > max) min = max = T - 50;
  return [Math.round(min), Math.round(max)];
}

export default function AnchorSelectionWizard({ products }: { products: Record<string, ProductRef> }) {
  const t = useTranslations('selectionGuidePage.wizard');
  const locale = useLocale();
  const nf = (n: number) => new Intl.NumberFormat(locale).format(n);
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Answers>({});

  const done = step >= ORDER.length;
  const key = ORDER[Math.min(step, ORDER.length - 1)];
  const rec = done ? recommend(answers as Required<Answers>) : null;

  const choose = (v: string) => {
    setAnswers((s) => ({ ...s, [key]: v }));
    setStep((s) => s + 1);
  };
  const reset = () => {
    setAnswers({});
    setStep(0);
  };

  const productLinks = (slugs: string[]) => (
    <ul className="mt-2 space-y-1">
      {slugs.map((s) => {
        const p = products[s];
        return p ? (
          <li key={s}>
            <Link href={`/products/${s}`} className="text-sm font-semibold text-brand-500 hover:text-brand-600">
              <span dir="ltr">{p.code}</span> {p.name} <span aria-hidden="true" className="inline-block rtl:rotate-180">→</span>
            </Link>
          </li>
        ) : null;
      })}
    </ul>
  );

  const calcHref = (pick: Pick, alloy: string, h: [number, number] | null) => {
    if (!pick.calc) return null;
    const q = new URLSearchParams({ type: pick.calc, alloy });
    if (h && pick.calc !== 'stud') q.set('arm', String(h[1]));
    return `/tools/anchor-weight-calculator?${q.toString()}`;
  };

  const height = rec?.castable && answers.thick ? heightFor(answers.thick) : null;
  const wall = answers.thick ? WALL[answers.thick] : null;
  const roof = answers.thick ? ROOF[answers.thick] : null;
  const alloyDef = rec ? getAlloy(rec.alloy) : null;

  return (
    <div className="rounded-lg border border-line bg-white">
      <div className="border-b border-line px-6 py-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm font-semibold text-ink">{done ? t('resultTitle') : t('stepOf', { n: step + 1, total: ORDER.length })}</p>
          {step > 0 ? (
            <button type="button" onClick={reset} className="text-sm font-semibold text-brand-500 hover:text-brand-600">
              {t('startOver')}
            </button>
          ) : null}
        </div>
        <ol className="mt-3 grid grid-cols-4 gap-2" aria-hidden="true">
          {ORDER.map((k, i) => (
            <li key={k} className={`h-1.5 rounded-full ${i < step ? 'bg-brand-500' : i === step ? 'bg-brand-500/40' : 'bg-line'}`} />
          ))}
        </ol>
      </div>

      {!done ? (
        <div className="p-6">
          <h3 className="text-xl font-bold text-ink">{t(`q.${key}`)}</h3>
          <ul className="mt-5 grid gap-3 sm:grid-cols-2">
            {STEPS[key].map((v) => (
              <li key={v}>
                <button
                  type="button"
                  onClick={() => choose(v)}
                  aria-pressed={answers[key] === v}
                  className={`flex w-full items-center justify-between gap-3 rounded-lg border px-4 py-3 text-start text-sm font-medium transition hover:border-brand-500 hover:text-brand-500 ${answers[key] === v ? 'border-brand-500 bg-brand-50 text-ink' : 'border-line text-ink'}`}
                >
                  <span>{t(`o.${key}.${v}`)}</span>
                  <span aria-hidden="true" className="text-brand-500">→</span>
                </button>
              </li>
            ))}
          </ul>
          {step > 0 ? (
            <button type="button" onClick={() => setStep((s) => s - 1)} className="mt-6 text-sm font-semibold text-ink-body hover:text-ink">
              ← {t('back')}
            </button>
          ) : null}
        </div>
      ) : rec && alloyDef ? (
        <div className="p-6" aria-live="polite">
          <p className="text-sm text-ink-muted">
            {ORDER.map((k) => t(`o.${k}.${answers[k]}`)).join(' · ')}
          </p>
          <div className="mt-5 grid gap-6 lg:grid-cols-5">
            <div className="rounded-lg border border-brand-500/30 bg-brand-50 p-5 lg:col-span-3">
              <h3 className="text-sm font-semibold uppercase tracking-wide text-ink-muted">{t('primary')}</h3>
              <p className="mt-2 text-2xl font-bold text-ink">{t(`types.${rec.primary.type}`)}</p>
              {productLinks(rec.primary.slugs)}
              <dl className="mt-5 grid gap-4 text-sm sm:grid-cols-2">
                <div>
                  <dt className="text-ink-muted">{t('alloy')}</dt>
                  <dd className="font-semibold text-ink">
                    <span dir="ltr">{alloyDef.label}</span>{' '}
                    {alloyDef.maxC ? <span className="font-normal text-ink-body">({t('maxTip', { c: nf(alloyDef.maxC) })})</span> : null}
                  </dd>
                </div>
                {rec.castable ? (
                  <div>
                    <dt className="text-ink-muted">{t('height')}</dt>
                    <dd className="font-semibold text-ink">
                      {height
                        ? t('heightValue', { t: nf(BAND_T[answers.thick!]!), range: height[0] === height[1] ? nf(height[0]) : `${nf(height[0])}–${nf(height[1])}` })
                        : t('heightThin')}
                    </dd>
                  </div>
                ) : null}
                {rec.castable ? (
                  <div className="sm:col-span-2">
                    <dt className="text-ink-muted">{t('spacing')}</dt>
                    <dd className="text-ink">
                      <span className="block">{t('walls')}: {wall ? t('spacingValue', { mm: nf(wall[0]), n: nf(wall[1]) }) : t('spacingNone')}</span>
                      <span className="block">{t('roof')}: {roof ? t('spacingValue', { mm: nf(roof[0]), n: nf(roof[1]) }) : t('spacingNone')}</span>
                    </dd>
                  </div>
                ) : null}
              </dl>
              {calcHref(rec.primary, rec.alloy, height) ? (
                <Link href={calcHref(rec.primary, rec.alloy, height)!} className="mt-5 inline-block text-sm font-semibold text-brand-500 hover:text-brand-600">
                  {t('calcWeight')} →
                </Link>
              ) : null}
            </div>
            <div className="space-y-5 lg:col-span-2">
              {rec.alternative ? (
                <div className="rounded-lg border border-line p-5">
                  <h3 className="text-sm font-semibold uppercase tracking-wide text-ink-muted">{t('alternative')}</h3>
                  <p className="mt-2 text-lg font-bold text-ink">{t(`types.${rec.alternative.type}`)}</p>
                  <p className="mt-1 text-sm leading-relaxed text-ink-body">
                    <span className="font-semibold text-ink">{t('whenToUse')}</span> {t(`reasons.${rec.alternative.reason}`)}
                  </p>
                  {productLinks(rec.alternative.slugs)}
                </div>
              ) : null}
              <div className="rounded-lg border border-line p-5">
                <h3 className="text-sm font-semibold uppercase tracking-wide text-ink-muted">{t('notes')}</h3>
                <ul className="mt-3 space-y-2 text-sm leading-relaxed text-ink-body">
                  {[...rec.notes.map((n) => t(`noteText.${n}`)), t('noteText.alloy'), t('noteText.consult')].map((n) => (
                    <li key={n} className="flex gap-2">
                      <span className="text-brand-500" aria-hidden="true">•</span>
                      <span>{n}</span>
                    </li>
                  ))}
                </ul>
                <Link href="/contact" className="mt-4 inline-block text-sm font-semibold text-brand-500 hover:text-brand-600">
                  {t('contact')} →
                </Link>
              </div>
            </div>
          </div>
          <button type="button" onClick={reset} className="mt-6 rounded-md border border-line px-4 py-2 text-sm font-semibold text-ink hover:border-brand-500 hover:text-brand-500">
            {t('startOver')}
          </button>
        </div>
      ) : null}
    </div>
  );
}
