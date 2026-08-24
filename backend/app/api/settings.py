from fastapi import APIRouter
from app.models.schemas import AgentSettings, ScoringWeights
from app.config import settings

router = APIRouter(prefix="/api/settings", tags=["settings"])

_current_settings = AgentSettings(
    openai_api_key=settings.openai_api_key,
    gemini_api_key=settings.gemini_api_key,
    anthropic_api_key=settings.anthropic_api_key,
    default_provider="heuristic",
    default_model="auto",
    safety_level="balanced",
    headless_browser=settings.headless,
    max_search_results=6,
    enable_screenshots=True,
    scoring_weights=ScoringWeights(
        requirement_match=settings.weight_requirement_match,
        value_price=settings.weight_value_price,
        technical_specs=settings.weight_technical_specs,
        review_signal=settings.weight_review_signal,
        availability=settings.weight_availability
    ),
    preferred_currency=settings.default_currency,
    permitted_sources=settings.default_sources
)


@router.get("", response_model=AgentSettings)
async def get_settings():
    return _current_settings


@router.post("", response_model=AgentSettings)
async def update_settings(new_settings: AgentSettings):
    global _current_settings
    _current_settings = new_settings
    return _current_settings
