from typing import Dict, Any, Optional
from app.models.schemas import PersonalPreference


class UserPreferenceStore:
    """
    Step 14 — Memory & Personal Preferences (V2 Feature):
    Stores favorite brands, budget constraints, priorities, and search history.
    """
    def __init__(self):
        self._store: Dict[str, PersonalPreference] = {
            "user_default": PersonalPreference()
        }

    def get_preferences(self, user_id: str = "user_default") -> PersonalPreference:
        if user_id not in self._store:
            self._store[user_id] = PersonalPreference(id=user_id)
        return self._store[user_id]

    def update_preferences(self, prefs: PersonalPreference, user_id: str = "user_default") -> PersonalPreference:
        prefs.id = user_id
        self._store[user_id] = prefs
        return prefs

    def save_search(self, query: str, category: str, result_count: int, user_id: str = "user_default"):
        p = self.get_preferences(user_id)
        p.saved_searches.insert(0, {
            "query": query,
            "category": category,
            "result_count": result_count
        })
        p.saved_searches = p.saved_searches[:20]


preference_store = UserPreferenceStore()
