import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { Text } from '@learnverse/ui';
import { cn } from '@learnverse/utils';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { IMAGE_VIEWER_TONES, type ViewerImage } from './types';

export interface ViewerTransform {
  scale: number;
  x: number;
  y: number;
}

export const VIEWER_MIN_SCALE = 1;
export const VIEWER_MAX_SCALE = 4;

export interface ViewerStageProps {
  image: ViewerImage;
  transform: ViewerTransform;
  onTransformChange: (next: ViewerTransform) => void;
  /** Show annotation/hotspot layers. */
  showMarkers: boolean;
  /** Allow plain-wheel zoom (fullscreen); otherwise Ctrl/pinch only. */
  freeWheelZoom?: boolean;
  height?: number | string;
  className?: string;
}

function clampTransform(next: ViewerTransform, rect: DOMRect | undefined): ViewerTransform {
  const scale = Math.min(VIEWER_MAX_SCALE, Math.max(VIEWER_MIN_SCALE, next.scale));
  const maxX = rect ? ((scale - 1) * rect.width) / 2 : 0;
  const maxY = rect ? ((scale - 1) * rect.height) / 2 : 0;
  return {
    scale,
    x: Math.min(maxX, Math.max(-maxX, next.x)),
    y: Math.min(maxY, Math.max(-maxY, next.y)),
  };
}

/**
 * The zoomable/pannable canvas of the image viewer. Renders a raster `src`
 * or an inline `svg`, with annotation pins and interactive hotspots that
 * stay glued to the image at any zoom (markers counter-scale so they stay
 * a constant size).
 */
export function ViewerStage({
  image,
  transform,
  onTransformChange,
  showMarkers,
  freeWheelZoom = false,
  height = 320,
  className,
}: ViewerStageProps) {
  const reduceMotion = useReducedMotion();
  const stageRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef<{ pointerId: number; startX: number; startY: number; originX: number; originY: number } | null>(null);
  const [dragging, setDragging] = useState(false);
  const [activeHotspot, setActiveHotspot] = useState<string | null>(null);

  const zoomed = transform.scale > 1.01;

  // Wheel zoom needs a non-passive native listener to call preventDefault.
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const onWheel = (event: WheelEvent) => {
      if (!freeWheelZoom && !event.ctrlKey) return;
      event.preventDefault();
      const factor = event.deltaY < 0 ? 1.15 : 1 / 1.15;
      onTransformChange(
        clampTransform(
          { scale: transform.scale * factor, x: transform.x, y: transform.y },
          stage.getBoundingClientRect(),
        ),
      );
    };
    stage.addEventListener('wheel', onWheel, { passive: false });
    return () => stage.removeEventListener('wheel', onWheel);
  }, [freeWheelZoom, transform, onTransformChange]);

  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!zoomed) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      originX: transform.x,
      originY: transform.y,
    };
    setDragging(true);
  };

  const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    onTransformChange(
      clampTransform(
        {
          scale: transform.scale,
          x: drag.originX + (event.clientX - drag.startX),
          y: drag.originY + (event.clientY - drag.startY),
        },
        stageRef.current?.getBoundingClientRect(),
      ),
    );
  };

  const endDrag = () => {
    dragRef.current = null;
    setDragging(false);
  };

  const onDoubleClick = () => {
    onTransformChange(
      zoomed
        ? { scale: 1, x: 0, y: 0 }
        : clampTransform({ scale: 2, x: 0, y: 0 }, stageRef.current?.getBoundingClientRect()),
    );
  };

  const markerScale = 1 / transform.scale;

  return (
    <div
      ref={stageRef}
      className={cn(
        'relative flex touch-none items-center justify-center overflow-hidden rounded-xl border border-border/60 bg-background/40 select-none',
        zoomed ? (dragging ? 'cursor-grabbing' : 'cursor-grab') : 'cursor-zoom-in',
        className,
      )}
      style={{ height }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onDoubleClick={onDoubleClick}
    >
      <div
        className="relative max-h-full max-w-full will-change-transform"
        style={{
          transform: `translate(${transform.x}px, ${transform.y}px) scale(${transform.scale})`,
          transition: dragging || reduceMotion ? 'none' : 'transform 0.25s cubic-bezier(0.32, 0.72, 0, 1)',
        }}
      >
        {image.src ? (
          <img
            src={image.src}
            alt={image.alt}
            draggable={false}
            loading="lazy"
            decoding="async"
            className="block max-h-full max-w-full object-contain"
            style={{ maxHeight: typeof height === 'number' ? height - 16 : undefined }}
          />
        ) : (
          <div role="img" aria-label={image.alt} className="[&>svg]:block [&>svg]:max-w-full">
            {image.svg}
          </div>
        )}

        {showMarkers
          ? image.annotations?.map((annotation) => {
              const tone = IMAGE_VIEWER_TONES[annotation.tone ?? 'primary'];
              return (
                <span
                  key={annotation.id}
                  className="absolute z-10"
                  style={{ left: `${annotation.x}%`, top: `${annotation.y}%` }}
                >
                  <span
                    className="flex -translate-x-1.5 -translate-y-1.5 items-start"
                    style={{ transform: `scale(${markerScale})`, transformOrigin: 'top left' }}
                  >
                    <span className={cn('mt-0.5 h-3 w-3 shrink-0 rounded-full ring-2 ring-surface', tone.dot)} aria-hidden />
                    <span className="ml-1.5 max-w-[11rem] rounded-lg border border-border/70 bg-surface/95 px-2 py-1 text-caption font-medium leading-snug text-foreground shadow-sm">
                      {annotation.text}
                    </span>
                  </span>
                </span>
              );
            })
          : null}

        {showMarkers
          ? image.hotspots?.map((spot, index) => {
              const tone = IMAGE_VIEWER_TONES[spot.tone ?? 'primary'];
              const active = activeHotspot === spot.id;
              const align = spot.x < 30 ? 'left' : spot.x > 70 ? 'right' : 'center';
              return (
                <span
                  key={spot.id}
                  className="absolute z-20"
                  style={{ left: `${spot.x}%`, top: `${spot.y}%` }}
                >
                  <span
                    className="relative block"
                    style={{ transform: `translate(-50%, -50%) scale(${markerScale})` }}
                  >
                    <button
                      type="button"
                      onPointerDown={(event) => event.stopPropagation()}
                      onMouseEnter={() => setActiveHotspot(spot.id)}
                      onMouseLeave={() => setActiveHotspot((prev) => (prev === spot.id ? null : prev))}
                      onFocus={() => setActiveHotspot(spot.id)}
                      onBlur={() => setActiveHotspot((prev) => (prev === spot.id ? null : prev))}
                      onClick={() => setActiveHotspot((prev) => (prev === spot.id ? null : spot.id))}
                      aria-label={`${index + 1}: ${spot.label}`}
                      aria-describedby={active ? `${spot.id}-viewer-tip` : undefined}
                      className={cn(
                        'lv-focus-ring relative flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-bold shadow-md',
                        'transition-transform duration-200 hover:scale-110',
                        tone.dot,
                      )}
                    >
                      {!reduceMotion ? (
                        <motion.span
                          className={cn('absolute inset-0 rounded-full', tone.dot)}
                          animate={{ scale: [1, 1.6], opacity: [0.4, 0] }}
                          transition={{ duration: 2, repeat: Infinity, ease: 'easeOut', delay: index * 0.3 }}
                          aria-hidden
                        />
                      ) : null}
                      <span className="relative">{index + 1}</span>
                    </button>

                    <AnimatePresence>
                      {active ? (
                        <motion.span
                          id={`${spot.id}-viewer-tip`}
                          role="tooltip"
                          initial={reduceMotion ? false : { opacity: 0, y: 6, scale: 0.96 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={reduceMotion ? undefined : { opacity: 0, y: 4, scale: 0.98 }}
                          transition={{ duration: 0.16, ease: 'easeOut' }}
                          className={cn(
                            'absolute bottom-full z-30 mb-2 block w-48 rounded-xl border border-border/70 bg-surface p-2.5 shadow-lg',
                            align === 'left' && '-left-2',
                            align === 'center' && 'left-1/2 -translate-x-1/2',
                            align === 'right' && '-right-2',
                          )}
                        >
                          <Text size="caption" className={cn('block font-semibold', tone.text)}>
                            {spot.label}
                          </Text>
                          {spot.description ? (
                            <Text size="caption" className="mt-0.5 block leading-relaxed text-foreground-secondary">
                              {spot.description}
                            </Text>
                          ) : null}
                        </motion.span>
                      ) : null}
                    </AnimatePresence>
                  </span>
                </span>
              );
            })
          : null}
      </div>
    </div>
  );
}
