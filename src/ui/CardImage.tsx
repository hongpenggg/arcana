import { useState } from 'react';

export interface CardImageProps {
  src: string;
  alt: string;
  /** Shown on a drawn card face when the image cannot load. */
  fallbackLabel: string;
  className?: string;
  loading?: 'lazy' | 'eager';
  /** Intrinsic size, so space is held before the picture arrives. CSS still sets the drawn size. */
  width?: number;
  height?: number;
  /** Width-described alternatives, with `sizes`, so the browser can fetch a smaller file. */
  srcSet?: string;
  sizes?: string;
}

export function CardImage({ src, alt, fallbackLabel, className = '', loading = 'lazy', width = 420, height = 720, srcSet, sizes }: CardImageProps) {
  const [failed, setFailed] = useState<string | null>(null);
  if (failed === src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex aspect-[3/5] items-center justify-center rounded-md bg-surface p-[6%] text-ink ${className}`}
      >
        <div className="flex h-full w-full items-center justify-center rounded border border-muted p-2 text-center font-display text-sm leading-snug outline outline-1 -outline-offset-4 outline-rule">
          {fallbackLabel}
        </div>
      </div>
    );
  }
  return <img src={src} srcSet={srcSet} sizes={sizes} alt={alt} width={width} height={height} loading={loading} decoding="async" className={className} onError={() => setFailed(src)} />;
}
