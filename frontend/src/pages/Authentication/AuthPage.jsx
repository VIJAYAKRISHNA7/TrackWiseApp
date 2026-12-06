import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles } from 'lucide-react';
import { useAuth } from '../../app/providers';
import { APP_NAME, ROUTES } from '../../config/constants';

export function AuthPage() {
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      if (mode === 'register') await register({ name, email, password });
      else await login({ email, password });
      navigate(ROUTES.dashboard, { replace: true });
    } catch (requestError) {
      setError(requestError.message || 'Could not sign in.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="auth-page">
      <section className="auth-card">
        <div className="auth-brand">
          <span className="brand-mark"><Sparkles size={18} /></span>
          {APP_NAME}<span className="brand-dot">.</span>
        </div>
        <span className="eyebrow">WELCOME TO YOUR WORKSPACE</span>
        <h1>{mode === 'register' ? 'Create your account.' : 'Make room for what matters.'}</h1>
        <p>Sign in to keep your tasks, plans, and calendar safely in sync.</p>
        <form onSubmit={submit} className="auth-form">
          {mode === 'register' && (
            <label>
              Your name
              <input required value={name} onChange={(event) => setName(event.target.value)} autoComplete="name" />
            </label>
          )}
          <label>
            Email address
            <input type="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" autoComplete="email" />
          </label>
          <label>
            Password
            <input type="password" required minLength={mode === 'register' ? 12 : 1} value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Your password" autoComplete={mode === 'register' ? 'new-password' : 'current-password'} />
          </label>
          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="primary-button" disabled={busy}>
            {busy ? 'Please wait…' : mode === 'register' ? 'Create account' : 'Continue'}
          </button>
        </form>
        <small className="auth-note">
          {mode === 'register' ? 'Already have an account?' : 'New to Personal AI?'}{' '}
          <button type="button" onClick={() => { setError(''); setMode(mode === 'register' ? 'login' : 'register'); }}>
            {mode === 'register' ? 'Sign in' : 'Create account'}
          </button>
        </small>
      </section>
    </main>
  );
}
