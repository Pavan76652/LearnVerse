import { motion } from 'framer-motion';
import {
  Badge,
  Button,
  Card,
  CardContent,
  Container,
  Heading,
  Text,
} from '@learnverse/ui';
import { ArrowRight, Bot, Brain, Code2, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';

const fadeUp = {
  initial: { opacity: 0, y: 20 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-60px' },
  transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] },
};

const LEARNING_STACK = [
  { emoji: '🐍', title: 'Python', description: 'Syntax, OOP, async, testing, and production patterns' },
  { emoji: '📊', title: 'Data Science', description: 'NumPy, Pandas, SQL, stats, and visualization' },
  { emoji: '🤖', title: 'Machine Learning', description: 'Classical ML, deep learning, NLP, and computer vision' },
  { emoji: '✨', title: 'Generative AI', description: 'LLMs, RAG, LangChain, LangGraph, and AI agents' },
];

const MISSION_POINTS = [
  'Structured paths from beginner to expert — no scattered tutorials',
  'Interactive lessons with code playgrounds, visualizers, and AI tutor',
  'Gamified progress with XP, badges, streaks, and certificates',
  'Built for careers: projects, interview prep, and real-world skills',
];

export function AboutPage() {
  return (
    <div className="min-h-screen bg-background">
      <Container className="space-y-16 py-12 md:py-16">
        <motion.section className="mx-auto max-w-3xl text-center" {...fadeUp}>
          <Badge variant="secondary" className="mb-4">
            About LearnVerse
          </Badge>
          <Heading level={1} className="mb-4">
            Learn Python to AI Agents — one universe
          </Heading>
          <Text className="text-lg text-foreground-secondary">
            LearnVerse is a modern learning platform built for developers who want a clear path from
            Python fundamentals to building autonomous AI agents. We combine structured curriculum,
            hands-on projects, and an AI tutor that adapts to your pace.
          </Text>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button asChild size="lg">
              <Link to="/register">
                Start learning free
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link to="/courses">Browse courses</Link>
            </Button>
          </div>
        </motion.section>

        <motion.section {...fadeUp}>
          <div className="mb-8 text-center">
            <Heading level={2} className="mb-2">
              Our story
            </Heading>
            <Text className="mx-auto max-w-2xl text-foreground-secondary">
              We started LearnVerse because learning tech skills online often feels fragmented —
              videos here, docs there, no clear progression. We built a single platform where every
              lesson connects to the next, from your first print statement to deploying RAG pipelines
              and multi-agent systems.
            </Text>
          </div>
          <Card className="border-border bg-surface">
            <CardContent className="grid gap-6 p-6 md:grid-cols-3 md:p-8">
              <div className="text-center">
                <Code2 className="mx-auto mb-3 h-8 w-8 text-primary" />
                <Text className="font-semibold">Code-first</Text>
                <Text size="sm" className="mt-1 text-foreground-muted">
                  Every concept includes runnable examples and playgrounds
                </Text>
              </div>
              <div className="text-center">
                <Brain className="mx-auto mb-3 h-8 w-8 text-primary" />
                <Text className="font-semibold">Visual learning</Text>
                <Text size="sm" className="mt-1 text-foreground-muted">
                  Flowcharts, animations, and trace visualizers for deep understanding
                </Text>
              </div>
              <div className="text-center">
                <Bot className="mx-auto mb-3 h-8 w-8 text-primary" />
                <Text className="font-semibold">AI-powered</Text>
                <Text size="sm" className="mt-1 text-foreground-muted">
                  Personal AI tutor, recommendations, and revision tools
                </Text>
              </div>
            </CardContent>
          </Card>
        </motion.section>

        <motion.section {...fadeUp}>
          <div className="mb-8 text-center">
            <Heading level={2} className="mb-2">
              Our mission
            </Heading>
            <Text className="mx-auto max-w-2xl text-foreground-secondary">
              Make world-class tech education accessible, engaging, and career-ready for every learner.
            </Text>
          </div>
          <ul className="mx-auto grid max-w-2xl gap-3">
            {MISSION_POINTS.map((point) => (
              <li
                key={point}
                className="flex items-start gap-3 rounded-lv border border-border bg-surface px-4 py-3"
              >
                <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <Text size="sm">{point}</Text>
              </li>
            ))}
          </ul>
        </motion.section>

        <motion.section {...fadeUp}>
          <div className="mb-8 text-center">
            <Heading level={2} className="mb-2">
              The learning stack
            </Heading>
            <Text className="mx-auto max-w-2xl text-foreground-secondary">
              A curated progression from Python basics to production AI agents — pick a track or follow
              the full roadmap.
            </Text>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {LEARNING_STACK.map((item, index) => (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.08, duration: 0.35 }}
              >
                <Card className="h-full border-border bg-surface">
                  <CardContent className="p-5">
                    <span className="text-3xl" aria-hidden>
                      {item.emoji}
                    </span>
                    <Text className="mt-3 font-semibold">{item.title}</Text>
                    <Text size="sm" className="mt-1 text-foreground-muted">
                      {item.description}
                    </Text>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </motion.section>

        <motion.section className="rounded-lv border border-border bg-surface p-8 text-center" {...fadeUp}>
          <Heading level={2} className="mb-2">
            Ready to begin?
          </Heading>
          <Text className="mx-auto mb-6 max-w-lg text-foreground-secondary">
            Join thousands of learners building real skills — from Python to AI agents.
          </Text>
          <div className="flex flex-wrap justify-center gap-3">
            <Button asChild>
              <Link to="/register">Create free account</Link>
            </Button>
            <Button asChild variant="outline">
              <Link to="/courses">Explore catalog</Link>
            </Button>
          </div>
        </motion.section>
      </Container>
    </div>
  );
}
