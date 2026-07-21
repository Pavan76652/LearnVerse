import { createId } from './create-id.js';
import type { ContentBlockPayloadMap, ContentBlockType } from './types.js';

export function createDefaultPayload<T extends ContentBlockType>(type: T): ContentBlockPayloadMap[T] {
  const defaults: { [K in ContentBlockType]: ContentBlockPayloadMap[K] } = {
    heading: { level: 2, text: 'New Section', anchor: null },
    paragraph: { markdown: 'Enter your paragraph content here. Supports **markdown**, $LaTeX$, and more.' },
    callout: { variant: 'info', title: 'Note', markdown: 'Important information for learners.' },
    tip: { title: 'Pro Tip', markdown: 'A helpful tip for mastering this concept.' },
    warning: { title: 'Warning', markdown: 'Pay attention to this common pitfall.' },
    formula: { latex: 'E = mc^2', displayMode: true, caption: null },
    code_block: {
      language: 'javascript',
      code: '// Your code here\nconsole.log("Hello, Learnverse!");',
      filename: null,
      showLineNumbers: true,
    },
    code_playground: {
      language: 'javascript',
      starterCode: '// Write your solution here\nfunction solve() {\n  return null;\n}',
      solutionCode: null,
      instructions: 'Complete the function below.',
      readOnly: false,
    },
    image: { url: '', alt: 'Image description', caption: null, width: null, height: null },
    video: { url: '', title: 'Video', posterUrl: null, captionsUrl: null },
    audio: { url: '', title: 'Audio clip', transcript: null },
    animation: { markdown: 'Animated explanation content.', assetUrl: null, autoplay: false },
    flowchart: {
      mermaid: 'flowchart TD\n  A[Start] --> B{Decision}\n  B -->|Yes| C[Action]\n  B -->|No| D[End]',
      title: 'Process Flow',
    },
    mind_map: {
      mermaid: 'mindmap\n  root((Concept))\n    Branch A\n      Detail 1\n    Branch B\n      Detail 2',
      title: 'Mind Map',
    },
    timeline: {
      title: 'Timeline',
      events: [
        { id: createId(), date: '2020', title: 'Event 1', description: 'First milestone' },
        { id: createId(), date: '2024', title: 'Event 2', description: 'Second milestone' },
      ],
    },
    interactive_diagram: {
      kind: null,
      data: null,
      title: 'Interactive Diagram',
      description: 'Configure visualization data.',
      mermaid: null,
    },
    interactive_learning: {
      title: 'Interactive Learning',
      instructions: 'Complete each activity to reinforce the concept.',
      blocks: [],
    },
    table: {
      title: 'Data Table',
      columns: [
        { key: 'col1', label: 'Column 1', align: 'left' },
        { key: 'col2', label: 'Column 2', align: 'left' },
      ],
      rows: [{ col1: 'Value 1', col2: 'Value 2' }],
      caption: null,
    },
    quiz: {
      title: 'Knowledge Check',
      passingScore: 70,
      xpReward: 100,
      shuffleQuestions: false,
      questions: [
        {
          id: createId(),
          type: 'single_choice',
          prompt: 'Sample question?',
          difficulty: 'easy',
          xpReward: 10,
          hint: null,
          explanation: 'Explanation after answering.',
          options: [
            { id: createId(), text: 'Option A', isCorrect: true },
            { id: createId(), text: 'Option B', isCorrect: false },
          ],
        },
      ],
    },
    assignment: {
      title: 'Practice Assignment',
      instructions: 'Complete the following task and submit your work.',
      maxScore: 100,
      dueInDays: null,
    },
    flashcards: {
      title: 'Flashcard Deck',
      cards: [
        { id: createId(), front: 'Term', back: 'Definition' },
        { id: createId(), front: 'Concept', back: 'Explanation' },
      ],
    },
    cheat_sheet: {
      title: 'Quick Reference',
      markdown: '| Key | Value |\n|-----|-------|\n| Item 1 | Description |',
    },
    interview_questions: {
      title: 'Interview Prep',
      questions: [
        { id: createId(), question: 'Explain this concept.', answer: null, difficulty: 'medium' },
      ],
    },
    mini_project: {
      title: 'Mini Project',
      brief: 'Build a small project to apply what you learned.',
      rubric: null,
      maxScore: 100,
    },
    capstone_project: {
      title: 'Capstone Project',
      brief: 'Complete a comprehensive project demonstrating mastery.',
      rubric: null,
      maxScore: 100,
    },
    ai_tutor: {
      title: 'AI Tutor',
      prompt: 'Ask me anything about this lesson.',
      context: null,
      suggestedPrompts: ['Explain this concept', 'Give me a hint', 'Quiz me on this topic'],
    },
    download_resources: {
      title: 'Downloads',
      resources: [{ id: createId(), label: 'Resource PDF', url: '', fileType: 'pdf', sizeLabel: null }],
    },
    external_links: {
      title: 'Further Reading',
      links: [
        { id: createId(), label: 'Documentation', url: 'https://example.com', description: 'Official docs' },
      ],
    },
    learning_objectives: {
      title: 'What You Will Learn',
      objectives: ['Understand core concepts', 'Apply knowledge in practice', 'Build real-world skills'],
    },
    prerequisites: {
      title: 'Before You Begin',
      items: ['Basic programming knowledge', 'Familiarity with command line'],
    },
    summary: {
      title: 'Lesson Summary',
      markdown: '## Key Takeaways\n\n- Point 1\n- Point 2\n- Point 3',
    },
  };

  return JSON.parse(JSON.stringify(defaults[type])) as ContentBlockPayloadMap[T];
}
