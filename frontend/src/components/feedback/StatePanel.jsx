import { AlertCircle, Inbox, LoaderCircle } from 'lucide-react';
export function StatePanel({ state = 'empty', title, description }) {
  const Icon = state === 'loading' ? LoaderCircle : state === 'error' ? AlertCircle : Inbox;
  return (
    <div className={`state-panel state-${state}`} role={state === 'error' ? 'alert' : 'status'}>
      <span className="state-icon">
        <Icon size={20} />
      </span>
      <b>
        {title ||
          (state === 'loading'
            ? 'Loading your workspace…'
            : state === 'error'
              ? 'Something needs attention'
              : 'Nothing here yet')}
      </b>
      <p>
        {description || (state === 'empty' ? 'When you add something, it will show up here.' : '')}
      </p>
    </div>
  );
}
