"use client";

import Image from "next/image";
import { useLocale, useTranslations } from "@/lib/translations";

export function CheckoutFooter({ inline = false }: { inline?: boolean }) {
  const t = useTranslations("merchantCheckout");
  const { locale } = useLocale();

  const content = (
    <a
      href={`https://www.fapshi.com/${locale}`}
      target="_blank"
      rel="noopener noreferrer"
      className="group inline-flex items-center gap-1 text-xs text-ink-soft"
    >
      {t("footerPoweredBy")}
      <Image
        src="/logos/logoBlack.svg"
        alt="Fapshi"
        width={37}
        height={14}
        className="block h-3.5 w-auto shrink-0 opacity-50 transition-opacity group-hover:opacity-80"
      />
    </a>
  );

  if (inline) return <footer>{content}</footer>;
  return (
    <footer className="checkout-footer">
      <div className="checkout-footer__inner">{content}</div>
    </footer>
  );
}
