import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Link } from 'react-router-dom';

const CODE_SNIPPET = [
  'def learn(path: str) -> Skill:',
  '    practice = Playground()',
  '    while not mastered(path):',
  '        practice.solve()',
  '    return Skill(path)',
] as const;

function TypingCode() {
  const reduceMotion = useReducedMotion();
  const full = CODE_SNIPPET.join('\n');
  const [shown, setShown] = useState(reduceMotion ? full : '');

  useEffect(() => {
    if (reduceMotion) {
      setShown(full);
      return;
    }

    setShown('');
    let i = 0;
    const id = window.setInterval(() => {
      i += 1;
      setShown(full.slice(0, i));
      if (i >= full.length) window.clearInterval(id);
    }, 28);

    return () => window.clearInterval(id);
  }, [full, reduceMotion]);

  return (
    <pre className="font-mono text-[11px] leading-relaxed text-sky-100/90 sm:text-[12px]">
      <code>
        {shown}
        {!reduceMotion && shown.length < full.length ? (
          <span className="lv-auth-caret ml-0.5 inline-block h-3.5 w-[2px] translate-y-0.5 bg-sky-300/90 align-middle" />
        ) : null}
      </code>
    </pre>
  );
}

function SoftLaptop() {
  return (
    <svg viewBox="0 0 420 260" className="h-auto w-full max-w-md" aria-hidden>
      <defs>
        <linearGradient id="auth-screen" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#0ea5e9" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#0f172a" stopOpacity="0.9" />
        </linearGradient>
        <linearGradient id="auth-bezel" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#334155" />
          <stop offset="100%" stopColor="#0f172a" />
        </linearGradient>
      </defs>
      <rect x="48" y="18" width="324" height="198" rx="14" fill="url(#auth-bezel)" />
      <rect x="60" y="30" width="300" height="168" rx="8" fill="url(#auth-screen)" />
      <rect x="72" y="44" width="120" height="8" rx="4" fill="#7dd3fc" opacity="0.55" />
      <rect x="72" y="64" width="200" height="6" rx="3" fill="#94a3b8" opacity="0.35" />
      <rect x="72" y="80" width="176" height="6" rx="3" fill="#94a3b8" opacity="0.28" />
      <rect x="72" y="96" width="148" height="6" rx="3" fill="#94a3b8" opacity="0.22" />
      <rect x="72" y="120" width="88" height="48" rx="8" fill="#5eead4" opacity="0.18" />
      <rect x="172" y="120" width="88" height="48" rx="8" fill="#38bdf8" opacity="0.16" />
      <path
        d="M20 224h380c6 0 10 4 10 9v7H10v-7c0-5 4-9 10-9z"
        fill="#1e293b"
      />
      <rect x="160" y="228" width="100" height="4" rx="2" fill="#475569" />
    </svg>
  );
}

function SoftRobot() {
  return (
    <svg viewBox="0 0 88 96" className="h-20 w-20 sm:h-24 sm:w-24" aria-hidden>
      <rect x="18" y="28" width="52" height="44" rx="14" fill="#e2e8f0" opacity="0.92" />
      <rect x="28" y="40" width="12" height="12" rx="4" fill="#0ea5e9" />
      <rect x="48" y="40" width="12" height="12" rx="4" fill="#0ea5e9" />
      <rect x="34" y="58" width="20" height="6" rx="3" fill="#64748b" opacity="0.55" />
      <rect x="38" y="10" width="12" height="18" rx="6" fill="#94a3b8" />
      <circle cx="44" cy="10" r="5" fill="#7dd3fc" />
      <rect x="8" y="40" width="10" height="20" rx="5" fill="#cbd5e1" />
      <rect x="70" y="40" width="10" height="20" rx="5" fill="#cbd5e1" />
      <rect x="30" y="72" width="10" height="16" rx="5" fill="#94a3b8" />
      <rect x="48" y="72" width="10" height="16" rx="5" fill="#94a3b8" />
    </svg>
  );
}

function Particles() {
  const dots = [
    { x: '12%', y: '18%', delay: '0s', size: 3 },
    { x: '78%', y: '14%', delay: '1.2s', size: 2 },
    { x: '88%', y: '42%', delay: '0.4s', size: 3 },
    { x: '18%', y: '62%', delay: '2s', size: 2 },
    { x: '64%', y: '72%', delay: '0.8s', size: 2.5 },
    { x: '42%', y: '22%', delay: '1.6s', size: 2 },
    { x: '8%', y: '40%', delay: '2.4s', size: 2 },
    { x: '92%', y: '68%', delay: '0.6s', size: 3 },
  ];

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      {dots.map((dot, i) => (
        <span
          key={i}
          className="lv-auth-drift absolute rounded-full bg-sky-200/50"
          style={{
            left: dot.x,
            top: dot.y,
            width: dot.size,
            height: dot.size,
            animationDelay: dot.delay,
          }}
        />
      ))}
    </div>
  );
}

export function AuthHeroPanel({
  headline,
  supporting,
}: {
  headline: string;
  supporting: string;
}) {
  const reduceMotion = useReducedMotion();

  return (
    <aside
      className="relative hidden min-h-full flex-col justify-between overflow-hidden px-10 py-10 text-slate-100 lg:flex xl:px-14 xl:py-12"
      style={{
        background:
          'radial-gradient(120% 80% at 10% 0%, rgba(56,189,248,0.18), transparent 55%), radial-gradient(90% 70% at 90% 100%, rgba(94,234,212,0.12), transparent 50%), linear-gradient(165deg, var(--auth-ink) 0%, var(--auth-ink-mid) 48%, #0b1526 100%)',
      }}
    >
      <Particles />

      <div className="relative z-10">
        <Link to="/" className="inline-flex items-center gap-3 rounded-lg outline-none ring-sky-400/40 focus-visible:ring-2">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-sm font-semibold tracking-tight text-white backdrop-blur-sm">
            LV
          </span>
          <span className="lv-auth-display text-2xl text-white">LearnVerse</span>
        </Link>
      </div>

      <div className="relative z-10 mx-auto flex w-full max-w-xl flex-1 flex-col justify-center gap-8 pb-8 pt-10">
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="space-y-4"
        >
          <h2 className="lv-auth-display text-[2.75rem] leading-[1.1] text-white xl:text-[3.35rem]">
            {headline}
          </h2>
          <p className="max-w-md text-[15px] leading-relaxed text-slate-300/90">{supporting}</p>
        </motion.div>

        <div className="relative pb-20 pt-6">
          <div className="lv-auth-float-delayed pointer-events-none absolute right-0 top-0 z-20 sm:right-2">
            <SoftRobot />
          </div>

          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
            className="lv-auth-float relative z-10 max-w-md overflow-hidden rounded-2xl border border-white/10 bg-slate-950/55 p-4 shadow-[0_30px_80px_-40px_rgba(0,0,0,0.8)] backdrop-blur-xl"
          >
            <div className="mb-3 flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-slate-500/80" />
              <span className="h-2.5 w-2.5 rounded-full bg-slate-500/60" />
              <span className="h-2.5 w-2.5 rounded-full bg-slate-500/40" />
              <span className="ml-3 font-mono text-[10px] uppercase tracking-[0.18em] text-slate-400">
                python · learn.py
              </span>
            </div>
            <TypingCode />
          </motion.div>

          <div className="pointer-events-none absolute -bottom-2 left-6 z-0 w-[92%] max-w-md opacity-70">
            <SoftLaptop />
          </div>
        </div>
      </div>

      <p className="relative z-10 text-[12px] tracking-wide text-slate-500">
        Built for focused learning — calm, clear, and deliberate.
      </p>
    </aside>
  );
}
