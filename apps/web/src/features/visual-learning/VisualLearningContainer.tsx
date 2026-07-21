import {
  Suspense,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
} from 'react';
import { Skeleton, Text } from '@learnverse/ui';
import { cn } from '@learnverse/utils';
import {
  Download,
  Loader2,
  Maximize2,
  Minimize2,
  NotebookPen,
  RotateCcw,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useFocusTrap } from '../../hooks/useFocusTrap';
import { VisualErrorBoundary } from './VisualErrorBoundary';
import { loadVisualNote, saveVisualNote, type VisualLearningItem } from './types';

export interface VisualLearningContainerProps {
  items: VisualLearningItem[];
  title?: string;
  /** Namespaces persisted notes, e.g. a lesson key. Defaults to 'visual-learning'. */
  storageKey?: string;
  defaultItemId?: string;
  /** Minimum stage height in px for the inline view. Defaults to 320. */
  minHeight?: number;
  className?: string;
}

const ZOOM_LEVELS = [0.6, 0.75, 0.9, 1, 1.15, 1.3, 1.5] as const;
const DEFAULT_ZOOM_INDEX = 3;

type DownloadState = 'idle' | 'working' | 'error';

function slugify(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') || 'visual';
}

function IconButton({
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

/** Design-system fallback while lazy visual content loads. */
function VisualPanelSkeleton() {
  return (
    <div className="space-y-3" aria-hidden>
      <Skeleton variant="text" width="45%" />
      <Skeleton variant="rectangular" height={220} />
      <Skeleton variant="text" width="70%" />
    </div>
  );
}

/**
 * Visual Learning Container — the main visual area of a lesson. Hosts any
 * mix of flowcharts, mind maps, timelines, memory diagrams, infographics,
 * and interactive diagrams behind animated tabs, with fullscreen, PNG
 * download, container zoom, and a per-visual notes panel persisted locally.
 */
export function VisualLearningContainer({
  items,
  title,
  storageKey = 'visual-learning',
  defaultItemId,
  minHeight = 320,
  className,
}: VisualLearningContainerProps) {
  const reduceMotion = useReducedMotion();
  const uid = useId().replace(/:/g, '');
  const [activeId, setActiveId] = useState(() => defaultItemId ?? items[0]?.id ?? '');
  const [zoomIndex, setZoomIndex] = useState(DEFAULT_ZOOM_INDEX);
  const [notesOpen, setNotesOpen] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [downloadState, setDownloadState] = useState<DownloadState>('idle');
  const [notes, setNotes] = useState<Record<string, string>>({});

  // Separate refs: the overlay stage unmounts on an exit animation delay,
  // so a shared ref could be nulled after the inline stage remounts.
  const inlineStageRef = useRef<HTMLDivElement | null>(null);
  const fullscreenStageRef = useRef<HTMLDivElement | null>(null);
  const overlayRef = useRef<HTMLDivElement | null>(null);
  useFocusTrap(fullscreen, overlayRef);

  const active = items.find((item) => item.id === activeId) ?? items[0];
  const zoom = ZOOM_LEVELS[zoomIndex]!;

  // Load the note for the active visual once, then keep edits in state.
  useEffect(() => {
    if (!active) return;
    setNotes((prev) =>
      active.id in prev ? prev : { ...prev, [active.id]: loadVisualNote(storageKey, active.id) },
    );
  }, [active, storageKey]);

  // Debounced persistence of the active note.
  const activeNote = active ? (notes[active.id] ?? '') : '';
  useEffect(() => {
    if (!active) return;
    const id = globalThis.setTimeout(() => saveVisualNote(storageKey, active.id, activeNote), 600);
    return () => globalThis.clearTimeout(id);
  }, [active, activeNote, storageKey]);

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

  const hasNote = useMemo(
    () => Boolean(active && (notes[active.id] ?? '').trim()),
    [active, notes],
  );

  if (!active) return null;

  const activeIndex = items.findIndex((item) => item.id === active.id);
  const tabId = (itemId: string, fs: boolean) => `${uid}${fs ? '-fs' : ''}-tab-${itemId}`;
  const panelId = (itemId: string, fs: boolean) => `${uid}${fs ? '-fs' : ''}-panel-${itemId}`;

  const selectTab = (id: string) => {
    setActiveId(id);
    setZoomIndex(DEFAULT_ZOOM_INDEX);
    setDownloadState('idle');
  };

  // Roving-tabindex arrow key navigation (WAI-ARIA tabs pattern).
  const handleTablistKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>, fs: boolean) => {
    let next = -1;
    if (event.key === 'ArrowRight') next = (activeIndex + 1) % items.length;
    else if (event.key === 'ArrowLeft') next = (activeIndex - 1 + items.length) % items.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = items.length - 1;
    if (next < 0) return;
    event.preventDefault();
    const item = items[next]!;
    selectTab(item.id);
    document.getElementById(tabId(item.id, fs))?.focus();
  };

  const download = async () => {
    const node = (fullscreen ? fullscreenStageRef : inlineStageRef).current;
    if (!node || downloadState === 'working') return;
    setDownloadState('working');
    try {
      // Loaded on demand so the exporter never weighs down the lesson bundle.
      const { toPng } = await import('html-to-image');
      const dataUrl = await toPng(node, {
        pixelRatio: 2,
        backgroundColor: getComputedStyle(document.body).backgroundColor,
      });
      const link = document.createElement('a');
      link.download = `${slugify(active.label)}.png`;
      link.href = dataUrl;
      link.click();
      setDownloadState('idle');
    } catch (error) {
      console.error('Visual download failed', error);
      setDownloadState('error');
    }
  };

  const body = (inFullscreen: boolean) => (
    <div className="flex min-h-0 flex-1 flex-col">
      {/* Tabs + toolbar */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div
          role="tablist"
          aria-label={title ?? 'Visual learning tabs'}
          onKeyDown={(event) => handleTablistKeyDown(event, inFullscreen)}
          className="flex max-w-full items-center gap-1 overflow-x-auto rounded-full border border-border/70 bg-background/50 p-1"
        >
          {items.map((item) => {
            const Icon = item.icon;
            const selected = item.id === active.id;
            return (
              <button
                key={item.id}
                id={tabId(item.id, inFullscreen)}
                type="button"
                role="tab"
                aria-selected={selected}
                aria-controls={panelId(item.id, inFullscreen)}
                tabIndex={selected ? 0 : -1}
                onClick={() => selectTab(item.id)}
                className={cn(
                  'lv-focus-ring relative flex h-8 shrink-0 items-center gap-1.5 rounded-full px-3 text-caption font-semibold transition-colors',
                  selected ? 'text-primary' : 'text-foreground-muted hover:text-foreground',
                )}
              >
                {selected ? (
                  <motion.span
                    layoutId={`${uid}-tab-pill${inFullscreen ? '-fs' : ''}`}
                    className="absolute inset-0 rounded-full bg-surface shadow-sm"
                    transition={
                      reduceMotion
                        ? { duration: 0 }
                        : { type: 'spring', stiffness: 400, damping: 32 }
                    }
                    aria-hidden
                  />
                ) : null}
                <span className="relative flex items-center gap-1.5">
                  {Icon ? <Icon className="h-3.5 w-3.5" aria-hidden /> : null}
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1">
          <div className="flex items-center gap-1" role="group" aria-label="Zoom">
            <IconButton
              label="Zoom out"
              onClick={() => setZoomIndex((z) => Math.max(0, z - 1))}
              disabled={zoomIndex === 0}
            >
              <ZoomOut className="h-3.5 w-3.5" aria-hidden />
            </IconButton>
            <span
              className="hidden min-w-[3rem] text-center text-caption tabular-nums text-foreground-muted sm:block"
              aria-live="polite"
            >
              {Math.round(zoom * 100)}%
            </span>
            <IconButton
              label="Zoom in"
              onClick={() => setZoomIndex((z) => Math.min(ZOOM_LEVELS.length - 1, z + 1))}
              disabled={zoomIndex === ZOOM_LEVELS.length - 1}
            >
              <ZoomIn className="h-3.5 w-3.5" aria-hidden />
            </IconButton>
            <IconButton
              label="Reset zoom"
              onClick={() => setZoomIndex(DEFAULT_ZOOM_INDEX)}
              disabled={zoomIndex === DEFAULT_ZOOM_INDEX}
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden />
            </IconButton>
          </div>
          <span className="mx-0.5 hidden h-4 w-px bg-border/70 sm:block" aria-hidden />
          <IconButton
            label="Download as image"
            onClick={() => void download()}
            disabled={downloadState === 'working'}
          >
            {downloadState === 'working' ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden />
            ) : (
              <Download className="h-3.5 w-3.5" aria-hidden />
            )}
          </IconButton>
          <IconButton
            label={notesOpen ? 'Hide notes' : hasNote ? 'Show notes (has content)' : 'Show notes'}
            onClick={() => setNotesOpen((open) => !open)}
            pressed={notesOpen}
          >
            <span className="relative flex">
              <NotebookPen className="h-3.5 w-3.5" aria-hidden />
              {hasNote && !notesOpen ? (
                <span className="absolute -right-1 -top-1 h-1.5 w-1.5 rounded-full bg-primary" aria-hidden />
              ) : null}
            </span>
          </IconButton>
          <IconButton
            label={inFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
            onClick={() => setFullscreen(!inFullscreen)}
          >
            {inFullscreen ? (
              <Minimize2 className="h-3.5 w-3.5" aria-hidden />
            ) : (
              <Maximize2 className="h-3.5 w-3.5" aria-hidden />
            )}
          </IconButton>
        </div>
      </div>

      {downloadState === 'error' ? (
        <Text size="caption" role="alert" className="mb-2 text-error">
          The image download failed. Please try again.
        </Text>
      ) : null}
      <span className="sr-only" role="status">
        {downloadState === 'working' ? 'Preparing image download…' : ''}
      </span>

      {/* Stage + notes */}
      <div
        className={cn(
          'grid min-h-0 flex-1 gap-3',
          notesOpen && 'lg:grid-cols-[minmax(0,1fr)_280px]',
        )}
      >
        <div
          className="min-h-0 overflow-auto rounded-xl border border-border/60 bg-background/40"
          style={{ minHeight: inFullscreen ? undefined : minHeight }}
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={active.id}
              id={panelId(active.id, inFullscreen)}
              role="tabpanel"
              aria-labelledby={tabId(active.id, inFullscreen)}
              initial={reduceMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduceMotion ? undefined : { opacity: 0, y: -6 }}
              transition={{ duration: 0.22, ease: [0.32, 0.72, 0, 1] }}
              className="h-full p-3"
            >
              {active.description ? (
                <Text size="sm" className="mb-2 leading-relaxed text-foreground-secondary">
                  {active.description}
                </Text>
              ) : null}
              <div
                ref={inFullscreen ? fullscreenStageRef : inlineStageRef}
                style={
                  zoom === 1
                    ? undefined
                    : {
                        transform: `scale(${zoom})`,
                        transformOrigin: 'top left',
                        width: `${100 / zoom}%`,
                      }
                }
              >
                <VisualErrorBoundary key={active.id} label={active.label}>
                  <Suspense fallback={<VisualPanelSkeleton />}>{active.content}</Suspense>
                </VisualErrorBoundary>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        <AnimatePresence initial={false}>
          {notesOpen ? (
            <motion.aside
              key="notes"
              initial={reduceMotion ? false : { opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={reduceMotion ? undefined : { opacity: 0, x: 8 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
              className="flex min-h-[10rem] flex-col rounded-xl border border-border/60 bg-background/40 p-3"
              aria-label={`Notes for ${active.label}`}
            >
              <div className="mb-2 flex items-center justify-between gap-2">
                <Text size="caption" className="font-semibold uppercase tracking-wide text-foreground-muted">
                  Notes · {active.label}
                </Text>
                <button
                  type="button"
                  onClick={() => setNotesOpen(false)}
                  aria-label="Close notes"
                  className="lv-focus-ring rounded-lg p-1 text-foreground-muted transition-colors hover:bg-surface hover:text-foreground"
                >
                  <X className="h-3.5 w-3.5" aria-hidden />
                </button>
              </div>
              <textarea
                value={activeNote}
                onChange={(event) =>
                  setNotes((prev) => ({ ...prev, [active.id]: event.target.value }))
                }
                placeholder="Write what you noticed in this visual…"
                aria-label={`Notes for ${active.label}`}
                className={cn(
                  'lv-focus-ring min-h-[8rem] flex-1 resize-none rounded-lg border border-border/70 bg-surface/90 p-2.5',
                  'text-body-sm leading-relaxed text-foreground placeholder:text-foreground-muted',
                )}
              />
              <Text size="caption" className="mt-1.5 text-foreground-muted">
                Saved automatically on this device.
              </Text>
            </motion.aside>
          ) : null}
        </AnimatePresence>
      </div>
    </div>
  );

  return (
    <>
      <section
        className={cn(
          'flex flex-col rounded-2xl border border-border/60 bg-surface/70 p-4 shadow-sm backdrop-blur-sm',
          className,
        )}
        aria-label={title ?? 'Visual learning'}
      >
        {title ? <Text className="mb-3 font-semibold text-foreground">{title}</Text> : null}
        {fullscreen ? (
          <div
            className="flex items-center justify-center rounded-xl border border-dashed border-border/60 text-caption text-foreground-muted"
            style={{ minHeight }}
          >
            Viewing in fullscreen…
          </div>
        ) : (
          body(false)
        )}
      </section>

      <AnimatePresence>
        {fullscreen ? (
          <motion.div
            ref={overlayRef}
            role="dialog"
            aria-modal="true"
            aria-label={title ?? 'Visual learning fullscreen'}
            initial={reduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reduceMotion ? undefined : { opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 flex flex-col bg-background/95 p-4 backdrop-blur-md sm:p-6"
          >
            <div className="mb-2 flex items-center justify-between gap-2">
              <Text className="font-semibold text-foreground">{title ?? active.label}</Text>
              <button
                type="button"
                onClick={() => setFullscreen(false)}
                aria-label="Close fullscreen"
                className="lv-focus-ring flex h-9 w-9 items-center justify-center rounded-full border border-border/70 bg-surface text-foreground-muted shadow-sm transition-colors hover:text-foreground"
              >
                <X className="h-4 w-4" aria-hidden />
              </button>
            </div>
            {body(true)}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
