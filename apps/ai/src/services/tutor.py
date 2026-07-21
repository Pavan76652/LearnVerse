"""AI tutor response generation with configurable providers and tutor modes."""

from __future__ import annotations

import json
import re
from typing import Any, Literal

from pydantic import BaseModel, Field

from src.config import settings
from src.logging_config import get_logger
from src.prompts.templates import ExplanationLevel, TutorMode, build_system_prompt
from src.providers.base import ChatMessage, CompletionRequest
from src.providers.factory import get_llm_provider

logger = get_logger(__name__)

Role = Literal['user', 'assistant', 'system']


class HistoryMessage(BaseModel):
    role: Role
    content: str


class TutorRespondRequest(BaseModel):
    message: str = Field(min_length=1, max_length=8000)
    lesson_context: str | None = Field(default=None, alias='lessonContext', max_length=32000)
    history: list[HistoryMessage] = Field(default_factory=list)

    model_config = {'populate_by_name': True}


class TutorRespondResponse(BaseModel):
    reply: str
    metadata: dict[str, object] | None = None


class TutorCompleteRequest(BaseModel):
    message: str = Field(min_length=1, max_length=8000)
    mode: TutorMode = 'chat'
    explanation_level: ExplanationLevel = Field(default='intermediate', alias='explanationLevel')
    lesson_context: str | None = Field(default=None, alias='lessonContext', max_length=32000)
    context: dict[str, Any] | None = None
    history: list[HistoryMessage] = Field(default_factory=list)

    model_config = {'populate_by_name': True}


class TutorTokenUsage(BaseModel):
    provider: str
    model: str
    prompt_tokens: int = Field(alias='promptTokens')
    completion_tokens: int = Field(alias='completionTokens')
    total_tokens: int = Field(alias='totalTokens')
    mode: TutorMode
    latency_ms: int = Field(alias='latencyMs')

    model_config = {'populate_by_name': True}


class TutorCompleteResponse(BaseModel):
    reply: str
    usage: TutorTokenUsage
    structured: dict[str, Any] | None = None


def _extract_structured(mode: TutorMode, reply: str) -> dict[str, Any] | None:
    if mode != 'flashcards_generate':
        return None

    match = re.search(r'```json\s*(\{.*?\})\s*```', reply, re.DOTALL)
    if not match:
        return None

    try:
        payload = json.loads(match.group(1))
    except json.JSONDecodeError:
        return None

    if isinstance(payload, dict):
        return payload
    return None


async def generate_tutor_complete(request: TutorCompleteRequest) -> TutorCompleteResponse:
    provider = get_llm_provider()
    system_prompt = build_system_prompt(
        mode=request.mode,
        explanation_level=request.explanation_level,
        lesson_context=request.lesson_context,
        context=request.context,
    )

    messages: list[ChatMessage] = [ChatMessage(role='system', content=system_prompt)]
    for item in request.history[-settings.max_history_messages :]:
        messages.append(ChatMessage(role=item.role, content=item.content))
    messages.append(ChatMessage(role='user', content=request.message))

    try:
        completion = await provider.complete(
            CompletionRequest(
                messages=messages,
                temperature=settings.tutor_temperature,
                max_tokens=settings.tutor_max_tokens,
            ),
        )
    except Exception as exc:
        logger.error('Tutor completion failed', error=str(exc), provider=provider.name)
        raise

    usage = TutorTokenUsage(
        provider=completion.provider,
        model=completion.model,
        prompt_tokens=completion.prompt_tokens,
        completion_tokens=completion.completion_tokens,
        total_tokens=completion.total_tokens,
        mode=request.mode,
        latency_ms=completion.latency_ms,
    )

    return TutorCompleteResponse(
        reply=completion.content,
        usage=usage,
        structured=_extract_structured(request.mode, completion.content),
    )


async def generate_tutor_reply(request: TutorRespondRequest) -> TutorRespondResponse:
    """Backward-compatible chat endpoint."""
    complete = await generate_tutor_complete(
        TutorCompleteRequest(
            message=request.message,
            lessonContext=request.lesson_context,
            history=request.history,
        ),
    )
    return TutorRespondResponse(
        reply=complete.reply,
        metadata={
            'provider': complete.usage.provider,
            'model': complete.usage.model,
            'promptTokens': complete.usage.prompt_tokens,
            'completionTokens': complete.usage.completion_tokens,
            'totalTokens': complete.usage.total_tokens,
        },
    )
