"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  fetchAccountData,
  type AccountProfileInput,
  type AccountUser,
} from "../../lib/account-client";

type Credentials = { email: string; password: string };
type SignUpInput = Credentials & {
  name: string;
  phone?: string;
};

type AuthContextValue = {
  user: AccountUser | null;
  isLoaded: boolean;
  loadError: string | null;
  login: (credentials: Credentials) => Promise<AccountUser>;
  signUp: (input: SignUpInput) => Promise<AccountUser>;
  updateProfile: (input: AccountProfileInput) => Promise<AccountUser>;
  logout: () => Promise<void>;
  reload: () => Promise<AccountUser | null>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

function getErrorMessage(error: unknown, fallback: string) {
  return error instanceof Error ? error.message : fallback;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AccountUser | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const loadCurrentUser = useCallback(async (signal?: AbortSignal) => {
    const result = await fetchAccountData<{ user: AccountUser | null }>(
      "/api/auth/me",
      { signal },
    );
    setUser(result.user);
    setLoadError(null);
    return result.user;
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void fetchAccountData<{ user: AccountUser | null }>("/api/auth/me", {
      signal: controller.signal,
    })
      .then(({ user: currentUser }) => {
        if (!controller.signal.aborted) {
          setUser(currentUser);
          setLoadError(null);
        }
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted) {
          setLoadError(
            getErrorMessage(error, "Your account could not be loaded."),
          );
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoaded(true);
      });

    return () => controller.abort();
  }, []);

  const login = useCallback(async (credentials: Credentials) => {
    const result = await fetchAccountData<{ user: AccountUser }>(
      "/api/auth/login",
      { method: "POST", body: JSON.stringify(credentials) },
    );
    setUser(result.user);
    setLoadError(null);
    setIsLoaded(true);
    return result.user;
  }, []);

  const signUp = useCallback(async (input: SignUpInput) => {
    const result = await fetchAccountData<{ user: AccountUser }>(
      "/api/auth/signup",
      { method: "POST", body: JSON.stringify(input) },
    );
    setUser(result.user);
    setLoadError(null);
    setIsLoaded(true);
    return result.user;
  }, []);

  const updateProfile = useCallback(async (input: AccountProfileInput) => {
    const result = await fetchAccountData<{ user: AccountUser }>(
      "/api/auth/me",
      { method: "PATCH", body: JSON.stringify(input) },
    );
    setUser(result.user);
    setLoadError(null);
    return result.user;
  }, []);

  const logout = useCallback(async () => {
    await fetchAccountData<{ success: boolean }>("/api/auth/logout", {
      method: "POST",
    });
    setUser(null);
    setLoadError(null);
    setIsLoaded(true);
  }, []);

  const reload = useCallback(async () => {
    setIsLoaded(false);
    try {
      return await loadCurrentUser();
    } catch (error) {
      setLoadError(
        getErrorMessage(error, "Your account could not be loaded."),
      );
      throw error;
    } finally {
      setIsLoaded(true);
    }
  }, [loadCurrentUser]);

  const value = useMemo(
    () => ({
      user,
      isLoaded,
      loadError,
      login,
      signUp,
      updateProfile,
      logout,
      reload,
    }),
    [
      user,
      isLoaded,
      loadError,
      login,
      signUp,
      updateProfile,
      logout,
      reload,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider.");
  }
  return context;
}
