import { useState } from 'react';
import { Activity, CalendarDays, ChevronRight, Flame, Lightbulb, Target } from 'lucide-react';
import { StatePanel } from '../components/feedback/StatePanel';
import { Header, Modal, Panel, PanelTitle, Stat } from './ScreenKit';
import { postActions } from '../config/postActions';

export function SettingsScreen() {
  const [toggles, setToggles] = useState({ dark: false, email: true, daily: true, memory: false });
  const [saveNotice, setSaveNotice] = useState('');
  const [saving, setSaving] = useState(false);
  const toggle = (key) => setToggles((items) => ({ ...items, [key]: !items[key] }));
  const saveSettings = async () => {
    setSaving(true);
    setSaveNotice('');
    try {
      await postActions.profile.preferences({
        dark_mode: toggles.dark,
        email_notifications: toggles.email,
        daily_reminders: toggles.daily,
        memory_enabled: toggles.memory,
      });
      setSaveNotice('Settings saved.');
    } catch (error) {
      setSaveNotice(error.message || 'Settings could not be saved.');
    } finally {
      setSaving(false);
    }
  };
  return (
    <div className="screen-page">
      <Header eyebrow="PREFERENCES" title="Settings" description="Customize your experience." />
      <div className="settings-grid">
        <Panel>
          <PanelTitle title="Account Settings" />
          <button className="settings-row">
            <span>
              <b>Change Password</b>
              <small>Update your sign-in credentials</small>
            </span>
            <ChevronRight size={15} />
          </button>
          <button className="settings-row">
            <span>
              <b>Manage Account</b>
              <small>Profile, timezone and locale</small>
            </span>
            <ChevronRight size={15} />
          </button>
          <button className="settings-row">
            <span>
              <b>Export Data</b>
              <small>Download a copy of your information</small>
            </span>
            <ChevronRight size={15} />
          </button>
        </Panel>
        <Panel>
          <PanelTitle title="Preferences" />
          {[
            ['dark', 'Dark Mode'],
            ['email', 'Email Notifications'],
            ['daily', 'Daily Reminders'],
          ].map(([key, label]) => (
            <div className="settings-row" key={key}>
              <span>
                <b>{label}</b>
                <small>
                  {key === 'dark'
                    ? 'Choose a comfortable appearance'
                    : 'Choose which updates you receive'}
                </small>
              </span>
              <button
                className={`toggle ${toggles[key] ? 'on' : ''}`}
                aria-label={`Toggle ${label}`}
                onClick={() => toggle(key)}
              >
                <i />
              </button>
            </div>
          ))}
        </Panel>
        <Panel>
          <PanelTitle title="AI Settings" />
          <label className="form-field">
            Model
            <select defaultValue="Not connected">
              <option>Not connected</option>
              <option disabled>Configure provider</option>
            </select>
          </label>
          <div className="settings-row">
            <span>
              <b>Personal Memory</b>
              <small>Allow user-controlled saved context</small>
            </span>
            <button
              className={`toggle ${toggles.memory ? 'on' : ''}`}
              aria-label="Toggle personal memory"
              onClick={() => toggle('memory')}
            >
              <i />
            </button>
          </div>
          <div className="privacy-note">
            <Lightbulb size={14} /> Memory settings take effect after the storage and retention
            policy is configured.
          </div>
        </Panel>
        <Panel>
          <PanelTitle title="Privacy & Data" />
          <button className="settings-row">
            <span>
              <b>Manage memories</b>
              <small>View and remove saved details</small>
            </span>
            <ChevronRight size={15} />
          </button>
          <button className="settings-row danger-row">
            <span>
              <b>Request account deletion</b>
              <small>Review what will be deleted</small>
            </span>
            <ChevronRight size={15} />
          </button>
        </Panel>
      </div>
      <div className="settings-save-row">
        {saveNotice && <span role="status">{saveNotice}</span>}
        <button className="primary-button" onClick={saveSettings} disabled={saving}>
          {saving ? 'Saving…' : 'Save Settings'}
        </button>
      </div>
    </div>
  );
}

export function ProfileScreen() {
  const [tab, setTab] = useState('Overview');
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState('Personal workspace');
  const [timezone, setTimezone] = useState(Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC');
  const [saveError, setSaveError] = useState('');
  const [saving, setSaving] = useState(false);
  const saveProfile = async (event) => {
    event.preventDefault();
    setSaving(true);
    setSaveError('');
    try {
      await postActions.profile.update({ name, timezone });
      setEditing(false);
    } catch (error) {
      setSaveError(error.message || 'Profile changes could not be saved.');
    } finally {
      setSaving(false);
    }
  };
  return (
    <div className="screen-page">
      <Header
        eyebrow="PREFERENCES"
        title="My Profile"
        description="Manage your personal information."
      />
      <div className="profile-layout">
        <Panel className="profile-identity">
          <div className="profile-user-row">
            <span className="large-profile-avatar">P</span>
            <span>
              <b>{name}</b>
              <small>Sign in to load your profile details</small>
            </span>
            <button
              className="secondary-button"
              onClick={() => { setSaveError(''); setEditing(true); }}
            >
              Edit Profile
            </button>
          </div>
          <div className="profile-tabs">
            {['Overview', 'Preferences', 'Activity'].map((item) => (
              <button
                className={tab === item ? 'selected' : ''}
                key={item}
                onClick={() => setTab(item)}
              >
                {item}
              </button>
            ))}
          </div>
          <div className="profile-empty">
            <StatePanel
              title={`${tab} details will appear here`}
              description="Your profile and activity data load after authentication and storage are configured."
            />
          </div>
        </Panel>
        <Panel className="profile-quick-stats">
          <PanelTitle title="Quick Stats" />
          <Stat icon={Flame} label="Day Streak" value="—" foot="No records yet" tone="orange" />
          <Stat icon={Target} label="Goals" value="—" foot="No records yet" tone="blue" />
          <Stat
            icon={CalendarDays}
            label="Tasks Done"
            value="—"
            foot="No records yet"
            tone="purple"
          />
        </Panel>
      </div>
      {editing && (
        <Modal title="Edit profile" onClose={() => setEditing(false)} onSubmit={saveProfile} error={saveError} busy={saving}>
          <label className="form-field">Display name<input autoFocus required value={name} onChange={(event) => setName(event.target.value)} /></label>
          <label className="form-field">Timezone<input required value={timezone} onChange={(event) => setTimezone(event.target.value)} /></label>
        </Modal>
      )}
    </div>
  );
}
