"use client";

import { useState, useEffect, useCallback } from "react";
import * as api from "@/lib/api";

interface AuthState {
  user: api.UserInfo | null;
  isLoading: boolean;
  isAuthenticated: boolean;
}

export function useAuth() {
  const [state, setState] = useState<AuthState>({
    user: null,
    isLoading: true,
    isAuthenticated: false,
  });

  // Load user on mount
  useEffect(() => {
    if (api.isAuthenticated()) {
      api
        .getCurrentUser()
        .then((user) => {
          setState({
            user,
            isLoading: false,
            isAuthenticated: true,
          });
        })
        .catch(() => {
          api.clearTokens();
          setState({
            user: null,
            isLoading: false,
            isAuthenticated: false,
          });
        });
    } else {
      setState({
        user: null,
        isLoading: false,
        isAuthenticated: false,
      });
    }
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    setState((s) => ({ ...s, isLoading: true }));
    try {
      await api.login({ email, password });
      const user = await api.getCurrentUser();
      setState({
        user,
        isLoading: false,
        isAuthenticated: true,
      });
      return { success: true };
    } catch (error) {
      setState((s) => ({ ...s, isLoading: false }));
      return {
        success: false,
        error: error instanceof Error ? error.message : "Login failed",
      };
    }
  }, []);

  const register = useCallback(async (data: api.RegisterRequest) => {
    setState((s) => ({ ...s, isLoading: true }));
    try {
      await api.register(data);
      const user = await api.getCurrentUser();
      setState({
        user,
        isLoading: false,
        isAuthenticated: true,
      });
      return { success: true };
    } catch (error) {
      setState((s) => ({ ...s, isLoading: false }));
      return {
        success: false,
        error: error instanceof Error ? error.message : "Registration failed",
      };
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      await api.logout();
    } catch (error) {
      console.log("로그아웃 API 호출 중 에러 발생");
    } finally {
      api.clearTokens();
      setState({
        user: null,
        isLoading: false,
        isAuthenticated: false,
      });
    }
  }, []);

  const refreshUser = useCallback(async () => {
    if (api.isAuthenticated()) {
      try {
        const user = await api.getCurrentUser();
        setState((s) => ({ ...s, user }));
      } catch {
        // Ignore errors
      }
    }
  }, []);

  return {
    ...state,
    login,
    register,
    logout,
    refreshUser,
  };
}
