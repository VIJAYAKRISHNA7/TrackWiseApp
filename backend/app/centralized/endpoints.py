from app.core.config import API_PREFIX


def api(path: str) -> str:
    return f"{API_PREFIX}{path}"


API_ENDPOINTS = {
    "SYSTEM": {"HEALTH": "/health", "DATABASE_HEALTH": api("/system/database-health")},
    "AUTH": {
        "REGISTER": api("/auth/register"),
        "LOGIN": api("/auth/login"),
        "LOGOUT": api("/auth/logout"),
        "REFRESH": api("/auth/refresh"),
    },
    "USERS": {
        "ME": api("/users/me"),
        "PROFILE": api("/users/profile"),
        "PREFERENCES": api("/users/preferences"),
    },
    "DASHBOARD": {"SUMMARY": api("/dashboard/summary")},
    "TASKS": {
        "LIST": api("/tasks"),
        "DETAIL": api("/tasks/{task_id}"),
        "COMPLETE": api("/tasks/{task_id}/complete"),
    },
    "HABITS": {
        "LIST": api("/habits"),
        "DETAIL": api("/habits/{habit_id}"),
        "COMPLETIONS": api("/habits/{habit_id}/completions"),
        "COMPLETION": api("/habits/{habit_id}/completions/{completion_date}"),
        "ARCHIVE": api("/habits/{habit_id}/archive"),
    },
    "GOALS": {
        "LIST": api("/goals"),
        "DETAIL": api("/goals/{goal_id}"),
        "ARCHIVE": api("/goals/{goal_id}/archive"),
    },
    "CALENDAR": {
        "HEALTH": api("/calendar/health"),
        "EVENTS": api("/calendar/events"),
        "EVENT": api("/calendar/events/{event_id}"),
        "CONFLICTS": api("/calendar/conflicts"),
    },
    "PLANNER": {
        "PROPOSALS": api("/planner/proposals"),
        "APPROVE": api("/planner/proposals/{proposal_id}/approve"),
    },
    "ASSISTANT": {
        "CONVERSATIONS": api("/assistant/conversations"),
        "SOCKET": api("/assistant/ws"),
    },
    "INSIGHTS": {"LIST": api("/insights"), "DISMISS": api("/insights/{insight_id}/dismiss")},
    "ANALYTICS": {"SUMMARY": api("/analytics/summary")},
    "PROGRESS": {"SUMMARY": api("/progress/summary")},
    "NOTIFICATIONS": {
        "LIST": api("/notifications"),
        "READ": api("/notifications/{notification_id}/read"),
    },
    "MEMORY": {"LIST": api("/memory"), "ITEM": api("/memory/{memory_id}")},
    "DATA": {
        "EXPORT": api("/users/me/export"),
        "DELETE_REQUEST": api("/users/me/deletion-request"),
    },
}
