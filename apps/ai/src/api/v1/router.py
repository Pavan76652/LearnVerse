import time

from fastapi import APIRouter
from pydantic import BaseModel

from src.services.code_sandbox import CodeExecuteRequest, execute_code
from src.services.code_tracer import PythonTraceRequest, trace_python
from src.services.recommendations import GenerateRecommendationsRequest
from src.services.tutor import (
    TutorCompleteRequest,
    TutorRespondRequest,
    generate_tutor_complete,
    generate_tutor_reply,
)

router = APIRouter(prefix='/api/v1')


class ApiEnvelope(BaseModel):
    data: object
    meta: dict[str, object]


@router.get('/')
async def api_root() -> dict[str, object]:
    return {
        'data': {
            'name': 'Learnverse AI Service',
            'version': 'v1',
        },
        'meta': {
            'timestamp': time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime()),
        },
    }


@router.post('/tutor/respond')
async def tutor_respond(request: TutorRespondRequest) -> ApiEnvelope:
    result = await generate_tutor_reply(request)
    return ApiEnvelope(
        data=result.model_dump(by_alias=True),
        meta={'timestamp': time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime())},
    )


@router.post('/tutor/complete')
async def tutor_complete(request: TutorCompleteRequest) -> ApiEnvelope:
    result = await generate_tutor_complete(request)
    return ApiEnvelope(
        data=result.model_dump(by_alias=True),
        meta={'timestamp': time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime())},
    )


@router.post('/code/execute')
async def code_execute(request: CodeExecuteRequest) -> ApiEnvelope:
    result = await execute_code(request)
    return ApiEnvelope(
        data=result.model_dump(by_alias=True),
        meta={'timestamp': time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime())},
    )


@router.post('/code/trace')
async def code_trace(request: PythonTraceRequest) -> ApiEnvelope:
    result = await trace_python(request)
    return ApiEnvelope(
        data=result.model_dump(by_alias=True),
        meta={'timestamp': time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime())},
    )


@router.post('/recommendations/generate')
async def recommendations_generate(request: GenerateRecommendationsRequest) -> ApiEnvelope:
    from src.services.recommendations import generate_recommendations

    result = await generate_recommendations(request)
    return ApiEnvelope(
        data=result.model_dump(by_alias=True),
        meta={'timestamp': time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime())},
    )
