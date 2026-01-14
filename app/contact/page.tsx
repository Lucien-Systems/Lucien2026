import Link from "next/link";
import { InquiryForm } from "@/components/InquiryForm";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import { buildPageMetadata, breadcrumbSchema } from "@/lib/seo";
import { MotionIn } from "@/components/MotionIn";

export const metadata = buildPageMetadata({
  title: "Contact",
  description:
    "Open a secure inquiry with Lucien to discuss mission-critical system needs.",
  path: "/contact",
  keywords: ["secure inquiry", "contact", "Lucien"],
});

export default function ContactPage({
  searchParams,
}: {
  searchParams: { service?: string | string[]; purchaseType?: string | string[] };
}) {
  const serviceParam = Array.isArray(searchParams.service)
    ? searchParams.service[0]
    : searchParams.service;
  const purchaseTypeParam = Array.isArray(searchParams.purchaseType)
    ? searchParams.purchaseType[0]
    : searchParams.purchaseType;

  return (
    <>
      <JsonLd
        id="contact-breadcrumb"
        data={
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Contact", path: "/contact" },
          ])
        }
      />
      <section className="mx-auto w-full max-w-5xl px-6 pb-16 pt-12">
        <MotionIn className="space-y-8">
          <Breadcrumbs
            items={[
              { href: "/", label: "Home" },
              { href: "/contact", label: "Contact" },
            ]}
          />
          <div className="space-y-4">
            <p className="text-xs uppercase tracking-[0.3em] text-slate">
              Secure inquiry
            </p>
            <h1 className="text-3xl font-semibold text-ash">
              Start a scoped conversation
            </h1>
            <p className="text-sm text-muted">
              Provide the context, objectives, and constraints of your
              engagement. We will review and respond through secure channels.
            </p>
          </div>
        </MotionIn>
        <MotionIn className="mt-10 grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-line/80 bg-soft p-6">
            <h2 className="text-lg font-semibold text-ash">
              Confidentiality-first
            </h2>
            <p className="mt-3 text-sm text-muted">
              We treat inquiry information as sensitive and align engagement
              setup to secure communication practices.
            </p>
            <Link
              href="/security"
              className="mt-4 inline-flex text-xs uppercase tracking-[0.2em] text-slate"
            >
              Review security posture
            </Link>
          </div>
          <div className="rounded-2xl border border-line/80 bg-soft p-6">
            <h2 className="text-lg font-semibold text-ash">
              Preferred contact
            </h2>
            <p className="mt-3 text-sm text-muted">
              For sensitive topics, begin with a high-level summary. We will
              guide next steps and secure channels as needed.
            </p>
            <p className="mt-4 text-sm text-slate">contact@lucien.ai</p>
          </div>
        </MotionIn>
        <MotionIn className="mt-10">
          <InquiryForm
            initialService={serviceParam ?? ""}
            purchaseType={purchaseTypeParam ?? "quote"}
          />
        </MotionIn>
      </section>
    </>
  );
}
