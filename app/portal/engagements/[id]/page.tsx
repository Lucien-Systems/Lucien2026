import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { formatBytes, formatDateShort } from "@/lib/format";
import { requireLucienStaff, requirePortalSession } from "@/lib/portal";
import { logAuditEvent } from "@/lib/audit";
import { createNotifications } from "@/lib/notifications";
import { DocumentUploader } from "@/components/portal/DocumentUploader";

const stageOrder = [
  "triage",
  "scope_pack",
  "sow",
  "delivery",
  "handover",
  "ongoing",
  "closed",
];

const stageLabels: Record<string, string> = {
  triage: "Triage",
  scope_pack: "Scope pack",
  sow: "SOW",
  delivery: "Delivery",
  handover: "Handover",
  ongoing: "Ongoing",
  closed: "Closed",
};

const statusLabels: Record<string, string> = {
  on_track: "On track",
  at_risk: "At risk",
  blocked: "Blocked",
  completed: "Completed",
};

const milestoneStatusLabels: Record<string, string> = {
  planned: "Planned",
  in_progress: "In progress",
  complete: "Complete",
};

const deliverableStatusLabels: Record<string, string> = {
  draft: "Draft",
  review: "In review",
  approved: "Approved",
};

const dateOrNull = (value?: string | null) => {
  if (!value) return null;
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
};

export default async function EngagementDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await requirePortalSession();
  const isStaff =
    session.user.role === "lucien_admin" ||
    session.user.role === "lucien_operator";

  const engagement = await prisma.engagement.findFirst({
    where: isStaff
      ? { id }
      : {
          id,
          orgId: session.user.orgId,
        },
    include: {
      inquiry: true,
      owner: true,
      documents: true,
      milestones: { orderBy: { order: "asc" } },
      deliverables: {
        orderBy: { createdAt: "asc" },
        include: { document: true },
      },
    },
  });

  if (!engagement) {
    notFound();
  }

  const engagementId = engagement.id;
  const engagementOrgId = engagement.orgId;

  const staffUsers = isStaff
    ? await prisma.user.findMany({
        where: { role: { in: ["lucien_admin", "lucien_operator"] } },
        orderBy: { email: "asc" },
      })
    : [];

  async function updateEngagement(formData: FormData) {
    "use server";

    const session = await requirePortalSession();
    requireLucienStaff(session.user.role);

    const schema = z.object({
      stage: z.enum(["triage", "scope_pack", "sow", "delivery", "handover", "ongoing", "closed"]),
      status: z.enum(["on_track", "at_risk", "blocked", "completed"]),
      startDate: z.string().optional().nullable(),
      targetDate: z.string().optional().nullable(),
      ownerId: z.string().optional().nullable(),
      procurementRef: z.string().optional().nullable(),
    });

    const parsed = schema.parse({
      stage: formData.get("stage"),
      status: formData.get("status"),
      startDate: formData.get("startDate"),
      targetDate: formData.get("targetDate"),
      ownerId: formData.get("ownerId"),
      procurementRef: formData.get("procurementRef"),
    });

    await prisma.engagement.update({
      where: { id: engagementId },
      data: {
        stage: parsed.stage,
        status: parsed.status,
        startDate: dateOrNull(parsed.startDate) ?? null,
        targetDate: dateOrNull(parsed.targetDate) ?? null,
        ownerId: parsed.ownerId || null,
        procurementRef: parsed.procurementRef || null,
      },
    });

    await logAuditEvent({
      orgId: engagementOrgId,
      userId: session.user.id,
      action: "engagement_updated",
      resourceType: "engagement",
      resourceId: engagementId,
    });

    redirect(`/portal/engagements/${engagementId}`);
  }

  async function createMilestone(formData: FormData) {
    "use server";

    const session = await requirePortalSession();
    requireLucienStaff(session.user.role);

    const schema = z.object({
      title: z.string().min(2),
      dueDate: z.string().optional().nullable(),
    });

    const parsed = schema.parse({
      title: formData.get("title"),
      dueDate: formData.get("dueDate"),
    });

    const order = await prisma.milestone.count({
      where: { engagementId },
    });

    await prisma.milestone.create({
      data: {
        orgId: engagementOrgId,
        engagementId,
        title: parsed.title,
        dueDate: dateOrNull(parsed.dueDate),
        order,
      },
    });

    redirect(`/portal/engagements/${engagementId}`);
  }

  async function updateMilestone(formData: FormData) {
    "use server";

    const session = await requirePortalSession();
    requireLucienStaff(session.user.role);

    const schema = z.object({
      milestoneId: z.string().min(1),
      status: z.enum(["planned", "in_progress", "complete"]),
      dueDate: z.string().optional().nullable(),
    });

    const parsed = schema.parse({
      milestoneId: formData.get("milestoneId"),
      status: formData.get("status"),
      dueDate: formData.get("dueDate"),
    });

    const milestone = await prisma.milestone.findUnique({
      where: { id: parsed.milestoneId },
    });

    if (!milestone || milestone.engagementId !== engagementId) {
      notFound();
    }

    await prisma.milestone.update({
      where: { id: parsed.milestoneId },
      data: {
        status: parsed.status,
        dueDate: dateOrNull(parsed.dueDate),
      },
    });

    redirect(`/portal/engagements/${engagementId}`);
  }

  async function createDeliverable(formData: FormData) {
    "use server";

    const session = await requirePortalSession();
    requireLucienStaff(session.user.role);

    const schema = z.object({
      title: z.string().min(2),
    });

    const parsed = schema.parse({
      title: formData.get("title"),
    });

    await prisma.deliverable.create({
      data: {
        orgId: engagementOrgId,
        engagementId,
        title: parsed.title,
      },
    });

    redirect(`/portal/engagements/${engagementId}`);
  }

  async function updateDeliverable(formData: FormData) {
    "use server";

    const session = await requirePortalSession();
    requireLucienStaff(session.user.role);

    const schema = z.object({
      deliverableId: z.string().min(1),
      status: z.enum(["draft", "review", "approved"]),
    });

    const parsed = schema.parse({
      deliverableId: formData.get("deliverableId"),
      status: formData.get("status"),
    });

    const deliverable = await prisma.deliverable.findUnique({
      where: { id: parsed.deliverableId },
    });

    if (!deliverable || deliverable.engagementId !== engagementId) {
      notFound();
    }

    await prisma.deliverable.update({
      where: { id: parsed.deliverableId },
      data: {
        status: parsed.status,
      },
    });

    redirect(`/portal/engagements/${engagementId}`);
  }

  async function approveDeliverable(formData: FormData) {
    "use server";

    const session = await requirePortalSession();
    const schema = z.object({
      deliverableId: z.string().min(1),
      approvalNote: z.string().max(240).optional().nullable(),
    });

    const parsed = schema.parse({
      deliverableId: formData.get("deliverableId"),
      approvalNote: formData.get("approvalNote"),
    });

    const deliverable = await prisma.deliverable.findUnique({
      where: { id: parsed.deliverableId },
    });

    if (!deliverable || deliverable.orgId !== session.user.orgId) {
      notFound();
    }

    await prisma.deliverable.update({
      where: { id: parsed.deliverableId },
      data: {
        status: "approved",
        approvedAt: new Date(),
        approvedById: session.user.id,
        approvalNote: parsed.approvalNote || null,
      },
    });

    await logAuditEvent({
      orgId: deliverable.orgId,
      userId: session.user.id,
      action: "deliverable_approved",
      resourceType: "deliverable",
      resourceId: deliverable.id,
    });

    await createNotifications({
      orgId: deliverable.orgId,
      recipientRoles: ["lucien_admin", "lucien_operator"],
      type: "deliverable_approved",
      title: "Deliverable approved",
      body: `${deliverable.title} was approved by the client.`,
      entityType: "deliverable",
      entityId: deliverable.id,
    });

    redirect(`/portal/engagements/${engagementId}`);
  }

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <p className="text-xs uppercase tracking-[0.3em] text-slate">
          Engagement workspace
        </p>
        <h1 className="text-2xl font-semibold text-ash">{engagement.title}</h1>
        <p className="text-sm text-muted">
          Service: {engagement.serviceSlug ?? "Custom engagement"}
        </p>
      </div>

      <section className="rounded-2xl border border-line/80 bg-soft p-6">
        <h2 className="text-sm uppercase tracking-[0.2em] text-slate">
          Overview
        </h2>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          <div>
            <div className="text-xs text-slate">Stage</div>
            <div className="text-lg font-semibold text-ash">
              {stageLabels[engagement.stage] ?? engagement.stage}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate">Status</div>
            <div className="text-lg font-semibold text-ash">
              {statusLabels[engagement.status] ?? engagement.status}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate">Next step</div>
            <div className="text-sm text-ash">
              {engagement.stage === "triage"
                ? "Scope pack is being prepared."
                : engagement.stage === "scope_pack"
                  ? "Scope pack review and alignment."
                  : engagement.stage === "sow"
                    ? "SOW confirmation and procurement alignment."
                    : engagement.stage === "delivery"
                      ? "Delivery milestones in progress."
                      : engagement.stage === "handover"
                        ? "Handover and readiness review."
                        : engagement.stage === "ongoing"
                          ? "Ongoing assurance and oversight."
                          : "Engagement complete."}
            </div>
          </div>
        </div>
        <div className="mt-6 flex flex-wrap gap-2">
          {stageOrder.map((stage) => (
            <span
              key={stage}
              className={`rounded-full border px-3 py-1 text-xs uppercase tracking-[0.2em] ${
                stage === engagement.stage
                  ? "border-slate text-ash"
                  : "border-line text-slate"
              }`}
            >
              {stageLabels[stage]}
            </span>
          ))}
        </div>
      </section>

      {isStaff && (
        <section className="rounded-2xl border border-line/80 bg-soft p-6">
          <h2 className="text-sm uppercase tracking-[0.2em] text-slate">
            Engagement controls
          </h2>
          <form action={updateEngagement} className="mt-4 grid gap-4 md:grid-cols-2">
            <label className="space-y-2 text-sm text-slate">
              Stage
              <select
                name="stage"
                defaultValue={engagement.stage}
                className="w-full rounded-xl border border-line bg-ink px-4 py-2 text-ash"
              >
                {stageOrder.map((stage) => (
                  <option key={stage} value={stage}>
                    {stageLabels[stage]}
                  </option>
                ))}
              </select>
            </label>
            <label className="space-y-2 text-sm text-slate">
              Status
              <select
                name="status"
                defaultValue={engagement.status}
                className="w-full rounded-xl border border-line bg-ink px-4 py-2 text-ash"
              >
                {Object.keys(statusLabels).map((status) => (
                  <option key={status} value={status}>
                    {statusLabels[status]}
                  </option>
                ))}
              </select>
            </label>
            <label className="space-y-2 text-sm text-slate">
              Start date
              <input
                type="date"
                name="startDate"
                defaultValue={
                  engagement.startDate
                    ? engagement.startDate.toISOString().slice(0, 10)
                    : ""
                }
                className="w-full rounded-xl border border-line bg-ink px-4 py-2 text-ash"
              />
            </label>
            <label className="space-y-2 text-sm text-slate">
              Target date
              <input
                type="date"
                name="targetDate"
                defaultValue={
                  engagement.targetDate
                    ? engagement.targetDate.toISOString().slice(0, 10)
                    : ""
                }
                className="w-full rounded-xl border border-line bg-ink px-4 py-2 text-ash"
              />
            </label>
            <label className="space-y-2 text-sm text-slate">
              Owner
              <select
                name="ownerId"
                defaultValue={engagement.ownerId ?? ""}
                className="w-full rounded-xl border border-line bg-ink px-4 py-2 text-ash"
              >
                <option value="">Unassigned</option>
                {staffUsers.map((user) => (
                  <option key={user.id} value={user.id}>
                    {user.email}
                  </option>
                ))}
              </select>
            </label>
            <label className="space-y-2 text-sm text-slate">
              Procurement reference
              <input
                name="procurementRef"
                defaultValue={engagement.procurementRef ?? ""}
                className="w-full rounded-xl border border-line bg-ink px-4 py-2 text-ash"
                placeholder="PO / RFP / internal ref"
              />
            </label>
            <div className="flex items-end">
              <button
                type="submit"
                className="btn-animate btn-primary rounded-full px-6 py-2 text-xs uppercase tracking-[0.2em]"
              >
                Save changes
              </button>
            </div>
          </form>
        </section>
      )}

      <section className="rounded-2xl border border-line/80 bg-soft p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-sm uppercase tracking-[0.2em] text-slate">
            Milestones
          </h2>
          {isStaff && (
            <form action={createMilestone} className="flex flex-wrap gap-2">
              <input
                name="title"
                placeholder="New milestone"
                className="rounded-full border border-line bg-ink px-3 py-2 text-xs text-ash"
              />
              <input
                type="date"
                name="dueDate"
                className="rounded-full border border-line bg-ink px-3 py-2 text-xs text-ash"
              />
              <button
                type="submit"
                className="btn-animate btn-secondary rounded-full px-4 py-2 text-xs uppercase tracking-[0.2em]"
              >
                Add
              </button>
            </form>
          )}
        </div>
        {engagement.milestones.length === 0 ? (
          <p className="mt-4 text-sm text-muted">No milestones yet.</p>
        ) : (
          <div className="mt-4 space-y-3 text-sm text-muted">
            {engagement.milestones.map((milestone) => (
              <div
                key={milestone.id}
                className="flex flex-col gap-2 rounded-xl border border-line/80 bg-ink px-4 py-3 md:flex-row md:items-center md:justify-between"
              >
                <div>
                  <div className="text-ash">{milestone.title}</div>
                  <div className="text-xs text-slate">
                    {milestone.dueDate
                      ? `Due ${formatDateShort(milestone.dueDate)}`
                      : "No due date"}
                  </div>
                </div>
                {isStaff ? (
                  <form action={updateMilestone} className="flex flex-wrap gap-2">
                    <input type="hidden" name="milestoneId" value={milestone.id} />
                    <select
                      name="status"
                      defaultValue={milestone.status}
                      className="rounded-full border border-line bg-ink px-3 py-1 text-xs text-ash"
                    >
                      {Object.keys(milestoneStatusLabels).map((status) => (
                        <option key={status} value={status}>
                          {milestoneStatusLabels[status]}
                        </option>
                      ))}
                    </select>
                    <input
                      type="date"
                      name="dueDate"
                      defaultValue={
                        milestone.dueDate
                          ? milestone.dueDate.toISOString().slice(0, 10)
                          : ""
                      }
                      className="rounded-full border border-line bg-ink px-3 py-1 text-xs text-ash"
                    />
                    <button
                      type="submit"
                      className="btn-animate rounded-full border border-line px-3 py-1 text-xs uppercase tracking-[0.2em] text-slate"
                    >
                      Update
                    </button>
                  </form>
                ) : (
                  <span className="text-xs uppercase tracking-[0.2em] text-slate">
                    {milestoneStatusLabels[milestone.status]}
                  </span>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="rounded-2xl border border-line/80 bg-soft p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-sm uppercase tracking-[0.2em] text-slate">
            Deliverables
          </h2>
          {isStaff && (
            <form action={createDeliverable} className="flex flex-wrap gap-2">
              <input
                name="title"
                placeholder="New deliverable"
                className="rounded-full border border-line bg-ink px-3 py-2 text-xs text-ash"
              />
              <button
                type="submit"
                className="btn-animate btn-secondary rounded-full px-4 py-2 text-xs uppercase tracking-[0.2em]"
              >
                Add
              </button>
            </form>
          )}
        </div>
        {engagement.deliverables.length === 0 ? (
          <p className="mt-4 text-sm text-muted">No deliverables yet.</p>
        ) : (
          <div className="mt-4 space-y-3 text-sm text-muted">
            {engagement.deliverables.map((deliverable) => (
              <div
                key={deliverable.id}
                className="flex flex-col gap-3 rounded-xl border border-line/80 bg-ink px-4 py-3"
              >
                <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
                  <div>
                    <div className="text-ash">{deliverable.title}</div>
                    <div className="text-xs text-slate">
                      {deliverable.document?.name ?? "No document attached"}
                    </div>
                  </div>
                  <div className="text-xs uppercase tracking-[0.2em] text-slate">
                    {deliverableStatusLabels[deliverable.status]}
                  </div>
                </div>
                {isStaff ? (
                  <form action={updateDeliverable} className="flex flex-wrap gap-2">
                    <input type="hidden" name="deliverableId" value={deliverable.id} />
                    <select
                      name="status"
                      defaultValue={deliverable.status}
                      className="rounded-full border border-line bg-ink px-3 py-1 text-xs text-ash"
                    >
                      {Object.keys(deliverableStatusLabels).map((status) => (
                        <option key={status} value={status}>
                          {deliverableStatusLabels[status]}
                        </option>
                      ))}
                    </select>
                    <button
                      type="submit"
                      className="btn-animate rounded-full border border-line px-3 py-1 text-xs uppercase tracking-[0.2em] text-slate"
                    >
                      Update
                    </button>
                  </form>
                ) : deliverable.status !== "approved" ? (
                  <form action={approveDeliverable} className="flex flex-col gap-2">
                    <input type="hidden" name="deliverableId" value={deliverable.id} />
                    <input
                      name="approvalNote"
                      placeholder="Approval note (optional)"
                      maxLength={240}
                      className="w-full rounded-full border border-line bg-ink px-3 py-1 text-xs text-ash"
                    />
                    <button
                      type="submit"
                      className="btn-animate btn-primary rounded-full px-4 py-2 text-xs uppercase tracking-[0.2em]"
                    >
                      Approve deliverable
                    </button>
                  </form>
                ) : null}
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="rounded-2xl border border-line/80 bg-soft p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-sm uppercase tracking-[0.2em] text-slate">
            Documents
          </h2>
          <Link
            href="/portal/documents"
            className="text-xs uppercase tracking-[0.2em] text-slate"
          >
            View all
          </Link>
        </div>
        {engagement.documents.length === 0 ? (
          <p className="mt-4 text-sm text-muted">
            No documents added yet. Upload deliverables or agreements to share
            with the client.
          </p>
        ) : (
          <div className="mt-4 space-y-3 text-sm text-muted">
            {engagement.documents.map((doc) => (
              <div
                key={doc.id}
                className="flex flex-col gap-2 rounded-xl border border-line/80 bg-ink px-4 py-3 md:flex-row md:items-center md:justify-between"
              >
                <div>
                  <div className="text-ash">{doc.name}</div>
                  <div className="text-xs text-slate">
                    {doc.category} · {formatBytes(doc.size)}
                  </div>
                </div>
                <div className="flex items-center gap-3 text-xs">
                  <span className="text-slate">
                    {formatDateShort(doc.createdAt)}
                  </span>
                  <Link
                    href={`/api/portal/documents/${doc.id}/download`}
                    className="btn-animate btn-secondary rounded-full px-4 py-2 text-xs uppercase tracking-[0.2em]"
                  >
                    Download
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
        <div className="mt-6">
          {isStaff ? (
            <DocumentUploader engagementId={engagementId} />
          ) : (
            <DocumentUploader
              engagementId={engagementId}
              allowedCategories={["client_input", "evidence"]}
              accept=".pdf,.docx,.png,.jpg,.jpeg"
            />
          )}
        </div>
      </section>
    </div>
  );
}
