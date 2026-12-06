import { DashboardScreen } from './DashboardScreen';
import { AssistantScreen } from './AssistantScreen';
import { CalendarScreen, HabitsScreen, MyDayScreen, TodosScreen } from './DailyManagementScreens';
import { GoalsScreen } from './PersonalGrowthScreens';
import {
  InsightsScreen,
  PlanningScreen,
  ProgressScreen,
} from './IntelligenceScreens';
import { NotificationsScreen } from './CommunicationScreens';
import { ProfileScreen, SettingsScreen } from './PreferenceScreens';

const screens = {
  dashboard: DashboardScreen,
  assistant: AssistantScreen,
  myDay: MyDayScreen,
  todos: TodosScreen,
  habits: HabitsScreen,
  calendar: CalendarScreen,
  goals: GoalsScreen,
  progress: ProgressScreen,
  aiPlanning: PlanningScreen,
  aiInsights: InsightsScreen,
  notifications: NotificationsScreen,
  settings: SettingsScreen,
  profile: ProfileScreen,
};

export function ModulePage({ moduleKey }) {
  const Screen = screens[moduleKey] || DashboardScreen;
  return <Screen />;
}
