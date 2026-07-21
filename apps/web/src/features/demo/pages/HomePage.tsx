import { motion, useScroll, useTransform } from 'framer-motion';
import {
  Avatar,
  AvatarFallback,
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CodeBlock,
  Container,
  Display,
  Heading,
  ProgressBar,
  Text,
} from '@learnverse/ui';
import { useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  DEMO_COURSES,
  DEMO_FEATURES,
  DEMO_PLAYGROUND_CODE,
  DEMO_PLAYGROUND_OUTPUT,
  DEMO_ROADMAP,
  DEMO_STATS,
  DEMO_TESTIMONIALS,
  DEMO_TUTOR_MESSAGES,
} from '../data/demo-content';
import { useDocumentTitle } from '../../../hooks/useDocumentTitle';

const featureEmoji: Record<string, string> = {
  sparkles: '✨',
  bot: '🤖',
  trophy: '🏆',
  terminal: '💻',
  layers: '📊',
  layout: '📝',
};

const fadeUp = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-80px' },
  transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] },
};

function SectionHeader({ eyebrow, title, description }: { eyebrow: string; title: string; description: string }) {
  return (
    <motion.div className="mx-auto mb-12 max-w-2xl text-center" {...fadeUp}>
      <Badge variant="secondary" className="mb-4">
        {eyebrow}
      </Badge>
      <Heading level={2} className="mb-3">
        {title}
      </Heading>
      <Text className="text-foreground-secondary">{description}</Text>
    </motion.div>
  );
}

export function HomePage() {
  useDocumentTitle('AI Learning Platform');
  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ['start start', 'end start'] });
  const heroY = useTransform(scrollYProgress, [0, 1], [0, 120]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.8], [1, 0]);

  return (
    <div className="min-h-screen bg-background">
      {/* Hero */}
      <section ref={heroRef} className="relative overflow-hidden pb-24 pt-16 md:pb-32 md:pt-24">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute -left-32 top-20 h-96 w-96 rounded-full bg-primary/10 blur-3xl" />
          <div className="absolute -right-32 top-40 h-80 w-80 rounded-full bg-secondary/10 blur-3xl" />
          <div className="absolute bottom-0 left-1/2 h-px w-full max-w-4xl -translate-x-1/2 bg-gradient-to-r from-transparent via-border to-transparent" />
        </div>

        <Container>
          <motion.div style={{ y: heroY, opacity: heroOpacity }} className="mx-auto max-w-4xl text-center">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6 }}
            >
              <Badge variant="secondary" className="mb-6 gap-1.5 px-3 py-1">
                Learn Anything. Master Everything.
              </Badge>
              <Display className="mb-6 bg-gradient-to-br from-foreground via-foreground to-foreground-muted bg-clip-text text-transparent">
                The AI-powered learning platform built for depth, not distraction.
              </Display>
              <Text size="lg" className="mx-auto mb-8 max-w-2xl text-foreground-secondary">
                Interactive courses, an intelligent tutor, code playgrounds, visual explanations, and gamified progress —
                everything you need to go from curious to confident.
              </Text>
              <div className="flex flex-wrap items-center justify-center gap-3">
                <Link to="/register">
                  <Button size="lg">Start learning free →</Button>
                </Link>
                <Link to="/login">
                  <Button size="lg" variant="outline">
                    Explore demo
                  </Button>
                </Link>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.7 }}
              className="relative mx-auto mt-16 max-w-5xl"
            >
              <div className="rounded-2xl border border-border bg-surface/60 p-2 shadow-xl backdrop-blur-glass">
                <div className="flex items-center gap-2 border-b border-border px-4 py-3">
                  <div className="flex gap-1.5">
                    <span className="h-3 w-3 rounded-full bg-error/80" />
                    <span className="h-3 w-3 rounded-full bg-warning/80" />
                    <span className="h-3 w-3 rounded-full bg-success/80" />
                  </div>
                  <Text size="sm" className="flex-1 text-center text-foreground-muted">
                    learnverse.app — Lesson Workspace
                  </Text>
                </div>
                <div className="grid gap-4 p-4 md:grid-cols-3">
                  <div className="rounded-lv border border-border bg-background-subtle p-4 text-left">
                    <Text size="sm" className="mb-2 font-medium text-foreground-muted">
                      Course progress
                    </Text>
                    <Text className="mb-3 font-semibold">Python Foundations</Text>
                    <ProgressBar value={72} label="Module 2 of 3" showValue />
                  </div>
                  <div className="rounded-lv border border-border bg-background-subtle p-4 text-left">
                    <div className="mb-2 flex items-center gap-2">
                      <span aria-hidden>🔥</span>
                      <Text size="sm" className="font-medium">7-day streak</Text>
                    </div>
                    <Text className="text-2xl font-bold">1,840 XP</Text>
                    <Text size="sm" className="text-foreground-muted">Level 6 · 340 coins</Text>
                  </div>
                  <div className="rounded-lv border border-border bg-background-subtle p-4 text-left">
                    <div className="mb-2 flex items-center gap-2">
                      <span aria-hidden>🤖</span>
                      <Text size="sm" className="font-medium">AI Tutor active</Text>
                    </div>
                    <Text size="sm" className="line-clamp-2 text-foreground-secondary">
                      &ldquo;List comprehensions are compact loops — try rewriting your for-loop as one.&rdquo;
                    </Text>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        </Container>
      </section>

      {/* Stats */}
      <section className="border-y border-border bg-surface/50 py-12">
        <Container>
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {DEMO_STATS.map((stat, i) => (
              <motion.div key={stat.label} {...fadeUp} transition={{ ...fadeUp.transition, delay: i * 0.08 }}>
                <Text className="text-3xl font-bold tracking-tight md:text-4xl">{stat.value}</Text>
                <Text className="mt-1 font-medium">{stat.label}</Text>
                <Text size="sm" className="text-foreground-muted">
                  {stat.detail}
                </Text>
              </motion.div>
            ))}
          </div>
        </Container>
      </section>

      {/* Features */}
      <section id="features" className="py-20 md:py-28">
        <Container>
          <SectionHeader
            eyebrow="Platform"
            title="Everything built for serious learners"
            description="A complete learning stack — from content delivery to AI tutoring, assessments, and progress tracking."
          />
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {DEMO_FEATURES.map((feature, i) => (
                <motion.div key={feature.title} {...fadeUp} transition={{ ...fadeUp.transition, delay: i * 0.06 }}>
                  <Card className="group h-full border-border/80 transition-shadow hover:shadow-lg">
                    <CardHeader>
                      <div
                        className={`mb-3 flex h-11 w-11 items-center justify-center rounded-lv bg-gradient-to-br text-lg ${feature.gradient}`}
                      >
                        {featureEmoji[feature.icon] ?? '✦'}
                      </div>
                      <CardTitle>{feature.title}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <Text size="sm" className="text-foreground-secondary">
                        {feature.description}
                      </Text>
                    </CardContent>
                  </Card>
                </motion.div>
            ))}
          </div>
        </Container>
      </section>

      {/* Roadmap */}
      <section id="roadmap" className="bg-background-subtle py-20 md:py-28">
        <Container>
          <SectionHeader
            eyebrow="Learning path"
            title="A clear roadmap to mastery"
            description="Structured phases that take you from fundamentals to portfolio-ready projects."
          />
          <div className="grid gap-6 md:grid-cols-3">
            {DEMO_ROADMAP.map((step, i) => (
              <motion.div key={step.phase} {...fadeUp} transition={{ ...fadeUp.transition, delay: i * 0.1 }}>
                <Card className="relative h-full overflow-hidden">
                  <div className="absolute right-4 top-4 text-5xl font-bold text-foreground/5">{step.phase}</div>
                  <CardHeader>
                    <Badge variant="outline">{step.weeks}</Badge>
                    <CardTitle className="mt-2">{step.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2">
                      {step.topics.map((topic) => (
                        <li key={topic} className="flex items-center gap-2 text-sm text-foreground-secondary">
                          <span className="shrink-0 text-primary">›</span>
                          {topic}
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </Container>
      </section>

      {/* Popular Courses */}
      <section id="courses" className="py-20 md:py-28">
        <Container>
          <SectionHeader
            eyebrow="Catalog"
            title="Popular courses"
            description="Real curriculum structure with lessons, quizzes, projects, and certificates."
          />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {DEMO_COURSES.map((course, i) => (
              <motion.div key={course.title} {...fadeUp} transition={{ ...fadeUp.transition, delay: i * 0.07 }}>
                <Card className="group h-full overflow-hidden transition-transform hover:-translate-y-1 hover:shadow-lg">
                  <div className={`h-28 bg-gradient-to-br ${course.gradient} p-4`}>
                    <div className="flex flex-wrap gap-1.5">
                      {course.tags.map((tag) => (
                        <Badge key={tag} variant="secondary" className="bg-white/20 text-white backdrop-blur-sm">
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  </div>
                  <CardHeader className="pb-2">
                    <CardTitle className="line-clamp-1 text-base">{course.title}</CardTitle>
                    <Text size="sm" className="text-foreground-muted">
                      {course.subtitle}
                    </Text>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex flex-wrap gap-2 text-xs text-foreground-muted">
                      <span>📖 {course.level}</span>
                      <span>·</span>
                      <span>{course.duration}</span>
                      <span>·</span>
                      <span>{course.students} learners</span>
                    </div>
                    {course.progress > 0 && (
                      <ProgressBar value={course.progress} label="Your progress" showValue />
                    )}
                    <Link to="/login" className="block">
                      <Button variant="outline" className="w-full" size="sm">
                        {course.progress > 0 ? 'Continue' : 'Enroll'}
                      </Button>
                    </Link>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </Container>
      </section>

      {/* Previews */}
      <section id="preview" className="bg-background-subtle py-20 md:py-28">
        <Container className="space-y-16">
          <SectionHeader
            eyebrow="Live preview"
            title="See the platform in action"
            description="Dashboard, AI tutor, and code playground — the core learning experience."
          />

          {/* Dashboard Preview */}
          <motion.div {...fadeUp}>
            <div className="mb-4 flex items-center gap-2">
              <span>📈</span>
              <Heading level={3}>Learning Dashboard</Heading>
            </div>
            <Card className="overflow-hidden border-border/80 shadow-lg">
              <CardContent className="grid gap-4 p-6 md:grid-cols-4">
                <div className="rounded-lv border border-border p-4 md:col-span-1">
                  <Text size="sm" className="text-foreground-muted">
                    Level
                  </Text>
                  <Text className="text-3xl font-bold">6</Text>
                  <ProgressBar value={68} className="mt-2" showValue />
                  <Text size="sm" className="mt-1 text-foreground-muted">
                    1,840 XP
                  </Text>
                </div>
                <div className="rounded-lv border border-border p-4">
                  <div className="flex items-center gap-2">
                    <span>🔥</span>
                    <Text size="sm">Streak</Text>
                  </div>
                  <Text className="text-2xl font-bold">7 days</Text>
                  <Text size="sm" className="text-foreground-muted">
                    Best: 14 days
                  </Text>
                </div>
                <div className="rounded-lv border border-border p-4">
                  <div className="flex items-center gap-2">
                    <span>⚡</span>
                    <Text size="sm">Coins</Text>
                  </div>
                  <Text className="text-2xl font-bold">340</Text>
                  <Text size="sm" className="text-foreground-muted">
                    Daily reward ready
                  </Text>
                </div>
                <div className="rounded-lv border border-border p-4">
                  <div className="flex items-center gap-2">
                    <span>🏅</span>
                    <Text size="sm">Achievements</Text>
                  </div>
                  <Text className="text-2xl font-bold">5 / 6</Text>
                  <Text size="sm" className="text-foreground-muted">
                    Quiz Master unlocked
                  </Text>
                </div>
                <div className="rounded-lv border border-border p-4 md:col-span-2">
                  <Text size="sm" className="mb-2 font-medium">
                    Weekly challenge
                  </Text>
                  <ProgressBar value={80} label="Complete 5 lessons" showValue />
                </div>
                <div className="rounded-lv border border-border p-4 md:col-span-2">
                  <Text size="sm" className="mb-2 font-medium">
                    Leaderboard — this week
                  </Text>
                  <div className="space-y-2">
                    {['Priya Sharma — 4,200 XP', 'Alex Rivera — 1,840 XP', 'Jordan Lee — 3,650 XP'].map((entry, idx) => (
                      <div key={entry} className="flex items-center justify-between text-sm">
                        <span className={idx === 1 ? 'font-semibold text-primary' : 'text-foreground-secondary'}>
                          #{idx + 1} {entry}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <div className="grid gap-8 lg:grid-cols-2">
            {/* AI Tutor Preview */}
            <motion.div {...fadeUp}>
              <div className="mb-4 flex items-center gap-2">
                <span>🤖</span>
                <Heading level={3}>AI Tutor</Heading>
              </div>
              <Card className="h-full border-border/80 shadow-lg">
                <CardHeader className="border-b border-border">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-base">Python · List Comprehensions</CardTitle>
                    <Badge variant="secondary">Chat mode</Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3 p-4">
                  {DEMO_TUTOR_MESSAGES.map((msg, idx) => (
                    <div
                      key={idx}
                      className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm ${
                          msg.role === 'user'
                            ? 'bg-primary text-primary-foreground'
                            : 'border border-border bg-surface'
                        }`}
                      >
                        {msg.text}
                      </div>
                    </div>
                  ))}
                  <div className="flex gap-2 pt-2">
                    <div className="flex-1 rounded-lv border border-border bg-background-subtle px-3 py-2 text-sm text-foreground-muted">
                      Ask a follow-up question...
                    </div>
                    <Button size="sm">Send</Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Code Playground Preview */}
            <motion.div {...fadeUp} transition={{ ...fadeUp.transition, delay: 0.1 }}>
              <div className="mb-4 flex items-center gap-2">
                <span>💻</span>
                <Heading level={3}>Code Playground</Heading>
              </div>
              <Card className="h-full overflow-hidden border-border/80 shadow-lg">
                <CardHeader className="flex-row items-center justify-between border-b border-border">
                  <CardTitle className="text-base">fibonacci.py</CardTitle>
                  <Button size="sm">▶ Run</Button>
                </CardHeader>
                <CardContent className="space-y-3 p-0">
                  <div className="max-h-48 overflow-auto border-b border-border bg-[#1e1e1e] p-4">
                    <pre className="font-mono text-xs leading-relaxed text-[#d4d4d4]">
                      <code>{DEMO_PLAYGROUND_CODE}</code>
                    </pre>
                  </div>
                  <div className="p-4">
                    <Text size="sm" className="mb-1 font-medium text-foreground-muted">
                      Output
                    </Text>
                    <CodeBlock code={DEMO_PLAYGROUND_OUTPUT} language="text" />
                    <Text size="sm" className="mt-2 text-foreground-muted">
                      Executed in 42ms · Python 3.13
                    </Text>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </Container>
      </section>

      {/* Testimonials */}
      <section id="testimonials" className="py-20 md:py-28">
        <Container>
          <SectionHeader
            eyebrow="Community"
            title="Loved by learners worldwide"
            description="Real stories from students who transformed their skills with Learnverse."
          />
          <div className="grid gap-6 md:grid-cols-3">
            {DEMO_TESTIMONIALS.map((t, i) => (
              <motion.div key={t.name} {...fadeUp} transition={{ ...fadeUp.transition, delay: i * 0.08 }}>
                <Card className="h-full">
                  <CardContent className="pt-6">
                    <div className="mb-4 flex gap-0.5 text-warning">
                      {Array.from({ length: t.rating }).map((_, idx) => (
                        <span key={idx}>★</span>
                      ))}
                    </div>
                    <Text className="mb-6 text-foreground-secondary">&ldquo;{t.quote}&rdquo;</Text>
                    <div className="flex items-center gap-3">
                      <Avatar>
                        <AvatarFallback>{t.avatar}</AvatarFallback>
                      </Avatar>
                      <div>
                        <Text className="font-semibold">{t.name}</Text>
                        <Text size="sm" className="text-foreground-muted">
                          {t.role}
                        </Text>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </Container>
      </section>

      {/* CTA */}
      <section className="border-t border-border py-20">
        <Container>
          <motion.div
            {...fadeUp}
            className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary to-secondary px-8 py-16 text-center text-primary-foreground md:px-16"
          >
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.15),transparent_50%)]" />
            <div className="mb-4 text-5xl">🎓</div>
            <Heading level={2} className="mb-3 text-primary-foreground">
              Ready to start your learning journey?
            </Heading>
            <Text className="mx-auto mb-8 max-w-lg text-primary-foreground/80">
              Create a free account and start learning Python with focused lessons and practice.
            </Text>
            <div className="flex flex-wrap justify-center gap-3">
              <Link to="/register">
                <Button size="lg" variant="secondary">
                  Create free account
                </Button>
              </Link>
              <Link to="/login">
                <Button size="lg" variant="outline" className="border-white/30 bg-white/10 text-white hover:bg-white/20">
                  Sign in
                </Button>
              </Link>
            </div>
          </motion.div>
        </Container>
      </section>

      {/* Footer */}
      <footer className="border-t border-border bg-surface py-12">
        <Container>
          <div className="grid gap-8 md:grid-cols-4">
            <div className="md:col-span-2">
              <div className="mb-3 flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-lv bg-primary text-sm font-bold text-primary-foreground">
                  LV
                </span>
                <Text className="text-lg font-bold">Learnverse</Text>
              </div>
              <Text size="sm" className="max-w-sm text-foreground-muted">
                Learn with Pavan — an AI-native platform for interactive, visual, and gamified education.
              </Text>
            </div>
            <div>
              <Text className="mb-3 font-semibold">Platform</Text>
              <ul className="space-y-2 text-sm text-foreground-secondary">
                <li>
                  <a href="#features" className="hover:text-foreground">
                    Features
                  </a>
                </li>
                <li>
                  <a href="#courses" className="hover:text-foreground">
                    Courses
                  </a>
                </li>
                <li>
                  <Link to="/login" className="hover:text-foreground">
                    Dashboard
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <Text className="mb-3 font-semibold">Get started</Text>
              <ul className="space-y-2 text-sm text-foreground-secondary">
                <li>
                  <Link to="/register" className="hover:text-foreground">
                    Create account
                  </Link>
                </li>
                <li>
                  <Link to="/login" className="hover:text-foreground">
                    Sign in
                  </Link>
                </li>
                <li>
                  <Link to="/courses" className="hover:text-foreground">
                    Browse courses
                  </Link>
                </li>
              </ul>
            </div>
          </div>
          <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-8">
            <Text size="sm" className="text-foreground-muted">
              © {new Date().getFullYear()} Learnverse. All rights reserved.
            </Text>
            <div className="flex items-center gap-4">
              <span>🏆</span>
              <Text size="sm" className="text-foreground-muted">
                Built with React, Node, FastAPI & Prisma
              </Text>
            </div>
          </div>
        </Container>
      </footer>
    </div>
  );
}
