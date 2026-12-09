'use client';

import { useEffect, useMemo, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { ALLOYS, CALC_TYPES, LB_PER_IN3_PER_G_CM3, LB_PER_KG, getAlloy, typeMsgKey } from '@/lib/anchor-data';

// Port of the old site's calculator: weight = cross-section × (arm length × legs + weld leg) × density.
// Dimensions are kept as strings in the current unit system so typing is never disturbed by rounding.

type Units = 'metric' | 'imperial';
type Dims = { dia: string; width: string; thick: string; arm: string; weld: string };

const MM_PER_IN = 25.4;
const DEFAULTS_MM = { dia: 8, width: 25, thick: 3, arm: 75, weld: 30 };

const inputClasses =
  'mt-1 w-full rounded-md border border-line bg-white px-3 py-2 text-sm text-ink focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20';
const labelClasses = 'block text-sm font-medium text-ink-body';
const hintClasses = 'mt-1 block text-xs text-ink-muted';

const fmtDim = (mm: number, units: Units) => (units === 'metric' ? String(Math.round(mm * 10) / 10) : String(Math.round((mm / MM_PER_IN) * 1000) / 1000));

export default function AnchorWeightCalculator() {
  const t = useTranslations('weightCalcPage.calc');
  const tt = useTranslations('weightCalcPage.types');
  const locale = useLocale();
  const nf = (n: number, d: number) => new Intl.NumberFormat(locale, { minimumFractionDigits: d, maximumFractionDigits: d }).format(n);

  const [type, setType] = useState('v-round');
  const [alloy, setAlloy] = useState('ss304');
  const [qty, setQty] = useState('100');
  const [legs, setLegs] = useState(2);
  const [units, setUnits] = useState<Units>('metric');
  const [dims, setDims] = useState<Dims>({
    dia: String(DEFAULTS_MM.dia),
    width: String(DEFAULTS_MM.width),
    thick: String(DEFAULTS_MM.thick),
    arm: String(DEFAULTS_MM.arm),
    weld: String(DEFAULTS_MM.weld)
  });

  // Pre-fill from the query string (links from the anchor selection guide), values in mm.
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const qt = q.get('type');
    const ct = CALC_TYPES.find((c) => c.key === qt);
    if (ct) {
      setType(ct.key);
      setLegs(ct.legs);
    }
    const qa = q.get('alloy');
    if (qa && getAlloy(qa)) setAlloy(qa);
    const num = (k: string) => {
      const v = Number(q.get(k));
      return Number.isFinite(v) && v > 0 ? String(v) : null;
    };
    setDims((d) => ({
      dia: num('dia') ?? d.dia,
      width: num('width') ?? d.width,
      thick: num('thick') ?? d.thick,
      arm: num('arm') ?? d.arm,
      weld: q.has('weld') && Number(q.get('weld')) >= 0 ? String(Number(q.get('weld'))) : d.weld
    }));
    const qq = num('qty');
    if (qq) setQty(qq);
  }, []);

  const typeDef = CALC_TYPES.find((c) => c.key === type)!;
  const alloyDef = getAlloy(alloy)!;
  const isFlat = typeDef.section === 'flat';
  const lenUnit = units === 'metric' ? 'mm' : 'in';

  const onType = (k: string) => {
    setType(k);
    setLegs(CALC_TYPES.find((c) => c.key === k)!.legs);
  };

  const onUnits = (u: Units) => {
    if (u === units) return;
    const conv = (s: string) => {
      const v = parseFloat(s);
      if (!Number.isFinite(v)) return s;
      const mm = units === 'metric' ? v : v * MM_PER_IN;
      return fmtDim(mm, u);
    };
    setDims((d) => ({ dia: conv(d.dia), width: conv(d.width), thick: conv(d.thick), arm: conv(d.arm), weld: conv(d.weld) }));
    setUnits(u);
  };

  const r = useMemo(() => {
    const mm = (s: string) => {
      const v = parseFloat(s);
      if (!Number.isFinite(v) || v < 0) return 0;
      return units === 'metric' ? v : v * MM_PER_IN;
    };
    const area = isFlat ? mm(dims.width) * mm(dims.thick) : Math.PI * Math.pow(mm(dims.dia) / 2, 2); // mm²
    const length = mm(dims.arm) * legs + mm(dims.weld); // mm
    const volumeCm3 = (area * length) / 1000;
    const grams = volumeCm3 * alloyDef.density;
    const n = Math.max(0, Math.floor(Number(qty) || 0));
    return { area, length, volumeCm3, grams, n, totalKg: (grams * n) / 1000 };
  }, [dims, legs, qty, units, isFlat, alloyDef]);

  const unitWeight =
    units === 'metric'
      ? r.grams < 1000
        ? `${nf(r.grams, 1)} g`
        : `${nf(r.grams / 1000, 3)} kg`
      : r.grams < 453.592
        ? `${nf(r.grams / 28.3495, 2)} oz`
        : `${nf((r.grams / 1000) * LB_PER_KG, 3)} lb`;
  const unitWeightAlt = units === 'metric' ? `${nf((r.grams / 1000) * LB_PER_KG, 4)} lb` : `${nf(r.grams, 1)} g`;
  const total = units === 'metric' ? `${nf(r.totalKg, 2)} kg` : `${nf(r.totalKg * LB_PER_KG, 2)} lb`;
  const totalAlt = units === 'metric' ? `${nf(r.totalKg * LB_PER_KG, 2)} lb` : `${nf(r.totalKg, 2)} kg`;
  const wire = units === 'metric' ? `${nf(r.length, 0)} mm` : `${nf(r.length / MM_PER_IN, 2)} in`;
  const volume = units === 'metric' ? `${nf(r.volumeCm3, 2)} cm³` : `${nf(r.volumeCm3 / 16.387064, 3)} in³`;
  const density = units === 'metric' ? `${nf(alloyDef.density, 2)} g/cm³` : `${nf(alloyDef.density * LB_PER_IN3_PER_G_CM3, 3)} lb/in³`;

  const groups = (['carbon', 'stainless', 'nickel'] as const).map((g) => ({ g, items: ALLOYS.filter((a) => a.group === g) }));
  const dimField = (k: keyof Dims, label: string, hint: string, step: string) => (
    <label className={labelClasses} htmlFor={`awc-${k}`}>
      {label} <span className="font-normal text-ink-muted">({lenUnit})</span>
      <input
        id={`awc-${k}`}
        type="number"
        inputMode="decimal"
        min={0}
        step={units === 'metric' ? step : '0.01'}
        value={dims[k]}
        onChange={(e) => setDims((d) => ({ ...d, [k]: e.target.value }))}
        className={inputClasses}
      />
      <span className={hintClasses}>{hint}</span>
    </label>
  );

  return (
    <div className="rounded-lg border border-line bg-white">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-6 py-4">
        <h2 className="text-lg font-bold text-ink">{t('title')}</h2>
        <div role="group" aria-label={t('unitSystem')} className="inline-flex rounded-md border border-line p-0.5 text-sm">
          {(['metric', 'imperial'] as const).map((u) => (
            <button
              key={u}
              type="button"
              aria-pressed={units === u}
              onClick={() => onUnits(u)}
              className={`rounded px-3 py-1.5 font-semibold transition ${units === u ? 'bg-brand-500 text-white' : 'text-ink-body hover:text-ink'}`}
            >
              {t(u)}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-8 p-6 lg:grid-cols-5">
        <div className="grid gap-5 sm:grid-cols-2 lg:col-span-3">
          <label className={`${labelClasses} sm:col-span-2`} htmlFor="awc-type">
            {t('anchorType')}
            <select id="awc-type" value={type} onChange={(e) => onType(e.target.value)} className={inputClasses}>
              {CALC_TYPES.map((c) => (
                <option key={c.key} value={c.key}>
                  {c.code ? `${c.code} — ` : ''}
                  {tt(typeMsgKey(c.key))}
                </option>
              ))}
            </select>
          </label>
          <label className={labelClasses} htmlFor="awc-alloy">
            {t('alloy')}
            <select id="awc-alloy" value={alloy} onChange={(e) => setAlloy(e.target.value)} className={inputClasses}>
              {groups.map(({ g, items }) => (
                <optgroup key={g} label={t(`group.${g}`)}>
                  {items.map((a) => (
                    <option key={a.key} value={a.key}>
                      {a.key === 'cs' ? t('carbonSteel') : a.label}
                      {a.onRequest ? ` (${t('onRequest')})` : ''}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          </label>
          <label className={labelClasses} htmlFor="awc-qty">
            {t('quantity')} <span className="font-normal text-ink-muted">({t('pcs')})</span>
            <input id="awc-qty" type="number" min={1} step={1} value={qty} onChange={(e) => setQty(e.target.value)} className={inputClasses} />
          </label>
          {isFlat ? (
            <>
              {dimField('width', t('width'), t('widthHint'), '1')}
              {dimField('thick', t('thickness'), t('thicknessHint'), '0.5')}
            </>
          ) : (
            <div className="sm:col-span-2">{dimField('dia', t('wireDia'), t('wireDiaHint'), '0.5')}</div>
          )}
          {dimField('arm', t('armLength'), t('armLengthHint'), '5')}
          {dimField('weld', t('weldLeg'), t('weldLegHint'), '5')}
          <label className={`${labelClasses} sm:col-span-2`} htmlFor="awc-legs">
            {t('legs')}
            <select id="awc-legs" value={legs} onChange={(e) => setLegs(Number(e.target.value))} className={inputClasses}>
              {[1, 2, 3, 4].map((n) => (
                <option key={n} value={n}>
                  {t(`legsOption.${n}`)}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="lg:col-span-2" aria-live="polite">
          <div className="rounded-lg border border-brand-500/30 bg-brand-50 p-5">
            <h3 className="text-sm font-semibold uppercase tracking-wide text-ink-muted">{t('results')}</h3>
            <dl className="mt-4 space-y-4">
              <div>
                <dt className="text-sm text-ink-body">{t('unitWeight')}</dt>
                <dd className="text-3xl font-bold text-ink" dir="ltr">{unitWeight}</dd>
                <dd className="text-xs text-ink-muted" dir="ltr">{unitWeightAlt}</dd>
              </div>
              <div>
                <dt className="text-sm text-ink-body">{t('totalWeight', { qty: r.n })}</dt>
                <dd className="text-xl font-bold text-ink" dir="ltr">{total}</dd>
                <dd className="text-xs text-ink-muted" dir="ltr">{totalAlt}</dd>
              </div>
              <div className="grid grid-cols-2 gap-3 border-t border-brand-500/20 pt-4 text-sm">
                <div>
                  <dt className="text-ink-muted">{t('wireLength')}</dt>
                  <dd className="font-semibold text-ink" dir="ltr">{wire}</dd>
                </div>
                <div>
                  <dt className="text-ink-muted">{t('volume')}</dt>
                  <dd className="font-semibold text-ink" dir="ltr">{volume}</dd>
                </div>
                <div className="col-span-2">
                  <dt className="text-ink-muted">{t('density')}</dt>
                  <dd className="font-semibold text-ink">
                    <span dir="ltr">{alloyDef.key === 'cs' ? t('carbonSteel') : alloyDef.label} · {density}</span>
                  </dd>
                </div>
              </div>
            </dl>
          </div>
          <div className="mt-4 rounded-lg border border-line bg-surface-alt p-4 font-mono text-xs leading-relaxed text-ink-body" dir="ltr">
            <p>A = {isFlat ? `w × t = ${nf(r.area, 1)} mm²` : `π × (d/2)² = ${nf(r.area, 2)} mm²`}</p>
            <p>L = {t('formulaLength')} = {nf(r.length, 0)} mm</p>
            <p>V = A × L = {nf(r.volumeCm3, 3)} cm³</p>
            <p>m = V × ρ = {nf(r.volumeCm3, 3)} × {nf(alloyDef.density, 2)} = {nf(r.grams, 1)} g</p>
          </div>
          {typeDef.slug ? (
            <Link href={`/products/${typeDef.slug}`} className="mt-4 inline-block text-sm font-semibold text-brand-500 hover:text-brand-600">
              {t('viewProduct', { code: typeDef.code ?? '' })} →
            </Link>
          ) : null}
        </div>
      </div>
      <p className="border-t border-line px-6 py-4 text-xs leading-relaxed text-ink-muted">
        {t.rich('disclaimer', {
          link: (chunks) => (
            <Link href="/contact" className="font-semibold text-brand-500 hover:text-brand-600">
              {chunks}
            </Link>
          )
        })}
      </p>
    </div>
  );
}
