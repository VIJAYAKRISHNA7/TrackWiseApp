import { useEffect, useState } from 'react';
import { NavLink } from 'react-router-dom';
import {
  ArrowRight,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronDown,
  Circle,
  Flame,
  ListChecks,
  Sparkles,
  Target,
} from 'lucide-react';
import { ROUTES } from '../config/constants';
import { postActions } from '../config/postActions';
import {
  dateLabel,
  dateLong,
  Header,
  Modal,
  Panel,
  PanelTitle,
  Stat,
} from './ScreenKit';

export function DashboardScreen() {
  const [tasks, setTasks] = useState([]);
  const [events, setEvents] = useState([]);
  const [summary, setSummary] = useState(null);
  const [dashboardError, setDashboardError] = useState('');
  const [goals, setGoals] = useState([]);
  const [taskModal, setTaskModal] = useState(false);
  const [taskName, setTaskName] = useState('');
  const completed = tasks.filter((task) => task.done).length;
  useEffect(() => {
    let active = true;
    Promise.all([postActions.todos.list(), postActions.calendar.list(), postActions.dashboard.summary(), postActions.goals.list()])
      .then(([taskRecords, eventRecords, stats, goalRecords]) => {
        if (!active) return;
        setTasks(taskRecords.map((task) => ({ ...task, done: task.status === 'done', priority: task.priority[0].toUpperCase() + task.priority.slice(1) })));
        setEvents(eventRecords.filter((item) => new Date(item.start_at) >= new Date()).slice(0, 3));
        setSummary(stats);
        setGoals(goalRecords);
      })
      .catch((error) => active && setDashboardError(error.message || 'Could not load dashboard data.'));
    return () => { active = false; };
  }, []);
  const toggleTask = async (task) => {
    try {
      const updated = task.done ? await postActions.todos.patch(task.id, { status: 'todo' }) : await postActions.todos.complete(task.id);
      setTasks((items) => items.map((item) => item.id === task.id ? { ...item, ...updated, done: updated.status === 'done', priority: updated.priority[0].toUpperCase() + updated.priority.slice(1) } : item));
    } catch (error) { setDashboardError(error.message || 'Could not update task.'); }
  };
  const saveTask = async (event) => {
    event.preventDefault();
    if (!taskName.trim()) return;
    try {
      const created = await postActions.todos.create({ title: taskName.trim(), priority: 'medium' });
      setTasks((items) => [...items, { ...created, done: false, priority: 'Medium' }]);
      setTaskName('');
      setTaskModal(false);
    } catch (error) { setDashboardError(error.message || 'Could not save task.'); }
  };
  return (
    <div className="screen-page dashboard-screen">
      {dashboardError && <p className="form-error" role="alert">{dashboardError}</p>}
      <Header
        eyebrow={dateLong().toUpperCase()}
        title="Good morning! ☀️"
        description="Let’s make today productive and meaningful."
        action={
          <button className="date-control">
            <CalendarDays size={14} />
            {dateLabel()}
            <ChevronDown size={13} />
          </button>
        }
      />
      <div className="dashboard-hero">
        <div className="hero-bloom" />
        <div className="hero-content">
          <span className="hero-kicker">
            <Sparkles size={14} /> YOUR FOCUS TODAY
          </span>
          <h2>
            Complete Python course
            <br />
            and review project
          </h2>
          <button className="hero-action" onClick={() => setTaskModal(true)}>
            View plan <ArrowRight size={13} />
          </button>
        </div>
        <div className="hero-landscape" aria-hidden="true">
          <span className="mountain mountain-back" />
          <span className="mountain mountain-mid" />
          <span className="mountain mountain-front" />
        </div>
      </div>
      <div className="summary-grid">
        <Stat
          icon={ListChecks}
          label="Tasks today"
          value={summary?.tasks_due ?? tasks.length}
          foot={`${Math.max((summary?.tasks_due ?? tasks.length) - completed, 0)} remaining`}
          tone="blue"
        />
        <Stat
          icon={CheckCircle2}
          label="Completed"
          value={`${completed}`}
          foot="Today"
          tone="green"
        />
        <Stat icon={Flame} label="Habits done" value={summary?.habits_completed ?? 0} foot="Today" tone="orange" />
        <Stat icon={Target} label="Goals on track" value={summary?.active_goals ?? 0} foot="Active goals" tone="teal" />
      </div>
      <div className="dashboard-columns">
        <Panel>
          <PanelTitle
            title="Today's tasks"
            action={
              <NavLink className="panel-link" to={ROUTES.todos}>
                View all <ArrowRight size={13} />
              </NavLink>
            }
          />
          <div className="compact-task-list">
            {tasks.slice(0, 4).map((task) => (
              <button
                className={`compact-task ${task.done ? 'completed' : ''}`}
                key={task.id}
                onClick={() => toggleTask(task)}
              >
                <span className={`task-check ${task.done ? 'checked' : ''}`}>
                  {task.done && <Check size={12} />}
                </span>
                <span className="compact-task-name">{task.title}</span>
                <span className={`priority-pill ${task.priority.toLowerCase()}`}>
                  {task.priority}
                </span>
              </button>
            ))}
          </div>
        </Panel>
        <Panel>
          <PanelTitle
            title="Upcoming agenda"
            action={
              <NavLink className="panel-link" to={ROUTES.calendar}>
                View calendar <ArrowRight size={13} />
              </NavLink>
            }
          />
          {events.map((event) => <div className="agenda-row" key={event.id}>
            <time>{new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' }).format(new Date(event.start_at))}</time>
            <span className="agenda-marker violet" />
            <div><b>{event.title}</b><small>{new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric' }).format(new Date(event.start_at))}</small></div>
          </div>)}
          {!events.length && <div className="agenda-empty"><Circle size={9} /> Add calendar events to see your day here</div>}
        </Panel>
      </div>
      <div className="dashboard-columns dashboard-lower">
        <Panel>
          <PanelTitle
            title="Weekly activity"
            action={
              <button className="select-control">
                This week <ChevronDown size={12} />
              </button>
            }
          />
          <div className="bar-chart" aria-label="Weekly activity preview">
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day, index) => (
              <div key={day}>
                <span
                  className={index === 3 ? 'bar highlighted' : 'bar'}
                  style={{ height: `${24 + ((index * 31 + 18) % 65)}%` }}
                />
                <small>{day}</small>
              </div>
            ))}
          </div>
        </Panel>
        <Panel>
          <PanelTitle
            title="Active goals"
            action={
              <NavLink className="panel-link" to={ROUTES.goals}>
                View goals <ArrowRight size={13} />
              </NavLink>
            }
          />
          {goals.length ? goals.slice(0, 3).map((goal) => <div className="agenda-row" key={goal.id}><span className="agenda-marker violet" /><div><b>{goal.title}</b><small>{goal.target_date ? `Due ${goal.target_date}` : goal.category || 'Active goal'}</small></div></div>) : <div className="empty-summary"><Target size={20} /><b>Your goals will live here</b><small>Add a goal to connect your daily progress to the bigger picture.</small><NavLink to={ROUTES.goals}>Explore goals <ArrowRight size={12} /></NavLink></div>}
        </Panel>
      </div>
      {taskModal && (
        <Modal title="Add a task" onClose={() => setTaskModal(false)} onSubmit={saveTask}>
          <label className="form-field">
            Task name
            <input
              autoFocus
              value={taskName}
              onChange={(event) => setTaskName(event.target.value)}
              placeholder="What needs doing?"
              required
              maxLength={180}
            />
          </label>
          <div className="form-two">
            <label className="form-field">
              Priority
              <select defaultValue="medium">
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </label>
            <label className="form-field">
              Due date
              <input type="date" />
            </label>
          </div>
        </Modal>
      )}
    </div>
  );
}
