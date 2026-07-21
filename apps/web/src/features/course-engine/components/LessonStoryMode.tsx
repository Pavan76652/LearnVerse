import { useMemo } from 'react';
import { Badge, cn, Text } from '@learnverse/ui';
import { motion, useReducedMotion } from 'framer-motion';
import {
  Coffee,
  GraduationCap,
  Landmark,
  ShoppingCart,
  Sparkles,
  Trophy,
  UtensilsCrossed,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { ConceptIllustration, type ConceptVariant } from './lesson-illustrations';

type StoryBeat = { title: string; body: string };

type Scenario = {
  id: ConceptVariant;
  place: string;
  icon: LucideIcon;
  tint: string;
  glow: string;
  headline: string;
  keywords: string[];
  beats: StoryBeat[];
  bridge: (lessonTitle: string) => string;
};

const SCENARIOS: Scenario[] = [
  {
    id: 'coffee',
    place: 'Coffee Shop',
    icon: Coffee,
    tint: 'from-amber-500/15 to-orange-500/10 text-amber-500',
    glow: 'bg-amber-500/20',
    headline: 'The morning rush at Aroma Café',
    keywords: ['variable', 'assign', 'value', 'data type', 'print', 'input', 'output', 'syntax', 'basic', 'intro', 'get started', 'history'],
    beats: [
      {
        title: '8:02 AM, orders everywhere',
        body: 'The rush hits Aroma Café. A latte, two cappuccinos, an espresso — the counter fills up with identical white cups.',
      },
      {
        title: 'The mix-up',
        body: 'Two customers are both named Sam. One asked for oat milk, the other is allergic to it. The cups look exactly the same.',
      },
      {
        title: 'The label trick',
        body: 'The new barista grabs a marker and writes on every cup: SAM-OAT, SAM-REGULAR. Now every order finds its owner instantly.',
      },
    ],
    bridge: (t) =>
      `Python plays the same trick: give something a clear name, and you can find it, change it, and hand it to the right place every time. That idea sits at the heart of ${t}.`,
  },
  {
    id: 'bank',
    place: 'Bank',
    icon: Landmark,
    tint: 'from-sky-500/15 to-blue-500/10 text-sky-500',
    glow: 'bg-sky-500/20',
    headline: 'The locker room at City Bank',
    keywords: ['dictionary', 'dict', 'set', 'key', 'condition', 'if', 'else', 'boolean', 'compar', 'logic', 'operator'],
    beats: [
      {
        title: 'Locker 4217',
        body: 'Rows and rows of steel lockers, each with a unique number. You walk in with key 4217 and exactly one door opens — yours.',
      },
      {
        title: 'The rule at the door',
        body: 'The guard runs the same check on everyone: valid ID? Appointment booked? Yes — walk through. No — politely turned away. No exceptions.',
      },
      {
        title: 'No searching, ever',
        body: 'The teller never rummages through a thousand lockers to find yours. The number takes her straight there, first try, every time.',
      },
    ],
    bridge: (t) =>
      `Python runs on the same discipline: exact keys that jump straight to the answer, and clear yes-or-no rules at every door. That is exactly what ${t} is about.`,
  },
  {
    id: 'restaurant',
    place: 'Restaurant',
    icon: UtensilsCrossed,
    tint: 'from-rose-500/15 to-red-500/10 text-rose-500',
    glow: 'bg-rose-500/20',
    headline: 'Friday night at Nonna’s kitchen',
    keywords: ['function', 'def', 'lambda', 'module', 'import', 'parameter', 'argument', 'return', 'exception', 'error', 'try', 'scope'],
    beats: [
      {
        title: 'Forty tables, one kitchen',
        body: 'Friday night at Nonna’s. Forty tables, orders pouring in — and the chef never reinvents a dish from scratch.',
      },
      {
        title: 'The recipe card',
        body: 'One card says “Carbonara”: take two eggs, guanciale, pecorino — follow the steps. Same card, perfect plate, every single time.',
      },
      {
        title: 'Order in, plate out',
        body: 'A waiter hands in an order slip; minutes later a finished dish comes out. Nobody in the dining room needs to know how the kitchen works.',
      },
    ],
    bridge: (t) =>
      `Python kitchens work the same way: write the recipe once, hand it an order, get a result back — without exposing the mess inside. Keep that picture in mind for ${t}.`,
  },
  {
    id: 'cricket',
    place: 'Cricket Scoreboard',
    icon: Trophy,
    tint: 'from-emerald-500/15 to-green-500/10 text-emerald-500',
    glow: 'bg-emerald-500/20',
    headline: 'Final over, twelve to win',
    keywords: ['loop', 'while', 'for ', 'range', 'iterat', 'repeat', 'number', 'math', 'counter', 'increment', 'recursion'],
    beats: [
      {
        title: 'The stadium roars',
        body: 'Final over, twelve runs to win. Every eye is on the giant scoreboard — and it flips after every single ball.',
      },
      {
        title: 'Ball after ball',
        body: 'The same cycle repeats: bowler runs in, batter swings, the board updates. Six balls an over, over after over, all match long.',
      },
      {
        title: 'One job, repeated',
        body: 'The scorer never rewrites the board from scratch. Each ball, she just adds the new runs to the total. Small step, repeated — big result.',
      },
    ],
    bridge: (t) =>
      `That scoreboard is pure Python: one small action, repeated reliably, building up a result step by step. Hold onto that rhythm as you go through ${t}.`,
  },
  {
    id: 'school',
    place: 'School',
    icon: GraduationCap,
    tint: 'from-violet-500/15 to-purple-500/10 text-violet-500',
    glow: 'bg-violet-500/20',
    headline: 'Monday assembly at Greenwood High',
    keywords: ['string', 'text', 'class', 'object', 'inherit', 'oop', 'method', 'file', 'read', 'write', 'format'],
    beats: [
      {
        title: 'A new year begins',
        body: 'Monday assembly at Greenwood High. Hundreds of students, one register — and somehow every name, class, and roll number stays in order.',
      },
      {
        title: 'The blueprint',
        body: 'Every classroom follows the same plan: a board, rows of desks, a timetable on the wall. Yet Room 6A and Room 6B hold completely different students and stories.',
      },
      {
        title: 'Records that outlive the day',
        body: 'The office files every student’s details away carefully, so any teacher can pull them up next week — or three years from now.',
      },
    ],
    bridge: (t) =>
      `Python organises its world the same way: one blueprint, many real copies, and records that persist long after the moment passes. That is the story behind ${t}.`,
  },
  {
    id: 'cart',
    place: 'Shopping Cart',
    icon: ShoppingCart,
    tint: 'from-cyan-500/15 to-teal-500/10 text-cyan-500',
    glow: 'bg-cyan-500/20',
    headline: 'The Saturday grocery run',
    keywords: ['list', 'tuple', 'array', 'append', 'index', 'slice', 'sort', 'collection', 'item', 'comprehension'],
    beats: [
      {
        title: 'One list, one cart',
        body: 'Saturday morning grocery run. You walk in with a list in hand and an empty cart in front of you.',
      },
      {
        title: 'Everything in order',
        body: 'Bread goes in first, then eggs, then milk. You can count the items, peek at the third one, or put the last thing back on the shelf.',
      },
      {
        title: 'At the checkout',
        body: 'The cashier scans your items one by one — in exactly the order they sit in the cart. Nothing skipped, nothing lost.',
      },
    ],
    bridge: (t) =>
      `A Python collection is just that cart: things kept in order, easy to add, count, and pick from — one at a time or all at once. That is what ${t} builds on.`,
  },
];

function pickScenario(lessonTitle: string, topics: string[]): Scenario {
  const haystack = `${lessonTitle} ${topics.join(' ')}`.toLowerCase();
  let best: Scenario | null = null;
  let bestScore = 0;
  for (const scenario of SCENARIOS) {
    const score = scenario.keywords.reduce(
      (acc, kw) => (haystack.includes(kw) ? acc + 1 : acc),
      0,
    );
    if (score > bestScore) {
      best = scenario;
      bestScore = score;
    }
  }
  if (best) return best;
  // Stable fallback so a lesson always tells the same story
  let hash = 0;
  for (let i = 0; i < lessonTitle.length; i++) hash = (hash * 31 + lessonTitle.charCodeAt(i)) | 0;
  return SCENARIOS[Math.abs(hash) % SCENARIOS.length] ?? SCENARIOS[0]!;
}

const EASE = [0.22, 1, 0.36, 1] as const;

export function LessonStoryMode({
  lessonTitle,
  topics = [],
  className,
}: {
  lessonTitle: string;
  topics?: string[];
  className?: string;
}) {
  const reduceMotion = useReducedMotion();
  const scenario = useMemo(() => pickScenario(lessonTitle, topics), [lessonTitle, topics]);
  const Icon = scenario.icon;

  return (
    <section aria-label="Story mode" className={cn('space-y-4', className)}>
      <motion.div
        initial={reduceMotion ? false : { opacity: 0, y: 10 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-40px' }}
        transition={{ duration: 0.5, ease: EASE }}
        className="flex flex-wrap items-center gap-2"
      >
        <Badge variant="secondary" className="gap-1">
          <Sparkles className="h-3 w-3" /> Story Mode
        </Badge>
        <Badge variant="outline" className="gap-1">
          <Icon className="h-3 w-3" /> {scenario.place}
        </Badge>
      </motion.div>

      <div className="flex items-center justify-between gap-4">
        <motion.h2
          initial={reduceMotion ? false : { opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-40px' }}
          transition={{ duration: 0.5, delay: 0.05, ease: EASE }}
          className="text-2xl font-semibold tracking-tight"
        >
          {scenario.headline}
        </motion.h2>
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, scale: 0.92 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, margin: '-40px' }}
          transition={{ duration: 0.5, delay: 0.1, ease: EASE }}
          className="hidden shrink-0 sm:block"
        >
          <ConceptIllustration variant={scenario.id} className="h-28 w-36" />
        </motion.div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {scenario.beats.map((beat, i) => (
          <motion.div
            key={beat.title}
            initial={reduceMotion ? false : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ duration: 0.5, delay: 0.1 + i * 0.12, ease: EASE }}
            whileHover={reduceMotion ? undefined : { y: -4 }}
            className="relative overflow-hidden rounded-2xl border border-border/60 bg-surface/70 p-5 shadow-sm backdrop-blur-xl"
          >
            <div
              className={cn(
                'pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full blur-2xl',
                scenario.glow,
              )}
              aria-hidden
            />
            <div className="relative space-y-2">
              <div className="flex items-center gap-2">
                <span
                  className={cn(
                    'flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br text-xs font-bold',
                    scenario.tint,
                  )}
                >
                  {i + 1}
                </span>
                <Text className="font-semibold">{beat.title}</Text>
              </div>
              <Text size="sm" className="leading-relaxed text-foreground-secondary">
                {beat.body}
              </Text>
            </div>
          </motion.div>
        ))}

        {/* Bridge card: hands the story off to the lesson */}
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-40px' }}
          transition={{ duration: 0.5, delay: 0.1 + scenario.beats.length * 0.12, ease: EASE }}
          whileHover={reduceMotion ? undefined : { y: -4 }}
          className={cn(
            'relative overflow-hidden rounded-2xl border border-primary/30 bg-gradient-to-br p-5 shadow-sm',
            scenario.tint,
          )}
        >
          <div className="relative space-y-2">
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
                <Sparkles className="h-3.5 w-3.5" />
              </span>
              <Text className="font-semibold text-foreground">Here’s the secret</Text>
            </div>
            <Text size="sm" className="leading-relaxed text-foreground-secondary">
              {scenario.bridge(lessonTitle)}
            </Text>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
