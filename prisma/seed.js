/* eslint-disable @typescript-eslint/no-require-imports */
const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

const services = [
  {
    slug: "mission-assurance-architecture",
    sku: "LUC-MAA-001",
    title: "Mission Assurance Architecture",
    pricingModel: "from",
    priceFrom: 85000,
    currency: "USD",
    depositAmountCents: 250000,
    deliveryWindow: "6-12 weeks",
  },
  {
    slug: "critical-infrastructure-ai-ops",
    sku: "LUC-CIA-002",
    title: "Critical Infrastructure AI Operations",
    pricingModel: "from",
    priceFrom: 140000,
    currency: "USD",
    depositAmountCents: 300000,
    deliveryWindow: "12-20 weeks",
  },
  {
    slug: "industrial-ai-readiness",
    sku: "LUC-IAR-003",
    title: "Industrial AI Readiness Audit",
    pricingModel: "fixed",
    priceFrom: 32000,
    currency: "USD",
    depositAmountCents: 250000,
    deliveryWindow: "2-4 weeks",
  },
  {
    slug: "secure-data-fusion",
    sku: "LUC-SDF-004",
    title: "Secure Data Fusion",
    pricingModel: "quote",
    priceFrom: null,
    currency: "USD",
    depositAmountCents: null,
    deliveryWindow: "6-12 weeks",
  },
  {
    slug: "ot-security-baseline",
    sku: "LUC-OTB-005",
    title: "OT Security Baseline",
    pricingModel: "fixed",
    priceFrom: 28000,
    currency: "USD",
    depositAmountCents: 250000,
    deliveryWindow: "2-4 weeks",
  },
  {
    slug: "logistics-command-optimization",
    sku: "LUC-LCO-006",
    title: "Logistics Command Optimization",
    pricingModel: "quote",
    priceFrom: null,
    currency: "USD",
    depositAmountCents: null,
    deliveryWindow: "12-20 weeks",
  },
  {
    slug: "resilient-platform-build",
    sku: "LUC-RPB-007",
    title: "Resilient Platform Build",
    pricingModel: "quote",
    priceFrom: null,
    currency: "USD",
    depositAmountCents: null,
    deliveryWindow: "12-20 weeks",
  },
  {
    slug: "zero-trust-implementation",
    sku: "LUC-ZTI-008",
    title: "Zero Trust Implementation",
    pricingModel: "from",
    priceFrom: 95000,
    currency: "USD",
    depositAmountCents: 250000,
    deliveryWindow: "6-12 weeks",
  },
  {
    slug: "autonomy-risk-review",
    sku: "LUC-ARR-009",
    title: "Autonomy Risk Review",
    pricingModel: "fixed",
    priceFrom: 30000,
    currency: "USD",
    depositAmountCents: 250000,
    deliveryWindow: "2-4 weeks",
  },
  {
    slug: "public-sector-modernization",
    sku: "LUC-PSM-010",
    title: "Public Sector Modernization",
    pricingModel: "quote",
    priceFrom: null,
    currency: "USD",
    depositAmountCents: null,
    deliveryWindow: "6-12 weeks",
  },
];

async function main() {
  for (const service of services) {
    await prisma.service.upsert({
      where: { slug: service.slug },
      update: service,
      create: service,
    });
  }

  const customerA = await prisma.customer.upsert({
    where: { email: "alex@example.com" },
    update: {},
    create: {
      name: "Alex Quinn",
      email: "alex@example.com",
      organization: "Northern Grid",
      role: "Director of Operations",
    },
  });

  const customerB = await prisma.customer.upsert({
    where: { email: "morgan@example.com" },
    update: {},
    create: {
      name: "Morgan Lee",
      email: "morgan@example.com",
      organization: "Civic Systems",
      role: "Program Lead",
    },
  });

  const serviceAudit = await prisma.service.findUnique({
    where: { slug: "industrial-ai-readiness" },
  });
  const serviceZeroTrust = await prisma.service.findUnique({
    where: { slug: "zero-trust-implementation" },
  });

  if (serviceAudit && serviceZeroTrust) {
    const orderOne = await prisma.order.create({
      data: {
        serviceId: serviceAudit.id,
        customerId: customerA.id,
        status: "paid",
        purchaseType: "deposit",
        amountCents: 250000,
        currency: "USD",
        stripeSessionId: "seed_session_paid",
        stripePaymentIntentId: "seed_intent_paid",
      },
    });

    await prisma.payment.create({
      data: {
        orderId: orderOne.id,
        status: "paid",
        provider: "stripe",
        amountCents: 250000,
        currency: "USD",
        stripeSessionId: "seed_session_paid",
        stripePaymentIntentId: "seed_intent_paid",
        stripeEventId: "seed_event_paid",
      },
    });

    const orderTwo = await prisma.order.create({
      data: {
        serviceId: serviceZeroTrust.id,
        customerId: customerB.id,
        status: "pending",
        purchaseType: "deposit",
        amountCents: 250000,
        currency: "USD",
        stripeSessionId: "seed_session_pending",
      },
    });

    await prisma.payment.create({
      data: {
        orderId: orderTwo.id,
        status: "pending",
        provider: "stripe",
        amountCents: 250000,
        currency: "USD",
        stripeSessionId: "seed_session_pending",
        stripeEventId: "seed_event_pending",
      },
    });

    await prisma.order.create({
      data: {
        serviceId: serviceAudit.id,
        customerId: customerA.id,
        status: "failed",
        purchaseType: "deposit",
        amountCents: 250000,
        currency: "USD",
        stripeSessionId: "seed_session_failed",
      },
    });

    await prisma.order.create({
      data: {
        serviceId: serviceZeroTrust.id,
        customerId: customerB.id,
        status: "paid",
        purchaseType: "deposit",
        amountCents: 300000,
        currency: "USD",
        stripeSessionId: "seed_session_paid2",
        stripePaymentIntentId: "seed_intent_paid2",
      },
    });
  }

  await prisma.inquiry.createMany({
    data: [
      {
        customerId: customerA.id,
        message: "Seeking a readiness audit for industrial AI deployment.",
        status: "received",
        purchaseType: "quote",
        consent: true,
        engagement: "Audit",
      },
      {
        customerId: customerB.id,
        message: "Looking for zero trust rollout guidance for public systems.",
        status: "received",
        purchaseType: "quote",
        consent: true,
        engagement: "Architecture",
      },
    ],
  });
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
