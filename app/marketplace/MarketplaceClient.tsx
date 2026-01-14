"use client";

import { useMemo } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { services } from "@/content/services";
import { getPricingLabel } from "@/lib/commerce";
import { ServiceFilters } from "@/components/ServiceFilters";
import { ServiceCard } from "@/components/ServiceCard";

export function MarketplaceClient() {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();

  const filteredServices = useMemo(() => {
    const getValues = (key: string) => {
      const value = searchParams.get(key);
      return value
        ? value.split(",").map((item) => item.trim()).filter(Boolean)
        : [];
    };

    const domain = getValues("domain");
    const engagement = getValues("engagement");
    const industry = getValues("industry");
    const urgency = getValues("urgency");
    const query = searchParams.get("query")?.toLowerCase() ?? "";

    return services.filter((service) => {
      const domainMatch =
        domain.length === 0 ||
        domain.some((item) => service.domains.includes(item));
      const engagementMatch =
        engagement.length === 0 ||
        engagement.some((item) => service.engagementTypes.includes(item));
      const industryMatch =
        industry.length === 0 ||
        industry.some((item) => service.industries.includes(item));
      const urgencyMatch =
        urgency.length === 0 ||
        urgency.some((item) => service.urgency.includes(item));
      const queryMatch =
        query.length === 0 ||
        service.title.toLowerCase().includes(query) ||
        service.outcome.toLowerCase().includes(query) ||
        service.tags.join(" ").toLowerCase().includes(query);

      return (
        domainMatch &&
        engagementMatch &&
        industryMatch &&
        urgencyMatch &&
        queryMatch
      );
    });
  }, [searchParams]);

  const compare = useMemo(() => {
    const value = searchParams.get("compare");
    if (!value) return [];
    return value
      .split(",")
      .map((slug) => slug.trim())
      .filter(Boolean)
      .slice(0, 3);
  }, [searchParams]);

  const updateCompare = (next: string[]) => {
    const params = new URLSearchParams(searchParams.toString());
    if (next.length === 0) {
      params.delete("compare");
    } else {
      params.set("compare", next.join(","));
    }
    const query = params.toString();
    router.replace(`${pathname}${query ? `?${query}` : ""}`, {
      scroll: false,
    });
  };

  const toggleCompare = (slug: string) => {
    const set = new Set(compare);
    if (set.has(slug)) {
      set.delete(slug);
    } else if (set.size < 3) {
      set.add(slug);
    }
    updateCompare(Array.from(set));
  };

  const compareServices = services.filter((service) =>
    compare.includes(service.slug),
  );

  return (
    <div className="grid gap-10 lg:grid-cols-[280px_1fr]">
      <ServiceFilters />
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-sm uppercase tracking-[0.2em] text-slate">
            {filteredServices.length} services
          </h2>
        </div>
        {compareServices.length > 0 && (
          <div className="rounded-2xl border border-line/80 bg-soft p-6">
            <div className="flex items-center justify-between">
              <h3 className="text-sm uppercase tracking-[0.2em] text-slate">
                Compare ({compareServices.length}/3)
              </h3>
              <button
                type="button"
                onClick={() => updateCompare([])}
                className="btn-animate text-xs uppercase tracking-[0.2em] text-slate transition hover:text-ash"
              >
                Clear
              </button>
            </div>
            <div className="mt-4 grid gap-4 lg:grid-cols-3">
              {compareServices.map((service) => (
                <div
                  key={service.slug}
                  className="card-animate rounded-2xl border border-line/80 bg-ink p-4"
                >
                  <div className="text-xs uppercase tracking-[0.2em] text-slate">
                    {service.title}
                  </div>
                  <p className="mt-2 text-sm text-muted">
                    {getPricingLabel(service)}
                  </p>
                  <ul className="mt-3 space-y-2 text-xs text-muted">
                    <li>Duration: {service.typicalDuration}</li>
                    <li>Delivery: {service.deliveryWindow}</li>
                    <li>Engagement: {service.engagementTypes.join(", ")}</li>
                  </ul>
                </div>
              ))}
            </div>
          </div>
        )}
        {filteredServices.length === 0 ? (
          <div className="rounded-2xl border border-line/80 bg-soft p-8 text-sm text-muted">
            <p>
              No services match the current filters. Adjust the selections to
              broaden your view.
            </p>
            <button
              type="button"
              onClick={() => router.replace(pathname)}
              className="btn-animate btn-secondary mt-4 rounded-full px-4 py-2 text-[0.65rem] uppercase tracking-[0.2em]"
            >
              Clear filters
            </button>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {filteredServices.map((service) => (
              <ServiceCard
                key={service.slug}
                service={service}
                onCompareToggle={toggleCompare}
                isCompared={compare.includes(service.slug)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
