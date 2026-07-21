import time
from typing import Any

from fastapi import APIRouter

from src.config import settings
from src.redis_client import get_redis

router = APIRouter(tags=['health'])

_start_time = time.time()


@router.get('/health')
async def health() -> dict[str, Any]:
    return {
        'data': {
            'status': 'ok',
            'version': settings.app_version,
            'uptime': int(time.time() - _start_time),
            'timestamp': time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime()),
        }
    }


@router.get('/health/live')
async def liveness() -> dict[str, str]:
    return {'status': 'ok'}


@router.get('/health/ready')
async def readiness() -> dict[str, Any]:
    redis_status = 'error'
    try:
        client = await get_redis()
        pong = await client.ping()
        redis_status = 'ok' if pong else 'error'
    except Exception:
        redis_status = 'error'

    is_ready = redis_status == 'ok'
    return {
        'data': {
            'status': 'ok' if is_ready else 'degraded',
            'checks': {'redis': redis_status},
            'version': settings.app_version,
            'uptime': int(time.time() - _start_time),
        }
    }
