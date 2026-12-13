import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { api } from '../services/api';

interface AuthState {
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;

  login: (password: string) => Promise<void>;
  logout: () => void;
  checkAuth: () => boolean;
}

export const useAuth = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      isAuthenticated: false,
      isLoading: false,

      login: async (password: string) => {
        set({ isLoading: true });
        try {
          const { token } = await api.login(password);
          set({ token, isAuthenticated: true, isLoading: false });
        } catch (error) {
          set({ isLoading: false });
          throw error;
        }
      },

      logout: () => {
        api.logout();
        set({ token: null, isAuthenticated: false });
      },

      checkAuth: () => {
        const token = api.getToken();
        const isAuth = !!token;
        set({ token, isAuthenticated: isAuth });
        return isAuth;
      },
    }),
    {
      name: 'kaleo-auth',
      partialize: (state) => ({ token: state.token }),
      onRehydrateStorage: () => (state) => {
        if (state?.token) {
          api.setToken(state.token);
          state.isAuthenticated = true;
        }
      },
    }
  )
);