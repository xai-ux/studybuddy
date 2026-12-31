import { createClient, type SupabaseClient, type User } from "@supabase/supabase-js";

export type ServiceDb = SupabaseClient;
export interface RequestAccount { user: User; userId: string; db: ServiceDb }

export class ConfigurationError extends Error {
  status = 503;
  constructor(message: string) { super(message); this.name = "ConfigurationError"; }
}

export class AuthenticationError extends Error {
  status = 401;
  constructor(message = "Sign in to use this student account feature.") { super(message); this.name = "AuthenticationError"; }
}

const url = () => process.env.SUPABASE_URL?.trim() ?? "";
const anonKey = () => process.env.SUPABASE_ANON_KEY?.trim() ?? "";
const serviceKey = () => process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ?? "";

export function hasSupabaseBrowserConfig(): boolean { return Boolean(url() && anonKey()); }
export function hasSupabasePersistence(): boolean { return Boolean(url() && anonKey() && serviceKey()); }

export function publicRuntimeConfig() {
  const hasAuth = hasSupabasePersistence();
  const manusAI = Boolean(process.env.MANUS_API_URL && process.env.MANUS_API_KEY);
  const hasYouTube = Boolean(process.env.YOUTUBE_API_KEY?.trim());
  return {
    ...(url() && anonKey() ? { supabaseUrl: url(), supabaseAnonKey: anonKey() } : {}),
    authAvailable: hasAuth,
    persistenceAvailable: hasAuth,
    youtubeAvailable: hasYouTube,
    aiAvailable: manusAI,
  };
}

function createAnonymousClient(accessToken?: string) {
  const headers = accessToken ? { Authorization: `Bearer ${accessToken}` } : undefined;
  return createClient(url(), anonKey(), {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: headers ? { headers } : undefined,
  });
}

function createServiceClient(): ServiceDb {
  if (!url() || !serviceKey()) throw new ConfigurationError("Supabase persistence is not configured yet. Add the server-only service-role key in protected project settings.");
  return createClient(url(), serviceKey(), {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}

/** Verifies a caller's Bearer token with Supabase Auth before any privileged database operation. */
export async function getRequestAccount(request: Request): Promise<RequestAccount | null> {
  const authorization = request.headers.get("authorization") ?? "";
  const match = /^Bearer\s+(.+)$/i.exec(authorization);
  if (!match) return null;
  if (!hasSupabaseBrowserConfig()) throw new ConfigurationError("Supabase Auth is not configured yet.");
  const token = match[1];
  const authClient = createAnonymousClient(token);
  const { data, error } = await authClient.auth.getUser(token);
  if (error || !data.user) return null;
  return { user: data.user, userId: data.user.id, db: createServiceClient() };
}

export async function requireAccount(request: Request): Promise<RequestAccount> {
  const account = await getRequestAccount(request);
  if (!account) throw new AuthenticationError();
  return account;
}

export function publicRows<T extends Record<string, unknown>>(rows: T[], userId: string) {
  return rows.filter(row => row.owner_user_id == null || row.owner_user_id === userId);
}
