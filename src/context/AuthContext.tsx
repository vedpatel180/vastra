import React, { createContext, useContext, useState } from 'react';
import type { User } from '../types';

interface AuthContextValue {
  user: User | null;
  signInWithEmail: (email: string, name?: string) => void;
  signInWithPhone: (phone: string) => void;
  signInWithGoogle: () => void;
  signOut: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);
const USER_KEY = 'vastra_user';

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(() => {
    try {
      const raw = localStorage.getItem(USER_KEY);
      return raw ? (JSON.parse(raw) as User) : null;
    } catch {
      return null;
    }
  });

  const persistUser = (next: User | null) => {
    setUser(next);
    try {
      if (next) localStorage.setItem(USER_KEY, JSON.stringify(next));
      else localStorage.removeItem(USER_KEY);
    } catch {
      // Ignore
    }
  };

  // NOTE: Simulated authentication. Passwords and OTPs are NEVER saved to localStorage.
  const signInWithEmail = (email: string, name?: string) => {
    const cleanEmail = email.trim().toLowerCase();
    const derivedName =
      name?.trim() ||
      cleanEmail
        .split('@')[0]
        .replace(/[._-]+/g, ' ')
        .replace(/\b\w/g, (c) => c.toUpperCase());
    persistUser({
      id: `usr_${Date.now()}`,
      name: derivedName || 'VASTRA Member',
      email: cleanEmail,
      authProvider: 'email',
      memberSince: new Date().toLocaleDateString('en-IN', { month: 'short', year: 'numeric' }),
    });
  };

  const signInWithPhone = (phone: string) => {
    const cleanPhone = phone.replace(/\D/g, '').slice(-10);
    persistUser({
      id: `usr_${Date.now()}`,
      name: `Member ${cleanPhone.slice(-4)}`,
      phone: `+91 ${cleanPhone}`,
      authProvider: 'phone',
      memberSince: new Date().toLocaleDateString('en-IN', { month: 'short', year: 'numeric' }),
    });
  };

  const signInWithGoogle = () => {
    persistUser({
      id: 'usr_google_demo',
      name: 'Priya Deshmukh',
      email: 'priya.deshmukh@example.com',
      authProvider: 'google',
      memberSince: 'Nov 2026',
    });
  };

  const signOut = () => persistUser(null);

  return (
    <AuthContext.Provider
      value={{ user, signInWithEmail, signInWithPhone, signInWithGoogle, signOut }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
