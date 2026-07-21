from __future__ import annotations

from dataclasses import dataclass
from typing import Literal, Protocol

Role = Literal['user', 'assistant', 'system']


@dataclass(frozen=True)
class ChatMessage:
    role: Role
    content: str


@dataclass(frozen=True)
class CompletionRequest:
    messages: list[ChatMessage]
    temperature: float
    max_tokens: int


@dataclass(frozen=True)
class CompletionResponse:
    content: str
    provider: str
    model: str
    prompt_tokens: int
    completion_tokens: int
    total_tokens: int
    latency_ms: int


class LLMProvider(Protocol):
    name: str
    model: str

    async def complete(self, request: CompletionRequest) -> CompletionResponse: ...
