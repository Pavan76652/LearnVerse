from __future__ import annotations

import time

import httpx

from src.providers.base import CompletionRequest, CompletionResponse


class AnthropicProvider:
    def __init__(self, *, api_key: str, model: str) -> None:
        self.name = 'anthropic'
        self.model = model
        self._api_key = api_key

    async def complete(self, request: CompletionRequest) -> CompletionResponse:
        started = time.perf_counter()
        system_parts: list[str] = []
        messages: list[dict[str, str]] = []

        for msg in request.messages:
            if msg.role == 'system':
                system_parts.append(msg.content)
            else:
                messages.append({'role': msg.role, 'content': msg.content})

        async with httpx.AsyncClient(timeout=90.0) as client:
            payload: dict[str, object] = {
                'model': self.model,
                'max_tokens': request.max_tokens,
                'temperature': request.temperature,
                'messages': messages,
            }
            if system_parts:
                payload['system'] = '\n\n'.join(system_parts)

            response = await client.post(
                'https://api.anthropic.com/v1/messages',
                headers={
                    'x-api-key': self._api_key,
                    'anthropic-version': '2023-06-01',
                    'Content-Type': 'application/json',
                },
                json=payload,
            )
            response.raise_for_status()
            body = response.json()

        usage = body.get('usage') or {}
        prompt_tokens = int(usage.get('input_tokens', 0))
        completion_tokens = int(usage.get('output_tokens', 0))
        latency_ms = int((time.perf_counter() - started) * 1000)

        return CompletionResponse(
            content=str(body['content'][0]['text']),
            provider=self.name,
            model=self.model,
            prompt_tokens=prompt_tokens,
            completion_tokens=completion_tokens,
            total_tokens=prompt_tokens + completion_tokens,
            latency_ms=latency_ms,
        )
