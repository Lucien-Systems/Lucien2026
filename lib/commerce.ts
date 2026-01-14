import type { Service } from "@/content/services";
import { getPurchaseType } from "@/content/services";

export function formatCurrency(amount: number, currency: string) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function getPricingLabel(service: Service) {
  if (service.pricingModel === "quote" || service.priceFrom === null) {
    return "Quote-only";
  }
  return `From ${formatCurrency(service.priceFrom, service.currency)}`;
}

export function getServicePurchaseType(service: Service) {
  return getPurchaseType(service);
}
