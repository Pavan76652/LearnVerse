import type {
  HintContext,
  HintDomain,
  HintStepDefinition,
} from '@learnverse/types';
import {
  DEFAULT_HINT_LEVEL_COUNT,
  LEVEL_INTENSITY,
  MAX_HINT_LEVELS,
} from './config.js';

function topicOf(context: HintContext): string {
  return (
    context.concept ??
    context.topic ??
    context.lessonTitle ??
    context.quizQuestion?.slice(0, 80) ??
    context.practicePrompt?.slice(0, 80) ??
    'this challenge'
  );
}

function normalizeAuthoredSteps(steps: HintStepDefinition[]): HintStepDefinition[] {
  return [...steps]
    .filter((s) => s.level >= 1)
    .sort((a, b) => a.level - b.level)
    .slice(0, MAX_HINT_LEVELS)
    .map((step, index) => ({
      ...step,
      level: index + 1,
      intensity: step.intensity ?? LEVEL_INTENSITY[index + 1] ?? 'moderate',
    }));
}

function lessonSteps(topic: string): HintStepDefinition[] {
  return [
    {
      level: 1,
      label: 'Level 1 · Nudge',
      intensity: 'gentle',
      title: 'Refocus on the goal',
      body: `Before digging into details, restate what “${topic}” is trying to teach in one sentence. What should you be able to do after this lesson?`,
    },
    {
      level: 2,
      label: 'Level 2 · Direction',
      intensity: 'moderate',
      title: 'Find the key idea',
      body: `Skim for the central definition or rule related to ${topic}. Ignore side examples for a moment — the core idea usually appears early or in a summary callout.`,
    },
    {
      level: 3,
      label: 'Level 3 · Concept',
      intensity: 'strong',
      title: 'Connect concept to example',
      body: `Map one example in the lesson back to the definition of ${topic}. Ask: which line or step demonstrates the rule, and which part is just setup?`,
    },
    {
      level: 4,
      label: 'Level 4 · Approach',
      intensity: 'reveal',
      title: 'Solidify with a mini check',
      body: `Close the notes and explain ${topic} out loud in 30 seconds, then try one practice item. If you stall, reopen only the definition — not the full walkthrough.`,
    },
  ];
}

function quizSteps(topic: string, context: HintContext): HintStepDefinition[] {
  const optionsNote =
    context.quizOptions && context.quizOptions.length > 0
      ? ` Compare options carefully: ${context.quizOptions.slice(0, 4).join(' · ')}.`
      : '';

  return [
    {
      level: 1,
      label: 'Level 1 · Nudge',
      intensity: 'gentle',
      title: 'Re-read the ask',
      body: `Underline what the question is really asking about “${topic}”. Watch for absolute words like always/never and for multi-part asks.${optionsNote}`,
    },
    {
      level: 2,
      label: 'Level 2 · Direction',
      intensity: 'moderate',
      title: 'Eliminate extremes',
      body: `Cross out answers that contradict a basic fact you already know about ${topic}. Prefer options that match the lesson’s definition over memorized wording.`,
    },
    {
      level: 3,
      label: 'Level 3 · Concept',
      intensity: 'strong',
      title: 'Apply the governing rule',
      body: `Name the rule that decides this question. If two options feel close, identify which one follows the rule for ${topic} and which one is a common distractor.`,
    },
    {
      level: 4,
      label: 'Level 4 · Approach',
      intensity: 'reveal',
      title: 'Verify with a quick test',
      body: `Pick your best answer, then invent a tiny counter-example. If your choice still holds for ${topic}, commit — otherwise revisit level 3’s rule.`,
    },
  ];
}

function codingSteps(topic: string, context: HintContext): HintStepDefinition[] {
  const language = context.language ?? 'your language';
  const hasCode = Boolean(context.code?.trim());

  return [
    {
      level: 1,
      label: 'Level 1 · Nudge',
      intensity: 'gentle',
      title: 'Clarify expected behavior',
      body: hasCode
        ? `Describe the intended input → output for this ${language} snippet before changing anything. What should happen for an empty or edge-case input?`
        : `Write the intended input → output for “${topic}” in one line before coding.`,
    },
    {
      level: 2,
      label: 'Level 2 · Direction',
      intensity: 'moderate',
      title: 'Locate the first failure',
      body: `Add a tiny print/log (or mental trace) around the first branch or loop related to ${topic}. Confirm which line first disagrees with your expected behavior.`,
      codeSnippet: hasCode
        ? undefined
        : `# Trace the first decision point\n# print("checkpoint", value)`,
      language: hasCode ? undefined : language,
    },
    {
      level: 3,
      label: 'Level 3 · Concept',
      intensity: 'strong',
      title: 'Check invariants',
      body: `Ask which invariant should stay true for ${topic} (bounds, types, sortedness, nullability). Fix the smallest place that breaks that invariant.`,
    },
    {
      level: 4,
      label: 'Level 4 · Approach',
      intensity: 'reveal',
      title: 'Structure a minimal fix',
      body: `Prefer an early return or a clearer name over a large rewrite. After the fix, re-run the same edge case you used in level 1.`,
      codeSnippet:
        language === 'python' || !context.language
          ? `def solve(values):\n    if not values:\n        return 0  # edge case first\n    # then the core logic for ${topic}\n    return result`
          : `function solve(values) {\n  if (!values?.length) return 0; // edge case first\n  // then the core logic for ${topic}\n  return result;\n}`,
      language: language === 'your language' ? 'python' : language,
    },
  ];
}

function practiceSteps(topic: string): HintStepDefinition[] {
  return [
    {
      level: 1,
      label: 'Level 1 · Nudge',
      intensity: 'gentle',
      title: 'Shrink the problem',
      body: `Restate the practice goal for “${topic}” as a single verb (“compute”, “transform”, “decide”). Ignore polish until the happy path works.`,
    },
    {
      level: 2,
      label: 'Level 2 · Direction',
      intensity: 'moderate',
      title: 'Choose a tiny example',
      body: `Invent the smallest example that still exercises ${topic}. Solve that on paper first — three lines of notes beat guessing in the editor.`,
    },
    {
      level: 3,
      label: 'Level 3 · Concept',
      intensity: 'strong',
      title: 'Reuse a known pattern',
      body: `Which pattern fits ${topic}? (map/filter, accumulator, two-pointer, state machine). Commit to one pattern before writing more code.`,
    },
    {
      level: 4,
      label: 'Level 4 · Approach',
      intensity: 'reveal',
      title: 'Ship a checkable draft',
      body: `Implement the happy path, then add one edge-case test. If stuck, return to your paper example from level 2 and compare step-by-step.`,
    },
  ];
}

/**
 * Builds a progressive hint ladder for a domain.
 * Uses authored steps when provided; otherwise deterministic stubs (no AI).
 */
export function buildHintSteps(context: HintContext): HintStepDefinition[] {
  if (context.authoredSteps && context.authoredSteps.length > 0) {
    return normalizeAuthoredSteps(context.authoredSteps);
  }

  const topic = topicOf(context);
  const domain: HintDomain = context.domain;

  switch (domain) {
    case 'lesson':
      return lessonSteps(topic).slice(0, DEFAULT_HINT_LEVEL_COUNT);
    case 'quiz':
      return quizSteps(topic, context).slice(0, DEFAULT_HINT_LEVEL_COUNT);
    case 'coding':
      return codingSteps(topic, context).slice(0, DEFAULT_HINT_LEVEL_COUNT);
    case 'practice':
      return practiceSteps(topic).slice(0, DEFAULT_HINT_LEVEL_COUNT);
    default:
      return lessonSteps(topic).slice(0, DEFAULT_HINT_LEVEL_COUNT);
  }
}

export function ladderTitle(context: HintContext): string {
  const topic = topicOf(context);
  switch (context.domain) {
    case 'lesson':
      return `Lesson hints · ${topic}`;
    case 'quiz':
      return `Quiz hints · ${topic}`;
    case 'coding':
      return `Coding hints · ${topic}`;
    case 'practice':
      return `Practice hints · ${topic}`;
    default:
      return `Hints · ${topic}`;
  }
}
