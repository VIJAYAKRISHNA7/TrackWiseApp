import { useEffect, useState } from 'react';
import {
  Activity,
  ArrowDownToLine,
  BadgeCheck,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  CircleHelp,
  Flame,
  Lightbulb,
  ListChecks,
  MoreHorizontal,
  Target,
  Timer,
  Sparkles,
  ThumbsDown,
  ThumbsUp,
  TrendingUp,
  WandSparkles,
  X,
} from 'lucide-react';
import { StatePanel } from '../components/feedback/StatePanel';
import { Header, Panel, PanelTitle, PreviewTag } from './ScreenKit';
import { postActions } from '../config/postActions';

function Sparkline({ color = 'purple' }) {
  return (
    <svg
      className={`sparkline ${color}`}
      viewBox="0 0 200 55"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`spark-fill-${color}`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="currentColor" stopOpacity="0.28" />
          <stop offset="100%" stopColor="currentColor" stopOpacity="0.015" />
        </linearGradient>
      </defs>
      <line x1="0" y1="14" x2="200" y2="14" />
      <line x1="0" y1="30" x2="200" y2="30" />
      <line x1="0" y1="46" x2="200" y2="46" />
      <path d="M0 45 C15 42 20 22 34 31 S51 45 63 28 S83 37 96 21 S115 25 128 20 S150 33 164 14 S184 20 200 6" />
      <path
        className="sparkline-fill"
        d="M0 45 C15 42 20 22 34 31 S51 45 63 28 S83 37 96 21 S115 25 128 20 S150 33 164 14 S184 20 200 6 L200 55 L0 55Z"
      />
    </svg>
  );
}

function DonutProgress({ value, tone, label }) {
  return <div className={`progress-donut ${tone}`} style={{ '--progress-value': `${value}%` }}><div><strong>{value}%</strong><small>{label}</small></div></div>;
}

function TrendChart({ data = [], tasks = [], range }) {
  const values = data.length ? data : Array.from({ length: range === '7D' ? 7 : 12 }, () => 0);
  const taskValues = tasks.length ? tasks : values.map(() => 0);
  const width=700,height=150,max=Math.max(...values,1),taskMax=Math.max(...taskValues,1);
  const points=values.map((v,i)=>`${i/Math.max(values.length-1,1)*width},${height-12-v/max*(height-32)}`).join(' ');
  const taskPoints=taskValues.map((v,i)=>`${i/Math.max(taskValues.length-1,1)*width},${height-12-v/taskMax*(height-32)}`).join(' ');
  return <svg className="progress-trend-chart" viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" role="img" aria-label="Activity trend chart"><defs><linearGradient id="trend-area" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#8055ed" stopOpacity=".32"/><stop offset="1" stopColor="#8055ed" stopOpacity="0"/></linearGradient><linearGradient id="trend-area-teal" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#2ab8ad" stopOpacity=".24"/><stop offset="1" stopColor="#2ab8ad" stopOpacity="0"/></linearGradient></defs>{[30,65,100,135].map(y=><line key={y} x1="0" x2={width} y1={y} y2={y} className="trend-gridline"/>)}<polyline points={`0,${height} ${points} ${width},${height}`} fill="url(#trend-area)" stroke="none"/><polyline points={`0,${height} ${taskPoints} ${width},${height}`} fill="url(#trend-area-teal)" stroke="none"/><polyline points={taskPoints} fill="none" stroke="#29aa9f" strokeWidth="2.5" strokeLinecap="round"/><polyline points={points} fill="none" stroke="#8152e8" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>{values.map((v,i)=><circle key={`${i}-${v}`} cx={i/Math.max(values.length-1,1)*width} cy={height-12-v/max*(height-32)} r="3.5" fill="#fff" stroke="#8152e8" strokeWidth="2"/>)}</svg>;
}

export function ProgressScreen() {
  const [range,setRange]=useState('30D');const [data,setData]=useState(null);const [error,setError]=useState('');const [loading,setLoading]=useState(true);
  const rangeDays={'7D':7,'30D':30,'3M':90,'1Y':365}[range];
  useEffect(()=>{let active=true;setLoading(true);setError('');postActions.progress.summary(rangeDays).then(result=>active&&setData(result)).catch(reason=>active&&setError(reason.message||'Could not load progress data.')).finally(()=>active&&setLoading(false));return()=>{active=false}},[rangeDays]);
  const taskPct=data?.task_completion_percent??0,habitPct=data?.habit_consistency_percent??0,goalPct=data?.goal_progress_percent??0;
  const heatmap=data?.habit_heatmap||[],maxHeat=Math.max(...heatmap.map(x=>x.count),1),completed=data?.tasks_completed??0,total=data?.tasks_total??0;
  return <div className="screen-page progress-screen">
    <Header eyebrow="PERSONAL GROWTH" title="Progress Tracking" description="Your productivity, habits, and goals at a glance." action={<div className="range-switch" aria-label="Progress time range">{['7D','30D','3M','1Y'].map(item=><button className={range===item?'selected':''} key={item} onClick={()=>setRange(item)}>{item}</button>)}</div>}/>
    {error&&<div className="progress-error" role="alert"><CircleHelp size={16}/><span>{error}</span><button onClick={()=>setRange(current=>current)}>Retry</button></div>}
    <div className="progress-overview-grid">
      <Panel className="progress-metric-card task-progress-card"><div className="progress-card-heading"><span><ListChecks size={16}/><b>Task Completion</b></span><span className="metric-period">{range} overview</span></div><div className="task-progress-content"><DonutProgress value={taskPct} tone="violet" label="complete"/><div className="task-progress-details"><div className="task-count-line"><span>Completed tasks</span><b>{completed}<small> / {total}</small></b></div><div className="metric-bar"><i style={{width:`${taskPct}%`}}/></div><div className="task-count-line"><span>Still in progress</span><b>{Math.max(total-completed,0)}</b></div><div className="metric-bar muted"><i style={{width:`${total?100-taskPct:0}%`}}/></div><div className="metric-footnote"><BadgeCheck size={13}/>Based on your saved tasks</div></div></div></Panel>
      <Panel className="progress-metric-card habit-progress-card"><div className="progress-card-heading"><span><Flame size={16}/><b>Habit Consistency</b></span><span className="metric-badge"><i/> {habitPct}%</span></div><div className="habit-overview-content"><div className="habit-mini-grid" aria-label="Habit completion heat map preview">{heatmap.slice(-28).map(item=><span key={item.date} title={`${item.date}: ${item.count} check-ins`} className={`heat-cell heat-${item.count?Math.min(4,Math.ceil(item.count/maxHeat*4)):0}`}/>)}</div><div className="streak-orbit"><DonutProgress value={Math.min(100,Math.round((data?.current_streak_days??0)/14*100))} tone="teal" label="day streak"/><b>{data?.current_streak_days??0}<small>days</small></b></div></div><div className="habit-card-foot"><span>{data?.habits_total??0} active habits</span><span>{data?.habits_completed??0} checked in today</span></div></Panel>
      <Panel className="progress-metric-card goal-progress-card"><div className="progress-card-heading"><span><Target size={16}/><b>Goal Progress</b></span><span className="metric-period">{data?.goals_completed??0}/{data?.goals_total??0} complete</span></div><div className="goal-progress-content"><DonutProgress value={goalPct} tone="blue" label="achieved"/><div className="goal-progress-details"><div className="goal-progress-summary"><b>{data?.goals_total??0}</b><span>active goals</span></div><div className="metric-bar blue"><i style={{width:`${goalPct}%`}}/></div><p>{data?.goals_completed??0} goals completed</p><div className="metric-footnote"><Target size={13}/>Progress from completed goals</div></div></div></Panel>
    </div>
    <div className="progress-support-grid">
      <Panel className="heatmap-panel"><div className="progress-card-heading"><span><Activity size={16}/><b>Habit Activity</b></span><span className="heatmap-caption">Daily check-ins · {range}</span></div><div className="heatmap-scroll"><div className="heatmap-calendar" style={{'--heat-columns':Math.ceil(heatmap.length/7)}}>{heatmap.map(item=><span key={item.date} className={`heat-cell heat-${item.count?Math.min(4,Math.ceil(item.count/maxHeat*4)):0}`} title={`${item.date}: ${item.count} completed habit${item.count===1?'':'s'}`} aria-label={`${item.date}: ${item.count} completed habits`}/>)}</div></div><div className="heatmap-legend"><span>Less</span>{[0,1,2,3,4].map(level=><i key={level} className={`heat-cell heat-${level}`}/>)}<span>More</span><small>{data?.habits_total??0} habits tracked</small></div></Panel>
      <Panel className="deadlines-panel"><div className="progress-card-heading"><span><Timer size={16}/><b>Upcoming Deadlines</b></span><span className="metric-period">Next up</span></div>{data?.upcoming_deadlines?.length?<div className="deadline-list">{data.upcoming_deadlines.slice(0,4).map((item,index)=><div className="deadline-row" key={`${item.type}-${item.title}-${item.date}`}><span className={`deadline-dot deadline-${index%3}`}/><span><b>{item.title}</b><small>{item.type} · {new Date(`${item.date}T00:00:00`).toLocaleDateString(undefined,{month:'short',day:'numeric'})}</small></span><span className={`deadline-priority ${item.priority}`}>{item.priority}</span><ChevronRight size={14}/></div>)}</div>:<StatePanel title="No upcoming deadlines" description="Tasks and goals with due dates will appear here."/>}</Panel>
      <Panel className="recent-activity-panel"><div className="progress-card-heading"><span><Activity size={16}/><b>Recent Activity</b></span><button className="icon-button" aria-label="More activity"><MoreHorizontal size={17}/></button></div>{data?.recent_activity?.length?<div className="recent-activity-list">{data.recent_activity.slice(0,4).map(item=><div className="recent-activity-row" key={`${item.title}-${item.date}`}><span className="activity-check"><CheckCircle2 size={14}/></span><span><b>{item.title}</b><small>{item.type} · {new Date(item.date).toLocaleDateString(undefined,{month:'short',day:'numeric'})}</small></span></div>)}</div>:<div className="activity-insight"><Sparkles size={16}/><span>Complete a task or habit to see your latest activity here.</span></div>}<div className="quick-insight"><Lightbulb size={15}/><span>{habitPct>=70?`Great rhythm: ${habitPct}% habit consistency this period.`:'Small, steady check-ins build a stronger routine.'}</span></div></Panel>
    </div>
    <div className="progress-bottom-grid"><Panel className="wide-chart progress-activity-panel"><PanelTitle title="Activity over time" sub={`Tasks completed and habit check-ins · ${range}`}/><div className="trend-legend"><span><i className="legend-violet"/>Habits</span><span><i className="legend-teal"/>Tasks</span></div><TrendChart data={data?.activity_points} tasks={data?.daily_task_completions} range={range}/><div className="progress-chart-axis"><span>{heatmap[0]?.date||'Start'}</span><span>{heatmap[Math.floor(heatmap.length/2)]?.date||''}</span><span>{heatmap.at(-1)?.date||'Today'}</span></div></Panel><Panel className="time-metrics-panel"><div className="progress-card-heading"><span><Timer size={16}/><b>Progress Snapshot</b></span></div><div className="snapshot-row"><span>Tasks completed</span><b>{completed} <small>of {total}</small></b></div><div className="snapshot-row"><span>Habit consistency</span><b>{habitPct}%</b></div><div className="snapshot-row"><span>Active streak</span><b>{data?.current_streak_days??0} days</b></div><div className="snapshot-row"><span>Goal completion</span><b>{goalPct}%</b></div><div className="metric-footnote"><Lightbulb size={13}/>Only saved records are included.</div></Panel></div>

  </div>;
}
export function PlanningScreen() {
  const [approved, setApproved] = useState(false);
  const [proposal, setProposal] = useState(null);
  const [date, setDate] = useState('Tomorrow');
  const [priorities, setPriorities] = useState('');
  const [availableTime, setAvailableTime] = useState('');
  const [planError, setPlanError] = useState('');
  const [planning, setPlanning] = useState(false);
  const createPlan = async () => {
    if (planning) return;
    setPlanning(true);
    setPlanError('');
    try {
      setProposal(await postActions.planner.propose({ date, priorities, available_time: availableTime }));
      setApproved(false);
    }
    catch (error) { setPlanError(error.message || 'The plan could not be created.'); }
    finally { setPlanning(false); }
  };
  return (
    <div className="screen-page">
      <Header
        eyebrow="INTELLIGENCE"
        title="AI Planning"
        description="Let Milo organize your day."
      />
      <div className="planning-grid">
        <Panel className="plan-request">
          <PanelTitle title="Plan Your Day" sub="Tell Milo what matters and when you have time." />
          <label className="form-field">
            Planning date
            <select value={date} onChange={(event) => setDate(event.target.value)}>
              <option>Tomorrow</option>
              <option>Today</option>
              <option>Next Monday</option>
            </select>
          </label>
          <label className="form-field">
            Your priorities
            <textarea rows="5" value={priorities} onChange={(event) => setPriorities(event.target.value)} placeholder="Add priorities, availability, or let AI decideâ€¦" />
          </label>
          <label className="form-field">
            Available time
            <input value={availableTime} onChange={(event) => setAvailableTime(event.target.value)} placeholder="e.g. 9 AM â€“ 5 PM" />
          </label>
          <button
            className="primary-button full-button"
            onClick={createPlan}
            disabled={planning}
          >
            <Sparkles size={15} />
            {planning ? 'Creating?' : 'Create a plan'}
          </button>
          {planError && <p className="form-error" role="alert">{planError}</p>}
        </Panel>
        <Panel className="proposed-plan">
          <PanelTitle title="Proposed Schedule" sub="Review before anything is added." />
          <div className="proposal-placeholder">
            <WandSparkles size={26} />
            <b>{proposal ? 'Review your proposed plan' : 'Your plan will appear here'}</b>
            <p>
              {proposal?.proposal || 'Milo will consider your priorities, calendar, and available time. You can review and adjust the proposal before approval.'}
            </p>
            <span className="approval-note">
              <CheckCircle2 size={14} /> Nothing is added without your approval.
            </span>
          </div>
          <div className="proposal-actions">
            <button className="secondary-button" onClick={() => setProposal(null)}>
              Revise
            </button>
            <button className="primary-button" onClick={async () => {
              if (!proposal || approved) return;
              try { await postActions.planner.approve(proposal.id, true); setApproved(true); }
              catch (error) { setPlanError(error.message || 'Could not approve this plan.'); }
            }} disabled={!proposal || approved}>
              {approved ? 'Approved' : 'Approve Plan'}
            </button>
          </div>
        </Panel>
      </div>
      <div className="preview-notice">
        <PreviewTag />
        <span>{proposal ? 'Proposal saved. Review it before applying any calendar changes.' : 'Your plan is generated by the configured AI provider and saved for review.'}</span>
      </div>
    </div>
  );
}

export function InsightsScreen() {
  const [insights, setInsights] = useState([]);
  const [loadError, setLoadError] = useState('');
  useEffect(() => {
    let active = true;
    postActions.insights.list().then((records) => active && setInsights(records.map((insight) => ({
      ...insight,
      icon: insight.category === 'habit' ? Flame : insight.category === 'recommendation' ? Lightbulb : TrendingUp,
      label: insight.category,
      tone: insight.category === 'habit' ? 'orange' : insight.category === 'recommendation' ? 'gold' : 'blue',
    })))).catch((error) => active && setLoadError(error.message || 'Could not load insights.'));
    return () => { active = false; };
  }, []);
  return (
    <div className="screen-page">
      <Header
        eyebrow="INTELLIGENCE"
        title="AI Insights"
        description="Personalized insights for a better you."
      />
      <div className="insight-grid">
        {loadError && <p className="form-error" role="alert">{loadError}</p>}
        {insights.map(({ id, icon: Icon, label, title, body, tone, source_data: sourceData }) => (
            <Panel className="insight-card" key={id}>
              <div className="insight-head">
                <span className={`insight-icon ${tone}`}>
                  <Icon size={17} />
                </span>
                <b>{label}</b>
                <button
                  className="icon-button"
                  aria-label="Dismiss insight"
                  onClick={async () => {
                    try { await postActions.insights.dismiss(id); setInsights((items) => items.filter((item) => item.id !== id)); }
                    catch (error) { setLoadError(error.message || 'Could not dismiss insight.'); }
                  }}
                >
                  <X size={15} />
                </button>
              </div>
              <h2>{title}</h2>
              <p>{body}</p>
              <div className="insight-source">
                <CheckCircle2 size={13} /> {sourceData ? JSON.stringify(sourceData) : 'Based on your saved activity'}
              </div>
              <div className="insight-actions">
                <button>
                  <ThumbsUp size={14} /> Helpful
                </button>
                <button>
                  <ThumbsDown size={14} /> Not for me
                </button>
              </div>
            </Panel>
          ))}
      </div>
      {!loadError && !insights.length && <StatePanel title="No insights yet" description="Insights appear when they are generated for your saved activity." />}
    </div>
  );
}
