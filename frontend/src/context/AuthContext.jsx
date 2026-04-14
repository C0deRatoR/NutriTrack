/**
 * AuthContext — Mock Google Sign-In Flow
 * When Firebase is configured, replace the mock helpers with
 * firebase/auth signInWithPopup + GoogleAuthProvider.
 */

import { createContext, useContext, useState, useCallback } from 'react';

const AuthContext = createContext(null);

const MOCK_USER = {
  uid: 'mock-user-001',
  displayName: 'Elena Richardson',
  email: 'elena@example.com',
  photoURL: null,
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);

  const signIn = useCallback(async () => {
    setLoading(true);
    // Simulate network delay
    await new Promise((r) => setTimeout(r, 800));
    setUser(MOCK_USER);
    setLoading(false);
  }, []);

  const signOut = useCallback(async () => {
    setLoading(true);
    await new Promise((r) => setTimeout(r, 400));
    setUser(null);
    setLoading(false);
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

/** Hook to consume auth context */
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
