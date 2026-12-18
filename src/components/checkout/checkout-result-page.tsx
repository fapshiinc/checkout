"use client";

import type { ReactNode } from "react";
import { CheckoutFooter } from "@/components/checkout/checkout-footer";
import { CheckoutLocaleToggle } from "@/components/checkout/checkout-locale-toggle";
import { CheckoutSandboxBanner } from "@/components/checkout/checkout-sandbox-banner";
import { cn } from "@/lib/utils";

/** Centred single-column page for the outcome of a payment. */
export function CheckoutResultPage({
  sandbox = false,
  align = "center",
  children,
}: {
  sandbox?: boolean;
  align?: "center" | "left";
  children: ReactNode;
}) {
  return (
    <div className="checkout-experience flex min-h-[100dvh] flex-col bg-white font-sans text-ink">
      {sandbox ? <CheckoutSandboxBanner /> : null}
      <div className="no-print flex justify-end px-5 pt-5 sm:px-8">
        <CheckoutLocaleToggle />
      </div>
      <main className={cn(
          "checkout-phase-enter mx-auto flex w-full max-w-[400px] flex-1 flex-col justify-center px-5 py-10",
          align === "center" && "text-center"
        )}>
        {children}
      </main>
      <div className="flex justify-center px-5 pb-6">
        <CheckoutFooter inline />
      </div>
    </div>
  );
}
