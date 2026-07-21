from fastapi.testclient import TestClient

from src.main import app

client = TestClient(app)


def test_health_endpoint() -> None:
    response = client.get('/health')
    assert response.status_code == 200
    body = response.json()
    assert body['data']['status'] == 'ok'


def test_liveness_endpoint() -> None:
    response = client.get('/health/live')
    assert response.status_code == 200
    assert response.json()['status'] == 'ok'


def test_v1_root_requires_service_secret() -> None:
    response = client.get('/api/v1/')
    assert response.status_code == 401


def test_v1_root_with_service_secret() -> None:
    from src.config import settings

    response = client.get('/api/v1/', headers={'X-Service-Secret': settings.ai_service_secret})
    assert response.status_code == 200
    assert response.json()['data']['name'] == 'Learnverse AI Service'
