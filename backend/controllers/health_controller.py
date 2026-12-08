from core.config import settings
from views.lesson_view import HealthResponse


class HealthController:
    def check(self) -> HealthResponse:
        return HealthResponse(status="ok", env=settings.env, read_only=settings.read_only)


health_controller = HealthController()
