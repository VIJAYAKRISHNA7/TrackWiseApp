import { useEffect, useState } from 'react';
import { Check, Flag, MoreHorizontal } from 'lucide-react';
import { postActions } from '../config/postActions';
import { AddButton, Header, Modal, Panel, PreviewTag, ProgressBar } from './ScreenKit';

export function GoalsScreen() {
  const [goals, setGoals] = useState([]);
  const [loadError, setLoadError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Personal');
  const [targetDate, setTargetDate] = useState('');
  const [saveError, setSaveError] = useState('');
  const [saving, setSaving] = useState(false);
  useEffect(() => {
    let active = true;
    postActions.goals.list().then((records) => active && setGoals(records.map((goal) => ({
      ...goal, progress: 0, date: goal.target_date || 'No deadline', icon: Flag, color: 'purple',
    })))).catch((error) => active && setLoadError(error.message || 'Could not load goals.'));
    return () => { active = false; };
  }, []);
  const saveGoal = async (event) => {
    event.preventDefault();
    if (!title.trim() || saving) return;
    setSaving(true);
    setSaveError('');
    try {
      const goal = await postActions.goals.create({
        title: title.trim(),
        category,
        target_date: targetDate || null,
      });
      setGoals((items) => [...items, {
        ...goal, progress: 0, date: goal.target_date || 'No deadline', icon: Flag, color: 'purple',
      }]);
      setTitle('');
      setTargetDate('');
      setShowModal(false);
    } catch (error) {
      setSaveError(error.message || 'Could not save the goal.');
    } finally {
      setSaving(false);
    }
  };
  return (
    <div className="screen-page">
      <Header
        eyebrow="PERSONAL GROWTH"
        title="My Goals"
        description="Turn your dreams into action."
        action={
          <AddButton onClick={() => { setSaveError(''); setShowModal(true); }}>
            New Goal
          </AddButton>
        }
      />
      <div className="goal-grid">
        {loadError && <p className="form-error" role="alert">{loadError}</p>}
        {goals.map(({ title, category, progress, date, icon: Icon, color }) => (
          <Panel className="goal-card" key={title}>
            <button className="card-kebab" aria-label={`More options for ${title}`}>
              <MoreHorizontal size={17} />
            </button>
            <span className={`goal-symbol ${color}`}>
              <Icon size={18} />
            </span>
            <span className="goal-category">{category}</span>
            <h2>{title}</h2>
            <strong className={`goal-progress-number ${color}`}>{progress}%</strong>
            <ProgressBar value={progress} tone={color} />
            <div className="goal-bottom">
              <span>Due: {date}</span>
              <span>Goal progress</span>
            </div>
          </Panel>
        ))}
      </div>
      {!loadError && !goals.length && <div className="empty-summary"><Flag size={20} /><b>No goals yet</b><small>Create a goal to start tracking your progress.</small></div>}
      {showModal && (
        <Modal title="Create goal" onClose={() => setShowModal(false)} onSubmit={saveGoal} error={saveError} busy={saving}>
          <label className="form-field">Goal name<input autoFocus required value={title} onChange={(event) => setTitle(event.target.value)} placeholder="What would you like to achieve?" /></label>
          <div className="form-two">
            <label className="form-field">Category<select value={category} onChange={(event) => setCategory(event.target.value)}><option>Personal</option><option>Career</option><option>Health</option><option>Learning</option></select></label>
            <label className="form-field">Target date<input type="date" value={targetDate} onChange={(event) => setTargetDate(event.target.value)} /></label>
          </div>
        </Modal>
      )}
    </div>
  );
}
