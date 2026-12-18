"use client";

import { resolveImageUrl } from "@/lib/utils";

export function CheckoutBrandHeader({
  displayTitle,
  logoUrl,
  primaryColor,
}: {
  displayTitle: string;
  logoUrl?: string | null;
  primaryColor: string;
}) {
  const initial = (displayTitle || "M").slice(0, 1).toUpperCase();
  const resolvedLogo = resolveImageUrl(logoUrl ?? undefined);

  return (
    <div className="flex min-w-0 items-center gap-3">
        {resolvedLogo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={resolvedLogo}
            alt=""
            className="h-8 max-w-[120px] shrink-0 object-contain object-left"
          />
        ) : (
          <span
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[5px] text-sm font-semibold"
            style={{
              color: primaryColor,
              background: `color-mix(in oklab, ${primaryColor} 12%, white)`,
            }}
          >
            {initial}
          </span>
        )}
        <p className="truncate text-[15px] font-semibold">{displayTitle}</p>
    </div>
  );
}
