import type { AiLearningDashboardData } from '../types';

/**
 * Deterministic stub payload for the AI Learning Dashboard.
 * Replace with a real analytics/AI adapter later — UI stays the same.
 */
export function getStubAiLearningDashboard(): AiLearningDashboardData {
  return {
    generatedAt: new Date().toISOString(),
    insights: [
      {
        id: 'streak',
        label: 'Study streak',
        value: 7,
        suffix: ' days',
        delta: 12,
        hint: 'vs last week',
      },
      {
        id: 'minutes',
        label: 'Focus time',
        value: 142,
        suffix: ' min',
        delta: 8,
        hint: 'this week',
      },
      {
        id: 'accuracy',
        label: 'Quiz accuracy',
        value: 78,
        suffix: '%',
        delta: -3,
        hint: 'last 10 quizzes',
      },
      {
        id: 'lessons',
        label: 'Lessons done',
        value: 24,
        delta: 16,
        hint: 'this month',
      },
    ],
    weakTopics: [
      {
        id: 'wt-1',
        title: 'Recursion',
        courseTitle: 'Python Complete',
        score: 48,
      },
      {
        id: 'wt-2',
        title: 'List comprehensions',
        courseTitle: 'Python Complete',
        score: 55,
      },
      {
        id: 'wt-3',
        title: 'Error handling',
        courseTitle: 'Python Complete',
        score: 61,
      },
      {
        id: 'wt-4',
        title: 'Big-O intuition',
        courseTitle: 'Algorithms Intro',
        score: 52,
      },
    ],
    strongTopics: [
      {
        id: 'st-1',
        title: 'Variables & types',
        courseTitle: 'Python Complete',
        score: 94,
      },
      {
        id: 'st-2',
        title: 'Loops',
        courseTitle: 'Python Complete',
        score: 91,
      },
      {
        id: 'st-3',
        title: 'Functions',
        courseTitle: 'Python Complete',
        score: 88,
      },
      {
        id: 'st-4',
        title: 'Strings',
        courseTitle: 'Python Complete',
        score: 86,
      },
    ],
    nextLesson: {
      id: 'lesson-next',
      title: 'Recursive thinking with call stacks',
      courseTitle: 'Python Complete',
      reason: 'Builds on Functions and fills your Recursion gap',
      completionPct: 12,
      href: '/learn/python',
      estimatedMinutes: 25,
    },
    revision: [
      {
        id: 'rev-1',
        title: 'Recursion flash review',
        description: 'Revisit base cases and stack frames before the next quiz.',
        topic: 'Recursion',
        urgency: 'high',
        href: '/learn/revision',
      },
      {
        id: 'rev-2',
        title: 'List comprehension drills',
        description: '10-minute rewrite practice: loops → comprehensions.',
        topic: 'List comprehensions',
        urgency: 'medium',
        href: '/learn/revision',
      },
      {
        id: 'rev-3',
        title: 'try / except patterns',
        description: 'Refresh common exception patterns you missed last week.',
        topic: 'Error handling',
        urgency: 'low',
        href: '/learn/revision',
      },
    ],
    quizTrends: {
      id: 'quiz-trend',
      title: 'Quiz trends',
      description: 'Accuracy across your last six quiz sessions',
      unit: '%',
      latestLabel: '78% latest',
      points: [
        { label: 'Mon', value: 70 },
        { label: 'Tue', value: 74 },
        { label: 'Wed', value: 68 },
        { label: 'Thu', value: 81 },
        { label: 'Fri', value: 76 },
        { label: 'Sat', value: 78 },
      ],
    },
    codingTrends: {
      id: 'coding-trend',
      title: 'Coding trends',
      description: 'Successful practice runs in the playground',
      unit: 'runs',
      latestLabel: '14 runs this week',
      points: [
        { label: 'Mon', value: 3 },
        { label: 'Tue', value: 5 },
        { label: 'Wed', value: 2 },
        { label: 'Thu', value: 7 },
        { label: 'Fri', value: 4 },
        { label: 'Sat', value: 6 },
      ],
    },
    advice: [
      {
        id: 'adv-1',
        title: 'Protect the streak',
        body: 'A 15-minute recursion practice today keeps your 7-day streak alive and targets your weakest topic.',
        tone: 'encourage',
      },
      {
        id: 'adv-2',
        title: 'Study focus',
        body: 'Quiz accuracy dipped mid-week. Slow down on multi-step questions and restate the ask before choosing.',
        tone: 'focus',
      },
      {
        id: 'adv-3',
        title: 'Practice loop',
        body: 'After the next lesson, open the playground and solve one tiny recursive function from memory.',
        tone: 'practice',
      },
      {
        id: 'adv-4',
        title: 'Revision window',
        body: 'Schedule a short revision on list comprehensions within 48 hours while the concept is still warm.',
        tone: 'revise',
      },
    ],
  };
}
