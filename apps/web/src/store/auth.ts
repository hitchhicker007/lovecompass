import { create } from 'zustand';
import axios from 'axios';
import { User } from '@/types';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api/v1';

interface AuthState {
  user: User | null;
  accessToken: string | null;
  isInitialized: boolean;
  setAuth: (user: User, accessToken: string, refreshToken: string) => void;
  clearAuth: () => void;
  initializeAuth: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  accessToken: null,
  isInitialized: false,

  setAuth: (user, accessToken, refreshToken) => {
    localStorage.setItem('accessToken', accessToken);
    localStorage.setItem('refreshToken', refreshToken);
    localStorage.setItem('user', JSON.stringify(user));
    set({ user, accessToken, isInitialized: true });
  },

  clearAuth: () => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('user');
    set({ user: null, accessToken: null, isInitialized: true });
  },

  initializeAuth: async () => {
    const accessToken = localStorage.getItem('accessToken');
    const storedUser = localStorage.getItem('user');

    if (accessToken && storedUser) {
      try {
        // Verify token is still valid by fetching current user
        const response = await axios.get(`${API_URL}/auth/me`, {
          headers: { Authorization: `Bearer ${accessToken}` },
        });

        // Update with fresh user data
        set({ 
          user: response.data, 
          accessToken, 
          isInitialized: true 
        });
        
        // Update stored user with fresh data
        localStorage.setItem('user', JSON.stringify(response.data));
      } catch (error) {
        // Token invalid or expired, clear auth
        console.error('Failed to initialize auth:', error);
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('user');
        set({ user: null, accessToken: null, isInitialized: true });
      }
    } else {
      set({ isInitialized: true });
    }
  },
}));
