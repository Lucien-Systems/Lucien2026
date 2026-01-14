"use client";

import { useState } from "react";
import type { Service } from "@/content/services";

type CheckoutButtonProps = {
  service: Service;
};

export function CheckoutButton({ service }: CheckoutButtonProps) {
  const [status, setStatus] = useState<"idle" | "loading" | "error">("idle");

  const handleCheckout = async () => {
    setStatus("loading");
    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ serviceSlug: service.slug }),
      });
      const data = await response.json();
      if (response.ok && data?.redirectUrl) {
        window.location.href = data.redirectUrl;
        return;
      }
      setStatus("error");
    } catch {
      setStatus("error");
    }
  };

  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={handleCheckout}
        disabled={status === "loading"}
        className="btn-animate btn-primary inline-flex rounded-full px-6 py-3 text-xs uppercase tracking-[0.2em]"
        aria-busy={status === "loading"}
      >
        {status === "loading" ? "Starting checkout" : "Buy deposit"}
      </button>
      {status === "error" && (
        <p className="text-xs text-[#E5A4A4]">
          Checkout is unavailable right now. Please request a scoped quote.
        </p>
      )}
    </div>
  );
}
