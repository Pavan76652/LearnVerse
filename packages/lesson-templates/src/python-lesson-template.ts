import type {
  LessonTemplateBlockSpec,
  LessonTemplateDefinition,
  LessonTemplateSectionDef,
  PythonLessonBlockKey,
  PythonLessonTemplateContext,
} from './types.js';
import { generateLessonContent, newContentId } from './python-content-generator.js';
import {
  buildM01L01IntroductionToPythonBlocks,
  M01_L01_SLUG,
} from './lessons/m01-l01-introduction-to-python.js';

export const PYTHON_VISUALIZER_STARTER = `numbers = [1, 2, 3]
total = 0

for n in numbers:
    total = total + n

print(total)`;

/** Full 28-section order matching product lesson experience */
export const PYTHON_LESSON_BLOCK_KEY_ORDER: PythonLessonBlockKey[] = [
  'Introduction',
  'LearningObjectives',
  'Prerequisites',
  'RealWorldStory',
  'RealWorldExample',
  'AnimatedExplanation',
  'VisualFlowchart',
  'ConceptDiagram',
  'MindMap',
  'MemoryTrick',
  'SyntaxExplanation',
  'CodeExecution',
  'InteractiveExamples',
  'CodeVisualizer',
  'PracticeProblems',
  'Quiz',
  'Assignment',
  'MiniProject',
  'InterviewQuestions',
  'CheatSheet',
  'Flashcards',
  'RevisionNotes',
  'Summary',
  'AiTutor',
  'Discussion',
  'Resources',
  'CapstoneProject',
  'NextLesson',
];

export const PYTHON_LESSON_TEMPLATE_SECTIONS: LessonTemplateSectionDef[] = [
  { blockKey: 'Introduction', type: 'paragraph', title: 'Hero', label: 'Hero', description: 'Hero + overview', required: true },
  { blockKey: 'LearningObjectives', type: 'learning_objectives', title: 'Learning Objectives', label: 'Learning Objectives', description: 'Outcomes', required: true },
  { blockKey: 'Prerequisites', type: 'prerequisites', title: 'Prerequisites', label: 'Prerequisites', description: 'What you need first', required: true },
  { blockKey: 'RealWorldStory', type: 'paragraph', title: 'Story', label: 'Story', description: 'Narrative hook', required: true },
  { blockKey: 'RealWorldExample', type: 'callout', title: 'Real-World Example', label: 'Real-World Example', description: 'Industry use', required: true },
  { blockKey: 'AnimatedExplanation', type: 'animation', title: 'Animation', label: 'Animation', description: 'Animated explanation', required: true },
  { blockKey: 'VisualFlowchart', type: 'flowchart', title: 'Flowchart', label: 'Flowchart', description: 'Process flow', required: true },
  { blockKey: 'ConceptDiagram', type: 'flowchart', title: 'Step-by-Step Diagram', label: 'Step-by-Step Diagram', description: 'Concept diagram', required: true },
  { blockKey: 'MindMap', type: 'mind_map', title: 'Mind Map', label: 'Mind Map', description: 'Concept map', required: true },
  { blockKey: 'MemoryTrick', type: 'tip', title: 'Memory Tricks', label: 'Memory Tricks', description: 'Mnemonics', required: true },
  { blockKey: 'SyntaxExplanation', type: 'code_block', title: 'Syntax', label: 'Syntax', description: 'Syntax reference', required: true },
  { blockKey: 'CodeExecution', type: 'code_block', title: 'Live Code Example', label: 'Live Code Example', description: 'Annotated example', required: true },
  { blockKey: 'InteractiveExamples', type: 'code_playground', title: 'Interactive Playground', label: 'Interactive Playground', description: 'Hands-on IDE', required: true },
  { blockKey: 'CodeVisualizer', type: 'interactive_diagram', title: 'Code Visualizer', label: 'Code Visualizer', description: 'Execution visualization', required: true },
  { blockKey: 'PracticeProblems', type: 'callout', title: 'Coding Exercise', label: 'Coding Exercise', description: 'Practice problems', required: true },
  { blockKey: 'Quiz', type: 'quiz', title: 'Quiz', label: 'Quiz', description: 'Knowledge check', required: true },
  { blockKey: 'Assignment', type: 'assignment', title: 'Assignment', label: 'Assignment', description: 'Guided task', required: true },
  { blockKey: 'MiniProject', type: 'mini_project', title: 'Mini Project', label: 'Mini Project', description: 'Applied project', required: true },
  { blockKey: 'InterviewQuestions', type: 'interview_questions', title: 'Interview Questions', label: 'Interview Questions', description: 'Interview prep', required: true },
  { blockKey: 'CheatSheet', type: 'cheat_sheet', title: 'Cheat Sheet', label: 'Cheat Sheet', description: 'Quick reference', required: true },
  { blockKey: 'Flashcards', type: 'flashcards', title: 'Flashcards', label: 'Flashcards', description: 'Spaced repetition', required: true },
  { blockKey: 'RevisionNotes', type: 'paragraph', title: 'Revision Notes', label: 'Revision Notes', description: 'Review notes', required: true },
  { blockKey: 'Summary', type: 'summary', title: 'Summary', label: 'Summary', description: 'Takeaways', required: true },
  { blockKey: 'AiTutor', type: 'ai_tutor', title: 'AI Tutor', label: 'AI Tutor', description: 'AI help', required: true },
  { blockKey: 'Discussion', type: 'callout', title: 'Common Mistakes & Debug', label: 'Common Mistakes & Debug', description: 'Pitfalls', required: true },
  { blockKey: 'Resources', type: 'external_links', title: 'Resources', label: 'Resources', description: 'Further reading', required: true },
  { blockKey: 'CapstoneProject', type: 'capstone_project', title: 'Capstone Idea', label: 'Capstone Idea', description: 'Larger project hook', required: false },
  { blockKey: 'NextLesson', type: 'paragraph', title: 'Next Lesson', label: 'Next Lesson', description: 'Continue path', required: true },
];

export const PYTHON_STANDARD_LESSON_TEMPLATE: LessonTemplateDefinition = {
  id: 'python-standard',
  name: 'Python Standard Lesson',
  description:
    'Full interactive Python lesson: hero, objectives, visuals, playground, quiz, projects, interview prep, flashcards, AI tutor, and next lesson.',
  language: 'python',
  version: '2.0.0',
  sectionCount: PYTHON_LESSON_TEMPLATE_SECTIONS.length,
  sections: PYTHON_LESSON_TEMPLATE_SECTIONS,
  blockKeyOrder: PYTHON_LESSON_BLOCK_KEY_ORDER,
};

export function buildPythonLessonBlocks(ctx: PythonLessonTemplateContext): LessonTemplateBlockSpec[] {
  if (
    ctx.lessonSlug === M01_L01_SLUG ||
    ctx.lessonTitle === 'Introduction to Python' ||
    ctx.lessonTitle === 'What is Python and Why Learn It'
  ) {
    return buildM01L01IntroductionToPythonBlocks({
      lessonSlug: ctx.lessonSlug,
      nextLessonTitle: ctx.nextLessonTitle,
    });
  }

  const c = generateLessonContent(ctx.lessonTitle, ctx.moduleTitle);
  const objectives = ctx.learningObjectives?.length ? ctx.learningObjectives : c.objectives;
  const prerequisites = ctx.prerequisites?.length ? ctx.prerequisites : c.prerequisites;

  const blocks: LessonTemplateBlockSpec[] = [
    {
      blockKey: 'Introduction',
      type: 'paragraph',
      title: 'Hero',
      payload: {
        markdown: `# ${ctx.lessonTitle}\n\n**${c.level}** | ~${c.estimatedMinutes} min | ${ctx.moduleTitle ?? 'Python Complete'}\n\n> ${c.heroTagline}\n\nWelcome to **${ctx.lessonTitle}**. This lesson is fully interactive - read, visualize, code, quiz, and ship a mini project.`,
      },
    },
    {
      blockKey: 'LearningObjectives',
      type: 'learning_objectives',
      title: 'Learning Objectives',
      payload: { title: 'What You Will Learn', objectives },
    },
    {
      blockKey: 'Prerequisites',
      type: 'prerequisites',
      title: 'Prerequisites',
      payload: { title: 'Before You Start', items: prerequisites },
    },
    {
      blockKey: 'RealWorldStory',
      type: 'paragraph',
      title: 'Real World Story',
      payload: { markdown: c.story },
    },
    {
      blockKey: 'RealWorldExample',
      type: 'callout',
      title: 'Real-World Example',
      payload: { variant: 'info', title: 'In the Real World', markdown: c.realWorld },
    },
    {
      blockKey: 'AnimatedExplanation',
      type: 'animation',
      title: 'Animated Explanation',
      payload: { markdown: c.animationMarkdown, assetUrl: null, autoplay: false },
    },
    {
      blockKey: 'VisualFlowchart',
      type: 'flowchart',
      title: 'Visual Flowchart',
      payload: { title: `${ctx.lessonTitle} Flow`, mermaid: c.flowchartMermaid },
    },
    {
      blockKey: 'ConceptDiagram',
      type: 'flowchart',
      title: 'Step-by-Step Diagram',
      payload: { title: `${ctx.lessonTitle} Steps`, mermaid: c.conceptDiagramMermaid },
    },
    {
      blockKey: 'MindMap',
      type: 'mind_map',
      title: 'Mind Map',
      payload: { title: `${ctx.lessonTitle} Mind Map`, mermaid: c.mindMapMermaid },
    },
    {
      blockKey: 'MemoryTrick',
      type: 'tip',
      title: 'Memory Tricks',
      payload: { title: 'Remember This', markdown: c.memoryTrick },
    },
    {
      blockKey: 'SyntaxExplanation',
      type: 'code_block',
      title: 'Syntax',
      payload: {
        language: 'python',
        code: c.syntaxCode,
        filename: `${ctx.lessonSlug}-syntax.py`,
        showLineNumbers: true,
      },
    },
    {
      blockKey: 'CodeExecution',
      type: 'code_block',
      title: 'Live Code Example',
      payload: {
        language: 'python',
        code: c.exampleCode,
        filename: `${ctx.lessonSlug}-example.py`,
        showLineNumbers: true,
      },
    },
    {
      blockKey: 'InteractiveExamples',
      type: 'code_playground',
      title: 'Interactive Playground',
      payload: {
        language: 'python',
        mode: 'script',
        starterCode: c.playgroundCode,
        solutionCode: null,
        instructions: c.playgroundInstructions,
        readOnly: false,
      },
    },
    {
      blockKey: 'CodeVisualizer',
      type: 'interactive_diagram',
      title: 'Execution & Memory Visualizer',
      payload: {
        kind: 'python-code-trace',
        title: 'Code Execution Visualizer',
        description: `Step through ${ctx.lessonTitle}: variables, stack, heap, and control flow.`,
        source: c.visualizerCode,
        data: { language: 'python', source: c.visualizerCode, steps: [] },
      },
    },
    {
      blockKey: 'PracticeProblems',
      type: 'callout',
      title: 'Coding Exercise',
      payload: { variant: 'info', title: 'Practice Problems', markdown: c.practiceProblems },
    },
    {
      blockKey: 'Quiz',
      type: 'quiz',
      title: 'Quiz',
      payload: {
        title: `${ctx.lessonTitle} Quiz`,
        passingScore: 70,
        questions: c.quiz.map((q) => ({
          id: newContentId(),
          prompt: q.prompt,
          explanation: q.explanation,
          options: q.options.map((o) => ({
            id: newContentId(),
            text: o.text,
            isCorrect: o.correct,
          })),
        })),
      },
    },
    {
      blockKey: 'Assignment',
      type: 'assignment',
      title: 'Assignment',
      payload: {
        title: `${ctx.lessonTitle} Assignment`,
        instructions: c.assignment,
        maxScore: 100,
        dueInDays: null,
      },
    },
    {
      blockKey: 'MiniProject',
      type: 'mini_project',
      title: 'Mini Project',
      payload: {
        title: `${ctx.lessonTitle} Mini Project`,
        brief: c.miniProject,
        rubric: 'Correctness | Clarity | Creativity | Reflection',
        maxScore: 100,
      },
    },
    {
      blockKey: 'InterviewQuestions',
      type: 'interview_questions',
      title: 'Interview Questions',
      payload: {
        title: `${ctx.lessonTitle} Interview Prep`,
        questions: c.interview.map((q) => ({
          id: newContentId(),
          question: q.question,
          answer: q.answer,
          difficulty: q.difficulty,
        })),
      },
    },
    {
      blockKey: 'CheatSheet',
      type: 'cheat_sheet',
      title: 'Cheat Sheet',
      payload: { title: `${ctx.lessonTitle} Cheat Sheet`, markdown: c.cheatSheet },
    },
    {
      blockKey: 'Flashcards',
      type: 'flashcards',
      title: 'Flashcards',
      payload: {
        title: `${ctx.lessonTitle} Flashcards`,
        cards: c.flashcards.map((card) => ({
          id: newContentId(),
          front: card.front,
          back: card.back,
        })),
      },
    },
    {
      blockKey: 'RevisionNotes',
      type: 'paragraph',
      title: 'Revision Notes',
      payload: { markdown: c.revisionNotes },
    },
    {
      blockKey: 'Summary',
      type: 'summary',
      title: 'Summary',
      payload: { title: 'Lesson Summary', markdown: c.summary },
    },
    {
      blockKey: 'AiTutor',
      type: 'ai_tutor',
      title: 'AI Tutor',
      payload: {
        title: 'AI Tutor',
        prompt: `Ask me anything about ${ctx.lessonTitle}.`,
        context: `Lesson: ${ctx.lessonTitle}. Module: ${ctx.moduleTitle ?? 'Python'}. Slug: ${ctx.lessonSlug}.`,
        suggestedPrompts: [
          `Explain ${ctx.lessonTitle} simply`,
          'Walk me through the playground challenge',
          'Quiz me like an interviewer',
          'Help me debug my code',
        ],
      },
    },
    {
      blockKey: 'Discussion',
      type: 'callout',
      title: 'Common Mistakes & Debugging',
      payload: {
        variant: 'warning',
        title: 'Pitfalls & Debug Playbook',
        markdown: `${c.commonMistakes}\n\n${c.debuggingTips}`,
      },
    },
    {
      blockKey: 'Resources',
      type: 'download_resources',
      title: 'Downloads',
      payload: {
        title: 'Printable Resources',
        resources: [
          {
            id: newContentId(),
            label: `${ctx.lessonTitle} Cheat Sheet (print/PDF)`,
            url: '',
            fileType: 'pdf',
            sizeLabel: 'Browser print',
          },
        ],
      },
    },
    {
      blockKey: 'Resources',
      type: 'external_links',
      title: 'Further Reading',
      payload: {
        title: 'Resources',
        links: [
          {
            id: newContentId(),
            label: 'Python Official Documentation',
            url: 'https://docs.python.org/3/',
            description: 'Language reference & tutorials',
          },
          {
            id: newContentId(),
            label: 'PEP 8 - Style Guide',
            url: 'https://peps.python.org/pep-0008/',
            description: 'Write idiomatic Python',
          },
        ],
      },
    },
    {
      blockKey: 'CapstoneProject',
      type: 'capstone_project',
      title: 'Bigger Project Hook',
      payload: {
        title: `Stretch: ${ctx.moduleTitle ?? 'Module'} Capstone Angle`,
        brief: `Use **${ctx.lessonTitle}** as a building block toward the module capstone and the Final Capstone Projects track (Calculator, Password Manager, Expense Tracker, Library System, Weather App, Chat App, Web Scraper, File Organizer, Automation Scripts, and more).`,
        rubric: 'Prototype | Tests | Polish | Demo',
        maxScore: 100,
      },
    },
    {
      blockKey: 'NextLesson',
      type: 'paragraph',
      title: 'Next Lesson',
      payload: {
        markdown: ctx.nextLessonTitle
          ? `## Next up\n\nContinue to **${ctx.nextLessonTitle}** - keep your streak alive.\n\n[Open next lesson when ready ->]`
          : `## Next up\n\nContinue to the next lesson in **${ctx.moduleTitle ?? 'this module'}**, or jump to the [Python Learning Path](/learn/python) hub.`,
      },
    },
  ];

  return blocks;
}

export function listLessonTemplates(): LessonTemplateDefinition[] {
  return [PYTHON_STANDARD_LESSON_TEMPLATE];
}

export function getLessonTemplate(templateId: string): LessonTemplateDefinition | null {
  if (templateId === 'python-standard') return PYTHON_STANDARD_LESSON_TEMPLATE;
  return null;
}
