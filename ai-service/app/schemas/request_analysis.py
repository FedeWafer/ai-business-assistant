from typing import Literal
from pydantic import BaseModel, Field

class RequestAnalysisInput(BaseModel):
    subject: str = Field(min_length=2, max_length=200)
    message: str = Field(min_length=1)
    contact_name : str = Field(min_length=2, max_length=150)


class RequestAnalysisOutput(BaseModel):
    category: str
    priority: Literal["low", "medium", "high", "urgent"]
    intent: str
    summary: str
    missing_information: list[str]
    suggested_reply: str