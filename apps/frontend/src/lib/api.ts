import { clearSession, getToken } from "./session";

export const api = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

export const authedFetch = async (path: string, init?: RequestInit) => {
  const token = getToken();
  const headers = new Headers(init?.headers);
  if (token) headers.set("Authorization", `Bearer ${token}`);
  headers.set("Content-Type", "application/json");

  const res = await fetch(`${api}${path}`, { ...init, headers });

  if (res.status === 401) {
    clearSession();
    if (typeof window !== "undefined") window.location.href = "/login";
    throw new Error("Session expired");
  }

  if (!res.ok) {
    throw new Error(await res.text());
  }

  return res.json();
};
