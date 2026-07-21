import type { MasterLessonDocument } from '../types/master-lesson-document';

/**
 * Language-agnostic sample document for the Master Lesson Template preview.
 * Not a real course lesson — demonstrates the schema only.
 */
export const SAMPLE_MASTER_LESSON: MasterLessonDocument = {
  id: 'template-preview',
  progressKey: 'master-template/preview',
  hero: {
    eyebrow: 'Master Lesson Template',
    title: 'How a LearnVerse lesson feels',
    subtitle: 'See, interact, and practice — a reusable experience for every future course.',
    difficulty: 'beginner',
    estimatedMinutes: 18,
    xpReward: 120,
    objectives: [
      'Understand the lesson flow at a glance',
      'Move from story → concept → practice',
      'Leave with a clear sense of progress',
    ],
    ctaLabel: 'Continue',
  },
  objectives: {
    objectives: [
      'Recognize each learning section and its purpose',
      'Use visuals and demos before reading long text',
      'Practice with feedback and short quizzes',
    ],
    skills: ['Focus', 'Practice loops', 'Self-check'],
    prerequisites: ['Curiosity', 'A quiet 15 minutes'],
    expectedOutcome: 'You can navigate any LearnVerse lesson using this same template.',
    difficulty: 'beginner',
    estimatedMinutes: 18,
  },
  story: {
    title: 'A short story',
    scenes: [
      {
        id: 's1',
        label: 'Scene 1',
        title: 'The blank canvas',
        narration: 'Every skill starts as an empty page. The goal is not perfection — it is the next clear step.',
        dialogue: [
          { speaker: 'Mentor', line: 'We learn faster when we see the idea before we memorize it.' },
        ],
      },
      {
        id: 's2',
        label: 'Scene 2',
        title: 'Make it visible',
        narration: 'Diagrams, timelines, and demos turn abstract ideas into something you can point at.',
        dialogue: [
          { speaker: 'You', line: 'So I should explore first, then practice?' },
          { speaker: 'Mentor', line: 'Exactly. Understanding before drills.' },
        ],
      },
      {
        id: 's3',
        label: 'Scene 3',
        title: 'Lock it in',
        narration: 'A short challenge and quiz confirm the idea stuck — then you claim your progress.',
      },
    ],
  },
  concept: {
    intro: 'Keep explanations short. Prefer cards over paragraphs.',
    cards: [
      {
        id: 'c1',
        title: 'One idea per card',
        body: 'If a card needs a scroll, split it. Clarity beats completeness.',
        tone: 'note',
        icon: 'book',
      },
      {
        id: 'c2',
        title: 'Show an example',
        body: 'Concrete beats abstract. One tiny example beats three definitions.',
        tone: 'example',
        icon: 'code',
      },
      {
        id: 'c3',
        title: 'Tip',
        body: 'Use the playground when curiosity spikes — do not wait until the end.',
        tone: 'tip',
        icon: 'sparkles',
      },
      {
        id: 'c4',
        title: 'Watch out',
        body: 'Skipping the demo and jumping to the quiz usually costs more time later.',
        tone: 'warning',
        icon: 'alert',
      },
    ],
  },
  visual: {
    storageKey: 'master-template-preview',
    tabs: [
      {
        id: 'flow',
        label: 'Flowchart',
        kind: 'flowchart',
        description: 'How a lesson flows.',
        payload: {
          nodes: ['Hero', 'Objectives', 'Story', 'Concept', 'Practice', 'Complete'],
        },
      },
      {
        id: 'map',
        label: 'Mind map',
        kind: 'mindmap',
        description: 'What this template contains.',
        payload: {
          center: 'Master Template',
          items: ['Visuals', 'Demo', 'Playground', 'Quiz', 'AI assist'],
        },
      },
      {
        id: 'time',
        label: 'Timeline',
        kind: 'timeline',
        description: 'Suggested pacing.',
        payload: {
          steps: ['Orient (2m)', 'Story (3m)', 'Concept (4m)', 'Practice (6m)', 'Review (3m)'],
        },
      },
      {
        id: 'mem',
        label: 'Memory',
        kind: 'memory',
        description: 'What to remember.',
        payload: {
          items: ['See first', 'Try second', 'Check third'],
        },
      },
      {
        id: 'diag',
        label: 'Diagram',
        kind: 'diagram',
        description: 'Template architecture.',
        payload: {
          summary: 'Document → MasterLessonTemplate → LessonLayout → Sections',
        },
      },
    ],
  },
  demo: {
    title: 'Interactive demo',
    steps: [
      {
        id: 'd1',
        title: 'Step 1 — Arrive',
        body: 'The hero tells you what this lesson is and why it matters.',
        resultHint: 'You know the goal before you scroll.',
        stageLabel: 'Hero',
        stageCode: 'title → time → XP → continue()',
      },
      {
        id: 'd2',
        title: 'Step 2 — Explore',
        body: 'Story and visuals build intuition without a lecture.',
        resultHint: 'Curiosity is awake.',
        stageLabel: 'Story + Visual',
        stageCode: 'scene.next()\nvisual.show("flowchart")',
      },
      {
        id: 'd3',
        title: 'Step 3 — Practice',
        body: 'Playground and challenges turn understanding into skill.',
        resultHint: 'You produced something, not just read something.',
        stageLabel: 'Practice',
        stageCode: 'run()\nsubmit(attempt)',
      },
      {
        id: 'd4',
        title: 'Final result',
        body: 'Quiz + summary + completion close the loop with clear progress.',
        resultHint: 'Ready for the next lesson.',
        stageLabel: 'Complete',
        stageCode: 'claim(xp)\nnextLesson()',
      },
    ],
  },
  playground: {
    language: 'text',
    title: 'Try it',
    initialCode: `# Write a one-line goal for this session\nmy_goal = "Finish the template walkthrough"\nprint(my_goal)\n`,
    sampleOutput: 'Finish the template walkthrough',
    hintPlaceholder: 'AI Hint — ask for a nudge without spoiling the answer.',
  },
  practice: {
    title: 'Design a micro-lesson outline',
    prompt: 'List three section titles you would use to teach any small skill using this template.',
    difficulty: 'beginner',
    xpReward: 40,
    maxAttempts: 3,
    answerPlaceholder: '1) …\n2) …\n3) …',
    acceptedAnswers: ['story', 'concept', 'practice', 'quiz', 'visual', 'demo'],
    hints: [
      'Start with a scene that creates curiosity.',
      'Put practice before the quiz.',
    ],
    solution: '1) Story hook\n2) Concept cards\n3) Short practice + quiz',
  },
  quiz: {
    title: 'Quick check',
    questions: [
      {
        id: 'q1',
        type: 'mcq',
        prompt: 'What should come before long reading in a LearnVerse lesson?',
        options: [
          { id: 'a', label: 'A dense textbook chapter' },
          { id: 'b', label: 'Seeing / interacting / practicing' },
          { id: 'c', label: 'A final exam only' },
        ],
        correctOptionIds: ['b'],
        explanation: 'The template prioritizes visuals, demos, and practice over walls of text.',
      },
      {
        id: 'q2',
        type: 'true_false',
        prompt: 'Only one visualization tab should be active at a time.',
        options: [
          { id: 't', label: 'True' },
          { id: 'f', label: 'False' },
        ],
        correctOptionIds: ['t'],
      },
      {
        id: 'q3',
        type: 'ordering',
        prompt: 'Order a healthy lesson flow.',
        orderItems: [
          { id: 'o1', label: 'Orient (hero / objectives)' },
          { id: 'o2', label: 'Explore (story / visuals)' },
          { id: 'o3', label: 'Practice' },
          { id: 'o4', label: 'Check & complete' },
        ],
      },
      {
        id: 'q4',
        type: 'match',
        prompt: 'Match the section to its job.',
        matchPairs: [
          { leftId: 'l1', left: 'Story mode', rightId: 'r1', right: 'Scenes + dialogue' },
          { leftId: 'l2', left: 'Playground', rightId: 'r2', right: 'Write & run' },
          { leftId: 'l3', left: 'Completion', rightId: 'r3', right: 'XP + next step' },
        ],
      },
      {
        id: 'q5',
        type: 'drag_drop',
        prompt: 'Place each action in the right zone.',
        dragItems: [
          { id: 'di1', label: 'Reveal a hint', targetId: 't1' },
          { id: 'di2', label: 'Claim XP', targetId: 't2' },
        ],
        dropTargets: [
          { id: 't1', label: 'Practice challenge' },
          { id: 't2', label: 'Lesson completion' },
        ],
      },
    ],
  },
  summary: {
    takeaways: [
      'Lessons are modular sections driven by a document.',
      'Visuals and demos come before heavy reading.',
      'Practice and quiz close the learning loop.',
    ],
    commonMistakes: [
      'Skipping the demo and guessing on the quiz',
      'Treating the AI card like a full chatbot',
    ],
    revisionNotes: [
      'Document → MasterLessonTemplate → sections',
      'Omit a block in the document to hide that section',
    ],
  },
  aiAssistant: {
    actions: [
      { id: 'explain', label: 'Explain', prompt: 'Explain this lesson structure simply.' },
      { id: 'hint', label: 'Hint', prompt: 'Give a tiny hint for the practice card.' },
      { id: 'example', label: 'Example', prompt: 'Show a miniature example of a good section.' },
      { id: 'ask', label: 'Ask AI', prompt: '' },
    ],
  },
  completion: {
    title: 'Template walkthrough complete',
    message: 'You finished the master lesson experience. Future courses plug into this same shell.',
    xpReward: 120,
    coins: 10,
    nextLessonLabel: 'Back to dashboard',
    nextLessonHref: '/dashboard',
    reviewLabel: 'Review lesson',
  },
};
