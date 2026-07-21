from __future__ import annotations

import time

import httpx

from src.providers.base import CompletionRequest, CompletionResponse


class OpenAICompatibleProvider:
    """OpenAI Chat Completions API and compatible gateways (Ollama, vLLM, etc.)."""

    def __init__(
        self,
        *,
        api_key: str,
        model: str,
        base_url: str,
        provider_name: str = 'openai',
    ) -> None:
        self.name = provider_name
        self.model = model
        self._api_key = api_key
        self._base_url = base_url.rstrip('/')

    async def complete(self, request: CompletionRequest) -> CompletionResponse:
        started = time.perf_counter()
        payload = {
            'model': self.model,
            'messages': [{'role': msg.role, 'content': msg.content} for msg in request.messages],
            'temperature': request.temperature,
            'max_tokens': request.max_tokens,
        }

        headers = {'Content-Type': 'application/json'}
        if self._api_key:
            headers['Authorization'] = f'Bearer {self._api_key}'

        async with httpx.AsyncClient(timeout=90.0) as client:
            response = await client.post(
                f'{self._base_url}/chat/completions',
                headers=headers,
                json=payload,
            )
            response.raise_for_status()
            body = response.json()

        choice = body['choices'][0]['message']['content']
        usage = body.get('usage') or {}
        prompt_tokens = int(usage.get('prompt_tokens', 0))
        completion_tokens = int(usage.get('completion_tokens', 0))
        total_tokens = int(usage.get('total_tokens', prompt_tokens + completion_tokens))
        latency_ms = int((time.perf_counter() - started) * 1000)

        return CompletionResponse(
            content=str(choice),
            provider=self.name,
            model=self.model,
            prompt_tokens=prompt_tokens,
            completion_tokens=completion_tokens,
            total_tokens=total_tokens,
            latency_ms=latency_ms,
        )
