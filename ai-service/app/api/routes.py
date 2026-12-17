from fastapi import APIRouter

from app.schemas.request_analysis import (
    RequestAnalysisOutput,
    RequestAnalysisInput
)

from app.services.ai_service import analyze_request

router = APIRouter()

@router.post(
    "/analyze",
    response_model=RequestAnalysisOutput
)
async def analyze_business_request(
    request: RequestAnalysisInput,
):
    result = await analyze_request(request)

    return result