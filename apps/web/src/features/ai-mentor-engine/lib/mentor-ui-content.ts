import type { MentorIntent, MentorSuggestion } from '@learnverse/types';

export type MentorUiView = 'home' | 'chat' | 'history';

export type MentorQuickActionId =
  | 'explain'
  | 'hint'
  | 'code'
  | 'learn'
  | 'practice'
  | 'motivate';

export interface MentorQuickAction {
  id: MentorQuickActionId;
  intent: MentorIntent;
  label: string;
  description: string;
  prompt: string;
}

export interface MentorUiMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  intent?: MentorIntent | null;
  createdAt: string;
}

export interface MentorUiConversation {
  id: string;
  title: string;
  intent: MentorIntent | null;
  updatedAt: string;
  messages: MentorUiMessage[];
}

export const MENTOR_QUICK_ACTIONS: MentorQuickAction[] = [
  {
    id: 'explain',
    intent: 'explain_concept',
    label: 'Explain',
    description: 'Break down a concept clearly',
    prompt: 'Explain this concept in simple terms with a short analogy:',
  },
  {
    id: 'hint',
    intent: 'give_hint',
    label: 'Hint',
    description: 'Nudge without spoiling',
    prompt: 'Give me a gentle hint for this problem without revealing the full answer:',
  },
  {
    id: 'code',
    intent: 'review_code',
    label: 'Code',
    description: 'Ask about code or bugs',
    prompt: 'Help me understand this code and suggest one improvement:\n\n```python\n# paste your code here\n```',
  },
  {
    id: 'learn',
    intent: 'answer_question',
    label: 'Learn',
    description: 'Ask a learning question',
    prompt: 'I have a learning question:',
  },
  {
    id: 'practice',
    intent: 'encourage_practice',
    label: 'Practice',
    description: 'Get a practice nudge',
    prompt: 'Suggest a short practice exercise I can finish in 10 minutes.',
  },
  {
    id: 'motivate',
    intent: 'motivate',
    label: 'Motivate',
    description: 'A quick confidence boost',
    prompt: 'Give me a short motivational boost for studying today.',
  },
];

export const LEARNING_PROMPTS: MentorSuggestion[] = [
  {
    id: 'learn-1',
    type: 'starter_prompt',
    intent: 'explain_concept',
    title: 'Explain with an analogy',
    prompt: 'Explain recursion using a simple real-world analogy.',
    priority: 'high',
  },
  {
    id: 'learn-2',
    type: 'starter_prompt',
    intent: 'answer_question',
    title: 'What should I learn next?',
    prompt: 'Based on a typical beginner path, what should I learn next after variables and loops?',
    priority: 'medium',
  },
  {
    id: 'learn-3',
    type: 'lesson_recommendation',
    intent: 'recommend_lesson',
    title: 'Recommend a lesson',
    prompt: 'Recommend a lesson to strengthen my fundamentals and tell me why.',
    priority: 'high',
  },
];

export const CODE_PROMPTS: MentorSuggestion[] = [
  {
    id: 'code-1',
    type: 'code_review',
    intent: 'review_code',
    title: 'Why is this failing?',
    prompt:
      'Why might this fail?\n\n```python\nnums = [1, 2, 3]\nprint(nums[3])\n```',
    priority: 'high',
  },
  {
    id: 'code-2',
    type: 'code_review',
    intent: 'review_code',
    title: 'Make this cleaner',
    prompt:
      'How can I make this cleaner?\n\n```javascript\nfunction sum(arr) {\n  let t = 0;\n  for (let i = 0; i < arr.length; i++) t += arr[i];\n  return t;\n}\n```',
    priority: 'medium',
  },
  {
    id: 'code-3',
    type: 'hint',
    intent: 'give_hint',
    title: 'Debug approach',
    prompt: 'Give me a step-by-step debugging approach for a function that returns the wrong value.',
    priority: 'medium',
  },
];

export const HOME_SUGGESTIONS: MentorSuggestion[] = [
  ...LEARNING_PROMPTS.slice(0, 2),
  ...CODE_PROMPTS.slice(0, 1),
  {
    id: 'home-motivate',
    type: 'motivation',
    intent: 'motivate',
    title: 'Keep me going',
    prompt: 'Remind me why small daily practice compounds into real skill.',
    priority: 'medium',
  },
];

function detectIntent(message: string): MentorIntent {
  const lower = message.toLowerCase();
  if (/```|code|bug|error|function|python|javascript/.test(lower)) return 'review_code';
  if (/hint|stuck|don't give away|spoiler/.test(lower)) return 'give_hint';
  if (/motivate|encourage|confidence|tired/.test(lower)) return 'motivate';
  if (/practice|exercise|drill/.test(lower)) return 'encourage_practice';
  if (/recommend|next lesson|what should i learn/.test(lower)) return 'recommend_lesson';
  if (/quiz|mistake|wrong answer/.test(lower)) return 'explain_quiz_mistake';
  if (/explain|what is|how does|concept/.test(lower)) return 'explain_concept';
  return 'answer_question';
}

/** Local stub replies — UI-only until a provider is connected. */
export function buildStubAssistantReply(userMessage: string, intent?: MentorIntent | null): string {
  const resolved = intent ?? detectIntent(userMessage);
  const preview = userMessage.trim().slice(0, 140);

  switch (resolved) {
    case 'explain_concept':
      return [
        'Here’s a clear way to think about it:',
        '',
        '**Core idea** — start with one sentence that captures the “why”.',
        '',
        '**Analogy** — compare it to something familiar from everyday life.',
        '',
        '**Remember**',
        '- One key definition',
        '- One common pitfall',
        '- One tiny example to try next',
        '',
        `_You asked about:_ ${preview || 'this concept'}`,
        '',
        '> AI Mentor is in interface mode — replies are architectural stubs for now.',
      ].join('\n');
    case 'give_hint':
      return [
        '**Gentle hint** (no full spoilers):',
        '',
        '1. Restate what the problem is asking for in your own words.',
        '2. Look at the **first input or condition** that changes the outcome.',
        '3. Try one small experiment before rewriting everything.',
        '',
        'Want a slightly stronger nudge? Ask for “one more hint”.',
      ].join('\n');
    case 'review_code':
      return [
        '**Code review preview** (playground integration coming later):',
        '',
        'When you share a snippet, I’ll look for:',
        '1. Correctness — does it do what you intend?',
        '2. Clarity — can a teammate read it quickly?',
        '3. One improvement — a single high-leverage change.',
        '',
        'Example of a helpful reply format:',
        '',
        '```python',
        '# Prefer clear names and early returns',
        'def average(values):',
        '    if not values:',
        '        return 0',
        '    return sum(values) / len(values)',
        '```',
        '',
        `_Snippet context:_ ${preview || 'paste code to continue'}`,
      ].join('\n');
    case 'recommend_lesson':
      return [
        '**Lesson recommendation** (stub):',
        '',
        'Keep momentum on your current path:',
        '1. Finish the next unfinished lesson',
        '2. Reinforce with a short practice block',
        '3. Revisit any quiz mistakes within 24 hours',
        '',
        'A live mentor will personalize this from your skill tree and weak topics.',
      ].join('\n');
    case 'motivate':
      return [
        'You’ve already shown up — that matters.',
        '',
        '**One small win:** pick a 15-minute focus block, finish one exercise, then stop on a high note.',
        '',
        'Progress compounds quietly. I’m here whenever you want the next nudge.',
      ].join('\n');
    case 'encourage_practice':
      return [
        '**Practice nudge**',
        '',
        'Try this 10-minute loop:',
        '1. Write a tiny function from memory',
        '2. Run one test case',
        '3. Refactor one name or edge case',
        '',
        'Short reps beat long cram sessions.',
      ].join('\n');
    case 'explain_quiz_mistake':
      return [
        '**Quiz review framework**',
        '',
        '1. Restate the question',
        '2. Compare your choice to the correct reasoning',
        '3. Name the trap (wording, concept mix-up, or rush)',
        '4. Try a similar question immediately',
        '',
        'Mistakes are useful data — let’s turn this one into a lasting fix.',
      ].join('\n');
    case 'answer_question':
    default:
      return [
        'I’m your **AI Mentor** — ready to help with concepts, hints, code, and practice.',
        '',
        `_You said:_ ${preview || '…'}`,
        '',
        'Here’s a useful next step:',
        '- Clarify the goal in one sentence',
        '- Share any code, quiz, or lesson context',
        '- Ask for an explanation, hint, or practice drill',
        '',
        '> Live AI responses will plug in later without changing this chat UI.',
      ].join('\n');
  }
}

export function deriveConversationTitle(firstMessage: string): string {
  const text = firstMessage.trim().replace(/\s+/g, ' ');
  if (!text) return 'New chat';
  return text.length > 48 ? `${text.slice(0, 45)}…` : text;
}

export function createId(prefix: string): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}_${Date.now().toString(36)}`;
}
