import { useEffect, useRef, useState, type ImgHTMLAttributes, type ReactNode } from 'react';
import { cn } from '../lib/cn.js';
import { EmptyBoxIllustration } from './illustrations/illustrations.js';

export interface LazyImageProps extends ImgHTMLAttributes<HTMLImageElement> {
  src: string;
  alt: string;
  /** Reserved aspect ratio to prevent layout shift. */
  ratio?: 'auto' | 'video' | 'square' | 'wide' | 'portrait';
  /** Rendered when the image fails to load; defaults to a styled illustration. */
  fallback?: ReactNode;
  /** Extra classes for the wrapper element. */
  wrapperClassName?: string;
  /** Root margin for the intersection observer pre-loading window. */
  preloadMargin?: string;
}

const ratios = {
  auto: '',
  video: 'aspect-video',
  square: 'aspect-square',
  wide: 'aspect-[21/9]',
  portrait: 'aspect-[3/4]',
} as const;

/**
 * LazyImage — the platform's standard image element:
 * - defers loading until near the viewport (IntersectionObserver + native lazy)
 * - reserves space via aspect ratio (no layout shift)
 * - fades in when decoded
 * - swaps to a style-consistent illustration on error (never a gray box)
 */
export function LazyImage({
  src,
  alt,
  ratio = 'auto',
  fallback,
  wrapperClassName,
  preloadMargin = '200px',
  className,
  ...props
}: LazyImageProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [nearViewport, setNearViewport] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (typeof IntersectionObserver === 'undefined') {
      setNearViewport(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setNearViewport(true);
          observer.disconnect();
        }
      },
      { rootMargin: preloadMargin },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [preloadMargin]);

  return (
    <div
      ref={ref}
      className={cn('relative overflow-hidden bg-background-subtle/60', ratios[ratio], wrapperClassName)}
    >
      {failed ? (
        <div className="flex h-full w-full items-center justify-center p-6" role="img" aria-label={alt}>
          {fallback ?? <EmptyBoxIllustration className="max-h-full w-auto max-w-[70%]" />}
        </div>
      ) : nearViewport ? (
        <img
          src={src}
          alt={alt}
          loading="lazy"
          decoding="async"
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
          className={cn(
            'h-full w-full object-cover transition-opacity duration-slow ease-default',
            loaded ? 'opacity-100' : 'opacity-0',
            className,
          )}
          {...props}
        />
      ) : null}
    </div>
  );
}
