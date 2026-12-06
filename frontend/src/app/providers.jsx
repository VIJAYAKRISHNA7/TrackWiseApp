import { BrowserRouter } from 'react-router-dom';
import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { postActions } from '../config/postActions';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let active = true;
    postActions.profile.me()
      .then((currentUser) => active && setUser(currentUser))
      .catch(() => active && setUser(null))
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, []);

  const value = useMemo(() => ({
    user,
    loading,
    async login(payload) {
      const nextUser = await postActions.auth.login(payload);
      setUser(nextUser);
      return nextUser;
    },
    async register(payload) {
      const nextUser = await postActions.auth.register(payload);
      setUser(nextUser);
      return nextUser;
    },
    async logout() {
      await postActions.auth.logout();
      setUser(null);
    },
  }), [user, loading]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider');
  return context;
}

export function AppProviders({ children }) {
  return <BrowserRouter><AuthProvider>{children}</AuthProvider></BrowserRouter>;
}
