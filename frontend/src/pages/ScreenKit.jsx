import { ChevronDown, Flag, Heart, Plus, Sparkles, Target, X } from 'lucide-react';
import { PageHeader } from '../components/common/PageHeader';
import { StatePanel } from '../components/feedback/StatePanel';

export const initialTasks = [
  {
    id: 1,
    title: 'Complete Python course',
    priority: 'High',
    due: 'Today',
    status: 'In Progress',
    done: false,
  },
  {
    id: 2,
    title: 'Review project proposal',
    priority: 'Medium',
    due: 'Today',
    status: 'Not Started',
    done: false,
  },
  {
    id: 3,
    title: 'Buy groceries',
    priority: 'Low',
    due: 'Tomorrow',
    status: 'Not Started',
    done: false,
  },
  {
    id: 4,
    title: 'Exercise for 30 min',
    priority: 'Medium',
    due: 'Tomorrow',
    status: 'Not Started',
    done: false,
  },
];
export const initialGoals = [
  {
    title: 'Learn Python',
    category: 'Career',
    progress: 70,
    date: 'May 30',
    icon: Flag,
    color: 'gold',
  },
  {
    title: 'Get Healthy',
    category: 'Wellness',
    progress: 40,
    date: 'June 15',
    icon: Heart,
    color: 'coral',
  },
  {
    title: 'Grow Career',
    category: 'Personal',
    progress: 20,
    date: 'Dec 31',
    icon: Target,
    color: 'blue',
  },
];
export const initialHabits = [
  { title: 'Read 20 pages', frequency: 'Daily', progress: 100, tone: 'sky' },
  { title: 'Exercise', frequency: 'Daily', progress: 75, tone: 'violet' },
  { title: 'Drink Water', frequency: 'Daily', progress: 100, tone: 'mint' },
];

export function dateLabel(date = new Date()) {
  return new Intl.DateTimeFormat(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
}
export function dateLong(date = new Date()) {
  return new Intl.DateTimeFormat(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  }).format(date);
}
export function Header({ eyebrow, title, description, action }) {
  return <PageHeader eyebrow={eyebrow} title={title} description={description} action={action} />;
}
export function AddButton({ children = 'Add', onClick }) {
  return (
    <button className="primary-button" onClick={onClick}>
      <Plus size={15} />
      {children}
      <ChevronDown size={14} />
    </button>
  );
}
export function Panel({ className = '', children }) {
  return <section className={`screen-panel ${className}`}>{children}</section>;
}
export function PanelTitle({ title, action, sub }) {
  return (
    <div className="panel-title">
      <div>
        <h2>{title}</h2>
        {sub && <p>{sub}</p>}
      </div>
      {action}
    </div>
  );
}
export function Stat({ icon: Icon, label, value, foot, tone = 'purple' }) {
  return (
    <div className="summary-stat">
      <span className={`summary-stat-icon ${tone}`}>
        <Icon size={17} />
      </span>
      <span className="summary-stat-text">
        <small>{label}</small>
        <b>{value}</b>
        <em>{foot}</em>
      </span>
    </div>
  );
}
export function ProgressBar({ value, tone = 'purple' }) {
  return (
    <div className={`progress-track ${tone}`}>
      <span style={{ width: `${value}%` }} />
    </div>
  );
}
export function PreviewTag() {
  return (
    <span className="preview-tag">
      <Sparkles size={11} /> Preview
    </span>
  );
}
export function Modal({
  title,
  onClose,
  children,
  onSubmit,
  submitLabel = 'Save',
  error,
  busy = false,
}) {
  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onClick={onClose}
      onKeyDown={(event) => {
        if (event.key === 'Escape') onClose();
      }}
    >
      <form
        className="modal-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        onSubmit={onSubmit}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="modal-heading">
          <h2 id="modal-title">{title}</h2>
          <button type="button" className="icon-button" aria-label="Close dialog" onClick={onClose}>
            <X size={18} />
          </button>
        </div>
        <div className="modal-content">{children}</div>
        {error && <p className="form-error" role="alert">{error}</p>}
        <div className="modal-actions">
          <button type="button" className="secondary-button" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="primary-button" disabled={busy}>
            {busy ? 'Saving…' : submitLabel}
          </button>
        </div>
      </form>
    </div>
  );
}
