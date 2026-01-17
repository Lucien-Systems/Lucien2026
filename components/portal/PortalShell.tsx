"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { signOut } from "next-auth/react";
import { Bell } from "lucide-react";
import { useEffect, useRef, useState } from "react";

export type PortalNavItem = {
  href: string;
  label: string;
  adminOnly?: boolean;
};

type PortalShellProps = {
  navItems: PortalNavItem[];
  orgName: string;
  userEmail: string;
  userRole: string;
  unreadNotifications: number;
  requiresOnboarding: boolean;
  children: React.ReactNode;
};

export function PortalShell({
  navItems,
  orgName,
  userEmail,
  userRole,
  unreadNotifications,
  requiresOnboarding,
  children,
}: PortalShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const firstLinkRef = useRef<HTMLAnchorElement | null>(null);

  useEffect(() => {
    if (!requiresOnboarding) return;
    if (pathname === "/portal/onboarding") return;
    router.replace("/portal/onboarding");
  }, [requiresOnboarding, pathname, router]);

  useEffect(() => {
    if (!menuOpen) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMenuOpen(false);
  }, [pathname, menuOpen]);

  useEffect(() => {
    if (!menuOpen) {
      document.body.style.overflow = "";
      return;
    }
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    firstLinkRef.current?.focus();
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen]);

  return (
    <div className="min-h-screen bg-ink text-ash">
      <div className="mx-auto flex w-full max-w-7xl">
        <aside className="hidden min-h-screen w-64 flex-col border-r border-line/70 bg-ink/95 px-6 py-8 md:flex">
          <Link
            href="/"
            className="text-xs uppercase tracking-[0.3em] text-slate"
          >
            LUCIEN
          </Link>
          <div className="mt-6 space-y-1 text-sm text-slate">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="block rounded-lg px-3 py-2 transition hover:bg-soft hover:text-ash"
              >
                {item.label}
              </Link>
            ))}
          </div>
          <div className="mt-auto pt-8 text-xs text-muted">
            <div className="text-ash">{orgName}</div>
            <div>{userEmail}</div>
            <div className="mt-1 uppercase tracking-[0.2em] text-slate">
              {userRole.replace("_", " ")}
            </div>
          </div>
        </aside>

        <div className="flex min-h-screen flex-1 flex-col">
          <header className="sticky top-0 z-30 flex items-center justify-between border-b border-line/70 bg-ink/95 px-6 py-4 backdrop-blur">
            <div className="flex items-center gap-3">
              <button
                type="button"
                aria-label="Open menu"
                aria-expanded={menuOpen}
                aria-controls="portal-mobile-menu"
                onClick={() => setMenuOpen(true)}
                className="btn-animate btn-secondary rounded-full px-4 py-2 text-xs uppercase tracking-[0.2em] md:hidden"
              >
                Menu
              </button>
              <div className="text-xs uppercase tracking-[0.3em] text-slate">
                Client Portal
              </div>
            </div>
            <div className="flex items-center gap-3 text-xs text-slate">
              <span className="hidden md:inline">{orgName}</span>
              <span className="hidden md:inline">·</span>
              <span className="hidden md:inline">{userEmail}</span>
              <Link
                href="/portal/notifications"
                className="relative inline-flex items-center justify-center rounded-full border border-line px-3 py-2 transition hover:border-slate"
                aria-label="Notifications"
              >
                <Bell className="h-4 w-4 text-ash" />
                {unreadNotifications > 0 && (
                  <span className="absolute -right-1 -top-1 rounded-full bg-ash px-1.5 py-0.5 text-[0.55rem] uppercase text-ink">
                    {unreadNotifications}
                  </span>
                )}
              </Link>
              <button
                type="button"
                onClick={() => signOut({ callbackUrl: "/" })}
                className="btn-animate btn-secondary rounded-full px-4 py-2 text-xs uppercase tracking-[0.2em]"
              >
                Logout
              </button>
            </div>
          </header>
          <main className="flex-1 px-6 py-8">{children}</main>
        </div>
      </div>

      {menuOpen && (
        <div
          id="portal-mobile-menu"
          role="dialog"
          aria-modal="true"
          aria-label="Portal navigation"
          className="fixed inset-0 z-50 md:hidden"
        >
          <div
            className="absolute inset-0 bg-ink/95 backdrop-blur"
            onClick={() => setMenuOpen(false)}
          />
          <div className="absolute left-0 top-0 h-full w-72 border-r border-line/70 bg-ink px-6 py-8 shadow-xl">
            <div className="text-xs uppercase tracking-[0.3em] text-slate">
              LUCIEN
            </div>
            <div className="mt-6 space-y-1 text-sm text-slate">
              {navItems.map((item, index) => (
                <Link
                  key={item.href}
                  href={item.href}
                  ref={index === 0 ? firstLinkRef : null}
                  onClick={() => setMenuOpen(false)}
                  className="block rounded-lg px-3 py-3 transition hover:bg-soft hover:text-ash"
                >
                  {item.label}
                </Link>
              ))}
            </div>
            <div className="mt-8 text-xs text-muted">
              <div className="text-ash">{orgName}</div>
              <div>{userEmail}</div>
              <div className="mt-1 uppercase tracking-[0.2em] text-slate">
                {userRole.replace("_", " ")}
              </div>
            </div>
            <button
              type="button"
              onClick={() => signOut({ callbackUrl: "/" })}
              className="btn-animate btn-primary mt-8 w-full rounded-full px-4 py-2 text-xs uppercase tracking-[0.2em]"
            >
              Logout
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
