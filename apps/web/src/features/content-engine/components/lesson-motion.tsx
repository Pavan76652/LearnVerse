import { useEffect, useRef, useState, type ReactNode } from 'react';
import { cn } from '@learnverse/utils';
import { motion, useInView, useReducedMotion } from 'framer-motion';

/** Shared easing for all lesson animations — matches the platform motion language. */
export const LESSON_EASE = [0.22, 1, 0.36, 1] as const;

/**
 * Scroll-reveal wrapper for lesson sections and blocks: one gentle fade-up,
 * played once, skipped entirely for reduced-motion users.
 */
export function LessonReveal({
  children,
  delay = 0,
  className,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  const reduceMotion = useReducedMotion();
  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.55, delay, ease: LESSON_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/** Fade-and-settle reveal for diagrams (flowcharts, mind maps). */
export function DiagramReveal({ children, className }: { children: ReactNode; className?: string }) {
  const reduceMotion = useReducedMotion();
  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, scale: 0.975 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.6, ease: LESSON_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Code window that types itself out when scrolled into view.
 * Reduced-motion users see the full code immediately.
 */
export function TypingCode({
  code,
  language = 'python',
  speedMs = 24,
  className,
}: {
  code: string;
  language?: string;
  speedMs?: number;
  className?: string;
}) {
  const reduceMotion = useReducedMotion();
  const ref = useRef<HTMLDivElement | null>(null);
  const inView = useInView(ref, { once: true, margin: '-40px' });
  const [count, setCount] = useState(0);
  const done = count >= code.length;

  useEffect(() => {
    if (!inView || reduceMotion || done) return;
    const timer = window.setTimeout(() => setCount((c) => Math.min(code.length, c + 1)), speedMs);
    return () => window.clearTimeout(timer);
  }, [inView, reduceMotion, done, count, code.length, speedMs]);

  const visible = reduceMotion ? code : code.slice(0, count);

  return (
    <div ref={ref} className={cn('overflow-hidden bg-[#0f172a] text-left', className)}>
      <div className="flex items-center gap-1.5 border-b border-white/10 px-3 py-2">
        <span className="h-2.5 w-2.5 rounded-full bg-[#f87171]" />
        <span className="h-2.5 w-2.5 rounded-full bg-[#fbbf24]" />
        <span className="h-2.5 w-2.5 rounded-full bg-[#34d399]" />
        <span className="ml-auto font-mono text-[10px] uppercase tracking-wider text-slate-400">
          {language}
        </span>
      </div>
      {/* Reserve final height with an invisible copy so typing never shifts layout */}
      <div className="relative px-4 py-3">
        <pre className="invisible overflow-x-auto font-mono text-[13px] leading-relaxed" aria-hidden>
          <code>{code}</code>
        </pre>
        <pre className="absolute inset-0 overflow-x-auto px-4 py-3 font-mono text-[13px] leading-relaxed text-sky-200">
          <code>
            {visible}
            {!reduceMotion && !done ? (
              <span className="ml-0.5 inline-block h-[1em] w-[2px] animate-pulse bg-sky-300 align-middle" />
            ) : null}
          </code>
        </pre>
      </div>
    </div>
  );
}
