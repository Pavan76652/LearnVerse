from pathlib import Path

from pydantic import Field, field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict

MONOREPO_ROOT = Path(__file__).resolve().parents[3]
ENV_FILE = MONOREPO_ROOT / '.env'


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=str(ENV_FILE) if ENV_FILE.exists() else None,
        env_file_encoding='utf-8',
        extra='ignore',
    )

    environment: str = Field(default='development', alias='AI_ENVIRONMENT')
    host: str = Field(default='0.0.0.0', alias='AI_HOST')
    port: int = Field(default=8000, alias='AI_PORT')
    log_level: str = Field(default='info', alias='AI_LOG_LEVEL')
    cors_origins: str = Field(
        default='http://localhost:5173,http://localhost:3001',
        alias='CORS_ORIGINS',
    )
    database_url: str = Field(
        default='postgresql://learnverse:learnverse@localhost:5432/learnverse',
        alias='AI_DATABASE_URL',
    )
    redis_url: str = Field(default='redis://localhost:6379', alias='AI_REDIS_URL')
    ai_service_secret: str = Field(
        default='change-me-ai-service-secret-dev-only',
        alias='AI_SERVICE_SECRET',
        min_length=16,
    )
    openai_api_key: str = Field(default='', alias='OPENAI_API_KEY')
    anthropic_api_key: str = Field(default='', alias='ANTHROPIC_API_KEY')
    default_provider: str = Field(default='openai', alias='AI_DEFAULT_PROVIDER')
    openai_model: str = Field(default='gpt-4o-mini', alias='AI_OPENAI_MODEL')
    openai_base_url: str = Field(default='https://api.openai.com/v1', alias='AI_OPENAI_BASE_URL')
    anthropic_model: str = Field(default='claude-3-5-haiku-latest', alias='AI_ANTHROPIC_MODEL')
    max_history_messages: int = Field(default=20, alias='AI_TUTOR_MAX_HISTORY')
    tutor_temperature: float = Field(default=0.4, alias='AI_TUTOR_TEMPERATURE')
    tutor_max_tokens: int = Field(default=2048, alias='AI_TUTOR_MAX_TOKENS')
    app_version: str = '0.1.0'

    @field_validator('ai_service_secret')
    @classmethod
    def validate_service_secret(cls, value: str) -> str:
        if value == 'change-me-ai-service-secret':
            return 'change-me-ai-service-secret-dev-only'
        return value

    def get_cors_origins(self) -> list[str]:
        return [origin.strip() for origin in self.cors_origins.split(',') if origin.strip()]


settings = Settings()
