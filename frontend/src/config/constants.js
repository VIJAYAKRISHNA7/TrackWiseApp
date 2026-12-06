export const APP_NAME = 'Personal AI';
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8004/api/v1';
export const ROUTES = {
  login: '/login',
  dashboard: '/dashboard',
  assistant: '/assistant',
  myDay: '/my-day',
  todos: '/todos',
  habits: '/habits',
  calendar: '/calendar-planner',
  goals: '/goals',
  progress: '/progress',
  aiPlanning: '/ai-planning',
  aiInsights: '/ai-insights',
  notifications: '/notifications',
  profile: '/profile',
  settings: '/settings',
};
export const UI_STATES = {
  IDLE: 'idle',
  LOADING: 'loading',
  EMPTY: 'empty',
  ERROR: 'error',
  SUCCESS: 'success',
};
