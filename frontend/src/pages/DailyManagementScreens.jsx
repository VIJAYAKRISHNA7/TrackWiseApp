import { useEffect, useState } from 'react';

import {

  ArrowDown,

  ArrowRight,

  CalendarDays,

  Check,

  CheckCircle2,

  ChevronDown,

  ChevronLeft,

  ChevronRight,

  Circle,

  CalendarCheck2,

  Clock3,

  LayoutGrid,

  List,
  ListChecks,
  Target,

  Pencil,

  Trash2,

  TrendingUp,

  Trophy,

  AlertCircle,

  Heart,

  GraduationCap,

  Ellipsis,

  Flame,

  Search,

  Star,

} from 'lucide-react';

import { postActions } from '../config/postActions';

import { ROUTES } from '../config/constants';

import { NavLink } from 'react-router-dom';

import { StatePanel } from '../components/feedback/StatePanel';

import {

  AddButton,

  dateLabel,

  dateLong,

  Header,

  Modal,

  Panel,

  PanelTitle,

  PreviewTag,

  ProgressBar,

  Stat,

} from './ScreenKit';



export function MyDayScreen() {

  const [checked, setChecked] = useState(['Morning Exercise']);

  const timeline = [

    ['9:00 AM', 'Morning Exercise', 'Habit'],

    ['10:00 AM', 'Team Sync', '1 hour'],

    ['12:00 PM', 'Lunch Break', 'Break'],

    ['2:00 PM', 'Work on Project', 'Focus time'],

    ['7:00 PM', 'Study Python', 'Task'],

  ];

  return (

    <div className="screen-page">

      <Header

        eyebrow="DAILY MANAGEMENT"

        title="My Day"

        description="Your personalized daily plan."

        action={

          <button className="date-control">

            <ChevronLeft size={14} />

            {dateLabel()}

            <CalendarDays size={14} />

          </button>

        }

      />

      <div className="myday-grid">

        <Panel>

          <PanelTitle title="Today's Timeline" sub={dateLong()} />

          <div className="day-timeline">

            {timeline.map(([time, title, type]) => (

              <button

                key={title}

                className={`timeline-entry ${checked.includes(title) ? 'timeline-complete' : ''}`}

                onClick={() =>

                  setChecked((items) =>

                    items.includes(title)

                      ? items.filter((item) => item !== title)

                      : [...items, title],

                  )

                }

              >

                <time>{time}</time>

                <span className="timeline-dot" />

                <span className="timeline-name">

                  {title}

                  <small>{type}</small>

                </span>

                {checked.includes(title) && <CheckCircle2 size={15} />}

              </button>

            ))}

          </div>

        </Panel>

        <div className="myday-side">

          <Panel>

            <PanelTitle title="Top Priorities" />

            <ol className="priority-list">

              <li>

                <b>Complete Python course</b>

              </li>

              <li>

                <b>Review project design</b>

              </li>

              <li>

                <b>Exercise for 30 min</b>

              </li>

            </ol>

          </Panel>

          <Panel>

            <PanelTitle

              title="Day Progress"

              action={

                <b className="progress-number">

                  {checked.length}/{timeline.length}

                </b>

              }

            />

            <ProgressBar value={(checked.length / timeline.length) * 100} />

            <small className="subtle">Based on items you marked complete</small>

          </Panel>

          <NavLink className="primary-button full-button" to={ROUTES.aiPlanning}>

            View Full Plan <ArrowRight size={14} />

          </NavLink>

        </div>

      </div>

      <PreviewTag />

    </div>

  );

}



export function TodosScreen() {

  const [tasks, setTasks] = useState([]);

  const [loadError, setLoadError] = useState('');

  const [tasksLoading, setTasksLoading] = useState(true);

  const [filter, setFilter] = useState('All Tasks');

  const [search, setSearch] = useState('');

  const [showModal, setShowModal] = useState(false);

  const [title, setTitle] = useState('');

  const [description, setDescription] = useState('');

  const [priority, setPriority] = useState('medium');

  const [dueAt, setDueAt] = useState('');

  const [saveError, setSaveError] = useState('');

  const [saving, setSaving] = useState(false);

  const [view, setView] = useState('List');

  const [editingTask, setEditingTask] = useState(null);

  useEffect(() => {

    let active = true;

    postActions.todos.list()

      .then((records) => active && setTasks(records.map((task) => ({

        ...task,

        done: task.status === 'done',

        priority: task.priority[0].toUpperCase() + task.priority.slice(1),

        due: task.due_at ? new Date(task.due_at).toLocaleDateString() : 'No date',

      }))))

      .catch((error) => active && setLoadError(error.message || 'Could not load tasks.'))

      .finally(() => active && setTasksLoading(false));

    return () => { active = false; };
  }, []);

  const isOverdue = (task) => !task.done && task.due_at && new Date(task.due_at) < new Date(new Date().setHours(0, 0, 0, 0));
  const isToday = (task) => task.due_at && new Date(task.due_at).toDateString() === new Date().toDateString();
  const groups = [
    { key: 'overdue', title: 'Overdue', tone: 'rose', icon: AlertCircle, items: tasks.filter(isOverdue) },
    { key: 'today', title: 'Today', tone: 'blue', icon: CalendarDays, items: tasks.filter((task) => !task.done && isToday(task)) },
    { key: 'upcoming', title: 'Upcoming', tone: 'violet', icon: Clock3, items: tasks.filter((task) => !task.done && task.due_at && !isToday(task) && !isOverdue(task)) },
    { key: 'completed', title: 'Completed', tone: 'green', icon: CheckCircle2, items: tasks.filter((task) => task.done) },
    ...(filter === 'All Tasks' ? [{ key: 'unscheduled', title: 'No due date', tone: 'blue', icon: List, items: tasks.filter((task) => !task.done && !task.due_at) }] : []),
  ];
  const countFor = (item) => item === 'All Tasks' ? tasks.length : item === 'Today' ? tasks.filter(isToday).length : item === 'Upcoming' ? groups[2].items.length : item === 'Overdue' ? groups[0].items.length : tasks.filter((task) => task.done).length;
  const filteredGroups = groups.map((group) => ({ ...group, items: group.items.filter((task) => (filter === 'All Tasks' || filter === group.title) && `${task.title} ${task.description || ''}`.toLowerCase().includes(search.toLowerCase())) })).filter((group) => group.items.length);
  const visibleTasks = tasks.filter((task) => (filter === 'All Tasks' || (filter === 'Completed' && task.done) || (filter === 'Today' && isToday(task)) || (filter === 'Upcoming' && groups[2].items.includes(task)) || (filter === 'Overdue' && isOverdue(task))) && `${task.title} ${task.description || ''}`.toLowerCase().includes(search.toLowerCase()));
  const toggleTask = async (task) => {
    try {
      const status = task.done ? 'todo' : 'done';
      const updated = await postActions.todos.patch(task.id, { status });
      setTasks((items) => items.map((item) => item.id === task.id ? { ...item, ...updated, done: status === 'done' } : item));
    } catch (error) { setLoadError(error.message || 'Could not update the task.'); }
  };
  const openEdit = (task) => {
    setEditingTask(task); setTitle(task.title); setDescription(task.description || '');
    setPriority((task.priority || 'medium').toLowerCase());
    setDueAt(task.due_at ? new Date(task.due_at).toISOString().slice(0, 10) : '');
    setSaveError(''); setShowModal(true);
  };
  const deleteTask = async (task) => {
    try { await postActions.todos.remove(task.id); setTasks((items) => items.filter((item) => item.id !== task.id)); }
    catch (error) { setLoadError(error.message || 'Could not delete the task.'); }
  };
  const save = async (event) => {
    event.preventDefault(); if (!title.trim() || saving) return;
    setSaving(true); setSaveError('');
    try {
      const payload = { title: title.trim(), description: description.trim() || null, priority, due_at: dueAt ? new Date(`${dueAt}T12:00:00`).toISOString() : null };
      if (editingTask) {
        const updated = await postActions.todos.update(editingTask.id, payload);
        setTasks((items) => items.map((item) => item.id === editingTask.id ? { ...item, ...updated, done: updated.status === 'done', priority: updated.priority[0].toUpperCase() + updated.priority.slice(1) } : item));
      } else {
        const created = await postActions.todos.create(payload);
        setTasks((items) => [...items, { ...created, done: false, priority: created.priority[0].toUpperCase() + created.priority.slice(1) }]);
      }
      setShowModal(false); setEditingTask(null);
    } catch (error) { setSaveError(error.message || 'Could not save the task.'); }
    finally { setSaving(false); }
  };

  return (
    <div className="screen-page todos-screen">
      <div className="todos-workspace">
        <main className="todos-main">
          <Header eyebrow="DAILY MANAGEMENT" title="My Todos" description="Stay organized. Get more done." action={<AddButton onClick={() => { setEditingTask(null); setTitle(''); setDescription(''); setPriority('medium'); setDueAt(''); setSaveError(''); setShowModal(true); }}>Add Task</AddButton>} />
          <div className="todos-toolbar">
            <div className="todo-filter-pills">{['All Tasks','Today','Upcoming','Overdue','Completed'].map(item=><button key={item} className={filter===item?'active':''} onClick={()=>setFilter(item)}>{item}<b>{countFor(item)}</b></button>)}</div>
            <label className="todos-search"><Search size={15}/><input value={search} onChange={event=>setSearch(event.target.value)} placeholder="Search tasksÃ¯Â¿Â½"/></label>
            <div className="todo-view-switch" aria-label="Task view">{[['List',List],['Kanban',LayoutGrid],['Calendar',CalendarDays]].map(([label,Icon])=><button key={label} className={view===label?'active':''} onClick={()=>setView(label)}><Icon size={14}/><span>{label}</span></button>)}</div>
          </div>
          <div className="todo-summary-grid">
            <Panel className="todo-summary-card violet"><span className="todo-summary-icon"><ListChecks size={18}/></span><b>{tasks.length}</b><small>Total tasks</small></Panel>
            <Panel className="todo-summary-card green"><span className="todo-summary-icon"><CheckCircle2 size={18}/></span><b>{tasks.filter(task=>task.done).length}</b><small>Completed Ã¯Â¿Â½ {tasks.length?Math.round(tasks.filter(task=>task.done).length/tasks.length*100):0}%</small></Panel>
            <Panel className="todo-summary-card orange"><span className="todo-summary-icon"><Clock3 size={18}/></span><b>{tasks.filter(task=>!task.done&&!isOverdue(task)).length}</b><small>Pending</small></Panel>
            <Panel className="todo-summary-card rose"><span className="todo-summary-icon"><AlertCircle size={18}/></span><b>{tasks.filter(isOverdue).length}</b><small>Overdue</small></Panel>
          </div>
          {loadError&&<p className="form-error" role="alert">{loadError}</p>}
          {tasksLoading?<StatePanel state="loading" title="Loading your tasks" description="Fetching saved tasksÃ¯Â¿Â½"/>:view==='List'?<div className="todo-groups">{filteredGroups.map(group=>{const Icon=group.icon;return <Panel className={`todo-group ${group.tone}`} key={group.key}><header><span><Icon size={17}/><b>{group.title} ({group.items.length})</b></span><small>{group.key==='today'?'Due today':group.key==='upcoming'?'Coming up':group.key==='overdue'?'Needs attention':'Your tasks'}</small></header><div className="todo-group-rows">{group.items.map(task=><div className={`todo-task-row ${task.done?'is-done':''}`} key={task.id}><button className={`task-check ${task.done?'checked':''}`} aria-label={task.done?'Mark incomplete':'Complete task'} onClick={()=>toggleTask(task)}>{task.done&&<Check size={13}/>}</button><span className="todo-task-title"><b>{task.title}</b>{task.description&&<small>{task.description}</small>}</span><span className={`todo-date-tag ${isOverdue(task)?'late':''}`}>{task.due_at?new Date(task.due_at).toLocaleDateString(undefined,{month:'short',day:'numeric',...(new Date(task.due_at).getHours()||new Date(task.due_at).getMinutes()?{hour:'numeric',minute:'2-digit'}:{})}):'No date'}</span><span className={`todo-priority ${task.priority.toLowerCase()}`}>{task.priority}</span><span className="todo-task-actions"><button aria-label={`Edit ${task.title}`} onClick={()=>openEdit(task)}><Pencil size={14}/></button><button aria-label={`Delete ${task.title}`} onClick={()=>deleteTask(task)}><Trash2 size={14}/></button></span></div>)}</div></Panel>})}{!filteredGroups.length&&<StatePanel title="No tasks here yet" description="Add a task or switch filters to explore your list."/>}</div>:view==='Kanban'?<div className="todo-kanban">{[['todo','To do'],['in_progress','In progress'],['done','Completed']].map(([status,label])=><Panel className="kanban-column" key={status}><header><b>{label}</b><span>{visibleTasks.filter(task=>task.status===status).length}</span></header>{visibleTasks.filter(task=>task.status===status).map(task=><article key={task.id}><b>{task.title}</b><small>{task.due_at?new Date(task.due_at).toLocaleDateString():'No due date'}</small><span className={`todo-priority ${task.priority.toLowerCase()}`}>{task.priority}</span><button onClick={()=>task.done?toggleTask(task):openEdit(task)}>{task.done?'Reopen':'Edit task'}</button></article>)}</Panel>)}</div>:<Panel className="todo-calendar-view"><PanelTitle title="Task calendar" sub="Tasks grouped by due date"/>{visibleTasks.length?visibleTasks.map(task=><div className="todo-calendar-row" key={task.id}><CalendarCheck2 size={16}/><time>{task.due_at?new Date(task.due_at).toLocaleString():'No due date'}</time><b>{task.title}</b><button onClick={()=>openEdit(task)}>Edit</button></div>):<StatePanel title="Nothing scheduled" description="Add due dates to your tasks to see them on the calendar."/>}</Panel>}
        </main>
        <aside className="todos-sidebar">
          <Panel className="todo-productivity"><div className="todo-side-heading"><b>Your Productivity</b><span>This month <ChevronDown size={13}/></span></div><div className="todo-productivity-content"><div className="progress-donut violet" style={{'--progress-value':`${tasks.length?Math.round(tasks.filter(task=>task.done).length/tasks.length*100):0}%`}}><div><strong>{tasks.length?Math.round(tasks.filter(task=>task.done).length/tasks.length*100):0}%</strong><small>complete</small></div></div><div><b>Nice progress!</b><small>{tasks.filter(task=>task.done).length} tasks completed</small></div></div><div className="todo-side-spark"><TrendingUp size={15}/><span>{tasks.length?`${tasks.filter(task=>task.done).length} completed so far`:'Your progress will appear here'}</span></div></Panel>
          <Panel className="todo-priority-breakdown"><h2>Priority Breakdown</h2>{['high','medium','low'].map(level=>{const count=tasks.filter(task=>task.priority.toLowerCase()===level).length;return <div className="priority-break-row" key={level}><span className={`priority-dot ${level}`}/><b>{level}</b><div><i style={{width:`${tasks.length?count/tasks.length*100:0}%`}}/></div><strong>{tasks.length?Math.round(count/tasks.length*100):0}%</strong></div>})}</Panel>
          <Panel className="todo-quick-actions"><h2>Quick Actions</h2><div><button onClick={()=>{setView('Calendar');setFilter('Today')}}><CalendarDays size={17}/>Plan today</button><NavLink to={ROUTES.habits}><Flame size={17}/>Add habit</NavLink><NavLink to={ROUTES.goals}><Target size={17}/>Set goal</NavLink><NavLink to={ROUTES.aiInsights}><TrendingUp size={17}/>View insights</NavLink></div></Panel>
          <Panel className="todo-encouragement"><span><Trophy size={34}/></span><b>Small steps create big changes.</b><small>Keep your momentum going, one task at a time.</small></Panel>
        </aside>
      </div>
      {showModal && (

        <Modal title={editingTask ? "Edit task" : "Add task"} onClose={() => { setShowModal(false); setEditingTask(null); }} onSubmit={save} error={saveError} busy={saving}>

          <label className="form-field">

            Task

            <input

              value={title}

              onChange={(event) => setTitle(event.target.value)}

              autoFocus

              required

              placeholder="Task title"

            />

          </label>

          <label className="form-field">

            Description

            <textarea rows="3" value={description} onChange={(event) => setDescription(event.target.value)} placeholder="Add details (optional)" />

          </label>

          <div className="form-two">

            <label className="form-field">

              Priority

              <select value={priority} onChange={(event) => setPriority(event.target.value)}>

                <option value="medium">Medium</option>

                <option value="high">High</option>

                <option value="low">Low</option>

              </select>

            </label>

            <label className="form-field">

              Due date

              <input type="date" value={dueAt} onChange={(event) => setDueAt(event.target.value)} />

            </label>

          </div>

        </Modal>

      )}

    </div>

  );

}



export function HabitsScreen() {

  const [habits, setHabits] = useState([]);

  const [done, setDone] = useState([]);

  const [habitError, setHabitError] = useState('');

  const [habitsLoading, setHabitsLoading] = useState(true);

  const [showModal, setShowModal] = useState(false);

  const [habitName, setHabitName] = useState('');

  const [frequency, setFrequency] = useState('daily');

  const [saveError, setSaveError] = useState('');

  const [saving, setSaving] = useState(false);

  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  useEffect(() => {

    let active = true;

    postActions.habits.list()

      .then((records) => active && setHabits(records.map((habit) => ({

        id: habit.id, title: habit.name,

        frequency: habit.recurrence_definition?.frequency || 'daily',

        progress: 0, tone: 'violet',

      }))))

      .catch((error) => active && setHabitError(error.message || 'Could not load habits.'))

      .finally(() => active && setHabitsLoading(false));

    return () => { active = false; };

  }, []);

  const toggleHabit = async (habit) => {

    const wasDone = done.includes(habit.id);

    try {

      await postActions.habits.setCompletion(habit.id, new Date().toISOString().slice(0, 10), !wasDone);

      setDone((items) => wasDone ? items.filter((id) => id !== habit.id) : [...items, habit.id]);

    } catch (error) { setHabitError(error.message || 'Could not update habit.'); }

  };

  const saveHabit = async (event) => {

    event.preventDefault();

    if (!habitName.trim() || saving) return;

    setSaving(true);

    setSaveError('');

    try {

      const created = await postActions.habits.create({

        name: habitName.trim(),

        recurrence_definition: { frequency },

      });

      setHabits((items) => [...items, { id: created.id, title: created.name, frequency, progress: 0, tone: 'violet' }]);

      setHabitName('');

      setShowModal(false);

    } catch (error) {

      setSaveError(error.message || 'Could not save the habit.');

    } finally {

      setSaving(false);

    }

  };

  return (

    <div className="screen-page">

      <Header

        eyebrow="DAILY MANAGEMENT"

        title="My Habits"

        description="Build better routines."

        action={

          <AddButton onClick={() => { setSaveError(''); setShowModal(true); }}>

            Add Habit

          </AddButton>

        }

      />

      <div className="summary-grid habit-stats">

        <Stat icon={Flame} label="Day Streak" value="12" foot="Keep going" tone="orange" />

        <Stat icon={CheckCircle2} label="This Month" value="85%" foot="Completion" tone="gold" />

        <Stat icon={Star} label="Avg Score" value="4.7" foot="This month" tone="purple" />

        <Stat icon={CalendarDays} label="Total Days" value="28" foot="Tracked" tone="blue" />

      </div>

      <div className="habits-layout">

        <Panel>

          <PanelTitle title="Your Daily Habits" sub="A little consistency adds up" />

          {habitError && <p className="form-error" role="alert">{habitError}</p>}

          {habitsLoading && <StatePanel state="loading" title="Loading your habits" description="Fetching saved habitsÃ¢â‚¬Â¦" />}

          {habits.map((habit) => (

            <div className="habit-row" key={habit.id}>

              <button

                className={`habit-icon ${habit.tone}`}

                onClick={() => toggleHabit(habit)}

              >

                {done.includes(habit.id) ? <Check size={17} /> : <Circle size={17} />}

              </button>

              <span className="habit-name">

                <b>{habit.title}</b>

                <small>{habit.frequency}</small>

              </span>

              <ProgressBar value={done.includes(habit.id) ? 100 : habit.progress} tone={habit.tone} />

              <small className="habit-pct">{habit.progress}%</small>

            </div>

          ))}

          {!habitsLoading && !habitError && !habits.length && <StatePanel title="No habits yet" description="Create a habit and track it here." />}

        </Panel>

        <Panel>

          <PanelTitle title="This Week" sub="Your check-ins" />

          <div className="habit-week">

            <span />

            <div className="habit-days">

              {days.map((day) => (

                <b key={day}>{day}</b>

              ))}

            </div>

            {habits.map((habit, index) => (

              <div className="habit-week-row" key={habit.id}>

                <span className="habit-week-name">{habit.title.split(' ')[0]}</span>

                {days.map((day, dayIndex) => (

                  <span

                    key={`${day}-${index}`}

                    className={`week-check ${(dayIndex + index) % 3 ? 'done' : ''}`}

                  >

                    {(dayIndex + index) % 3 ? <Check size={10} /> : ''}

                  </span>

                ))}

              </div>

            ))}

          </div>

        </Panel>

      </div>

      {showModal && (


        <Modal title="Add habit" onClose={() => setShowModal(false)} onSubmit={saveHabit} error={saveError} busy={saving}>

          <label className="form-field">Habit name<input autoFocus required value={habitName} onChange={(event) => setHabitName(event.target.value)} placeholder="e.g. Read 20 pages" /></label>

          <label className="form-field">Repeat<select value={frequency} onChange={(event) => setFrequency(event.target.value)}><option value="daily">Every day</option><option value="weekdays">Weekdays</option><option value="weekly">Weekly</option></select></label>

        </Modal>

      )}

    </div>

  );

}



export function CalendarScreen() {

  const [view, setView] = useState('Month');

  const [month, setMonth] = useState(new Date());

  const [showModal, setShowModal] = useState(false);

  const [editingEventId, setEditingEventId] = useState(null);

  const [eventTitle, setEventTitle] = useState('');

  const [eventDate, setEventDate] = useState(() => dateKey(new Date()));

  const [eventTime, setEventTime] = useState('09:00');

  const [events, setEvents] = useState({});

  const [calendarError, setCalendarError] = useState('');

  const [calendarLoading, setCalendarLoading] = useState(true);

  const [calendarReady, setCalendarReady] = useState(false);

  const [saveError, setSaveError] = useState('');

  const [saving, setSaving] = useState(false);

  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  const firstDay = new Date(month.getFullYear(), month.getMonth(), 1).getDay();

  const daysInMonth = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();

  const previousDays = new Date(month.getFullYear(), month.getMonth(), 0).getDate();

  const cellCount = Math.ceil((firstDay + daysInMonth) / 7) * 7;

  const cells = Array.from({ length: cellCount }, (_, i) => new Date(month.getFullYear(), month.getMonth(), i - firstDay + 1));



  useEffect(() => {

    let active = true;

    const start = new Date(month.getFullYear(), month.getMonth(), 1);

    const end = new Date(month.getFullYear(), month.getMonth() + 1, 0);

    setCalendarLoading(true);

    setCalendarError('');

    Promise.all([

      postActions.calendar.health(),

      postActions.calendar.list(`?start=${dateKey(start)}&end=${dateKey(end)}`),

    ])

      .then(([, records]) => {

        if (!active) return;

        setCalendarReady(true);

        const grouped = {};

        records.forEach((record) => {

          const key = dateKey(new Date(record.start_at));

          grouped[key] = [...(grouped[key] || []), record];

        });

        setEvents(grouped);

      })

      .catch((error) => active && setCalendarError(error.message || 'Could not load calendar events.'))

      .finally(() => active && setCalendarLoading(false));

    return () => { active = false; };

  }, [month.getFullYear(), month.getMonth()]);



  const openEventForDate = (date) => {

    setEditingEventId(null);

    setEventDate(dateKey(date));

    setEventTitle('');

    setEventTime('09:00');

    setSaveError('');

    if (date.getMonth() !== month.getMonth() || date.getFullYear() !== month.getFullYear()) {

      setMonth(new Date(date.getFullYear(), date.getMonth(), 1));

    }

    setShowModal(true);

  };



  const openExistingEvent = (record) => {

    const start = new Date(record.start_at);

    setEditingEventId(record.id);

    setEventDate(dateKey(start));

    setEventTitle(record.title);

    setEventTime(`${String(start.getHours()).padStart(2, '0')}:${String(start.getMinutes()).padStart(2, '0')}`);

    setSaveError('');

    setShowModal(true);

  };



  const saveEvent = async (event) => {

    event.preventDefault();

    if (!eventTitle.trim() || saving) return;

    setSaving(true);

    setSaveError('');

    const start = new Date(`${eventDate}T${eventTime}`);

    const end = new Date(start.getTime() + 60 * 60 * 1000);

    const payload = {

      title: eventTitle.trim(),

      start_at: start.toISOString(),

      end_at: end.toISOString(),

      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,

    };

    try {

      const saved = editingEventId

        ? await postActions.calendar.update(editingEventId, payload)

        : await postActions.calendar.create(payload);

      setEvents((items) => {

        const next = Object.fromEntries(

          Object.entries(items).map(([key, records]) => [key, records.filter((record) => record.id !== saved.id)]),

        );

        const key = dateKey(new Date(saved.start_at));

        next[key] = [...(next[key] || []), saved];

        return next;

      });

      setShowModal(false);

      setEditingEventId(null);

    } catch (error) {

      setSaveError(error.message || 'Could not save the event.');

    } finally {

      setSaving(false);

    }

  };



  const deleteEvent = async () => {

    if (!editingEventId || saving) return;

    setSaving(true);

    setSaveError('');

    try {

      await postActions.calendar.remove(editingEventId);

      setEvents((items) => Object.fromEntries(

        Object.entries(items).map(([key, records]) => [key, records.filter((record) => record.id !== editingEventId)]),

      ));

      setShowModal(false);

      setEditingEventId(null);

    } catch (error) {

      setSaveError(error.message || 'Could not delete the event.');

    } finally {

      setSaving(false);

    }

  };



  const monthName = new Intl.DateTimeFormat(undefined, { month: 'long', year: 'numeric' }).format(month);

  const monthEvents = Object.values(events).flat().sort((a, b) => new Date(a.start_at) - new Date(b.start_at));

  return (

    <div className="screen-page calendar-screen">

      <Header

        eyebrow="DAILY MANAGEMENT"

        title="Calendar & Planner"

        description="Plan your time, stay organized."

        action={<AddButton onClick={() => openEventForDate(new Date())}>Add Event</AddButton>}

      />

      <Panel className="calendar-panel">

        <div className="calendar-toolbar">

          <div className="calendar-controls">

            <button className="square-control" aria-label="Previous month" onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))}><ChevronLeft size={16} /></button>

            <button className="square-control" aria-label="Next month" onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))}><ChevronRight size={16} /></button>

            <button className="month-select">{monthName}<ChevronDown size={13} /></button>

          </div>

          <div className="view-switch">

            {['Month', 'Week', 'Day'].map((item) => (

              <button className={view === item ? 'selected' : ''} onClick={() => setView(item)} key={item}>{item}</button>

            ))}

          </div>

        </div>

        {calendarError && <StatePanel state="error" title="Calendar unavailable" description={calendarError} />}

        {calendarLoading && <p className="calendar-inline-status" role="status">Loading calendar eventsÃ¢â‚¬Â¦</p>}

        {view === 'Month' ? (

          <div className="calendar-grid" role="grid" aria-label={`${monthName} calendar`}>

            <div className="calendar-weekdays">{days.map((day) => <span key={day}>{day}</span>)}</div>

            <div className="calendar-days">

              {cells.map((day, index) => {

                const outside = day.getMonth() !== month.getMonth();

                const cellDate = day;

                const shown = day.getDate();

                return (

                  <div

                    key={index}

                    role="gridcell"

                    tabIndex={0}

                    aria-label={`${new Intl.DateTimeFormat(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }).format(cellDate)}. Click to add an event.`}

                    onClick={() => openEventForDate(cellDate)}

                    onKeyDown={(event) => {

                      if (event.key === 'Enter' || event.key === ' ') {

                        event.preventDefault();

                        openEventForDate(cellDate);

                      }

                    }}

                    className={`calendar-cell ${outside ? 'muted' : ''} ${!outside && day.getDate() === new Date().getDate() && month.getMonth() === new Date().getMonth() && month.getFullYear() === new Date().getFullYear() ? 'today' : ''}`}

                  >

                    <span>{shown}</span>

                    {(events[dateKey(cellDate)] || []).map((record, eventIndex) => (

                      <button

                        type="button"

                        className={`event-chip ${eventIndex % 2 ? 'blue-chip' : ''}`}

                        key={record.id}

                        title={`Edit ${record.title}`}

                        onClick={(event) => { event.stopPropagation(); openExistingEvent(record); }}

                      >

                        {record.title}

                      </button>

                    ))}

                  </div>

                );

              })}

            </div>

          </div>

        ) : (

          <div className="calendar-agenda">

            {calendarLoading ? <StatePanel title="Loading events" description="Syncing your calendar?" /> : monthEvents.length ? monthEvents.map((record) => (

              <button className="calendar-agenda-row calendar-agenda-event" key={record.id} onClick={() => openExistingEvent(record)}>

                <time>{new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }).format(new Date(record.start_at))}</time>

                <span className="agenda-block filled">{record.title}</span>

              </button>

            )) : <StatePanel title="No events yet" description="Select a calendar cell or Add Event to plan your time." />}

          </div>

        )}

      </Panel>

      <div className="preview-notice">

        <span className="preview-tag"><CalendarDays size={11} /> {calendarReady ? 'Connected' : 'Calendar'}</span>

        <span>{calendarLoading ? 'Connecting to calendar storageÃ¢â‚¬Â¦' : calendarReady ? 'Calendar events are saved to your account.' : calendarError}</span>

      </div>

      {showModal && (


        <Modal

          title={editingEventId ? 'Edit calendar event' : 'New calendar event'}

          onClose={() => setShowModal(false)}

          onSubmit={saveEvent}

          error={saveError}

          busy={saving}

        >

          <label className="form-field">Event name<input autoFocus required value={eventTitle} onChange={(event) => setEventTitle(event.target.value)} placeholder="e.g. Team sync" /></label>

          <div className="form-two">

            <label className="form-field">Date<input type="date" required value={eventDate} onChange={(event) => setEventDate(event.target.value)} /></label>

            <label className="form-field">Start time<input type="time" required value={eventTime} onChange={(event) => setEventTime(event.target.value)} /></label>

          </div>

          {editingEventId && <button type="button" className="danger-action" onClick={deleteEvent} disabled={saving}>Delete event</button>}

        </Modal>

      )}

    </div>

  );

}


