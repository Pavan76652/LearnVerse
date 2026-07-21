import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useDocumentTitle } from '../../../hooks/useDocumentTitle';
import { useFocusTrap } from '../../../hooks/useFocusTrap';
import {
  Badge,
  Button,
  Card,
  CardContent,
  ProgressBar,
  Text,
  toast,
} from '@learnverse/ui';
import { Bot, CheckCircle2, Lock, Sparkles, Trophy } from 'lucide-react';
import { Link } from 'react-router-dom';
import { RichMarkdown } from '../../content-engine/components/RichMarkdown';
import { PythonPlaygroundIDE } from '../../python-playground/components/PythonPlaygroundIDE';
import { PythonCodeTraceVisualizer } from '@learnverse/visualization';
import { AiTutorPanel } from '../../ai-tutor-engine';
import { NotesEditor } from '../../notes-revision/components/NotesEditor';
import { MasterLessonHero } from './MasterLessonHero';
import {
  ASSETS,
  CHALLENGE,
  CHEAT_SHEET,
  FLASHCARDS,
  INTERVIEW,
  JOURNEY_FLOW,
  M01_L01_META,
  MIND_MAP,
  MINI_PROJECT,
  PLAYGROUND_STARTER,
  QUIZ,
  REVISION,
  STORY_BEATS,
  TIMELINE,
  TRACE_CODE,
  VISUAL_FACTS,
  WHY_PYTHON_CARDS,
} from '../data/m01-l01';
import { useMasterLessonStore, type MasterLessonProgress } from '../store/master-lesson-progress';

const EMPTY_PROGRESS: MasterLessonProgress = {
  started: false,
  quizScore: 0,
  quizPassed: false,
  challengeDone: false,
  projectDone: false,
  xpEarned: 0,
  badgeUnlocked: false,
  completed: false,
};
function Section({
  id,
  eyebrow,
  title,
  children,
}: {
  id: string;
  eyebrow: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-24 space-y-6 py-14">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-80px' }}
      >
        <Badge variant="secondary" className="mb-2">
          {eyebrow}
        </Badge>
        <h2 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">{title}</h2>
      </motion.div>
      {children}
    </section>
  );
}

function Glass({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={`rounded-3xl border border-white/10 bg-white/5 p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] backdrop-blur-xl dark:bg-white/[0.04] ${className}`}
    >
      {children}
    </div>
  );
}

export function MasterLessonPlayer({
  lessonId,
  courseId,
  nextLessonId,
}: {
  lessonId: string;
  courseId: string;
  nextLessonId?: string | null;
}) {
  const storyRef = useRef<HTMLElement | null>(null);
  const progress = useMasterLessonStore((s) => s.byLessonId[lessonId] ?? EMPTY_PROGRESS);
  const markStarted = useMasterLessonStore((s) => s.markStarted);
  const completeQuiz = useMasterLessonStore((s) => s.completeQuiz);
  const completeChallenge = useMasterLessonStore((s) => s.completeChallenge);
  const completeProject = useMasterLessonStore((s) => s.completeProject);

  useDocumentTitle(`${M01_L01_META.title} · Master Lesson`);

  const [conceptOpen, setConceptOpen] = useState(false);
  const [flashIndex, setFlashIndex] = useState(0);
  const [flashFlipped, setFlashFlipped] = useState(false);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [tutorOpen, setTutorOpen] = useState(false);
  const [celebrate, setCelebrate] = useState(false);
  const [notesOpen, setNotesOpen] = useState(false);
  const tutorPanelRef = useRef<HTMLDivElement | null>(null);
  useFocusTrap(tutorOpen, tutorPanelRef);

  useEffect(() => {
    if (!tutorOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setTutorOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [tutorOpen]);

  const quizScore = useMemo(() => {
    let correct = 0;
    for (const q of QUIZ) {
      if (answers[q.id] === q.correctIndex) correct += 1;
    }
    return Math.round((correct / QUIZ.length) * 100);
  }, [answers]);

  const onStart = () => {
    markStarted(lessonId);
    storyRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const submitQuiz = () => {
    if (Object.keys(answers).length < QUIZ.length) {
      toast.error('Answer every question first');
      return;
    }
    setQuizSubmitted(true);
    completeQuiz(lessonId, quizScore, 60);
    if (quizScore >= 70) toast.success(`Quiz passed · ${quizScore}%`);
    else toast.error(`Score ${quizScore}% — need 70% to pass`);
  };

  const tryUnlockCelebrate = () => {
    const p = useMasterLessonStore.getState().get(lessonId);
    if (p.completed) {
      setCelebrate(true);
      window.setTimeout(() => setCelebrate(false), 3500);
    }
  };

  const flash = FLASHCARDS[flashIndex]!;

  return (
    <>
      <div className="relative bg-background text-foreground">
        <MasterLessonHero progress={progress} onStart={onStart} />

        <div className="mx-auto max-w-5xl px-4 pb-28 sm:px-6">
          <Section id="illustration" eyebrow="02 · Illustration" title="Meet your Python guide">
            <Glass>
              <img
                src={ASSETS.robot}
                alt="Friendly Python robot teaching students"
                className="w-full rounded-2xl object-cover"
                loading="lazy"
                decoding="async"
              />
            </Glass>
          </Section>

          <section id="story" ref={storyRef as never} className="scroll-mt-24 space-y-6 py-14">
            <Badge variant="secondary">03 · Story Mode</Badge>
            <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">Maya&apos;s Monday</h2>
            <Glass>
              <img
                src={ASSETS.story}
                alt="Maya at the clinic desk"
                className="mb-5 w-full rounded-2xl"
                loading="lazy"
                decoding="async"
              />
              <div className="grid gap-4 md:grid-cols-2">
                {STORY_BEATS.map((beat, i) => (
                  <motion.div
                    key={beat.title}
                    initial={{ opacity: 0, y: 12 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.08 }}
                    className="rounded-2xl border border-border/60 bg-background/40 p-4"
                  >
                    <Text size="label" className="text-primary">
                      {beat.title}
                    </Text>
                    <Text className="mt-2 text-foreground-secondary">{beat.text}</Text>
                  </motion.div>
                ))}
              </div>
            </Glass>
          </section>

          <Section id="why" eyebrow="04 · Why Python?" title="Nine doors Python unlocks">
            <img
              src={ASSETS.why}
              alt="Why Python domains"
              className="mb-6 w-full rounded-3xl"
              loading="lazy"
              decoding="async"
            />
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {WHY_PYTHON_CARDS.map((card, i) => (
                <motion.div
                  key={card.id}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.05 }}
                  whileHover={{ y: -4, scale: 1.02 }}
                  className="rounded-2xl border border-white/10 bg-gradient-to-br from-sky-500/10 to-emerald-500/5 p-4 backdrop-blur"
                >
                  <div className="text-2xl">{card.emoji}</div>
                  <Text size="label" className="mt-2">
                    {card.title}
                  </Text>
                  <Text size="sm" className="mt-1 text-foreground-muted">
                    {card.blurb}
                  </Text>
                </motion.div>
              ))}
            </div>
          </Section>

          <Section id="timeline" eyebrow="05 · Timeline" title="Python through time">
            <div className="relative space-y-4 border-l border-sky-500/40 pl-6">
              {TIMELINE.map((item, i) => (
                <motion.div
                  key={item.year}
                  initial={{ opacity: 0, x: -12 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.07 }}
                  className="relative"
                >
                  <span className="absolute -left-[1.9rem] top-1.5 h-3 w-3 rounded-full bg-sky-400 shadow-[0_0_12px_rgba(56,189,248,0.8)]" />
                  <Glass>
                    <Badge variant="outline">{item.year}</Badge>
                    <Text size="label" className="mt-2 block">
                      {item.title}
                    </Text>
                    <Text size="sm" className="text-foreground-muted">
                      {item.text}
                    </Text>
                  </Glass>
                </motion.div>
              ))}
            </div>
          </Section>

          <Section id="visual" eyebrow="06 · Visual Learning" title="Ideas as cards, not walls of text">
            <div className="grid gap-3 sm:grid-cols-2">
              {VISUAL_FACTS.map((fact, i) => (
                <motion.div
                  key={fact.title}
                  initial={{ opacity: 0, scale: 0.96 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.06 }}
                >
                  <Card className="border-border/70 bg-surface/80">
                    <CardContent className="space-y-2 p-5">
                      <div className="text-2xl">{fact.icon}</div>
                      <Text size="label">{fact.title}</Text>
                      <Text size="sm" className="text-foreground-secondary">
                        {fact.text}
                      </Text>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </Section>

          <Section id="flowchart" eyebrow="07 · Flowchart" title="Your Python journey map">
            <Glass>
              <RichMarkdown content={`\`\`\`mermaid\n${JOURNEY_FLOW}\n\`\`\``} />
            </Glass>
          </Section>

          <Section id="mindmap" eyebrow="08 · Mind Map" title="Python at a glance">
            <Glass>
              <RichMarkdown content={`\`\`\`mermaid\n${MIND_MAP}\n\`\`\``} />
            </Glass>
          </Section>

          <Section id="concept" eyebrow="09 · Animated Concept" title='Tap: What is Python?'>
            <Button onClick={() => setConceptOpen((o) => !o)} className="gap-2">
              <Sparkles className="h-4 w-4" /> What is Python?
            </Button>
            <AnimatePresence>
              {conceptOpen ? (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="overflow-hidden"
                >
                  <Glass className="mt-4">
                    <motion.div
                      animate={{ scale: [1, 1.03, 1] }}
                      transition={{ repeat: Infinity, duration: 2.4 }}
                      className="text-center"
                    >
                      <img
                        src={ASSETS.logo}
                        alt=""
                        className="mx-auto mb-4 h-20 w-20 rounded-2xl"
                        loading="lazy"
                        decoding="async"
                      />
                      <Text className="text-lg text-foreground-secondary">
                        Python is a <strong>friendly language</strong> for writing clear instructions a computer can
                        follow — from your first print() to AI systems.
                      </Text>
                    </motion.div>
                  </Glass>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </Section>

          <Section id="playground" eyebrow="10 · Playground" title="Write. Run. Play.">
            <Text className="text-foreground-secondary">
              Editor · Run · Reset · Explain/Debug/Optimize · Fullscreen · Output · Console · Memory
            </Text>
            <div className="mt-4 overflow-hidden rounded-3xl border border-border">
              <PythonPlaygroundIDE initialSource={PLAYGROUND_STARTER} />
            </div>
          </Section>

          <Section id="trace" eyebrow="11 · Step Execution" title="Watch memory update line by line">
            <Glass>
              <PythonCodeTraceVisualizer
                data={{ language: 'python', source: TRACE_CODE, steps: [], error: null }}
                height={420}
              />
              <Text size="sm" className="mt-3 text-foreground-muted">
                Use Debug in the playground or step here to see variables appear as each line runs.
              </Text>
            </Glass>
          </Section>

          <Section id="notes" eyebrow="12 · Notes" title="Capture what sticks">
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" onClick={() => setNotesOpen((o) => !o)}>
                {notesOpen ? 'Hide notes' : 'Write notes'}
              </Button>
              <Button variant="outline" asChild>
                <a href="#cheatsheet">Export cheat sheet (print/PDF)</a>
              </Button>
            </div>
            {notesOpen ? (
              <div className="mt-4">
                <NotesEditor lessonId={lessonId} courseId={courseId} initialNote={null} />
              </div>
            ) : null}
          </Section>

          <Section id="cheatsheet" eyebrow="13 · Cheat Sheet" title="Printable one-pager">
            <Glass className="prose prose-invert max-w-none">
              <RichMarkdown content={`## Introduction to Python\n\n${CHEAT_SHEET}`} />
              <Button
                className="mt-4"
                variant="outline"
                onClick={() => window.print()}
              >
                Print / Save PDF
              </Button>
            </Glass>
          </Section>

          <Section id="flashcards" eyebrow="14 · Flashcards" title="Flip. Remember. Repeat.">
            <motion.button
              type="button"
              className="min-h-[180px] w-full rounded-3xl border border-sky-400/30 bg-gradient-to-br from-sky-500/15 to-transparent p-8 text-left"
              onClick={() => setFlashFlipped((f) => !f)}
              whileTap={{ scale: 0.98 }}
            >
              <Text size="sm" className="text-foreground-muted">
                {flashFlipped ? 'Back' : 'Front'} · tap to flip
              </Text>
              <Text className="mt-3 text-xl font-medium">{flashFlipped ? flash.back : flash.front}</Text>
            </motion.button>
            <div className="mt-3 flex gap-2">
              <Button
                variant="outline"
                onClick={() => {
                  setFlashFlipped(false);
                  setFlashIndex((i) => (i - 1 + FLASHCARDS.length) % FLASHCARDS.length);
                }}
              >
                Prev
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  setFlashFlipped(false);
                  setFlashIndex((i) => (i + 1) % FLASHCARDS.length);
                }}
              >
                Next
              </Button>
            </div>
          </Section>

          <Section id="quiz" eyebrow="15 · Quiz" title="20 questions · prove it">
            <Text size="sm" className="text-foreground-muted">
              10 MCQ · 5 True/False · 5 Output prediction · Pass at 70%
            </Text>
            <div className="mt-4 space-y-4">
              {QUIZ.map((q, qi) => (
                <Glass key={q.id}>
                  <Badge variant="outline" className="mb-2 capitalize">
                    {q.kind}
                  </Badge>
                  <Text size="label">
                    {qi + 1}. {q.prompt}
                  </Text>
                  <div className="mt-3 grid gap-2">
                    {q.options.map((opt, oi) => {
                      const selected = answers[q.id] === oi;
                      const show = quizSubmitted;
                      const isCorrect = oi === q.correctIndex;
                      return (
                        <button
                          key={opt}
                          type="button"
                          disabled={quizSubmitted}
                          onClick={() => setAnswers((a) => ({ ...a, [q.id]: oi }))}
                          className={`rounded-xl border px-3 py-2 text-left text-sm transition ${
                            selected ? 'border-primary bg-primary/10' : 'border-border hover:bg-background-subtle'
                          } ${show && isCorrect ? 'border-emerald-500/60' : ''} ${
                            show && selected && !isCorrect ? 'border-red-500/60' : ''
                          }`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                  {quizSubmitted ? (
                    <Text size="sm" className="mt-2 text-foreground-muted">
                      {q.explanation}
                    </Text>
                  ) : null}
                </Glass>
              ))}
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <Button onClick={submitQuiz}>Submit quiz</Button>
              {quizSubmitted ? (
                  <Badge variant={quizScore >= 70 ? 'success' : 'secondary'}>{quizScore}%</Badge>
              ) : null}
            </div>
          </Section>

          <Section id="challenge" eyebrow="16 · Coding Challenge" title={CHALLENGE.title}>
            <Text className="text-foreground-secondary">{CHALLENGE.brief}</Text>
            <div className="mt-4 overflow-hidden rounded-3xl border border-border">
              <PythonPlaygroundIDE initialSource={CHALLENGE.starter} />
            </div>
            <Button
              className="mt-4"
              onClick={() => {
                completeChallenge(lessonId, CHALLENGE.xp);
                toast.success(`Challenge complete · +${CHALLENGE.xp} XP`);
                tryUnlockCelebrate();
              }}
            >
              Mark challenge complete (+{CHALLENGE.xp} XP)
            </Button>
          </Section>

          <Section id="project" eyebrow="17 · Mini Project" title={MINI_PROJECT.title}>
            <Text className="text-foreground-secondary">{MINI_PROJECT.brief}</Text>
            <div className="mt-4 overflow-hidden rounded-3xl border border-border">
              <PythonPlaygroundIDE initialSource={MINI_PROJECT.starter} />
            </div>
            <Button
              className="mt-4"
              onClick={() => {
                completeProject(lessonId, MINI_PROJECT.xp);
                toast.success(`Project complete · +${MINI_PROJECT.xp} XP`);
                tryUnlockCelebrate();
              }}
            >
              Mark project complete (+{MINI_PROJECT.xp} XP)
            </Button>
          </Section>

          <Section id="interview" eyebrow="18 · Interview" title="Beginner interview warm-up">
            <div className="space-y-3">
              {INTERVIEW.map((item) => (
                <Glass key={item.q}>
                  <Text size="label">{item.q}</Text>
                  <Text size="sm" className="mt-2 text-foreground-muted">
                    {item.a}
                  </Text>
                </Glass>
              ))}
            </div>
          </Section>

          <Section id="revision" eyebrow="19 · Revision" title="One-page revision">
            <Glass>
              <pre className="whitespace-pre-wrap font-sans text-sm text-foreground-secondary">{REVISION}</pre>
            </Glass>
          </Section>

          <Section id="xp" eyebrow="20 · XP Reward" title="Finish the quest">
            <Glass>
              <div className="flex flex-wrap items-center gap-3">
                <ProgressBar
                  value={Math.round(
                    ((Number(progress.quizPassed) +
                      Number(progress.challengeDone) +
                      Number(progress.projectDone)) /
                      3) *
                      100,
                  )}
                  label="Unlock requirements"
                  showValue
                />
              </div>
              <ul className="mt-4 space-y-2 text-sm">
                <li className="flex items-center gap-2">
                  {progress.quizPassed ? <CheckCircle2 className="h-4 w-4 text-emerald-400" /> : <Lock className="h-4 w-4" />}
                  Quiz ≥ 70%
                </li>
                <li className="flex items-center gap-2">
                  {progress.challengeDone ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  ) : (
                    <Lock className="h-4 w-4" />
                  )}
                  Coding challenge
                </li>
                <li className="flex items-center gap-2">
                  {progress.projectDone ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  ) : (
                    <Lock className="h-4 w-4" />
                  )}
                  Mini project
                </li>
              </ul>
              <Text className="mt-3">
                XP earned: <strong>{progress.xpEarned}</strong> / {M01_L01_META.xpReward}+ possible
              </Text>
              {progress.badgeUnlocked ? (
                <Badge variant="success" className="mt-3 gap-1">
                  <Trophy className="h-3.5 w-3.5" /> {M01_L01_META.badgeName}
                </Badge>
              ) : null}
            </Glass>
          </Section>

          <Section id="continue" eyebrow="21 · Continue" title="Lesson 2 unlock">
            {progress.completed && nextLessonId ? (
              <Button asChild size="lg" className="gap-2">
                <Link to={`/learn/lessons/${nextLessonId}`}>Continue to Lesson 2</Link>
              </Button>
            ) : (
              <Glass>
                <div className="flex items-start gap-3">
                  <Lock className="mt-1 h-5 w-5 text-amber-400" />
                  <div>
                    <Text size="label">Lesson 2 stays locked</Text>
                    <Text size="sm" className="mt-1 text-foreground-muted">
                      Complete the quiz, coding challenge, and mini project to unlock the next lesson. We are not
                      generating Lesson 2 content here — only the unlock gate.
                    </Text>
                  </div>
                </div>
              </Glass>
            )}
          </Section>
        </div>

        <button
          type="button"
          onClick={() => setTutorOpen(true)}
          className="lv-focus-ring fixed bottom-6 right-6 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg shadow-primary/30"
          aria-label="Open AI Tutor"
        >
          <Bot className="h-6 w-6" aria-hidden />
        </button>

        <AnimatePresence>
          {tutorOpen ? (
            <motion.div
              className="fixed inset-0 z-50 flex items-end justify-end bg-black/40 p-4 sm:items-center"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setTutorOpen(false)}
              role="presentation"
            >
              <motion.div
                ref={tutorPanelRef}
                role="dialog"
                aria-modal="true"
                aria-labelledby="ai-tutor-title"
                initial={{ y: 40, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: 40, opacity: 0 }}
                className="max-h-[85vh] w-full max-w-lg overflow-auto rounded-3xl border border-border bg-background p-2 shadow-2xl"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-center justify-between px-3 pt-2">
                  <p id="ai-tutor-title" className="text-sm font-semibold">
                    AI Tutor
                  </p>
                  <Button size="sm" variant="ghost" onClick={() => setTutorOpen(false)}>
                    Close
                  </Button>
                </div>
                <AiTutorPanel
                  title="Lesson 1 Tutor"
                  courseId={courseId}
                  lessonId={lessonId}
                  lessonContext="Introduction to Python master lesson for absolute beginners. Story of Maya. print and variables."
                />
              </motion.div>
            </motion.div>
          ) : null}
        </AnimatePresence>

        <AnimatePresence>
          {celebrate ? (
            <motion.div
              className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center bg-black/50"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="rounded-3xl border border-emerald-400/40 bg-background px-10 py-8 text-center shadow-2xl"
              >
                <Trophy className="mx-auto mb-3 h-12 w-12 text-amber-400" />
                <Text size="label">Quest complete</Text>
                <Text className="mt-2 text-foreground-secondary">
                  {M01_L01_META.badgeName} unlocked · Lesson 2 gate open
                </Text>
              </motion.div>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>
    </>
  );
}

