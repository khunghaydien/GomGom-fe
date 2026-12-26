"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import { setUnauthorizedHandler } from "@/lib/api";
import {
  clearAccessToken,
  getAccessToken,
  getServerAccessToken,
  setAccessToken,
  subscribeAccessToken,
} from "@/lib/auth-storage";
import { queryKeys } from "@/lib/query-keys";
import { authApi, employeesApi } from "@/lib/resources";
import type { Employee, PublicUser } from "@/lib/types";

type SignUpInput = {
  name: string;
  email: string;
  password: string;
  employeeCode?: string;
};

type AuthContextValue = {
  user: PublicUser | null;
  employee: Employee | null;
  token: string | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (input: SignUpInput) => Promise<void>;
  logout: () => void;
  refresh: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

const emptySubscribe = () => () => undefined;

function useHydrated() {
  return useSyncExternalStore(emptySubscribe, () => true, () => false);
}

async function resolveEmployee(user: PublicUser) {
  try {
    const result = await employeesApi.list({
      page: 1,
      limit: 20,
      search: user.email,
    });
    return result.items.find((item) => item.userId === user.id) ?? null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const hydrated = useHydrated();
  const token = useSyncExternalStore(
    subscribeAccessToken,
    getAccessToken,
    getServerAccessToken,
  );

  const meQuery = useQuery({
    queryKey: queryKeys.auth.me,
    queryFn: async () => {
      try {
        return await authApi.me();
      } catch (error) {
        clearAccessToken();
        throw error;
      }
    },
    enabled: hydrated && Boolean(token),
    retry: false,
  });

  const employeeQuery = useQuery({
    queryKey: queryKeys.auth.employee(meQuery.data?.id ?? "anonymous"),
    queryFn: () => resolveEmployee(meQuery.data as PublicUser),
    enabled: Boolean(meQuery.data) && Boolean(token),
  });

  const logout = useCallback(() => {
    clearAccessToken();
    queryClient.clear();
  }, [queryClient]);

  const applySession = useCallback(
    async (accessToken: string, user: PublicUser) => {
      setAccessToken(accessToken);
      queryClient.setQueryData(queryKeys.auth.me, user);
      await queryClient.invalidateQueries({
        queryKey: queryKeys.auth.employee(user.id),
      });
    },
    [queryClient],
  );

  const signInMutation = useMutation({
    mutationFn: authApi.signIn,
    onSuccess: async (result) => {
      await applySession(result.accessToken, result.user);
    },
  });

  const signUpMutation = useMutation({
    mutationFn: authApi.signUp,
    onSuccess: async (result) => {
      await applySession(result.accessToken, result.user);
    },
  });

  const refresh = useCallback(async () => {
    const accessToken = getAccessToken();
    if (!accessToken) {
      logout();
      return;
    }
    await queryClient.invalidateQueries({ queryKey: queryKeys.auth.me });
    if (meQuery.data) {
      await queryClient.invalidateQueries({
        queryKey: queryKeys.auth.employee(meQuery.data.id),
      });
    }
  }, [logout, meQuery.data, queryClient]);

  useEffect(() => {
    setUnauthorizedHandler(() => {
      logout();
      const pathname = window.location.pathname;
      if (pathname !== "/signin" && pathname !== "/signup") {
        router.replace(`/signin?next=${encodeURIComponent(pathname)}`);
      }
    });
    return () => setUnauthorizedHandler(null);
  }, [logout, router]);

  useEffect(() => {
    if (hydrated && !token) {
      queryClient.clear();
    }
  }, [hydrated, token, queryClient]);

  const user = token ? (meQuery.data ?? null) : null;
  const loading =
    !hydrated ||
    (Boolean(token) && meQuery.isPending) ||
    (Boolean(user) && employeeQuery.isPending);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      employee: user ? (employeeQuery.data ?? null) : null,
      token,
      loading,
      signIn: async (email, password) => {
        await signInMutation.mutateAsync({ email, password });
      },
      signUp: async (input) => {
        await signUpMutation.mutateAsync(input);
      },
      logout,
      refresh,
    }),
    [
      user,
      employeeQuery.data,
      token,
      loading,
      signInMutation,
      signUpMutation,
      logout,
      refresh,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
}
