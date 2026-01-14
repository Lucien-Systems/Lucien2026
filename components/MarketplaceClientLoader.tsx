"use client";

import dynamic from "next/dynamic";

const MarketplaceClient = dynamic(
  () =>
    import("@/app/marketplace/MarketplaceClient").then(
      (mod) => mod.MarketplaceClient,
    ),
  {
    ssr: false,
    loading: () => (
      <div className="rounded-2xl border border-line/80 bg-soft p-6 text-sm text-muted">
        Loading marketplace filters...
      </div>
    ),
  },
);

export function MarketplaceClientLoader() {
  return <MarketplaceClient />;
}
