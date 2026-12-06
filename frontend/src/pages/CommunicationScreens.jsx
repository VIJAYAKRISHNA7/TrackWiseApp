import { useEffect, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { StatePanel } from '../components/feedback/StatePanel';
import { Header, Panel } from './ScreenKit';
import { postActions } from '../config/postActions';

export function NotificationsScreen() {
  const [tab, setTab] = useState('All');
  const [notifications, setNotifications] = useState([]);
  const [loadError, setLoadError] = useState('');
  useEffect(() => {
    let active = true;
    postActions.notifications.list().then((records) => active && setNotifications(records))
      .catch((error) => active && setLoadError(error.message || 'Could not load notifications.'));
    return () => { active = false; };
  }, []);
  const visible = notifications.filter((item) => tab !== 'Unread' || !item.read_at);
  const markAllRead = async () => {
    try {
      const updated = await Promise.all(notifications.filter((item) => !item.read_at).map((item) => postActions.notifications.markRead(item.id)));
      setNotifications((items) => items.map((item) => updated.find((notice) => notice.id === item.id) || item));
    } catch (error) { setLoadError(error.message || 'Could not mark notifications read.'); }
  };
  const markRead = async (item) => {
    if (item.read_at) return;
    try {
      const updated = await postActions.notifications.markRead(item.id);
      setNotifications((items) => items.map((notice) => notice.id === item.id ? updated : notice));
    } catch (error) { setLoadError(error.message || 'Could not update notification.'); }
  };
  return (
    <div className="screen-page">
      <Header
        eyebrow="COMMUNICATION"
        title="Notifications"
        description="Stay updated with important updates."
        action={<button className="text-action" onClick={markAllRead} disabled={!notifications.some((item) => !item.read_at)}>Mark All Read</button>}
      />
      <Panel className="notification-panel">
        <div className="list-toolbar">
          <div className="filter-tabs">
            {['All', 'Unread', 'Alerts'].map((item) => (
              <button className={tab === item ? 'selected' : ''} onClick={() => setTab(item)} key={item}>
                {item} <span>{item === 'All' ? notifications.length : item === 'Unread' ? notifications.filter((n) => !n.read_at).length : ''}</span>
              </button>
            ))}
          </div>
          <button className="select-control">Newest first <ChevronDown size={12} /></button>
        </div>
        {loadError && <StatePanel state="error" title="Could not load notifications" description={loadError} />}
        {!loadError && visible.length === 0 && <StatePanel title="You’re all caught up" description="Notifications about your tasks, goals, and assistant actions will appear here." />}
        {visible.map((item) => (
          <button className="notification-row" key={item.id} onClick={() => markRead(item)}>
            <span><b>{item.title}</b><small>{item.body}</small></span>
            <time>{new Date(item.created_at).toLocaleString()}</time>
          </button>
        ))}
      </Panel>
    </div>
  );
}
