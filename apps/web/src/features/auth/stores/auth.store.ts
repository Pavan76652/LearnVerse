import type { LoginRequest, RegisterRequest, UpdateProfileRequest, User } from '@learnverse/types';
import { create } from 'zustand';
import { getApiErrorMessage, setAccessToken } from '../../../lib/api-client';
import * as authApi from '../api/auth-api';

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isInitialized: boolean;
  error: string | null;
  initialize: () => Promise<void>;
  login: (data: LoginRequest) => Promise<void>;
  register: (data: RegisterRequest) => Promise<void>;
  logout: () => Promise<void>;
  refreshSession: () => Promise<boolean>;
  fetchUser: () => Promise<void>;
  updateProfile: (data: UpdateProfileRequest) => Promise<void>;
  clearError: () => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  isAuthenticated: false,
  isLoading: false,
  isInitialized: false,
  error: null,

  clearError: () => set({ error: null }),

  initialize: async () => {
    if (get().isInitialized) return;
    set({ isLoading: true });
    try {
      const refreshed = await get().refreshSession();
      if (refreshed) {
        await get().fetchUser();
      }
    } catch {
      setAccessToken(null);
      set({ user: null, isAuthenticated: false });
    } finally {
      set({ isLoading: false, isInitialized: true });
    }
  },

  refreshSession: async () => {
    try {
      const data = await authApi.refresh();
      setAccessToken(data.accessToken);
      set({ user: data.user, isAuthenticated: true });
      return true;
    } catch {
      setAccessToken(null);
      set({ user: null, isAuthenticated: false });
      return false;
    }
  },

  fetchUser: async () => {
    const user = await authApi.getMe();
    set({ user, isAuthenticated: true });
  },

  login: async (data) => {
    if (get().isLoading) {
      throw new Error('Sign-in already in progress. Please wait.');
    }
    set({ isLoading: true, error: null });
    try {
      const result = await authApi.login(data);
      setAccessToken(result.accessToken);
      set({ user: result.user, isAuthenticated: true, error: null });
    } catch (err) {
      set({ error: getApiErrorMessage(err) });
      throw err;
    } finally {
      set({ isLoading: false });
    }
  },

  register: async (data) => {
    if (get().isLoading) {
      throw new Error('Registration already in progress. Please wait.');
    }
    set({ isLoading: true, error: null });
    try {
      const result = await authApi.register(data);
      setAccessToken(result.accessToken);
      set({ user: result.user, isAuthenticated: true, error: null });
    } catch (err) {
      set({ error: getApiErrorMessage(err) });
      throw err;
    } finally {
      set({ isLoading: false });
    }
  },

  logout: async () => {
    set({ isLoading: true, error: null });
    try {
      await authApi.logout();
    } catch {
      // Always clear local session even if the network call fails
    } finally {
      setAccessToken(null);
      set({ user: null, isAuthenticated: false, isLoading: false });
    }
  },

  updateProfile: async (data) => {
    const user = await authApi.updateProfile(data);
    set({ user });
  },
}));
