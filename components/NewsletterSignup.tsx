'use client';

import { useId, useState, type FormEvent } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Link, usePathname } from '@/i18n/navigation';
import { supabase } from '@/lib/supabase';

type Status = 'idle' | 'submitting' | 'success' | 'duplicate' | 'error';

const inputClasses =
  'min-w-0 flex-1 rounded-md border border-line bg-white px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-brand-500/20';

/** Newsletter signup (footer). Consent-based under the privacy policy; stores email, locale and source page. */
export default function NewsletterSignup() {
  const t = useTranslations('newsletter');
  const [status, setStatus] = useState<Status>('idle');
  const locale = useLocale();
  const pathname = usePathname();
  const id = useId();

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus('submitting');

    const form = event.currentTarget;
    const email = String(new FormData(form).get('email') ?? '').trim().toLowerCase();

    const { error } = await supabase.from('newsletter_subscribers').insert({
      email,
      locale,
      source_page: pathname
    });

    if (!error) {
      setStatus('success');
      form.reset();
      return;
    }

    setStatus(error.code === '23505' ? 'duplicate' : 'error');
  }

  if (status === 'success') {
    return (
      <p role="status" className="text-sm font-medium text-green-700">
        {t('success')}
      </p>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="w-full">
      <div className="flex flex-wrap gap-3">
        <label htmlFor={`${id}-email`} className="sr-only">
          {t('emailLabel')}
        </label>
        <input
          id={`${id}-email`}
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder={t('placeholder')}
          aria-describedby={`${id}-consent`}
          className={inputClasses}
        />
        <button
          type="submit"
          disabled={status === 'submitting'}
          className="inline-flex items-center justify-center rounded-md bg-brand-500 px-5 py-2 text-sm font-semibold text-white hover:bg-brand-600 disabled:opacity-50"
        >
          {status === 'submitting' ? t('submitting') : t('submit')}
        </button>
      </div>
      <p id={`${id}-consent`} className="mt-2 text-xs text-ink-muted">
        {t('consent')}{' '}
        <Link href="/privacy-policy" className="underline hover:text-brand-500">
          {t('privacyLink')}
        </Link>
      </p>
      <div aria-live="polite">
        {status === 'duplicate' && <p className="mt-2 text-sm text-ink-body">{t('duplicate')}</p>}
        {status === 'error' && <p className="mt-2 text-sm text-red-600">{t('error')}</p>}
      </div>
    </form>
  );
}
