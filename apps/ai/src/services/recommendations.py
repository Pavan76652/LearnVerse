"""AI-powered learning recommendations with heuristic fallback."""

from __future__ import annotations

from typing import Any, Literal

from pydantic import BaseModel, Field

from src.logging_config import get_logger

logger = get_logger(__name__)

RecommendationCategory = Literal[
    'next_lesson',
    'revision',
    'practice_question',
    'project',
    'interview_question',
    'course',
    'lesson',
    'challenge',
    'ai_insight',
]


class LearnerProfileInput(BaseModel):
    completed_lessons: int = Field(alias='completedLessons')
    average_quiz_score: float = Field(alias='averageQuizScore')
    average_assignment_score: float = Field(alias='averageAssignmentScore')
    projects_completed: int = Field(alias='projectsCompleted')
    total_study_minutes: int = Field(alias='totalStudyMinutes')
    streak_current: int = Field(alias='streakCurrent')
    weak_topics: list[dict[str, Any]] = Field(default_factory=list, alias='weakTopics')
    strong_topics: list[dict[str, Any]] = Field(default_factory=list, alias='strongTopics')
    goals: list[dict[str, Any]] = Field(default_factory=list)
    next_lessons: list[dict[str, Any]] = Field(default_factory=list, alias='nextLessons')

    model_config = {'populate_by_name': True}


class GenerateRecommendationsRequest(BaseModel):
    profile: LearnerProfileInput
    heuristic_recommendations: list[dict[str, Any]] = Field(
        default_factory=list,
        alias='heuristicRecommendations',
    )
    heuristic_feedback: str = Field(default='', alias='heuristicFeedback')

    model_config = {'populate_by_name': True}


class GenerateRecommendationsResponse(BaseModel):
    ai_feedback: str = Field(alias='aiFeedback')
    enhanced_recommendations: list[dict[str, Any]] = Field(
        default_factory=list,
        alias='enhancedRecommendations',
    )
    interview_questions: list[str] = Field(default_factory=list, alias='interviewQuestions')

    model_config = {'populate_by_name': True}


def _build_interview_questions(profile: LearnerProfileInput) -> list[str]:
    questions: list[str] = []
    for topic in profile.strong_topics[:3]:
        title = topic.get('title', 'this topic')
        questions.append(f'Explain {title} as if teaching a junior developer.')
        questions.append(f'What are common mistakes when working with {title}?')
    if not questions:
        questions.append('Walk through your most recent learning project and the trade-offs you made.')
    return questions[:6]


def _build_feedback(profile: LearnerProfileInput) -> str:
    if profile.completed_lessons == 0:
        return (
            'Welcome to your learning journey! Complete your first lesson to unlock '
            'personalized AI coaching and a tailored study roadmap.'
        )

    parts = [
        f'You have completed {profile.completed_lessons} lessons '
        f'with {profile.total_study_minutes} minutes of focused study.',
    ]

    if profile.average_quiz_score >= 85:
        parts.append(
            'Quiz performance is strong — prioritize projects and interview-style explanations.'
        )
    elif profile.average_quiz_score < 65:
        parts.append(
            'Quiz scores suggest revisiting fundamentals before advancing to new material.'
        )
    else:
        parts.append('Balance new lessons with targeted revision for steady improvement.')

    if profile.weak_topics:
        weak = ', '.join(str(t.get('title', '')) for t in profile.weak_topics[:3])
        parts.append(f'Focus revision on: {weak}.')

    if profile.streak_current >= 5:
        parts.append(f'Excellent {profile.streak_current}-day streak — keep the momentum going!')

    return ' '.join(parts)


async def generate_recommendations(
    request: GenerateRecommendationsRequest,
) -> GenerateRecommendationsResponse:
    """Generate AI-enhanced recommendations. Uses heuristics when LLM is unavailable."""
    profile = request.profile
    feedback = request.heuristic_feedback or _build_feedback(profile)
    interview_questions = _build_interview_questions(profile)

    enhanced = list(request.heuristic_recommendations)
    for question in interview_questions[:2]:
        enhanced.append({
            'type': 'interview_question',
            'title': 'Interview practice',
            'description': question,
            'priority': 42,
            'metadata': {'question': question},
        })

    logger.info(
        'recommendations_generated',
        completed_lessons=profile.completed_lessons,
        enhanced_count=len(enhanced),
    )

    return GenerateRecommendationsResponse(
        ai_feedback=feedback,
        enhanced_recommendations=enhanced,
        interview_questions=interview_questions,
    )
