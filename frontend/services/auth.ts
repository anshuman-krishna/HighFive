import type { Profile, ProfileAgeGroup, ProfileAvatarKey } from "./api";
import { HttpFailure, httpJson } from "./http";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";
const LOCAL_ACCOUNTS_KEY = "highfive:accounts:v1";
const LOCAL_SESSION_DAYS = 30;

export type AccountRole = "learner" | "parent" | "educator";

export type Account = {
  id: string;
  email: string;
  display_name: string;
  role: AccountRole;
  age_group: ProfileAgeGroup;
  organisation: string | null;
  profile_id: string;
  created_at: string;
};

export type AuthSession = {
  token: string;
  expires_at: string;
  account: Account;
  profile: Profile;
  local?: boolean;
};

export type RegisterPayload = {
  email: string;
  password: string;
  displayName: string;
  role: AccountRole;
  ageGroup: ProfileAgeGroup;
  avatar: ProfileAvatarKey;
  organisation?: string;
  acceptedTerms: boolean;
};

export type AuthErrorField = "email" | "password" | "form";

export class AuthError extends Error {
  constructor(
    message: string,
    readonly field: AuthErrorField = "form",
  ) {
    super(message);
    this.name = "AuthError";
  }
}

const json = (body: unknown) => ({
  method: "POST",
  headers: { "content-type": "application/json" },
  body: JSON.stringify(body),
  retries: 0,
  timeoutMs: 5000,
});

function unreachable(err: unknown): boolean {
  return err instanceof HttpFailure && err.detail.kind !== "http";
}

function statusOf(err: unknown): number | undefined {
  return err instanceof HttpFailure ? err.detail.status : undefined;
}

export async function register(payload: RegisterPayload): Promise<AuthSession> {
  try {
    return await httpJson<AuthSession>(
      `${API_URL}/auth/register`,
      json({
        email: payload.email,
        password: payload.password,
        display_name: payload.displayName,
        role: payload.role,
        age_group: payload.ageGroup,
        avatar: payload.avatar,
        organisation: payload.organisation || null,
        accepted_terms: payload.acceptedTerms,
      }),
    );
  } catch (err) {
    if (statusOf(err) === 409) {
      throw new AuthError("there's already an account with that email. try signing in.", "email");
    }
    if (statusOf(err) === 422) {
      throw new AuthError("the server didn't accept those details, check each field.");
    }
    if (statusOf(err) === 503) {
      throw new AuthError("new accounts are paused while we rebuild our database. try the demo account for now.");
    }
    if (unreachable(err) && process.env.NEXT_PUBLIC_READ_ONLY === "0") return registerLocally(payload);
    throw new AuthError("something went wrong on our side. give it another go.");
  }
}

export async function login(email: string, password: string, remember: boolean): Promise<AuthSession> {
  try {
    return await httpJson<AuthSession>(`${API_URL}/auth/login`, json({ email, password, remember }));
  } catch (err) {
    const local = await loginLocally(email, password);
    if (local) return local;
    if (statusOf(err) === 401) throw new AuthError("that email and password don't match.", "password");
    if (unreachable(err)) {
      throw new AuthError("can't reach the server right now, and there's no account for that email on this device.");
    }
    throw new AuthError("something went wrong on our side. give it another go.");
  }
}

export async function logout(session: AuthSession | null): Promise<void> {
  if (!session || session.local) return;
  try {
    await httpJson<unknown>(`${API_URL}/auth/logout`, {
      method: "POST",
      headers: { authorization: `Bearer ${session.token}` },
      retries: 0,
      timeoutMs: 3000,
    });
  } catch {
  }
}

// offline fallback: accounts made while the api is down live on this device only

type LocalAccount = { salt: string; hash: string; account: Account; profile: Profile };

function readLocal(): Record<string, LocalAccount> {
  try {
    return JSON.parse(window.localStorage.getItem(LOCAL_ACCOUNTS_KEY) ?? "{}");
  } catch {
    return {};
  }
}

function writeLocal(all: Record<string, LocalAccount>) {
  try {
    window.localStorage.setItem(LOCAL_ACCOUNTS_KEY, JSON.stringify(all));
  } catch {
  }
}

// a slow, salted key derivation so a copied localStorage can't be brute-forced cheaply
const LOCAL_KDF_ITERATIONS = 210_000;

async function digest(password: string, salt: string): Promise<string> {
  if (!globalThis.crypto?.subtle) {
    throw new AuthError("can't reach the server, and this browser can't store an account offline.");
  }
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, [
    "deriveBits",
  ]);
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", hash: "SHA-256", salt: new TextEncoder().encode(salt), iterations: LOCAL_KDF_ITERATIONS },
    key,
    256,
  );
  return Array.from(new Uint8Array(bits), (b) => b.toString(16).padStart(2, "0")).join("");
}

function sameDigest(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

function randomId(len = 10): string {
  const bytes = crypto.getRandomValues(new Uint8Array(len));
  return Array.from(bytes, (b) => (b % 36).toString(36)).join("");
}

function localSession(entry: LocalAccount): AuthSession {
  const expires = new Date(Date.now() + LOCAL_SESSION_DAYS * 86_400_000);
  return {
    token: `local:${entry.account.id}`,
    expires_at: expires.toISOString(),
    account: entry.account,
    profile: entry.profile,
    local: true,
  };
}

async function registerLocally(payload: RegisterPayload): Promise<AuthSession> {
  const email = payload.email.trim().toLowerCase();
  const all = readLocal();
  if (all[email]) throw new AuthError("this device already has an account with that email.", "email");

  const id = `account-local-${randomId()}`;
  const now = new Date().toISOString();
  const ageGroup = payload.role === "learner" ? payload.ageGroup : "adult";
  const profile: Profile = {
    id: `profile-local-${randomId(8)}`,
    user_id: id,
    display_name: payload.displayName.trim(),
    avatar: payload.avatar,
    age_group: ageGroup,
    role: payload.role,
    created_at: now,
  };
  const account: Account = {
    id,
    email,
    display_name: profile.display_name,
    role: payload.role,
    age_group: ageGroup,
    organisation: payload.organisation?.trim() || null,
    profile_id: profile.id,
    created_at: now,
  };
  const salt = randomId(16);
  const entry = { salt, hash: await digest(payload.password, salt), account, profile };
  writeLocal({ ...all, [email]: entry });
  return localSession(entry);
}

async function loginLocally(email: string, password: string): Promise<AuthSession | null> {
  if (typeof window === "undefined") return null;
  const key = email.trim().toLowerCase();
  const all = readLocal();
  const entry = all[key];
  if (!entry) return null;
  try {
    if (sameDigest(await digest(password, entry.salt), entry.hash)) return localSession(entry);
    // accounts saved by older builds used a single sha-256; accept once and upgrade
    if (sameDigest(await legacyDigest(password, entry.salt), entry.hash)) {
      const upgraded = { ...entry, hash: await digest(password, entry.salt) };
      writeLocal({ ...all, [key]: upgraded });
      return localSession(upgraded);
    }
    return null;
  } catch {
    return null;
  }
}

async function legacyDigest(password: string, salt: string): Promise<string> {
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`${salt}:${password}`));
  return Array.from(new Uint8Array(bytes), (b) => b.toString(16).padStart(2, "0")).join("");
}
