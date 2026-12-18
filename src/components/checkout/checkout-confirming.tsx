"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { CheckoutPayButton } from "@/components/checkout/checkout-pay-button";
import { CheckoutStatusIcon } from "@/components/checkout/checkout-status-icon";
import { Spinner } from "@/components/ui/spinner";
import { useTranslations } from "@/lib/translations";

const CHECK_EVERY_MS = 5000;
const MAX_CHECKS = 12;

/**
 * Card customers can land here before the backend has recorded the payment, so
 * re-run the server lookup for a minute before saying we can't confirm it.
 */
export function CheckoutConfirming() {
  const t = useTranslations("merchantCheckout");
  const router = useRouter();
  const [checks, setChecks] = useState(0);
  const waiting = checks < MAX_CHECKS;

  useEffect(() => {
    if (!waiting) return;
    const timer = window.setTimeout(() => {
      router.refresh();
      setChecks((n) => n + 1);
    }, CHECK_EVERY_MS);
    return () => clearTimeout(timer);
  }, [checks, waiting, router]);

  if (waiting) {
    return (
      <div role="status">
        <Spinner size="xl" label="" className="mx-auto text-ink-soft" />
        <h1 className="mt-5 text-xl font-semibold tracking-tight">
          {t("confirmingHeading")}
        </h1>
        <p className="mt-2 text-[15px] text-ink-soft">{t("pollAutoNote")}</p>
      </div>
    );
  }

  return (
    <>
      <CheckoutStatusIcon variant="pending" />
      <h1 className="mt-5 text-xl font-semibold tracking-tight">
        {t("unconfirmedHeading")}
      </h1>
      <p className="mt-2 text-[15px] leading-relaxed text-ink-soft">
        {t("unconfirmedNote")}
      </p>
      <CheckoutPayButton
        className="mt-8"
        onClick={() => {
          router.refresh();
          setChecks(0);
        }}
      >
        {t("checkAgain")}
      </CheckoutPayButton>
    </>
  );
}
