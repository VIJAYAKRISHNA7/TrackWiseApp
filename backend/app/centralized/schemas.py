from datetime import date, datetime
from typing import Any, Literal
from uuid import UUID

from pydantic import BaseModel, ConfigDict, EmailStr, Field, model_validator

from app.centralized.constants import Priority, RecordStatus, TaskStatus


class ORMRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)


class MessageResponse(BaseModel):
    message: str


class RegisterRequest(BaseModel):
    name: str = Field(min_length=1, max_length=120)
    email: EmailStr
    password: str = Field(min_length=12, max_length=256)


class LoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=1, max_length=256)


class UserResponse(ORMRead):
    id: UUID
    name: str
    email: EmailStr
    timezone: str


class ProfileUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=1, max_length=120)
    timezone: str | None = Field(default=None, max_length=80)
    locale: str | None = Field(default=None, max_length=20)


class PreferencesUpdate(BaseModel):
    timezone: str | None = Field(default=None, max_length=80)
    locale: str | None = Field(default=None, max_length=20)
    dark_mode: bool | None = None
    email_notifications: bool | None = None
    daily_reminders: bool | None = None
    memory_enabled: bool | None = None


class TaskCreate(BaseModel):
    title: str = Field(min_length=1, max_length=180)
    description: str | None = Field(default=None, max_length=4000)
    due_at: datetime | None = None
    priority: Priority = Priority.MEDIUM
    estimated_duration_minutes: int | None = Field(default=None, ge=1, le=1440)
    goal_id: UUID | None = None


class TaskUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=1, max_length=180)
    description: str | None = Field(default=None, max_length=4000)
    due_at: datetime | None = None
    priority: Priority | None = None
    status: TaskStatus | None = None
    estimated_duration_minutes: int | None = Field(default=None, ge=1, le=1440)


class TaskResponse(ORMRead, TaskCreate):
    id: UUID
    status: TaskStatus
    created_at: datetime
    updated_at: datetime
    completed_at: datetime | None = None


class HabitCreate(BaseModel):
    name: str = Field(min_length=1, max_length=140)
    description: str | None = Field(default=None, max_length=2000)
    recurrence_definition: dict[str, Any]
    target_value: float | None = Field(default=None, gt=0)
    target_unit: str | None = Field(default=None, max_length=40)
    preferred_time: str | None = Field(default=None, max_length=8)


class HabitCompletionCreate(BaseModel):
    completion_date: date
    completed_value: float | None = Field(default=None, gt=0)
    note: str | None = Field(default=None, max_length=1000)


class HabitCompletionUpdate(BaseModel):
    completed: bool
    completion_date: date
    completed_value: float | None = Field(default=None, gt=0)
    note: str | None = Field(default=None, max_length=1000)


class HabitUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=1, max_length=140)
    description: str | None = Field(default=None, max_length=2000)
    recurrence_definition: dict[str, Any] | None = None
    target_value: float | None = Field(default=None, gt=0)
    target_unit: str | None = Field(default=None, max_length=40)
    preferred_time: str | None = Field(default=None, max_length=8)


class HabitResponse(ORMRead, HabitCreate):
    id: UUID
    status: RecordStatus
    created_at: datetime


class HabitCompletionResponse(ORMRead, HabitCompletionCreate):
    id: UUID
    habit_id: UUID
    created_at: datetime


class GoalCreate(BaseModel):
    title: str = Field(min_length=1, max_length=180)
    description: str | None = Field(default=None, max_length=4000)
    category: str | None = Field(default=None, max_length=80)
    target_date: date | None = None


class GoalUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=1, max_length=180)
    description: str | None = Field(default=None, max_length=4000)
    category: str | None = Field(default=None, max_length=80)
    target_date: date | None = None


class GoalResponse(ORMRead, GoalCreate):
    id: UUID
    status: RecordStatus


class CalendarEventCreate(BaseModel):
    title: str = Field(min_length=1, max_length=180)
    description: str | None = Field(default=None, max_length=4000)
    start_at: datetime
    end_at: datetime
    timezone: str = Field(min_length=1, max_length=80)
    location: str | None = Field(default=None, max_length=240)

    @model_validator(mode="after")
    def validate_time_range(self) -> "CalendarEventCreate":
        if self.end_at <= self.start_at:
            raise ValueError("Event end time must be after its start time.")
        return self


class CalendarEventUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=1, max_length=180)
    description: str | None = Field(default=None, max_length=4000)
    start_at: datetime | None = None
    end_at: datetime | None = None
    timezone: str | None = Field(default=None, min_length=1, max_length=80)
    location: str | None = Field(default=None, max_length=240)


class CalendarEventResponse(ORMRead):
    id: UUID
    title: str
    description: str | None
    start_at: datetime
    end_at: datetime
    timezone: str
    location: str | None


class AssistantMessageCreate(BaseModel):
    content: str = Field(min_length=1, max_length=8000)


class AssistantSocketMessage(AssistantMessageCreate):
    type: Literal["message"] = "message"
    request_id: str = Field(min_length=1, max_length=80)
    conversation_id: UUID


class AssistantMessageResponse(BaseModel):
    conversation_id: UUID
    message_id: UUID
    role: Literal["assistant"] = "assistant"
    content: str
    created_at: datetime
    provider: Literal["groq", "gemini"]
    model: str
    fallback_used: bool


class ActionDecision(BaseModel):
    approved: bool


class PlannerProposalCreate(BaseModel):
    date: str = Field(default="Today", max_length=80)
    priorities: str = Field(default="", max_length=4000)
    available_time: str = Field(default="", max_length=120)


class PlannerProposalResponse(BaseModel):
    id: UUID
    proposal: str
    status: str
    created_at: datetime


class DashboardSummary(BaseModel):
    date: date
    tasks_due: int
    tasks_completed: int
    events: int
    habits_completed: int
    active_goals: int


class ProgressSummary(BaseModel):
    tasks_total: int
    tasks_completed: int
    task_completion_percent: int
    habits_total: int
    habits_completed: int
    habit_consistency_percent: int
    active_streak: int
    goals_total: int
    goals_completed: int
    goal_progress_percent: int
    current_streak_days: int
    activity_points: list[int]
    daily_task_completions: list[int]
    daily_goal_completions: list[int]
    habit_heatmap: list[dict[str, Any]]
    upcoming_deadlines: list[dict[str, Any]]
    recent_activity: list[dict[str, Any]]


class NotificationResponse(ORMRead):
    id: UUID
    title: str
    body: str
    created_at: datetime
    read_at: datetime | None = None


class InsightResponse(ORMRead):
    id: UUID
    title: str
    body: str
    category: str
    source_data: dict[str, Any]
    created_at: datetime
