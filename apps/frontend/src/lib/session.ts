export type UserRole = "ADMIN" | "LOAN_OFFICER" | "BORROWER";

export interface SessionUser {
  id: string;
  fullName: string;
  email: string;
  phone?: string;
  role: UserRole;
  trustScore?: number;
  avatarUrl?: string;
}

const TOKEN_KEY = "savo_token";
const USER_KEY = "savo_user";

export const getToken = () => (typeof window === "undefined" ? null : localStorage.getItem(TOKEN_KEY));

export const getSessionUser = (): SessionUser | null => {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem(USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as SessionUser;
  } catch {
    return null;
  }
};

export const setSession = (token: string, user: SessionUser, rememberMe = false) => {
  if (typeof window === "undefined") return;
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
  const cookieAge = rememberMe ? 60 * 60 * 24 * 14 : 60 * 60 * 8;
  document.cookie = `savo_token=${token}; path=/; max-age=${cookieAge}; samesite=lax`;
};

export const clearSession = () => {
  if (typeof window === "undefined") return;
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  document.cookie = "savo_token=; path=/; max-age=0; samesite=lax";
};
