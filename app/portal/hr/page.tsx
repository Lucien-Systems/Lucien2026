import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { Prisma, type DeliveryTaskStatus, type EngagementTermStatus } from "@prisma/client";
import { formatDateShort } from "@/lib/format";
import { createNotifications } from "@/lib/notifications";
import { logAuditEvent } from "@/lib/audit";
import {
  getOrgScope,
  requireLucienStaff,
  requirePortalSession,
} from "@/lib/portal";
import Link from "next/link";

const migrationSteps = [
  "npm run db:migrate",
  "npm run db:seed",
  "npm run db:import (optional: import dev.db)",
];

const isMissingTableError = (error: unknown) => {
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    return error.code === "P2021" || error.code === "P2022";
  }
  if (error instanceof Error) {
    return (
      error.message.includes("does not exist") ||
      error.message.includes("no such table")
    );
  }
  return false;
};

type EngagementList = Awaited<ReturnType<typeof prisma.engagement.findMany>>;
type EngagementMemberList = Prisma.EngagementMemberGetPayload<{
  include: { user: true; engagement: true };
}>[];
type TimeEntryList = Prisma.TimeEntryGetPayload<{
  include: { user: true; engagement: true };
}>[];
type DeliveryTaskList = Prisma.DeliveryTaskGetPayload<{
  include: { owner: true; engagement: true };
}>[];
type EngagementTermList = Prisma.EngagementTermGetPayload<{
  include: { engagement: true };
}>[];
type UserList = Awaited<ReturnType<typeof prisma.user.findMany>>;

async function createAssignment(formData: FormData) {
  "use server";
  const session = await requirePortalSession();
  const user = await prisma.user.findUnique({ where: { id: session.user.id } });
  requireLucienStaff(user?.role);

  const engagementId = String(formData.get("engagementId") || "");
  const memberUserId = String(formData.get("userId") || "");
  const roleTitle = String(formData.get("roleTitle") || "");
  const allocationRaw = formData.get("allocationHours");
  const allocationHours = allocationRaw ? Number(allocationRaw) : null;
  const rateRaw = formData.get("rateHourly");
  const rateHourly = rateRaw ? Number(rateRaw) : null;
  const startDateRaw = String(formData.get("startDate") || "");
  const endDateRaw = String(formData.get("endDate") || "");
  const clientVisible = formData.get("clientVisible") === "on";

  if (!engagementId || !memberUserId || !roleTitle) {
    return;
  }

  const engagement = await prisma.engagement.findUnique({
    where: { id: engagementId },
  });
  if (!engagement) return;

  const member = await prisma.engagementMember.create({
    data: {
      orgId: engagement.orgId,
      engagementId,
      userId: memberUserId,
      roleTitle,
      allocationHours: Number.isFinite(allocationHours)
        ? allocationHours
        : null,
      rateHourly: Number.isFinite(rateHourly) ? rateHourly : null,
      startDate: startDateRaw ? new Date(startDateRaw) : null,
      endDate: endDateRaw ? new Date(endDateRaw) : null,
      clientVisible,
    },
  });

  await logAuditEvent({
    orgId: engagement.orgId,
    userId: user?.id,
    action: "hr_member_added",
    resourceType: "EngagementMember",
    resourceId: member.id,
    meta: { engagementId },
  });

  await createNotifications({
    orgId: engagement.orgId,
    recipientRoles: ["org_admin"],
    recipientOrgId: engagement.orgId,
    type: "hr",
    title: "Team member added",
    body: "A new HR assignment was recorded for the engagement.",
    entityType: "EngagementMember",
    entityId: member.id,
  });

  revalidatePath("/portal/hr");
}

async function createTimeEntry(formData: FormData) {
  "use server";
  const session = await requirePortalSession();
  const user = await prisma.user.findUnique({ where: { id: session.user.id } });
  requireLucienStaff(user?.role);

  const engagementId = String(formData.get("engagementId") || "");
  const entryUserId = String(formData.get("userId") || "");
  const roleTitle = String(formData.get("roleTitle") || "");
  const hours = Number(formData.get("hours"));
  const entryDateRaw = String(formData.get("entryDate") || "");
  const approved = formData.get("approved") === "on";

  if (!engagementId || !entryUserId || !Number.isFinite(hours)) {
    return;
  }

  const engagement = await prisma.engagement.findUnique({
    where: { id: engagementId },
  });
  if (!engagement) return;

  const entryDate = entryDateRaw ? new Date(entryDateRaw) : new Date();

  const entry = await prisma.timeEntry.create({
    data: {
      orgId: engagement.orgId,
      engagementId,
      userId: entryUserId,
      entryDate,
      hours,
      roleTitle: roleTitle || null,
      note: String(formData.get("note") || "") || null,
      approvedAt: approved ? new Date() : null,
      approvedByUserId: approved ? user?.id ?? null : null,
    },
  });

  await logAuditEvent({
    orgId: engagement.orgId,
    userId: user?.id,
    action: "hr_time_logged",
    resourceType: "TimeEntry",
    resourceId: entry.id,
    meta: { engagementId, hours },
  });

  await createNotifications({
    orgId: engagement.orgId,
    recipientRoles: ["org_admin"],
    recipientOrgId: engagement.orgId,
    type: "hr",
    title: "Time entry logged",
    body: "New HR time entry recorded.",
    entityType: "TimeEntry",
    entityId: entry.id,
  });

  revalidatePath("/portal/hr");
}

async function createTask(formData: FormData) {
  "use server";
  const session = await requirePortalSession();
  const user = await prisma.user.findUnique({ where: { id: session.user.id } });
  requireLucienStaff(user?.role);

  const engagementId = String(formData.get("engagementId") || "");
  const title = String(formData.get("title") || "");
  const statusRaw = String(formData.get("status") || "todo");
  const status = ([
    "todo",
    "in_progress",
    "blocked",
    "done",
  ] as DeliveryTaskStatus[]).includes(statusRaw as DeliveryTaskStatus)
    ? (statusRaw as DeliveryTaskStatus)
    : "todo";
  const ownerId = String(formData.get("ownerId") || "");
  const dueDateRaw = String(formData.get("dueDate") || "");

  if (!engagementId || !title) {
    return;
  }

  const engagement = await prisma.engagement.findUnique({
    where: { id: engagementId },
  });
  if (!engagement) return;

  const task = await prisma.deliveryTask.create({
    data: {
      orgId: engagement.orgId,
      engagementId,
      title,
      status,
      ownerId: ownerId || null,
      dueDate: dueDateRaw ? new Date(dueDateRaw) : null,
    },
  });

  await logAuditEvent({
    orgId: engagement.orgId,
    userId: user?.id,
    action: "hr_work_item_created",
    resourceType: "DeliveryTask",
    resourceId: task.id,
    meta: { engagementId },
  });

  await createNotifications({
    orgId: engagement.orgId,
    recipientRoles: ["org_admin"],
    recipientOrgId: engagement.orgId,
    type: "hr",
    title: "Work item added",
    body: "A new HR work item was recorded.",
    entityType: "DeliveryTask",
    entityId: task.id,
  });

  revalidatePath("/portal/hr");
}

async function createTerm(formData: FormData) {
  "use server";
  const session = await requirePortalSession();
  const user = await prisma.user.findUnique({ where: { id: session.user.id } });
  requireLucienStaff(user?.role);

  const engagementId = String(formData.get("engagementId") || "");
  const title = String(formData.get("title") || "");
  const summary = String(formData.get("summary") || "");
  const statusRaw = String(formData.get("status") || "draft");
  const status = ([
    "draft",
    "active",
    "superseded",
  ] as EngagementTermStatus[]).includes(statusRaw as EngagementTermStatus)
    ? (statusRaw as EngagementTermStatus)
    : "draft";
  const effectiveDateRaw = String(formData.get("effectiveDate") || "");
  const endDateRaw = String(formData.get("endDate") || "");

  if (!engagementId || !title || !summary) {
    return;
  }

  const engagement = await prisma.engagement.findUnique({
    where: { id: engagementId },
  });
  if (!engagement) return;

  const term = await prisma.engagementTerm.create({
    data: {
      orgId: engagement.orgId,
      engagementId,
      title,
      summary,
      status,
      effectiveDate: effectiveDateRaw ? new Date(effectiveDateRaw) : null,
      endDate: endDateRaw ? new Date(endDateRaw) : null,
    },
  });

  await logAuditEvent({
    orgId: engagement.orgId,
    userId: user?.id,
    action: "hr_term_added",
    resourceType: "EngagementTerm",
    resourceId: term.id,
    meta: { engagementId },
  });

  await createNotifications({
    orgId: engagement.orgId,
    recipientRoles: ["org_admin"],
    recipientOrgId: engagement.orgId,
    type: "hr",
    title: "Contract term added",
    body: "New HR contract terms were recorded.",
    entityType: "EngagementTerm",
    entityId: term.id,
  });

  revalidatePath("/portal/hr");
}

export default async function HrPage() {
  const session = await requirePortalSession();
  const scope = getOrgScope(session.user.role, session.user.orgId);
  const isLucienStaff =
    session.user.role === "lucien_admin" || session.user.role === "lucien_operator";

  let engagements: EngagementList = [];
  let members: EngagementMemberList = [];
  let timeEntries: TimeEntryList = [];
  let tasks: DeliveryTaskList = [];
  let terms: EngagementTermList = [];
  let users: UserList = [];

  try {
    const memberScope = isLucienStaff ? scope : { ...scope, clientVisible: true };
    [engagements, members, timeEntries, tasks, terms, users] = await Promise.all([
      prisma.engagement.findMany({
        where: scope,
        orderBy: { updatedAt: "desc" },
      }),
      prisma.engagementMember.findMany({
        where: memberScope,
        include: { user: true, engagement: true },
      }),
      prisma.timeEntry.findMany({
        where: scope,
        include: { user: true, engagement: true },
        orderBy: { entryDate: "desc" },
        take: 50,
      }),
      isLucienStaff
        ? prisma.deliveryTask.findMany({
            where: scope,
            include: { owner: true, engagement: true },
            orderBy: { updatedAt: "desc" },
          })
        : Promise.resolve([]),
      isLucienStaff
        ? prisma.engagementTerm.findMany({
            where: scope,
            include: { engagement: true },
            orderBy: { updatedAt: "desc" },
          })
        : Promise.resolve([]),
      isLucienStaff
        ? prisma.user.findMany({
            where: scope,
            orderBy: { name: "asc" },
          })
        : Promise.resolve([]),
    ]);
  } catch (error) {
    if (isMissingTableError(error)) {
      if (isLucienStaff) {
        return (
          <div className="space-y-6">
            <div className="space-y-2">
              <p className="text-xs uppercase tracking-[0.3em] text-slate">
                HR oversight
              </p>
              <h1 className="text-2xl font-semibold text-ash">
                HR module isn’t initialized
              </h1>
              <p className="text-sm text-muted">
                The database schema is missing HR tables. Run the migration steps
                below to initialize the module.
              </p>
            </div>
            <div className="surface-card space-y-3 rounded-2xl border border-line/80 bg-soft p-6">
              <div className="text-xs uppercase tracking-[0.2em] text-slate">
                Run migration
              </div>
              <pre className="whitespace-pre-wrap rounded-xl border border-line/80 bg-ink px-4 py-3 text-xs text-ash">
                {migrationSteps.join("\n")}
              </pre>
              <Link
                href="/portal"
                className="btn-animate btn-secondary inline-flex rounded-full px-4 py-2 text-[0.65rem] uppercase tracking-[0.2em]"
              >
                Back to portal
              </Link>
            </div>
          </div>
        );
      }

      return (
        <div className="space-y-2">
          <p className="text-xs uppercase tracking-[0.3em] text-slate">
            HR overview
          </p>
          <h1 className="text-2xl font-semibold text-ash">
            HR data unavailable
          </h1>
          <p className="text-sm text-muted">
            HR data will appear once the portal database is initialized.
          </p>
        </div>
      );
    }
    throw error;
  }

  const membersByEngagement = members.reduce<Record<string, typeof members>>(
    (acc, item) => {
      acc[item.engagementId] = acc[item.engagementId] ?? [];
      acc[item.engagementId].push(item);
      return acc;
    },
    {},
  );
  const tasksByEngagement = tasks.reduce<Record<string, typeof tasks>>(
    (acc, item) => {
      acc[item.engagementId] = acc[item.engagementId] ?? [];
      acc[item.engagementId].push(item);
      return acc;
    },
    {},
  );
  const entriesByEngagement = timeEntries.reduce<Record<string, typeof timeEntries>>(
    (acc, item) => {
      acc[item.engagementId] = acc[item.engagementId] ?? [];
      acc[item.engagementId].push(item);
      return acc;
    },
    {},
  );
  const termsByEngagement = terms.reduce<Record<string, typeof terms>>(
    (acc, item) => {
      acc[item.engagementId] = acc[item.engagementId] ?? [];
      acc[item.engagementId].push(item);
      return acc;
    },
    {},
  );

  const engagementSummaries = engagements.map((engagement) => {
    const engagementTasks = tasksByEngagement[engagement.id] ?? [];
    const totalTasks = engagementTasks.length;
    const completedTasks = engagementTasks.filter(
      (task) => task.status === "done",
    ).length;
    const engagementEntries = entriesByEngagement[engagement.id] ?? [];
    const hoursLogged = engagementEntries.reduce(
      (total, entry) => total + entry.hours,
      0,
    );
    return {
      engagement,
      totalTasks,
      completedTasks,
      hoursLogged,
      latestEntryDate: engagementEntries[0]?.entryDate ?? null,
    };
  });

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <p className="text-xs uppercase tracking-[0.3em] text-slate">
          HR oversight
        </p>
        <h1 className="text-2xl font-semibold text-ash">
          People, time, responsibilities, and engagement terms
        </h1>
        <p className="text-sm text-muted">
          Track staffing, time entries, responsibilities, and engagement terms
          with audit-ready clarity.
        </p>
      </div>

      {isLucienStaff && (
        <div className="grid gap-4 md:grid-cols-2">
          <form
            action={createAssignment}
            className="surface-card space-y-4 rounded-2xl border border-line/80 bg-soft p-6"
          >
            <h2 className="text-sm uppercase tracking-[0.2em] text-slate">
              Assign team member
            </h2>
            <div className="grid gap-3 text-sm text-slate">
              <label className="space-y-2">
                Engagement
                <select
                  name="engagementId"
                  required
                  className="w-full rounded-xl border border-line bg-ink px-3 py-2 text-ash"
                >
                  <option value="">Select engagement</option>
                  {engagements.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.title}
                    </option>
                  ))}
                </select>
              </label>
              <label className="space-y-2">
                Team member
                <select
                  name="userId"
                  required
                  className="w-full rounded-xl border border-line bg-ink px-3 py-2 text-ash"
                >
                  <option value="">Select user</option>
                  {users.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name || item.email}
                    </option>
                  ))}
                </select>
              </label>
              <label className="space-y-2">
                Role / responsibility
                <input
                  name="roleTitle"
                  required
                  className="w-full rounded-xl border border-line bg-ink px-3 py-2 text-ash"
                />
              </label>
              <label className="space-y-2">
                Hours per week (optional)
                <input
                  type="number"
                  name="allocationHours"
                  min={1}
                  className="w-full rounded-xl border border-line bg-ink px-3 py-2 text-ash"
                />
              </label>
              <label className="space-y-2">
                Hourly rate (optional)
                <input
                  type="number"
                  name="rateHourly"
                  min={0}
                  step="0.01"
                  className="w-full rounded-xl border border-line bg-ink px-3 py-2 text-ash"
                />
              </label>
              <label className="space-y-2">
                Start date (optional)
                <input
                  type="date"
                  name="startDate"
                  className="w-full rounded-xl border border-line bg-ink px-3 py-2 text-ash"
                />
              </label>
              <label className="space-y-2">
                End date (optional)
                <input
                  type="date"
                  name="endDate"
                  className="w-full rounded-xl border border-line bg-ink px-3 py-2 text-ash"
                />
              </label>
              <label className="flex items-center gap-2 text-xs text-slate">
                <input
                  type="checkbox"
                  name="clientVisible"
                  defaultChecked
                  className="h-4 w-4 rounded border border-line bg-ink"
                />
                Visible to client
              </label>
            </div>
            <button
              type="submit"
              className="btn-animate btn-secondary rounded-full px-4 py-2 text-[0.65rem] uppercase tracking-[0.2em]"
            >
              Add assignment
            </button>
          </form>

          <form
            action={createTimeEntry}
            className="surface-card space-y-4 rounded-2xl border border-line/80 bg-soft p-6"
          >
            <h2 className="text-sm uppercase tracking-[0.2em] text-slate">
              Log time entry
            </h2>
            <div className="grid gap-3 text-sm text-slate">
              <label className="space-y-2">
                Engagement
                <select
                  name="engagementId"
                  required
                  className="w-full rounded-xl border border-line bg-ink px-3 py-2 text-ash"
                >
                  <option value="">Select engagement</option>
                  {engagements.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.title}
                    </option>
                  ))}
                </select>
              </label>
              <label className="space-y-2">
                Contributor
                <select
                  name="userId"
                  required
                  className="w-full rounded-xl border border-line bg-ink px-3 py-2 text-ash"
                >
                  <option value="">Select user</option>
                  {users.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name || item.email}
                    </option>
                  ))}
                </select>
              </label>
              <label className="space-y-2">
                Hours
                <input
                  type="number"
                  step="0.25"
                  name="hours"
                  required
                  className="w-full rounded-xl border border-line bg-ink px-3 py-2 text-ash"
                />
              </label>
              <label className="space-y-2">
                Date
                <input
                  type="date"
                  name="entryDate"
                  className="w-full rounded-xl border border-line bg-ink px-3 py-2 text-ash"
                />
              </label>
              <label className="space-y-2">
                Role context (optional)
                <input
                  name="roleTitle"
                  className="w-full rounded-xl border border-line bg-ink px-3 py-2 text-ash"
                />
              </label>
              <label className="flex items-center gap-2 text-xs text-slate">
                <input
                  type="checkbox"
                  name="approved"
                  defaultChecked
                  className="h-4 w-4 rounded border border-line bg-ink"
                />
                Approved
              </label>
            </div>
            <button
              type="submit"
              className="btn-animate btn-secondary rounded-full px-4 py-2 text-[0.65rem] uppercase tracking-[0.2em]"
            >
              Add time entry
            </button>
          </form>

          <form
            action={createTask}
            className="surface-card space-y-4 rounded-2xl border border-line/80 bg-soft p-6"
          >
            <h2 className="text-sm uppercase tracking-[0.2em] text-slate">
              Add work item
            </h2>
            <div className="grid gap-3 text-sm text-slate">
              <label className="space-y-2">
                Engagement
                <select
                  name="engagementId"
                  required
                  className="w-full rounded-xl border border-line bg-ink px-3 py-2 text-ash"
                >
                  <option value="">Select engagement</option>
                  {engagements.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.title}
                    </option>
                  ))}
                </select>
              </label>
              <label className="space-y-2">
                Task title
                <input
                  name="title"
                  required
                  className="w-full rounded-xl border border-line bg-ink px-3 py-2 text-ash"
                />
              </label>
              <label className="space-y-2">
                Owner (optional)
                <select
                  name="ownerId"
                  className="w-full rounded-xl border border-line bg-ink px-3 py-2 text-ash"
                >
                  <option value="">Unassigned</option>
                  {users.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name || item.email}
                    </option>
                  ))}
                </select>
              </label>
              <label className="space-y-2">
                Status
                <select
                  name="status"
                  className="w-full rounded-xl border border-line bg-ink px-3 py-2 text-ash"
                >
                  <option value="todo">To do</option>
                  <option value="in_progress">In progress</option>
                  <option value="blocked">Blocked</option>
                  <option value="done">Done</option>
                </select>
              </label>
              <label className="space-y-2">
                Due date (optional)
                <input
                  type="date"
                  name="dueDate"
                  className="w-full rounded-xl border border-line bg-ink px-3 py-2 text-ash"
                />
              </label>
            </div>
            <button
              type="submit"
              className="btn-animate btn-secondary rounded-full px-4 py-2 text-[0.65rem] uppercase tracking-[0.2em]"
            >
              Add work item
            </button>
          </form>

          <form
            action={createTerm}
            className="surface-card space-y-4 rounded-2xl border border-line/80 bg-soft p-6"
          >
            <h2 className="text-sm uppercase tracking-[0.2em] text-slate">
              Add contract terms
            </h2>
            <div className="grid gap-3 text-sm text-slate">
              <label className="space-y-2">
                Engagement
                <select
                  name="engagementId"
                  required
                  className="w-full rounded-xl border border-line bg-ink px-3 py-2 text-ash"
                >
                  <option value="">Select engagement</option>
                  {engagements.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.title}
                    </option>
                  ))}
                </select>
              </label>
              <label className="space-y-2">
                Term title
                <input
                  name="title"
                  required
                  className="w-full rounded-xl border border-line bg-ink px-3 py-2 text-ash"
                />
              </label>
              <label className="space-y-2">
                Summary
                <textarea
                  name="summary"
                  required
                  rows={3}
                  className="w-full rounded-xl border border-line bg-ink px-3 py-2 text-ash"
                />
              </label>
              <label className="space-y-2">
                Status
                <select
                  name="status"
                  className="w-full rounded-xl border border-line bg-ink px-3 py-2 text-ash"
                >
                  <option value="draft">Draft</option>
                  <option value="active">Active</option>
                  <option value="superseded">Superseded</option>
                </select>
              </label>
            </div>
            <button
              type="submit"
              className="btn-animate btn-secondary rounded-full px-4 py-2 text-[0.65rem] uppercase tracking-[0.2em]"
            >
              Add contract term
            </button>
          </form>
        </div>
      )}

      {engagementSummaries.length === 0 ? (
        <div className="surface-card rounded-2xl border border-line/80 bg-soft p-6 text-sm text-muted">
          No HR data yet. Engagement HR records will appear here as they are
          created.
        </div>
      ) : (
        <div className="space-y-4">
          {engagementSummaries.map((summary) => {
            const engagement = summary.engagement;
            const engagementMembers = membersByEngagement[engagement.id] ?? [];
            const engagementTasks = tasksByEngagement[engagement.id] ?? [];
            const engagementEntries = entriesByEngagement[engagement.id] ?? [];
            const engagementTerms = termsByEngagement[engagement.id] ?? [];

            return (
              <div
                key={engagement.id}
                className="surface-card rounded-2xl border border-line/80 bg-soft p-6"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="text-lg font-semibold text-ash">
                      {engagement.title}
                    </div>
                    <div className="text-xs text-slate">
                      {engagement.serviceSlug ?? "General engagement"}
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-3 text-xs uppercase tracking-[0.2em] text-slate">
                    {isLucienStaff && (
                      <>
                        <span className="rounded-full border border-line px-3 py-1">
                          {engagement.stage.replace("_", " ")}
                        </span>
                        <span className="rounded-full border border-line px-3 py-1">
                          {engagement.status.replace("_", " ")}
                        </span>
                      </>
                    )}
                    {isLucienStaff && (
                      <span className="rounded-full border border-line px-3 py-1">
                        {summary.completedTasks}/{summary.totalTasks || 0} tasks
                      </span>
                    )}
                    <span className="rounded-full border border-line px-3 py-1">
                      {summary.hoursLogged.toFixed(1)}h logged
                    </span>
                  </div>
                </div>

                <div className="mt-6 grid gap-6 md:grid-cols-2">
                  <div className="space-y-3 text-sm text-muted">
                    <h3 className="text-xs uppercase tracking-[0.2em] text-slate">
                      People assigned
                    </h3>
                    {engagementMembers.length === 0 ? (
                      <p>No assignments recorded.</p>
                    ) : (
                      <ul className="space-y-2">
                        {engagementMembers.map((member) => (
                          <li key={member.id}>
                            <span className="text-ash">
                              {member.user.name || member.user.email}
                            </span>{" "}
                            — {member.roleTitle}
                            {member.allocationHours
                              ? ` (${member.allocationHours}h/week)`
                              : ""}
                            {isLucienStaff && member.rateHourly
                              ? ` · €${member.rateHourly}/hr`
                              : ""}
                            {isLucienStaff && (member.startDate || member.endDate)
                              ? ` · ${
                                  member.startDate
                                    ? formatDateShort(member.startDate)
                                    : "Start TBD"
                                } → ${
                                  member.endDate
                                    ? formatDateShort(member.endDate)
                                    : "Ongoing"
                                }`
                              : ""}
                            {isLucienStaff && !member.clientVisible
                              ? " · Internal only"
                              : ""}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                  <div className="space-y-3 text-sm text-muted">
                    <h3 className="text-xs uppercase tracking-[0.2em] text-slate">
                      Time tracking
                    </h3>
                    {isLucienStaff ? (
                      engagementEntries.length === 0 ? (
                        <p>No time entries yet.</p>
                      ) : (
                        <ul className="space-y-2">
                          {engagementEntries.slice(0, 4).map((entry) => (
                            <li key={entry.id}>
                              <span className="text-ash">
                                {entry.user.name || entry.user.email}
                              </span>{" "}
                              — {entry.hours}h on{" "}
                              {formatDateShort(entry.entryDate)}
                              {entry.roleTitle ? ` (${entry.roleTitle})` : ""}
                              {` · ${entry.approvedAt ? "Approved" : "Pending"}`}
                            </li>
                          ))}
                        </ul>
                      )
                    ) : engagementEntries.length === 0 ? (
                      <p>No time entries yet.</p>
                    ) : (
                      <div className="space-y-1">
                        <div>
                          Total hours: {summary.hoursLogged.toFixed(1)}h
                        </div>
                        <div>
                          Latest entry:{" "}
                          {summary.latestEntryDate
                            ? formatDateShort(summary.latestEntryDate)
                            : "—"}
                        </div>
                      </div>
                    )}
                  </div>
                  {isLucienStaff && (
                    <div className="space-y-3 text-sm text-muted">
                      <h3 className="text-xs uppercase tracking-[0.2em] text-slate">
                        Work items
                      </h3>
                      {engagementTasks.length === 0 ? (
                        <p>No work items recorded.</p>
                      ) : (
                        <ul className="space-y-2">
                          {engagementTasks.slice(0, 4).map((task) => (
                            <li key={task.id}>
                              <span className="text-ash">{task.title}</span>{" "}
                              — {task.status.replace("_", " ")}
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  )}
                  {isLucienStaff && (
                    <div className="space-y-3 text-sm text-muted">
                      <h3 className="text-xs uppercase tracking-[0.2em] text-slate">
                        Contract terms
                      </h3>
                      {engagementTerms.length === 0 ? (
                        <p>No contract terms recorded.</p>
                      ) : (
                        <ul className="space-y-2">
                          {engagementTerms.slice(0, 3).map((term) => (
                            <li key={term.id}>
                              <span className="text-ash">{term.title}</span>{" "}
                              — {term.status}
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
