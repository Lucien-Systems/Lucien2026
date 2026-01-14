import Link from "next/link";
import type { Service } from "@/content/services";
import { MotionIn } from "@/components/MotionIn";
import { getPricingLabel } from "@/lib/commerce";

type ServiceCardProps = {
  service: Service;
  onCompareToggle?: (slug: string) => void;
  isCompared?: boolean;
};

export function ServiceCard({
  service,
  onCompareToggle,
  isCompared = false,
}: ServiceCardProps) {
  const pricingLabel = getPricingLabel(service);

  return (
    <MotionIn hover className="h-full">
      <div className="card-animate flex h-full flex-col justify-between rounded-2xl border border-line/80 bg-soft p-6 transition hover:border-slate">
        <div className="space-y-4">
          <div className="text-xs uppercase tracking-[0.2em] text-slate">
            {service.domains.join(" / ")}
          </div>
          <Link href={`/marketplace/${service.slug}`}>
            <h3 className="text-lg font-semibold text-ash transition hover:text-ash">
              {service.title}
            </h3>
          </Link>
          <p className="text-sm text-muted">{service.outcome}</p>
          <div className="text-sm font-semibold text-ash">{pricingLabel}</div>
        </div>
        <div className="mt-6 space-y-4">
          <div className="flex flex-wrap gap-2 text-[0.65rem] uppercase tracking-[0.2em] text-slate">
            <span className="rounded-full border border-line px-3 py-1">
              {service.typicalDuration}
            </span>
            {service.engagementTypes.map((type) => (
              <span
                key={type}
                className="rounded-full border border-line px-3 py-1"
              >
                {type}
              </span>
            ))}
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href={`/marketplace/${service.slug}`}
              className="btn-animate btn-secondary rounded-full px-4 py-2 text-[0.65rem] uppercase tracking-[0.2em]"
            >
              View details
            </Link>
            {onCompareToggle && (
              <button
                type="button"
                onClick={() => onCompareToggle(service.slug)}
                className="btn-animate btn-secondary rounded-full px-4 py-2 text-[0.65rem] uppercase tracking-[0.2em]"
              >
                {isCompared ? "Remove" : "Compare"}
              </button>
            )}
          </div>
        </div>
      </div>
    </MotionIn>
  );
}
