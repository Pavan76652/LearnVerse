from __future__ import annotations

from src.config import settings
from src.logging_config import get_logger
from src.providers.anthropic import AnthropicProvider
from src.providers.base import LLMProvider
from src.providers.openai_compatible import OpenAICompatibleProvider

logger = get_logger(__name__)


class FallbackProvider:
    """Used when no provider credentials are configured."""

    name = 'fallback'
    model = 'none'

    async def complete(self, request):  # type: ignore[no-untyped-def]
        from src.providers.base import CompletionRequest, CompletionResponse

        if not isinstance(request, CompletionRequest):
            raise TypeError('request must be CompletionRequest')

        user_message = next(
            (msg.content for msg in reversed(request.messages) if msg.role == 'user'),
            '',
        )
        return CompletionResponse(
            content=(
                'AI tutor is not configured. Set AI_DEFAULT_PROVIDER and the matching API key '
                f'(OPENAI_API_KEY or ANTHROPIC_API_KEY). You asked: {user_message}'
            ),
            provider=self.name,
            model=self.model,
            prompt_tokens=0,
            completion_tokens=0,
            total_tokens=0,
            latency_ms=0,
        )


def get_llm_provider() -> LLMProvider:
    provider = settings.default_provider.lower().strip()

    if provider in {'openai', 'openai_compatible', 'compatible'}:
        if settings.openai_api_key or settings.openai_base_url != 'https://api.openai.com/v1':
            return OpenAICompatibleProvider(
                api_key=settings.openai_api_key,
                model=settings.openai_model,
                base_url=settings.openai_base_url,
                provider_name='openai',
            )
        logger.warning('OpenAI provider selected but OPENAI_API_KEY is missing')

    if provider == 'anthropic':
        if settings.anthropic_api_key:
            return AnthropicProvider(
                api_key=settings.anthropic_api_key,
                model=settings.anthropic_model,
            )
        logger.warning('Anthropic provider selected but ANTHROPIC_API_KEY is missing')

    if settings.openai_api_key:
        return OpenAICompatibleProvider(
            api_key=settings.openai_api_key,
            model=settings.openai_model,
            base_url=settings.openai_base_url,
            provider_name='openai',
        )

    if settings.anthropic_api_key:
        return AnthropicProvider(
            api_key=settings.anthropic_api_key,
            model=settings.anthropic_model,
        )

    return FallbackProvider()
