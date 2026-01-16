"use client";

import Link from "next/link";
import { useMemo } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { services } from "@/content/services";
import { ServiceFilters } from "@/components/ServiceFilters";
import { ServiceCard } from "@/components/ServiceCard";

const urgencyPriority = ["2-4 weeks", "6-12 weeks", "3-6 months"];
const engagementPriority = ["Audit", "Architecture", "Build", "Operate"];

const normalizeText = (value: string) =>
  value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

const tokenizeQuery = (value: string) =>
  normalizeText(value)
    .split(/[,\s]+/)
    .map((token) => token.trim())
    .filter(Boolean);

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
    const query = searchParams.get("q") ?? "";
    const tokens = tokenizeQuery(query);

    const matchesFilters = services.map((service) => {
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
      const searchText = normalizeText(
        [
          service.title,
          service.oneLine,
          service.problemStatement,
          service.tags.join(" "),
        ].join(" "),
      );
      const queryMatch =
        tokens.length === 0 || tokens.every((token) => searchText.includes(token));
      const relevanceScore = tokens.reduce(
        (score, token) => score + (searchText.includes(token) ? 1 : 0),
        0,
      );

      return {
        service,
        relevanceScore,
        matches:
          domainMatch &&
          engagementMatch &&
          industryMatch &&
          urgencyMatch &&
          queryMatch,
      };
    });

    const sorted = matchesFilters
      .filter((item) => item.matches)
      .sort((a, b) => {
        if (tokens.length > 0 && a.relevanceScore !== b.relevanceScore) {
          return b.relevanceScore - a.relevanceScore;
        }

        const urgencyRank = (value: string[]) => {
          const indexes = value
            .map((item) => urgencyPriority.indexOf(item))
            .filter((index) => index >= 0);
          return indexes.length > 0 ? Math.min(...indexes) : urgencyPriority.length;
        };

        const engagementRank = (value: string[]) => {
          const indexes = value
            .map((item) => engagementPriority.indexOf(item))
            .filter((index) => index >= 0);
          return indexes.length > 0
            ? Math.min(...indexes)
            : engagementPriority.length;
        };

        const urgencyCompare =
          urgencyRank(a.service.urgency) - urgencyRank(b.service.urgency);
        if (urgencyCompare !== 0) {
          return urgencyCompare;
        }

        const engagementCompare =
          engagementRank(a.service.engagementTypes) -
          engagementRank(b.service.engagementTypes);
        if (engagementCompare !== 0) {
          return engagementCompare;
        }

        const titleCompare = a.service.title.localeCompare(b.service.title);
        if (titleCompare !== 0) {
          return titleCompare;
        }

        return a.service.slug.localeCompare(b.service.slug);
      })
      .map((item) => item.service);

    return sorted;
  }, [searchParams]);

  const queryParam = searchParams.get("q") ?? "";
  const requestScopeHref = queryParam
    ? `/request-scope?problem=${encodeURIComponent(queryParam)}`
    : "/request-scope";

  return (
    <div className="grid gap-10 lg:grid-cols-[280px_1fr]">
      <ServiceFilters />
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-sm uppercase tracking-[0.2em] text-slate">
            {filteredServices.length} services
          </h2>
        </div>
        {filteredServices.length === 0 ? (
          <div className="rounded-2xl border border-line/80 bg-soft p-8 text-sm text-muted">
            <p>
              No exact match. Request scope and we’ll map your problem to the
              right engagement.
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              <Link
                href={requestScopeHref}
                className="btn-animate btn-secondary rounded-full px-4 py-2 text-[0.65rem] uppercase tracking-[0.2em]"
              >
                Request scope
              </Link>
              <button
                type="button"
                onClick={() => router.replace(pathname)}
                className="btn-animate rounded-full border border-line px-4 py-2 text-[0.65rem] uppercase tracking-[0.2em] text-slate transition hover:border-slate"
              >
                Clear filters
              </button>
            </div>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {filteredServices.map((service) => (
              <ServiceCard key={service.slug} service={service} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
