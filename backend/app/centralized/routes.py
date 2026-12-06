from fastapi import APIRouter

from app.api.handlers import (
    analytics_router,
    assistant_router,
    auth_router,
    calendar_router,
    dashboard_router,
    goals_router,
    habits_router,
    insights_router,
    notifications_router,
    planner_router,
    progress_router,
    system_router,
    tasks_router,
    users_router,
)

api_router = APIRouter()
for module_router in (
    system_router,
    auth_router,
    users_router,
    dashboard_router,
    tasks_router,
    habits_router,
    goals_router,
    calendar_router,
    planner_router,
    assistant_router,
    insights_router,
    analytics_router,
    progress_router,
    notifications_router,
):
    api_router.include_router(module_router)
