"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { brand } from "@/lib/brand";

const navItems = [
  { href: "/marketplace", label: "Marketplace" },
  { href: "/how-we-work", label: "How We Work" },
  { href: "/security", label: "Security" },
  { href: "/about", label: "About" },
  { href: "/insights", label: "Insights" },
  { href: "/legal", label: "Legal" },
  { href: "/contact", label: "Contact" },
];

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const prefersReducedMotion = useReducedMotion();
  const [hidden, setHidden] = useState(false);
  const lastScrollY = useRef(0);
  const ticking = useRef(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (prefersReducedMotion) return;

    const onScroll = () => {
      if (ticking.current) return;
      ticking.current = true;

      requestAnimationFrame(() => {
        if (window.innerWidth >= 768) {
          if (hidden) setHidden(false);
          lastScrollY.current = window.scrollY;
          ticking.current = false;
          return;
        }
        const current = window.scrollY;
        const shouldHide = current > lastScrollY.current && current > 32;
        if (shouldHide !== hidden) {
          setHidden(shouldHide);
        }
        lastScrollY.current = current;
        ticking.current = false;
      });
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [hidden, prefersReducedMotion]);

  useEffect(() => {
    if (!menuOpen) {
      document.body.style.overflow = "";
      return;
    }

    document.body.style.overflow = "hidden";
    const focusable = menuRef.current?.querySelectorAll<HTMLElement>(
      "a, button, [tabindex]:not([tabindex='-1'])",
    );
    const first = focusable?.[0];
    const last = focusable?.[focusable.length - 1];

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        return;
      }
      if (event.key === "Tab" && focusable && focusable.length > 0) {
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last?.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first?.focus();
        }
      }
    };

    document.addEventListener("keydown", onKeyDown);
    first?.focus();

    return () => {
      document.body.style.overflow = "";
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen]);

  const handleNavClick = () => {
    setMenuOpen(false);
    setHidden(false);
  };

  return (
    <header
      className={`fixed left-0 right-0 top-0 z-40 border-b border-line/70 bg-ink/95 backdrop-blur ${
        prefersReducedMotion ? "" : "transition-transform duration-200"
      } ${hidden && !menuOpen ? "-translate-y-full" : "translate-y-0"}`}
    >
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-5">
        <Link
          href="/"
          className="flex items-center gap-3 text-sm font-semibold tracking-[0.4em] text-ash"
          aria-label={`${brand.name} home`}
          onClick={handleNavClick}
        >
          <Image
            src="/app/Lucien_Symbol.png"
            alt=""
            width={20}
            height={20}
            className="h-5 w-5"
            priority
          />
          {brand.wordmark}
        </Link>
        <nav aria-label="Primary" className="hidden items-center gap-6 md:flex">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-xs uppercase tracking-[0.2em] text-slate transition hover:text-ash"
              onClick={handleNavClick}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="hidden items-center gap-4 md:flex">
          <Link
            href="/contact"
            className="btn-animate btn-secondary rounded-full px-4 py-2 text-xs uppercase tracking-[0.2em]"
            onClick={handleNavClick}
          >
            Secure Inquiry
          </Link>
        </div>
        <button
          type="button"
          aria-label="Open menu"
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
          onClick={() => setMenuOpen((prev) => !prev)}
          className="btn-animate btn-secondary flex items-center gap-2 rounded-full px-4 py-2 text-xs uppercase tracking-[0.2em] md:hidden"
        >
          Menu
          <span className="flex flex-col gap-1">
            <span className="h-px w-4 bg-ash" />
            <span className="h-px w-4 bg-ash" />
          </span>
        </button>
      </div>
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            className="fixed inset-0 z-50 bg-ink/70 backdrop-blur-sm md:hidden"
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setMenuOpen(false)}
          >
            <motion.div
              id="mobile-menu"
              role="dialog"
              aria-modal="true"
              aria-label="Mobile navigation"
              className="ml-auto flex h-full w-[80%] max-w-xs flex-col gap-6 border-l border-line bg-ink px-6 py-8"
              initial={
                prefersReducedMotion ? { x: 0 } : { x: "100%", opacity: 0.8 }
              }
              animate={{ x: 0, opacity: 1 }}
              exit={prefersReducedMotion ? { x: 0 } : { x: "100%" }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              onClick={(event) => event.stopPropagation()}
              ref={menuRef}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs uppercase tracking-[0.2em] text-slate">
                  Navigation
                </span>
                <button
                  type="button"
                  className="text-xs uppercase tracking-[0.2em] text-slate"
                  onClick={() => setMenuOpen(false)}
                >
                  Close
                </button>
              </div>
              <nav className="flex flex-col gap-4">
                {navItems.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="py-3 text-sm uppercase tracking-[0.2em] text-ash"
                    onClick={handleNavClick}
                  >
                    {item.label}
                  </Link>
                ))}
              </nav>
              <div className="mt-auto space-y-4">
                <Link
                  href="/contact"
                  className="btn-animate btn-secondary inline-flex w-full justify-center rounded-full px-4 py-3 text-xs uppercase tracking-[0.2em]"
                  onClick={handleNavClick}
                >
                  Secure Inquiry
                </Link>
                <p className="text-xs text-muted">
                  Confidentiality-first engagement, structured for enterprise
                  delivery.
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
