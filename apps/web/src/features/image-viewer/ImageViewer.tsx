import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
} from 'react';
import { Text } from '@learnverse/ui';
import { cn } from '@learnverse/utils';
import { ChevronLeft, ChevronRight, Maximize2, Minimize2, RotateCcw, Tags, ZoomIn, ZoomOut, X } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useFocusTrap } from '../../hooks/useFocusTrap';
import { ViewerStage, VIEWER_MAX_SCALE, VIEWER_MIN_SCALE, type ViewerTransform } from './ViewerStage';
import type { ViewerImage } from './types';

export interface ImageViewerProps {
  images: ViewerImage[];
  initialIndex?: number;
  /** Inline stage height in px. Defaults to 320. */
  height?: number;
  className?: string;
}

const IDENTITY: ViewerTransform = { scale: 1, x: 0, y: 0 };

function ToolbarButton({
  label,
  onClick,
  disabled,
  pressed,
  children,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  pressed?: boolean;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      aria-pressed={pressed}
      className={cn(
        'lv-focus-ring flex h-8 w-8 items-center justify-center rounded-full border shadow-sm transition-colors',
        pressed
          ? 'border-primary/50 bg-primary/10 text-primary'
          : 'border-border/70 bg-surface text-foreground-muted hover:text-foreground',
        'disabled:opacity-40',
      )}
    >
      {children}
    </button>
  );
}

/**
 * Image Viewer — reusable gallery viewer for lesson illustrations. Zoom
 * (buttons, double-click, pinch/Ctrl+wheel), drag to pan, fullscreen with
 * focus trap, captions, always-on annotations, interactive hotspots, and
 * previous/next navigation with keyboard support. Renders raster images
 * (`src`) and inline SVG (`svg`) alike.
 */
export function ImageViewer({ images, initialIndex = 0, height = 320, className }: ImageViewerProps) {
  const reduceMotion = useReducedMotion();
  const [index, setIndex] = useState(() => Math.min(Math.max(initialIndex, 0), images.length - 1));
  const [transform, setTransform] = useState<ViewerTransform>(IDENTITY);
  const [showMarkers, setShowMarkers] = useState(true);
  const [fullscreen, setFullscreen] = useState(false);
  const overlayRef = useRef<HTMLDivElement | null>(null);

  useFocusTrap(fullscreen, overlayRef);

  const image = images[index];
  const zoomPct = Math.round(transform.scale * 100);

  const goTo = useCallback(
    (next: number) => {
      setIndex((next + images.length) % images.length);
      setTransform(IDENTITY);
    },
    [images.length],
  );

  const zoomBy = (factor: number) => {
    setTransform((prev) => {
      const scale = Math.min(VIEWER_MAX_SCALE, Math.max(VIEWER_MIN_SCALE, prev.scale * factor));
      return scale <= 1.01 ? IDENTITY : { ...prev, scale };
    });
  };

  // Fullscreen: lock page scroll and close on Escape.
  useEffect(() => {
    if (!fullscreen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setFullscreen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [fullscreen]);

  if (!image) return null;

  const onKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      goTo(index - 1);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      goTo(index + 1);
    } else if (event.key === '+' || event.key === '=') {
      zoomBy(1.25);
    } else if (event.key === '-') {
      zoomBy(1 / 1.25);
    } else if (event.key === '0') {
      setTransform(IDENTITY);
    }
  };

  const hasMarkers = Boolean(image.annotations?.length || image.hotspots?.length);

  const viewer = (inFullscreen: boolean) => (
    <div
      className={cn(
        'flex min-h-0 flex-col',
        !inFullscreen && 'rounded-2xl border border-border/60 bg-surface/70 p-4 shadow-sm backdrop-blur-sm',
        !inFullscreen && className,
      )}
      onKeyDown={onKeyDown}
    >
      {/* Toolbar */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1" role="group" aria-label="Zoom">
          <ToolbarButton label="Zoom out" onClick={() => zoomBy(1 / 1.25)} disabled={transform.scale <= VIEWER_MIN_SCALE}>
            <ZoomOut className="h-3.5 w-3.5" aria-hidden />
          </ToolbarButton>
          <span className="min-w-[3.25rem] text-center text-caption tabular-nums text-foreground-muted">
            {zoomPct}%
          </span>
          <ToolbarButton label="Zoom in" onClick={() => zoomBy(1.25)} disabled={transform.scale >= VIEWER_MAX_SCALE}>
            <ZoomIn className="h-3.5 w-3.5" aria-hidden />
          </ToolbarButton>
          <ToolbarButton label="Reset view" onClick={() => setTransform(IDENTITY)} disabled={transform.scale === 1}>
            <RotateCcw className="h-3.5 w-3.5" aria-hidden />
          </ToolbarButton>
        </div>
        <div className="flex items-center gap-1">
          {hasMarkers ? (
            <ToolbarButton
              label={showMarkers ? 'Hide labels' : 'Show labels'}
              onClick={() => setShowMarkers((s) => !s)}
              pressed={showMarkers}
            >
              <Tags className="h-3.5 w-3.5" aria-hidden />
            </ToolbarButton>
          ) : null}
          <ToolbarButton
            label={inFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
            onClick={() => setFullscreen(!inFullscreen)}
          >
            {inFullscreen ? <Minimize2 className="h-3.5 w-3.5" aria-hidden /> : <Maximize2 className="h-3.5 w-3.5" aria-hidden />}
          </ToolbarButton>
        </div>
      </div>

      {/* Stage + side navigation */}
      <div className="relative min-h-0 flex-1">
        <ViewerStage
          image={image}
          transform={transform}
          onTransformChange={setTransform}
          showMarkers={showMarkers}
          freeWheelZoom={inFullscreen}
          height={inFullscreen ? '100%' : height}
        />
        {images.length > 1 ? (
          <>
            <button
              type="button"
              onClick={() => goTo(index - 1)}
              aria-label="Previous image"
              className="lv-focus-ring absolute left-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-border/70 bg-surface/90 text-foreground-muted shadow-md backdrop-blur-sm transition-colors hover:text-foreground"
            >
              <ChevronLeft className="h-[18px] w-[18px]" aria-hidden />
            </button>
            <button
              type="button"
              onClick={() => goTo(index + 1)}
              aria-label="Next image"
              className="lv-focus-ring absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-border/70 bg-surface/90 text-foreground-muted shadow-md backdrop-blur-sm transition-colors hover:text-foreground"
            >
              <ChevronRight className="h-[18px] w-[18px]" aria-hidden />
            </button>
          </>
        ) : null}
      </div>

      {/* Caption + counter */}
      <div className="mt-3 flex items-start justify-between gap-3" aria-live="polite">
        <div className="min-w-0">
          {image.caption ? (
            <Text size="sm" className="leading-relaxed text-foreground-secondary">
              {image.caption}
            </Text>
          ) : null}
        </div>
        {images.length > 1 ? (
          <Text size="caption" className="shrink-0 tabular-nums text-foreground-muted">
            {index + 1} / {images.length}
          </Text>
        ) : null}
      </div>
    </div>
  );

  return (
    <>
      {viewer(false)}

      <AnimatePresence>
        {fullscreen ? (
          <motion.div
            ref={overlayRef}
            role="dialog"
            aria-modal="true"
            aria-label={image.alt}
            initial={reduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reduceMotion ? undefined : { opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 flex flex-col bg-background/95 p-4 backdrop-blur-md sm:p-6"
          >
            <div className="mb-2 flex justify-end">
              <button
                type="button"
                onClick={() => setFullscreen(false)}
                aria-label="Close fullscreen"
                className="lv-focus-ring flex h-9 w-9 items-center justify-center rounded-full border border-border/70 bg-surface text-foreground-muted shadow-sm transition-colors hover:text-foreground"
              >
                <X className="h-4 w-4" aria-hidden />
              </button>
            </div>
            <div className="min-h-0 flex-1">{viewer(true)}</div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
