import type { ReactNode } from 'react';
import { cn } from '../lib/cn.js';
import { motion, useEntrance, useReducedMotion, type MotionDivProps } from './motion-utils.js';

export interface ImageCardProps extends MotionDivProps {
  /** Image URL. Alternatively pass `visual` for a custom media node (SVG, illustration). */
  src?: string;
  alt?: string;
  visual?: ReactNode;
  ratio?: 'video' | 'square' | 'wide';
  title?: ReactNode;
  description?: ReactNode;
  /** Overlaid on the media area, bottom-aligned (badges, tags). */
  overlay?: ReactNode;
  footer?: ReactNode;
  /** Zoom the media slightly on hover. */
  interactive?: boolean;
  animated?: boolean;
}

const ratios = { video: 'aspect-video', square: 'aspect-square', wide: 'aspect-[21/9]' } as const;

/** Media-first card: image (or custom visual) with body and hover zoom. */
export function ImageCard({
  src,
  alt = '',
  visual,
  ratio = 'video',
  title,
  description,
  overlay,
  footer,
  interactive = true,
  animated = true,
  className,
  children,
  ...props
}: ImageCardProps) {
  const entrance = useEntrance(animated);
  const reduce = useReducedMotion();
  return (
    <motion.div
      {...entrance}
      className={cn(
        'group overflow-hidden rounded-lv-xl border border-border bg-surface shadow-lv transition-shadow duration-normal',
        interactive && 'hover:shadow-lv-lg',
        className,
      )}
      {...props}
    >
      <div className={cn('relative overflow-hidden bg-background-subtle', ratios[ratio])}>
        {visual ?? (src ? (
          <img
            src={src}
            alt={alt}
            loading="lazy"
            className={cn(
              'h-full w-full object-cover',
              interactive && !reduce && 'transition-transform duration-slower ease-out-expo group-hover:scale-105',
            )}
          />
        ) : null)}
        {overlay ? <div className="absolute inset-x-0 bottom-0 p-3">{overlay}</div> : null}
      </div>
      {title || description || children || footer ? (
        <div className="p-5">
          {title ? <h3 className="text-h4 text-foreground">{title}</h3> : null}
          {description ? <p className="mt-1 text-body-sm text-foreground-muted">{description}</p> : null}
          {children}
          {footer ? <div className="mt-4 flex items-center gap-3">{footer}</div> : null}
        </div>
      ) : null}
    </motion.div>
  );
}
