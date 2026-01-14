import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { services } from "@/content/services";

const inquirySchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  organization: z.string().min(2),
  role: z.string().optional().or(z.literal("")),
  serviceSlug: z.string().optional().or(z.literal("")),
  engagement: z.string().optional().or(z.literal("")),
  timeline: z.string().optional().or(z.literal("")),
  message: z.string().min(20),
  website: z.string().max(0).optional().or(z.literal("")),
  consent: z.literal(true),
  purchaseType: z.string().optional().or(z.literal("")),
  utmSource: z.string().optional().or(z.literal("")),
  utmMedium: z.string().optional().or(z.literal("")),
  utmCampaign: z.string().optional().or(z.literal("")),
  utmTerm: z.string().optional().or(z.literal("")),
  utmContent: z.string().optional().or(z.literal("")),
});

export async function POST(request: Request) {
  try {
    const payload = await request.json();
    const result = inquirySchema.safeParse(payload);

    if (!result.success) {
      return NextResponse.json(
        { success: false, errors: result.error.flatten().fieldErrors },
        { status: 400 },
      );
    }

    const requestId = crypto.randomUUID();
    const responseBody = {
      ok: true,
      id: requestId,
      received: true,
    };

    if (result.data.website) {
      return NextResponse.json(responseBody, { status: 202 });
    }

    const serviceSlug = result.data.serviceSlug || undefined;
    const matchedService = services.find((service) => service.slug === serviceSlug);

    console.info("AuditLog", {
      event: "inquiry.received",
      requestId,
      serviceSlug: serviceSlug ?? null,
      purchaseType: result.data.purchaseType || null,
    });

    const customer = await prisma.customer.upsert({
      where: { email: result.data.email },
      update: {
        name: result.data.name,
        organization: result.data.organization,
        role: result.data.role || null,
      },
      create: {
        name: result.data.name,
        email: result.data.email,
        organization: result.data.organization,
        role: result.data.role || null,
      },
    });

    const serviceRecord = matchedService
      ? await prisma.service.findUnique({ where: { slug: matchedService.slug } })
      : null;

    await prisma.inquiry.create({
      data: {
        customerId: customer.id,
        serviceId: serviceRecord?.id ?? null,
        message: result.data.message,
        engagement: result.data.engagement || null,
        timeline: result.data.timeline || null,
        purchaseType: result.data.purchaseType || null,
        status: "received",
        source: "web",
        consent: true,
        utmSource: result.data.utmSource || null,
        utmMedium: result.data.utmMedium || null,
        utmCampaign: result.data.utmCampaign || null,
        utmTerm: result.data.utmTerm || null,
        utmContent: result.data.utmContent || null,
      },
    });

    return NextResponse.json(responseBody, { status: 202 });
  } catch {
    return NextResponse.json({ success: false }, { status: 500 });
  }
}
