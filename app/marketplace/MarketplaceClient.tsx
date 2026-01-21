"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { services } from "@/content/services";
import type { Service } from "@/content/services";
import { ServiceFilters } from "@/components/ServiceFilters";
import { ServiceCard } from "@/components/ServiceCard";
import { keywordSuggestions } from "@/components/marketplace/keywordSuggestions";
import { sortServices } from "@/lib/sort";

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

const suggestionIndex = keywordSuggestions.map((suggestion) => ({
  keyword: normalizeText(suggestion.keyword),
  terms: [
    normalizeText(suggestion.keyword),
    ...suggestion.synonyms.map((item) => normalizeText(item)),
  ],
  intentTags: suggestion.intentTags.map((item) => normalizeText(item)),
}));

export function MarketplaceClient() {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();
  const [intakeText, setIntakeText] = useState("");
  const [recommendations, setRecommendations] = useState<Service[]>([]);
  const [intakeError, setIntakeError] = useState<string | null>(null);
  const maxWords = 777;

  const intakeWordCount = useMemo(() => {
    if (!intakeText.trim()) return 0;
    return intakeText.trim().split(/\s+/).filter(Boolean).length;
  }, [intakeText]);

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
    const expandedTokens = tokens.map((token) => {
      const matches = suggestionIndex.filter((suggestion) =>
        suggestion.terms.some(
          (term) => term.includes(token) || token.includes(term),
        ),
      );
      const expansions = new Set([
        token,
        ...matches.flatMap((item) => [...item.terms, ...item.intentTags]),
      ]);
      return Array.from(expansions).filter(Boolean);
    });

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
          service.outcomes.join(" "),
          service.tags.join(" "),
        ].join(" "),
      );
      const queryMatch =
        tokens.length === 0 ||
        expandedTokens.every((variants) =>
          variants.some((variant) => searchText.includes(variant)),
        );
      const relevanceScore = expandedTokens.reduce(
        (score, variants) =>
          score + (variants.some((variant) => searchText.includes(variant)) ? 1 : 0),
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

    const relevanceScores = matchesFilters.reduce<Record<string, number>>(
      (acc, item) => {
        acc[item.service.slug] = item.relevanceScore;
        return acc;
      },
      {},
    );

    const sorted = sortServices(
      matchesFilters.filter((item) => item.matches).map((item) => item.service),
      {
        relevanceScores,
        useRelevance: tokens.length > 0,
      },
    );

    return sorted;
  }, [searchParams]);

  const queryParam = searchParams.get("q") ?? "";
  const requestScopeHref = queryParam
    ? `/request-scope?problem=${encodeURIComponent(queryParam)}`
    : "/request-scope";

  const handleRecommend = () => {
    setIntakeError(null);
    if (!intakeText.trim()) {
      setRecommendations([]);
      setIntakeError("Provide a short problem brief to get recommendations.");
      return;
    }
    if (intakeWordCount > maxWords) {
      setRecommendations([]);
      setIntakeError(`Please keep the brief under ${maxWords} words.`);
      return;
    }

    const tokens = tokenizeQuery(intakeText);
    const scored = services
      .map((service) => {
        const searchText = normalizeText(
          [
            service.title,
            service.oneLine,
            service.problemStatement,
            service.tags.join(" "),
          ].join(" "),
        );
        const score = tokens.reduce(
          (total, token) => total + (searchText.includes(token) ? 1 : 0),
          0,
        );
        return { service, score };
      })
      .filter((item) => item.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 4)
      .map((item) => item.service);

    setRecommendations(scored);
    if (scored.length === 0) {
      setIntakeError(
        "No direct matches yet. Submit a scope request and we will map your problem.",
      );
    }
  };

  return (
    <div className="grid gap-10 lg:grid-cols-[280px_1fr]">
      <ServiceFilters />
      <div className="space-y-6">
        <div className="surface-card rounded-2xl border border-line/80 bg-soft p-6">
          <div className="space-y-3">
            <p className="text-xs uppercase tracking-[0.3em] text-slate">
              AI-assisted intake
            </p>
            <h2 className="text-lg font-semibold text-ash">
              Describe the problem, constraints, and urgency
            </h2>
            <p className="text-sm text-muted">
              This is an assistive layer for scoping. We use your brief to map
              to the most relevant Lucien engagements.
            </p>
          </div>
          <div className="mt-4 space-y-3">
            <label className="text-sm text-slate">
              Problem brief
              <textarea
                value={intakeText}
                onChange={(event) => setIntakeText(event.target.value)}
                rows={4}
                className="mt-2 w-full rounded-xl border border-line bg-ink px-4 py-3 text-sm text-ash"
                placeholder="Problem, constraints, dependencies, urgency, and any required delivery mode."
              />
            </label>
            <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-muted">
              <span>
                {intakeWordCount}/{maxWords} words
              </span>
              <span>Recommendations map to existing services only.</span>
            </div>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={handleRecommend}
                className="btn-animate btn-secondary rounded-full px-4 py-2 text-[0.65rem] uppercase tracking-[0.2em]"
              >
                Get recommendations
              </button>
              <button
                type="button"
                onClick={() => {
                  setIntakeText("");
                  setRecommendations([]);
                  setIntakeError(null);
                }}
                className="btn-animate rounded-full border border-line px-4 py-2 text-[0.65rem] uppercase tracking-[0.2em] text-slate transition hover:border-slate"
              >
                Clear
              </button>
            </div>
            {intakeError && (
              <p className="text-xs text-muted">{intakeError}</p>
            )}
            {recommendations.length > 0 && (
              <div className="mt-4 border-t border-line/70 pt-4">
                <p className="text-xs uppercase tracking-[0.2em] text-slate">
                  Recommended engagements
                </p>
                <div className="mt-3 space-y-3 text-sm text-muted">
                  {recommendations.map((service) => (
                    <div key={service.slug} className="space-y-1">
                      <Link
                        href={`/marketplace/${service.slug}`}
                        className="text-ash transition hover:text-slate"
                      >
                        {service.title}
                      </Link>
                      <p className="text-xs text-muted">{service.oneLine}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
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
