'use client';

import { useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { COMPARE, type CompareAlloy } from '@/lib/anchor-data';

const ROWS = ['uns', 'cr', 'ni', 'fe', 'mo', 'c', 'other', 'density', 'maxTemp', 'corrosion', 'cost', 'applications'] as const;
type Row = (typeof ROWS)[number];

export default function AlloyComparisonTable() {
  const t = useTranslations('alloyGuidePage.table');
  const locale = useLocale();
  const nf = (n: number, d: number) => new Intl.NumberFormat(locale, { minimumFractionDigits: d, maximumFractionDigits: d }).format(n);
  const [selected, setSelected] = useState<string[]>(COMPARE.map((a) => a.key));
  const [highlight, setHighlight] = useState<Row | null>('maxTemp');

  const toggle = (k: string) =>
    setSelected((s) => (s.includes(k) ? (s.length > 2 ? s.filter((x) => x !== k) : s) : COMPARE.filter((a) => a.key === k || s.includes(a.key)).map((a) => a.key)));

  const cols = COMPARE.filter((a) => selected.includes(a.key));

  const cell = (a: CompareAlloy, r: Row) => {
    switch (r) {
      case 'uns':
        return <span dir="ltr">{a.uns}</span>;
      case 'fe':
        return a.fe === 'bal' ? t('bal') : <span dir="ltr">{a.fe}</span>;
      case 'density':
        return <span dir="ltr">{nf(a.density, 2)}</span>;
      case 'maxTemp':
        return (
          <span dir="ltr" className="whitespace-nowrap">
            {nf(a.maxC, 0)} °C
            <span className="block text-xs text-ink-muted">{nf(a.maxF, 0)} °F</span>
          </span>
        );
      case 'corrosion':
        return t(`corrosion.${a.key}`);
      case 'cost':
        return <span aria-label={t('costAria', { n: a.cost })}>{'$'.repeat(a.cost)}</span>;
      case 'applications':
        return t(`applications.${a.key}`);
      default:
        return <span dir="ltr">{a[r]}</span>;
    }
  };

  return (
    <div>
      <fieldset className="rounded-lg border border-line bg-white p-4">
        <legend className="px-1 text-sm font-semibold text-ink">{t('filter')}</legend>
        <div className="flex flex-wrap gap-2">
          {COMPARE.map((a) => {
            const on = selected.includes(a.key);
            return (
              <label
                key={a.key}
                className={`inline-flex cursor-pointer items-center gap-2 rounded-full border px-3 py-1.5 text-sm transition ${on ? 'border-brand-500 bg-brand-50 text-ink' : 'border-line bg-white text-ink-muted'}`}
              >
                <input type="checkbox" className="accent-brand-500" checked={on} onChange={() => toggle(a.key)} disabled={on && selected.length <= 2} />
                <span dir="ltr">{a.label}</span>
              </label>
            );
          })}
        </div>
        <p className="mt-2 text-xs text-ink-muted">{t('filterHint')}</p>
      </fieldset>

      <div className="mt-4 overflow-x-auto rounded-lg border border-line">
        <table className="w-full divide-y divide-line bg-white" style={{ minWidth: `${12 + cols.length * 9}rem` }}>
          <thead className="bg-surface-alt">
            <tr>
              <th scope="col" className="sticky start-0 z-10 bg-surface-alt px-4 py-3 text-start text-xs font-semibold uppercase tracking-wide text-ink-muted">
                {t('property')}
              </th>
              {cols.map((a) => (
                <th key={a.key} scope="col" className="px-4 py-3 text-start align-bottom text-sm font-bold text-ink">
                  <span dir="ltr">{a.label}</span>
                  {a.onRequest ? <span className="mt-1 block text-xs font-medium text-ink-muted">{t('onRequest')}</span> : null}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {ROWS.map((r) => {
              const on = highlight === r;
              return (
                <tr key={r} className={on ? 'bg-brand-50' : undefined}>
                  <th scope="row" className={`sticky start-0 z-10 px-4 py-3 text-start align-top text-sm font-semibold text-ink ${on ? 'bg-brand-50' : 'bg-white'}`}>
                    <button type="button" aria-pressed={on} onClick={() => setHighlight(on ? null : r)} className="text-start hover:text-brand-500">
                      {t(`rows.${r}`)}
                    </button>
                  </th>
                  {cols.map((a) => (
                    <td key={a.key} className="px-4 py-3 align-top text-sm leading-relaxed text-ink-body">
                      {cell(a, r)}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-xs leading-relaxed text-ink-muted">{t('note')}</p>
    </div>
  );
}
