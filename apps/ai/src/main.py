from collections.abc import AsyncIterator
from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from starlette.middleware.base import BaseHTTPMiddleware, RequestResponseEndpoint
from starlette.responses import Response

from src.api.v1.health import router as health_router
from src.api.v1.router import router as v1_router
from src.config import settings
from src.logging_config import get_logger, setup_logging
from src.redis_client import close_redis

setup_logging()
logger = get_logger(__name__)


class ServiceAuthMiddleware(BaseHTTPMiddleware):
    """Validates internal service-to-service requests via shared secret."""

    PUBLIC_PATHS = ('/health', '/health/live', '/health/ready', '/docs', '/redoc', '/openapi.json')

    async def dispatch(self, request: Request, call_next: RequestResponseEndpoint) -> Response:
        path = request.url.path
        if any(path == public or path.startswith(f'{public}/') for public in self.PUBLIC_PATHS):
            return await call_next(request)

        service_secret = request.headers.get('X-Service-Secret')
        if service_secret != settings.ai_service_secret:
            return JSONResponse(
                status_code=401,
                content={
                    'error': {
                        'code': 'UNAUTHORIZED',
                        'message': 'Invalid or missing service credentials',
                    }
                },
            )

        return await call_next(request)


@asynccontextmanager
async def lifespan(_app: FastAPI) -> AsyncIterator[None]:
    logger.info('AI service starting', environment=settings.environment, port=settings.port)
    yield
    await close_redis()
    logger.info('AI service shutting down')


app = FastAPI(
    title='Learnverse AI Service',
    description='AI tutoring, grading, and RAG for Learnverse',
    version=settings.app_version,
    lifespan=lifespan,
    docs_url='/docs' if settings.environment != 'production' else None,
    redoc_url='/redoc' if settings.environment != 'production' else None,
)

app.add_middleware(ServiceAuthMiddleware)
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.get_cors_origins(),
    allow_credentials=True,
    allow_methods=['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allow_headers=['Content-Type', 'Authorization', 'X-Service-Secret', 'X-Request-Id'],
)

app.include_router(health_router)
app.include_router(v1_router)


@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception) -> JSONResponse:
    logger.error('Unhandled exception', path=request.url.path, error=str(exc))
    return JSONResponse(
        status_code=500,
        content={
            'error': {
                'code': 'INTERNAL_ERROR',
                'message': 'An unexpected error occurred',
            }
        },
    )
