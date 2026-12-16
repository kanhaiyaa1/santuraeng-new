'use client';

import { useState, type ReactNode } from 'react';
import Image from 'next/image';

type Props = {
  /** Google Maps embed URL; only requested after the visitor clicks. */
  embedSrc: string;
  iframeTitle: string;
  /** Self-hosted static map (no third-party request on page load). */
  image: { src: string; alt: string };
  attribution: ReactNode;
  notice: ReactNode;
  buttonLabel: string;
};

/**
 * Click-to-load map (EU/GDPR): shows a self-hosted static map until the visitor chooses to load
 * Google Maps, so no request reaches Google (IP address, cookies) without that choice.
 * The choice is not stored; the map loads again only on the next click.
 */
export default function ConsentMap({ embedSrc, iframeTitle, image, attribution, notice, buttonLabel }: Props) {
  const [loaded, setLoaded] = useState(false);
  const frame = 'mt-4 h-80 w-full overflow-hidden rounded-lg sm:h-96';

  if (loaded) {
    return (
      <iframe
        title={iframeTitle}
        src={embedSrc}
        className={`${frame} border-0`}
        referrerPolicy="no-referrer-when-downgrade"
        allowFullScreen
      />
    );
  }

  return (
    <div className={`relative ${frame} border border-line bg-surface-alt`}>
      <Image src={image.src} alt={image.alt} fill sizes="(min-width: 1152px) 1104px, 100vw" className="object-cover" />
      <div className="absolute inset-x-0 bottom-0 flex flex-col items-start gap-3 bg-white/95 p-4 sm:inset-x-auto sm:bottom-4 sm:start-4 sm:max-w-md sm:rounded-lg sm:border sm:border-line sm:shadow-md">
        <p className="text-sm leading-relaxed text-ink-body">{notice}</p>
        <button
          type="button"
          onClick={() => setLoaded(true)}
          className="inline-flex items-center justify-center rounded-md bg-brand-500 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-600"
        >
          {buttonLabel}
        </button>
      </div>
      <p className="absolute end-0 top-0 rounded-es-md bg-white/85 px-2 py-0.5 text-[11px] text-ink-muted">{attribution}</p>
    </div>
  );
}
