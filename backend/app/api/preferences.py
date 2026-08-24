from fastapi import APIRouter
from app.models.schemas import PersonalPreference
from app.memory.preferences import preference_store

router = APIRouter(prefix="/api/preferences", tags=["preferences"])


@router.get("", response_model=PersonalPreference)
async def get_user_preferences():
    """Retrieve saved personal shopping preferences and brand memory."""
    return preference_store.get_preferences()


@router.post("", response_model=PersonalPreference)
async def update_user_preferences(prefs: PersonalPreference):
    """Update personal shopping preferences."""
    return preference_store.update_preferences(prefs)
