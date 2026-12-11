import { createContext, useCallback, useContext, useEffect, useState } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sessionError, setSessionError] = useState('');

  const refreshSession = useCallback(async () => {
    setLoading(true);
    setSessionError('');
    try {
      const res = await fetch('/api/auth/me', { credentials: 'same-origin' });
      if (!res.ok) throw new Error(`Session request failed with status ${res.status}`);
      const data = await res.json();
      if (data.ok !== true) throw new Error('Session response was not successful');
      setUser(data.user || null);
    } catch (error) {
      setUser(null);
      setSessionError('No se pudo verificar la sesión. Comprueba la conexión e inténtalo de nuevo.');
      console.error('[FLUX Session]', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshSession();
  }, [refreshSession]);

  const setAuthenticatedUser = useCallback((nextUser) => {
    setUser(nextUser);
    setSessionError('');
  }, []);

  const logout = useCallback(async () => {
    setSessionError('');
    try {
      const res = await fetch('/api/auth/logout', {
        method: 'POST',
        credentials: 'same-origin',
      });
      if (!res.ok) throw new Error(`Logout request failed with status ${res.status}`);
      setUser(null);
      return true;
    } catch (error) {
      setSessionError('No se pudo cerrar la sesión. Inténtalo de nuevo.');
      console.error('[FLUX Logout]', error);
      return false;
    }
  }, []);

  return (
    <AuthContext.Provider value={{
      user,
      loading,
      sessionError,
      setUser: setAuthenticatedUser,
      refreshSession,
      logout,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth debe usarse dentro de AuthProvider.');
  }
  return ctx;
}
