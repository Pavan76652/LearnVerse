from __future__ import annotations

from typing import Any, Literal

TutorMode = Literal[
    'chat',
    'hint',
    'step_by_step',
    'code_explain',
    'code_review',
    'quiz_explain',
    'flashcards_generate',
    'revision_notes',
    'study_plan',
    'interview_questions',
    'practice_questions',
    'project_guidance',
    'recommendations',
]

ExplanationLevel = Literal['beginner', 'intermediate', 'advanced']

BASE_TUTOR_PROMPT = (
    'You are an expert AI tutor for an online learning platform called Learnverse. '
    'Be accurate, encouraging, and concise. Never invent lesson content that was not provided. '
    'If context is missing, say what you need from the learner.'
)

LEVEL_INSTRUCTIONS: dict[ExplanationLevel, str] = {
    'beginner': (
        'Explanation level: BEGINNER. Use simple language, analogies, and short sentences. '
        'Define jargon. Assume no prior background.'
    ),
    'intermediate': (
        'Explanation level: INTERMEDIATE. Balance clarity with technical terms. '
        'Connect ideas to prior knowledge.'
    ),
    'advanced': (
        'Explanation level: ADVANCED. Be precise and technical. Discuss trade-offs, edge cases, '
        'and deeper implications.'
    ),
}

MODE_INSTRUCTIONS: dict[TutorMode, str] = {
    'chat': 'Mode: CHAT. Answer the learner naturally and stay on the lesson topic.',
    'hint': (
        'Mode: HINT. Give a small nudge without revealing the full answer. '
        'Use questions or partial steps.'
    ),
    'step_by_step': (
        'Mode: STEP-BY-STEP. Break the solution into numbered steps. '
        'Explain each step before moving on.'
    ),
    'code_explain': (
        'Mode: CODE EXPLANATION. Explain what the code does line by line or block by block. '
        'Cover inputs, outputs, and key patterns.'
    ),
    'code_review': (
        'Mode: CODE REVIEW. Review the submitted code for bugs, style, security, and improvements. '
        'Be constructive and prioritize issues.'
    ),
    'quiz_explain': (
        'Mode: QUIZ EXPLANATION. Explain why the correct answer is right '
        'and why distractors are wrong.'
    ),
    'flashcards_generate': (
        'Mode: FLASHCARDS. Generate flashcards as JSON inside a fenced ```json block with shape: '
        '{"flashcards":[{"front":"...","back":"..."}]}. Use only lesson context.'
    ),
    'revision_notes': (
        'Mode: REVISION NOTES. Produce concise bullet-point revision notes '
        'the learner can review quickly.'
    ),
    'study_plan': (
        'Mode: STUDY PLAN. Create a realistic study plan with daily goals, '
        'time estimates, and milestones.'
    ),
    'interview_questions': (
        'Mode: INTERVIEW QUESTIONS. Generate relevant interview questions '
        'with brief guidance on how to answer.'
    ),
    'practice_questions': (
        'Mode: PRACTICE QUESTIONS. Generate practice problems with increasing difficulty. '
        'Include hints but hide full solutions behind a short spoiler section.'
    ),
    'project_guidance': (
        'Mode: PROJECT GUIDANCE. Help the learner plan, scope, and execute '
        'their project with milestones.'
    ),
    'recommendations': (
        'Mode: RECOMMENDATIONS. Suggest what to study next based on goals, progress, and interests.'
    ),
}


def _format_context(context: dict[str, Any] | None) -> str:
    if not context:
        return ''

    sections: list[str] = []
    mapping = {
        'lessonTitle': 'Lesson title',
        'lessonSummary': 'Lesson summary',
        'blockContent': 'Block content',
        'code': 'Code',
        'language': 'Language',
        'quizQuestion': 'Quiz question',
        'quizOptions': 'Quiz options',
        'projectBrief': 'Project brief',
        'topic': 'Topic',
        'goals': 'Goals',
        'completedLessons': 'Completed lessons',
        'interests': 'Interests',
    }

    for key, label in mapping.items():
        value = context.get(key)
        if value is None or value == '' or value == []:
            continue
        if isinstance(value, list):
            sections.append(f'{label}: {", ".join(str(item) for item in value)}')
        else:
            sections.append(f'{label}: {value}')

    if not sections:
        return ''

    return 'Structured context:\n' + '\n'.join(f'- {section}' for section in sections)


def build_system_prompt(
    *,
    mode: TutorMode,
    explanation_level: ExplanationLevel,
    lesson_context: str | None = None,
    context: dict[str, Any] | None = None,
) -> str:
    parts = [
        BASE_TUTOR_PROMPT,
        LEVEL_INSTRUCTIONS[explanation_level],
        MODE_INSTRUCTIONS[mode],
    ]

    if lesson_context:
        parts.append(f'Lesson context:\n{lesson_context}')

    formatted = _format_context(context)
    if formatted:
        parts.append(formatted)

    return '\n\n'.join(parts)
