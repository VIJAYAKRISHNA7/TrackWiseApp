export const API_ENDPOINTS = {
  SYSTEM: { HEALTH: '/health', DATABASE_HEALTH: '/system/database-health' },
  AUTH: {
    LOGIN: '/auth/login',
    REGISTER: '/auth/register',
    LOGOUT: '/auth/logout',
    REFRESH: '/auth/refresh',
  },
  USERS: { ME: '/users/me', PROFILE: '/users/profile', PREFERENCES: '/users/preferences' },
  DASHBOARD: { SUMMARY: '/dashboard/summary' },
  TASKS: {
    LIST: '/tasks',
    DETAIL: (id) => `/tasks/${id}`,
    COMPLETE: (id) => `/tasks/${id}/complete`,
  },
  HABITS: {
    LIST: '/habits',
    DETAIL: (id) => `/habits/${id}`,
    COMPLETIONS: (id) => `/habits/${id}/completions`,
    COMPLETION: (id, date) => `/habits/${id}/completions/${date}`,
    ARCHIVE: (id) => `/habits/${id}/archive`,
  },
  GOALS: {
    LIST: '/goals',
    DETAIL: (id) => `/goals/${id}`,
    ARCHIVE: (id) => `/goals/${id}/archive`,
  },
  CALENDAR: {
    HEALTH: '/calendar/health',
    EVENTS: '/calendar/events',
    EVENT: (id) => `/calendar/events/${id}`,
    CONFLICTS: '/calendar/conflicts',
  },
  PLANNER: { PROPOSALS: '/planner/proposals', APPROVE: (id) => `/planner/proposals/${id}/approve` },
  ASSISTANT: {
    CONVERSATIONS: '/assistant/conversations',
    SOCKET: '/assistant/ws',
  },
  INSIGHTS: { LIST: '/insights', DISMISS: (id) => `/insights/${id}/dismiss` },
  ANALYTICS: { SUMMARY: '/analytics/summary' },
  PROGRESS: { SUMMARY: '/progress/summary' },
  NOTIFICATIONS: { LIST: '/notifications', READ: (id) => `/notifications/${id}/read` },
};
