import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { services } from "@/content/services";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import { buildPageMetadata, breadcrumbSchema, faqSchema, serviceSchema } from "@/lib/seo";
import { MotionIn } from "@/components/MotionIn";
import { CheckoutButton } from "@/components/CheckoutButton";
import { getPricingLabel, getServicePurchaseType } from "@/lib/commerce";

const processSteps = [
  "Mission and stakeholder alignment",
  "System and risk discovery",
  "Architecture and control design",
  "Delivery sequencing and execution",
  "Operational handoff and assurance",
];

export function generateStaticParams() {
  return services.map((service) => ({ slug: service.slug }));
}

export function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Metadata {
  const service = services.find((item) => item.slug === params.slug);
  if (!service) {
    return buildPageMetadata({
      title: "Service Not Found",
      description: "The requested service could not be found.",
      path: "/marketplace",
    });
  }

  return buildPageMetadata({
    title: service.title,
    description: service.outcome,
    path: `/marketplace/${service.slug}`,
    keywords: service.tags,
  });
}

export default function ServiceDetailPage({
  params,
}: {
  params: { slug: string };
}) {
  const service = services.find((item) => item.slug === params.slug);

  if (!service) {
    notFound();
  }

  const encodedService = encodeURIComponent(service.slug);
  const pricingLabel = getPricingLabel(service);
  const purchaseType = getServicePurchaseType(service);
  const relatedServices = services
    .filter(
      (item) =>
        item.slug !== service.slug &&
        (item.domains.some((domain) => service.domains.includes(domain)) ||
          item.industries.some((industry) =>
            service.industries.includes(industry),
          )),
    )
    .slice(0, 3);

  return (
    <>
      <JsonLd
        id={`service-breadcrumb-${service.slug}`}
        data={
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Marketplace", path: "/marketplace" },
            { name: service.title, path: `/marketplace/${service.slug}` },
          ])
        }
      />
      <JsonLd id={`service-schema-${service.slug}`} data={serviceSchema(service)} />
      <JsonLd id={`faq-schema-${service.slug}`} data={faqSchema(service.faq)} />

      <section className="mx-auto w-full max-w-5xl px-6 pb-16 pt-12">
        <MotionIn className="space-y-6">
          <Breadcrumbs
            items={[
              { href: "/", label: "Home" },
              { href: "/marketplace", label: "Marketplace" },
              { href: `/marketplace/${service.slug}`, label: service.title },
            ]}
          />
          <Link
            href="/marketplace"
            className="text-xs uppercase tracking-[0.2em] text-muted"
          >
            Back to marketplace
          </Link>
          <div className="space-y-4">
            <p className="text-xs uppercase tracking-[0.3em] text-slate">
              {service.domains.join(" / ")}
            </p>
            <h1 className="text-3xl font-semibold text-ash">
              {service.title}
            </h1>
            <p className="text-lg text-muted">{service.outcome}</p>
            <div className="flex flex-wrap gap-3 text-xs uppercase tracking-[0.2em] text-slate">
              <span className="rounded-full border border-line px-4 py-2">
                Typical duration: {service.typicalDuration}
              </span>
              <span className="rounded-full border border-line px-4 py-2">
                Delivery window: {service.deliveryWindow}
              </span>
              {service.engagementTypes.map((type) => (
                <span
                  key={type}
                  className="rounded-full border border-line px-4 py-2"
                >
                  {type}
                </span>
              ))}
              {service.complianceLevel.map((tag) => (
                <span key={tag} className="rounded-full border border-line px-4 py-2">
                  {tag}
                </span>
              ))}
            </div>
            <div className="text-sm font-semibold text-ash">{pricingLabel}</div>
            {purchaseType === "deposit" ? (
              <CheckoutButton service={service} />
            ) : (
              <Link
                href={`/contact?service=${encodedService}&purchaseType=quote`}
                className="btn-animate btn-primary inline-flex rounded-full px-6 py-3 text-xs uppercase tracking-[0.2em]"
              >
                Request scoped quote
              </Link>
            )}
          </div>
        </MotionIn>

        <div className="mt-12 grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
          <MotionIn className="space-y-10">
            <div className="space-y-4">
              <h2 className="text-xl font-semibold text-ash">Deliverables</h2>
              <ul className="space-y-2 text-sm text-muted">
                {service.deliverables.map((item) => (
                  <li key={item} className="flex gap-2">
                    <span className="mt-1 h-2 w-2 rounded-full bg-slate" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="space-y-4">
              <h2 className="text-xl font-semibold text-ash">Inclusions</h2>
              <ul className="space-y-2 text-sm text-muted">
                {service.inclusions.map((item) => (
                  <li key={item} className="flex gap-2">
                    <span className="mt-1 h-2 w-2 rounded-full bg-slate" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="space-y-4">
              <h2 className="text-xl font-semibold text-ash">Process</h2>
              <ol className="space-y-3 text-sm text-muted">
                {processSteps.map((step, index) => (
                  <li key={step} className="flex gap-4">
                    <span className="text-xs text-slate">0{index + 1}</span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </div>
            <div className="space-y-4 rounded-2xl border border-line/80 bg-soft p-6">
              <h2 className="text-lg font-semibold text-ash">Security note</h2>
              <p className="text-sm text-muted">
                Engagements are scoped to align with confidentiality-first
                principles, with secure handling of sensitive data and clear
                access controls from the start.
              </p>
              <Link
                href="/security"
                className="text-xs uppercase tracking-[0.2em] text-slate"
              >
                Security & responsible use
              </Link>
            </div>
            <div className="space-y-4 rounded-2xl border border-line/80 bg-soft p-6">
              <h2 className="text-lg font-semibold text-ash">Procurement-ready</h2>
              <p className="text-sm text-muted">
                Structured for enterprise procurement with invoice support, NDA
                availability, and secure intake workflows.
              </p>
              <ul className="space-y-2 text-sm text-muted">
                {[
                  "Invoice and purchase order support",
                  "NDA-ready engagement structure",
                  "Secure intake and audit-ready records",
                ].map((item) => (
                  <li key={item} className="flex gap-2">
                    <span className="mt-1 h-2 w-2 rounded-full bg-slate" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            {relatedServices.length > 0 && (
              <div className="space-y-4">
                <h2 className="text-xl font-semibold text-ash">
                  Related services
                </h2>
                <div className="space-y-3">
                  {relatedServices.map((item) => (
                    <MotionIn key={item.slug} hover>
                      <Link
                        href={`/marketplace/${item.slug}`}
                        className="card-animate flex items-center justify-between rounded-2xl border border-line/80 bg-soft p-4 text-sm text-slate transition hover:border-slate"
                      >
                        <span>{item.title}</span>
                        <span className="text-[0.65rem] uppercase tracking-[0.2em] text-muted">
                          {item.typicalDuration}
                        </span>
                      </Link>
                    </MotionIn>
                  ))}
                </div>
              </div>
            )}
          </MotionIn>
          <MotionIn className="space-y-6">
            <div className="rounded-2xl border border-line/80 bg-soft p-6">
              <h2 className="text-lg font-semibold text-ash">FAQ</h2>
              <div className="mt-4 space-y-4 text-sm text-muted">
                {service.faq.map((item) => (
                  <div key={item.question}>
                    <p className="text-ash">{item.question}</p>
                    <p className="mt-2 text-muted">{item.answer}</p>
                  </div>
                ))}
              </div>
            </div>
            <div className="rounded-2xl border border-line/80 bg-soft p-6">
              <h3 className="text-sm uppercase tracking-[0.2em] text-slate">
                Ready to proceed
              </h3>
              <p className="mt-3 text-sm text-muted">
                Start a secure inquiry to define scope, constraints, and
                delivery timing.
              </p>
              {purchaseType === "deposit" ? (
                <CheckoutButton service={service} />
              ) : (
                <Link
                  href={`/contact?service=${encodedService}&purchaseType=quote`}
                  className="btn-animate btn-secondary mt-6 inline-flex rounded-full px-6 py-2 text-xs uppercase tracking-[0.2em]"
                >
                  Secure Inquiry
                </Link>
              )}
            </div>
          </MotionIn>
        </div>
      </section>
    </>
  );
}
