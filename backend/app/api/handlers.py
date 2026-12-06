from datetime import date, datetime, time, timedelta, timezone
import logging
from typing import Any
from uuid import UUID, uuid4
from zoneinfo import ZoneInfo
from zoneinfo import ZoneInfoNotFoundError

from fastapi import APIRouter, Depends, HTTPException, Response, WebSocket, WebSocketDisconnect
from fastapi import status
from sqlalchemy import func, select, text
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from app.api.dependencies import get_current_user
from app.centralized.constants import ApprovalStatus, RecordStatus, TaskStatus
from app.centralized.endpoints import API_ENDPOINTS as E
from app.centralized.models import (
    AIInsight,
    CalendarEvent,
    Conversation,
    ConversationMessage,
    Goal,
    Habit,
    HabitCompletion,
    Notification,
    PendingApproval,
    Task,
    User,
    UserPreferences,
    now_utc,
)
from app.centralized.schemas import (
    ActionDecision,
    AssistantMessageResponse,
    AssistantSocketMessage,
    CalendarEventCreate,
    CalendarEventResponse,
    CalendarEventUpdate,
    DashboardSummary,
    GoalCreate,
    GoalResponse,
    GoalUpdate,
    HabitCompletionCreate,
    HabitCompletionUpdate,
    HabitCompletionResponse,
    HabitCreate,
    HabitResponse,
    HabitUpdate,
    LoginRequest,
    MessageResponse,
    InsightResponse,
    NotificationResponse,
    PlannerProposalCreate,
    PlannerProposalResponse,
    ProfileUpdate,
    PreferencesUpdate,
    ProgressSummary,
    RegisterRequest,
    TaskCreate,
    TaskResponse,
    TaskUpdate,
    UserResponse,
)
from app.services.assistant_service import AssistantProviderError, generate_assistant_reply
from app.core.config import AUTH_COOKIE_SECURE, AUTH_TOKEN_TTL_SECONDS, CORS_ORIGINS
from app.core.database import SessionLocal, database_setup_error, get_db
from app.core.security import create_session_token, hash_password, read_session_token, verify_password

system_router = APIRouter(tags=["system"])
auth_router = APIRouter(tags=["auth"])
users_router = APIRouter(tags=["users"])
dashboard_router = APIRouter(tags=["dashboard"])
tasks_router = APIRouter(tags=["tasks"])
habits_router = APIRouter(tags=["habits"])
goals_router = APIRouter(tags=["goals"])
calendar_router = APIRouter(tags=["calendar"])
planner_router = APIRouter(tags=["planner"])
assistant_router = APIRouter(tags=["assistant"])
insights_router = APIRouter(tags=["insights"])
analytics_router = APIRouter(tags=["analytics"])
progress_router = APIRouter(tags=["progress"])
notifications_router = APIRouter(tags=["notifications"])


def _to_utc(value: datetime, timezone_name: str) -> datetime:
    if value.tzinfo is None:
        try:
            value = value.replace(tzinfo=ZoneInfo(timezone_name))
        except ZoneInfoNotFoundError as exc:
            raise HTTPException(status_code=422, detail="A valid IANA timezone is required.") from exc
    return value.astimezone(timezone.utc)


def _utc_boundary(value: date) -> datetime:
    return datetime.combine(value, time.min, tzinfo=timezone.utc)


def _calendar_event_response(event: CalendarEvent) -> CalendarEventResponse:
    return CalendarEventResponse(
        id=event.id,
        title=event.title,
        description=event.description,
        start_at=event.start_at_utc,
        end_at=event.end_at_utc,
        timezone=event.timezone,
        location=event.location,
    )


@system_router.get(E["SYSTEM"]["HEALTH"])
def health() -> dict[str, str]:
    return {
        "status": "ok",
        "service": "milo-api",
        "persistence": "configured" if SessionLocal is not None else "unavailable",
    }




@system_router.get(E["SYSTEM"]["DATABASE_HEALTH"])
def database_health() -> dict[str, str]:
    if database_setup_error:
        return {"status": "driver_missing", "detail": "Install backend requirements to enable PostgreSQL."}
    if SessionLocal is None:
        return {"status": "unavailable", "detail": "Set DATABASE_URL or PostgreSQL fields in backend/.env."}
    try:
        with SessionLocal() as db:
            db.execute(text("SELECT 1"))
    except SQLAlchemyError:
        raise HTTPException(status_code=503, detail="Database connection failed. Check backend/.env and PostgreSQL status.")
    return {"status": "ok"}


def _set_session(response: Response, user: User) -> None:
    token = create_session_token(user.id)
    response.set_cookie(
        "milo_session",
        token,
        httponly=True,
        secure=AUTH_COOKIE_SECURE,
        samesite="lax",
        max_age=AUTH_TOKEN_TTL_SECONDS,
        path="/",
    )


def _user_response(user: User, preferences: UserPreferences | None = None) -> UserResponse:
    return UserResponse(
        id=user.id,
        name=user.display_name,
        email=user.email,
        timezone=preferences.timezone if preferences else "UTC",
    )


@auth_router.post(E["AUTH"]["REGISTER"], status_code=status.HTTP_201_CREATED, response_model=UserResponse)
def register(
    payload: RegisterRequest,
    response: Response,
    db: Session = Depends(get_db),
) -> UserResponse:
    if db.scalar(select(User.id).where(User.email == payload.email.lower())):
        raise HTTPException(status_code=409, detail="An account with this email already exists.")
    user = User(
        email=payload.email.lower(),
        display_name=payload.name.strip(),
        password_hash=hash_password(payload.password),
    )
    db.add(user)
    db.flush()
    preferences = UserPreferences(user_id=user.id)
    db.add(preferences)
    db.commit()
    db.refresh(user)
    _set_session(response, user)
    return _user_response(user, preferences)


@auth_router.post(E["AUTH"]["LOGIN"], response_model=UserResponse)
def login(payload: LoginRequest, response: Response, db: Session = Depends(get_db)) -> UserResponse:
    user = db.scalar(select(User).where(User.email == payload.email.lower()))
    if user is None or not verify_password(payload.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Email or password is incorrect.")
    _set_session(response, user)
    return _user_response(user, user.preferences)


@auth_router.post(E["AUTH"]["LOGOUT"], response_model=MessageResponse)
def logout(response: Response) -> MessageResponse:
    response.delete_cookie("milo_session", path="/")
    return MessageResponse(message="Signed out.")


@users_router.get(E["USERS"]["ME"], response_model=UserResponse)
def current_user(user: User = Depends(get_current_user)) -> UserResponse:
    return _user_response(user, user.preferences)


@users_router.get(E["USERS"]["PROFILE"], response_model=UserResponse)
def get_profile(user: User = Depends(get_current_user)) -> UserResponse:
    return _user_response(user, user.preferences)


@users_router.put(E["USERS"]["PROFILE"], response_model=UserResponse)
def update_profile(
    payload: ProfileUpdate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
) -> UserResponse:
    if payload.name is not None:
        user.display_name = payload.name.strip()
    if user.preferences is None:
        user.preferences = UserPreferences(user_id=user.id)
    if payload.timezone is not None:
        user.preferences.timezone = payload.timezone
    if payload.locale is not None:
        user.preferences.locale = payload.locale
    db.commit()
    db.refresh(user)
    return _user_response(user, user.preferences)


@users_router.patch(E["USERS"]["PREFERENCES"])
def update_preferences(
    payload: PreferencesUpdate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
) -> dict[str, Any]:
    preferences = user.preferences
    if preferences is None:
        preferences = UserPreferences(user_id=user.id)
        db.add(preferences)
    if payload.timezone is not None:
        preferences.timezone = payload.timezone
    if payload.locale is not None:
        preferences.locale = payload.locale
    if payload.memory_enabled is not None:
        preferences.memory_enabled = payload.memory_enabled
    notification_preferences = dict(preferences.notification_preferences or {})
    for key in ("dark_mode", "email_notifications", "daily_reminders"):
        value = getattr(payload, key)
        if value is not None:
            notification_preferences[key] = value
    preferences.notification_preferences = notification_preferences
    db.commit()
    return {"message": "Preferences saved.", "preferences": notification_preferences}


@dashboard_router.get(E["DASHBOARD"]["SUMMARY"], response_model=DashboardSummary)
def dashboard_summary(
    db: Session = Depends(get_db), user: User = Depends(get_current_user)
) -> DashboardSummary:
    today = datetime.now(timezone.utc).date()
    start_at = _utc_boundary(today)
    end_at = start_at + timedelta(days=1)
    tasks_due = db.scalar(select(func.count()).select_from(Task).where(
        Task.user_id == user.id, Task.due_at >= start_at, Task.due_at < end_at
    )) or 0
    tasks_completed = db.scalar(select(func.count()).select_from(Task).where(
        Task.user_id == user.id, Task.status == TaskStatus.DONE
    )) or 0
    events = db.scalar(select(func.count()).select_from(CalendarEvent).where(
        CalendarEvent.user_id == user.id,
        CalendarEvent.start_at_utc >= start_at,
        CalendarEvent.start_at_utc < end_at,
    )) or 0
    habits_completed = db.scalar(select(func.count()).select_from(HabitCompletion).where(
        HabitCompletion.user_id == user.id, HabitCompletion.completion_date == today
    )) or 0
    active_goals = db.scalar(select(func.count()).select_from(Goal).where(
        Goal.user_id == user.id, Goal.status == RecordStatus.ACTIVE
    )) or 0
    return DashboardSummary(
        date=today,
        tasks_due=tasks_due,
        tasks_completed=tasks_completed,
        events=events,
        habits_completed=habits_completed,
        active_goals=active_goals,
    )


@tasks_router.get(E["TASKS"]["LIST"], response_model=list[TaskResponse])
def list_tasks(
    status_filter: TaskStatus | None = None,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
) -> list[TaskResponse]:
    query = select(Task).where(Task.user_id == user.id)
    if status_filter is not None:
        query = query.where(Task.status == status_filter)
    return list(db.scalars(query.order_by(Task.created_at.desc())).all())


@tasks_router.post(E["TASKS"]["LIST"], status_code=status.HTTP_201_CREATED, response_model=TaskResponse)
def create_task(
    payload: TaskCreate, db: Session = Depends(get_db), user: User = Depends(get_current_user)
) -> TaskResponse:
    task = Task(user_id=user.id, **payload.model_dump())
    db.add(task)
    db.commit()
    db.refresh(task)
    return task


@tasks_router.put(E["TASKS"]["DETAIL"], response_model=TaskResponse)
@tasks_router.patch(E["TASKS"]["DETAIL"], response_model=TaskResponse)
def update_task(
    task_id: UUID,
    payload: TaskUpdate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
) -> TaskResponse:
    task = db.scalar(select(Task).where(Task.id == task_id, Task.user_id == user.id))
    if task is None:
        raise HTTPException(status_code=404, detail="Task not found.")
    for key, value in payload.model_dump(exclude_unset=True).items():
        setattr(task, key, value)
    if task.status == TaskStatus.DONE and task.completed_at is None:
        task.completed_at = now_utc()
    elif task.status != TaskStatus.DONE:
        task.completed_at = None
    db.commit()
    db.refresh(task)
    return task


@tasks_router.patch(E["TASKS"]["COMPLETE"], response_model=TaskResponse)
def complete_task(
    task_id: UUID,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
) -> TaskResponse:
    task = db.scalar(select(Task).where(Task.id == task_id, Task.user_id == user.id))
    if task is None:
        raise HTTPException(status_code=404, detail="Task not found.")
    task.status = TaskStatus.DONE
    task.completed_at = now_utc()
    db.commit()
    db.refresh(task)
    return task


@tasks_router.delete(E["TASKS"]["DETAIL"], status_code=status.HTTP_204_NO_CONTENT)
def delete_task(
    task_id: UUID,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
) -> Response:
    task = db.scalar(select(Task).where(Task.id == task_id, Task.user_id == user.id))
    if task is None:
        raise HTTPException(status_code=404, detail="Task not found.")
    db.delete(task)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@habits_router.get(E["HABITS"]["LIST"], response_model=list[HabitResponse])
def list_habits(
    db: Session = Depends(get_db), user: User = Depends(get_current_user)
) -> list[HabitResponse]:
    return list(db.scalars(select(Habit).where(Habit.user_id == user.id).order_by(Habit.name)).all())


@habits_router.post(E["HABITS"]["LIST"], status_code=status.HTTP_201_CREATED, response_model=HabitResponse)
def create_habit(
    payload: HabitCreate, db: Session = Depends(get_db), user: User = Depends(get_current_user)
) -> HabitResponse:
    habit = Habit(user_id=user.id, **payload.model_dump())
    db.add(habit)
    db.commit()
    db.refresh(habit)
    return habit


@habits_router.put(E["HABITS"]["DETAIL"], response_model=HabitResponse)
def update_habit(
    habit_id: UUID,
    payload: HabitUpdate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
) -> HabitResponse:
    habit = db.scalar(select(Habit).where(Habit.id == habit_id, Habit.user_id == user.id))
    if habit is None:
        raise HTTPException(status_code=404, detail="Habit not found.")
    for key, value in payload.model_dump(exclude_unset=True).items():
        setattr(habit, key, value)
    db.commit()
    db.refresh(habit)
    return habit


@habits_router.delete(E["HABITS"]["DETAIL"], status_code=status.HTTP_204_NO_CONTENT)
def delete_habit(
    habit_id: UUID,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
) -> Response:
    habit = db.scalar(select(Habit).where(Habit.id == habit_id, Habit.user_id == user.id))
    if habit is None:
        raise HTTPException(status_code=404, detail="Habit not found.")
    db.delete(habit)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@habits_router.patch(E["HABITS"]["ARCHIVE"], response_model=HabitResponse)
def archive_habit(
    habit_id: UUID,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
) -> HabitResponse:
    habit = db.scalar(select(Habit).where(Habit.id == habit_id, Habit.user_id == user.id))
    if habit is None:
        raise HTTPException(status_code=404, detail="Habit not found.")
    habit.status = RecordStatus.ARCHIVED
    db.commit()
    db.refresh(habit)
    return habit


@habits_router.post(E["HABITS"]["COMPLETIONS"], response_model=HabitCompletionResponse)
def complete_habit(
    habit_id: UUID,
    payload: HabitCompletionCreate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
) -> HabitCompletionResponse:
    habit = db.scalar(select(Habit).where(Habit.id == habit_id, Habit.user_id == user.id))
    if habit is None:
        raise HTTPException(status_code=404, detail="Habit not found.")
    completion = db.scalar(select(HabitCompletion).where(
        HabitCompletion.habit_id == habit_id,
        HabitCompletion.completion_date == payload.completion_date,
    ))
    if completion is None:
        completion = HabitCompletion(user_id=user.id, habit_id=habit_id, **payload.model_dump())
        db.add(completion)
    else:
        completion.completed_value = payload.completed_value
        completion.note = payload.note
    db.commit()
    db.refresh(completion)
    return completion


@habits_router.put(E["HABITS"]["COMPLETION"], response_model=MessageResponse)
def update_habit_completion(
    habit_id: UUID,
    completion_date: date,
    payload: HabitCompletionUpdate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
) -> MessageResponse:
    habit = db.scalar(select(Habit).where(Habit.id == habit_id, Habit.user_id == user.id))
    if habit is None:
        raise HTTPException(status_code=404, detail="Habit not found.")
    completion = db.scalar(select(HabitCompletion).where(
        HabitCompletion.habit_id == habit_id,
        HabitCompletion.completion_date == completion_date,
        HabitCompletion.user_id == user.id,
    ))
    if payload.completed and completion is None:
        db.add(HabitCompletion(
            user_id=user.id,
            habit_id=habit_id,
            completion_date=completion_date,
            completed_value=payload.completed_value,
            note=payload.note,
        ))
    elif not payload.completed and completion is not None:
        db.delete(completion)
    db.commit()
    return MessageResponse(message="Habit completion saved.")


@goals_router.get(E["GOALS"]["LIST"], response_model=list[GoalResponse])
def list_goals(
    db: Session = Depends(get_db), user: User = Depends(get_current_user)
) -> list[GoalResponse]:
    return list(db.scalars(select(Goal).where(Goal.user_id == user.id).order_by(Goal.target_date)).all())


@goals_router.post(E["GOALS"]["LIST"], status_code=status.HTTP_201_CREATED, response_model=GoalResponse)
def create_goal(
    payload: GoalCreate, db: Session = Depends(get_db), user: User = Depends(get_current_user)
) -> GoalResponse:
    goal = Goal(user_id=user.id, **payload.model_dump())
    db.add(goal)
    db.commit()
    db.refresh(goal)
    return goal


@goals_router.put(E["GOALS"]["DETAIL"], response_model=GoalResponse)
def update_goal(
    goal_id: UUID,
    payload: GoalUpdate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
) -> GoalResponse:
    goal = db.scalar(select(Goal).where(Goal.id == goal_id, Goal.user_id == user.id))
    if goal is None:
        raise HTTPException(status_code=404, detail="Goal not found.")
    for key, value in payload.model_dump(exclude_unset=True).items():
        setattr(goal, key, value)
    db.commit()
    db.refresh(goal)
    return goal


@goals_router.delete(E["GOALS"]["DETAIL"], status_code=status.HTTP_204_NO_CONTENT)
def delete_goal(
    goal_id: UUID,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
) -> Response:
    goal = db.scalar(select(Goal).where(Goal.id == goal_id, Goal.user_id == user.id))
    if goal is None:
        raise HTTPException(status_code=404, detail="Goal not found.")
    db.delete(goal)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@goals_router.patch(E["GOALS"]["ARCHIVE"], response_model=GoalResponse)
def archive_goal(
    goal_id: UUID,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
) -> GoalResponse:
    goal = db.scalar(select(Goal).where(Goal.id == goal_id, Goal.user_id == user.id))
    if goal is None:
        raise HTTPException(status_code=404, detail="Goal not found.")
    goal.status = RecordStatus.ARCHIVED
    db.commit()
    db.refresh(goal)
    return goal


@calendar_router.get(E["CALENDAR"]["EVENTS"], response_model=list[CalendarEventResponse])
def list_events(
    start: date | None = None,
    end: date | None = None,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
) -> list[CalendarEventResponse]:
    if start is not None and end is not None and end < start:
        raise HTTPException(status_code=422, detail="End date must be on or after start date.")
    query = select(CalendarEvent).where(CalendarEvent.user_id == user.id)
    if start is not None:
        query = query.where(CalendarEvent.start_at_utc >= _utc_boundary(start))
    if end is not None:
        query = query.where(CalendarEvent.start_at_utc < _utc_boundary(end + timedelta(days=1)))
    records = db.scalars(query.order_by(CalendarEvent.start_at_utc)).all()
    return [_calendar_event_response(record) for record in records]


@calendar_router.post(
    E["CALENDAR"]["EVENTS"], status_code=status.HTTP_201_CREATED, response_model=CalendarEventResponse
)
def create_event(
    payload: CalendarEventCreate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
) -> CalendarEventResponse:
    try:
        ZoneInfo(payload.timezone)
    except ZoneInfoNotFoundError as exc:
        raise HTTPException(status_code=422, detail="A valid IANA timezone is required.") from exc
    timezone_name = payload.timezone
    event = CalendarEvent(
        user_id=user.id,
        title=payload.title.strip(),
        description=payload.description,
        start_at_utc=_to_utc(payload.start_at, timezone_name),
        end_at_utc=_to_utc(payload.end_at, timezone_name),
        timezone=timezone_name,
        location=payload.location,
    )
    db.add(event)
    db.commit()
    db.refresh(event)
    return _calendar_event_response(event)


@calendar_router.put(E["CALENDAR"]["EVENT"], response_model=CalendarEventResponse)
def update_event(
    event_id: UUID,
    payload: CalendarEventUpdate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
) -> CalendarEventResponse:
    event = db.scalar(
        select(CalendarEvent).where(CalendarEvent.id == event_id, CalendarEvent.user_id == user.id)
    )
    if event is None:
        raise HTTPException(status_code=404, detail="Calendar event not found.")
    changes = payload.model_dump(exclude_unset=True)
    timezone_name = changes.get("timezone", event.timezone)
    try:
        ZoneInfo(timezone_name)
    except ZoneInfoNotFoundError as exc:
        raise HTTPException(status_code=422, detail="A valid IANA timezone is required.") from exc
    if "title" in changes:
        event.title = changes["title"].strip()
    if "description" in changes:
        event.description = changes["description"]
    if "location" in changes:
        event.location = changes["location"]
    if "timezone" in changes:
        event.timezone = timezone_name
    if "start_at" in changes:
        event.start_at_utc = _to_utc(changes["start_at"], timezone_name)
    if "end_at" in changes:
        event.end_at_utc = _to_utc(changes["end_at"], timezone_name)
    if event.end_at_utc <= event.start_at_utc:
        raise HTTPException(status_code=422, detail="Event end time must be after its start time.")
    db.commit()
    db.refresh(event)
    return _calendar_event_response(event)


@calendar_router.delete(E["CALENDAR"]["EVENT"], status_code=status.HTTP_204_NO_CONTENT)
def delete_event(
    event_id: UUID,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
) -> Response:
    event = db.scalar(
        select(CalendarEvent).where(CalendarEvent.id == event_id, CalendarEvent.user_id == user.id)
    )
    if event is None:
        raise HTTPException(status_code=404, detail="Calendar event not found.")
    db.delete(event)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@calendar_router.get(E["CALENDAR"]["CONFLICTS"], response_model=list[CalendarEventResponse])
def calendar_conflicts(
    start: date,
    end: date,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
) -> list[CalendarEventResponse]:
    start_at = _utc_boundary(start)
    if end < start:
        raise HTTPException(status_code=422, detail="End date must be on or after start date.")
    end_at = _utc_boundary(end + timedelta(days=1))
    query = (
        select(CalendarEvent)
        .where(
            CalendarEvent.user_id == user.id,
            CalendarEvent.start_at_utc < end_at,
            CalendarEvent.end_at_utc > start_at,
        )
        .order_by(CalendarEvent.start_at_utc)
    )
    return [_calendar_event_response(record) for record in db.scalars(query).all()]


@calendar_router.get(E["CALENDAR"]["HEALTH"])
def calendar_health() -> dict[str, str]:
    if SessionLocal is None:
        if database_setup_error:
            raise HTTPException(status_code=503, detail="PostgreSQL driver is unavailable. Install backend requirements and restart the API.")
        raise HTTPException(status_code=503, detail="Calendar storage is unavailable. Configure DATABASE_URL in backend/.env.")
    try:
        with SessionLocal() as db:
            db.execute(select(CalendarEvent.id).limit(1))
    except SQLAlchemyError as exc:
        logging.getLogger("milo.database").warning("Calendar storage check failed (%s).", type(exc).__name__)
        raise HTTPException(status_code=503, detail="Calendar storage is unavailable. Check PostgreSQL connection and schema initialization.")
    return {"status": "ok", "service": "calendar"}


@planner_router.post(
    E["PLANNER"]["PROPOSALS"],
    status_code=status.HTTP_201_CREATED,
    response_model=PlannerProposalResponse,
)
async def create_plan(
    payload: PlannerProposalCreate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
) -> PlannerProposalResponse:
    prompt = (
        "Create a practical day plan using the user's priorities and availability. "
        "Return a concise schedule with time ranges and activity names. Do not claim to create events.\n"
        f"Date: {payload.date}\nPriorities: {payload.priorities or 'Choose sensible priorities from the request.'}\n"
        f"Available time: {payload.available_time or 'Flexible'}"
    )
    try:
        result = await generate_assistant_reply(prompt)
    except AssistantProviderError as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.detail) from exc
    proposal = PendingApproval(
        user_id=user.id,
        action_type="calendar_plan",
        proposed_action={"text": result.content, "request": payload.model_dump()},
    )
    db.add(proposal)
    db.commit()
    db.refresh(proposal)
    return PlannerProposalResponse(
        id=proposal.id,
        proposal=result.content,
        status=proposal.status.value,
        created_at=proposal.created_at,
    )


@planner_router.post(E["PLANNER"]["APPROVE"], response_model=MessageResponse)
def decide_plan(
    proposal_id: UUID,
    payload: ActionDecision,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
) -> MessageResponse:
    proposal = db.scalar(
        select(PendingApproval).where(
            PendingApproval.id == proposal_id, PendingApproval.user_id == user.id
        )
    )
    if proposal is None:
        raise HTTPException(status_code=404, detail="Plan proposal not found.")
    if proposal.status != ApprovalStatus.PENDING:
        raise HTTPException(status_code=409, detail="This proposal has already been reviewed.")
    proposal.status = ApprovalStatus.APPROVED if payload.approved else ApprovalStatus.REJECTED
    db.commit()
    return MessageResponse(
        message="Plan approval saved. Review the schedule and add calendar events when ready."
        if payload.approved
        else "Plan rejected."
    )


@assistant_router.get(E["ASSISTANT"]["CONVERSATIONS"])
def list_conversations(
    db: Session = Depends(get_db), user: User = Depends(get_current_user)
) -> list[dict[str, Any]]:
    records = db.scalars(
        select(Conversation)
        .where(Conversation.user_id == user.id)
        .order_by(Conversation.created_at.desc())
    ).all()
    return [
        {
            "id": record.id,
            "title": record.title,
            "created_at": record.created_at,
            "last_message": db.scalar(
                select(ConversationMessage.content)
                .where(ConversationMessage.conversation_id == record.id)
                .order_by(ConversationMessage.created_at.desc())
                .limit(1)
            ),
        }
        for record in records
    ]


@assistant_router.websocket(E["ASSISTANT"]["SOCKET"])
async def assistant_socket(websocket: WebSocket) -> None:
    origin = websocket.headers.get("origin")
    if origin and origin not in CORS_ORIGINS:
        await websocket.close(code=1008, reason="Origin is not allowed.")
        return

    token = websocket.cookies.get("milo_session")
    user_id = read_session_token(token) if token else None
    if user_id is None:
        await websocket.close(code=4401, reason="Please sign in to continue.")
        return
    if SessionLocal is None:
        await websocket.close(code=1013, reason="Assistant storage is unavailable.")
        return

    with SessionLocal() as auth_db:
        user = auth_db.get(User, user_id)
        if user is None:
            await websocket.close(code=4401, reason="Your session is no longer valid.")
            return
        authenticated_user_id = user.id

    await websocket.accept()

    try:
        while True:
            try:
                raw_message = await websocket.receive_json()
            except ValueError:
                await websocket.send_json({"type": "error", "detail": "Send a valid JSON message."})
                continue

            try:
                payload = AssistantSocketMessage.model_validate(raw_message)
            except (TypeError, ValueError) as exc:
                await websocket.send_json({
                    "type": "error",
                    "request_id": raw_message.get("request_id") if isinstance(raw_message, dict) else None,
                    "detail": "Message must include a valid request_id, conversation_id, and content.",
                })
                continue

            try:
                with SessionLocal() as db:
                    conversation = db.get(Conversation, payload.conversation_id)
                    if conversation is None:
                        conversation = Conversation(
                            id=payload.conversation_id,
                            user_id=authenticated_user_id,
                            title=payload.content.strip()[:90] or "New conversation",
                        )
                        db.add(conversation)
                        db.flush()
                    elif conversation.user_id != authenticated_user_id:
                        await websocket.send_json({
                            "type": "error",
                            "request_id": payload.request_id,
                            "status": 404,
                            "detail": "Conversation not found.",
                        })
                        continue

                    recent = db.scalars(
                        select(ConversationMessage)
                        .where(ConversationMessage.conversation_id == payload.conversation_id)
                        .order_by(ConversationMessage.created_at.desc())
                        .limit(12)
                    ).all()
                    history = "\n".join(
                        f"{message.role}: {message.content}" for message in reversed(recent)
                    )
                    prompt = (
                        f"Conversation so far:\n{history}\nuser: {payload.content}"
                        if history
                        else payload.content
                    )

                    try:
                        result = await generate_assistant_reply(prompt)
                    except AssistantProviderError as exc:
                        db.rollback()
                        await websocket.send_json({
                            "type": "error",
                            "request_id": payload.request_id,
                            "status": exc.status_code,
                            "detail": exc.detail,
                        })
                        continue

                    db.add(ConversationMessage(
                        conversation_id=payload.conversation_id,
                        role="user",
                        content=payload.content,
                    ))
                    assistant_message = ConversationMessage(
                        conversation_id=payload.conversation_id,
                        role="assistant",
                        content=result.content,
                    )
                    db.add(assistant_message)
                    db.commit()
                    db.refresh(assistant_message)

                    reply = AssistantMessageResponse(
                        conversation_id=payload.conversation_id,
                        message_id=assistant_message.id,
                        content=result.content,
                        created_at=result.created_at,
                        provider=result.provider,
                        model=result.model,
                        fallback_used=result.fallback_used,
                    )
                    await websocket.send_json({
                        "type": "assistant_message",
                        "request_id": payload.request_id,
                        **reply.model_dump(mode="json"),
                    })
            except WebSocketDisconnect:
                raise
            except Exception:
                logging.getLogger("milo.assistant").exception(
                    "Assistant WebSocket message failed."
                )
                await websocket.send_json({
                    "type": "error",
                    "request_id": payload.request_id,
                    "status": 500,
                    "detail": "The assistant could not process this message. Please try again.",
                })
    except WebSocketDisconnect:
        return


@insights_router.get(E["INSIGHTS"]["LIST"], response_model=list[InsightResponse])
def list_insights(
    db: Session = Depends(get_db), user: User = Depends(get_current_user)
) -> list[InsightResponse]:
    return list(db.scalars(
        select(AIInsight)
        .where(AIInsight.user_id == user.id, AIInsight.dismissed_at.is_(None))
        .order_by(AIInsight.created_at.desc())
    ).all())


@insights_router.post(E["INSIGHTS"]["DISMISS"], response_model=MessageResponse)
def dismiss_insight(
    insight_id: UUID,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
) -> MessageResponse:
    insight = db.scalar(select(AIInsight).where(
        AIInsight.id == insight_id, AIInsight.user_id == user.id
    ))
    if insight is None:
        raise HTTPException(status_code=404, detail="Insight not found.")
    insight.dismissed_at = now_utc()
    db.commit()
    return MessageResponse(message="Insight dismissed.")


@analytics_router.get(E["ANALYTICS"]["SUMMARY"])
def analytics_summary(
    db: Session = Depends(get_db), user: User = Depends(get_current_user)
) -> dict[str, Any]:
    tasks_total = db.scalar(select(func.count()).select_from(Task).where(Task.user_id == user.id)) or 0
    tasks_done = db.scalar(select(func.count()).select_from(Task).where(
        Task.user_id == user.id, Task.status == TaskStatus.DONE
    )) or 0
    habits_total = db.scalar(select(func.count()).select_from(Habit).where(
        Habit.user_id == user.id, Habit.status == RecordStatus.ACTIVE
    )) or 0
    goals_total = db.scalar(select(func.count()).select_from(Goal).where(
        Goal.user_id == user.id, Goal.status == RecordStatus.ACTIVE
    )) or 0
    return {
        "tasks_total": tasks_total,
        "tasks_completed": tasks_done,
        "task_completion_percent": round(tasks_done / tasks_total * 100) if tasks_total else 0,
        "habits_total": habits_total,
        "goals_total": goals_total,
    }


@progress_router.get(E["PROGRESS"]["SUMMARY"], response_model=ProgressSummary)
def progress_summary(
    range_days: int = 30,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
) -> ProgressSummary:
    range_days = max(7, min(range_days, 365))
    today = datetime.now(timezone.utc).date()
    start_date = today - timedelta(days=range_days - 1)
    total_tasks = db.scalar(select(func.count()).select_from(Task).where(Task.user_id == user.id)) or 0
    completed_tasks = db.scalar(select(func.count()).select_from(Task).where(
        Task.user_id == user.id, Task.status == TaskStatus.DONE
    )) or 0
    habits = list(db.scalars(select(Habit).where(
        Habit.user_id == user.id, Habit.status == RecordStatus.ACTIVE
    )).all())
    goals = list(db.scalars(select(Goal).where(
        Goal.user_id == user.id, Goal.status != RecordStatus.ARCHIVED
    )).all())
    goal_count = len(goals)
    completed_goals = sum(goal.status == RecordStatus.COMPLETED for goal in goals)
    checkins = list(db.scalars(select(HabitCompletion).where(
        HabitCompletion.user_id == user.id,
        HabitCompletion.completion_date >= start_date,
        HabitCompletion.completion_date <= today,
    )).all())
    task_history = list(db.scalars(select(Task).where(
        Task.user_id == user.id,
        Task.completed_at.is_not(None),
        Task.completed_at >= datetime.combine(start_date, time.min, tzinfo=timezone.utc),
        Task.completed_at < datetime.combine(today + timedelta(days=1), time.min, tzinfo=timezone.utc),
    )).all())
    daily_task_counts: dict[date, int] = {}
    for task in task_history:
        task_day = task.completed_at.astimezone(timezone.utc).date()
        daily_task_counts[task_day] = daily_task_counts.get(task_day, 0) + 1
    by_day: dict[date, int] = {}
    for completion in checkins:
        by_day[completion.completion_date] = by_day.get(completion.completion_date, 0) + 1
    heatmap = [
        {"date": (start_date + timedelta(days=offset)).isoformat(), "count": by_day.get(start_date + timedelta(days=offset), 0)}
        for offset in range(range_days)
    ]
    days_with_activity = {completion.completion_date for completion in checkins}
    streak = 0
    cursor = today
    while cursor in days_with_activity:
        streak += 1
        cursor -= timedelta(days=1)
    upcoming_tasks = list(db.scalars(select(Task).where(
        Task.user_id == user.id,
        Task.status != TaskStatus.DONE,
        Task.due_at.is_not(None),
        Task.due_at >= datetime.now(timezone.utc),
    ).order_by(Task.due_at).limit(5)).all())
    upcoming_goals = list(db.scalars(select(Goal).where(
        Goal.user_id == user.id,
        Goal.target_date.is_not(None),
        Goal.target_date >= today,
        Goal.status == RecordStatus.ACTIVE,
    ).order_by(Goal.target_date).limit(5)).all())
    deadlines = [
        {"title": task.title, "date": task.due_at.date().isoformat(), "type": "Task", "priority": task.priority.value}
        for task in upcoming_tasks
    ] + [
        {"title": goal.title, "date": goal.target_date.isoformat(), "type": "Goal", "priority": "medium"}
        for goal in upcoming_goals
    ]
    deadlines.sort(key=lambda item: item["date"])
    recent_tasks = list(db.scalars(select(Task).where(
        Task.user_id == user.id,
        Task.completed_at.is_not(None),
        Task.completed_at >= datetime.combine(start_date, time.min, tzinfo=timezone.utc),
    ).order_by(Task.completed_at.desc()).limit(6)).all())
    return ProgressSummary(
        tasks_total=total_tasks,
        tasks_completed=completed_tasks,
        task_completion_percent=round(completed_tasks / total_tasks * 100) if total_tasks else 0,
        habits_total=len(habits),
        habits_completed=len({c.habit_id for c in checkins if c.completion_date == today}),
        habit_consistency_percent=round(len(checkins) / (len(habits) * range_days) * 100) if habits else 0,
        active_streak=streak,
        goals_total=goal_count,
        goals_completed=completed_goals,
        goal_progress_percent=round(completed_goals / goal_count * 100) if goal_count else 0,
        current_streak_days=streak,
        activity_points=[by_day.get(start_date + timedelta(days=offset), 0) for offset in range(range_days)],
        daily_task_completions=[daily_task_counts.get(start_date + timedelta(days=offset), 0) for offset in range(range_days)],
        daily_goal_completions=[0 for _ in range(range_days)],
        habit_heatmap=heatmap,
        upcoming_deadlines=deadlines[:5],
        recent_activity=[
            {"title": task.title, "date": task.completed_at.isoformat(), "type": "Task completed"}
            for task in recent_tasks
        ],
    )


@notifications_router.get(E["NOTIFICATIONS"]["LIST"], response_model=list[NotificationResponse])
def list_notifications(
    db: Session = Depends(get_db), user: User = Depends(get_current_user)
) -> list[NotificationResponse]:
    return list(db.scalars(
        select(Notification).where(Notification.user_id == user.id)
        .order_by(Notification.created_at.desc())
    ).all())


@notifications_router.patch(E["NOTIFICATIONS"]["READ"], response_model=NotificationResponse)
def mark_notification_read(
    notification_id: UUID,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
) -> NotificationResponse:
    notification = db.scalar(select(Notification).where(
        Notification.id == notification_id, Notification.user_id == user.id
    ))
    if notification is None:
        raise HTTPException(status_code=404, detail="Notification not found.")
    notification.read_at = now_utc()
    db.commit()
    db.refresh(notification)
    return notification
