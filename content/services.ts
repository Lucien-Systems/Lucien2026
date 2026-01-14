export type ServiceFaq = {
  question: string;
  answer: string;
};

export type IntakeFieldsOverrides = {
  engagement?: boolean;
  timeline?: boolean;
  urgency?: boolean;
};

export type PricingModel = "fixed" | "from" | "retainer" | "quote" | "custom" | "tbd";

export type PurchaseType = "deposit" | "quote";

export type Service = {
  slug: string;
  sku: string;
  title: string;
  outcome: string;
  deliverables: string[];
  typicalDuration: string;
  deliveryWindow: string;
  tags: string[];
  industries: string[];
  engagementTypes: string[];
  domains: string[];
  urgency: string[];
  faq: ServiceFaq[];
  pricingModel: PricingModel;
  priceFrom: number | null;
  currency: "USD";
  inclusions: string[];
  addOns: string[];
  complianceLevel: string[];
  intakeFieldsOverrides?: IntakeFieldsOverrides;
  depositAmountCents?: number;
};

export const filterOptions = {
  domains: ["AI", "Industrial", "Security", "IT-OT"],
  engagementTypes: ["Audit", "Architecture", "Build", "Operate"],
  industries: ["Manufacturing", "Logistics", "Public", "Defense"],
  urgency: ["2-4 weeks", "6-12 weeks", "3-6 months"],
};

export const services: Service[] = [
  {
    slug: "mission-assurance-architecture",
    sku: "LUC-MAA-001",
    title: "Mission Assurance Architecture",
    outcome: "A defensible systems architecture that aligns mission, risk, and delivery.",
    deliverables: [
      "System-wide capability map and dependency model",
      "Resilience and continuity design recommendations",
      "Reference architecture with security controls",
      "Executive roadmap with sequencing and governance",
    ],
    typicalDuration: "6-12 weeks",
    deliveryWindow: "6-12 weeks",
    tags: ["architecture", "resilience", "governance"],
    industries: ["Defense", "Public"],
    engagementTypes: ["Architecture"],
    domains: ["Security", "IT-OT"],
    urgency: ["6-12 weeks"],
    pricingModel: "from",
    priceFrom: 85000,
    currency: "USD",
    inclusions: [
      "Mission-aligned architecture blueprint",
      "Risk control model with ownership",
      "Delivery sequencing and governance",
    ],
    addOns: [
      "Executive readiness workshop",
      "Extended operational assurance review",
    ],
    complianceLevel: ["NDA-ready", "Gov-ready"],
    intakeFieldsOverrides: {
      engagement: true,
      timeline: true,
      urgency: true,
    },
    depositAmountCents: 250000,
    faq: [
      {
        question: "What makes this different from a standard enterprise architecture review?",
        answer:
          "We connect operational mission objectives directly to system constraints, resilience, and delivery sequencing.",
      },
      {
        question: "Can this be done alongside existing architecture teams?",
        answer:
          "Yes. We integrate with internal teams and deliver a reference model they can operationalize.",
      },
    ],
  },
  {
    slug: "critical-infrastructure-ai-ops",
    sku: "LUC-CIA-002",
    title: "Critical Infrastructure AI Operations",
    outcome: "Operational AI that improves reliability without compromising safety or control.",
    deliverables: [
      "AI use case prioritization with safety constraints",
      "Operational data readiness assessment",
      "Model governance and monitoring blueprint",
      "Pilot deployment plan with fail-safe modes",
    ],
    typicalDuration: "3-6 months",
    deliveryWindow: "12-20 weeks",
    tags: ["ai", "operations", "safety"],
    industries: ["Manufacturing", "Public"],
    engagementTypes: ["Architecture", "Build"],
    domains: ["AI", "Industrial"],
    urgency: ["3-6 months"],
    pricingModel: "from",
    priceFrom: 140000,
    currency: "USD",
    inclusions: [
      "Operational AI governance model",
      "Deployment runbook with safety gates",
      "Monitoring and rollback plan",
    ],
    addOns: ["On-site operations enablement", "Extended model monitoring"],
    complianceLevel: ["NDA-ready", "Safety-first"],
    depositAmountCents: 300000,
    faq: [
      {
        question: "Do you build models or focus on integration?",
        answer:
          "We focus on the operating system around AI: governance, data, monitoring, and safe integration.",
      },
      {
        question: "How do you prevent operational risk?",
        answer:
          "Every deployment includes safety boundaries, fallback modes, and human override paths.",
      },
    ],
  },
  {
    slug: "industrial-ai-readiness",
    sku: "LUC-IAR-003",
    title: "Industrial AI Readiness Audit",
    outcome: "A clear path from data constraints to production-grade AI deployment.",
    deliverables: [
      "OT/IT data pipeline assessment",
      "Readiness scorecard across governance and quality",
      "Risk register and mitigation options",
      "Prioritized AI roadmap for industrial workflows",
    ],
    typicalDuration: "2-4 weeks",
    deliveryWindow: "2-4 weeks",
    tags: ["audit", "ai", "industrial"],
    industries: ["Manufacturing", "Logistics"],
    engagementTypes: ["Audit"],
    domains: ["AI", "Industrial"],
    urgency: ["2-4 weeks"],
    pricingModel: "fixed",
    priceFrom: 32000,
    currency: "USD",
    inclusions: [
      "On-site or remote assessment",
      "Readiness scorecard and roadmap",
      "Risk register with mitigation plan",
    ],
    addOns: ["Data pipeline instrumentation", "Executive briefing"],
    complianceLevel: ["NDA-ready"],
    depositAmountCents: 250000,
    faq: [
      {
        question: "Is this assessment software-specific?",
        answer:
          "No. The audit is vendor-neutral and focused on operational outcomes.",
      },
      {
        question: "What do we receive at the end?",
        answer:
          "A readiness scorecard, risk register, and an actionable execution roadmap.",
      },
    ],
  },
  {
    slug: "secure-data-fusion",
    sku: "LUC-SDF-004",
    title: "Secure Data Fusion",
    outcome: "Trusted data integration across classified, regulated, and operational sources.",
    deliverables: [
      "Data trust model and access tiers",
      "Fusion pipeline architecture with audit trails",
      "Secure API and identity design",
      "Integration plan aligned to mission constraints",
    ],
    typicalDuration: "6-12 weeks",
    deliveryWindow: "6-12 weeks",
    tags: ["data", "security", "integration"],
    industries: ["Defense", "Public"],
    engagementTypes: ["Architecture", "Build"],
    domains: ["Security", "IT-OT"],
    urgency: ["6-12 weeks"],
    pricingModel: "quote",
    priceFrom: null,
    currency: "USD",
    inclusions: [
      "Fusion architecture and access model",
      "Security control mapping",
      "Integration plan with audit trails",
    ],
    addOns: ["Identity modernization", "Data lineage automation"],
    complianceLevel: ["NDA-ready", "Gov-ready"],
    faq: [
      {
        question: "Can this include air-gapped environments?",
        answer:
          "Yes. We design for segmented networks and controlled transfer mechanisms.",
      },
      {
        question: "How do you handle data provenance?",
        answer:
          "We define traceable lineage and immutable logging aligned with policy requirements.",
      },
    ],
  },
  {
    slug: "ot-security-baseline",
    sku: "LUC-OTB-005",
    title: "OT Security Baseline",
    outcome: "A pragmatic security posture for industrial environments without downtime.",
    deliverables: [
      "Asset inventory and zone segmentation map",
      "Priority control hardening plan",
      "Incident response playbook for OT",
      "Operational monitoring recommendations",
    ],
    typicalDuration: "2-4 weeks",
    deliveryWindow: "2-4 weeks",
    tags: ["security", "ot", "risk"],
    industries: ["Manufacturing", "Logistics"],
    engagementTypes: ["Audit", "Architecture"],
    domains: ["Security", "IT-OT"],
    urgency: ["2-4 weeks"],
    pricingModel: "fixed",
    priceFrom: 28000,
    currency: "USD",
    inclusions: [
      "OT asset inventory",
      "Segmentation and control plan",
      "Incident response guidance",
    ],
    addOns: ["24-hour response tabletop", "Tooling selection support"],
    complianceLevel: ["NDA-ready", "Safety-first"],
    depositAmountCents: 250000,
    faq: [
      {
        question: "Will this disrupt production systems?",
        answer:
          "No. The baseline is designed to avoid downtime and respect plant operations.",
      },
      {
        question: "Do you provide tooling?",
        answer:
          "We recommend tooling but remain platform-agnostic unless directed.",
      },
    ],
  },
  {
    slug: "logistics-command-optimization",
    sku: "LUC-LCO-006",
    title: "Logistics Command Optimization",
    outcome: "Improved mission logistics through integrated command and control systems.",
    deliverables: [
      "Command workflow analysis and bottleneck model",
      "Systems integration blueprint",
      "Decision support UX requirements",
      "Deployment plan for phased rollout",
    ],
    typicalDuration: "3-6 months",
    deliveryWindow: "12-20 weeks",
    tags: ["logistics", "command", "integration"],
    industries: ["Logistics", "Defense"],
    engagementTypes: ["Architecture", "Build"],
    domains: ["Industrial", "IT-OT"],
    urgency: ["3-6 months"],
    pricingModel: "quote",
    priceFrom: null,
    currency: "USD",
    inclusions: [
      "Command workflow map",
      "Integration blueprint",
      "Deployment sequencing",
    ],
    addOns: ["Command center design", "Operational KPI dashboards"],
    complianceLevel: ["NDA-ready", "Gov-ready"],
    faq: [
      {
        question: "Is this only for defense logistics?",
        answer:
          "No. The approach applies to complex, time-sensitive logistics environments.",
      },
      {
        question: "How do you measure success?",
        answer:
          "We define mission-aligned KPIs tied to throughput, reliability, and decision latency.",
      },
    ],
  },
  {
    slug: "resilient-platform-build",
    sku: "LUC-RPB-007",
    title: "Resilient Platform Build",
    outcome: "A production-ready platform designed for reliability, scale, and control.",
    deliverables: [
      "Reference platform architecture",
      "Security-by-design implementation plan",
      "Operational readiness runbooks",
      "Launch support and stabilization",
    ],
    typicalDuration: "3-6 months",
    deliveryWindow: "12-20 weeks",
    tags: ["platform", "build", "reliability"],
    industries: ["Public", "Defense"],
    engagementTypes: ["Build", "Operate"],
    domains: ["Security", "IT-OT"],
    urgency: ["3-6 months"],
    pricingModel: "quote",
    priceFrom: null,
    currency: "USD",
    inclusions: [
      "Platform architecture and control plan",
      "Security and reliability implementation",
      "Operational runbooks",
    ],
    addOns: ["Extended stabilization", "Managed operations"],
    complianceLevel: ["NDA-ready", "Gov-ready"],
    faq: [
      {
        question: "Can we use existing infrastructure?",
        answer:
          "Yes. We build on current assets when they meet reliability and security constraints.",
      },
      {
        question: "How is operational handoff handled?",
        answer:
          "We deliver runbooks, training, and a phased transition into your operations team.",
      },
    ],
  },
  {
    slug: "zero-trust-implementation",
    sku: "LUC-ZTI-008",
    title: "Zero Trust Implementation",
    outcome: "A measured path to zero trust with operational continuity.",
    deliverables: [
      "Identity and access architecture",
      "Policy segmentation blueprint",
      "Security control deployment plan",
      "Metrics for risk reduction tracking",
    ],
    typicalDuration: "6-12 weeks",
    deliveryWindow: "6-12 weeks",
    tags: ["zero trust", "identity", "security"],
    industries: ["Public", "Defense"],
    engagementTypes: ["Architecture", "Build"],
    domains: ["Security"],
    urgency: ["6-12 weeks"],
    pricingModel: "from",
    priceFrom: 95000,
    currency: "USD",
    inclusions: [
      "Identity and segmentation blueprint",
      "Control rollout plan",
      "Risk reduction tracking",
    ],
    addOns: ["Identity tooling selection", "Access policy automation"],
    complianceLevel: ["NDA-ready", "Gov-ready"],
    depositAmountCents: 250000,
    faq: [
      {
        question: "Does this require new identity tooling?",
        answer:
          "Not always. We evaluate existing systems and build a pragmatic plan.",
      },
      {
        question: "How do you minimize disruption?",
        answer:
          "We deploy in phases with clear access transitions and rollback options.",
      },
    ],
  },
  {
    slug: "autonomy-risk-review",
    sku: "LUC-ARR-009",
    title: "Autonomy Risk Review",
    outcome: "Risk-managed adoption for autonomy and intelligent control systems.",
    deliverables: [
      "Operational risk assessment",
      "Safety boundary definition",
      "Governance and approval workflow",
      "Launch readiness report",
    ],
    typicalDuration: "2-4 weeks",
    deliveryWindow: "2-4 weeks",
    tags: ["autonomy", "risk", "governance"],
    industries: ["Manufacturing", "Defense"],
    engagementTypes: ["Audit", "Architecture"],
    domains: ["AI", "Security"],
    urgency: ["2-4 weeks"],
    pricingModel: "fixed",
    priceFrom: 30000,
    currency: "USD",
    inclusions: [
      "Risk assessment and safety boundaries",
      "Governance workflow",
      "Go/no-go readiness report",
    ],
    addOns: ["Stakeholder alignment workshop", "Extended risk modeling"],
    complianceLevel: ["NDA-ready"],
    depositAmountCents: 250000,
    faq: [
      {
        question: "Do you address regulatory constraints?",
        answer:
          "We align recommendations with applicable policy and risk frameworks.",
      },
      {
        question: "What is the final output?",
        answer:
          "A formal risk review and go/no-go guidance tied to operational constraints.",
      },
    ],
  },
  {
    slug: "public-sector-modernization",
    sku: "LUC-PSM-010",
    title: "Public Sector Modernization",
    outcome: "Modernized digital delivery with secure, accountable foundations.",
    deliverables: [
      "Legacy system assessment",
      "Modernization architecture plan",
      "Data governance and access model",
      "Execution roadmap with milestones",
    ],
    typicalDuration: "6-12 weeks",
    deliveryWindow: "6-12 weeks",
    tags: ["modernization", "public", "delivery"],
    industries: ["Public"],
    engagementTypes: ["Architecture", "Build"],
    domains: ["IT-OT", "Security"],
    urgency: ["6-12 weeks"],
    pricingModel: "quote",
    priceFrom: null,
    currency: "USD",
    inclusions: [
      "Modernization architecture plan",
      "Governance and access model",
      "Milestone-based execution roadmap",
    ],
    addOns: ["Procurement support", "Legacy integration assessment"],
    complianceLevel: ["NDA-ready", "Gov-ready"],
    faq: [
      {
        question: "Can this align with procurement constraints?",
        answer:
          "Yes. We align deliverables to procurement milestones and governance cycles.",
      },
      {
        question: "How do you ensure continuity?",
        answer:
          "We sequence modernization to minimize operational disruption and data risk.",
      },
    ],
  },
];

export function getPurchaseType(service: Service): PurchaseType {
  if (service.pricingModel === "fixed" || service.pricingModel === "from") {
    return "deposit";
  }
  return "quote";
}
