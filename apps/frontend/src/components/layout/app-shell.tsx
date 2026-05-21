"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { MobileBottomNav, MobileStaffDrawer, Sidebar } from "@/components/layout/sidebar";
import { api } from "@/lib/api";
import { clearSession, getSessionUser, getToken, SessionUser } from "@/lib/session";
import { ArrowUp } from "lucide-react";

const authPaths = ["/login", "/register", "/forgot-password"];
const publicPaths = ["/", "/welcome", "/about", "/contact"];

const roleLanding: Record<string, string> = {
  ADMIN: "/dashboard",
  LOAN_OFFICER: "/dashboard",
  BORROWER: "/dashboard",
};
const borrowerAppPaths = ["/dashboard", "/loans", "/repayments", "/notifications", "/settings"];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [booting, setBooting] = useState(true);
  const [showTop, setShowTop] = useState(false);
  const [user, setUser] = useState<SessionUser | null>(null);
  const contentRef = useRef<HTMLElement | null>(null);
  const isAuth = useMemo(() => authPaths.some((p) => pathname.endsWith(p)), [pathname]);
  const isPublic = useMemo(() => publicPaths.includes(pathname), [pathname]);

  useEffect(() => {
    const token = getToken();
    const localUser = getSessionUser();

    if (!token && !isAuth && !isPublic) {
      router.replace("/login");
      setBooting(false);
      return;
    }

    if (token && !localUser) {
      fetch(`${api}/auth/me`, { headers: { Authorization: `Bearer ${token}` } })
        .then(async (r) => {
          if (!r.ok) throw new Error("Session invalid");
          return r.json();
        })
        .then((data) => {
          setUser(data.user);
          localStorage.setItem("savo_user", JSON.stringify(data.user));
        })
        .catch(() => {
          clearSession();
          router.replace("/login");
        })
        .finally(() => setBooting(false));
      return;
    }

    if (token && localUser && (isAuth || isPublic)) {
      router.replace(roleLanding[localUser.role] || "/dashboard");
      setUser(localUser);
      setBooting(false);
      return;
    }

    setUser(localUser);
    setBooting(false);
  }, [isAuth, isPublic, router]);

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 1024px)");
    const getScrollTop = () => (desktop.matches ? contentRef.current?.scrollTop || 0 : window.scrollY || 0);
    const onScroll = () => setShowTop(getScrollTop() > 260);
    const onChange = () => onScroll();

    window.addEventListener("scroll", onScroll, { passive: true });
    contentRef.current?.addEventListener("scroll", onScroll, { passive: true });
    desktop.addEventListener("change", onChange);
    onScroll();

    return () => {
      window.removeEventListener("scroll", onScroll);
      contentRef.current?.removeEventListener("scroll", onScroll);
      desktop.removeEventListener("change", onChange);
    };
  }, []);

  if (booting) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="glass w-full max-w-sm rounded-3xl p-8 text-center">
          <p className="text-2xl font-semibold text-emerald-300">SAVO CASH</p>
          <p className="mt-2 text-sm text-slate-300">Loading secure lending workspace...</p>
          <div className="mt-5 h-2 overflow-hidden rounded-full bg-white/10">
            <div className="h-full w-1/2 animate-pulse rounded-full bg-emerald-400" />
          </div>
        </div>
      </div>
    );
  }

  if (isAuth || isPublic) return <><div className="pb-20 md:pb-0">{children}</div><MobileBottomNav user={user} /></>;

  if (user?.role === "BORROWER" && borrowerAppPaths.includes(pathname)) {
    return <main className="min-h-screen pb-20 md:pb-0">{children}<MobileBottomNav user={user} /></main>;
  }

  return (
    <main className="mx-auto min-h-screen w-full max-w-7xl p-3 sm:p-4 lg:h-[100dvh] lg:overflow-hidden">
      <MobileStaffDrawer user={user} />
      <div className="grid gap-4 lg:h-full lg:min-h-0 lg:grid-cols-[260px_1fr]">
        <Sidebar user={user} />
        <section ref={contentRef} className="pane-scroll space-y-4 lg:min-h-0 lg:overflow-y-auto lg:pr-2">{children}</section>
      </div>
      {showTop ? (
        <button
          onClick={() => {
            if (window.matchMedia("(min-width: 1024px)").matches) {
              contentRef.current?.scrollTo({ top: 0, behavior: "smooth" });
              return;
            }
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
          className="fixed bottom-5 right-4 z-30 rounded-full border border-white/20 bg-cyan-500/80 p-3 text-slate-950 shadow-lg transition hover:bg-cyan-400"
          aria-label="Scroll to top"
        >
          <ArrowUp size={16} />
        </button>
      ) : null}
      <MobileBottomNav user={user} />
    </main>
  );
}
