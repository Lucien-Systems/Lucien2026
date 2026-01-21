"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { brand } from "@/lib/brand";
import { Icon } from "@/components/icons/Icon";
import type { IconName } from "@/components/icons/iconMap";

const footerLinks = [
  { href: "/marketplace", label: "Marketplace" },
  { href: "/how-we-work", label: "How We Work" },
  { href: "/procurement", label: "Procurement" },
  { href: "/security", label: "Security" },
  { href: "/insights", label: "Insights" },
  { href: "/about", label: "About" },
  { href: "/legal", label: "Legal" },
  { href: "/contact", label: "Contact" },
];

const footerIcons: Record<string, IconName | undefined> = {
  Marketplace: "marketplace",
  "How We Work": "how",
  Procurement: "governance",
  Security: "security",
  Insights: "insights",
  About: "about",
  Legal: "legal",
  Contact: "contact",
};

export function Footer() {
  const pathname = usePathname();

  if (pathname?.startsWith("/portal") || pathname === "/login") {
    return null;
  }

  return (
    <footer className="border-t border-line/70">
      <div className="mx-auto w-full max-w-6xl px-6 py-12">
        <div className="flex flex-col justify-between gap-10 md:flex-row md:items-start">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-3 text-xs uppercase tracking-[0.3em] text-slate">
              <Image
                src="/app/Lucien_Symbol.png"
                alt=""
                width={20}
                height={20}
                className="h-5 w-5"
              />
              {brand.wordmark}
            </div>
            <p className="max-w-sm text-sm text-muted">
              Systems thinking for mission-critical technology. Structured,
              measured, and aligned with enterprise realities.
            </p>
            <p className="text-sm text-slate">{brand.email}</p>
          </div>
          <div className="grid grid-cols-2 gap-4 text-sm text-slate">
            {footerLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="transition hover:text-ash"
              >
                <span className="inline-flex items-center gap-2">
                  <Icon
                    name={footerIcons[link.label] ?? "chevronRight"}
                    size={16}
                    strokeWidth={1.25}
                    className="text-slate"
                    entrance={false}
                  />
                  {link.label}
                </span>
              </Link>
            ))}
          </div>
        </div>
        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-line/70 pt-6 text-xs text-muted md:flex-row">
          <div className="space-y-2">
            <span>
              Copyright {new Date().getFullYear()} {brand.name}. All rights
              reserved.
            </span>
            <span className="block">
              Engagements are subject to lawful use and risk-managed delivery.
            </span>
          </div>
          <span>Domain: {brand.domain}</span>
        </div>
      </div>
    </footer>
  );
}
