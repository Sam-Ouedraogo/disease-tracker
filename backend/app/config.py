from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    database_url: str = "postgresql://disease_user:disease_pass@localhost:5432/disease_tracker"

    class Config:
        env_file = ".env"


settings = Settings()
