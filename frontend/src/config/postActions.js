import { API_ENDPOINTS as E } from './endpoints';
import { apiRequest } from './apiClient';
import { API_BASE_URL } from './constants';

export const postActions = {
  system: {
    health: () => apiRequest(E.SYSTEM.HEALTH),
    databaseHealth: () => apiRequest(E.SYSTEM.DATABASE_HEALTH),
  },
  auth: {
    login: (payload) => apiRequest(E.AUTH.LOGIN, { method: 'POST', body: payload }),
    register: (payload) => apiRequest(E.AUTH.REGISTER, { method: 'POST', body: payload }),
    logout: () => apiRequest(E.AUTH.LOGOUT, { method: 'POST' }),
  },
  profile: {
    me: () => apiRequest(E.USERS.ME),
    get: () => apiRequest(E.USERS.PROFILE),
    update: (payload) => apiRequest(E.USERS.PROFILE, { method: 'PUT', body: payload }),
    preferences: (payload) => apiRequest(E.USERS.PREFERENCES, { method: 'PATCH', body: payload }),
  },
  dashboard: { summary: (query = '') => apiRequest(`${E.DASHBOARD.SUMMARY}${query}`) },
  todos: {
    list: (query = '') => apiRequest(`${E.TASKS.LIST}${query}`),
    create: (payload) => apiRequest(E.TASKS.LIST, { method: 'POST', body: payload }),
    update: (id, payload) => apiRequest(E.TASKS.DETAIL(id), { method: 'PUT', body: payload }),
    patch: (id, payload) => apiRequest(E.TASKS.DETAIL(id), { method: 'PATCH', body: payload }),
    complete: (id) => apiRequest(E.TASKS.COMPLETE(id), { method: 'PATCH', body: {} }),
    remove: (id) => apiRequest(E.TASKS.DETAIL(id), { method: 'DELETE' }),
  },
  habits: {
    list: () => apiRequest(E.HABITS.LIST),
    create: (payload) => apiRequest(E.HABITS.LIST, { method: 'POST', body: payload }),
    update: (id, payload) => apiRequest(E.HABITS.DETAIL(id), { method: 'PUT', body: payload }),
    remove: (id) => apiRequest(E.HABITS.DETAIL(id), { method: 'DELETE' }),
    archive: (id) => apiRequest(E.HABITS.ARCHIVE(id), { method: 'PATCH', body: {} }),
    complete: (id, payload) =>
      apiRequest(E.HABITS.COMPLETIONS(id), { method: 'POST', body: payload }),
    setCompletion: (id, date, completed) => apiRequest(E.HABITS.COMPLETION(id, date), {
      method: 'PUT', body: { completion_date: date, completed },
    }),
  },
  goals: {
    list: () => apiRequest(E.GOALS.LIST),
    create: (payload) => apiRequest(E.GOALS.LIST, { method: 'POST', body: payload }),
    update: (id, payload) => apiRequest(E.GOALS.DETAIL(id), { method: 'PUT', body: payload }),
    archive: (id) => apiRequest(E.GOALS.ARCHIVE(id), { method: 'PATCH', body: {} }),
  },
  calendar: {
    health: () => apiRequest(E.CALENDAR.HEALTH),
    list: (query = '') => apiRequest(`${E.CALENDAR.EVENTS}${query}`),
    conflicts: (query = '') => apiRequest(`${E.CALENDAR.CONFLICTS}${query}`),
    create: (payload) => apiRequest(E.CALENDAR.EVENTS, { method: 'POST', body: payload }),
    update: (id, payload) => apiRequest(E.CALENDAR.EVENT(id), { method: 'PUT', body: payload }),
    remove: (id) => apiRequest(E.CALENDAR.EVENT(id), { method: 'DELETE' }),
  },
  planner: {
    propose: (payload) => apiRequest(E.PLANNER.PROPOSALS, { method: 'POST', body: payload }),
    approve: (id, approved = true) => apiRequest(E.PLANNER.APPROVE(id), { method: 'POST', body: { approved } }),
  },
  assistant: {
    conversations: () => apiRequest(E.ASSISTANT.CONVERSATIONS),
    connect: () => {
      const socketUrl = new URL(API_BASE_URL);
      socketUrl.protocol = socketUrl.protocol === 'https:' ? 'wss:' : 'ws:';
      socketUrl.pathname = `${socketUrl.pathname.replace(/\/+$/, '')}${E.ASSISTANT.SOCKET}`;
      return new WebSocket(socketUrl.toString());
    },
  },
  insights: {
    list: () => apiRequest(E.INSIGHTS.LIST),
    dismiss: (id) => apiRequest(E.INSIGHTS.DISMISS(id), { method: 'POST', body: {} }),
  },
  analytics: { summary: (query = '') => apiRequest(`${E.ANALYTICS.SUMMARY}${query}`) },
  progress: { summary: (rangeDays = 30) => apiRequest(`${E.PROGRESS.SUMMARY}?range_days=${rangeDays}`) },
  notifications: {
    list: () => apiRequest(E.NOTIFICATIONS.LIST),
    markRead: (id) => apiRequest(E.NOTIFICATIONS.READ(id), { method: 'PATCH', body: {} }),
  },
};

