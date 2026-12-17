from pydantic_settings import BaseSettings, SettingsConfigDict

class Setting(BaseSettings):
    openrouter_api_key: str = ""
    openrouter_model: str ="meta/muse-ember-1.1:free"

    model_config = SettingsConfigDict(
        env_file= ".env",
        env_file_encoding= "utf-8",
        extra="ignore",
    )

settings= Setting()