"use client";

import { createClient, type SupabaseClient, type User } from "@supabase/supabase-js";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { DemoState } from "@/lib/types";
import { createDemoState, loadDemoState, saveDemoState } from "@/lib/demo-state";

export interface RuntimeConfig {
  supabaseUrl?: string;
  supabaseAnonKey?: string;
  authAvailable: boolean;
  persistenceAvailable: boolean;
  youtubeAvailable: boolean;
  aiAvailable: boolean;
}

export interface ApiError extends Error { status: number; details?: unknown }
interface AppContextValue {
  state: DemoState | null;
  mode: "demo" | "account";
  user: User | null;
  supabase: SupabaseClient | null;
  config: RuntimeConfig | null;
  ready: boolean;
  theme: "light" | "dark";
  setTheme: (theme: "light" | "dark") => void;
  applyState: (state: DemoState) => void;
  request: <T = Record<string, unknown>>(path: string, init?: RequestInit) => Promise<T>;
  reloadAccount: () => Promise<void>;
  resetDemo: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

function emptyAccountState(user: User): DemoState {
  const seed = createDemoState();
  return {
    ...seed,
    profile: {
      id: user.id,
      displayName: user.user_metadata?.full_name ?? user.email?.split("@")[0] ?? "Student",
      examId: "",
      classLevel: "",
      targetDate: "",
      dailyMinutes: 120,
      timezone: "Asia/Kolkata",
      subjectIds: [],
      onboarded: false,
    },
    topicScores: [],
    tasks: [],
    attempts: [],
    completedTaskIds: [],
    selectedExamId: "",
    selectedSubjectId: "",
    updatedAt: new Date().toISOString(),
  };
}

export function StudyPilotProviders({ children }: { children: ReactNode }) {
  const [state, setState] = useState<DemoState | null>(null);
  const [mode, setMode] = useState<"demo" | "account">("demo");
  const [user, setUser] = useState<User | null>(null);
  const [supabase, setSupabase] = useState<SupabaseClient | null>(null);
  const [config, setConfig] = useState<RuntimeConfig | null>(null);
  const [ready, setReady] = useState(false);
  const [theme, setThemeState] = useState<"light" | "dark">("light");

  const hydrate = useCallback(async (token: string) => {
    try {
      const response = await fetch("/api/bootstrap", { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" });
      const payload = await response.json() as { state?: DemoState | null; error?: string };
      if (!response.ok) throw new Error(payload.error ?? "Your account data could not be loaded.");
      if (payload.state) setState(payload.state);
      return payload.state ?? null;
    } catch (error) {
      console.error("StudyPilot account data could not be loaded", error);
      return null;
    }
  }, []);

  useEffect(() => {
    let alive = true;
    let unsubscribe: (() => void) | undefined;
    setState(loadDemoState());
    const storedTheme = window.localStorage.getItem("studypilot.theme.v1");
    if (storedTheme === "dark" || storedTheme === "light") {
      setThemeState(storedTheme);
      document.documentElement.dataset.theme = storedTheme;
    }

    void (async () => {
      try {
        const response = await fetch("/api/public-config", { cache: "no-store" });
        const publicConfig = await response.json() as RuntimeConfig;
        if (!alive) return;
        setConfig(publicConfig);
        if (!publicConfig.authAvailable || !publicConfig.supabaseUrl || !publicConfig.supabaseAnonKey) {
          setReady(true);
          return;
        }
        const client = createClient(publicConfig.supabaseUrl, publicConfig.supabaseAnonKey, {
          auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, flowType: "pkce" },
        });
        setSupabase(client);
        const { data } = await client.auth.getSession();
        if (!alive) return;
        if (data.session?.user) {
          setUser(data.session.user);
          setMode("account");
          const loaded = await hydrate(data.session.access_token);
          if (alive && !loaded) setState(emptyAccountState(data.session.user));
        }
        const { data: listener } = client.auth.onAuthStateChange((event, session) => {
          if (!alive) return;
          if (session?.user) {
            setUser(session.user);
            setMode("account");
            if (event !== "INITIAL_SESSION") {
              window.setTimeout(() => { void hydrate(session.access_token); }, 0);
            }
          } else if (event === "SIGNED_OUT") {
            setUser(null);
            setMode("demo");
            setState(loadDemoState());
          }
        });
        unsubscribe = () => listener.subscription.unsubscribe();
      } catch (error) {
        console.error("StudyPilot bootstrap failed", error);
      } finally {
        if (alive) setReady(true);
      }
    })();
    return () => { alive = false; unsubscribe?.(); };
  }, [hydrate]);

  const request = useCallback(async <T,>(path: string, init: RequestInit = {}): Promise<T> => {
    const headers = new Headers(init.headers);
    if (supabase) {
      const { data } = await supabase.auth.getSession();
      if (data.session?.access_token) headers.set("Authorization", `Bearer ${data.session.access_token}`);
    }
    if (init.body && !headers.has("Content-Type")) headers.set("Content-Type", "application/json");
    const response = await fetch(path, { ...init, headers, credentials: "same-origin", cache: "no-store" });
    const contentType = response.headers.get("content-type") ?? "";
    const payload = contentType.includes("application/json") ? await response.json() : await response.text();
    if (!response.ok) {
      const message = typeof payload === "object" && payload && "error" in payload ? String((payload as { error: string }).error) : `Request failed (${response.status}).`;
      const error = new Error(message) as ApiError;
      error.status = response.status;
      error.details = payload;
      throw error;
    }
    return payload as T;
  }, [supabase]);

  const applyState = useCallback((next: DemoState) => {
    setState(next);
    if (!user) saveDemoState(next);
  }, [user]);

  const setTheme = useCallback((next: "light" | "dark") => {
    setThemeState(next);
    document.documentElement.dataset.theme = next;
    window.localStorage.setItem("studypilot.theme.v1", next);
  }, []);

  const reloadAccount = useCallback(async () => {
    const { data } = await supabase?.auth.getSession() ?? { data: { session: null } };
    if (data.session) await hydrate(data.session.access_token);
  }, [hydrate, supabase]);

  const resetDemo = useCallback(() => {
    const blank = createDemoState();
    setState(blank);
    if (!user) saveDemoState(blank);
  }, [user]);

  const value = useMemo<AppContextValue>(() => ({
    state, mode, user, supabase, config, ready, theme, setTheme, applyState, request, reloadAccount, resetDemo,
  }), [state, mode, user, supabase, config, ready, theme, setTheme, applyState, request, reloadAccount, resetDemo]);
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useStudyPilot(): AppContextValue {
  const context = useContext(AppContext);
  if (!context) throw new Error("useStudyPilot must be used inside StudyPilotProviders.");
  return context;
}
