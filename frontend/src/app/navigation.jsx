import {
  Activity,
  Bell,
  CalendarDays,
  CheckSquare,
  Goal,
  Home,
  Lightbulb,
  ListChecks,
  MessageCircle,
  NotebookPen,
  Settings,
  Sparkles,
  Target,
  UserRound,
  WandSparkles,
} from 'lucide-react';
import { ROUTES } from '../config/constants';

export const NAVIGATION_GROUPS = [
  {
    label: 'Workspace',
    items: [
      { label: 'Dashboard', path: ROUTES.dashboard, icon: Home },
      { label: 'AI Assistant', path: ROUTES.assistant, icon: MessageCircle },
    ],
  },
  {
    label: 'Daily Management',
    items: [
      { label: 'Calendar & Planner', path: ROUTES.calendar, icon: CalendarDays },
      { label: 'My Day', path: ROUTES.myDay, icon: Sparkles },
      { label: 'Todos', path: ROUTES.todos, icon: CheckSquare },
      { label: 'Habits', path: ROUTES.habits, icon: Activity },
    ],
  },
  {
    label: 'Personal Growth',
    items: [
      { label: 'Goals', path: ROUTES.goals, icon: Goal },
      { label: 'Progress Tracking', path: ROUTES.progress, icon: Target },
    ],
  },
  {
    label: 'Intelligence',
    items: [
      { label: 'AI Planning', path: ROUTES.aiPlanning, icon: WandSparkles },
      { label: 'AI Insights', path: ROUTES.aiInsights, icon: Lightbulb },
    ],
  },
  {
    label: 'Communication',
    items: [{ label: 'Notifications', path: ROUTES.notifications, icon: Bell }],
  },
  {
    label: 'Preferences',
    items: [
      { label: 'Profile', path: ROUTES.profile, icon: UserRound },
      { label: 'Settings', path: ROUTES.settings, icon: Settings },
    ],
  },
];

export const MOBILE_NAVIGATION = [
  { label: 'Home', path: ROUTES.dashboard, icon: Home },
  { label: 'Calendar', path: ROUTES.calendar, icon: CalendarDays },
  { label: 'Assistant', path: ROUTES.assistant, icon: MessageCircle, prominent: true },
  { label: 'Todos', path: ROUTES.todos, icon: ListChecks },
  { label: 'More', path: '#more', icon: NotebookPen, opensMenu: true },
];
