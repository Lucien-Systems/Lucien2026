import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { PortalShell } from "@/components/portal/PortalShell";
import { requirePortalSession } from "@/lib/portal";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Client Portal | Lucien",
  description: "Secure Lucien client portal for engagements and documents.",
  robots: { index: false, follow: false, nocache: true },
};

export const dynamic = "force-dynamic";

export default async function PortalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await requirePortalSession();
  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    include: { org: true },
  });

  if (!user) {
    redirect("/login?callbackUrl=/portal");
  }

  const [unreadNotifications] = await Promise.all([
    prisma.notification.count({
      where: { recipientUserId: user.id, readAt: null },
    }),
  ]);

  const navItems = [
    { href: "/portal", label: "Dashboard" },
    { href: "/portal/engagements", label: "Engagements" },
    { href: "/portal/change-requests", label: "Change Requests" },
    { href: "/portal/scopes", label: "Scopes" },
    { href: "/portal/documents", label: "Documents" },
    ...(user.role.startsWith("org_")
      ? [{ href: "/portal/billing", label: "Billing" }]
      : [{ href: "/portal/finance", label: "Finance" }]),
    { href: "/portal/notifications", label: "Notifications" },
  ];

  if (user.role === "lucien_admin") {
    navItems.splice(2, 0, { href: "/portal/inquiries", label: "Inquiries" });
    navItems.push({ href: "/portal/admin/orgs", label: "Admin: Orgs" });
    navItems.push({ href: "/portal/admin/users", label: "Admin: Users" });
  }

  return (
    <PortalShell
      navItems={navItems}
      orgName={user.org.name}
      userEmail={user.email}
      userRole={user.role}
      unreadNotifications={unreadNotifications}
      requiresOnboarding={user.role.startsWith("org_") && !user.onboardedAt}
    >
      {children}
    </PortalShell>
  );
}
