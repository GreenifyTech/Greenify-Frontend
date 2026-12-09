import { createContext, useState, useEffect, type ReactNode } from 'react';
import { authApi } from '../api/authApi';
import type { RegisterPayload, Role, User } from '../types/api';

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  login: (credentials: { email: string; password: string }) => Promise<{ access_token: string; user: User }>;
  register: (userData: RegisterPayload) => Promise<User>;
  logout: () => void;
  setUser: (user: User | null) => void;
}

export const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initializeAuth = async () => {
      const token = localStorage.getItem('token');
      const savedUser = localStorage.getItem('user');

      if (token) {
        try {
          const cached: User | null = savedUser ? (JSON.parse(savedUser) as User) : null;

          try {
            // The account row carries the role, and an admin can change it
            // while the session is alive.
            const account = await authApi.me().catch(() => null);
            const profile = await authApi.getProfile();
            // The profile endpoint returns the profile row; the session needs the
            // account row. Build it explicitly instead of spreading two shapes.
            const merged: User = {
              id: cached?.id ?? profile.user_id,
              full_name: profile.full_name || account?.full_name || cached?.full_name || '',
              email: cached?.email ?? '',
              phone: profile.phone || cached?.phone || null,
              address: profile.address || cached?.address || null,
              role: (account?.role ?? cached?.role ?? 'customer') as Role,
              is_admin: account?.is_admin ?? cached?.is_admin ?? false,
              is_active: account?.is_active ?? cached?.is_active ?? true,
              created_at: profile.created_at ?? cached?.created_at ?? '',
              profile_image: profile.profile_image ?? cached?.profile_image ?? null,
            };
            setUser(merged);
            localStorage.setItem('user', JSON.stringify(merged));
          } catch (profileError) {
            console.warn('Profile fetch failed, using cached user data', profileError);
            if (cached) {
              setUser(cached);
            } else {
              localStorage.removeItem('token');
              localStorage.removeItem('user');
            }
          }
        } catch (error) {
          console.error('Auth initialization failed', error);
          localStorage.removeItem('token');
          localStorage.removeItem('user');
        }
      }
      setLoading(false);
    };

    initializeAuth();
  }, []);

  const login = async (credentials: { email: string; password: string }) => {
    const data = await authApi.login(credentials);
    localStorage.setItem('token', data.access_token);
    localStorage.setItem('user', JSON.stringify(data.user));
    setUser(data.user);
    return data;
  };

  const register = async (userData: RegisterPayload) => {
    const data = await authApi.register(userData);
    return data;
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    window.location.href = '/login';
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, setUser }}>
      {children}
    </AuthContext.Provider>
  );
};
