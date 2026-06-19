import { create } from 'zustand';

interface AuthState {
  token: string | null;
  user: any | null;
  role: 'citizen' | 'institution' | 'admin' | null;
  login: (token: string, user: any, role: 'citizen' | 'institution' | 'admin') => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  token: localStorage.getItem('token') || null,
  user: JSON.parse(localStorage.getItem('user') || 'null'),
  role: (localStorage.getItem('role') as 'citizen' | 'institution' | 'admin') || null,
  login: (token, user, role) => {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
    localStorage.setItem('role', role);
    set({ token, user, role });
  },
  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('role');
    set({ token: null, user: null, role: null });
  },
}));
