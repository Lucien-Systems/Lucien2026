"use client";

import { useState } from "react";
import { services } from "@/content/services";

const engagementOptions = [
  "Audit",
  "Architecture",
  "Build",
  "Operate",
  "Not sure yet",
];

const timelineOptions = [
  "2-4 weeks",
  "6-12 weeks",
  "3-6 months",
  "Flexible",
];

type InquiryFormProps = {
  initialService?: string;
  purchaseType?: string;
};

export function InquiryForm({
  initialService = "",
  purchaseType = "quote",
}: InquiryFormProps) {
  const [status, setStatus] = useState<
    "idle" | "submitting" | "success" | "error"
  >("idle");
  const [service, setService] = useState(initialService);
  const selectedService = services.find((item) => item.slug === service);
  const showEngagement = selectedService?.intakeFieldsOverrides?.engagement !== false;
  const showTimeline = selectedService?.intakeFieldsOverrides?.timeline !== false;
  const [errors, setErrors] = useState<Record<string, string[]>>({});
  const [receiptId, setReceiptId] = useState<string | null>(null);

  const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setStatus("submitting");
    setErrors({});
    setReceiptId(null);

    const formData = new FormData(event.currentTarget);
    const consent = formData.get("consent") === "on";
    const payload = Object.fromEntries(formData.entries());

    try {
      const response = await fetch("/api/inquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...payload,
          serviceSlug: service,
          consent,
          purchaseType,
        }),
      });
      const data = await response.json();

      if (response.status === 202 && data?.ok) {
        setStatus("success");
        setReceiptId(data.id ?? null);
        event.currentTarget.reset();
        setService("");
      } else if (response.status === 400 && data?.errors) {
        setStatus("error");
        setErrors(data.errors);
      } else {
        setStatus("error");
      }
    } catch {
      setStatus("error");
    }
  };

  return (
    <form
      onSubmit={onSubmit}
      className="space-y-6 rounded-2xl border border-line/80 bg-soft p-6"
    >
      {status === "success" && (
        <div className="rounded-2xl border border-line/80 bg-ink p-4 text-sm text-ash">
          <p>Inquiry received. We will review securely.</p>
          {receiptId && (
            <p className="mt-2 text-xs text-muted">Reference ID: {receiptId}</p>
          )}
        </div>
      )}
      <div className="grid gap-4 md:grid-cols-2">
        <label className="space-y-2 text-sm text-slate">
          Name
          <input
            name="name"
            required
            aria-invalid={Boolean(errors.name?.length)}
            className="w-full rounded-xl border border-line bg-ink px-4 py-2 text-ash"
          />
          {errors.name?.[0] && (
            <p className="text-xs text-[#E5A4A4]">{errors.name[0]}</p>
          )}
        </label>
        <label className="space-y-2 text-sm text-slate">
          Work email
          <input
            type="email"
            name="email"
            required
            aria-invalid={Boolean(errors.email?.length)}
            className="w-full rounded-xl border border-line bg-ink px-4 py-2 text-ash"
          />
          {errors.email?.[0] && (
            <p className="text-xs text-[#E5A4A4]">{errors.email[0]}</p>
          )}
        </label>
        <label className="space-y-2 text-sm text-slate">
          Organization
          <input
            name="organization"
            required
            aria-invalid={Boolean(errors.organization?.length)}
            className="w-full rounded-xl border border-line bg-ink px-4 py-2 text-ash"
          />
          {errors.organization?.[0] && (
            <p className="text-xs text-[#E5A4A4]">
              {errors.organization[0]}
            </p>
          )}
        </label>
        <label className="space-y-2 text-sm text-slate">
          Role
          <input
            name="role"
            aria-invalid={Boolean(errors.role?.length)}
            className="w-full rounded-xl border border-line bg-ink px-4 py-2 text-ash"
          />
          {errors.role?.[0] && (
            <p className="text-xs text-[#E5A4A4]">{errors.role[0]}</p>
          )}
        </label>
        <label className="space-y-2 text-sm text-slate">
          Service of interest
          <select
            name="serviceSlug"
            value={service}
            onChange={(event) => setService(event.target.value)}
            aria-invalid={Boolean(errors.serviceSlug?.length)}
            className="w-full rounded-xl border border-line bg-ink px-4 py-2 text-ash"
          >
            <option value="">Select a service</option>
            {services.map((item) => (
              <option key={item.slug} value={item.slug}>
                {item.title}
              </option>
            ))}
          </select>
          {errors.serviceSlug?.[0] && (
            <p className="text-xs text-[#E5A4A4]">{errors.serviceSlug[0]}</p>
          )}
        </label>
        {showEngagement && (
          <label className="space-y-2 text-sm text-slate">
            Engagement type
            <select
              name="engagement"
              aria-invalid={Boolean(errors.engagement?.length)}
              className="w-full rounded-xl border border-line bg-ink px-4 py-2 text-ash"
            >
              {engagementOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
            {errors.engagement?.[0] && (
              <p className="text-xs text-[#E5A4A4]">{errors.engagement[0]}</p>
            )}
          </label>
        )}
        {showTimeline && (
          <label className="space-y-2 text-sm text-slate">
            Timeline
            <select
              name="timeline"
              aria-invalid={Boolean(errors.timeline?.length)}
              className="w-full rounded-xl border border-line bg-ink px-4 py-2 text-ash"
            >
              {timelineOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
            {errors.timeline?.[0] && (
              <p className="text-xs text-[#E5A4A4]">{errors.timeline[0]}</p>
            )}
          </label>
        )}
      </div>
      <label className="space-y-2 text-sm text-slate">
        Inquiry details
        <textarea
          name="message"
          required
          rows={5}
          aria-invalid={Boolean(errors.message?.length)}
          className="w-full rounded-xl border border-line bg-ink px-4 py-2 text-ash"
          placeholder="Share context, objectives, constraints, and any urgency."
        />
        {errors.message?.[0] && (
          <p className="text-xs text-[#E5A4A4]">{errors.message[0]}</p>
        )}
      </label>
      <label className="hidden" aria-hidden="true">
        Website
        <input name="website" tabIndex={-1} autoComplete="off" />
      </label>
      <label className="flex items-start gap-3 text-sm text-slate">
        <input
          type="checkbox"
          name="consent"
          required
          aria-invalid={Boolean(errors.consent?.length)}
          className="mt-1 h-4 w-4 accent-ash"
        />
        <span>
          I confirm this inquiry is lawful and does not request restricted
          instructions.
        </span>
      </label>
      {errors.consent?.[0] && (
        <p className="text-xs text-[#E5A4A4]">{errors.consent[0]}</p>
      )}
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <p className="text-xs text-muted">
          This form is for secure inquiries only. We do not promise response
          times.
        </p>
        <button
          type="submit"
          disabled={status === "submitting"}
          className="btn-animate btn-primary rounded-full px-6 py-2 text-xs uppercase tracking-[0.2em]"
        >
          {status === "submitting" ? "Submitting" : "Send inquiry"}
        </button>
      </div>
      {status === "error" && (
        <div aria-live="polite" className="text-xs text-[#E5A4A4]">
          We could not submit the inquiry. Please review the form and try again.
        </div>
      )}
    </form>
  );
}
