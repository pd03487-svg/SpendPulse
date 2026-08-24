from app.api.tasks import router as tasks_router
from app.api.products import router as products_router
from app.api.monitoring import router as monitoring_router
from app.api.preferences import router as preferences_router
from app.api.settings import router as settings_router
from app.api.templates import router as templates_router

__all__ = [
    "tasks_router",
    "products_router",
    "monitoring_router",
    "preferences_router",
    "settings_router",
    "templates_router"
]
